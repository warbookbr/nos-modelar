/* medidas-nomeadas.mjs — a conta de medidas nomeadas entre uma referência e o modelo, sem imagem e sem bancada.
 *
 * POR QUE EXISTE. A comparação de lado punha a foto em cima e o modelo embaixo e deixava a pessoa (ou o crítico) ler a diferença no olho; três
 * itens do mapa da lataria foram descritos ao contrário assim (a coluna do meio "fina", o vinco "na altura da maçaneta"). Aqui cada item do
 * mapa vira uma medida nomeada, com dois pontos na referência (px) e dois no modelo (mm), e a saída é o valor dos dois lados na mesma unidade,
 * a diferença com sinal e a palavra que o crítico usa. A conta leva milissegundos: a régua leva px a mm e a projeção ortográfica de eixo descarta
 * uma coordenada.
 *
 * AS TRÊS COISAS QUE A CONTA SUPÕE, E DIZ NA SAÍDA.
 *   Calibração. As âncoras (px na referência, mm no modelo) dão a escala e a origem por mínimos quadrados. Com três ou mais, o resíduo de cada
 *   uma sai (mm e fração do vão). Com duas, a escala só fica presa na direção da reta entre elas e a conta avisa. `escalaPorEixo` ajusta uma escala
 *   para a horizontal e outra para a vertical (imagem gerada por IA, que não guarda proporção); pede âncoras que se espalhem nos dois eixos.
 *   Vista. As seis vistas de eixo da bancada (`baseDaVista`). O espelho só inverte o sentido horizontal; se a vista oposta existe, ela mostra o
 *   mesmo desenho sem inverter o lado das peças, e a conta avisa.
 *   Câmera. A foto é em perspectiva. `distanciaDaCamera: [min, max]` (m) é a faixa declarada; cada ponto do modelo tem a profundidade em relação ao
 *   plano médio das âncoras, e a conta refaz o modelo como uma câmera a cada distância da faixa veria (aproximação de ponto de fuga único, eixo
 *   óptico no centro das âncoras, ou em `centroDaImagem`), recalibra, e dá a faixa da diferença. Se o zero cabe nela, a perspectiva sozinha explica
 *   a diferença e a medida diz "não dá para distinguir".
 *
 * CONVENÇÕES. `desnivel` é a altura do segundo ponto menos a do primeiro (positivo se o segundo está mais alto). `angulo` tem o sentido escrito no
 * campo `desde`: a partir da horizontal, em graus de -90 a 90, positivo quando a reta sobe para a direita da vista; a partir da vertical, positivo quando
 * o alto da reta pende para a direita da vista. A ordem dos dois pontos não muda o ângulo. A diferença é sempre modelo menos referência. */
import { baseDaVista } from './linhas-do-modelo.mjs';

export class ErroDeMedida extends Error {}
const recusar = (mensagem) => { throw new ErroDeMedida(mensagem); };

export const TIPOS_DE_MEDIDA = Object.freeze(['distancia', 'angulo', 'desnivel']);
export const ANGULO_DESDE = Object.freeze(['vertical', 'horizontal']);
export const VISTA_OPOSTA = Object.freeze({ direita: 'esquerda', esquerda: 'direita', frontal: 'traseira', traseira: 'frontal' });
/** Fração do vão das âncoras acima da qual o resíduo vira aviso, e acima da qual a calibração é recusada. */
export const RESIDUO_AVISO = 0.01;
export const RESIDUO_MAXIMO = 0.05;
const AMOSTRAS_DE_CAMERA = 9;
/** Abaixo disto (mm, ou graus no ângulo) a diferença é ruído de marcação de pixel e a palavra é "igual". */
const IGUAL_ATE_MM = 1;
const IGUAL_ATE_GRAUS = 0.5;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const ehNumero = (n) => typeof n === 'number' && Number.isFinite(n);
const arred = (n, casas = 2) => (ehNumero(n) ? Number(n.toFixed(casas)) : n);

