/* corpo-de-hoje.mjs — o adaptador: o único arquivo deste território que lê `procedural/familias/corpo/`. Publica o corpo de hoje como `modelar.superficie-do-corpo@1`,
 * varia a largura de uma ficha, confere se uma pessoa passa nas medidas e a exporta para a página. Vai para a família quando o plano do corpo abrir. */
import { ESQUELETO_DO_CORPO } from '../../procedural/familias/corpo/corpo.js';
import { conferirFicha } from '../../procedural/familias/corpo/conferencia.js';
import { comEstado, malhaDaFicha, montar, resolver } from '../../procedural/familias/corpo/ficha.js';
import { arredondar, folgas, normaisDosVertices } from '../../procedural/humanoide/contas.js';
import { sha256DoEsqueleto } from '../../procedural/humanoide/esqueleto.js';
import { LUGARES } from '../../procedural/humanoide/lugar.js';
import { FORMATO_DA_SUPERFICIE, validarSuperficie } from '../../procedural/humanoide/superficie.js';
import { exportarGltf } from '../../modulos/exportador-gltf/src/index.js';
import { clipesDoZumbi } from '../corpo/biblioteca.mjs';
import { medirClipes } from '../corpo/corpo.mjs';
import { lerSalva } from '../corpo/fichas.mjs';

export const ESQUELETO = ESQUELETO_DO_CORPO;
export { lerSalva };

/** A mesma pessoa com todas as regiões do corpo `k` vezes mais largas. O rosto não muda. */
export function comLargura(ficha, k, id = `${ficha.id}-${Math.round(k * 100)}`) {
  const { malha: _, cores: __, ...resto } = structuredClone(ficha);
  for (const r of Object.keys(resto.camadas.compleicao.regioes)) resto.camadas.compleicao.regioes[r] = arredondar(resto.camadas.compleicao.regioes[r] * k, 4);
  return { ...resto, id, forma: 'sem-aprovacao' };
}
/** A mesma pessoa no estado zumbi. */
export const comoZumbi = (ficha) => comEstado(resolver(ficha), 'zumbi', `${ficha.id}-zumbi`);

/** A superfície publicada de uma ficha: o corpo contínuo de perto, com a imagem. */
export function superficieDaFicha(ficha, id = ficha.id) {
  const m = malhaDaFicha(ficha, { imagem: true });
  const vertices = m.vertices.map((p) => p.map((x) => arredondar(x, 2))); const faces = m.faces.map((f) => [...f]);
  const normais = normaisDosVertices(vertices, faces).map((p) => p.map((x) => arredondar(x, 3)));
  const ordem = new Map(ESQUELETO.ossos.map((o, i) => [o.nome, i]));
  return validarSuperficie({
    formato: FORMATO_DA_SUPERFICIE, id, esqueletoSha256: sha256DoEsqueleto(ESQUELETO), vertices, faces, normais,
    pesos: m.pesos.map((p) => [...p].sort((a, b) => ordem.get(a[0]) - ordem.get(b[0]))), zonas: [...m.zonas],
    cantos: m.cantos.map((c) => c.map((p) => p.map((x) => Math.min(1, Math.max(0, arredondar(x, 5)))))),
    lugares: LUGARES.map((q) => ({ ...q })), buracos: [], folga: folgas(vertices, faces, normais),
  }, ESQUELETO);
}
/** A malha do gerador com a precisão inteira, para conferir a resposta da superfície contra ela. */
export const malhaDoGerador = (ficha) => { const { vertices, faces } = malhaDaFicha(ficha); return { vertices, faces }; };

/** As recusas de uma pessoa nas poses extremas e nos 13 movimentos; vazio é que ela passa. */
export function conferirPessoa(ficha, resolvidas = clipesDoZumbi()) {
  const poses = conferirFicha(ficha); if (poses.length) return poses;
  return medirClipes(ficha, resolvidas, { atravessa: false }).flatMap((c) => c.recusas);
}

/** O `.glb` de uma pessoa. `clipes` são os movimentos que vão dentro; sem eles, sai só a pele com os ossos. */
export function exportarFicha(ficha, clipes = []) {
  const m = malhaDaFicha(ficha); const { cores } = montar(ficha);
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
