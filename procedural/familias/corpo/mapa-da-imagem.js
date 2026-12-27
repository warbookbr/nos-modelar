/* mapa-da-imagem.js — o lugar de cada canto do corpo na imagem do personagem. O corpo de base é aberto uma vez em ilhas (`molde-da-imagem.js`), postas em
   `lugares-da-imagem.js`, e daí em diante o nome do canto dá o pixel: a largura do corpo, o rosto e a pose não entram na conta.
   O que só uns têm fica em celas próprias, na ordem em que a ficha o diz: as feridas (as do corpo primeiro, da 1 em diante; as do rosto da 8 para trás), os ossos
   delas e os dentes. A mecha usa o lugar do cabelo que ela troca, e a beira da ferida, o da pele. */
import { corpoDeBase } from './corpo-de-base.js';
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { LUGARES } from './lugares-da-imagem.js';
import { LADO, PASSOS } from './medidas-da-imagem.js';
import { fazerMolde, nomesDaPlaca, nomesDaTampa, nomesDoQuadro } from './molde-da-imagem.js';

const nao = (m) => { throw new Error(`corpo: ${m}`); };
export const FERIDAS = 8, OSSOS = 8, DENTES = Object.freeze({ cima: [1, 10], baixo: [11, 10], ferida: [21, 8] });
/* o raio de cada volta da ferida na cela, em fração do raio dela: do pano, por fora, ao meio */
const RAIO = { pano: 1, rasgo: 0.88, labio: 0.72, dentro: 0.48, meio: 0 };
const RAIO_DA_CELA = (n) => (n <= 2 ? 16.5 : 12.5), OSSO = [9, 17];
/* o dente aberto em pixels: a frente, a ponta e as costas uma embaixo da outra, e os dois lados junto da frente. Uma linha por face, na ordem de `dente` */
const DENTE = (() => { const [A, B, C, D] = [[2, 0], [5.5, 0], [2, 5], [5.5, 5]], [E, G] = [[2, 6.7], [5.5, 6.7]], [A2, B2] = [[2, 12], [5.5, 12]]; return [[A, D, B], [A, C, D], [C, G, D], [C, E, G], [A2, G, E], [A2, B2, G], [A, [0.3, 5], C], [B, D, [7.2, 5]]]; })();

