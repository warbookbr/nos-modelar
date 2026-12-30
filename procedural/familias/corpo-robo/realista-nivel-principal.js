/* realista-nivel-principal.js — o nível principal do robô realista: o personagem de um jogo de computador, visto de perto. Os 56 ossos, os oito movimentos e as medidas são os do
 * realista; mudam os triângulos. Uma malha e quatro materiais: `prata`, `usinado`, `preto` (que leva a borracha e o vidro do visor) e `luz`.
 *
 * Contrato das regiões (`realista-nivel-principal-{tronco,bracos,pernas}.js`, um dono cada):
 *   - exportam uma função com o nome da região, `(ficha, arranjo)`, que devolve `[{ nome, osso, material, vertices, faces, normais }]`, em mm no repouso, dos dois lados;
 *   - `osso` é um dos 56; `material` é qualquer um do realista (borracha e vidro viram `preto` aqui); a peça dos dois lados termina em `.E` e `.D`;
 *   - os nomes que as medidas leem ficam: a sola começa com `sola`, a palma é `mao.E` e `mao.D` com a face de dentro plana no osso `mao`, e cada falange tem peça no osso dela;
 *   - cada peça é fechada e virada para fora, com a normal lisa contada por quadrilátero (`realista-nivel-perto-formas.js`, ou a opção de detalhe) e quina só onde a forma tem;
 *   - os motores não são delas: vêm de `realista-nivel-principal-motores.js`, nas medidas do arranjo, e o que gira em volta deles deixa a folga do realista;
 *   - o teto de cada uma está em `ORCAMENTO_DO_PRINCIPAL`, e o arquivo leva até 22.000 vértices: cada quina repete vértice, então a região fica em até 1,1 vértice por triângulo;
 *   - a região se prova sozinha com `contatoDoRealista(robo, { quadros: 60, extremos: true })`, `pecasSoltas` e `vaosNasEmendas`, os três vazios, sobre o nível inteiro;
 *   - `node tools/corpo-robo/principal.mjs` conta, `... pecas <região>` mostra o custo peça a peça e `... ver` desenha o nível ao lado do realista;
 *   - a redução acompanha a face de fora de cada placa: a folha de dentro, escondida, pode se afastar mais que a flecha. */
import { arranjoDoRealista } from './realista-arranjo.js';
import { bracos } from './realista-nivel-principal-bracos.js';
import { motores as motoresDoPrincipal } from './realista-nivel-principal-motores.js';
import { pernas } from './realista-nivel-principal-pernas.js';
import { tronco } from './realista-nivel-principal-tronco.js';
import { esqueletoRealista } from './realista.js';
import { montarRobo } from './robo.js';

export const PARTES_DO_PRINCIPAL = Object.freeze({ tronco, bracos, pernas });
export const ORCAMENTO_DO_PRINCIPAL = Object.freeze({ motores: 3000, tronco: 5200, bracos: 6100, pernas: 5700 });
export const TETOS_DO_PRINCIPAL = Object.freeze({ triangulos: 20000, vertices: 22000, materiais: 4, malhas: 1 });
const MATERIAL = Object.freeze({ borracha: 'preto', vidro: 'preto' });
const cor = (q) => (q.motor ? 'motor' : q.nome.startsWith('sola') ? 'sola' : 'carcaca');

/** As peças do nível com o material do nível e a cor que as medidas leem. */
export function pecasDoPrincipal(ficha, motores, arranjo = arranjoDoRealista(ficha)) {
  return [...motoresDoPrincipal(arranjo, motores.ossos.slice(0, 24)), ...Object.values(PARTES_DO_PRINCIPAL).flatMap((parte) => parte(ficha, arranjo))]
    .map((q) => ({ ...q, material: MATERIAL[q.material] ?? q.material, cor: cor(q) }));
}

/** O robô no formato de `montarRealista`, que `contatoDoRealista` e `exportarRobo` aceitam. */
export function montarNivelPrincipal(ficha) {
  const robo = montarRobo(ficha), arranjo = arranjoDoRealista(ficha), motores = esqueletoRealista(robo.motores, arranjo);
  return { ...robo, motores, arranjo, deMotores: robo.motores, blocos: pecasDoPrincipal(ficha, motores, arranjo), materiais: true };
}
