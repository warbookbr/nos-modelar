/* defeitos.test.js — o pacote defeituoso é recusado e a versão que quebraria o jogo é acusada. Cada defeito refaz o sha256 quando o que
   está em teste é o conteúdo, para a recusa não vir só do hash.
---
defeito: a conferência aceita pacote defeituoso, ou a comparação deixa passar como correção uma mudança que solta referência no jogo
escopo: [modulos/pacote-gltf/]
camada: rapido
teto: 25
origem: 2026-12-26, plano do pacote para o jogo, fatia 2
prova: os defeitos plantados e as mudanças quebradoras, cada um sobre um pacote que passa
--- */
import { describe, expect, it } from 'vitest';
import { compararPacotes, conferirPacote, montarPacote, sha256 } from '../src/index.js';
import { exportarGltf } from '../../exportador-gltf/src/index.js';
import { lerGlb } from '../../exportador-gltf/src/glb.js';
import { abrir, lerAcessor } from '../src/documento.js';
import { PONTO, articulado, caixa, comArquivo, comImagem, comManifesto, comMovimentos, conferir, mexer, montar } from './casos.js';
import { clipesSinteticos } from '../../exportador-gltf/tests/corpo-sintetico.js';

const bom = montar().arquivos;
const mudarByte = (chave) => { const a = new Map(bom), b = Uint8Array.from(a.get(chave)); b[b.length - 1] ^= 1; a.set(chave, b); return a; };
const sem = (chave) => { const a = new Map(bom); a.delete(chave); return a; };
const comum = [...bom.keys()].find((c) => c.endsWith('clipes.glb'));

