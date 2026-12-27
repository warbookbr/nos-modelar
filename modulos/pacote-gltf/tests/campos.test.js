/* campos.test.js — um de cada vez, cada campo do manifesto e cada propriedade dos .glb é alterado, e a conferência precisa recusar. Nos
   .glb o sha256 do manifesto é refeito, para a recusa vir do conteúdo, e a ida e volta é cobrada à parte.
---
defeito: o manifesto ou um arquivo diz outra coisa e a conferência ou a ida e volta aceitam
escopo: [modulos/pacote-gltf/]
camada: rapido
teto: 25
origem: 2026-12-26, revisão adversária das fatias 1 e 2 do plano do pacote para o jogo
prova: a lista de alterações que sobrevivem precisa ser vazia
--- */
import { describe, expect, it } from 'vitest';
import { lerGlb, escreverGlb } from '../../exportador-gltf/src/glb.js';
import { idaEVolta, montarPacote, sha256 } from '../src/index.js';
import { caixa, comArquivo, comImagem, conferir, pequeno } from './casos.js';

const texto = (v) => new TextEncoder().encode(JSON.stringify(v));
const perto = pequeno();
const niveis = [{ nome: 'perto', bytes: perto.bytes }, { nome: 'longe', bytes: perto.bytes }];
const base = montarPacote({ id: 'objeto-a', versao: '1.0.0', classe: 'medio', niveis, movimentos: perto.movimentos });
const rico = montarPacote({
  id: 'objeto-a', versao: '2.1.0', classe: 'medio', niveis, movimentos: perto.movimentos,
  commit: 'abc123', ficha: { nome: 'ficha.json', sha256: 'a'.repeat(64) }, autoria: 'quem fez', mapaDeOssos: { Head: 'ponta' },
  importador: { nome: 'importador', versao: '1.2.3' }, versaoAnterior: '1.0.0', tabela: { clipes: { velho: 'uma' }, aceitas: ['classe'] },
  declaracoes: {
    encaixes: [{ id: 'na-mao', osso: 'ponta', posicao: [0, 0, 0], giro: [0, 0, 0, 1] }],
    colisores: [{ id: 'tronco', osso: 'haste', forma: 'capsula', posicao: [0, 0.1, 0], giro: [0, 0, 0, 1], medidas: [0.1, 0.3] }],
    boneco: [{ osso: 'haste', massa: 20, minimo: [-10, -10, -10], maximo: [10, 10, 10] }],
    dados: { altura: 1.8, raio: 0.3, centroDeMassa: [0, 1, 0], olhos: [0, 1.7, 0.1] },
    pecas: [{ id: 'capa', lugar: 'costas', esconde: ['tronco'], naoCombina: ['mochila'] }, { id: 'mochila', lugar: 'costas' }],
    zonas: [{ nome: 'toda', material: base.manifesto.materiais[0].id }],
  },
});

/* cada folha do JSON, por caminho */
function folhas(v, caminho = []) {
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => folhas(x, [...caminho, k]));
  return [{ caminho, valor: v }];
}
function listas(v, caminho = []) {
  if (!v || typeof v !== 'object') return [];
  return [...(Array.isArray(v) ? [caminho] : []), ...Object.entries(v).flatMap(([k, x]) => listas(x, [...caminho, k]))];
}
const em = (o, caminho) => caminho.reduce((x, k) => x[k], o);
const com = (o, caminho, f) => { const c = structuredClone(o); f(em(c, caminho.slice(0, -1)), caminho.at(-1)); return c; };

