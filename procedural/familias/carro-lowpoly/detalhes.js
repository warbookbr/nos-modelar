/* detalhes.js — a camada 5 do carro low poly, os detalhes: as vistas, na entrada de `solidoPelasVistas`
   (procedural/nucleo/lacos-pelas-vistas.js), de cada detalhe e do recorte que a carroceria perde para ele. Os detalhes leem o esqueleto
   e as camadas de baixo e não mudam a silhueta: a sombra da carroceria com os detalhes no lugar é a mesma de antes deles.

   - para-choques (a escolha `paraChoque`, `contornos.js`): no `peca`, cada para-choque é a interseção do corpo de baixo com a caixa
     que a folha lateral desenha (`E.paraChoques`, do bloco da ponta até o fim do retorno pelo flanco): o lado é o perfil do corpo
     recortado pela caixa, a frente e a planta são as do corpo de baixo. A carroceria perde a caixa inteira (o recorte, que passa
     `FOLGA_DO_RECORTE` mm para fora), e o para-choque a enche: as faces de fora ficam onde a lataria estava, e as de dentro encostam na
     carroceria, sem volume comum. Técnica: peça à parte rente, com material próprio na receita.
   - frestas das portas e da soleira (a escolha `fresta`): em volta de cada porta inteira (`E.portas`, a dianteira fechada e a traseira
     aberta na coluna B, cujo fundo corre junto da soleira), um sulco de `LARGURA_DA_FRESTA` mm centrado na linha da folha e
     `PROFUNDIDADE_DA_FRESTA` mm para dentro da lataria, na perpendicular dela na seção. Cada porta sai em cadeias abertas (a dianteira
     partida no meio do fundo e do alto), cada cadeia é uma interseção: o lado é a faixa em volta da cadeia, a frente é a tira da
     superfície do lado na seção (o corpo de baixo e a estufa), e a planta a cobre. No `vinco`, a carroceria perde o sulco; na `linha`,
     perde o mesmo sulco e a tira rente o enche (a parte `frestas`), com a face de fora no plano da lataria, como o vidro rente.

   Os trechos do lado de cada fresta levam o nome da camada da folha lateral (`portaDianteira`, `portaTraseira`), e os da frente e da
   planta começam por ele: a conferência acha a linha da folha pelo nome da face.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. x positivo é o
   lado esquerdo (`Esq`). Função pura e determinística. */
import { menorXDasCadeias } from './contornos.js';
import { deslocar, tira } from './vidros.js';

/* a largura do sulco da fresta, em mm: as paredes ficam a 4 mm da linha da folha na vista de lado, dentro dos 5 mm do gate do trecho */
export const LARGURA_DA_FRESTA = 8;
/* a profundidade do sulco, em mm */
export const PROFUNDIDADE_DA_FRESTA = 10;
/* quanto o recorte passa da lataria para fora, em mm */
export const FOLGA_DO_RECORTE = 30;

export const LADOS = Object.freeze({ Esq: 1, Dir: -1 });
/** As camadas da folha lateral que as frestas desenham. */
export const CAMADAS_DAS_FRESTAS = Object.freeze({ dianteira: 'portaDianteira', traseira: 'portaTraseira' });
export const PARA_CHOQUES = Object.freeze(['dianteiro', 'traseiro']);
const maiuscula = (s) => s[0].toUpperCase() + s.slice(1);
const caixa = (pts, e) => [Math.min(...pts.map((q) => q[e])), Math.max(...pts.map((q) => q[e]))];
const espelharX = (trechos) => Object.fromEntries(Object.entries(trechos).reverse().map(([nome, pts]) => [nome, pts.map(([x, y]) => [-x, y]).reverse()]));
const retangulo = (prefixo, [u0, u1], [v0, v1]) => ({
  [`${prefixo}U0`]: [[u0, v0], [u1, v0]], [`${prefixo}V1`]: [[u1, v0], [u1, v1]], [`${prefixo}U1`]: [[u1, v1], [u0, v1]], [`${prefixo}V0`]: [[u0, v1], [u0, v0]],
});
const prefixar = (prefixo, trechos) => Object.fromEntries(Object.entries(trechos).map(([nome, pts]) => [`${prefixo}${maiuscula(nome)}`, pts]));

/* ------------------------------------------------------------ frestas */