const DEFEITOS = [
  ['campo desconhecido no manifesto', () => comManifesto(bom, (m) => { m.dono = 'x'; }), 'campo-desconhecido'],
  ['campo desconhecido dentro de um clipe', () => comManifesto(bom, (m) => { m.clipes[0].fps = 30; }), 'campo-desconhecido'],
  ['formato de outra versão maior', () => comManifesto(bom, (m) => { m.formato = 'modelar.pacote@2'; }), 'formato-desconhecido'],
  ['formato de versão menor mais nova', () => comManifesto(bom, (m) => { m.formato = 'modelar.pacote@1.1'; }), 'formato-mais-novo'],
  ['lista vazia no lugar de campo ausente', () => comManifesto(bom, (m) => { m.encaixes = []; }), 'manifesto-invalido'],
  ['manifesto sem licença', () => comManifesto(bom, (m) => { delete m.licenca; }), 'campo-ausente'],
  ['nenhum nível', () => comManifesto(bom, (m) => { m.niveis = []; }), 'manifesto-invalido'],
  ['arquivo com um byte trocado', () => mudarByte('objeto-a/modelo.perto.glb'), 'sha256-errado'],
  ['arquivo que falta', () => sem(comum), 'arquivo-ausente'],
  ['arquivo a mais na pasta', () => new Map([...bom, ['objeto-a/sobra.glb', new Uint8Array(4)]]), 'arquivo-a-mais'],
  ['caminho que sai da pasta', () => comManifesto(bom, (m) => { m.arquivos[0].caminho = '../../fora.glb'; }), 'caminho-invalido'],
  ['modelo com o papel do relatório', () => comManifesto(bom, (m) => { m.arquivos[0].papel = 'relatorio'; }), 'papel-invalido'],
  ['clipe que o arquivo não tem', () => comManifesto(bom, (m) => { m.clipes.push({ ...m.clipes[0], id: 'correndo' }); }), 'clipe-errado'],
  ['osso que o esqueleto não tem', () => comManifesto(bom, (m) => { m.esqueleto.ossos.push({ ...m.esqueleto.ossos[0], nome: 'cauda' }); }), 'osso-ausente'],
  ['objeto com pele sem esqueleto declarado', () => comManifesto(bom, (m) => { m.esqueleto = null; }), 'esqueleto-ausente'],
  ['material que nenhum nível tem', () => comManifesto(bom, (m) => { m.materiais.push({ ...m.materiais[0], id: 'outro' }); }), 'material-errado'],
  ['id de clipe repetido', () => comManifesto(bom, (m) => { m.clipes.push(m.clipes[0]); }), 'id-repetido'],
  ['contato depois do fim', () => comManifesto(bom, (m) => { m.clipes[0].contatos[0].ate = 99; }), 'tempo-fora'],
  ['repouso trocado no esqueleto', () => comArquivo(bom, 'esqueleto.json', (j) => { j.ossos[0].translacao = [1, 0, 0]; }), 'esqueleto-errado'],
  ['repouso trocado em clipes.glb', () => comArquivo(bom, 'clipes.glb', (j) => { for (const n of j.nodes) n.translation = [0, 0, 9]; }), 'esqueleto-errado'],
  ['hierarquia trocada em clipes.glb', () => comArquivo(bom, 'clipes.glb', (j) => { for (const n of j.nodes) delete n.children; j.scenes[0].nodes = j.nodes.map((_, i) => i); }), 'esqueleto-errado'],
  ['canal de clipe trocado', () => comArquivo(bom, 'clipes.glb', (j) => { j.animations[0].channels.pop(); }), 'clipe-errado'],
  ['movimentos.json com outra velocidade', () => comArquivo(bom, 'movimentos.json', (j) => { j.clipes[0].velocidade = [0, 0, 9]; }), 'clipe-errado'],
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
  it('diz que o git converteu o fim de linha quando é só isso que mudou', async () => {
    const chave = [...antes.arquivos.keys()].find((c) => c.endsWith('esqueleto.json'));
    const a = new Map(antes.arquivos);
    a.set(chave, new TextEncoder().encode(new TextDecoder().decode(a.get(chave)).replace(/\n/g, '\r\n')));
    expect((await conferir(a)).problemas.map((e) => e.mensagem).join(' ')).toContain('Só o fim de linha mudou');
  });

  it('recusa o arquivo de movimentos que diz outra coisa que o .glb, ao montar e ao conferir', async () => {
    const outro = movimentos((m) => { m.clipes[0].velocidade = [0, 0, 7]; });
    expect(() => montarPacote({ id: 'objeto-a', versao: '1.0.0', classe: 'medio', niveis: [{ nome: 'perto', bytes: x.bytes }], movimentos: outro }))
      .toThrow(/outra coisa que no \.glb: velocidade/);
    const arquivo = [...antes.arquivos.keys()].find((c) => c.endsWith('movimentos.json'));
    const trocado = comArquivo(antes.arquivos, arquivo, (j) => { j.clipes[0].velocidade = [0, 0, 7]; });
    const r = await conferir(trocado);
    expect(r.ok).toBe(false);
    expect(r.problemas.map((e) => e.mensagem).join(' ')).toContain('outra coisa que no .glb: velocidade');
  });

  it('recusa o sha256 do esqueleto inventado nos dois lugares e a diferença de cor registrada acima do teto', async () => {
    const falso = comManifesto(comArquivo(bom, 'esqueleto.json', (j) => { j.sha256 = 'e'.repeat(64); }), (m) => { m.esqueleto.sha256 = 'e'.repeat(64); });
    expect((await conferir(falso)).problemas.map((p) => p.codigo)).toEqual(['esqueleto-errado']);
    const cor = comArquivo(bom, 'relatorio.json', (j) => { j.niveis[0].idaEVolta.desvioDeCorEm255 = 99; });
    expect((await conferir(cor)).problemas.map((p) => p.codigo)).toEqual(['cor-diferente']);
  });
  it('confere a imagem guardada como arquivo contra a do material', async () => {
    const r = montarPacote({ id: 'c', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: comImagem(caixa(), 0) }] });
    const com = (bytes) => {
      const m = structuredClone(r.manifesto), rel = structuredClone(r.relatorio), id = m.materiais.find((x) => x.imagem).id;
      m.materiais.find((x) => x.imagem).arquivo = 'imagens/pele.png';
      rel.declarado.imagens = { [id]: 'imagens/pele.png' };
      const texto = (v) => new TextEncoder().encode(JSON.stringify(v));
      const novos = new Map([...r.arquivos, ['c/imagens/pele.png', bytes], ['c/relatorio.json', texto(rel)]]);
      m.arquivos.push({ papel: 'imagem', caminho: 'imagens/pele.png', bytes: bytes.length, sha256: sha256(bytes) });
      Object.assign(m.arquivos.find((a) => a.papel === 'relatorio'), { bytes: texto(rel).length, sha256: sha256(texto(rel)) });
      return novos.set('c/pacote.json', texto(m));
    };
    expect((await conferir(com(PONTO), 'c')).problemas).toEqual([]);
    expect((await conferir(com(new Uint8Array(8)), 'c')).problemas.map((p) => p.codigo)).toEqual(['material-errado']);
  });
  it('recusa a ida e volta de um nível que não existe', async () => {
    const r = await conferir(bom, 'objeto-a', { entradas: new Map([['pertoo', x.bytes]]) });
    expect(r.problemas.map((p) => p.codigo)).toEqual(['nivel-inexistente']);
  });
  it('aceita o aviso declarado do validador e recusa o que não está na lista', async () => {
    const aviso = (codigo) => async () => ({ issues: { numErrors: 0, numWarnings: 1, messages: [{ severity: 1, code: codigo }] } });
    expect((await conferir(bom, 'objeto-a', { validar: aviso('MESH_PRIMITIVE_GENERATED_TANGENT_SPACE') })).ok).toBe(true);
    expect((await conferir(bom, 'objeto-a', { validar: aviso('UNUSED_OBJECT') })).problemas[0].codigo).toBe('gltf-invalido');
  });
  it.each(DEFEITOS)('recusa %s', async (_, fazer, codigo) => {
    const r = await conferir(fazer());
    expect(r.ok).toBe(false);
    expect(r.problemas.map((p) => p.codigo)).toContain(codigo);
  });
});

