/* realista-cacamba.js — a caçamba da picape de lataria curva: o vão que se tira do corpo, o volume sobre cada roda, e as linhas da tampa de trás e
   da divisa com a cabine. As medidas vêm de `E.cacamba` (`contornos.js`), as mesmas do carro simples: o piso, a borda, a parede da frente e o volume da
   roda. As paredes do lado e de trás seguem a chapa com espessura constante, porque a chapa é curva em planta e um vão reto a afinaria na ponta. A
   tampa é fixa: a linha dela corre pela face de trás, pela borda e pela parede de dentro. O que só a picape tem nasce aqui, e nenhum outro carro chama
   este arquivo. Medidas em mm; [x lateral, y altura, z comprimento], frente em +z. Função pura e determinística. */
import { noCaminho } from './realista-campo.js';
import { arredondar, encolher } from './realista-contornos.js';
import { caixa, osDois, porSecoes, prisma, unir } from './realista-solidos.js';

const cor = (material, liso = 30) => (liso ? { material, liso } : { material });
/* a espessura das paredes do lado e da tampa na borda, e a que altura abaixo dela a chapa se mede, já fora do canto redondo */
const [DO_LADO, DA_TAMPA, ABAIXO_DA_BORDA] = [66, 80, 52];
/* os cantos do vão em planta, o de trás e o da frente, o do pé das paredes e o da borda */
const [CANTO_DE_TRAS, CANTO_DA_FRENTE, NO_PE, NA_BORDA] = [70, 50, 18, 8];
/* o canto do volume da roda, de lado e em volta da face de dentro */
const [CANTO_DO_VOLUME, QUINA_DO_VOLUME] = [150, 16];
/* os frisos do piso: a meia largura, a fundura e o passo entre eles */
const FRISO = Object.freeze({ meia: 26, fundo: 5, passo: 118 });
/* a caixa da lanterna acaba antes da parede de dentro, e o que tem de sobrar entre as duas */
export const FUNDO_DA_LANTERNA = 84;
/** O que a conferência exige da borda e das paredes sobra daqui: a espessura pedida de cada uma, em mm. */
export const PAREDES_DA_CACAMBA = Object.freeze({ lado: DO_LADO, tampa: DA_TAMPA });

/** O esqueleto que o carro realista lê. A picape de cabine estendida tem uma janela atrás da porta e nenhuma porta de trás: a janela é da carroceria, como a
    `fixa` do SUV de duas portas. */
export function esqueletoDoRealista(E) {
  if (!E.cacamba || !E.janelas.traseira || E.portas.traseira) return E;
  const { traseira, ...janelas } = E.janelas;
  return { ...E, janelas: { ...janelas, fixa: traseira } };
}

/** O contorno do vão em planta, em [x, z], a altura do `piso` e a da `borda`, e onde a tampa começa por dentro em cada x. */
export function plantaDaCacamba(E, C) {
  const { A } = E;
  const { zFrente, piso, borda } = E.cacamba;
  const y = borda - ABAIXO_DA_BORDA;
  const doLado = (z) => noCaminho(C.corpo, [A.meiaLargura + 80, y, z], [0, y, z], 0, 200)[0] - DO_LADO;
  const daTampa = (x) => noCaminho(C.corpo, [x, y, C.limites.z[0]], [x, y, 0], 0, 400)[2] + DA_TAMPA;
  /* o canto de trás: onde as duas paredes se encontram */
  let [x, z] = [doLado(A.zT), daTampa(0)];
  for (let i = 0; i < 12; i += 1) { z = daTampa(x); x = doLado(z); }
  const longe = 2.2 * CANTO_DE_TRAS;
  const lado = []; const tras = [];
  const n = Math.max(2, Math.round((zFrente - z - 2 * longe) / 110));
  for (let i = 0; i <= n; i += 1) { const zi = zFrente - longe - ((zFrente - z - 2 * longe) * i) / n; lado.push([doLado(zi), zi]); }
  const m = Math.max(2, Math.round((x - longe) / 90));
  for (let i = m; i >= 1; i -= 1) { const xi = ((x - longe) * i) / m; tras.push([xi, daTampa(xi)]); }
  const meia = [[doLado(zFrente), zFrente], ...lado, [x, z], ...tras];
  const raios = [CANTO_DA_FRENTE, ...lado.map(() => 0), CANTO_DE_TRAS, ...tras.map(() => 0)];
  const contorno = [...meia, [0, daTampa(0)], ...meia.map(([a, b]) => [-a, b]).reverse()];
  return { contorno: arredondar(contorno, [...raios, 0, ...[...raios].reverse()], 10), piso, borda, daTampa };
}

/* o sólido entre alturas de um contorno em planta: `aneis` são `[y, quanto ele encolhe]`, de baixo para cima */
const emPe = (contorno, aneis, etiqueta) => porSecoes(aneis.map(([y, d]) => (d ? encolher(contorno, d) : contorno).map(([x, z]) => [x, y, z])), etiqueta);
const QUARTO = [0, 0.25, 0.5, 0.75, 1].map((t) => (t * Math.PI) / 2);

/** O vão da caçamba, o que se tira da lataria: `{ vao, sulcos }`, com o piso no escuro do interior das luzes e as paredes na cor da chapa, e, em `sulcos`, a linha
    da tampa na parede de dentro, de largura `largura` e fundura `funda`. */
