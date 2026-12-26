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

   - linhas da picape, da mesma escolha `fresta`: a da cabine com a caçamba, vertical no lado, e as duas da tampa, na face de trás, por
     dentro das lanternas (`E.cacamba`).

   Os trechos do lado de cada fresta levam o nome da camada da folha lateral (`portaDianteira`, `portaTraseira`), e os da frente e da
   planta começam por ele: a conferência acha a linha da folha pelo nome da face.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. x positivo é o
   lado esquerdo (`Esq`). Função pura e determinística. */
import { LARGURA_DA_FRESTA, menorXDasCadeias } from './contornos.js';
import { vistasDaTampa, vistasDoFimDaPorta } from './cabine-aberta.js';
import { ESPESSURA, deslocar, tira } from './vidros.js';
import { contornoDaLuz, paraChoqueArredondado } from './arredondado.js';

/* a largura do sulco da fresta, em mm: as paredes ficam a 4 mm da linha da folha na vista de lado, dentro dos 5 mm do gate do trecho */
export { LARGURA_DA_FRESTA };
/* a profundidade do sulco, em mm */
export const PROFUNDIDADE_DA_FRESTA = 10;
/* quanto o recorte passa da lataria para fora, em mm */
export const FOLGA_DO_RECORTE = 30;

export const LADOS = Object.freeze({ Esq: 1, Dir: -1 });
/** As linhas da picape, que a fresta desenha e nenhuma folha tem: a da cabine com a caçamba e a da tampa. */
export const LINHAS_DA_PICAPE = Object.freeze({ linhaDaCabine: 'linhaDaCabine', linhaDaTampa: 'linhaDaTampa' });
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
  /* a porta do conversível acaba na borda do vão: uma cadeia só, do alto de trás ao da frente, sobre a seção do corpo */
  if (E.cabineAberta) {
    const alto = anel.findIndex((q, i) => q[1] === E.cabineAberta.borda && anel[i + 1]?.[1] === q[1]) + 1;
    const pts = [...anel.slice(alto), ...anel.slice(0, alto)];
    return [{ camada: CAMADAS_DAS_FRESTAS.dianteira, nome: 'portaDianteira', secao: E.secaoDoCorpo ?? E.corpo, pts }];
  }
  const n = anel.length;
  const k = Math.floor((n - 1) / 2);
  const meio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const m0 = meio(anel[n - 1], anel[0]);
  const m1 = meio(anel[k], anel[k + 1]);
  return [
    { camada: CAMADAS_DAS_FRESTAS.dianteira, nome: 'portaDianteira1', pts: [m0, ...anel.slice(0, k + 1), m1] },
    { camada: CAMADAS_DAS_FRESTAS.dianteira, nome: 'portaDianteira2', pts: [m1, ...anel.slice(k + 1), m0] },
    /* a perua tem duas portas */
    ...(E.portas.traseira ? [{ camada: CAMADAS_DAS_FRESTAS.traseira, nome: 'portaTraseira', pts: aparar(E.portas.traseira, LARGURA_DA_FRESTA / 2) }] : []),
  ];
}

/* A linha entre a cabine e a caçamba da picape, como cadeia do lado, sobre a seção do corpo entre a quina da soleira e a borda, estendida
   reta além das duas: com a dobra de cada ponta o fundo do sulco saía com faces de 1,6 e 3,6 mm. Ela acaba no alto da lataria, e o recorte passa dele
   (`FOLGA_DO_RECORTE`), sem o fundo reto, cuja corda mudaria com a altura e não casaria com a da tira. Quando a linha acaba no arco da
   roda, o recorte desce pelo vão dele até a altura do eixo: parando no arco, os dois se tocavam numa aresta só e a lataria não fechava. */
const cadeiaDaCabine = (E, recorte) => {
  const { linhaDaCabine: [pe, alto], linhaNoArco } = E.cacamba;
  return { camada: LINHAS_DA_PICAPE.linhaDaCabine, nome: 'linhaDaCabine', secao: (E.secaoDoCorpo ?? E.corpo).slice(1), pts: [recorte && linhaNoArco ? [pe[0], E.A.R] : pe, recorte ? [alto[0], alto[1] + FOLGA_DO_RECORTE] : alto] };
};
/* a cadeia da porta do conversível com a ponta de trás além da borda do vão, para o sulco sair aberto por cima; a da frente acaba na
   borda, embaixo da moldura do para-brisa, que ele não corta */