/** Um ponto do modelo (mm, referencial da peça) no plano da vista: `u` para a direita da imagem, `v` para cima, `d` a profundidade em direção à câmera. */
export function projetarNaVista(ponto, vista, { espelhar = null } = {}) {
  const { olhar, direita, cima } = baseDaVista(vista);
  return { u: dot(ponto, direita) * (espelhar ? -1 : 1), v: dot(ponto, cima), d: -dot(ponto, olhar) };
}

/**
 * Ajusta px -> mm por mínimos quadrados. `pares`: `{ nome, px: [x, y], mm: [u, v] }` (y do px para baixo, v do mm para cima). Escala uniforme por
 * padrão; `porEixo` ajusta `sx` e `sy`. Devolve a escala, a origem, `paraMm`, o resíduo de cada par (mm) e o resumo, e avisos em texto.
 */
export function ajustarEscala(pares, { porEixo = false } = {}) {
  if (!Array.isArray(pares) || pares.length < 2) recusar(`a calibração precisa de 2 âncoras ou mais; recebi ${Array.isArray(pares) ? pares.length : typeof pares}.`);
  const n = pares.length;
  const media = (f) => pares.reduce((s, p) => s + f(p), 0) / n;
  const xm = media((p) => p.px[0]); const ym = media((p) => p.px[1]);
  const um = media((p) => p.mm[0]); const vm = media((p) => p.mm[1]);
  const sxx = pares.reduce((s, p) => s + (p.px[0] - xm) ** 2, 0);
  const syy = pares.reduce((s, p) => s + (p.px[1] - ym) ** 2, 0);
  const sxu = pares.reduce((s, p) => s + (p.px[0] - xm) * (p.mm[0] - um), 0);
  const syv = pares.reduce((s, p) => s - (p.px[1] - ym) * (p.mm[1] - vm), 0);
  if (!(sxx + syy > 1e-9)) recusar('as âncoras caem todas no mesmo ponto da referência; a escala sairia nula.');
  const avisos = [];
  let sx; let sy;
  if (porEixo) {
    if (!(sxx > 1e-9) || !(syy > 1e-9)) recusar('"escalaPorEixo" pede âncoras que se espalhem na horizontal e na vertical da referência; as declaradas ficam todas na mesma linha ou coluna. Acrescente uma âncora fora dela.');
    sx = sxu / sxx; sy = syv / syy;
  } else {
    sx = (sxu + syv) / (sxx + syy); sy = sx;
    if (n === 2) avisos.push('a régua de dois pontos só prende a escala na direção da reta entre eles; a escala na direção perpendicular fica sem conferência. Declare uma terceira âncora fora dessa reta (por exemplo um ponto alto) para ter o resíduo.');
  }
  if (!(sx > 0) || !(sy > 0)) recusar(`a escala ajustada saiu ${sx > 0 ? '' : 'x '}${sy > 0 ? '' : 'y '}não positiva (${arred(sx, 4)}, ${arred(sy, 4)} mm/px); confira se as âncoras estão na ordem certa e se a vista e o espelho são os que a referência mostra.`);
  const tu = um - sx * xm;
  const tv = vm + sy * ym;
  const paraMm = (x, y) => [tu + sx * x, tv - sy * y];
  let vao = 0;
  for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) vao = Math.max(vao, Math.hypot(pares[i].mm[0] - pares[j].mm[0], pares[i].mm[1] - pares[j].mm[1]));
  const residuos = pares.map((p) => {
    const [u, v] = paraMm(p.px[0], p.px[1]);
    const mm = Math.hypot(u - p.mm[0], v - p.mm[1]);
    return { nome: p.nome, mm, fracao: vao > 0 ? mm / vao : 0 };
  });
  const rms = Math.sqrt(residuos.reduce((s, r) => s + r.mm ** 2, 0) / n);
  const maximo = Math.max(...residuos.map((r) => r.mm));
  const resumo = { rmsMm: rms, maximoMm: maximo, vaoMm: vao, fracaoMaxima: vao > 0 ? maximo / vao : 0 };
  if (n >= 3 && resumo.fracaoMaxima > RESIDUO_AVISO) avisos.push(`o resíduo máximo das âncoras é ${(resumo.fracaoMaxima * 100).toFixed(1)}% do vão (mais de ${RESIDUO_AVISO * 100}%): a referência tem perspectiva, ou há âncora mal marcada.`);
  return { sx, sy, mmPorPx: Math.sqrt(sx * sy), tu, tv, paraMm, residuos, resumo, avisos, n, porEixo };
}