export function recorteDaCacamba(E, C, { largura, funda, xDaLinha }) {
  const { volume, zFrente } = E.cacamba;
  const { contorno, piso, borda, daTampa } = plantaDaCacamba(E, C);
  const X = E.A.meiaLargura;
  const pe = QUARTO.map((g) => [piso + NO_PE * (1 - Math.cos(g)), NO_PE * (1 - Math.sin(g))]);
  const boca = QUARTO.map((g) => [borda + 2 - NA_BORDA * (1 - Math.sin(g)), -NA_BORDA * (1 - Math.cos(g))]);
  /* o piso é um sólido de material próprio, um fio menor em volta: com as duas paredes no mesmo plano a soma escolheria a cor face a face */
  const paredes = emPe(contorno, [[piso + 6, pe[1][1]], ...pe.slice(1).filter(([y]) => y > piso + 6.5), ...boca, [borda + 60, -NA_BORDA - 1]], cor('lataria'));
  const chao = emPe(contorno, [[piso, NO_PE + 0.3], [piso + 4, NO_PE - 7], [piso + 7, pe[1][1] + 0.3]], cor('mascara', 0));
  const zs = contorno.map(([, z]) => z);
  const frisos = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => caixa([i * FRISO.passo - FRISO.meia, i * FRISO.passo + FRISO.meia], [piso - FRISO.fundo, piso + 2], [daTampa(Math.abs(i * FRISO.passo) + FRISO.meia) + 46, Math.max(...zs) - 46], cor('mascara', 0)));
  /* o volume da roda: de lado, a volta do arco; a face de dentro tem a quina quebrada */
  const { x, y, zTras, zFrente: zAte } = volume;
  const deLado = arredondar([[zTras, piso - 200], [zAte, piso - 200], [zAte, y], [zTras, y]], [0, 0, CANTO_DO_VOLUME, CANTO_DO_VOLUME], 12);
  const volumes = y > piso ? osDois(porSecoes([...QUARTO.map((g) => [x + QUINA_DO_VOLUME * (1 - Math.cos(g)), QUINA_DO_VOLUME * (1 - Math.sin(g))]), [X, 0]].map(([xi, d]) => (d ? encolher(deLado, d) : deLado).map(([z, h]) => [xi, h, z])), cor('lataria'))) : [];
  const cheio = unir([paredes, chao, ...frisos]);
  const vao = volumes.length ? cheio.menos(unir(volumes)) : cheio;
  /* a linha da tampa na parede de dentro, do piso à borda */
  const zDaTampa = daTampa(xDaLinha);
  const sulcos = osDois(caixa([xDaLinha - largura / 2, xDaLinha + largura / 2], [piso + NO_PE, borda + 40], [zDaTampa - funda, zDaTampa + 12], cor('bolsao', 0)));
  return { vao, sulcos, zDaTampa, zFrente };
}

/** Os caminhos das frestas na chapa: `cabine`, a volta que separa a cabine da caçamba, de baixo de um lado a baixo do outro, e `tampa`, a da esquerda, da capa do
    para-choque até o vão. `pousado(de, ate)` é o primeiro ponto da chapa entre os dois; `yDaCapa` é a linha do para-choque de trás. */
export function linhasDaCacamba(E, C, { pousado, yDaCapa, xDaLinha, zDaTampa, passo }) {
  const { A } = E;
  const { linhaDaCabine: [[zL, yPe]], linhaNoArco, borda } = E.cacamba;
  const X = A.meiaLargura;
  const LONGE = 600;
  /* a volta de um canto: raios que saem de um ponto de dentro */
  const canto = (centro, plano, de, ate, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const g = ((de + ((ate - de) * i) / n) * Math.PI) / 180; const p = [...centro]; p[plano] += LONGE * Math.cos(g); p[1] += LONGE * Math.sin(g); return pousado(p, centro); });
  const reta = (a, b) => { const n = Math.max(1, Math.round(Math.abs(b - a) / passo)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
  const [xC, yC] = [X - 180, borda - 120];
  const meia = [...reta(0, xC - passo).map((x) => pousado([x, borda + 80, zL], [x, borda - 200, zL])), ...canto([xC, yC, zL], 0, 90, 0)];
  if (linhaNoArco) meia.push(...reta(yC - passo, yPe - 14).map((y) => pousado([X + 80, y, zL], [0, y, zL])));
  else { const yB = A.ySoleira + 150; meia.push(...reta(yC - passo, yB + passo).map((y) => pousado([X + 80, y, zL], [0, y, zL])), ...canto([xC, yB, zL], 0, 0, -90)); }
  const daBorda = canto([xDaLinha, borda - 120, zDaTampa + 60], 2, 180, 90);
  const tampa = [...reta(yDaCapa, borda - 120 - passo).map((y) => pousado([xDaLinha, y, A.zTras - 200], [xDaLinha, y, A.zT])), ...daBorda];
  const semRepetir = (pts) => pts.filter((p, i) => p && (i === 0 || !pts[i - 1] || Math.hypot(...p.map((v, k) => v - pts[i - 1][k])) > 0.8));
  const lado = semRepetir(meia);
  return { cabine: [...lado.slice(1).reverse(), lado[0], ...lado.slice(1).map(([x, y, z]) => [-x, y, z])], tampa: semRepetir(tampa) };
}

/** O puxador da tampa: um rebaixo escuro no meio dela, acima da placa. */
export function puxadorDaTampa(E, C, y) {
  const z = noCaminho(C.corpo, [0, y, E.A.zTras - 200], [0, y, 0], 0, 400)[2];
  return prisma('frente', arredondar([[-82, y - 17], [82, y - 17], [82, y + 17], [-82, y + 17]], 12, 5), [z - 200, z + 17], cor('bolsao', 0));
}
