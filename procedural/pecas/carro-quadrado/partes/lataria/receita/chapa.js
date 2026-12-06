/* carro-quadrado/lataria/receita/chapa.js — gaiola 100% quad da chapa contínua com arcos de roda estampados na própria malha via faixaDeContornoNaRede. */
import { gaiolaPorRede } from '../../../../../nucleo/gaiola-por-rede.js';
import { curvaCentripeta } from '../../../../../nucleo/gaiola-interpolada.js';
import { faixaDeContornoNaRede } from '../../../../../nucleo/faixa-de-contorno-na-rede.js';

export const m = (mm) => mm / 1000;

const NIVEIS = ['soleira', 'baixo', 'meio', 'apoio', 'vinco', 'cintura', 'quina', 'eixo'];
const LADO = 6; // soleira..cintura (0..5) fecham a frente e a traseira; quina (6) e eixo (7) formam teto/capô/vidro traseiro

/* o nível 'apoio' abaixo do vinco: `T.apoio.abaixoMm` (40 mm se a tabela não diz) é a largura da faixa de faces entre ele e o vinco, e `T.apoio.foraMm` (0 se não diz, ou o de `foraPorEstacao` na estação) o leva para fora da reta que vai do meio ao vinco, o que faz da faixa uma faceta inclinada para dentro, mais que a pele de baixo e a de cima */
const apoioDe = (T, z) => ({ abaixoMm: T.apoio?.abaixoMm ?? 40, foraMm: T.apoio?.foraPorEstacao?.[String(z)] ?? T.apoio?.foraMm ?? 0 });

/* deriva o nível auxiliar 'apoio' (~38 mm abaixo de 'vinco') a partir da seção de 7 níveis de TABELA.secoes,
   garantindo faixa uniforme em valência 4 ao longo de todo o vinco L4 */
function pontoSecao(T, z, j) {
  const s = T.secoes[String(z)];
  if (j < 3) return [s[j][0], s[j][1], z];
  if (j === 3) {
    /* apoio: 38 mm abaixo de vinco (s[3]), interpolado na superfície entre meio (s[2]) e vinco (s[3]) */
    const [x2, y2] = s[2];
    const [x3, y3] = s[3];
    const ap = apoioDe(T, z);
    const yAp = y3 - ap.abaixoMm;
    const t = y3 === y2 ? 1 : Math.max(0, Math.min(1, (yAp - y2) / (y3 - y2)));
    return [x2 + (x3 - x2) * t + ap.foraMm, yAp, z];
  }
  if (j < 7) return [s[j - 1][0], s[j - 1][1], z];
  return [0, s[6], z];
}

function pontoFrenteOuTraseira(arr, j) {
  if (j < 3) return arr[j];
  if (j === 3) {
    const a = arr[2];
    const b = arr[3];
    const yAp = b[1] - 40;
    const t = b[1] === a[1] ? 1 : Math.max(0, Math.min(1, (yAp - a[1]) / (b[1] - a[1])));
    return [a[0] + (b[0] - a[0]) * t, yAp, a[2] + (b[2] - a[2]) * t];
  }
  return arr[j - 1];
}

/* interpola x(z, y) da pele externa da lateral como superfície suave C1 bicúbica (Catmull-Rom centrípeta em y e em z
   sobre TODAS as estações, incluindo as intermediárias de secoesIntermediarias), zerando quebras de tangente nas fronteiras dos arcos */
function criarAvaliadorLateral(T) {
  const todasSecoes = new Map();
  for (const z of T.estacoes) todasSecoes.set(z, T.secoes[String(z)]);
  for (const [zStr, sec] of Object.entries(T.secoesIntermediarias ?? {})) {
    todasSecoes.set(Number(zStr), sec);
  }
  const zs = [...todasSecoes.keys()].sort((a, b) => b - a);

  const pontoDeSecao = (sec, z, j) => {
    if (j < 3) return [sec[j][0], sec[j][1]];
    if (j === 3) {
      const [x2, y2] = sec[2];
      const [x3, y3] = sec[3];
      const ap = apoioDe(T, z);
      const yAp = y3 - ap.abaixoMm;
      const t = y3 === y2 ? 1 : Math.max(0, Math.min(1, (yAp - y2) / (y3 - y2)));
      return [x2 + (x3 - x2) * t + ap.foraMm, yAp];
    }
    return [sec[j - 1][0], sec[j - 1][1]];
  };

  /* para cada nível j = 0..5, constrói a curva longitudinal suave Catmull-Rom (z -> [x, y]) */
  const curvasLong = [0, 1, 2, 3, 4, 5].map((j) => {
    const pts = zs.map((z) => {
      const [x, y] = pontoDeSecao(todasSecoes.get(z), z, j);
      return [z, x, y];
    });
    return { pts, curva: curvaCentripeta(pts, `long_${j}`) };
  });

  const nivelEmZ = ({ pts, curva }, z) => {
    if (z >= pts[0][0]) return [pts[0][1], pts[0][2]];
    const ult = pts[pts.length - 1];
    if (z <= ult[0]) return [ult[1], ult[2]];
    let lo = 0;
    let hi = 1;
    for (let it = 0; it < 16; it += 1) {
      const mid = (lo + hi) / 2;
      if (curva.naFracao(mid)[0] > z) lo = mid;
      else hi = mid;
    }
    const p = curva.naFracao((lo + hi) / 2);
    return [p[1], p[2]];
  };

  const xPele = (z, y) => {
    const ptsY = curvasLong.map((cl) => nivelEmZ(cl, z));
    if (y <= ptsY[0][1]) return ptsY[0][0];
    const ult = ptsY[ptsY.length - 1];
    if (y >= ult[1]) return ult[0];
    const cv = curvaCentripeta(ptsY, 'sec_z');
    let lo = 0;
    let hi = 1;
    for (let it = 0; it < 16; it += 1) {
      const mid = (lo + hi) / 2;
      if (cv.naFracao(mid)[1] < y) lo = mid;
      else hi = mid;
    }
    return cv.naFracao((lo + hi) / 2)[0];
  };

  const normalPele = (z, y) => {
    const dxdy = (xPele(z, y + 4) - xPele(z, y - 4)) / 8;
    const dxdz = (xPele(z + 4, y) - xPele(z - 4, y)) / 8;
    const l = Math.hypot(1, dxdy, dxdz);
    return [1 / l, -dxdy / l, -dxdz / l];
  };

  const nivelEmZPorIndice = (j, z) => nivelEmZ(curvasLong[j], z);

  /* as guias da pele, para a superfície declarada dos retalhos (`secoesPorGuias` do núcleo, a mesma conta de `xPele`) */
  return { xPele, normalPele, nivelEmZPorIndice, guias: curvasLong.map((cl) => cl.pts) };
}