/** O valor de uma medida entre dois pontos já no plano (mm; u para a direita, v para cima). */
export function valorDaMedida(tipo, desde, a, b) {
  const du = b[0] - a[0]; const dv = b[1] - a[1];
  if (tipo === 'distancia') return Math.hypot(du, dv);
  if (tipo === 'desnivel') return dv;
  if (tipo === 'angulo') {
    if (desde === 'horizontal') {
      const inverte = du < 0 || (du === 0 && dv < 0);
      return (Math.atan2(inverte ? -dv : dv, inverte ? -du : du) * 180) / Math.PI;
    }
    const inverte = dv < 0 || (dv === 0 && du < 0);
    return (Math.atan2(inverte ? -du : du, inverte ? -dv : dv) * 180) / Math.PI;
  }
  return recusar(`tipo de medida ${JSON.stringify(tipo)} não existe; use ${TIPOS_DE_MEDIDA.join(', ')}.`);
}

export const unidadeDaMedida = (tipo) => (tipo === 'angulo' ? 'graus' : 'mm');

/** A palavra do vocabulário do crítico para o modelo em relação à referência. */
export function palavraDaDiferenca(tipo, desde, referencia, modelo) {
  const dif = modelo - referencia;
  if (Math.abs(dif) < (tipo === 'angulo' ? IGUAL_ATE_GRAUS : IGUAL_ATE_MM)) return 'igual';
  if (tipo === 'distancia') return dif > 0 ? 'maior' : 'menor';
  if (tipo === 'desnivel') return dif > 0 ? 'alta' : 'baixa';
  const lado = Math.abs(referencia) > 0.5 && Math.abs(modelo) > 0.5 && Math.sign(referencia) !== Math.sign(modelo) ? ' e inclinada para o outro lado' : '';
  const maisAberto = Math.abs(modelo) > Math.abs(referencia);
  const emPe = desde === 'vertical' ? !maisAberto : maisAberto;
  return `${emPe ? 'mais em pé' : 'mais deitada'}${lado}`;
}

/** As âncoras e as medidas do modelo, no plano da vista, e a profundidade relativa ao plano médio das âncoras. */
function prepararModelo(config) {
  const { vista, espelhar } = config;
  const proj = (p) => projetarNaVista(p, vista, { espelhar });
  const ancoras = config.ancoras.map((a) => ({ ...a, ...proj(a.modelo) }));
  const d0 = ancoras.reduce((s, a) => s + a.d, 0) / ancoras.length;
  const centro = { u: ancoras.reduce((s, a) => s + a.u, 0) / ancoras.length, v: ancoras.reduce((s, a) => s + a.v, 0) / ancoras.length };
  const comDelta = (p) => ({ ...p, delta: p.d - d0 });
  const medidas = config.medidas.map((m) => ({ ...m, pontosModelo: m.modelo.map((p) => comDelta(proj(p))) }));
  return { ancoras, d0, centro, medidas };
}

const emPerspectiva = (p, centro, distanciaMm) => {
  const folga = distanciaMm - p.delta;
  if (!(folga > 0)) recusar(`um ponto do modelo fica a ${arred(p.delta)} mm da câmera, além da distância declarada de ${arred(distanciaMm / 1000)} m; confira "distanciaDaCamera".`);
  const f = distanciaMm / folga;
  return [centro.u + (p.u - centro.u) * f, centro.v + (p.v - centro.v) * f];
};

