/* ficha.js — a ficha do robô: os campos que o código lê, a faixa de cada um e a recusa com o campo, o número e o que é aceito. Comprimento em milímetro, ângulo em grau.
   Tudo o que o esqueleto, os motores, os blocos e os clipes medem sai daqui; o `nome` é só rótulo e nenhuma conta o lê. A faixa vale para o tipo, com o robô pesado dentro. */

export const FORMATO_FICHA = 'corpo-robo.ficha@1';

/* O ombro do primeiro robô fica a 980 mm e não a 1.060 (comparados em imagem e em alcance, 2026-12-29): no agachado de pegar do plano, o braço chega a 91,9% da extensão a 980
   e precisaria de 101,6% a 1.060. */

/* O curso que o motor alcança, por junta: o limite da ficha fica dentro dele e contém o repouso, que é o zero. */
export const CURSO_DO_MOTOR = Object.freeze({
  tronco: [-150, 150],
  'quadril-inclinar': [-120, 60], 'quadril-abrir': [-20, 90], coxa: [-60, 60], canela: [0, 135], tornozelo: [-45, 25], pe: [-20, 20],
  'ombro-inclinar': [-170, 170], 'ombro-abrir': [-10, 150], braco: [-105, 105], antebraco: [-135, 0], mao: [-105, 105],
});

export class ErroDeFicha extends Error {
  constructor(mensagem) { super(`ficha do robô: ${mensagem}`); this.name = 'ErroDeFicha'; }
}
const recusar = (m) => { throw new ErroDeFicha(m); };
const r1 = (x) => Math.round(x * 10) / 10;
const ehObjeto = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);

function numero(v, campo, min, max, porque = '') {
  if (typeof v !== 'number' || !Number.isFinite(v)) recusar(`"${campo}" deve ser um número; veio ${JSON.stringify(v)}`);
  if (v < min - 1e-9 || v > max + 1e-9) recusar(`"${campo}" é ${v}; aceito de ${r1(min)} a ${r1(max)}${porque ? ` (${porque})` : ''}`);
}
function objeto(o, campo, chaves) {
  if (!ehObjeto(o)) recusar(`"${campo}" deve ser um objeto com ${chaves.join(', ')}`);
  for (const k of Object.keys(o)) if (!chaves.includes(k)) recusar(`campo desconhecido "${k}" em "${campo}"; aceitos: ${chaves.join(', ')}`);
  for (const k of chaves) if (o[k] === undefined) recusar(`falta "${k}" em "${campo}"`);
}

const CAMPOS = ['formato', 'nome', 'altura', 'coxa', 'canela', 'ombroAoPunho', 'alturaDoTornozelo', 'cinturaAcimaDoQuadril', 'alturaDoOmbro', 'distanciaEntreQuadris',
  'meiaLarguraEntreOmbros', 'bracoAcimaDoCotovelo', 'palmaAoEixo', 'larguraTotal', 'espessuraDoTronco', 'pe', 'motorGrande', 'motorMedio', 'motorPequeno',
  'folgaDeGiro', 'folgaParada', 'espessuraDaCarcaca', 'cores', 'limites'];
/* menor sola sob o disco do tornozelo, menor meia largura do braço e menor cabeça: abaixo disto não há peça (suposição) */
export const SOLA_MINIMA = 8, MEIO_BRACO_MINIMO = 15, CABECA_MINIMA = 80;

/** A altura do quadril: a soma do tornozelo, da canela e da coxa. */
export const alturaDoQuadril = (f) => f.alturaDoTornozelo + f.canela + f.coxa;