const passandoDaBorda = (cadeia) => ({ ...cadeia, pts: cadeia.pts.map(([z, y], i) => (i === 0 ? [z, y + FOLGA_DO_RECORTE] : [z, y])) });
/* as vistas de uma linha da tampa, do lado `sx`: a tira de `de` a `ate` mm para fora da face de trás, na largura da fresta */
function vistasDaLinhaDaTampa(E, sx, de, ate) {
  const { x, pts } = E.cacamba.linhaDaTampa;
  const [y0, y1] = [pts[0][1], pts.at(-1)[1] + (ate > 0 ? FOLGA_DO_RECORTE : 0)];
  /* a linha passa das alturas nas duas pontas, e a frente a corta; subindo pela face de trás, a esquerda é para fora (-z) */
  const passa = 2 * FOLGA_DO_RECORTE;
  const lado = prefixar('linhaDaTampa', tira([alem(pts[1], pts[0], passa), ...pts.slice(1, -1), alem(pts.at(-2), pts.at(-1), passa)], -de, -ate));
  const zs = Object.values(lado).flat().map(([z]) => z);
  const xs = [sx * x - LARGURA_DA_FRESTA / 2, sx * x + LARGURA_DA_FRESTA / 2];
  return {
    lado: { trechos: lado },
    frente: { trechos: retangulo('linhaDaTampaFrente', xs, [y0, y1]) },
    planta: { trechos: retangulo('linhaDaTampaPlanta', xs, [Math.min(...zs) - 1, Math.max(...zs) + 1]) },
  };
}

/* a superfície do lado da carroceria na seção, meio lado (x > 0), subindo de y0 a y1: o corpo de baixo e a estufa, que começa no último
   ponto dele, estendidos pelas retas das pontas */
const superficieDoLado = (E, y0, y1, secao = E.secaoComACabine ?? [...E.corpo, ...E.estufa.slice(1)]) => menorXDasCadeias([secao], y0, y1);