/** A calibração com as âncoras vistas por uma câmera a `distanciaMm` (ou ortográfica, sem ela); devolve a escala e o mapa px -> mm. */
function calibrar(prep, config, distanciaMm = null) {
  const pares = prep.ancoras.map((a) => ({
    nome: a.nome, px: a.referencia,
    mm: distanciaMm === null ? [a.u, a.v] : emPerspectiva({ ...a, delta: a.d - prep.d0 }, prep.centro, distanciaMm),
  }));
  return ajustarEscala(pares, { porEixo: config.escalaPorEixo });
}

const parDeMm = (cal, px) => cal.paraMm(px[0], px[1]);

function avaliar(prep, config, medida, cal, distanciaMm) {
  const ref = medida.referencia.map((p) => parDeMm(cal, p));
  const mod = medida.pontosModelo.map((p) => (distanciaMm === null ? [p.u, p.v] : emPerspectiva(p, prep.centro, distanciaMm)));
  const r = valorDaMedida(medida.tipo, medida.desde, ref[0], ref[1]);
  const m = valorDaMedida(medida.tipo, medida.desde, mod[0], mod[1]);
  return { referencia: r, modelo: m, diferenca: m - r };
}

/** Os avisos que a configuração, sozinha, já merece (espelho com vista oposta disponível). */
export function avisosDaConfiguracao(config) {
  const avisos = [];
  const oposta = VISTA_OPOSTA[config.vista];
  if (config.espelhar && oposta) {
    avisos.push(`há espelho ("espelhar": "${config.espelhar}") com a vista "${config.vista}": a vista "${oposta}", sem espelho, mostra o mesmo desenho sem inverter o lado das peças. Troque a vista e tire o espelho se a referência olha para o mesmo lado que ela.`);
  }
  return avisos;
}

/**
 * A conta inteira, sem imagem. `config` é a saída de `lerConfiguracao` (com `ancoras`, `medidas`, `vista`, `espelhar`, `escalaPorEixo`,
 * `distanciaDaCamera`, `centroDaImagem`). Devolve a calibração, uma entrada por medida e os avisos.
 */
export function calcularMedidas(config) {
  if (!config.ancoras?.length) recusar('as medidas pedem "ancoras" (ou "regua") na configuração.');
  const prep = prepararModelo(config);
  if (config.centroDaImagem) {
    const orto = calibrar(prep, config);
    const [u, v] = orto.paraMm(config.centroDaImagem[0], config.centroDaImagem[1]);
    prep.centro = { u, v };
  }
  const cal = calibrar(prep, config);
  const faixa = config.distanciaDaCamera;
  const distancias = [];
  if (faixa) {
    const [dmin, dmax] = faixa;
    for (let i = 0; i < AMOSTRAS_DE_CAMERA; i += 1) {
      const t = i / (AMOSTRAS_DE_CAMERA - 1);
      distancias.push(1000 / (1 / dmin + t * (1 / dmax - 1 / dmin)));
    }
  }
  const calsDePerspectiva = distancias.map((d) => ({ d, cal: calibrar(prep, config, d) }));
  const avisos = [...avisosDaConfiguracao(config), ...cal.avisos];
  if (!faixa) avisos.push('sem "distanciaDaCamera": a faixa de incerteza por perspectiva não foi calculada, e a conta supõe a referência ortográfica.');
  const maiorQue = cal.resumo.fracaoMaxima > RESIDUO_MAXIMO;
  if (cal.n >= 3 && maiorQue) recusar(`as âncoras discordam da escala em ${(cal.resumo.fracaoMaxima * 100).toFixed(1)}% do vão (máximo ${RESIDUO_MAXIMO * 100}%); confira a vista, o espelho e a marcação delas. Resíduos: ${cal.residuos.map((r) => `${r.nome} ${arred(r.mm)} mm`).join(', ')}.`);
  const medidas = prep.medidas.map((m) => {
    const base = avaliar(prep, config, m, cal, null);
    let faixaDaDiferenca = null;
    let porPerspectiva = null;
    if (faixa) {
      const difs = calsDePerspectiva.map(({ d, cal: c }) => avaliar(prep, config, m, c, d).diferenca);
      faixaDaDiferenca = [Math.min(...difs), Math.max(...difs)];
      porPerspectiva = faixaDaDiferenca[0] <= 0 && faixaDaDiferenca[1] >= 0;
    }
    return {
      item: m.item, nome: m.nome, tipo: m.tipo, desde: m.desde ?? null, unidade: unidadeDaMedida(m.tipo),
      referencia: base.referencia, modelo: base.modelo, diferenca: base.diferenca,
      relativa: Math.abs(base.referencia) > 1e-9 && m.tipo !== 'angulo' ? base.diferenca / Math.abs(base.referencia) : null,
      palavra: palavraDaDiferenca(m.tipo, m.desde, base.referencia, base.modelo),
      faixaDaDiferencaPorPerspectiva: faixaDaDiferenca, naoDaParaDistinguir: porPerspectiva,
      profundidades: m.pontosModelo.map((p) => p.delta),
      nota: m.nota ?? null,
    };
  });
  return {
    vista: config.vista, espelhar: config.espelhar ?? null, escalaPorEixo: Boolean(config.escalaPorEixo), distanciaDaCamera: faixa ?? null,
    calibracao: {
      ancoras: cal.n, mmPorPx: cal.mmPorPx, mmPorPxX: cal.sx, mmPorPxY: cal.sy, residuos: cal.residuos, resumo: cal.resumo,
      profundidadeDoPlano: prep.d0, centroDaCamera: prep.centro,
    },
    medidas, avisos,
  };
}

