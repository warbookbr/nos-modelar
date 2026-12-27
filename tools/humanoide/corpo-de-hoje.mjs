/* corpo-de-hoje.mjs — o adaptador: o único arquivo deste território que lê `procedural/familias/corpo/`. Publica o corpo de hoje como `modelar.superficie-do-corpo@1`,
 * varia a largura de uma ficha, confere se uma pessoa passa nas medidas e a exporta para a página. Vai para a família quando o plano do corpo abrir. */
import { ESQUELETO_DO_CORPO } from '../../procedural/familias/corpo/corpo.js';
import { conferirFicha } from '../../procedural/familias/corpo/conferencia.js';
import { comEstado, malhaDaFicha, montar, resolver } from '../../procedural/familias/corpo/ficha.js';
import { arredondar, normaisDosVertices } from '../../procedural/humanoide/contas.js';
import { sha256DoEsqueleto } from '../../procedural/humanoide/esqueleto.js';
import { LUGARES } from '../../procedural/humanoide/lugar.js';
import { FORMATO_DA_SUPERFICIE, validarSuperficie } from '../../procedural/humanoide/superficie.js';
import { escalar, menos, unitario, vezes } from '../../modulos/movimento/src/vetor.js';
import { exportarGltf } from '../../modulos/exportador-gltf/src/index.js';
import { clipesDoZumbi } from '../corpo/biblioteca.mjs';
import { medirClipes } from '../corpo/corpo.mjs';
import { atual, lerNova, migrarFicha, remedir } from './ficha-de-hoje.mjs';

export const ESQUELETO = ESQUELETO_DO_CORPO;
export { lerNova };

/* a pessoa que muda de forma é outra: sem sha256, sem aprovação e sem a marca da migração */
const outra = (ficha, id, muda) => ({ ...ficha, ...muda, id, niveis: Object.fromEntries(Object.keys(ficha.niveis).map((n) => [n, { forma: 'sem-aprovacao', sha256: null, aprovacao: null }])), migracao: null });
/** A mesma pessoa com todas as regiões do corpo `k` vezes mais largas. O rosto e o crânio não mudam. */
export function comLargura(ficha, k, id = `${ficha.id}-${Math.round(k * 100)}`) {
  const camadas = structuredClone(ficha.camadas);
  for (const x of Object.values(camadas.compleicao.regioes)) x.mm = arredondar(x.mm * k, 4);
  return remedir(outra(ficha, id, { camadas }));
}
/** A mesma pessoa no estado zumbi, com a mesma idade. */
export function comoZumbi(ficha) {
  const zumbi = migrarFicha(comEstado(resolver(atual(ficha)), 'zumbi', `${ficha.id}-zumbi`), { anos: ficha.idade.anos, origemDaIdade: ficha.idade.origem });
  return outra(zumbi, zumbi.id, {});
}

/* o fim de cada osso deste esqueleto, declarado por nome: o pivô de um osso, o ponto `ponta` de um apoio, ou a continuação do pai (a cabeça) */
const FIM = { quadril: 'lombar', lombar: 'torax', torax: 'pescoco', pescoco: 'cabeca', ombro: 'braco', braco: 'antebraco', antebraco: 'mao', coxa: 'canela', canela: 'pe' };
const emMm = (p) => p.map((x) => arredondar(x * 1000, 2));
function trecho(o) {
  const [base, lado] = o.nome.split('.'); const pivo = (n) => ESQUELETO.ossos.find((q) => q.nome === n).pivo; const de = emMm(o.pivo);
  const ate = emMm(base === 'cabeca' ? o.pivo.map((x, e) => 2 * x - pivo(o.pai)[e]) : FIM[base] ? pivo(lado ? `${FIM[base]}.${lado}` : FIM[base]) : ESQUELETO.apoios[o.nome].pontos.ponta);
  /* a frente é a do modelo (+z) sem a parte ao longo do osso; no pé, que aponta para a frente, é o alto */
  const eixo = unitario(menos(ate, de)); const para = base === 'pe' ? [0, 1, 0] : [0, 0, 1];
  return { de, ate, frente: unitario(menos(para, vezes(eixo, escalar(para, eixo)))).map((x) => arredondar(x, 6)) };
}
/** Os trechos declarados do esqueleto deste corpo. */
export const TRECHOS = Object.freeze(Object.fromEntries(ESQUELETO.ossos.filter((o) => !o.auxiliar).map((o) => [o.nome, trecho(o)])));

/** A superfície publicada de uma ficha: o corpo contínuo de perto, com a imagem. */
export function superficieDaFicha(ficha, id = ficha.id) {
  const m = malhaDaFicha(atual(ficha), { imagem: true });
  const vertices = m.vertices.map((p) => p.map((x) => arredondar(x, 2))); const faces = m.faces.map((f) => [...f]);
  const normais = normaisDosVertices(vertices, faces).map((p) => p.map((x) => arredondar(x, 3)));
  const ordem = new Map(ESQUELETO.ossos.map((o, i) => [o.nome, i]));
  return validarSuperficie({
    formato: FORMATO_DA_SUPERFICIE, id, tipo: 'corpo', esqueletoSha256: sha256DoEsqueleto(ESQUELETO), trechos: structuredClone(TRECHOS), vertices, faces, normais, vincos: [...m.vincos],
    pesos: m.pesos.map((p) => [...p].sort((x, y) => ordem.get(x[0]) - ordem.get(y[0]))), zonas: [...m.zonas], imagem: { referencia: `${id}.png`, repete: false },
    cantos: m.cantos.map((c) => c.map((p) => p.map((x) => Math.min(1, Math.max(0, arredondar(x, 5)))))),
    lugares: LUGARES.map((q) => ({ ...q })), buracos: [], extras: {},
  }, ESQUELETO);
}
/** A malha do gerador com a precisão inteira, para conferir a resposta da superfície contra ela. */
export const malhaDoGerador = (ficha) => { const { vertices, faces } = malhaDaFicha(atual(ficha)); return { vertices, faces }; };

/** As recusas de uma pessoa nas poses extremas e nos 13 movimentos; vazio é que ela passa. */
export function conferirPessoa(ficha, resolvidas = clipesDoZumbi()) {
  const f = atual(ficha); const poses = conferirFicha(f); if (poses.length) return poses;
  return medirClipes(f, resolvidas, { atravessa: false }).flatMap((c) => c.recusas);
}

/** O `.glb` de uma pessoa. `clipes` são os movimentos que vão dentro; sem eles, sai só a pele com os ossos. */
export function exportarFicha(ficha, clipes = []) {
  const f = atual(ficha); const m = malhaDaFicha(f); const { cores } = montar(f);
  const neutro = {
    V: new Map(m.vertices.map((p, i) => [i, p.map((x) => x / 1000)])),
    F: new Map(m.faces.map((vs, i) => [i, { id: i, vs: [...vs], cor: null, material: m.zonas[i], parte: 'corpo', liso: m.vincos[i], solido: true, tinta: [] }])),
    pesos: new Map(m.pesos.map((p, i) => [i, p])), partes: { corpo: { pivo: null } },
  };
  const materiais = Object.fromEntries([...new Set(m.zonas)].sort().map((z) => [z, { cor: cores[z], aspereza: 0.9, metalicidade: 0 }]));
  const altura = Math.max(...m.vertices.map((p) => p[1]));
  const { bytes } = exportarGltf({ nome: ficha.id, neutro, materiais, esqueleto: ESQUELETO, ossosPorVertice: 2, ...(clipes.length ? { clipes } : {}) });
  return { bytes, altura };
}