/* outro valor com a mesma forma, para a recusa não vir só do tipo */
const TROCAS = { pc: 'web', capsula: 'caixa', opaco: 'recorte', vertice: 'material', nivel: 'relatorio', relatorio: 'nivel', esqueleto: 'imagem', clipes: 'peca', movimentos: 'peca' };
function outro(v, caminho) {
  if (v === null) return caminho.at(-1) === 'imagem' ? 'b'.repeat(64) : 'x';
  if (typeof v === 'boolean') return !v;
  if (typeof v === 'number') return v === 0 ? 0.5 : v < 0 ? v - 0.5 : v <= 1 ? v * 0.5 : v + 1;
  if (TROCAS[v] && ['perfil', 'forma', 'classe', 'cor', 'papel'].includes(caminho.at(-1))) return TROCAS[v];
  if (/^[0-9a-f]{64}$/.test(v)) return `${v[0] === 'c' ? 'd' : 'c'}${v.slice(1)}`;
  if (/^\d+\.\d+\.\d+$/.test(v)) return `${v}0`;
  return `${v}x`;
}

describe('cada campo do manifesto', () => {
  it('o pacote rico passa, e nenhum campo alterado, apagado ou repetido passa', async () => {
    expect((await conferir(rico.arquivos)).problemas).toEqual([]);
    const m = rico.manifesto;
    const variantes = [
      ...folhas(m).map(({ caminho, valor }) => [`${caminho.join('.')} trocado`, com(m, caminho, (p, k) => { p[k] = outro(valor, caminho); })]),
      ...listas(m).filter((c) => em(m, c).length).flatMap((c) => [
        [`${c.join('.')} sem o último`, com(m, c, (p, k) => { p[k].pop(); })],
        [`${c.join('.')} com o último repetido`, com(m, c, (p, k) => { p[k].push(p[k].at(-1)); })],
      ]),
      ...Object.keys(m).map((k) => [`${k} apagado`, com(m, [k], (p) => { delete p[k]; })]),
    ];
    expect(variantes.length).toBeGreaterThan(400);
    const vivas = [];
    for (const [nome, manifesto] of variantes) if ((await conferir(new Map([...rico.arquivos, ['objeto-a/pacote.json', texto(manifesto)]]), 'objeto-a', { validar: null })).ok) vivas.push(nome);
    expect(vivas).toEqual([]);
  });
});

/* o que o .glb diz e não muda o objeto: onde o dado mora no arquivo, o carimbo do gerador e os limites que o validador confere */
const DO_ARQUIVO = /^(accessors|bufferViews|buffers)\.|^asset\.generator$|^extensionsUsed|\.target$/;

/* cada propriedade do JSON trocada, cada acessor com um valor trocado e o que se pode acrescentar */
function alteracoes(bytes) {
  const { json, bin } = lerGlb(bytes);
  const saida = [];
  const nova = (nome, f) => saida.push([nome, () => { const c = lerGlb(Uint8Array.from(bytes)); f(c.json, c.bin); return escreverGlb(c.json, c.bin); }]);
  for (const { caminho, valor } of folhas(json)) {
    const nome = caminho.join('.');
    if (DO_ARQUIVO.test(nome)) continue;
    nova(`${nome} trocado`, (j) => { em(j, caminho.slice(0, -1))[caminho.at(-1)] = typeof valor === 'boolean' ? !valor : typeof valor === 'number' ? valor + (valor >= 0 && valor < 1 && !Number.isInteger(valor) ? 0.05 : 1) : `${valor}x`; });
  }
  /* na cor de 16 bits troca-se o byte alto: o baixo muda menos que o teto */
  json.accessors.forEach((a, i) => nova(`dados do acessor ${i}`, (_, b) => {
    const cor = a.componentType === 5123 && a.normalized;
    b[(json.bufferViews[a.bufferView].byteOffset ?? 0) + (cor ? 1 : a.componentType === 5126 ? 2 : 0)] ^= cor ? 0x80 : 1;
  }));
  for (const [i] of (json.images ?? []).entries()) nova(`bytes da imagem ${i}`, (_, b) => { b[json.bufferViews[json.images[i].bufferView].byteOffset + 20] ^= 1; });
  const juntar = [
    ['material com recorte', (j) => { j.materials[0].alphaMode = 'MASK'; }],
    ['material emissivo', (j) => { j.materials[0].emissiveFactor = [1, 0, 0]; }],
    ['material sem luz', (j) => { j.materials[0].extensions = { KHR_materials_unlit: {} }; }],
    ['extras do material', (j) => { j.materials[0].extras = { ...j.materials[0].extras, nota: 1 }; }],
    ['extras de um nó', (j) => { j.nodes[0].extras = { nota: 1 }; }],
    ['extras da malha', (j) => { j.meshes[0].extras = { nota: 1 }; }],
    ['extras da primitiva', (j) => { j.meshes[0].primitives[0].extras = { nota: 1 }; }],
    ['nó deslocado', (j) => { j.nodes[0].translation = [1, 0, 0]; }],
    ['nó escalado', (j) => { j.nodes[0].scale = [2, 2, 2]; }],
    ['extras da cena', (j) => { j.scenes[0].extras = { nota: 1 }; }],
    ['extras do arquivo', (j) => { j.extras = { nota: 1 }; }],
  ];
  for (const [nome, f] of juntar) nova(nome, f);
  return { saida, bin };
}