/* A gaiola da chapa é função pura da tabela, e a receita a pede de vários lados (os passos, o TOPO, as partes): com o alinhamento refinado cada
   cálculo leva uns 9 s, e a memória por tabela evita repeti-lo. Quem recebe o resultado só o lê. */
const MEMORIA_DA_CHAPA = new Map();
/* a coluna do para-brisa sobe reta: entre a estação da dobra do capô e a do teto (`T.coluna.entre`), as estações de `T.coluna.estacoes` valem a interpolação linear das duas, em todos os níveis; a Catmull-Rom por duas estações só, com as vizinhas de fora, fazia a aresta da coluna (a quina) uma curva em S de uns 25 mm vista de lado */
function comEstacoesDaColuna(T) {
  if (!T.coluna?.estacoes?.length) return T;
  const [zA, zB] = T.coluna.entre;
  const a = T.secoes[String(zA)];
  const b = T.secoes[String(zB)];
  const intermediarias = { ...(T.secoesIntermediarias ?? {}) };
  /* com o pé subido pela coluna (`peNaColuna`), a quina e o eixo saem do z do nó deles, e não do da estação */
  const zDe = (i) => (T.peNaColuna?.z === zA ? (i === 5 ? T.peNaColuna.quina : i === 6 ? T.peNaColuna.eixo : zA) : zA);
  for (const z of T.coluna.estacoes) {
    intermediarias[String(z)] = a.map((p, i) => {
      const t = (zDe(i) - z) / (zDe(i) - zB);
      const mistura = (pp, q) => pp + (q - pp) * t;
      return Array.isArray(p) ? [mistura(p[0], b[i][0]), mistura(p[1], b[i][1])] : mistura(p, b[i]);
    });
  }
  return { ...T, secoesIntermediarias: intermediarias };
}

/* o canto da frente do teto (`T.cantoDoTetoNaFrente`): vista de lado, a quina e o eixo da coluna do para-brisa (a reta das estações de `T.coluna.entre`) viram teto (a reta da estação de cima da coluna à seguinte) num arco de `raio`, tangente às duas retas, com a estação de cima da coluna posta no arco e as de `estacoes` a mais nele (os outros níveis delas interpolados entre as vizinhas); sem ele a dobra ficava na estação de cima, num raio que só a curva longitudinal dava, e saía uns 17 mm para fora do arco do canto do vidro da porta, que ela devia acompanhar (medido na foto de lado em 2026-12-02: a faixa da beira do teto ao vidro tem 118 mm na coluna, 114 no canto e 100 no teto; no modelo tinha 90, 108 e 92) */
function comCantoDoTetoNaFrente(T) {
  const ct = T.cantoDoTetoNaFrente;
  if (!ct) return T;
  const [zA, zC] = T.coluna.entre;
  const zs = T.estacoes;
  const zR = zs[zs.indexOf(zC) + 1];
  const secoes = { ...T.secoes };
  const inter = { ...(T.secoesIntermediarias ?? {}) };
  const sec = (z) => secoes[String(z)] ?? inter[String(z)];
  /* o arco de um nível (y em função de z) pelas três estações: a de baixo da coluna, a do canto e a do teto */
  const arcoDe = (yA, yC, yR, zA) => {
    const u1 = [zA - zC, yA - yC];
    const u2 = [zR - zC, yR - yC];
    const n1 = Math.hypot(...u1);
    const n2 = Math.hypot(...u2);
    const a = u1.map((c) => c / n1);
    const b = u2.map((c) => c / n2);
    const meio = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2;
    const t = ct.raio / Math.tan(meio);
    const bis = [a[0] + b[0], a[1] + b[1]];
    const nb = Math.hypot(...bis);
    const centro = [zC + (bis[0] / nb) * (ct.raio / Math.sin(meio)), yC + (bis[1] / nb) * (ct.raio / Math.sin(meio))];
    const z1 = zC + a[0] * t;
    const z2 = zC + b[0] * t;
    return (z) => {
      if (z >= z1) return yC + ((yA - yC) * (z - zC)) / (zA - zC);
      if (z <= z2) return yC + ((yR - yC) * (z - zC)) / (zR - zC);
      return centro[1] + Math.sqrt(Math.max(0, ct.raio ** 2 - (z - centro[0]) ** 2));
    };
  };
  const [sA, sC, sR] = [sec(zA), sec(zC), sec(zR)];
  /* com o pé subido pela coluna (`peNaColuna`), a reta da coluna parte do z do nó da quina e do eixo do pé */
  const eixo = arcoDe(sA[6], sC[6], sR[6], T.peNaColuna?.z === zA ? T.peNaColuna.eixo : zA);
  const quina = arcoDe(sA[5][1], sC[5][1], sR[5][1], T.peNaColuna?.z === zA ? T.peNaColuna.quina : zA);
  const todas = () => [...Object.keys(secoes), ...Object.keys(inter)].map(Number);
  for (const z of ct.estacoes) {
    const za = Math.min(...todas().filter((q) => q > z));
    const zb = Math.max(...todas().filter((q) => q < z));
    const a = sec(za);
    const b = sec(zb);
    const t = (za - z) / (za - zb);
    const mistura = (p, q) => p + (q - p) * t;
    inter[String(z)] = a.map((p, i) => (Array.isArray(p) ? [mistura(p[0], b[i][0]), mistura(p[1], b[i][1])] : mistura(p, b[i])));
  }
  for (const z of [zC, ...ct.estacoes]) {
    const alvo = secoes[String(z)] ? secoes : inter;
    const s = [...alvo[String(z)]];
    s[5] = [s[5][0], quina(z)];
    s[6] = eixo(z);
    alvo[String(z)] = s;
  }
  return { ...T, secoes, secoesIntermediarias: inter };
}

