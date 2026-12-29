/* imagens.mjs — as imagens do robô na luz de estúdio: a tira de quadros de um andar, de lado e de frente, e dois robôs parados lado a lado em três vistas. */
import { lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/cinematica.js';
import { pngInteiro } from '../../modulos/textura/src/png.js';
import { desenharNoEstudio } from '../../procedural/familias/corpo/luz-de-estudio.js';
import { cena } from '../../procedural/familias/corpo-robo/medidas.js';
import { malhaPosta, somarObjeto } from './postura.mjs';

const LADO = -Math.PI / 2, FRENTE = 0, TRES_QUARTOS = -Math.PI / 5;
const imagem = (largura, altura) => ({ largura, altura, rgba: new Uint8ClampedArray(largura * altura * 4) });
/* o chão: uma placa fina, para se ver se o pé toca ou passa dele */
function comChao(m, meiaLargura, meioFundo) {
  const base = m.V.length, y = -12, x = meiaLargura, z = meioFundo;
  m.V.push([-x, y, -z], [x, y, -z], [x, 0, -z], [-x, 0, -z], [-x, y, z], [x, y, z], [x, 0, z], [-x, 0, z]);
  for (const [f, n] of [[[3, 6, 2], [0, 1, 0]], [[3, 7, 6], [0, 1, 0]], [[4, 5, 6], [0, 0, 1]], [[4, 6, 7], [0, 0, 1]], [[0, 7, 3], [-1, 0, 0]], [[0, 4, 7], [-1, 0, 0]], [[0, 2, 1], [0, 0, -1]], [[0, 3, 2], [0, 0, -1]], [[1, 2, 6], [1, 0, 0]], [[1, 6, 5], [1, 0, 0]]]) { m.faces.push(f.map((i) => i + base)); m.N.push([n, n, n]); }
  return m;
}

/** Os quadros de um movimento, uma linha de lado e outra de frente, todos com a mesma câmera; o que não repete vai até o último instante, e o que vira ganha uma linha vista de cima.
 * `instantes` troca os instantes dos quadros, em segundo. */
export function tiraDoMovimento(robo, id, { quadros = 8, w = 320, h = 420, instantes } = {}) {
  const mov = robo.movimentos.find((m) => m.id === id), { duracao, repete } = mov.clipe, c = cena(robo, mov);
  const quando = instantes ?? Array.from({ length: quadros }, (_, i) => (duracao * i) / (repete ? quadros : quadros - 1));
  const vistas = [[LADO, 0], [FRENTE, 0], ...(id === 'virar' ? [[FRENTE, 1.45]] : [])];
  const H = robo.ficha.altura, img = imagem(w * quando.length, h * vistas.length);
  quando.forEach((t, i) => {
    const agora = c.em(t), m = comChao(malhaPosta(robo, c.prep, lerClipe(c.prep, mov.clipe).postura(t)), 330, 500);
    for (const o of agora.objetos) somarObjeto(m, o);
    vistas.forEach(([rumo, cima], linha) => desenharNoEstudio(img, i * w, linha * h, w, h, { ...m, alvo: [0, H * 0.5, rumo === LADO ? H * 0.07 : 0], rumo, cima, meiaAltura: H * 0.54 }));
  });
  return pngInteiro(img);
}

/** Robôs parados, um por linha, de frente, de lado e em três quartos, na mesma escala. */
export function vistasParadas(robos, { w = 420, h = 620 } = {}) {
  const img = imagem(w * 3, h * robos.length), H = Math.max(...robos.map((r) => r.ficha.altura));
  robos.forEach((robo, linha) => {
    const prep = prepararEsqueleto(robo.motores), postura = lerClipe(prep, robo.movimentos.find((m) => m.id === 'parado').clipe).postura(0);
    const m = comChao(malhaPosta(robo, prep, postura), 420, 420);
    [FRENTE, LADO, TRES_QUARTOS].forEach((rumo, i) => desenharNoEstudio(img, i * w, linha * h, w, h, { ...m, alvo: [0, H * 0.5, 0], rumo, cima: i === 2 ? 0.12 : 0, meiaAltura: H * 0.53 }));
  });
  return pngInteiro(img);
}
