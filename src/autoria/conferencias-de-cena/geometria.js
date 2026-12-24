/* geometria.js — a caixa de uma peça posta na cena, com giro qualquer em y, e as medidas entre duas delas. Núcleo puro: sem disco, sem
 * relógio, sem acaso, e sem saber o que é a peça.
 *
 * A caixa posta (`porCaixa`) guarda a pegada, que é o retângulo girado visto de cima com os cantos em ordem, a faixa de altura e a caixa
 * alinhada ao mundo, que serve de fase ampla. A medida entre pegadas usa os eixos dos dois retângulos, e não a caixa alinhada, para o
 * giro de 45 graus não acusar o canto vazio. O giro positivo leva +z a +x, como o `rotY` da âncora do exportador glTF. */
import { caixasSeparadas } from '../contato-de-solidos.js';

const SENO_E_COSSENO = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/** O seno e o cosseno do giro em graus, exatos nos múltiplos de 90. */
export function senoECosseno(graus) {
  const g = ((graus % 360) + 360) % 360;
  if (g % 90 === 0) return SENO_E_COSSENO[(g / 90) % 4];
  const r = (g * Math.PI) / 180;
  return [Math.sin(r), Math.cos(r)];
}

/** A caixa `{ min, max }` do referencial da peça, girada em y e levada à posição. */
export function porCaixa({ min, max }, posicao, giro = 0) {
  const [s, c] = senoECosseno(giro);
  const pegada = [[min[0], min[2]], [max[0], min[2]], [max[0], max[2]], [min[0], max[2]]]
    .map(([x, z]) => [posicao[0] + x * c + z * s, posicao[2] - x * s + z * c]);
  const y = [posicao[1] + min[1], posicao[1] + max[1]];
  const xs = pegada.map((p) => p[0]); const zs = pegada.map((p) => p[1]);
  return {
    pegada, y, eixos: [[c, -s], [s, c]],
    mundo: { min: [Math.min(...xs), y[0], Math.min(...zs)], max: [Math.max(...xs), y[1], Math.max(...zs)] },
  };
}

const projetar = (pontos, [ex, ez]) => {
  const v = pontos.map(([x, z]) => x * ex + z * ez);
  return [Math.min(...v), Math.max(...v)];
};
/* quanto é preciso andar numa direção para dois intervalos deixarem de se cruzar; negativo é a folga entre eles */
const invasao = ([a0, a1], [b0, b1]) => Math.min(a1 - b0, b1 - a0);

/** Quanto a pegada de `a` entra na de `b`, em metro: o menor deslocamento que as separa. Zero é encostar e negativo é folga. */
export function invasaoNaPegada(a, b) {
  return Math.min(...[...a.eixos, ...b.eixos].map((e) => invasao(projetar(a.pegada, e), projetar(b.pegada, e))));
}

/** A mesma medida com a altura: o menor deslocamento, na pegada ou na vertical, que separa as duas caixas. */
export function invasaoNoVolume(a, b) {
  if (caixasSeparadas(a.mundo, b.mundo, 0)) return Math.min(...[0, 1, 2].map((e) => invasao([a.mundo.min[e], a.mundo.max[e]], [b.mundo.min[e], b.mundo.max[e]])));
  return Math.min(invasaoNaPegada(a, b), invasao(a.y, b.y));
}

/** Quanto a pegada de `a` passa para fora da de `b`, em metro; zero ou negativo quando ela está inteira dentro. */
export function sobraNaPegada(a, b) {
  return Math.max(...b.eixos.map((e) => {
    const [a0, a1] = projetar(a.pegada, e); const [b0, b1] = projetar(b.pegada, e);
    return Math.max(b0 - a0, a1 - b1);
  }));
}

/** A área comum das duas pegadas, em metro quadrado: a pegada de `a` recortada pelos quatro lados da de `b`. */
export function areaComum(a, b) {
  let poligono = a.pegada;
  for (const e of b.eixos) {
    const [b0, b1] = projetar(b.pegada, e);
    for (const dentro of [(p) => p[0] * e[0] + p[1] * e[1] - b0, (p) => b1 - p[0] * e[0] - p[1] * e[1]]) {
      const saida = [];
      poligono.forEach((p, i) => {
        const q = poligono[(i + 1) % poligono.length];
        const dp = dentro(p); const dq = dentro(q);
        if (dp >= 0) saida.push(p);
        if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) { const t = dp / (dp - dq); saida.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      });
      poligono = saida;
      if (poligono.length < 3) return 0;
    }
  }
  return Math.abs(poligono.reduce((soma, p, i) => { const q = poligono[(i + 1) % poligono.length]; return soma + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
}

/** Os eixos da câmera ortogonal que olha para baixo: `para` vai da câmera à cena. O azimute 0 é a câmera do lado de +z e o 90 a do lado
 *  de +x, a mesma convenção da vista oblíqua do exportador glTF. */
export function eixosDaCamera({ elevacao, azimute }) {
  const e = (elevacao * Math.PI) / 180; const a = (azimute * Math.PI) / 180;
  const [se, ce, sa, ca] = [Math.sin(e), Math.cos(e), Math.sin(a), Math.cos(a)];
  return { para: [-ce * sa, -se, -ce * ca], direita: [ca, 0, -sa], cima: [-se * sa, ce, -se * ca] };
}

const produto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const cantosDe = (caixa) => caixa.pegada.flatMap(([x, z]) => caixa.y.map((y) => [x, y, z]));

/** O retângulo que a caixa ocupa na tela, em metro. */
export function naTela(caixa, camera) {
  const cantos = cantosDe(caixa);
  const u = cantos.map((p) => produto(p, camera.direita)); const v = cantos.map((p) => produto(p, camera.cima));
  return { u: [Math.min(...u), Math.max(...u)], v: [Math.min(...v), Math.max(...v)] };
}

/** Se `a` está na frente de `b` para a câmera. O plano que separa as duas caixas decide: a que fica do lado da câmera está na frente. Dois
 *  planos que se contradizem, ou um plano visto de perfil, dizem que nenhuma linha de visão passa pelas duas, e nenhuma cobre a outra. As
 *  caixas que se cruzam não têm plano, e vale a de centro mais perto da câmera. */
export function estaNaFrente(a, b, { para }, tolerancia) {
  let separadas = false; let frente = false; let tras = false;
  const olhar = ([a0, a1], [b0, b1], afasta) => {
    const lado = a0 >= b1 - tolerancia ? 1 : b0 >= a1 - tolerancia ? -1 : 0;
    if (lado === 0) return;
    separadas = true;
    if (lado * afasta < -1e-12) frente = true;
    if (lado * afasta > 1e-12) tras = true;
  };
  for (const e of [...a.eixos, ...b.eixos]) olhar(projetar(a.pegada, e), projetar(b.pegada, e), e[0] * para[0] + e[1] * para[2]);
  olhar(a.y, b.y, para[1]);
  if (separadas) return frente && !tras;
  const centro = (caixa) => cantosDe(caixa).reduce((s, p) => s + produto(p, para), 0);
  return centro(a) < centro(b);
}