/* a traseira vista de lado desce numa reta paralela à borda de trás do vidro lateral traseiro (a linha do meio da borracha, do canto de cima ao de baixo em `T.vidros.lateralTraseiro`), `faixaMm` para fora da borda de fora da borracha (`borrachaMm` da linha do meio), na perpendicular: o eixo (o centro do teto e da tampa) das estações de `T.traseiraInclinada.estacoes` cai nessa reta, e a quina fica `quinaAbaixoMm` abaixo dele; o canto com o teto é um arco de `canto.raio` tangente à reta e à altura do teto (o eixo da estação `canto.teto`), e as estações de `canto.estacoes` entram como intermediárias, com os outros níveis interpolados entre as vizinhas. Antes a traseira descia a uns 36 graus da vertical, mais em pé que o vidro (48,5), e a faixa ia de 160 mm em cima a 102 embaixo */
function comTraseiraInclinada(T) {
  const ti = T.traseiraInclinada;
  if (!ti) return T;
  const [, , cima, baixo] = T.vidros.lateralTraseiro;
  const dz = cima[0] - baixo[0];
  const dy = cima[1] - baixo[1];
  const L = Math.hypot(dz, dy);
  const desloc = ti.borrachaMm + ti.faixaMm;
  /* a reta: z = z0 + k (y - yb), deslocada `desloc` para trás e para cima, na perpendicular */
  const k = dz / dy;
  const zLinha = baixo[0] - desloc * (L / dy);
  const yNaReta = (z) => baixo[1] + (z - zLinha) / k;
  const yTeto = T.secoesIntermediarias?.[String(ti.canto.teto)]?.[6] ?? T.secoes[String(ti.canto.teto)][6];
  /* o arco do canto: tangente à horizontal y = yTeto e à reta; o centro fica `raio` abaixo do teto e `raio` para dentro da reta */
  const r = ti.canto.raio;
  const yc = yTeto - r;
  const zc = zLinha + k * (yc - baixo[1]) + r * (L / dy);
  const zTangTeto = zc;
  const zTangReta = zc - r * (dy / L);
  const yDoPerfil = (z) => {
    if (z >= zTangTeto) return yTeto;
    if (z <= zTangReta) return yNaReta(z);
    return yc + Math.sqrt(Math.max(0, r * r - (z - zc) ** 2));
  };
  const secoes = { ...T.secoes };
  const inter = { ...(T.secoesIntermediarias ?? {}) };
  const fora = { ...(T.apoio?.foraPorEstacao ?? {}) };
  const foraEm = (z) => fora[String(z)] ?? T.apoio?.foraMm ?? 0;
  /* as estações do canto, intermediárias, com os outros níveis interpolados entre as vizinhas da tabela */
  const todas = () => [...Object.keys(secoes), ...Object.keys(inter)].map(Number);
  for (const z of ti.canto.estacoes) {
    const zA = Math.min(...todas().filter((q) => q > z));
    const zB = Math.max(...todas().filter((q) => q < z));
    const a = secoes[String(zA)] ?? inter[String(zA)];
    const b = secoes[String(zB)] ?? inter[String(zB)];
    const t = (zA - z) / (zA - zB);
    const mistura = (p, q) => p + (q - p) * t;
    inter[String(z)] = a.map((p, i) => (Array.isArray(p) ? [mistura(p[0], b[i][0]), mistura(p[1], b[i][1])] : mistura(p, b[i])));
    fora[String(z)] = mistura(foraEm(zA), foraEm(zB));
  }
  const abaixo = { ...ti.quinaAbaixoMm };
  /* a estação do canto com valor próprio em `quinaAbaixoMm` usa o dela; sem ele, o do teto ou o primeiro */
  for (const z of ti.canto.estacoes) abaixo[String(z)] = ti.quinaAbaixoMm[String(z)] ?? ti.quinaAbaixoMm[String(ti.canto.teto)] ?? Object.values(ti.quinaAbaixoMm)[0];
  for (const zStr of new Set([...Object.keys(ti.quinaAbaixoMm), ...ti.canto.estacoes.map(String)])) {
    const alvo = secoes[zStr] ? secoes : inter;
    const s = [...alvo[zStr]];
    const y = yDoPerfil(Number(zStr));
    s[5] = [s[5][0], y - abaixo[zStr]];
    s[6] = y;
    alvo[zStr] = s;
  }
  /* a aresta de cima da tampa traseira fica no arco do canto, onde ele desce `tampa.anguloGraus` da horizontal (o começo da dobra do teto para a traseira, como antes) */
  const zArestaDaTampa = zc - r * Math.sin((ti.tampa.anguloGraus * Math.PI) / 180);
  return { ...T, secoes, secoesIntermediarias: inter, apoio: { ...T.apoio, foraPorEstacao: fora }, traseiraDerivada: { zArestaDaTampa } };
}

/* a frente erguida (`T.frenteErguida`): quanto a estação em z sobe, em mm: `mm` de `plenaAte` para a frente, linear até `pe.mm` na estação do pé do para-brisa (`pe.z`), e zero atrás dela; as estações da coluna, interpoladas depois entre o pé e o teto (`comEstacoesDaColuna`), sobem com o pé */
/* a forma do nariz do capô visto de lado, de u 0 (a estação de cima, `comprimentoMm` atrás da ponta) a 1 (o lábio): a fração da subida do lábio ao topo; quarto de elipse (sai na vertical do lábio) ou, com `raioMm`, um arco de círculo que chega na horizontal ao topo e sai inclinado do lábio, com a altura de cada nível escalada para o arco ir do lábio ao topo */
export function formaDoNariz(T, u, comprimento = T.narizDoCapo.comprimentoMm) {
  const uu = Math.max(0, Math.min(1, u));
  const R = T.narizDoCapo.raioMm;
  if (!R || comprimento !== T.narizDoCapo.comprimentoMm) return Math.sin(Math.acos(uu));
  const L = comprimento;
  return 1 - (R - Math.sqrt(R * R - (uu * L) ** 2)) / (R - Math.sqrt(R * R - L * L));
}

export function subidaDaFrente(T, z) {
  const f = T.frenteErguida;
  if (!f) return 0;
  if (z >= f.plenaAte) return f.mm;
  if (z < f.pe.z) return 0;
  return f.pe.mm + ((f.mm - f.pe.mm) * (z - f.pe.z)) / (f.plenaAte - f.pe.z);
}