/** Devolve a própria ficha ou recusa com `ErroDeFicha`. */
export function lerFicha(f) {
  objeto(f, 'ficha', CAMPOS);
  if (f.formato !== FORMATO_FICHA) recusar(`"formato" é ${JSON.stringify(f.formato)}; aceito "${FORMATO_FICHA}"`);
  if (typeof f.nome !== 'string' || !f.nome) recusar('"nome" deve ser um texto');
  numero(f.altura, 'altura', 1150, 1850);
  const H = f.altura, daAltura = (campo, v, min, max) => numero(v, campo, min * H, max * H, `${r1(min * 100)}% a ${r1(max * 100)}% da altura de ${H}`);
  for (const k of ['coxa', 'canela']) numero(f[k], k, 1, H);
  daAltura('coxa + canela', f.coxa + f.canela, 0.44, 0.51);
  if (Math.abs(f.coxa - f.canela) > 0.2 * Math.max(f.coxa, f.canela) + 1e-9) recusar(`"coxa" ${f.coxa} e "canela" ${f.canela} diferem mais de 20% da maior`);
  daAltura('ombroAoPunho', f.ombroAoPunho, 0.34, 0.38);
  daAltura('alturaDoTornozelo', f.alturaDoTornozelo, 0.04, 0.07);
  daAltura('cinturaAcimaDoQuadril', f.cinturaAcimaDoQuadril, 0.06, 0.10);
  daAltura('alturaDoOmbro', f.alturaDoOmbro, 0.74, 0.82);
  const Q = alturaDoQuadril(f);
  numero(f.distanciaEntreQuadris, 'distanciaEntreQuadris', 0.22 * Q, 0.36 * Q, `0,22 a 0,36 da altura do quadril, ${Q}`);
  daAltura('meiaLarguraEntreOmbros', f.meiaLarguraEntreOmbros, 0.13, 0.18);
  numero(f.bracoAcimaDoCotovelo, 'bracoAcimaDoCotovelo', 0.48 * f.ombroAoPunho, 0.55 * f.ombroAoPunho, `48% a 55% do ombro ao punho, ${f.ombroAoPunho}`);
  daAltura('larguraTotal', f.larguraTotal, 0.29, 0.40);
  daAltura('espessuraDoTronco', f.espessuraDoTronco, 0.15, 0.20);
  objeto(f.pe, 'pe', ['comprimento', 'largura']);
  daAltura('pe.comprimento', f.pe.comprimento, 0.14, 0.18);
  numero(f.pe.largura, 'pe.largura', 40, f.pe.comprimento);
  for (const [k, min, max] of [['motorGrande', 100, 160], ['motorMedio', 78, 120], ['motorPequeno', 46, 80]]) {
    objeto(f[k], k, ['diametro', 'espessura']);
    numero(f[k].diametro, `${k}.diametro`, min, max);
    numero(f[k].espessura, `${k}.espessura`, 20, f[k].diametro);
  }
  numero(f.folgaDeGiro, 'folgaDeGiro', 3, 6);
  numero(f.folgaParada, 'folgaParada', 2, 4);
  numero(f.espessuraDaCarcaca, 'espessuraDaCarcaca', 2, 14);
  numero(f.palmaAoEixo, 'palmaAoEixo', f.motorPequeno.diametro / 2 + 4, 50, 'do raio do motor do punho mais 4 até 50');

  const meioBraco = f.larguraTotal / 2 - f.meiaLarguraEntreOmbros;
  if (meioBraco < MEIO_BRACO_MINIMO) recusar(`"larguraTotal" ${f.larguraTotal} deixa ${r1(meioBraco)} de meia largura ao braço; aceito a partir de ${2 * (f.meiaLarguraEntreOmbros + MEIO_BRACO_MINIMO)}`);
  const sola = f.alturaDoTornozelo - f.motorMedio.diametro / 2 - f.folgaDeGiro;
  if (sola < SOLA_MINIMA) recusar(`o disco do tornozelo não cabe: "alturaDoTornozelo" ${f.alturaDoTornozelo} deixa ${r1(sola)} de sola; aceito a partir de ${r1(f.motorMedio.diametro / 2 + f.folgaDeGiro + SOLA_MINIMA)}`);
  const cabeca = H - (f.alturaDoOmbro + f.motorMedio.diametro / 2 + 10 + 60);
  if (cabeca < CABECA_MINIMA) recusar(`"alturaDoOmbro" ${f.alturaDoOmbro} deixa ${r1(cabeca)} para a cabeça; aceito até ${r1(H - f.motorMedio.diametro / 2 - 70 - CABECA_MINIMA)}`);

  objeto(f.cores, 'cores', ['carcaca', 'motor', 'sola']);
  for (const [k, v] of Object.entries(f.cores)) if (!/^#[0-9a-f]{6}$/i.test(v)) recusar(`"cores.${k}" deve ser "#rrggbb"; veio ${JSON.stringify(v)}`);
  objeto(f.limites, 'limites', Object.keys(CURSO_DO_MOTOR));
  for (const [junta, [min, max]] of Object.entries(CURSO_DO_MOTOR)) {
    const l = f.limites[junta];
    if (!Array.isArray(l) || l.length !== 2) recusar(`"limites.${junta}" deve ser [mínimo, máximo]`);
    numero(l[0], `limites.${junta}[0]`, min, 0, 'curso do motor, com o repouso dentro');
    numero(l[1], `limites.${junta}[1]`, 0, max, 'curso do motor, com o repouso dentro');
  }
  return f;
}