/* a cadeia com as pontas recolhidas `d` mm pela reta do trecho da ponta */
function aparar(cadeia, d) {
  const ponta = (p, q) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [p[0] + ((q[0] - p[0]) * d) / L, p[1] + ((q[1] - p[1]) * d) / L];
  };
  return [ponta(cadeia[0], cadeia[1]), ...cadeia.slice(1, -1), ponta(cadeia.at(-1), cadeia.at(-2))];
}

/** As cadeias abertas de cada porta, em [z, y], com o nome da camada da folha: a dianteira, fechada, partida no meio do fundo e no meio
    do lado oposto a ele, com as duas metades se encontrando de topo no meio de um trecho reto; a traseira, aberta na coluna B, com as
    pontas recolhidas meia largura de fresta, para a faixa dela encostar de topo na parede da faixa da coluna B, que a dianteira desenha
    (com as pontas no meio da coluna, o sulco da traseira partia o fundo da coluna ao meio, em triângulos finos). */
export function cadeiasDasPortas(E) {
  const anel = E.portas.dianteira;
  const n = anel.length;
  const k = Math.floor((n - 1) / 2);
  const meio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const m0 = meio(anel[n - 1], anel[0]);
  const m1 = meio(anel[k], anel[k + 1]);
  return [
    { camada: CAMADAS_DAS_FRESTAS.dianteira, nome: 'portaDianteira1', pts: [m0, ...anel.slice(0, k + 1), m1] },
    { camada: CAMADAS_DAS_FRESTAS.dianteira, nome: 'portaDianteira2', pts: [m1, ...anel.slice(k + 1), m0] },
    { camada: CAMADAS_DAS_FRESTAS.traseira, nome: 'portaTraseira', pts: aparar(E.portas.traseira, LARGURA_DA_FRESTA / 2) },
  ];
}

/* a superfície do lado da carroceria na seção, meio lado (x > 0), subindo de y0 a y1: o corpo de baixo e a estufa, que começa no último
   ponto dele, estendidos pelas retas das pontas */
const superficieDoLado = (E, y0, y1) => menorXDasCadeias([[...E.corpo, ...E.estufa.slice(1)]], y0, y1);

/* as vistas de uma cadeia do lado `sx`, com a tira de `de` a `ate` mm para fora da superfície */
function vistasDaFresta(E, { camada, nome, pts }, sx, de, ate, { fundoReto = false } = {}) {
  const w = LARGURA_DA_FRESTA / 2;
  /* a faixa em volta da cadeia: o anel da linha deslocada para um lado e, de volta, para o outro */
  const faixa = [...deslocar(pts, w), ...deslocar(pts, -w).reverse()];
  const [y0, y1] = caixa(faixa, 1);
  const [z0, z1] = caixa(faixa, 0);
  const alem = Math.max(Math.abs(de), Math.abs(ate)) + 1;
  /* subindo pela superfície do lado esquerdo, a direita é para fora */
  const sup = superficieDoLado(E, y0 - alem, y1 + alem);
  /* com o fundo reto, o fundo da tira é a corda das pontas dele, que a seção convexa deixa por dentro */
  const t = tira(sup, de, ate);
  let frente = prefixar(nome, fundoReto ? { ...t, fundo: [t.fundo[0], t.fundo.at(-1)] } : t);
  const xs = Object.values(frente).flat().map(([x]) => x);
  let planta = retangulo(`${nome}Planta`, [Math.min(...xs) - 1, Math.max(...xs) + 1], [z0 - 1, z1 + 1]);
  if (sx < 0) { frente = espelharX(frente); planta = espelharX(planta); }
  return { lado: { trechos: { [camada]: [...faixa, faixa[0]] } }, frente: { trechos: frente }, planta: { trechos: planta } };
}

/* ------------------------------------------------------------ para-choques */

/* corta um polígono pelo semiplano a·p ≥ c (Sutherland–Hodgman) */
function cortarPorSemiplano(pol, [a0, a1], c) {
  const dentro = (q) => a0 * q[0] + a1 * q[1] >= c - 1e-9;
  const saida = [];
  pol.forEach((q, i) => {
    const r = pol[(i + 1) % pol.length];
    if (dentro(q)) saida.push(q);
    if (dentro(q) !== dentro(r)) {
      const t = (c - a0 * q[0] - a1 * q[1]) / (a0 * (r[0] - q[0]) + a1 * (r[1] - q[1]));
      saida.push([q[0] + t * (r[0] - q[0]), q[1] + t * (r[1] - q[1])]);
    }
  });
  return saida;
}
/* o anel sem ponto repetido (a menos de 0,01 mm) nem colinear */
function limpar(anel) {
  const pts = [];
  for (const q of anel) if (!pts.length || Math.hypot(q[0] - pts.at(-1)[0], q[1] - pts.at(-1)[1]) > 0.01) pts.push(q);
  if (pts.length > 1 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) <= 0.01) pts.pop();
  return pts.filter((q, i) => {
    const [a, b] = [pts[(i - 1 + pts.length) % pts.length], pts[(i + 1) % pts.length]];
    return Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) > 1e-6 * Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
}