/* sobe a cintura, a quina e o eixo das seções da frente (o capô e o topo do para-lama) por `subidaDaFrente`, e no contorno da frente o baixo, o meio e a cintura, de modo que a face da frente em volta do farol fica a de antes, só mais alta (com o baixo e o meio onde estavam, a borda de baixo do vão frontal ficava 0,1 a 1,2 mm à frente da carcaça do farol, que encostava nela); o baixo fica atrás do para-choque; o vinco e o que fica abaixo dele não mudam */
function comFrenteErguida(T) {
  if (!T.frenteErguida) return T;
  const sobe = (sec, z) => sec.map((p, i) => (i < 4 ? p : Array.isArray(p) ? [p[0], p[1] == null ? null : p[1] + subidaDaFrente(T, z)] : p == null ? null : p + subidaDaFrente(T, z)));
  const secoes = Object.fromEntries(Object.entries(T.secoes).map(([z, sec]) => [z, sobe(sec, Number(z))]));
  const secoesIntermediarias = Object.fromEntries(Object.entries(T.secoesIntermediarias ?? {}).map(([z, sec]) => [z, sobe(sec, Number(z))]));
  const frente = T.frente.map((p, i) => (i === 1 || i === 2 || i === 4 ? [p[0], p[1] + subidaDaFrente(T, p[2]), p[2]] : p));
  /* o pé do para-brisa sobe pela coluna (`T.frenteErguida.pe`): a quina e o eixo da estação do pé andam para trás pela reta da coluna (até a estação do teto, `T.coluna.entre[1]`) até subirem `pe.mm`, de modo que a coluna e o para-brisa continuam na mesma reta, só começando mais alto; a cintura sobe no lugar. `peNaColuna` guarda o z desses dois nós */
  const pe = T.frenteErguida.pe;
  let peNaColuna = null;
  if (pe?.mm) {
    const zB = T.coluna.entre[1];
    const a = T.secoes[String(pe.z)];
    const b = T.secoes[String(zB)];
    const sec = [...secoes[String(pe.z)]];
    const recuo = (ya, yb) => (pe.mm * (pe.z - zB)) / (yb - ya);
    const rQuina = recuo(a[5][1], b[5][1]);
    const rEixo = recuo(a[6], b[6]);
    sec[5] = [a[5][0] + ((b[5][0] - a[5][0]) * rQuina) / (pe.z - zB), sec[5][1]];
    secoes[String(pe.z)] = sec;
    peNaColuna = { z: pe.z, quina: pe.z - rQuina, eixo: pe.z - rEixo };
  }
  return { ...T, secoes, secoesIntermediarias, frente, peNaColuna };
}

export function derivarChapa(T) {
  const chave = JSON.stringify(T);
  if (!MEMORIA_DA_CHAPA.has(chave)) {
    if (MEMORIA_DA_CHAPA.size >= 4) MEMORIA_DA_CHAPA.delete(MEMORIA_DA_CHAPA.keys().next().value);
    const Td = comTraseiraInclinada(comCantoDoTetoNaFrente(comEstacoesDaColuna(comFrenteErguida(T))));
    MEMORIA_DA_CHAPA.set(chave, { ...calcularChapa(Td), traseira: Td.traseiraDerivada ?? null });
  }
  return MEMORIA_DA_CHAPA.get(chave);
}

