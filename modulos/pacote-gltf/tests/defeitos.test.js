/* defeitos.test.js — o pacote defeituoso é recusado e a versão que quebraria o jogo é acusada. Cada defeito refaz o sha256 quando o que
   está em teste é o conteúdo, para a recusa não vir só do hash.
---
defeito: a conferência aceita pacote defeituoso, ou a comparação deixa passar como correção uma mudança que solta referência no jogo
escopo: [modulos/pacote-gltf/]
camada: rapido
teto: 25
origem: 2026-12-26, plano do pacote para o jogo, fatia 2
prova: os 19 defeitos plantados e as 9 mudanças quebradoras, cada uma sobre um pacote que passa
--- */
import { describe, expect, it } from 'vitest';
import { compararPacotes, montarPacote } from '../src/index.js';
import { articulado, comArquivo, comManifesto, conferir, mexer, montar } from './casos.js';
import { clipesSinteticos } from '../../exportador-gltf/tests/corpo-sintetico.js';

const bom = montar().arquivos;
const mudarByte = (chave) => { const a = new Map(bom), b = Uint8Array.from(a.get(chave)); b[b.length - 1] ^= 1; a.set(chave, b); return a; };
const sem = (chave) => { const a = new Map(bom); a.delete(chave); return a; };
const comum = [...bom.keys()].find((c) => c.endsWith('clipes.glb'));

const DEFEITOS = [
  ['campo desconhecido no manifesto', () => comManifesto(bom, (m) => { m.dono = 'x'; }), 'campo-desconhecido'],
  ['campo desconhecido dentro de um clipe', () => comManifesto(bom, (m) => { m.clipes[0].fps = 30; }), 'campo-desconhecido'],
  ['formato de outra versão', () => comManifesto(bom, (m) => { m.formato = 'modelar.pacote@2'; }), 'formato-desconhecido'],
  ['manifesto sem licença', () => comManifesto(bom, (m) => { delete m.licenca; }), 'campo-ausente'],
  ['arquivo com um byte trocado', () => mudarByte('objeto-a/modelo.perto.glb'), 'sha256-errado'],
  ['arquivo que falta', () => sem(comum), 'arquivo-ausente'],
  ['arquivo a mais na pasta', () => new Map([...bom, ['objeto-a/sobra.glb', new Uint8Array(4)]]), 'arquivo-a-mais'],
  ['caminho que sai da pasta', () => comManifesto(bom, (m) => { m.arquivos[0].caminho = '../../fora.glb'; }), 'caminho-invalido'],
  ['clipe que o arquivo não tem', () => comManifesto(bom, (m) => { m.clipes.push({ ...m.clipes[0], id: 'correndo' }); }), 'clipe-ausente'],
  ['osso que o esqueleto não tem', () => comManifesto(bom, (m) => { m.esqueleto.ossos.push('cauda'); }), 'osso-ausente'],
  ['material que nenhum nível tem', () => comManifesto(bom, (m) => { m.materiais.push({ ...m.materiais[0], id: 'outro' }); }), 'material-ausente'],
  ['id de clipe repetido', () => comManifesto(bom, (m) => { m.clipes.push(m.clipes[0]); }), 'id-repetido'],
  ['contato depois do fim', () => comManifesto(bom, (m) => { m.clipes[0].contatos[0].ate = 99; }), 'tempo-fora'],
  ['repouso trocado no esqueleto', () => comArquivo(bom, 'esqueleto.json', (j) => { j.ossos[0].translacao = [1, 0, 0]; }), 'esqueleto-errado'],
  ['nome de cena trocado', () => comArquivo(bom, 'modelo.perto.glb', (j) => { j.scenes[0].name = 'outro'; }), 'nome-de-cena'],
  ['clipes de volta no nível', () => comArquivo(bom, 'modelo.perto.glb', (j) => { j.animations = [{ name: 'x', samplers: [], channels: [] }]; }), 'clipes-no-nivel'],
  ['índice fora da malha', () => comArquivo(bom, 'modelo.perto.glb', (j) => { j.accessors[j.meshes[0].primitives[0].attributes.POSITION].count -= 1; }), 'gltf-invalido'],
  ['um nível que não é glTF', () => new Map([...bom, ['objeto-a/modelo.perto.glb', new Uint8Array(12)]]), 'gltf-invalido'],
  ['triângulos a menos que o declarado', () => comManifesto(bom, (m) => { m.niveis[0].triangulos += 1; }), 'nivel-errado'],
];

describe('pacote defeituoso', () => {
  it('o pacote de partida passa', async () => {
    expect((await conferir(bom)).problemas).toEqual([]);
  });
  it.each(DEFEITOS)('recusa %s', async (_, fazer, codigo) => {
    const r = await conferir(fazer());
    expect(r.ok).toBe(false);
    expect(r.problemas.map((p) => p.codigo)).toContain(codigo);
  });
});

