/* casos.js — o material dos testes do pacote: uma caixa sem ossos, o objeto sintético com pele e clipes do exportador e os modos de
   estragar um pacote já montado. */
import validador from 'gltf-validator';
import { exportarGltf } from '../../exportador-gltf/src/index.js';
import { escreverGlb, lerGlb } from '../../exportador-gltf/src/glb.js';
import { ESQUELETO, clipesSinteticos, corpoSintetico } from '../../exportador-gltf/tests/corpo-sintetico.js';
import { conferirPacote, montarPacote, sha256 } from '../src/index.js';

export const validar = (bytes) => validador.validateBytes(bytes, { maxIssues: 0 });

/* uma caixa de 12 triângulos, um material por par de faces; `materiais` diz o que cada um é */
export const MATERIAIS_DA_CAIXA = { tinta: { cor: '#336699' }, borda: { cor: '#aa2211' }, detalhe: { cor: '#dddddd' } };
export function caixa(materiais = MATERIAIS_DA_CAIXA, nomes = Object.keys(materiais)) {
  const pts = [[0, 0, 0], [0.2, 0, 0], [0.2, 0.1, 0], [0, 0.1, 0], [0, 0, 0.05], [0.2, 0, 0.05], [0.2, 0.1, 0.05], [0, 0.1, 0.05]];
  const tris = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
  const neutro = { V: new Map(pts.map((p, i) => [i, p])), F: new Map(tris.map((t, i) => [i, { id: i, vs: t, parte: 'caixa', material: nomes[Math.floor(i / 2) % nomes.length] }])) };
  return exportarGltf({ nome: 'caixa', neutro, materiais }).bytes;
}

export function articulado({ cores = { tronco: '#557755', membros: '#bb8866' }, clipes = clipesSinteticos(), nivel = 1500 } = {}) {
  const neutro = corpoSintetico(nivel);
  for (const f of neutro.F.values()) f.material = f.parte;
  for (const f of neutro.F.values()) f.parte = 'forma';
  const r = exportarGltf({ nome: 'articulado', neutro, materiais: Object.fromEntries(Object.entries(cores).map(([k, cor]) => [k, { cor, aspereza: 0.9, metalicidade: 0 }])), esqueleto: ESQUELETO, clipes });
  return { bytes: r.bytes, movimentos: r.movimentos };
}

/* o mesmo arquivo com o JSON mexido */
export function mexer(bytes, f) {
  const { json, bin } = lerGlb(Uint8Array.from(bytes));
  f(json, bin);
  return escreverGlb(json, bin);
}

export const montar = (extra = {}) => {
  const a = articulado();
  return montarPacote({ id: 'objeto-a', versao: '1.0.0', niveis: [{ nome: 'perto', bytes: a.bytes }], movimentos: a.movimentos, ...extra });
};
export const conferir = (arquivos, id = 'objeto-a', extra = {}) => conferirPacote({ arquivos, id, validar, ...extra });

const manifestoDe = (arquivos, id) => JSON.parse(new TextDecoder().decode(arquivos.get(`${id}/pacote.json`)));
const texto = (v) => new TextEncoder().encode(JSON.stringify(v));

/** Cópia do pacote com o manifesto mexido. */
export function comManifesto(pacote, f, id = 'objeto-a') {
  const arquivos = new Map(pacote), m = manifestoDe(arquivos, id);
  f(m);
  arquivos.set(`${id}/pacote.json`, texto(m));
  return arquivos;
}

/** Cópia com um arquivo trocado e o sha256 dele refeito no manifesto, para a conferência não parar no hash. */
export function comArquivo(pacote, caminho, f, id = 'objeto-a') {
  const arquivos = new Map(pacote);
  const m = manifestoDe(arquivos, id);
  const item = m.arquivos.find((a) => a.caminho.endsWith(caminho));
  const chave = item.caminho.startsWith('../') ? item.caminho.slice(3) : `${id}/${item.caminho}`;
  const antes = arquivos.get(chave);
  const depois = caminho.endsWith('.glb') ? mexer(antes, f) : texto((() => { const j = JSON.parse(new TextDecoder().decode(antes)); f(j); return j; })());
  arquivos.set(chave, depois);
  Object.assign(item, { bytes: depois.length, sha256: sha256(depois) });
  arquivos.set(`${id}/pacote.json`, texto(m));
  return arquivos;
}