const x = articulado();
/* o .glb sai dizendo o mesmo que o arquivo de movimentos do caso */
const versao = (bytes, extra = {}) => ({ arquivos: montarPacote({ id: 'objeto-a', versao: '2.0.0', classe: 'medio', niveis: [{ nome: 'perto', bytes: comMovimentos(bytes, extra.movimentos ?? x.movimentos) }], movimentos: x.movimentos, ...extra }).arquivos, id: 'objeto-a' });
const antes = versao(x.bytes, { versao: '1.0.0' });
const comparar = (depois, tabela) => compararPacotes({ antes, depois, tabela });
const renomear = (de, para) => mexer(x.bytes, (j) => { j.nodes.find((n) => n.name === de).name = para; });
const movimentos = (f) => { const m = structuredClone(x.movimentos); f(m); return m; };
const comClipes = (f) => { const c = clipesSinteticos(); const y = articulado({ clipes: f(c) }); return versao(y.bytes, { movimentos: y.movimentos }); };

const nos = (f) => versao(mexer(x.bytes, f));
const no = (j, nome) => j.nodes.find((n) => n.name === nome);
const QUEBRAS = [
  ['um nó renomeado', () => versao(renomear('forma', 'outra')), 'nos:perto/forma'],
  ['um osso renomeado', () => versao(renomear('ponta-do-pe.E', 'dedo.E')), 'ossos:ponta-do-pe.E'],
  ['o repouso de um osso mudado', () => nos((j) => { no(j, 'cabeca').translation[1] += 0.02; }), 'ossos:repouso:cabeca'],
  ['a transformação de um nó', () => nos((j) => { no(j, 'forma').translation = [1, 0, 0]; }), 'nos:transformacao:perto/forma'],
  ['o pai de um nó', () => nos((j) => { const i = j.nodes.indexOf(no(j, 'forma')); j.scenes[0].nodes = j.scenes[0].nodes.filter((k) => k !== i); no(j, 'cabeca').children = [i]; }), 'nos:pai:perto/forma'],
  ['um clipe que sai', () => comClipes((c) => c.slice(0, 1)), 'clipes:golpe'],
  ['um clipe renomeado', () => comClipes((c) => [c[0], { ...c[1], id: 'soco' }]), 'clipes:golpe'],
  ['um evento que sai', () => versao(x.bytes, { movimentos: movimentos((m) => { m.clipes[1].eventos = []; }) }), 'eventos:golpe/acerto'],
  ['um evento que acontece menos vezes', () => versao(x.bytes, { movimentos: movimentos((m) => { m.clipes[0].eventos.pop(); }) }), 'eventos:vezes:andando/passo'],
  ['um contato que sai', () => versao(x.bytes, { movimentos: movimentos((m) => { m.clipes[0].contatos = []; }) }), 'contatos:vezes:andando/pe.E/calcanhar'],
  ['um clipe que passa a repetir', () => versao(x.bytes, { movimentos: movimentos((m) => { m.clipes[1].repete = true; }) }), 'clipes:repete:golpe'],
  ['um material de outra superfície', () => nos((j) => { for (const m of j.materials) m.pbrMetallicRoughness.roughnessFactor = 0.4; }), 'materiais:perto/opaco-r90-m0'],
  ['a classe trocada', () => versao(x.bytes, { classe: 'grande' }), 'classe'],
  ['um nível que sai', () => ({ ...versao(x.bytes), arquivos: montarPacote({ id: 'objeto-a', versao: '2.0.0', classe: 'medio', niveis: [{ nome: 'longe', bytes: x.bytes }], movimentos: x.movimentos }).arquivos }), 'niveis:perto'],
];