function calcularChapa(T) {
  const zs = T.estacoes;
  const iJ = zs.length - 1;
  const nos = {};
  const nome = (i, j) => `e${i}_${NIVEIS[j]}`;
  const fixo = (p) => p.map((c) => +c.toFixed(3));
  const { xPele, normalPele, nivelEmZPorIndice, guias } = criarAvaliadorLateral(T);
  /* A PELE COMO DADO (decisão da pessoa de 2026-12-06, a superfície como dado): a superfície dos retalhos é a de `xPele`, declarada pelas guias
     (`secoesPorGuias`), com a altura subida ao piso; a rede da chapa ganha chave de conteúdo e se guarda entre processos */
  const peleDeclarada = (piso, arredondar = null) => ({ tipo: 'secoesPorGuias', eixos: { parametro: 'z', saida: 'x', altura: 'y' }, guias, pisoDaAltura: piso, ...(arredondar === null ? {} : { arredondar }) });

  /* e2 (z = 832, base do para-brisa) recua suavemente abaixo do vinco ao longo do flanco reto da porta,
     dando folga simétrica (~67 mm) atrás do arco dianteiro sem tocar em vinco/cintura/para-brisa */
  const Z_E2_INFERIOR = [760, 780, 800, 818];
  zs.forEach((z, i) => {
    NIVEIS.forEach((_, j) => {
      if (i === 2 && j < Z_E2_INFERIOR.length) {
        const zAlvo = Z_E2_INFERIOR[j];
        const [xC, yC] = nivelEmZPorIndice(j, zAlvo);
        nos[nome(i, j)] = fixo([xC, yC, zAlvo]);
      } else if (i === iJ && T.zEstacaoFinalInferior && j < T.zEstacaoFinalInferior.length) {
        /* a traseira inclinada passa à frente da estação de trás nos níveis de baixo: o nó do nível anda para a frente pela curva do nível, para a distância até a face (e o raio do canto em planta) ficar a de antes */
        const zAlvo = T.zEstacaoFinalInferior[j];
        const [xC, yC] = nivelEmZPorIndice(j, zAlvo);
        nos[nome(i, j)] = fixo([xC, yC, zAlvo]);
      } else if (T.peNaColuna?.z === z && (j === 6 || j === 7)) {
        /* o pé do para-brisa subido pela coluna: a quina e o eixo no z deles (`comFrenteErguida`) */
        const [x, y] = pontoSecao(T, z, j);
        nos[nome(i, j)] = fixo([x, y, j === 6 ? T.peNaColuna.quina : T.peNaColuna.eixo]);
      } else {
        nos[nome(i, j)] = fixo(pontoSecao(T, z, j));
      }
    });
  });
  for (let j = 0; j < LADO; j += 1) {
    nos[`f_${NIVEIS[j]}`] = fixo(pontoFrenteOuTraseira(T.frente, j));
    nos[`t_${NIVEIS[j]}`] = fixo(pontoFrenteOuTraseira(T.traseira, j));
  }
  /* quinas quad sem retalho triangular: f_canto/f_quina na frente (canto quase quadrado visto de cima cobrindo o pisca) */
  /* com o nariz redondo do capô (`T.narizDoCapo`), o canto desce pela mesma elipse (a quina, dentro do vão do capô, fica: descida junto, a curva da frente dobrava a chapa em raio menor que a espessura): da cintura da estação da frente, `comprimentoMm` atrás da ponta (z 1.908), até 2 mm acima do farol na ponta */
  /* o topo do nariz fica `comprimentoMm` atrás da ponta (z 1.908); atrás da estação da frente (zs[0]), a altura do nível sai da interpolação linear entre ela e a seguinte (estação ou intermediária) */
  const zTopoDoNariz = T.narizDoCapo ? 1908 - T.narizDoCapo.comprimentoMm : null;
  const yDoNivelEm = (z, nivel) => {
    const a = T.secoes[String(zs[0])];
    if (z >= zs[0] - 0.5) return a[nivel][1];
    const zB = Math.max(...[...zs, ...Object.keys(T.secoesIntermediarias ?? {}).map(Number)].filter((q) => q < z));
    const b = T.secoes[String(zB)] ?? T.secoesIntermediarias[String(zB)];
    return a[nivel][1] + ((b[nivel][1] - a[nivel][1]) * (zs[0] - z)) / (zs[0] - zB);
  };
  const naElipse = (z, ySemNariz, nivelDoTopo = 4, comprimento = T.narizDoCapo?.comprimentoMm) => {
    const nz = T.narizDoCapo;
    if (!nz) return ySemNariz;
    const zTopo = 1908 - comprimento;
    const yTopo = yDoNivelEm(zTopo, nivelDoTopo);
    const yLabio = T.frentePecas.farol.y1 + 2 + (nz.labioSobeMm ?? 0);
    return yLabio + (yTopo - yLabio) * formaDoNariz(T, (z - zTopo) / comprimento, comprimento);
  };
  /* o canto do para-lama (f_canto, x 760) segue a elipse de `cantoMm` (a de antes, 88): com a do capô, mais longa, ele descia e o retalho do canto (f_capo_canto) dobrava junto da cintura da estação da frente */
  nos.f_canto = fixo([760, naElipse(1892, 770 + subidaDaFrente(T, 1892), 4, T.narizDoCapo?.cantoMm ?? T.narizDoCapo?.comprimentoMm), 1892]);
  /* `T.narizDoCapo.quinaNaElipse`: a quina (a borda da chapa junto do capô, x 694 a 696) também desce pela elipse, do lábio na ponta à estação de z 1.820, com os nós dos mesmos `angulos` do capô em `Fquina`; com a quina parada em cima, a face da frente do para-lama subia reta até ela e dobrava em canto vivo, até 19 mm à frente da ponta do capô embaixo e 20 mm atrás dela em cima */
  const qe = T.narizDoCapo?.quinaNaElipse;
  /* `aFrenteMm`: o lábio da chapa fica esse tanto à frente do do capô, e a diferença some para trás com o cosseno do ângulo; o pisca, que dobra o canto logo abaixo, pede a pele 3,5 mm à frente da face dele, que no topo fica 5,5 mm atrás de `seta.zFrente` */
  const zNaQuina = (g) => zTopoDoNariz + (T.narizDoCapo?.comprimentoMm + (qe?.aFrenteMm ?? 0)) * Math.cos((g * Math.PI) / 180);
  nos.f_quina = fixo(qe ? [694, naElipse(1908, null, 5), zNaQuina(0)] : [694, 774 + subidaDaFrente(T, 1908), 1908]);
  const quinaPelaElipse = qe
    ? [...T.narizDoCapo.angulos].sort((a, b) => b - a).map((g) => {
      const zE = zTopoDoNariz + T.narizDoCapo.comprimentoMm * Math.cos((g * Math.PI) / 180);
      const t = (zE - zTopoDoNariz) / (1908 - zTopoDoNariz);
      return fixo([696 + (694 - 696) * t, naElipse(zE, null, 5), zNaQuina(g)]);
    })
    : [];
  nos.t_canto = fixo([738, 921, -1863]);
  nos.t_quina = fixo([680, 921, -1891]);

  const PASSO_VERTICAL = 85;
  const curvas = [];
  zs.forEach((z, i) => {
    const p = i === 0 || i === iJ ? { peso: 0.05 } : {};
    /* a seção sobe em duas curvas, de soleira a vinco e de vinco a cintura: uma só Catmull-Rom por vinco e cintura arredondava o vinco (a tangente passava contínua por ele e a quebra de 33 graus virava uma curva de 40 mm de largura) */
    /* com `T.apoio.faceta`, a faixa de faces entre o apoio e o vinco é uma faceta reta, em curva própria, e não o fim da curva suave de baixo */
    if (T.apoio?.faceta) {
      curvas.push({ nome: `S${i}_baixo`, pontos: [0, 1, 2, 3].map((j) => nome(i, j)), passo: PASSO_VERTICAL, ...p });
      curvas.push({ nome: `S${i}_faceta`, pontos: [nome(i, 3), nome(i, 4)], ...p });
    } else {
      curvas.push({ nome: `S${i}_baixo`, pontos: [0, 1, 2, 3, 4].map((j) => nome(i, j)), passo: PASSO_VERTICAL, ...p });
    }
    curvas.push({ nome: `S${i}_alto`, pontos: [nome(i, 4), nome(i, 5)], ...p });
    curvas.push({ nome: `S${i}_pilar`, pontos: [nome(i, 5), nome(i, 6)], ...p });
    /* a seção do teto chega horizontal ao plano de simetria nas estações da coroa: reta, ela dobrava o teto numa cumeeira de 3 graus em x = 0 */
    const coroa = T.coroaDoTeto && i >= T.coroaDoTeto.de && i <= T.coroaDoTeto.ate;
    curvas.push({ nome: `S${i}_teto`, pontos: [nome(i, 6), nome(i, 7)], ...p, ...(coroa ? { tangenteNoPlano: true } : {}) });
  });
  const curvaS = (i, j) => (j < 4 && !(j === 3 && T.apoio?.faceta) ? `S${i}_baixo` : j === 3 ? `S${i}_faceta` : j === 4 ? `S${i}_alto` : j === 5 ? `S${i}_pilar` : `S${i}_teto`);

  /* níveis inferiores (soleira, baixo, meio) pulam os dois vãos de arco (i = 1 dianteiro, i = 5 traseiro);
     apoio (j = 3) forma a borda superior dos vãos de arco, mantendo vinco (j = 4) 100% em valência 4 com faixa uniforme de 40 mm;
     apoio..eixo passam por todas as estações intermediárias da TABELA (1550, 1235, 1000 e -1125) como pontos-chave para zero afundamento do capô */
  const VAO_ARCO_D = 1;
  const VAO_ARCO_T = 5;
  const vaosArco = new Set([VAO_ARCO_D, VAO_ARCO_T]);
  const pontosIntermediarios = T.secoesIntermediarias ?? {};

  const pontoIntermediario = (zStr, j) => {
    const s = pontosIntermediarios[zStr];
    if (!s) return null;
    const z = Number(zStr);
    if (j === 3) {
      const [x2, y2] = s[2];
      const [x3, y3] = s[3];
      const ap = apoioDe(T, z);
      const yAp = y3 - ap.abaixoMm;
      const t = y3 === y2 ? 1 : Math.max(0, Math.min(1, (yAp - y2) / (y3 - y2)));
      return fixo([x2 + (x3 - x2) * t + ap.foraMm, yAp, z]);
    }
    if (j < 7) return fixo([s[j - 1][0], s[j - 1][1], z]);
    return fixo([0, s[6], z]);
  };

  /* amostra pontos intermediários da mesma curva longitudinal C1 nos trechos fora dos arcos para tangência exata em e1 e e6 */
  const amostrarLongitudinal = (idA, idB, j, nInt) => {
    const a = nos[idA];
    const b = nos[idB];
    const pts = [idA];
    for (let k = 1; k <= nInt; k += 1) {
      const t = k / (nInt + 1);
      const z = a[2] + (b[2] - a[2]) * t;
      const [x, y] = nivelEmZPorIndice(j, z);
      pts.push(fixo([x, y, z]));
    }
    pts.push(idB);
    return pts;
  };

  NIVEIS.forEach((_, j) => {
    const vinco = j === 3 ? T.vincos.apoio : j === 4 ? T.vincos.lateral : j === 5 ? T.vincos.cintura : j === 6 ? T.vincos.quina : undefined;
    if (j >= 3) {
      const pts = [];
      for (let i = 0; i < zs.length; i += 1) {
        pts.push(nome(i, j));
        /* as estações intermediárias da TABELA que caem entre esta estação e a seguinte, da frente para trás */
        if (i + 1 < T.estacoes.length) {
          const entre = Object.keys(pontosIntermediarios).filter((zStr) => Number(zStr) < T.estacoes[i] && Number(zStr) > T.estacoes[i + 1]).sort((a, b) => Number(b) - Number(a));
          for (const zStr of entre) {
            const pi = pontoIntermediario(zStr, j);
            if (pi) pts.push(pi);
          }
        }
      }
      if (j >= 6 && T.tetoMonotono) {
        /* o teto (quina e eixo) parte-se na dobra do para-brisa (e3): a Catmull-Rom por todas as estações faz a lombada de 15 mm depois do
           para-brisa e a de 6 mm antes do vidro traseiro; o trecho do teto é monótono (PCHIP). A curva do capô ao para-brisa leva a estação seguinte como ponto-chave a mais (o arco que passa de e3 não entra em retalho nenhum), para que o para-brisa mantenha a tangente de antes */
        const iCorte = pts.indexOf(nome(T.tetoMonotono.de, j));
        curvas.push({ nome: `L${j}_p`, pontos: pts.slice(0, iCorte + 2), passo: 130, ...(vinco ? { vinco } : {}) });
        curvas.push({ nome: `L${j}_r`, pontos: pts.slice(iCorte), passo: 130, ...(vinco ? { vinco } : {}), monotona: true });
      } else {
        curvas.push({ nome: `L${j}`, pontos: pts, passo: 130, ...(vinco ? { vinco } : {}) });
      }
    } else {
      /* níveis inferiores (soleira, baixo, meio) são divididos em 3 trechos contínuos fora dos dois arcos */
      curvas.push({ nome: `L${j}_f`, pontos: amostrarLongitudinal(nome(0, j), nome(1, j), j, 2) });
      curvas.push({ nome: `L${j}_m`, pontos: [2, 3, 4, 5].map((i) => nome(i, j)) });
      curvas.push({
        nome: `L${j}_t`,
        pontos: [
          ...amostrarLongitudinal(nome(6, j), nome(7, j), j, 1),
          ...amostrarLongitudinal(nome(7, j), nome(8, j), j, 1).slice(1),
        ],
      });
    }
  });
  const curvaL = (i, j) => {
    if (j >= 6 && T.tetoMonotono) return i < T.tetoMonotono.de ? `L${j}_p` : `L${j}_r`;
    if (j >= 3) return `L${j}`;
    if (i < VAO_ARCO_D) return `L${j}_f`;
    if (i < VAO_ARCO_T) return `L${j}_m`;
    return `L${j}_t`;
  };

  /* frente: curvas horizontais F0..F5 com frente reta e canto arredondado limpo (compatível com carro quadrado) */
  for (let j = 0; j < LADO - 1; j += 1) {
    const a = nos[nome(0, j)];
    const b = nos[`f_${NIVEIS[j]}`];
    const p1 = fixo([a[0] * 0.955, a[1] + (b[1] - a[1]) * 0.45, b[2] - 20]);
    const p2 = fixo([a[0] * 0.52, a[1] + (b[1] - a[1]) * 0.9, b[2] - 3]);
    curvas.push({ nome: `F${j}`, pontos: [nome(0, j), p1, p2, `f_${NIVEIS[j]}`], peso: 0.05 });
  }
  curvas.push({ nome: `F${LADO - 1}`, pontos: [nome(0, 5), 'f_canto', 'f_quina', fixo([260, nos.f_cintura[1], nos.f_cintura[2]]), 'f_cintura'], peso: 0.05 });
  curvas.push({ nome: 'Fquina', pontos: [nome(0, 6), ...quinaPelaElipse, 'f_quina'], peso: 0.05 });
  curvas.push({ nome: 'perfilFrente', pontos: Array.from({ length: LADO }, (_, k) => `f_${NIVEIS[LADO - 1 - k]}`), passo: PASSO_VERTICAL, peso: 0.05 });
  const fe = nos[nome(0, 7)];
  const fc = nos.f_cintura;
  curvas.push({ nome: 'Feixo', pontos: [nome(0, 7), fixo([0, (fe[1] + fc[1]) / 2, (fe[2] + fc[2]) / 2]), 'f_cintura'], peso: 0.05 });

  /* traseira: Curva 1 (tuck-under) e traseira plana de ponta a ponta com canto suave (~15 mm) */
  for (let j = 0; j < LADO - 1; j += 1) {
    const a = nos[nome(iJ, j)];
    const b = nos[`t_${NIVEIS[j]}`];
    /* o gancho de 10 mm (era 15): com a traseira 85 mm mais curta o raio local no canto de baixo da estação de trás caía a menos de 10 mm e a espessura de 8 mm invertia 2 faces */
    const p1 = fixo([a[0] * 0.94, a[1] + (b[1] - a[1]) * 0.45, b[2] + 10]);
    const p2 = fixo([a[0] * 0.52, a[1] + (b[1] - a[1]) * 0.9, b[2] + 2]);
    curvas.push({ nome: `Q${j}`, pontos: [nome(iJ, j), p1, p2, `t_${NIVEIS[j]}`], peso: 0.05 });
  }
  curvas.push({ nome: `Q${LADO - 1}`, pontos: [nome(iJ, 5), 't_canto', 't_quina', fixo([340, nos.t_cintura[1], nos.t_cintura[2]]), 't_cintura'], peso: 0.05 });
  curvas.push({ nome: 'Qquina', pontos: [nome(iJ, 6), 't_quina'], peso: 0.05 });
  curvas.push({ nome: 'perfilTraseira', pontos: Array.from({ length: LADO }, (_, k) => `t_${NIVEIS[LADO - 1 - k]}`), passo: PASSO_VERTICAL, peso: 0.05 });
  const te = nos[nome(iJ, 7)];
  const tc = nos.t_cintura;
  curvas.push({ nome: 'Teixo', pontos: [nome(iJ, 7), fixo([0, (te[1] + tc[1]) / 2, (te[2] + tc[2]) / 2]), 't_cintura'], peso: 0.05 });

  const supLateral = peleDeclarada(255);
  const retalhos = [];
  const lado = (curva, de, ate) => ({ curva, de, ate });
  for (let i = 0; i < iJ; i += 1) {
    for (let j = 0; j < NIVEIS.length - 1; j += 1) {
      if (vaosArco.has(i) && j < 3) continue; // substituído pelos anéis concêntricos do arco estampado na malha
      retalhos.push({
        nome: `r${i}_${NIVEIS[j]}`,
        borda: [
          lado(curvaL(i, j), nome(i, j), nome(i + 1, j)),
          lado(curvaS(i + 1, j), nome(i + 1, j), nome(i + 1, j + 1)),
          lado(curvaL(i, j + 1), nome(i + 1, j + 1), nome(i, j + 1)),
          lado(curvaS(i, j), nome(i, j + 1), nome(i, j)),
        ],
        ...(j < 4 ? { superficie: supLateral } : {}),
      });
    }
  }

  /* arcos de roda dianteiro (vão i = 1) e traseiro (vão i = 5) estampados na própria malha via faixaDeContornoNaRede (modo vao + alinharSuperficie PIA) */
  const cantosArcos = [];
  const montarVaoArco = (pref, iVao, arco) => {
    const { z: zC, y: yC, raio: R } = arco;
    /* a altura das duas pontas do contorno, a da frente e a de trás (`arco.yBase`): onde o para-choque encosta no arco, a ponta sobe à soleira da estação, acima da base dele */
    const [yBaseF, yBaseT] = arco.yBase ?? [255, 255];
    const yBase = Math.min(yBaseF, yBaseT);
    const angMin = Math.asin((yBaseF - yC) / R);
    const angMax = Math.PI - Math.asin((yBaseT - yC) / R);
    const N = 13;
    const ptsArco = [];
    for (let k = 0; k < N; k += 1) {
      const ang = angMin + ((angMax - angMin) * k) / (N - 1);
      const z = zC + R * Math.cos(ang);
      const y = k === 0 ? yBaseF : k === N - 1 ? yBaseT : yC + R * Math.sin(ang);
      ptsArco.push(fixo([xPele(z, y), y, z]));
    }

    const solF = nome(iVao, 0);
    const apF = nome(iVao, 3);
    const solT = nome(iVao + 1, 0);
    const apT = nome(iVao + 1, 3);

    const faixa = faixaDeContornoNaRede({
      nome: pref,
      contorno: ptsArco,
      fora: [1, 0, 0],
      /* a superfície dos retalhos da faixa: o ponto de `projetar` arredondado a 1e-6 mm, como dado */
      superficieDosRetalhos: peleDeclarada(yBase, 6),
      projetar: ([, y, z]) => {
        const yCl = Math.max(yBase, y);
        return {
          ponto: [xPele(z, yCl), yCl, z],
          normal: normalPele(z, yCl),
        };
      },
      lado: 'fora',
      deslocamentoBaseMm: T.arcos.ombro.baseMm,
      vincoBase: 0.35,
      faixas: T.arcos.ombro.faixas,
      ...(T.arcos.ombro.aba ? { abaInterna: T.arcos.ombro.aba } : {}),
      anelDeAmortecimentoMm: T.arcos.ombro.anelMm ?? 24,
      modulacao: arco.modulacaoDoOmbro ?? [[0, 0.30], [0.18, 1], [0.82, 1], [1, 0.30]],
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: solF,
        topoFrente: apF,
        topoTras: apT,
        baseTras: solT,
        curvaFrente: lado(`S${iVao}_baixo`, apF, solF),
        curvaTopo: lado('L3', apT, apF),
        curvaTras: lado(`S${iVao + 1}_baixo`, solT, apT),
        nosDoVao: nos,
        passoTransicaoMm: 65,
        divisoesRadiais: 3,
        divisoesMinimasDaFaixaInterna: T.chapa.divisoesDaFaixaInterna ?? 1,
      },
    });

    Object.assign(nos, faixa.nos);
    curvas.push(...faixa.curvas);
    retalhos.push(...faixa.retalhos);
    cantosArcos.push(...faixa.cantos);
  };

  montarVaoArco('arcoD', VAO_ARCO_D, T.arcos.dianteiro);
  montarVaoArco('arcoT', VAO_ARCO_T, T.arcos.traseiro);
  for (let j = 0; j < LADO - 1; j += 1) {
    retalhos.push({
      nome: `f_${NIVEIS[j]}`,
      borda: [
        lado(`F${j}`, nome(0, j), `f_${NIVEIS[j]}`),
        lado('perfilFrente', `f_${NIVEIS[j]}`, `f_${NIVEIS[j + 1]}`),
        lado(`F${j + 1}`, `f_${NIVEIS[j + 1]}`, nome(0, j + 1)),
        lado(curvaS(0, j), nome(0, j + 1), nome(0, j)),
      ],
    });
    retalhos.push({
      nome: `c_${NIVEIS[j]}`,
      borda: [
        lado(`Q${j}`, nome(iJ, j), `t_${NIVEIS[j]}`),
        lado('perfilTraseira', `t_${NIVEIS[j]}`, `t_${NIVEIS[j + 1]}`),
        lado(`Q${j + 1}`, `t_${NIVEIS[j + 1]}`, nome(iJ, j + 1)),
        lado(curvaS(iJ, j), nome(iJ, j + 1), nome(iJ, j)),
      ],
    });
  }
  /* 4 retalhos 100% QUAD nas quinas do capô e da coluna D (elimina os polos val:3 de retalho triangular!) */
  retalhos.push({
    nome: 'f_capo_canto',
    borda: [lado('S0_pilar', nome(0, 5), nome(0, 6)), lado('Fquina', nome(0, 6), 'f_quina'), lado(`F${LADO - 1}`, 'f_quina', 'f_canto'), lado(`F${LADO - 1}`, 'f_canto', nome(0, 5))],
  });
  retalhos.push({
    nome: 'f_capo_centro',
    borda: [lado('S0_teto', nome(0, 6), nome(0, 7)), lado('Feixo', nome(0, 7), 'f_cintura'), lado(`F${LADO - 1}`, 'f_cintura', 'f_quina'), lado('Fquina', 'f_quina', nome(0, 6))],
  });
  retalhos.push({
    nome: 'c_tampa_canto',
    borda: [lado(`S${iJ}_pilar`, nome(iJ, 5), nome(iJ, 6)), lado('Qquina', nome(iJ, 6), 't_quina'), lado(`Q${LADO - 1}`, 't_quina', 't_canto'), lado(`Q${LADO - 1}`, 't_canto', nome(iJ, 5))],
  });
  retalhos.push({
    nome: 'c_tampa_centro',
    borda: [lado(`S${iJ}_teto`, nome(iJ, 6), nome(iJ, 7)), lado('Teixo', nome(iJ, 7), 't_cintura'), lado(`Q${LADO - 1}`, 't_cintura', 't_quina'), lado('Qquina', 't_quina', nome(iJ, 6))],
  });

  const rede = gaiolaPorRede({
    passo: T.chapa.passo,
    anguloMax: T.chapa.anguloMax,
    fora: [1, 0, 0],
    simetria: 'x',
    nos,
    curvas,
    retalhos,
    cantos: cantosArcos,
    /* os dois nós de cintura da frente e da traseira (o capô e a tampa) ficam suaves: o canto de borda que o ângulo acharia deixa o losango; a tabela diz quais (`T.chapa.cantosSuaves`), porque com a traseira inclinada como o vidro lateral a dobra em t_cintura fica abaixo do ângulo de canto e o núcleo recusa nó suave que não é canto */
    cantosSuaves: T.chapa.cantosSuaves ?? ['f_cintura', 't_cintura'],
    interior: false,
    liso: T.chapa.liso,
    /* refinos: 1 alinha a superfície à pele também entre os vértices da gaiola; a gaiola sai refinada e a receita subdivide um nível a menos */
    alinharSuperficie: { refinos: T.chapa.refinos ?? 0 },
  });
  return { rede, zs };
}