const n1 = (n) => (ehNumero(n) ? n.toFixed(1) : '-');
const sinal = (n) => `${n > 0 ? '+' : ''}${n1(n)}`;

/** O relato em texto: a calibração, os avisos e uma linha por medida. */
export function relatoDeMedidas(r) {
  const c = r.calibracao;
  const linhas = [
    `medidas: vista ${r.vista}${r.espelhar ? `, espelho do ${r.espelhar}` : ', sem espelho'}; ${c.ancoras} âncora${c.ancoras === 1 ? '' : 's'}; escala ${r.escalaPorEixo ? `x ${c.mmPorPxX.toFixed(3)} e y ${c.mmPorPxY.toFixed(3)}` : c.mmPorPx.toFixed(3)} mm/px; resíduo rms ${n1(c.resumo.rmsMm)} mm, máximo ${n1(c.resumo.maximoMm)} mm (${(c.resumo.fracaoMaxima * 100).toFixed(1)}% do vão de ${n1(c.resumo.vaoMm)} mm)`,
    ...c.residuos.map((x) => `  âncora ${x.nome}: resíduo ${n1(x.mm)} mm`),
    ...r.avisos.map((a) => `aviso: ${a}`),
    `  diferença = modelo menos referência; desnível positivo = segundo ponto mais alto; ângulo positivo = reta sobe (desde a horizontal) ou pende (desde a vertical) para a direita da vista`,
  ];
  for (const m of r.medidas) {
    const desde = m.tipo === 'angulo' ? ` desde a ${m.desde}` : '';
    const rel = m.relativa === null ? '' : ` (${(m.relativa * 100).toFixed(0)}%)`;
    let camera = '';
    if (m.faixaDaDiferencaPorPerspectiva) {
      const [lo, hi] = m.faixaDaDiferencaPorPerspectiva;
      const [dmin, dmax] = r.distanciaDaCamera;
      camera = `; câmera de ${dmin} a ${dmax} m: diferença de ${sinal(lo)} a ${sinal(hi)} ${m.unidade}, ${m.naoDaParaDistinguir ? 'não dá para distinguir da perspectiva' : 'a perspectiva não a explica'}`;
    }
    linhas.push(`  [${m.item}] ${m.nome} (${m.tipo}${desde}): referência ${n1(m.referencia)} ${m.unidade}; modelo ${n1(m.modelo)} ${m.unidade}; diferença ${sinal(m.diferenca)} ${m.unidade}${rel}; ${m.palavra}${camera}`);
  }
  return linhas.join('\n');
}