describe('comparação entre versões', () => {
  it.each(QUEBRAS)('acusa %s como mudança maior, e sem tabela recusa', (_, fazer, chave) => {
    const r = comparar(fazer());
    expect(r.classe).toBe('maior');
    expect(r.quebras.map((q) => q.chave)).toContain(chave);
    expect(r.aceita).toBe(false);
    expect(comparar(fazer(), {}).aceita).toBe(false);
  });

  it('acusa o pai de um osso e a classe de um material que guarda o nome', () => {
    const outroPai = nos((j) => {
      const i = j.nodes.indexOf(no(j, 'cabeca'));
      for (const n of j.nodes) if (n.children) n.children = n.children.filter((k) => k !== i);
      const avo = j.nodes.find((n) => n.name === 'peito') ?? j.nodes.find((n) => n.children?.length);
      avo.children = [...(avo.children ?? []), i];
    });
    expect(comparar(outroPai).quebras.map((q) => q.chave)).toContain('ossos:pai:cabeca');
    const foto = (mudar = (g) => g) => ({ arquivos: montarPacote({ id: 'c', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: mudar(comImagem(caixa(), 0)) }] }).arquivos, id: 'c' });
    const vidro = foto((g) => mexer(g, (j) => { j.materials[0].alphaMode = 'BLEND'; }));
    expect(compararPacotes({ antes: foto(), depois: vidro }).quebras.map((q) => q.chave)).toContain('materiais:classe:tinta');
  });

  it('acusa a ordem dos materiais numa malha e o mapa de ossos trocado', () => {
    const cx = (nomes) => ({ arquivos: montarPacote({ id: 'c', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: caixa({ a: { cor: '#336699' }, b: { cor: '#aa2211', aspereza: 0.3 } }, nomes) }] }).arquivos, id: 'c' });
    expect(compararPacotes({ antes: cx(['a', 'b']), depois: cx(['b', 'a']) }).quebras.map((q) => q.chave)).toEqual(['materiais:ordem:perto/caixa']);
    const mapa = (osso) => versao(x.bytes, { versao: '1.0.0', mapaDeOssos: { Head: osso } });
    expect(compararPacotes({ antes: mapa('cabeca'), depois: mapa('pescoco') }).quebras.map((q) => q.chave)).toEqual(['mapa:Head']);
  });

  it('aceita a maior quando a tabela diz o destino de cada nome e aceita cada outra quebra', () => {
    const depois = comClipes((c) => [c[0], { ...c[1], id: 'soco' }]);
    const eventos = { 'golpe/acerto': 'soco/acerto' };
    expect(comparar(depois, {}).recusa).toMatch(/clipes: golpe/);
    expect(comparar(depois, { clipes: { golpe: 'nada' }, eventos }).aceita).toBe(false);
    expect(comparar(depois, { clipes: { golpe: 'andando' }, eventos }).aceita).toBe(false);
    expect(comparar(depois, { clipes: { golpe: 'soco' }, eventos }).aceita).toBe(true);
    const repouso = nos((j) => { no(j, 'cabeca').translation[1] += 0.02; });
    expect(comparar(repouso, { aceitas: ['ossos:repouso:cabeca'] }).recusa).toMatch(/nos:transformacao:perto\/cabeca/);
    expect(comparar(repouso, { aceitas: ['ossos:repouso:cabeca', 'nos:transformacao:perto/cabeca'] }).aceita).toBe(true);
    expect(() => comparar(repouso, { qualquer: {} })).toThrow(/qualquer/);
  });

  it('igual só com o mesmo manifesto; fração e licença são correção, um osso a mais é menor e versão rebaixada é recusada', () => {
    expect(comparar(versao(x.bytes, { versao: '1.0.0' })).classe).toBe('igual');
    expect(comparar(versao(x.bytes, { commit: 'abc' })).classe).toBe('igual');
    expect(comparar(versao(x.bytes, { licenca: 'outra' })).classe).toBe('correcao');
    expect(comparar(versao(x.bytes, { niveis: [{ nome: 'perto', bytes: x.bytes, fracaoDaTela: 0.9 }] })).classe).toBe('correcao');
    const outra = comparar(versao(articulado({ cores: { tronco: '#000000', membros: '#bb8866' } }).bytes, { versao: '1.0.1' }));
    expect([outra.classe, outra.maiorDesvioMm, outra.versaoBasta]).toEqual(['correcao', 0, true]);
    const rebaixada = comparar(versao(x.bytes, { versao: '0.9.0' }));
    expect([rebaixada.aceita, rebaixada.recusa]).toEqual([false, expect.stringContaining('menor que a anterior')]);
    const maisUm = mexer(x.bytes, (j) => {
      const novo = j.nodes.push({ name: 'chapeu', translation: [0, 0.1, 0] }) - 1;
      no(j, 'cabeca').children = [...(no(j, 'cabeca').children ?? []), novo];
      j.animations[0].channels.push({ sampler: j.animations[0].channels.find((c) => c.target.path === 'translation').sampler, target: { node: novo, path: 'translation' } });
    });
    const r = comparar(versao(maisUm, { versao: '1.0.0' }));
    expect([r.classe, r.entrou.ossos, r.saiu, r.aceita, r.versaoBasta]).toEqual(['menor', ['chapeu'], {}, true, false]);
  });
});