/* a base da vista por vetor, a mesma do vão: d é a direção de onde se olha, u é horizontal (perpendicular a y e a d) e v = d x u */
export function baseDaVista(vista) {
  const l = Math.hypot(...vista);
  const d = vista.map((c) => c / l);
  let u = [d[2], 0, -d[0]];
  const lu = Math.hypot(...u);
  u = lu < 1e-9 ? [1, 0, 0] : u.map((c) => c / lu);
  const v = [
    d[1] * u[2] - d[2] * u[1],
    d[2] * u[0] - d[0] * u[2],
    d[0] * u[1] - d[1] * u[0],
  ];
  return { d, u, v };
}

export function projetarVista(vista, pontos) {
  const { u, v } = baseDaVista(vista);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return pontos.map(([x, y, z, r]) => [dot([x, y, z], u), dot([x, y, z], v), r]);
}

export function contornoComFilete(pontos) {
  const n = pontos.length;
  const raio = (i) => {
    const [p, a, b] = [pontos[i], pontos[(i + n - 1) % n], pontos[(i + 1) % n]];
    if (!p[2]) return 0;
    const ua = [a[0] - p[0], a[1] - p[1]];
    const ub = [b[0] - p[0], b[1] - p[1]];
    const la = Math.hypot(...ua);
    const lb = Math.hypot(...ub);
    const teta = Math.acos(Math.max(-1, Math.min(1, (ua[0] * ub[0] + ua[1] * ub[1]) / (la * lb))));
    return Math.min(p[2], (Math.min(la, lb) / 2) * Math.tan(teta / 2));
  };
  const trechos = [];
  if (raio(0)) trechos.push({ concordancia: m(raio(0)) });
  for (let i = 1; i < n; i += 1) {
    const [u, v] = pontos[i];
    trechos.push({ reto: [m(u), m(v)] });
    if (raio(i)) trechos.push({ concordancia: m(raio(i)) });
  }
  trechos.push({ reto: [m(pontos[0][0]), m(pontos[0][1])] });
  return { inicio: [m(pontos[0][0]), m(pontos[0][1])], trechos };
}