/* as vistas de uma cadeia do lado `sx`, com a tira de `de` a `ate` mm para fora da superfície */
function vistasDaFresta(E, { camada, nome, pts, secao }, sx, de, ate, { fundoReto = false } = {}) {
  const w = LARGURA_DA_FRESTA / 2;
  /* a faixa em volta da cadeia: o anel da linha deslocada para um lado e, de volta, para o outro */
  const faixa = [...deslocar(pts, w), ...deslocar(pts, -w).reverse()];
  const [y0, y1] = caixa(faixa, 1);
  const [z0, z1] = caixa(faixa, 0);
  const alem = Math.max(Math.abs(de), Math.abs(ate)) + 1;
  /* subindo pela superfície do lado esquerdo, a direita é para fora */
  const sup = superficieDoLado(E, y0 - alem, y1 + alem, secao);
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

/* ------------------------------------------------------------ luzes */

/* a espessura de cada luz, rente como o vidro: a carroceria perde o recorte, e a peça o enche com a face de fora
   no plano da face em que fica */
export const ESPESSURA_DA_LUZ = ESPESSURA;
const PONTAS = Object.freeze({ frente: 'Frente', traseira: 'Traseira' });
/* o anel de trechos de uma faixa de planta entre duas polilinhas paralelas `a` e `b` (de mesma contagem), com o prefixo */
const faixaEntre = (prefixo, a, b) => ({
  [`${prefixo}A`]: a,
  [`${prefixo}Ponta1`]: [a.at(-1), b.at(-1)],
  [`${prefixo}B`]: [...b].reverse(),
  [`${prefixo}Ponta0`]: [b[0], a[0]],
});
/* o ponto da reta de p a q, estendida `d` mm além de q */
const alem = (p, q, d) => {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [q[0] + ((q[0] - p[0]) * d) / L, q[1] + ((q[1] - p[1]) * d) / L];
};

/** O afunilamento de um canto acima do para-choque, como recorte da carroceria, do lado esquerdo: na planta, o que fica para fora da
    reta do afunilamento (`luz.afunilamento`, do flanco ao canto da face), que passa do flanco e da face `FOLGA_DO_RECORTE` mm; no lado,
    do alto do bloco do para-choque ao alto do corte (`luz.yCorte`, da escolha `cantos`: acima do carro no `chanfro-inteiro`); a frente
    passa da largura. */
function vistasDoAfunilamento(nome, luz, A) {
  const [[zA, ML], [zF, xF]] = luz.afunilamento;
  const s = luz.sentido;
  const F = FOLGA_DO_RECORTE;
  const fora = alem([xF, zF], [ML, zA], (F * Math.hypot(ML - xF, zA - zF)) / (ML - xF));
  const planta = [fora, [xF, zF], [xF, zF + s * F], [ML + F, zF + s * F]];
  const zs = planta.map(([, z]) => z);
  return {
    lado: { trechos: retangulo(nome, [Math.min(...zs) - 1, Math.max(...zs) + 1], [luz.yDe, luz.yCorte]) },
    frente: { trechos: retangulo(`${nome}Frente`, [xF - 1, ML + F + 1], [luz.yDe - 1, luz.yCorte + 1]) },
    planta: { trechos: { [`${nome}Reta`]: [fora, [xF, zF]], [`${nome}Face`]: [[xF, zF], [xF, zF + s * F]], [`${nome}Fora`]: [[xF, zF + s * F], [ML + F, zF + s * F]], [`${nome}Flanco`]: [[ML + F, zF + s * F], fora] } },
  };
}

/** As vistas de uma peça de luz (`peca`, de `luz.pecas`) e do recorte dela na carroceria, do lado esquerdo (a do centro é inteira): na
    planta, a faixa entre a superfície da ponta (a face e, na que dobra o canto, a reta do afunilamento até o fim da dobra) e ela
    `ESPESSURA_DA_LUZ` mm para dentro, ou, no recorte, até `FOLGA_DO_RECORTE` mm para fora; na frente, a largura da peça; no lado, o vão
    dela em z (até o fim da dobra) e as alturas. */
function vistasDaLuz(nome, luz, peca, { recorte = false } = {}) {
  const s = luz.sentido;
  const { zFace: zF, xFace: xF } = luz;
  const [x0, x1] = peca.x;
  const [y0, y1] = peca.y;
  const d = ESPESSURA_DA_LUZ;
  const F = FOLGA_DO_RECORTE;
  /* a superfície em [x, z], de dentro para fora, 1 mm além da borda de dentro e 5 mm além do fim da dobra: a frente e o lado cortam as
     pontas */
  const superficie = peca.dobra?.contorno ? contornoDaLuz(x0 - 1, peca.dobra) : peca.dobra
    ? [[x0 - 1, zF], [xF, zF], alem([xF, zF], [peca.dobra.x, peca.dobra.z], 5)]
    : [[x0 - 1, zF], [x1 + 1, zF]];
  /* subindo o x pela face, a direita é para dentro na frente e para fora atrás */
  const [a, b] = recorte ? [deslocar(superficie, s * d), deslocar(superficie, -s * F)] : [superficie, deslocar(superficie, s * d)];
  /* a meia largura do flanco: o começo do afunilamento, ou a face no canto reto, que vai até ela */
  const xMax = peca.dobra ? (luz.afunilamento?.[0][1] ?? luz.xFace) + F + 1 : x1;
  const zDentro = peca.dobra ? peca.dobra.z : zF - s * (d + 1);
  const zFora = zF + s * (recorte ? F + 1 : 1);
  return {
    lado: { trechos: retangulo(nome, [Math.min(zDentro, zFora), Math.max(zDentro, zFora)], [y0, y1]) },
    frente: { trechos: retangulo(`${nome}Frente`, [x0, xMax], [y0, y1]) },
    planta: { trechos: faixaEntre(`${nome}Planta`, a, b) },
  };
}

const espelharVistas = (v) => ({ lado: v.lado, frente: { trechos: espelharX(v.frente.trechos) }, planta: { trechos: espelharX(v.planta.trechos) } });

/** As vistas das luzes do esqueleto (`E.luzes`): `{ pecas: { <nome>: { parte, vistas } }, recortes: { <nome>: vistas } }`, com o
    afunilamento dos dois cantos de cada ponta que tem luz e o recorte de cada peça. A peça do centro sai inteira, com o nome dela; a
    dos lados, uma por lado, com `Esq` e `Dir`. */
export function vistasDasLuzes(E) {
  const pecas = {};
  const recortes = {};
  for (const [ponta, luz] of Object.entries(E.luzes ?? {})) {
    if (!luz) continue;
    /* no canto reto não há afunilamento */
    if (luz.afunilamento) for (const [lado, sx] of Object.entries(LADOS)) {
      const nome = `afunilamentoDa${PONTAS[ponta]}${lado}`;
      const v = vistasDoAfunilamento(nome, luz, E.A);
      recortes[nome] = sx > 0 ? v : espelharVistas(v);
    }
    for (const peca of luz.pecas) {
      const lados = peca.centro ? { '': 1 } : LADOS;
      for (const [lado, sx] of Object.entries(lados)) {
        const nome = `${peca.nome}${lado}`;
        const [v, r] = [vistasDaLuz(nome, luz, peca), vistasDaLuz(`recorte${maiuscula(nome)}`, luz, peca, { recorte: true })];
        pecas[nome] = { parte: peca.parte, vistas: sx > 0 ? v : espelharVistas(v) };
        recortes[`recorte${maiuscula(nome)}`] = sx > 0 ? r : espelharVistas(r);
      }
    }
  }
  return { pecas, recortes };
}

/* ------------------------------------------------------------ a camada */

/**
 * As vistas dos detalhes pelo esqueleto (`E`) e pelas camadas da carroceria (`camadas`, de `camadasDaFamilia`), com as escolhas
 * `paraChoque` e `fresta` do esqueleto: `{ paraChoques: { <nome>: vistas }, frestas: { <nome>: vistas }, recortes: { <nome>: vistas } }`.
 * `paraChoques` só no `peca`, `frestas` só na `linha`; os recortes da carroceria, os dos para-choques e os das frestas, no `peca` e no
 * `vinco` ou na `linha`. Com `na-lataria` e `nenhuma`, tudo vazio.
 */
export function vistasDosDetalhes(E, camadas) {
  const paraChoques = {};
  const frestas = {};
  const recortes = {};
  if (E.paraChoque === 'peca') {
    for (const nome of PARA_CHOQUES) {
      const pc = E.paraChoques[nome];
      const chave = `paraChoque${maiuscula(nome)}`;
      paraChoques[chave] = E.raio ? paraChoqueArredondado(chave, pc, E) : vistasDoParaChoque(chave, pc, camadas.corpoDeBaixo);
      recortes[chave] = vistasDoRecorteDoParaChoque(`recorte${maiuscula(chave)}`, pc, E.A.meiaLargura);
    }
  }
  if (E.fresta !== 'nenhuma') {
    for (const cadeia of cadeiasDasPortas(E)) for (const [lado, sx] of Object.entries(LADOS)) {
      const chave = `${cadeia.nome}${lado}`;
      const fundoReto = E.fresta === 'linha';
      recortes[chave] = vistasDaFresta(E, E.cabineAberta ? passandoDaBorda(cadeia) : cadeia, sx, -PROFUNDIDADE_DA_FRESTA, FOLGA_DO_RECORTE, { fundoReto });
      if (E.fresta === 'linha') frestas[chave] = vistasDaFresta(E, cadeia, sx, -PROFUNDIDADE_DA_FRESTA, 0, { fundoReto });
    }
    /* as da picape: a da cabine com a caçamba, no lado, e a da tampa, na face de trás */
    if (E.cacamba) for (const [lado, sx] of Object.entries(LADOS)) {
      recortes[`linhaDaCabine${lado}`] = vistasDaFresta(E, cadeiaDaCabine(E, true), sx, -PROFUNDIDADE_DA_FRESTA, FOLGA_DO_RECORTE);
      recortes[`linhaDaTampa${lado}`] = vistasDaLinhaDaTampa(E, sx, -PROFUNDIDADE_DA_FRESTA, FOLGA_DO_RECORTE);
      if (E.fresta !== 'linha') continue;
      frestas[`linhaDaCabine${lado}`] = vistasDaFresta(E, cadeiaDaCabine(E, false), sx, -PROFUNDIDADE_DA_FRESTA, 0);
      frestas[`linhaDaTampa${lado}`] = vistasDaLinhaDaTampa(E, sx, -PROFUNDIDADE_DA_FRESTA, 0);
    }
  }
  if (E.cabineAberta && E.fresta !== 'nenhuma') {
    recortes.linhaDaTampa = vistasDaTampa(E, PROFUNDIDADE_DA_FRESTA, FOLGA_DO_RECORTE);
    for (const [lado, sx] of Object.entries(LADOS)) recortes[`fimDaPorta${lado}`] = vistasDoFimDaPorta(E, sx, LARGURA_DA_FRESTA, -PROFUNDIDADE_DA_FRESTA, FOLGA_DO_RECORTE);
    if (E.fresta === 'linha') frestas.linhaDaTampa = vistasDaTampa(E, PROFUNDIDADE_DA_FRESTA, 0);
  }
  /* as luzes: o afunilamento dos cantos e o recorte de cada peça entram nos recortes da carroceria */
  const luzes = vistasDasLuzes(E);
  Object.assign(recortes, luzes.recortes);
  return { paraChoques, frestas, recortes, luzes: luzes.pecas, recortesDasLuzes: luzes.recortes };
}