describe('os perfis', () => {
  /* uma fita de `n` triângulos soltos sobre os mesmos 3 pontos: só a contagem importa */
  const fita = (n) => exportarGltf({ nome: 'fita', neutro: { V: new Map([[0, [0, 0, 0]], [1, [0.1, 0, 0]], [2, [0, 0.1, 0]]]), F: new Map(Array.from({ length: n }, (_, i) => [i, { id: i, vs: [0, 1, 2], parte: 'fita', material: 'tinta' }])) }, materiais: { tinta: { cor: '#336699' } } }).bytes;
  const montarEm = (perfil, bytes, extra = {}) => montarPacote({ id: 'fita', versao: '1.0.0', perfil, niveis: [{ nome: 'perto', bytes }], ...extra });

  it('o que passa do teto é recusado com a diferença, e o mesmo objeto cabe no perfil maior', async () => {
    const bytes = fita(2001);
    expect(() => montarEm('celular', bytes)).toThrow(/perto: 2001 triângulos, 1 acima dos 2000 de 'celular'/);
    const r = montarEm('web', bytes);
    expect(r.relatorio.perfil[0]).toMatchObject({ nivel: 'perto', medida: { triangulos: 2001, materiais: 1 }, teto: { triangulos: 3500 } });
    expect((await conferir(r.arquivos, 'fita')).problemas).toEqual([]);
    const no = await conferirPacote({ arquivos: r.arquivos, id: 'fita', perfil: 'celular' });
    expect(no.problemas.map((p) => p.codigo)).toEqual(['acima-do-perfil']);
    expect(() => montarEm('realista', bytes)).toThrow();
  });

  it('o manifesto que declara um perfil menor do que o que cabe é recusado ao conferir', async () => {
    const r = montarEm('web', fita(2001));
    const trocado = comManifesto(r.arquivos, (m) => { m.perfil = 'celular'; }, 'fita');
    expect((await conferir(trocado, 'fita')).problemas.map((p) => p.codigo)).toContain('acima-do-perfil');
  });

  it('grava normal, coordenada e peso em 16 bits e diz o maior desvio de cada um', () => {
    const passagem = versao(x.bytes).arquivos.get('objeto-a/relatorio.json');
    const { niveis } = JSON.parse(new TextDecoder().decode(passagem));
    const { nome, medida } = niveis[0].passagens[2];
    expect(nome).toBe('compactar-atributos');
    expect(medida.maiorDesvio.NORMAL).toBeLessThan(1 / 32767);
    expect(medida.maiorDesvio.WEIGHTS_0).toBeLessThan(1 / 65535);
    const { json } = lerGlb(versao(x.bytes).arquivos.get('objeto-a/modelo.perto.glb'));
    const p = json.meshes[0].primitives[0].attributes;
    expect([p.NORMAL, p.WEIGHTS_0].map((i) => [json.accessors[i].componentType, json.accessors[i].normalized])).toEqual([[5122, true], [5123, true]]);
    expect(json.extensionsRequired).toEqual(['KHR_mesh_quantization']);
  });
});