const guardados = new Map(); let malhaDeBase = null;
/** Quem faz a malha do corpo de base, para o molde: `cabeca-no-corpo.js` se apresenta aqui, porque é ele que usa este mapa. */
export const usarGerador = (f) => { malhaDeBase = f; };
const tubosDeBase = new Map(corpoDeBase().tubos.map((t) => [t.id, t]));
function moldeDoCorpo() {
  if (!guardados.has('molde')) {
    const base = corpoDeBase(); const perfil = { ...base, esqueleto: ESQUELETO_DO_CORPO, rosto: {}, tubos: base.tubos.map((t) => ({ ...t, secoes: t.secoes.map((s) => ({ zona: 'pele', ...s })) })) };
    const m = malhaDeBase(perfil, { quadro: (id, i, k) => nomesDoQuadro(tubosDeBase, id, i, k), tampa: nomesDaTampa, placa: nomesDaPlaca });
    guardados.set('molde', fazerMolde({ tubos: tubosDeBase, malha: m.cantos, vertices: m.faces.map((f) => f.map((v) => m.vertices[v])) }));
  }
  return guardados.get('molde');
}
const VOLTA = [([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x]];
const naImagem = (ilha, p) => { const [x, y, volta = 0, escala = 1] = LUGARES[ilha] ?? nao(`a ilha '${ilha}' não tem lugar na imagem`); const [u, v] = VOLTA[volta](p); return [x + u * escala, y + v * escala].map((c) => Math.round(c / LADO * PASSOS) / PASSOS); };
/** O lugar de cada nome do molde na imagem, de 0 a 1, com v para baixo. É o mesmo para todo personagem. */
export function pontosDaImagem() {
  if (!guardados.has('pontos')) guardados.set('pontos', new Map([...moldeDoCorpo().lugares].map(([n, p]) => [n, naImagem(n.slice(0, n.indexOf('|')), p)])));
  return guardados.get('pontos');
}
const arredondar = (p) => p.map((c) => Math.round(c * PASSOS) / PASSOS);
const mistura = (l) => [0, 1].map((e) => l.reduce((s, p) => s + p[e], 0) / l.length);

/** O mapa de uma malha: o que `tubos.js`, `cabeca.js` e `ferida.js` perguntam a cada face. `ilhaDe` diz de que ilha é uma coordenada que ele deu. */
export function mapaDaImagem() {
  const pontos = pontosDaImagem(), ilhas = new WeakMap(); let ossos = 0, daFerida = 0, doCorpo = 0;
  const de = (nome) => { const p = pontos.get(nome) ?? nao(`o ponto '${nome}' não tem lugar na imagem`); ilhas.set(p, nome.slice(0, nome.indexOf('|'))); return p; };
  const novo = (p, ilha) => { const r = arredondar(p); ilhas.set(r, ilha); return r; };
  /* a cela de uma ferida: `pele` guarda o lugar do ponto na pele em volta, `cela` o dele do lábio para dentro */
  function cela(numero, dono) {
    const ilha = `ferida-${numero}`, pele = new Map(), dentro = new Map(), dosOssos = new Map(), raio = RAIO_DA_CELA(numero); let daPele = null;
    return {
      dono,
      abrir(l, recusar) { for (const [v, uv] of l) { const tem = pele.get(v); if (tem && tem !== uv) recusar('atravessa a emenda da pele na imagem; ponha-a num trecho que não passe da nuca, das costas nem do lado de dentro do braço ou da perna'); pele.set(v, uv); daPele = ilhas.get(uv); } },
      pele(v, uv) { pele.set(v, novo(uv, daPele)); },
      anel(vs, nivel) { vs.forEach((v, i) => { const a = 2 * Math.PI * i / vs.length, r = raio * RAIO[nivel]; dentro.set(v, novo(naImagem(ilha, [r * Math.cos(a), -r * Math.sin(a)]), ilha)); }); },
      dentroDe(fora, vs, fracao) { const l = fora.map((v) => dentro.get(v)), c = mistura(l); vs.forEach((v, i) => dentro.set(v, novo(l[i].map((x, e) => c[e] + (x - c[e]) * fracao), ilha))); },
      face(vs, parte) {
        if (parte === 'pele' || parte === 'cela') return vs.map((v) => (parte === 'pele' ? pele : dentro).get(v) ?? nao(`um ponto da ferida ${numero} não tem lugar na imagem`));
        if (!dosOssos.has(parte.osso)) { if (ossos >= OSSOS) nao(`as feridas têm mais de ${OSSOS} ossos, e a imagem tem lugar para ${OSSOS}; use menos barras`); ossos += 1; dosOssos.set(parte.osso, `osso-da-ferida-${ossos}`); }
        const nome = dosOssos.get(parte.osso); return parte.cantos.map(([k, j]) => novo(naImagem(nome, [k * OSSO[0] / 4, OSSO[1] * (1 - j / 3)]), nome));
      },
    };
  }
  const placa = (q) => nomesDaPlaca(q).map(de);
  /* o lugar, na imagem, dos pontos de uma volta de placas da cabeça */
  const daVolta = (volta, placas) => { const l = new Map(placas.flatMap((q) => { const uv = placa(q); return q.pontos.map((n, i) => [n, uv[i]]); })); return { volta: volta.map((n) => l.get(n)), todos: [...l.values()] }; };
  return {
    ilhaDe: (uv) => ilhas.get(uv),
    quadro: (id, i, k) => nomesDoQuadro(tubosDeBase, id, i, k).map(de),
    tampa: (id, n) => nomesDaTampa(id, n)?.map(de) ?? null,
    /* o ponto novo no meio de um lado de placa, na fração `t` dele: é o do laço da boca, e a placa só se reparte */
    entre: (a, b, t) => novo(a.map((x, e) => x + (b[e] - x) * t), ilhas.get(a)),
    placa,
    ferida(k) { doCorpo = Math.max(doCorpo, k + 1); if (k >= FERIDAS) nao(`há mais de ${FERIDAS} feridas, e a imagem tem lugar para ${FERIDAS}`); return cela(k + 1); },
    feridaDoRosto(k, contorno, placas) {
      const numero = FERIDAS - k; if (numero <= doCorpo) nao(`há mais de ${FERIDAS} feridas, contando as do rosto, e a imagem tem lugar para ${FERIDAS}`);
      const c = cela(numero), { volta, todos } = daVolta(contorno, placas), centro = mistura(todos); return { ...c, volta, noRaio: (v, i, u) => c.pele(v, centro.map((x, e) => x + (volta[i][e] - x) * u)) };
    },
    /* a mecha é um leque do contorno à ponta: a ponta fica onde a menor face dela é a maior possível */
    mecha(contorno, placas) {
      const { volta } = daVolta(contorno, placas), a = [0, 1].map((e) => Math.min(...volta.map((p) => p[e]))), b = [0, 1].map((e) => Math.max(...volta.map((p) => p[e])));
      const menor = (p) => Math.min(...volta.map((q, i) => { const r = volta[(i + 1) % volta.length]; return -((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / Math.hypot(r[0] - q[0], r[1] - q[1]); }));
      let melhor = mistura(volta), nota = menor(melhor); for (let i = 1; i < 24; i += 1) for (let j = 1; j < 24; j += 1) { const p = [a[0] + (b[0] - a[0]) * i / 24, a[1] + (b[1] - a[1]) * j / 24], n = menor(p); if (n > nota + 1e-9) { nota = n; melhor = p; } }
      return [...volta, novo(melhor, 'cabelo')];
    },
    dente(fila, i) {
      const [de1, quantos] = DENTES[fila]; const k = fila === 'ferida' ? daFerida : i; if (fila === 'ferida') daFerida += 1; if (k >= quantos) nao(`há mais de ${quantos} dentes ${fila === 'ferida' ? 'nas feridas' : `na fileira de ${fila}`}, e a imagem tem lugar para ${quantos}`);
      const ilha = `dente-${de1 + k}`; const cantos = new Map(); return (face, viraOX) => DENTE[face].map((p) => { const q = viraOX ? [7.5 - p[0], p[1]] : p, c = `${q}`; if (!cantos.has(c)) cantos.set(c, novo(naImagem(ilha, q), ilha)); return cantos.get(c); });
    },
  };
}