const x = articulado();
const versao = (bytes, extra = {}) => ({ arquivos: montarPacote({ id: 'objeto-a', versao: '2.0.0', niveis: [{ nome: 'perto', bytes }], movimentos: x.movimentos, ...extra }).arquivos, id: 'objeto-a' });
const antes = versao(x.bytes, { versao: '1.0.0' });
const comparar = (depois, tabela) => compararPacotes({ antes, depois, tabela });
const renomear = (de, para) => mexer(x.bytes, (j) => { j.nodes.find((n) => n.name === de).name = para; });
const movimentos = (f) => { const m = structuredClone(x.movimentos); f(m); return m; };
const comClipes = (f) => { const c = clipesSinteticos(); const y = articulado({ clipes: f(c) }); return versao(y.bytes, { movimentos: y.movimentos }); };

const QUEBRAS = [
  ['um nó renomeado', () => versao(renomear('forma', 'outra')), /'perto\/forma' sumiu/],
  ['um osso renomeado', () => versao(renomear('ponta-do-pe.E', 'dedo.E')), /'ponta-do-pe\.E' sumiu/],
  ['o repouso de um osso mudado', () => versao(mexer(x.bytes, (j) => { j.nodes.find((n) => n.name === 'cabeca').translation[1] += 0.02; })), /repouso de 'cabeca'/],
  ['um clipe que sai', () => comClipes((c) => c.slice(0, 1)), /'golpe' sumiu/],
  ['um clipe renomeado', () => comClipes((c) => [c[0], { ...c[1], id: 'soco' }]), /'golpe' sumiu/],
  ['um evento que sai', () => versao(x.bytes, { movimentos: movimentos((m) => { m.clipes[1].eventos = []; }) }), /'golpe\/acerto' sumiu/],
  ['um clipe que passa a repetir', () => versao(x.bytes, { movimentos: movimentos((m) => { m.clipes[1].repete = true; }) }), /'golpe' passou a repetir/],
  ['um material de outra superfície', () => versao(mexer(x.bytes, (j) => { for (const m of j.materials) m.pbrMetallicRoughness.roughnessFactor = 0.4; })), /'perto\/opaco-r90-m0' sumiu/],
  ['um nível que sai', () => ({ ...versao(x.bytes), arquivos: montarPacote({ id: 'objeto-a', versao: '2.0.0', niveis: [{ nome: 'longe', bytes: x.bytes }], movimentos: x.movimentos }).arquivos }), /niveis: 'perto' sumiu/],
];

describe('comparação entre versões', () => {
  it.each(QUEBRAS)('acusa %s como mudança maior, e sem tabela recusa', (_, fazer, quebra) => {
    const r = comparar(fazer());
    expect(r.classe).toBe('maior');
    expect(r.quebras.join('\n')).toMatch(quebra);
    expect(r.aceita).toBe(false);
  });

  it('aceita a maior com a tabela que diz o destino de cada nome, e recusa a que esquece um', () => {
    const depois = comClipes((c) => [c[0], { ...c[1], id: 'soco' }]);
    expect(comparar(depois, {}).recusa).toMatch(/clipes: golpe/);
    expect(comparar(depois, { clipes: { golpe: 'nada' } }).aceita).toBe(false);
    expect(comparar(depois, { clipes: { golpe: 'soco' }, eventos: { 'golpe/acerto': 'soco/acerto' } }).aceita).toBe(true);
  });

  it('o mesmo pacote é igual, outra cor é correção e um osso a mais é menor', () => {
    expect(comparar(versao(x.bytes, { versao: '1.0.0' })).classe).toBe('igual');
    const outra = comparar(versao(articulado({ cores: { tronco: '#000000', membros: '#bb8866' } }).bytes, { versao: '1.0.1' }));
    expect([outra.classe, outra.maiorDesvioMm, outra.versaoBasta]).toEqual(['correcao', 0, true]);
    const maisUm = mexer(x.bytes, (j) => {
      const novo = j.nodes.push({ name: 'chapeu', translation: [0, 0.1, 0] }) - 1;
      const no = j.nodes.find((n) => n.name === 'cabeca');
      no.children = [...(no.children ?? []), novo];
    });
    const movido = mexer(maisUm, (j) => { j.animations[0].channels.push({ sampler: j.animations[0].channels.find((c) => c.target.path === 'translation').sampler, target: { node: j.nodes.length - 1, path: 'translation' } }); });
    const r = comparar(versao(movido, { versao: '1.0.0' }));
    expect([r.classe, r.entrou.ossos, r.saiu, r.aceita, r.versaoBasta]).toEqual(['menor', ['chapeu'], {}, true, false]);
  });
});