describe('renomear um nível', () => {
  it('leva junto os nós e materiais dele: a tabela só precisa do nome do nível', () => {
    const dois = (nome, versaoDoPacote) => ({ id: 'objeto-a', arquivos: montarPacote({ id: 'objeto-a', versao: versaoDoPacote, classe: 'medio', movimentos: x.movimentos, niveis: [{ nome: 'perto', bytes: x.bytes }, { nome, bytes: x.bytes, fracaoDaTela: 0.01 }] }).arquivos });
    const r = compararPacotes({ antes: dois('longe', '1.0.0'), depois: dois('distante', '2.0.0'), tabela: { niveis: { longe: 'distante' } } });
    expect([r.aceita, r.classe, r.saiu]).toEqual([true, 'maior', { niveis: ['longe'] }]);
    expect(compararPacotes({ antes: dois('longe', '1.0.0'), depois: dois('distante', '2.0.0') }).aceita).toBe(false);
  });
});

describe('o que a montagem decide pelo pacote', () => {
  const x = articulado();
  const feito = (mais) => montarPacote({ id: 'objeto-a', versao: '1.0.0', classe: 'medio', movimentos: x.movimentos, niveis: [{ nome: 'perto', bytes: x.bytes }, { nome: 'longe', bytes: x.bytes }], ...mais });

  it('Humanoid com clipes de curva de osso é recusado e diz o que usar: o objeto ficaria parado', () => {
    expect(() => feito({ avatar: 'humanoid', mapaDeOssos: { Hips: 'quadril' } })).toThrow(expect.objectContaining({ codigo: 'avatar-sem-curva-de-musculo', message: expect.stringContaining('genérico') }));
  });
  it('a fração da troca é a do perfil', () => {
    const perto = (perfil) => feito({ perfil }).manifesto.niveis[0].fracaoDaTela;
    expect([perto('computador'), perto('web'), perto('celular')]).toEqual([0.115, 0.17, 0.35]);
  });
  it('o peso vai em 8 bits no web e no celular e em 16 no computador, somando o máximo em cada vértice; soma errada é acusada', async () => {
    for (const [perfil, tipo, cheio] of [['computador', 5123, 65535], ['web', 5121, 255], ['celular', 5121, 255]]) {
      const r = feito({ perfil }), doc = abrir(r.arquivos.get('objeto-a/modelo.perto.glb'));
      const pesos = lerAcessor(doc, doc.json.meshes[0].primitives[0].attributes.WEIGHTS_0);
      expect([pesos.componente, pesos.quantos > 0]).toEqual([tipo, true]);
      for (let i = 0; i < pesos.dados.length; i += 4) expect(pesos.dados[i] + pesos.dados[i + 1] + pesos.dados[i + 2] + pesos.dados[i + 3]).toBe(cheio);
      expect((await conferirPacote({ arquivos: r.arquivos, id: 'objeto-a' })).problemas).toEqual([]);
    }
    const r = feito({ perfil: 'web' }), bytes = Uint8Array.from(r.arquivos.get('objeto-a/modelo.perto.glb')), doc = abrir(bytes);
    const a = doc.json.accessors[doc.json.meshes[0].primitives[0].attributes.WEIGHTS_0], v = doc.json.bufferViews[a.bufferView];
    const binario = bytes.length - doc.bin.length;
    bytes[binario + (v.byteOffset ?? 0)] ^= 1;
    const estragado = new Map(r.arquivos).set('objeto-a/modelo.perto.glb', bytes);
    expect((await conferirPacote({ arquivos: estragado, id: 'objeto-a' })).problemas.map((p) => p.codigo)).toContain('peso-errado');
  });
});