/** O perfil do corpo de baixo na lateral, como anel em [z, y], dos trechos do lado da camada. */
export function perfilDoCorpo(corpoDeBaixo) {
  return limpar(Object.values(corpoDeBaixo.lado.trechos).flatMap((pts) => pts.slice(0, -1)));
}

/* as vistas de um para-choque, `pc` a caixa dele: o perfil do corpo recortado pela caixa, com a frente e a planta do corpo */
function vistasDoParaChoque(nome, pc, corpoDeBaixo) {
  const [z0, z1] = [Math.min(pc.zDe, pc.zAte), Math.max(pc.zDe, pc.zAte)];
  let lado = perfilDoCorpo(corpoDeBaixo);
  for (const [a, c] of [[[1, 0], z0], [[-1, 0], -z1], [[0, 1], pc.yDe], [[0, -1], -pc.yAte]]) lado = cortarPorSemiplano(lado, a, c);
  lado = limpar(lado);
  return { lado: { trechos: { [nome]: [...lado, lado[0]] } }, frente: corpoDeBaixo.frente, planta: corpoDeBaixo.planta };
}

/* o recorte da caixa de um para-choque na carroceria: a caixa na lateral, que passa `FOLGA_DO_RECORTE` da ponta para fora, e a
   frente e a planta, que passam da largura */
function vistasDoRecorteDoParaChoque(nome, pc, meiaLargura) {
  const fora = Math.sign(pc.zAte) * FOLGA_DO_RECORTE;
  const [z0, z1] = [Math.min(pc.zDe, pc.zAte + fora), Math.max(pc.zDe, pc.zAte + fora)];
  const X = meiaLargura + FOLGA_DO_RECORTE;
  return {
    lado: { trechos: retangulo(nome, [z0, z1], [pc.yDe, pc.yAte]) },
    frente: { trechos: retangulo(`${nome}Frente`, [-X, X], [pc.yDe - 1, pc.yAte + 1]) },
    planta: { trechos: retangulo(`${nome}Planta`, [-X, X], [z0 - 1, z1 + 1]) },
  };
}

/* ------------------------------------------------------------ a camada */

/**
 * As vistas dos detalhes pelo esqueleto (`E`) e pelas camadas da carroceria (`camadas`, de `camadasDaFamilia`), com as escolhas
 * `paraChoque` e `fresta` do esqueleto: `{ paraChoques: { <nome>: vistas }, frestas: { <nome>: vistas }, recortes: { <nome>: vistas } }`.
 * `paraChoques` só no `peca`, `frestas` só na `linha`; os recortes da carroceria, os dos para-choques e os das frestas, no `peca` e no
 * `vinco` ou na `linha`. No padrão das duas escolhas, tudo vazio.
 */
export function vistasDosDetalhes(E, camadas) {
  const paraChoques = {};
  const frestas = {};
  const recortes = {};
  if (E.paraChoque === 'peca') {
    for (const nome of PARA_CHOQUES) {
      const pc = E.paraChoques[nome];
      const chave = `paraChoque${maiuscula(nome)}`;
      paraChoques[chave] = vistasDoParaChoque(chave, pc, camadas.corpoDeBaixo);
      recortes[chave] = vistasDoRecorteDoParaChoque(`recorte${maiuscula(chave)}`, pc, E.A.meiaLargura);
    }
  }
  if (E.fresta !== 'nenhuma') {
    for (const cadeia of cadeiasDasPortas(E)) for (const [lado, sx] of Object.entries(LADOS)) {
      const chave = `${cadeia.nome}${lado}`;
      const fundoReto = E.fresta === 'linha';
      recortes[chave] = vistasDaFresta(E, cadeia, sx, -PROFUNDIDADE_DA_FRESTA, FOLGA_DO_RECORTE, { fundoReto });
      if (E.fresta === 'linha') frestas[chave] = vistasDaFresta(E, cadeia, sx, -PROFUNDIDADE_DA_FRESTA, 0, { fundoReto });
    }
  }
  return { paraChoques, frestas, recortes };
}