const DE_PELE = { entrada: perto.bytes, caminho: 'modelo.perto.glb', pacote: base.arquivos, id: 'objeto-a', clipes: base.arquivos.get('comum/medio/clipes.glb') };
const imagem = comImagem(caixa(), 0);
const comFoto = montarPacote({ id: 'caixa', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: imagem }] });

describe('cada propriedade do .glb', () => {
  it.each([
    ['com pele e clipes', DE_PELE],
    ['com imagem', { entrada: imagem, caminho: 'modelo.perto.glb', pacote: comFoto.arquivos, id: 'caixa', clipes: null }],
  ])('do nível %s: a conferência e a ida e volta recusam', async (_, c) => {
    const original = c.pacote.get(`${c.id}/${c.caminho}`);
    const semConferir = [], semIdaEVolta = [];
    for (const [nome, fazer] of alteracoes(original).saida) {
      const mudado = fazer();
      if (sha256(mudado) === sha256(original)) continue;
      const arquivos = new Map([...c.pacote]);
      const m = JSON.parse(new TextDecoder().decode(arquivos.get(`${c.id}/pacote.json`)));
      Object.assign(m.arquivos.find((a) => a.caminho === c.caminho), { bytes: mudado.length, sha256: sha256(mudado) });
      arquivos.set(`${c.id}/${c.caminho}`, mudado);
      arquivos.set(`${c.id}/pacote.json`, texto(m));
      if ((await conferir(arquivos, c.id)).problemas.every((p) => p.codigo === 'origem-errada')) semConferir.push(nome);
      /* os nomes de origem são registro do manifesto, e não do que o motor vê */
      if (/fundidos/.test(nome)) continue;
      try { idaEVolta(c.entrada, mudado, c.clipes); semIdaEVolta.push(nome); } catch { /* recusou */ }
    }
    expect(semConferir).toEqual([]);
    expect(semIdaEVolta).toEqual([]);
  });

  it('dos clipes: a conferência recusa cada uma, e a ida e volta as que o motor toca', async () => {
    const original = DE_PELE.clipes, semConferir = [], semIdaEVolta = [];
    for (const [nome, fazer] of alteracoes(original).saida.filter(([n]) => !/^(extras|material|nó)/.test(n))) {
      const mudado = fazer();
      if (sha256(mudado) === sha256(original)) continue;
      const r = await conferir(comArquivo(base.arquivos, 'clipes.glb', (j, bin) => { const n = lerGlb(mudado); Object.assign(j, n.json); bin.set(n.bin); }));
      if (r.ok) semConferir.push(nome);
      if (!/^(dados do acessor|animations)/.test(nome)) continue;
      try { idaEVolta(perto.bytes, base.arquivos.get('objeto-a/modelo.perto.glb'), mudado); semIdaEVolta.push(nome); } catch { /* recusou */ }
    }
    expect(semConferir).toEqual([]);
    expect(semIdaEVolta).toEqual([]);
  });
});
