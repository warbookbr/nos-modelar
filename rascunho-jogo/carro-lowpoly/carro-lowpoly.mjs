/* carro-lowpoly — carros low poly por parâmetros: `gerarCarro(params)` devolve uma receita ({ meta, PARAMS, MATERIAIS, TOPO, PASSOS, CONFERENCIA }).
 *
 * A técnica é a do sedã do acervo (procedural/pecas/carro-sedan-classico/receita.js): cada volume é a INTERSEÇÃO de prismas do perfil lateral (z, y), da seção
 * frontal (x, y) e da planta (x, z); os arcos das rodas são recortados no próprio perfil; os vidros são placas pelas faces planas da cabine; as faces de encontro
 * coincidem por construção. Referencial: y para cima, chão em y = 0, frente em +z, centrado em x e em z. Tudo em milímetro nos parâmetros (a conversão para metro
 * é feita num lugar só, `m`). Posições longitudinais dos parâmetros (parabrisaPe, colunaB, tetoFim...) são DISTÂNCIAS A PARTIR DA FRENTE do carro, em mm.
 * Sem Date.now() nem Math.random(): mesmos parâmetros, mesma receita. Veja LEIA.md. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { contornosDaPrancha } from '../contornos-da-prancha.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PALETA = JSON.parse(readFileSync(join(AQUI, '../../tools/fixtures/jogo/paleta-v2.json'), 'utf8'));
export const NOMES_DA_PALETA = PALETA.map((c) => c.nome);

const m = (mm) => mm / 1000;
const arred = (v) => Math.round(v * 1e6) / 1e6;
const rad = (g) => (g * Math.PI) / 180;

/* ------------------------------------------------------------------ parâmetros ------------------------------------------------------------------ */

/** Os valores de cada parâmetro quando o carro não os traz (um hatch pequeno). Os marcados `null` são derivados dos outros. */
export const PADROES = {
  nome: 'carro-lowpoly',
  traseira: 'hatch',
  comprimento: 4000, largura: 1680, altura: 1450, entreEixos: 2400, balancoDianteiro: null, balancoTraseiro: null,
  alturaSoleira: 255, alturaSoleiraTras: null, alturaCintura: 930, alturaCapo: 880, alturaNariz: null, capoRampa: 260, degrauDoCapo: 220, capoContinuo: true,
  parabrisaPe: 1250, parabrisaInclinacao: 55, colunaB: 2700, larguraColunaA: 90, larguraColunaB: 140, colunaC: null, larguraColunaC: 90,
  tetoFim: 3500, vidroTraseiroInclinacao: 30, afunilamentoEstufa: 110, ombro: 40, moldura: 75, molduraDoPe: 10, chanfroDoTeto: 0,
  caimentoDaTampa: null, tampaInicio: null, quedaDoTeto: 0, alturaCacamba: 260,
  estreitamentoFrente: 80, estreitamentoTras: 60,
  rodaDiametro: 600, rodaLargura: 200, rodaLados: 16, rodaChanfro: null, folgaDaRoda: 40, raioDoArco: null, arcoLados: 12,
  estiloDaRoda: 'aco', aroRaio: null, rodaRaios: null, cuboRaio: null, cuboLados: 12, pneuFaceExterna: null,
  paraChoqueAltura: 135, paraChoqueDobra: 150, alturaParaChoqueBaixo: null, paraChoqueSalienciaFrente: 50, paraChoqueSalienciaTras: 50, paraChoqueFrenteGiro: 0,
  farolX0: null, farolX1: null, farolAltura: 110, farolY1: null, farolEsp: 5, farolMoldura: 12, piscaLargura: 60, chanfroDoNariz: 0,
  lanternaX0: null, lanternaX1: null, lanternaAltura: 110, lanternaY1: null, lanternaEsp: 12,
  extras: { retrovisores: true, grade: false, paraLamas: false, tomadaDeAr: false, bagageiro: false, capo: false },
  cores: {},
  pranchaLateral: null,
  pranchaCamadas: null, toleranciaDaPrancha: 2,
};

const CORES_PADRAO = {
  carroceria: 'vermelho', vidros: 'carvao', pneus: 'preto-vivo', aros: 'cinza-cubo', aroBorda: null, porcas: 'carvao', farois: 'branco-quente', farolMoldura: 'carvao', pisca: 'laranja', friso: 'cinza-cubo', capo: null, lanternas: 'vermelho', forro: 'carvao',
  teto: null, paraChoques: null, paraLamas: null, retrovisores: null, tomadaDeAr: null, bagageiro: 'carvao', grade: 'carvao', cacamba: null,
};
const CORES_QUE_HERDAM = { teto: 'carroceria', paraChoques: 'carroceria', paraLamas: 'carroceria', retrovisores: 'carroceria', tomadaDeAr: 'carroceria', cacamba: 'carroceria', aroBorda: 'aros', capo: 'carroceria' };
const EXTRAS = ['retrovisores', 'grade', 'paraLamas', 'tomadaDeAr', 'bagageiro', 'capo'];
export const ESTILOS_DE_RODA = ['aco', 'raios', 'liga', 'cubo', 'nenhum'];
export const TIPOS_DE_TRASEIRA = ['sedan', 'hatch', 'perua', 'picape'];

const CAMADAS_DA_PRANCHA = {
  corpo: ['nariz', 'capo', 'traseira', 'arcoTraseiro', 'soleira', 'arcoDianteiro'], teto: 'paraBrisaETeto', arcoDianteiro: 'arcoDianteiro', arcoTraseiro: 'arcoTraseiro',
  pneuDianteiro: 'pneuDianteiro', pneuTraseiro: 'pneuTraseiro', vidroDaPorta: 'vidroDaPorta', vidroTraseiroLateral: 'vidroTraseiroLateral', soleira: 'soleira',
};

export class ErroDeCarro extends Error {
  constructor(erros) {
    super(`carro inválido:\n  - ${erros.join('\n  - ')}`);
    this.name = 'ErroDeCarro';
    this.erros = erros;
  }
}

const eObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Mescla `aj` sobre `base`: objetos simples se mesclam por chave, o resto (números, textos, listas, ESPEC) substitui. */
export function mesclar(base, aj) {
  const r = { ...base };
  for (const [k, v] of Object.entries(aj ?? {})) {
    r[k] = eObjeto(v) && eObjeto(base?.[k]) && k !== 'pranchaLateral' ? mesclar(base[k], v) : v;
  }
  return r;
}

const distEdicao = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
const maisParecido = (x, lista) => lista.map((n) => [n, distEdicao(x.toLowerCase(), n.toLowerCase())]).sort((p, q) => p[1] - q[1])[0];

/** Resolve o nome de cor (da paleta v2 ou `#rrggbb`) para { chave, cor }. */
function resolverCor(nome) {
  if (typeof nome === 'string' && /^#[0-9a-fA-F]{6}$/.test(nome)) return { chave: `hex-${nome.slice(1).toLowerCase()}`, cor: nome.toUpperCase() };
  const c = PALETA.find((p) => p.nome === nome);
  return c ? { chave: c.nome, cor: c.cor } : null;
}

/* ------------------------------------------------------------------ geometria 2D ------------------------------------------------------------------ */

const area = (l) => l.reduce((s, [a, b], i) => { const [c, d] = l[(i + 1) % l.length]; return s + (a * d - c * b); }, 0) / 2;
const antihorario = (l) => (area(l) < 0 ? [...l].reverse() : l);
const espelhar = (meia) => [...meia, ...[...meia].reverse().map(([x, y]) => [-x, y])];
/** Prolonga a reta de a por b até a altura y (devolve [z, y]). */
const prolongar = ([za, ya], [zb, yb], y) => [za + ((zb - za) * (y - ya)) / (yb - ya), y];
const zNaReta = (a, b, y) => prolongar(a, b, y)[0];
const semRepetidos = (l) => l.filter((p, i) => i === 0 || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 1e-6);

/** Pontos do arco da roda no perfil lateral, de trás para a frente, do plano da base ao plano da base. */
export function arcoDaRoda(zc, R, Rarc, yb, lados) {
  const yc = R;
  const d = Math.asin(Math.max(-1, Math.min(1, (yb - yc) / Rarc)));
  const pts = [];
  for (let k = 0; k <= lados; k += 1) {
    const a = (Math.PI - d) - (k * (Math.PI - 2 * d)) / lados;
    pts.push([arred(zc + Rarc * Math.cos(a)), k === 0 || k === lados ? yb : arred(yc + Rarc * Math.sin(a))]);
  }
  return pts;
}

/** Placa de vidro sobre uma aresta inclinada da cabine: o paralelogramo entre a aresta e a aresta deslocada `esp` para fora. */
function placaSobreAresta(a, b, y0, y1, esp, centro) {
  const p0 = [zNaReta(a, b, y0), y0];
  const p1 = [zNaReta(a, b, y1), y1];
  const dz = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dz, dy);
  let nz = dy / len;
  let ny = -dz / len;
  const meio = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (nz * (meio[0] - centro[0]) + ny * (meio[1] - centro[1]) < 0) { nz = -nz; ny = -ny; }
  return [p0, p1, [p1[0] + esp * nz, p1[1] + esp * ny], [p0[0] + esp * nz, p0[1] + esp * ny]];
}

/** Os vazios do aro de raios: trapézios entre os raios interno e externo, que deixam raios de largura constante. Em [u, v] do perfil de eixo x. */
function vaziosDoAro(R, zc, n, rInt, rExt, largRaio) {
  const passo = (2 * Math.PI) / n;
  const h1 = Math.asin(largRaio / 2 / rInt);
  const h2 = Math.asin(largRaio / 2 / rExt);
  const ponto = (r, a) => [-R + r * Math.cos(a), zc + r * Math.sin(a)];
  const vazios = [];
  for (let k = 0; k < n; k += 1) {
    const a0 = k * passo;
    vazios.push([ponto(rInt, a0 + h1), ponto(rInt, a0 + passo - h1), ponto(rExt, a0 + passo - h2), ponto(rExt, a0 + h2)]);
  }
  return vazios;
}

/** Douglas-Peucker numa polilinha aberta: tira os pontos a menos de `tol` mm da reta que une os vizinhos mantidos; as duas pontas e os `manter` pontos de cada ponta ficam. */
function simplificar(pts, tol, manter = 0) {
  if (pts.length <= 2 + 2 * manter || tol <= 0) return pts;
  const meio = pts.slice(manter, pts.length - manter);
  const dist = (p, a, b) => {
    const dx = b[0] - a[0]; const dy = b[1] - a[1]; const L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  };
  const rec = (a, b) => {
    let imax = -1; let dmax = tol;
    for (let i = a + 1; i < b; i += 1) { const d = dist(meio[i], meio[a], meio[b]); if (d > dmax) { dmax = d; imax = i; } }
    if (imax < 0) return [meio[a]];
    return [...rec(a, imax), ...rec(imax, b)];
  };
  return [...pts.slice(0, manter), ...rec(0, meio.length - 1), meio.at(-1), ...pts.slice(pts.length - manter)];
}

/* ------------------------------------------------------------------ prancha lateral (opcional) ------------------------------------------------------------------ */

/** Lê da prancha lateral o que o perfil precisa: o contorno do corpo, o teto, as janelas, as rodas. Devolve `{ erros, d }`. */
function lerPrancha(espec, nomes, tol = 0) {
  const N = { ...CAMADAS_DA_PRANCHA, ...(nomes ?? {}) };
  const mapa = contornosDaPrancha(espec);
  const erros = [];
  const pega = (nome, papel) => {
    const c = mapa.get(nome);
    if (!c) erros.push(`a prancha não tem a camada '${nome}' (${papel}); camadas dela: ${[...mapa.keys()].join(', ')}. Diga os nomes certos em pranchaCamadas.`);
    return c;
  };
  const corpo = N.corpo.map((n) => pega(n, 'corpo'));
  const teto = pega(N.teto, 'teto e vidros inclinados');
  const pf = pega(N.pneuDianteiro, 'roda da frente');
  const pt = pega(N.pneuTraseiro, 'roda de trás');
  const ad = pega(N.arcoDianteiro, 'arco da frente');
  const at = pega(N.arcoTraseiro, 'arco de trás');
  const sol = pega(N.soleira, 'soleira');
  if (erros.length) return { erros };
  const janelaFrente = mapa.get(N.vidroDaPorta);
  const janelaTras = mapa.get(N.vidroTraseiroLateral);
  /* as camadas do corpo se encadeiam pelas pontas que se tocam (menos de 1 mm), a partir do pé do para-brisa até o pé do vidro de trás; a reta entre esses pés é o teto */
  const pe1 = teto.pts[0];
  const pe2 = teto.pts.at(-1);
  const perto = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1;
  const sobra = corpo.map((c) => ({ nome: c.nome, pts: c.pts.slice() }));
  const cadeia = [];
  let ponta = pe1;
  for (let k = 0; k < corpo.length; k += 1) {
    const i = sobra.findIndex((c) => perto(c.pts[0], ponta) || perto(c.pts.at(-1), ponta));
    if (i < 0) break;
    const [c] = sobra.splice(i, 1);
    if (!perto(c.pts[0], ponta)) c.pts.reverse();
    c.pts = simplificar(c.pts, tol);
    cadeia.push(c);
    ponta = c.pts.at(-1);
  }
  if (sobra.length || !perto(ponta, pe2)) {
    return { erros: [`as camadas do corpo da prancha (${N.corpo.join(', ')}) não se encadeiam do pé do para-brisa (${pe1.map(Math.round)}) ao pé do vidro de trás (${pe2.map(Math.round)}): as pontas precisam se tocar${sobra.length ? `; sobraram ${sobra.map((c) => c.nome).join(', ')}` : ''}`] };
  }
  const bruta = cadeia.flatMap((c) => c.pts);
  /* o contorno do corpo é a cadeia das camadas, da frente para trás pelo topo: a cadeia fecha em reta pelo teto, que é a reta do pé do para-brisa ao pé do vidro de trás */
  const pontasDoTeto = [teto.pts[0], teto.pts.at(-1)];
  const frenteDoTeto = pontasDoTeto[0][0] > pontasDoTeto[1][0] ? pontasDoTeto[0] : pontasDoTeto[1];
  const trasDoTeto = frenteDoTeto === pontasDoTeto[0] ? pontasDoTeto[1] : pontasDoTeto[0];
  const tetoOrd = simplificar(frenteDoTeto === teto.pts[0] ? teto.pts : [...teto.pts].reverse(), tol, 2);
  /* corpo em ordem: sai da ponta mais à frente do topo (primeira camada, que começa embaixo na frente) e fecha */
  const zs = bruta.map((p) => p[0]);
  const ys = [...bruta, ...teto.pts].map((p) => p[1]);
  const centro = (c) => { const z = c.pts.map((p) => p[0]); const y = c.pts.map((p) => p[1]); return [(Math.max(...z) + Math.min(...z)) / 2, (Math.max(...y) + Math.min(...y)) / 2, (Math.max(...y) - Math.min(...y)) / 2]; };
  const cf = centro(pf);
  const ct = centro(pt);
  return {
    erros,
    d: {
      cadeia, tetoOrd, frenteDoTeto, trasDoTeto,
      zF: Math.max(...zs), zT: Math.min(...zs), altura: Math.max(...ys),
      zFrente: cf[0], zTras: ct[0], R: cf[2], soleira: sol.pts[0][1], arcoRaio: ad.pts.reduce((t, q) => t + Math.hypot(q[0] - cf[0], q[1] - cf[1]), 0) / ad.pts.length,
      arcoD: simplificar(ad.pts, tol), arcoT: simplificar(at.pts, tol), janelaFrente: janelaFrente ? simplificar([...janelaFrente.pts, janelaFrente.pts[0]], tol).slice(0, -1) : null, janelaTras: janelaTras ? simplificar([...janelaTras.pts, janelaTras.pts[0]], tol).slice(0, -1) : null,
      nomeJanelaFrente: janelaFrente?.nome, nomeJanelaTras: janelaTras?.nome,
      comprimento: espec.envelope?.comprimento ?? Math.max(...zs) - Math.min(...zs),
    },
  };
}

/* ------------------------------------------------------------------ resolução e validação ------------------------------------------------------------------ */

/** Valida os parâmetros e deriva o contexto `C` (tudo em mm). Devolve `{ erros, C }`; com erros, `C` é nulo. */
export function resolverCarro(entrada = {}) {
  const erros = [];
  const conhecidas = Object.keys(PADROES);
  for (const k of Object.keys(entrada)) {
    if (!conhecidas.includes(k)) {
      const [parecido, dist] = maisParecido(k, conhecidas);
      erros.push(`parâmetro desconhecido '${k}'${dist <= 4 ? `; você quis dizer '${parecido}'?` : `; os parâmetros são: ${conhecidas.join(', ')}`}`);
    }
  }
  const P = mesclar(PADROES, entrada);
  const extras = P.extras;
  for (const k of Object.keys(extras)) if (!EXTRAS.includes(k)) erros.push(`extra desconhecido '${k}'; os extras são: ${EXTRAS.join(', ')}`);
  for (const k of Object.keys(P.cores)) if (!(k in CORES_PADRAO)) erros.push(`cor de parte desconhecida '${k}'; as partes são: ${Object.keys(CORES_PADRAO).join(', ')}`);
  if (!TIPOS_DE_TRASEIRA.includes(P.traseira)) erros.push(`traseira '${P.traseira}' não existe; use ${TIPOS_DE_TRASEIRA.map((t) => `'${t}'`).join(', ')}`);
  if (!ESTILOS_DE_RODA.includes(P.estiloDaRoda)) erros.push(`estiloDaRoda '${P.estiloDaRoda}' não existe; use ${ESTILOS_DE_RODA.map((t) => `'${t}'`).join(', ')}`);
  const faixa = (k, lo, hi) => { if (typeof P[k] !== 'number' || !Number.isFinite(P[k])) erros.push(`${k} precisa ser um número em mm (veio ${JSON.stringify(P[k])})`); else if (P[k] < lo || P[k] > hi) erros.push(`${k} (${P[k]} mm) fora da faixa ${lo} a ${hi} mm`); };
  const comPrancha = P.pranchaLateral !== null;
  faixa('comprimento', 2500, 6500); faixa('largura', 1200, 2300); faixa('altura', 1000, 2400); faixa('entreEixos', 1500, 4200);
  faixa('rodaDiametro', 350, 900); faixa('rodaLargura', 80, 400);
  faixa('rodaLados', 8, 48); faixa('arcoLados', 6, 24); faixa('cuboLados', 6, 32);
  if (erros.length) return { erros, C: null };

  /* a prancha, quando vem, dá o contorno, as rodas e as medidas de perfil */
  let pr = null;
  if (comPrancha) {
    const r = lerPrancha(P.pranchaLateral, P.pranchaCamadas, P.toleranciaDaPrancha);
    if (r.erros.length) return { erros: r.erros, C: null };
    pr = r.d;
    P.comprimento = Math.round(pr.comprimento);
    P.altura = Math.round(pr.altura);
    P.entreEixos = Math.round(pr.zFrente - pr.zTras);
    P.alturaSoleira = Math.round(pr.soleira);
    P.balancoDianteiro = Math.round(P.comprimento / 2 - pr.zFrente);
    P.balancoTraseiro = null;
    P.alturaCintura = Math.round(pr.tetoOrd[0][1] < pr.tetoOrd.at(-1)[1] ? pr.tetoOrd[0][1] : pr.tetoOrd.at(-1)[1]);
  }

  const C0 = P.comprimento;
  const E = P.entreEixos;
  if (E >= C0) erros.push(`entreEixos (${E} mm) maior que o comprimento (${C0} mm)`);
  let baD = P.balancoDianteiro;
  let baT = P.balancoTraseiro;
  if (baD === null && baT === null) { baD = Math.round((C0 - E) * 0.45); baT = C0 - E - baD; } else if (baD === null) baD = C0 - E - baT; else if (baT === null) baT = C0 - E - baD;
  if (E < C0 && Math.abs(baD + E + baT - C0) > 1) erros.push(`balanços (${baD} + ${baT} mm) mais entreEixos (${E} mm) dão ${baD + E + baT} mm, e o comprimento é ${C0} mm; deixe um dos balanços de fora que ele é calculado`);
  if (baD < 0 || baT < 0) erros.push(`balanço negativo (dianteiro ${baD} mm, traseiro ${baT} mm): o entreEixos mais os balanços passam do comprimento`);
  const R = P.rodaDiametro / 2;
  const Rarc = pr ? pr.arcoRaio : P.raioDoArco ?? R + P.folgaDaRoda;
  const folgaReal = Rarc - R;
  if (folgaReal < 30 - 1 || folgaReal > 50 + 1) {
    erros.push(`o arco${pr ? ' da prancha' : ''} (raio ${Math.round(Rarc)} mm) fica ${Math.round(folgaReal)} mm maior que a roda (raio ${R} mm), e a folga tem de ficar entre 30 e 50 mm: ${pr ? `use rodaDiametro entre ${Math.round(2 * (Rarc - 50))} e ${Math.round(2 * (Rarc - 30))} mm` : `ajuste rodaDiametro (para ${Math.round(2 * (Rarc - 40))} mm) ou ${P.raioDoArco === null ? 'folgaDaRoda' : 'raioDoArco'}`}`);
  }
  const soleira = P.alturaSoleira;
  const soleiraTras = P.alturaSoleiraTras ?? soleira;
  /* com a prancha o corpo termina 18 mm antes da ponta (a prancha já traz o lábio do para-choque) e o para-choque sai desse plano */
  const salF = comPrancha ? 18 : P.paraChoqueSalienciaFrente;
  const salT = comPrancha ? 18 : P.paraChoqueSalienciaTras;
  const cintura = P.alturaCintura;
  const capo = comPrancha ? Math.min(P.alturaCapo, cintura) : P.alturaCapo;
  const altura = P.altura;
  if (!(soleira < capo)) erros.push(`alturaSoleira (${soleira} mm) não é menor que a alturaCapo (${capo} mm)`);
  if (capo > cintura) erros.push(`alturaCapo (${capo} mm) acima da alturaCintura (${cintura} mm): o capô fica na altura da cintura ou abaixo`);
  if (!(cintura < altura - 250)) erros.push(`alturaCintura (${cintura} mm) a menos de 250 mm da altura (${altura} mm): não sobra espaço para a estufa`);
  if (R + Rarc > cintura - 40) erros.push(`o arco (topo em y ${Math.round(R + Rarc)} mm) chega à cintura (${cintura} mm): diminua a roda, a folga ou suba a cintura`);
  if (R * 2 < soleira) erros.push(`rodaDiametro (${P.rodaDiametro} mm) menor que a alturaSoleira (${soleira} mm): a roda não aparece no arco`);
  const nariz = P.alturaNariz ?? Math.max(soleira + 200, capo - 70);
  if (!(nariz > soleira + 100 && nariz <= capo)) erros.push(`alturaNariz (${nariz} mm) precisa ficar entre alturaSoleira + 100 (${soleira + 100} mm) e alturaCapo (${capo} mm)`);
  const dArc = (y) => Math.sqrt(Math.max(0, Rarc * Rarc - (y - R) ** 2));
  const zF = C0 / 2 - salF;
  const zT = -C0 / 2 + salT;
  const zFrente = C0 / 2 - baD;
  const zTras = zFrente - E;
  if (E < C0) {
    if (zFrente + dArc(soleira) > zF - 15) erros.push(`balanço dianteiro (${baD} mm) pequeno demais: o arco (raio ${Math.round(Rarc)} mm) e o para-choque (${salF} mm) não cabem na frente da roda`);
    if (zTras - dArc(soleiraTras) < zT + 15) erros.push(`balanço traseiro (${baT} mm) pequeno demais: o arco (raio ${Math.round(Rarc)} mm) e o para-choque (${salT} mm) não cabem atrás da roda`);
    if (zFrente - dArc(soleira) < zTras + dArc(soleiraTras) + 100) erros.push(`os arcos das duas rodas se encontram: o entreEixos (${E} mm) é pequeno para o raio do arco (${Math.round(Rarc)} mm)`);
  }
  const L = P.largura / 2;
  const salienciaPL = extras.paraLamas ? (extras.paraLamas.saliencia ?? 60) : 0;
  if (extras.paraLamas && !(salienciaPL > 0 && salienciaPL < 200)) erros.push(`extras.paraLamas.saliencia (${salienciaPL} mm) fora da faixa 1 a 199 mm`);
  const Lf = L + salienciaPL;
  const wN = L - P.estreitamentoFrente;
  const wT = L - P.estreitamentoTras;
  if (P.estreitamentoFrente < 0 || wN < L * 0.5) erros.push(`estreitamentoFrente (${P.estreitamentoFrente} mm) deixa a frente com menos da metade da largura`);
  if (P.estreitamentoTras < 0 || wT < L * 0.5) erros.push(`estreitamentoTras (${P.estreitamentoTras} mm) deixa a traseira com menos da metade da largura`);
  if (erros.length) return { erros, C: null };

  /* cores */
  const nomesCor = { ...CORES_PADRAO, ...P.cores };
  const cor = {};
  for (const k of Object.keys(CORES_PADRAO)) {
    const nome = nomesCor[k] ?? nomesCor[CORES_QUE_HERDAM[k]];
    const r = resolverCor(nome);
    if (!r) {
      const [parecido, dist] = typeof nome === 'string' ? maisParecido(nome, NOMES_DA_PALETA) : [null, 99];
      erros.push(`cor '${nome}' (${k}) não está na paleta${dist <= 4 ? `; você quis dizer '${parecido}'?` : ''}; use um destes nomes ou #rrggbb: ${NOMES_DA_PALETA.join(', ')}`);
    } else cor[k] = r;
  }

  /* planta, rodas e perfil: parte própria da prancha ou dos parâmetros */
  const C = {
    P, pr, L, Lf, wN, wT, zF, zT, salF, salT, zFrente, zTras, R, Rarc, soleira, soleiraTras, cintura, capo, altura, nariz, baD, baT, cor, comprimento: C0, extras,
    salienciaPL, retrovisor: extras.retrovisores !== false,
  };
  const perfil = comPrancha ? perfilDaPrancha(C, erros) : perfilParametrico(C, erros);
  if (erros.length) return { erros, C: null };
  C.perfil = perfil;

  /* para-choques e luzes */
  const yFarolTopo = P.farolY1 ?? perfil.yNariz - P.chanfroDoNariz - 30;
  if (yFarolTopo > perfil.yNariz - P.chanfroDoNariz - 2) erros.push(`o farol (topo em y ${Math.round(yFarolTopo)} mm) passa da borda chanfrada do capô (y ${Math.round(perfil.yNariz - P.chanfroDoNariz)} mm): baixe farolY1 ou diminua chanfroDoNariz`);
  const yFarolBase = yFarolTopo - P.farolAltura;
  const yLanternaTopo = P.lanternaY1 ?? perfil.yTampaTopo - 50;
  const yLanternaBase = yLanternaTopo - P.lanternaAltura;
  const pcBaixo = P.alturaParaChoqueBaixo ?? soleira;
  if (!(P.paraChoqueDobra >= 80 && P.paraChoqueDobra <= 380)) erros.push(`paraChoqueDobra (${P.paraChoqueDobra} mm) fora da faixa 80 a 380 mm`);
  const pcTopo = pcBaixo + P.paraChoqueAltura;
  if (!(P.paraChoqueAltura >= 60 && P.paraChoqueAltura <= 400)) erros.push(`paraChoqueAltura (${P.paraChoqueAltura} mm) fora da faixa 60 a 400 mm`);
  for (const k of ['paraChoqueSalienciaFrente', 'paraChoqueSalienciaTras']) if (!(P[k] >= 10 && P[k] <= 150)) erros.push(`${k} (${P[k]} mm) fora da faixa 10 a 150 mm`);
  if (yFarolBase < pcTopo - 5) erros.push(`o farol (base em y ${Math.round(yFarolBase)} mm) invade o para-choque (topo em ${pcTopo} mm): baixe paraChoqueAltura ou suba farolY1`);
  if (yLanternaBase < pcTopo - 5) erros.push(`a lanterna (base em y ${Math.round(yLanternaBase)} mm) invade o para-choque (topo em ${pcTopo} mm): baixe paraChoqueAltura ou suba lanternaY1`);
  const fx1 = P.farolX1 ?? wN - 40;
  const fx0 = P.farolX0 ?? Math.max(120, fx1 - 360);
  if (!(fx0 < fx1)) erros.push(`farolX0 (${fx0} mm) não é menor que farolX1 (${fx1} mm)`);
  if (fx1 > wN + 1) erros.push(`farolX1 (${fx1} mm) passa da meia largura da frente (${wN} mm)`);
  const lx1 = P.lanternaX1 ?? wT - 40;
  const lx0 = P.lanternaX0 ?? Math.max(120, lx1 - 340);
  if (!(lx0 < lx1)) erros.push(`lanternaX0 (${lx0} mm) não é menor que lanternaX1 (${lx1} mm)`);
  if (lx1 > wT + 1) erros.push(`lanternaX1 (${lx1} mm) passa da meia largura da traseira (${wT} mm)`);
  const fxF = P.piscaLargura > 0 ? fx1 - P.piscaLargura - 6 : fx1;
  if (fxF - fx0 < 60 + 2 * P.farolMoldura) erros.push(`o farol fica com ${Math.round(fxF - fx0)} mm de largura (de farolX0 ${Math.round(fx0)} a ${Math.round(fxF)} mm, depois do pisca de ${P.piscaLargura} mm): alargue de farolX0 a farolX1 ou diminua piscaLargura e farolMoldura`);
  if (P.farolAltura < 20 + 2 * P.farolMoldura) erros.push(`farolAltura (${P.farolAltura} mm) menor que a moldura (2 x ${P.farolMoldura} mm) mais 20 mm de lente`);
  Object.assign(C, { fxF, pcTopo, pcBaixo, yFarolTopo, yFarolBase, yLanternaTopo, yLanternaBase, fx0, fx1, lx0, lx1 });

  /* extras */
  if (extras.bagageiro) {
    const b = extras.bagageiro;
    if (perfil.queda > 0) erros.push(`bagageiro precisa de teto plano, e quedaDoTeto é ${perfil.queda} mm`);
    const mLat = b.margemLateral ?? 70;
    const mLon = b.margemLongitudinal ?? 100;
    const d0 = b.inicio ?? perfil.tetoInicio + mLon;
    const d1 = b.fim ?? perfil.tetoFimD - mLon;
    if (b.cor) { const r = resolverCor(b.cor); if (!r) erros.push(`cor '${b.cor}' (extras.bagageiro.cor) não está na paleta`); else C.cor.bagageiro = r; }
    C.bagageiro = { d0, d1, z0: C0 / 2 - d1, z1: C0 / 2 - d0, travessas: b.travessas ?? 3, x: b.x ?? perfil.meiaLarguraTeto - mLat - (b.tubo ?? 30) / 2, tubo: b.tubo ?? 30, elevacao: b.elevacao ?? 70, pes: b.pes ?? 3, cor: b.cor };
    if (!(d1 - d0 > 300)) erros.push(`bagageiro com menos de 300 mm de comprimento (de ${Math.round(d0)} a ${Math.round(d1)} mm da frente): o teto plano é curto`);
    if (d0 < perfil.tetoInicio + 20 || d1 > perfil.tetoFimD - 20) erros.push(`bagageiro (de ${Math.round(d0)} a ${Math.round(d1)} mm da frente) fora do teto plano (de ${Math.round(perfil.tetoInicio)} a ${Math.round(perfil.tetoFimD)} mm)`);
    if (!(C.bagageiro.x > 100 && C.bagageiro.x <= perfil.meiaLarguraTeto - 20)) erros.push(`bagageiro.x (${Math.round(C.bagageiro.x)} mm) fora do teto (meia largura do teto ${Math.round(perfil.meiaLarguraTeto)} mm)`);
  }
  if (extras.tomadaDeAr) {
    const t = extras.tomadaDeAr;
    if (perfil.continuo) erros.push('extras.tomadaDeAr pede trecho plano de capô: use capoContinuo: false');
    const d0 = t.inicio ?? salF + P.capoRampa + 120;
    const d1 = t.fim ?? Math.max(d0 + 300, perfil.paraBrisaPe - 160);
    C.tomada = { d0, d1, altura: t.altura ?? 80, rampa: t.rampa ?? 90, mF: t.meiaLarguraFrente ?? 200, mT: t.meiaLarguraTras ?? 230 };
    if (!(d1 - d0 > 2 * C.tomada.rampa + 100)) erros.push(`tomadaDeAr curta demais (de ${Math.round(d0)} a ${Math.round(d1)} mm da frente) para rampas de ${C.tomada.rampa} mm`);
    if (d0 < salF + P.capoRampa || d1 > perfil.paraBrisaPe - 40) erros.push(`tomadaDeAr (de ${Math.round(d0)} a ${Math.round(d1)} mm da frente) fora do trecho plano do capô (de ${salF + P.capoRampa} a ${Math.round(perfil.paraBrisaPe - 40)} mm)`);
  }
  if (extras.paraLamas) {
    const quais = extras.paraLamas.quais ?? 'todos';
    const todos = ['frenteDir', 'frenteEsq', 'trasDir', 'trasEsq'];
    C.paraLamasQuais = quais === 'todos' ? todos : quais;
    for (const q of C.paraLamasQuais) if (!todos.includes(q)) erros.push(`extras.paraLamas.quais: '${q}' não existe; use ${todos.map((t) => `'${t}'`).join(', ')} ou 'todos'`);
    if (extras.paraLamas.cor) { const r = resolverCor(extras.paraLamas.cor); if (!r) erros.push(`cor '${extras.paraLamas.cor}' (extras.paraLamas.cor) não está na paleta`); else C.cor.paraLamas = r; }
  }
  if (extras.capo) {
    const c = extras.capo === true ? {} : extras.capo;
    const estilo = c.estilo ?? 'nervuras';
    if (!['vinco', 'nervuras'].includes(estilo)) erros.push(`extras.capo.estilo '${estilo}' não existe; use 'vinco' ou 'nervuras'`);
    if (!perfil.yCapoEm) erros.push('extras.capo precisa do perfil por parâmetros (não vale com pranchaLateral)');
    else {
      C.capoExtra = { estilo, altura: c.altura ?? 12, largura: c.largura ?? (estilo === 'vinco' ? 70 : 40), afastamento: c.afastamento ?? 150 };
      const trecho = zF - P.chanfroDoNariz - 100 - perfil.zFimCapo;
      if (trecho < 300) erros.push(`extras.capo: o capô tem só ${Math.round(trecho)} mm para o relevo, e ele pede 300 mm`);
    }
  }
  if (extras.grade) {
    const g = extras.grade === true ? {} : extras.grade;
    const gy1 = g.y1 ?? perfil.yNariz - P.chanfroDoNariz - 20;
    C.grade = { meia: g.meiaLargura ?? Math.max(100, fx0 - 30), y0: g.y0 ?? gy1 - 140, y1: gy1, esp: g.esp ?? 20, friso: g.friso ?? false };
    if (C.grade.meia > fx0 - 20 && fx0 > 0) erros.push(`grade (meia largura ${C.grade.meia} mm) encosta nos faróis (começam em x ${Math.round(fx0)} mm): estreite a grade ou mova farolX0`);
  }
  if (erros.length) return { erros, C: null };
  return { erros, C };
}

/* ------------------------------------------------------------------ perfil a partir dos parâmetros ------------------------------------------------------------------ */

function perfilParametrico(C, erros) {
  const { P, L, zF, zT, zFrente, zTras, R, Rarc, soleira, soleiraTras, cintura, capo, altura, nariz, comprimento: C0 } = C;
  const tipo = P.traseira;
  const zd = (d) => C0 / 2 - d; // distância da frente -> z
  const tanA = Math.tan(rad(P.parabrisaInclinacao));
  const tanC = Math.tan(rad(P.vidroTraseiroInclinacao));
  if (P.parabrisaInclinacao < 0 || P.parabrisaInclinacao > 80) erros.push(`parabrisaInclinacao (${P.parabrisaInclinacao} graus) fora da faixa 0 a 80 graus da vertical`);
  if (P.vidroTraseiroInclinacao < 0 || P.vidroTraseiroInclinacao > 80) erros.push(`vidroTraseiroInclinacao (${P.vidroTraseiroInclinacao} graus) fora da faixa 0 a 80 graus da vertical`);
  if (erros.length) return null;
  const hEst = altura - cintura;
  const queda = P.quedaDoTeto;
  const yRR = altura - queda;
  if (!(queda >= 0 && queda <= 300)) erros.push(`quedaDoTeto (${queda} mm) fora da faixa 0 a 300 mm`);
  if (!(yRR > cintura + 200)) erros.push(`quedaDoTeto (${queda} mm) deixa o fim do teto a menos de 200 mm da cintura`);
  if (erros.length) return null;
  const hR = yRR - cintura;
  const zA0 = zd(P.parabrisaPe);
  const zRF = zA0 - tanA * hEst;
  const zRR = zd(P.tetoFim);
  const capoFimZ = zF - P.capoRampa;
  const degrau = capo < cintura ? P.degrauDoCapo : 0;
  const continuo = P.capoContinuo && capo < cintura;
  if (continuo) {
    if (!(zA0 < zF - 500)) {
      erros.push(`com capoContinuo o capô vai do pé do para-brisa (${P.parabrisaPe} mm da frente) à ponta numa rampa só e precisa de pelo menos 500 mm: recue parabrisaPe ou use capoContinuo: false`);
      return null;
    }
  } else if (!(zA0 + degrau < capoFimZ - 60)) {
    erros.push(`para-brisa começa antes do fim do capô: parabrisaPe (${P.parabrisaPe} mm da frente) pede capô de pelo menos ${Math.round(C.salF + P.capoRampa + degrau + 60)} mm (capoRampa ${P.capoRampa} mm${degrau ? `, degrauDoCapo ${degrau} mm` : ''})`);
    return null;
  }
  if (!(P.colunaB > P.parabrisaPe)) erros.push(`coluna B (${P.colunaB} mm da frente) à frente da A (pé do para-brisa em ${P.parabrisaPe} mm)`);
  const tetoIniD = P.parabrisaPe + tanA * hEst;
  if (P.colunaB > P.parabrisaPe && !(P.colunaB - P.larguraColunaB / 2 > tetoIniD - 100)) erros.push(`coluna B (${P.colunaB} mm da frente) à frente da A (topo do para-brisa em ${Math.round(tetoIniD)} mm): a porta da frente fica sem janela`);
  if (!(P.tetoFim > tetoIniD + 500)) erros.push(`teto com menos de 500 mm: tetoFim (${P.tetoFim} mm da frente) fica a menos de 500 mm do topo do para-brisa (${Math.round(tetoIniD)} mm); recue o vidro traseiro ou o para-brisa`);
  if (!(P.colunaB < P.tetoFim)) erros.push(`coluna B (${P.colunaB} mm da frente) atrás do fim do teto (${P.tetoFim} mm)`);
  if (erros.length) return null;

  /* o pé do vidro traseiro */
  const dTail = C0 - C.salT;
  let zFoot;
  let yFoot;
  const dFootCintura = P.tetoFim + tanC * hR;
  if (tipo === 'sedan' || tipo === 'picape') {
    if (dFootCintura > dTail - 120) erros.push(`vidro traseiro passa da traseira: com tetoFim ${P.tetoFim} mm e inclinação ${P.vidroTraseiroInclinacao} graus o pé do vidro cai em ${Math.round(dFootCintura)} mm da frente e a traseira está em ${Math.round(dTail)} mm; avance tetoFim, deite menos o vidro, ou use traseira 'hatch'`);
    zFoot = zd(dFootCintura);
    yFoot = cintura;
  } else if (dFootCintura <= dTail) {
    zFoot = zd(dFootCintura);
    yFoot = cintura;
  } else {
    zFoot = zT;
    yFoot = yRR - (dTail - P.tetoFim) / Math.max(tanC, 1e-6);
    if (yFoot > yRR - 150) erros.push(`vidro traseiro quase inexistente: tetoFim (${P.tetoFim} mm da frente) fica a ${Math.round(dTail - P.tetoFim)} mm da traseira com ${P.vidroTraseiroInclinacao} graus de inclinação (o pé do vidro subiria a y ${Math.round(yFoot)} mm); recue o tetoFim ou deite mais o vidro`);
  }
  if (erros.length) return null;

  /* teto com chanfro */
  const hz = P.chanfroDoTeto;
  const hy = 0.55 * hz;
  const pA = [zA0, cintura];
  const cabinePts = [];
  cabinePts.push(prolongar([zRF, altura], pA, cintura - 50));
  const yTeto = (z) => altura - (queda * (zRF - z)) / (zRF - zRR);
  if (hz > 0) {
    cabinePts.push([zNaReta(pA, [zRF, altura], altura - hy), altura - hy], [zRF - hz, yTeto(zRF - hz)], [zRR + hz, yTeto(zRR + hz)], [zRR - tanC * hy, yRR - hy]);
  } else cabinePts.push([zRF, altura], [zRR, yRR]);
  const aRear = hz > 0 ? [zRR - tanC * hy, yRR - hy] : [zRR, yRR];
  cabinePts.push([zFoot, yFoot]);
  cabinePts.push(yFoot > cintura ? [zFoot, cintura - 50] : prolongar([zFoot, yFoot], aRear, cintura - 50));
  const aFront = hz > 0 ? [zNaReta(pA, [zRF, altura], altura - hy), altura - hy] : [zRF, altura];

  /* topo do corpo */
  const tampaIni = P.tampaInicio !== null ? zd(P.tampaInicio) : zFoot;
  const caimento = P.caimentoDaTampa ?? (tipo === 'sedan' ? 28 : 0);
  const yTampaTopo = (tipo === 'picape' ? cintura - P.alturaCacamba : cintura) - caimento;
  if (tipo === 'picape' && yTampaTopo < Math.max(R + Rarc, soleiraTras) + 20) {
    erros.push(`alturaCacamba (${P.alturaCacamba} mm) deixa o piso da caçamba em y ${Math.round(yTampaTopo)} mm, abaixo do topo do arco traseiro (y ${Math.round(R + Rarc)} mm); use no máximo ${Math.round(cintura - R - Rarc - 20)} mm`);
    return null;
  }
  const chN = P.chanfroDoNariz;
  if (!(chN >= 0 && chN <= 20 && (continuo || chN < P.capoRampa / 2) && nariz - chN > soleira + 120)) { erros.push(`chanfroDoNariz (${chN} mm) fora do possível: de 0 a 20 mm (só a quina da borda dianteira, sem patamar) e deixando a frente a mais de 120 mm da soleira`); return null; }
  const yCapoEm = continuo
    ? (z) => nariz + ((cintura - nariz) * (zF - z)) / (zF - zA0)
    : (z) => (z >= capoFimZ ? capo : nariz + ((capo - nariz) * (zF - z)) / P.capoRampa);
  const topo = chN > 0 ? [[zF, nariz - chN], [zF - chN, yCapoEm(zF - chN)]] : [[zF, nariz]];
  if (!continuo) {
    topo.push([capoFimZ, capo]);
    if (degrau) topo.push([zA0 + degrau, capo]);
  }
  topo.push([zA0, cintura]);
  if (tipo === 'picape') {
    topo.push([zFoot, cintura], [zFoot, yTampaTopo]);
  } else if (tampaIni > zT + 1) topo.push([Math.min(tampaIni, zA0 - 50), cintura]);
  topo.push([zT, yTampaTopo]);
  const baixoTras = [[zT, soleiraTras]];
  const lado = [...topo, ...baixoTras, ...arcoDaRoda(zTras, R, Rarc, soleiraTras, P.arcoLados), ...arcoDaRoda(zFrente, R, Rarc, soleira, P.arcoLados), [zF, soleira]];

  /* janelas */
  const mo = P.moldura;
  const yWb = cintura + mo;
  const yWt = altura - mo;
  const zA = (y) => zNaReta(pA, [zRF, altura], y);
  const zBc = zd(P.colunaB);
  const zBfrente = zBc + P.larguraColunaB / 2;
  const zBtras = zBc - P.larguraColunaB / 2;
  const janelaFrente = [[zA(yWb) - 2 * P.larguraColunaA, yWb], [zA(yWt) - P.larguraColunaA, yWt], [zBfrente, yTeto(zBfrente) - mo], [zBfrente, yWb]];
  const zLinhaVidro = (y) => zRR - tanC * (yRR - y);
  let dC = P.colunaC ?? Math.min(C0 / 2 - zLinhaVidro(yWb) - P.larguraColunaC, dTail - 140);
  const zEb = zd(dC);
  const zE = (y) => zEb + tanC * (y - yWb);
  const yWtR = yRR - mo;
  let janelaTras = [[zBtras, yWb], [zBtras, yTeto(zBtras) - mo], [zE(yWtR), yWtR], [zE(yWb), yWb]];
  if (P.colunaC !== null && !(P.colunaC > P.colunaB)) erros.push(`coluna C (${P.colunaC} mm da frente) à frente da B (${P.colunaB} mm)`);
  const largTras = Math.min(zBtras - zE(yWb), zBtras - zE(yWtR));
  let temJanelaTras = true;
  if (largTras < 150) {
    if (tipo === 'picape') temJanelaTras = false;
    else if (P.colunaC !== null || largTras < 0) erros.push(`janela de trás com ${Math.round(largTras)} mm de largura: coluna C (${Math.round(dC)} mm da frente) colada na coluna B (${P.colunaB} mm); afaste a coluna C, avance tetoFim ou estreite larguraColunaB`);
    else temJanelaTras = false;
  }
  const largFrente = Math.min(janelaFrente[0][0] - janelaFrente[3][0], janelaFrente[1][0] - janelaFrente[2][0]);
  if (largFrente < 200) erros.push(`janela da porta da frente com ${Math.round(largFrente)} mm de largura: a coluna B está perto demais da A`);
  if (erros.length) return null;
  void dC;

  const centro = [(zRF + zRR) / 2, (cintura + altura) / 2];
  const afun = P.afunilamentoEstufa;
  const wB = L - P.ombro;
  if (!(afun >= 0 && wB - afun > 350)) erros.push(`afunilamentoEstufa (${afun} mm por lado) deixa o teto com menos de 700 mm de largura (a base da estufa tem ${2 * wB} mm)`);
  if (!(P.ombro >= 10 && P.ombro <= 150)) erros.push(`ombro (${P.ombro} mm) fora da faixa 10 a 150 mm`);
  if (erros.length) return null;

  return {
    zA0, zRF, zRR, zFoot, yFoot, aFront, aRear, cabine: cabinePts, lado, yNariz: nariz, yTampaTopo, tetoInicio: tetoIniD, tetoFimD: P.tetoFim, paraBrisaPe: P.parabrisaPe, queda, yCapoEm, capoFimZ, continuo, zFimCapo: continuo ? zA0 + 120 : zA0 + degrau,
    pA, centro, janelaFrente, janelaTras: temJanelaTras ? janelaTras : null, nomeJanelaFrente: null, nomeJanelaTras: null, wB, wTeto: wB - afun, meiaLarguraTeto: wB - afun,
    arcoD: null, arcoT: null, ladoLimites: null, zBfrente, zBtras,
    yJanelaBase: yWb, yJanelaTopo: yWt, yParabrisa: [cintura + P.molduraDoPe, altura - mo - 20], yTraseiro: [Math.max(yFoot, cintura) + mo, yRR - mo - 20], tipo, cabineBaseY: cintura,
  };
}

/* ------------------------------------------------------------------ perfil lido da prancha ------------------------------------------------------------------ */

function perfilDaPrancha(C, erros) {
  const { P, pr, L, zF, zT, zFrente, zTras, R, soleira, altura, comprimento: C0 } = C;
  const tetoOrd = pr.tetoOrd; // do pé do para-brisa ao pé do vidro de trás
  const aF = tetoOrd[0];
  const bF = tetoOrd[1];
  const aR = tetoOrd.at(-1);
  const bR = tetoOrd.at(-2);
  const cintura = Math.round(Math.min(aF[1], aR[1]));
  C.cintura = cintura;
  /* o contorno do corpo: a cadeia das camadas em ordem de encaixe; o teto entra como reta entre os pés dos vidros */
  const cad = pr.cadeia.map((c) => c.pts);
  const lado = semRepetidos(cad.flat());
  if (Math.hypot(lado[0][0] - lado.at(-1)[0], lado[0][1] - lado.at(-1)[1]) < 1e-6) lado.pop();
  const cabine = [prolongar(bF, aF, cintura - 50), ...tetoOrd.slice(1, -1), prolongar(bR, aR, cintura - 50)];
  const ptsLado = lado[0][0] < lado.at(-1)[0] ? lado : lado;
  const nariz = Math.max(...lado.filter((p) => p[0] > zF - 120).map((p) => p[1]));
  const tampaTopo = aR[1];
  const mo = P.moldura;
  const wB = L - P.ombro;
  const afun = P.afunilamentoEstufa;
  const yWb = cintura + mo;
  const yWt = altura - mo;
  return {
    zA0: aF[0], zRF: bF[0], zRR: bR[0], zFoot: aR[0], yFoot: aR[1], aFront: bF, aRear: bR, cabine, lado: ptsLado, yNariz: nariz, yTampaTopo: tampaTopo,
    tetoInicio: C0 / 2 - bF[0], tetoFimD: C0 / 2 - bR[0], paraBrisaPe: C0 / 2 - aF[0],
    pA: aF, centro: [(bF[0] + bR[0]) / 2, (cintura + altura) / 2], janelaFrente: pr.janelaFrente, janelaTras: pr.janelaTras, nomeJanelaFrente: pr.nomeJanelaFrente, nomeJanelaTras: pr.nomeJanelaTras,
    wB, wTeto: wB - afun, meiaLarguraTeto: wB - afun, arcoD: pr.arcoD, arcoT: pr.arcoT, ladoLimites: [zT, zF],
    yJanelaBase: yWb, yJanelaTopo: yWt, yParabrisa: [cintura + P.molduraDoPe, altura - mo - 20], yTraseiro: [aR[1] + mo, altura - mo - 20], tipo: P.traseira, cabineBaseY: cintura,
    zFrente, zTras, R,
    soleira,
  };
}

/* ------------------------------------------------------------------ formas ------------------------------------------------------------------ */

function planta(C, Lw, mid, comTraseira = true) {
  const { zF, zT, wN, wT } = C;
  const nz = 380;
  const f = [[zF + 80, wN], [zF, wN], [zF - 110, wN + 0.6 * (mid - wN)], [zF - nz, mid]];
  const t = [[zT + nz, mid], [zT + 110, wT + 0.6 * (mid - wT)], [zT, wT], [zT - 80, wT]];
  void Lw; void comTraseira;
  return espelhar([...f, ...t].map(([z, x]) => [x, z]));
}

/** Meia largura (mm) da planta da carroceria em z (mm): a mesma curva de `planta`, limitada à meia largura do corpo; fora das pontas vale a largura da ponta. */
export function meiaLarguraDaPlanta(C, z) {
  const { zF, zT, wN, wT, L } = C;
  const mid = L + 60;
  const nz = 380;
  const pts = [[zT, wT], [zT + 110, wT + 0.6 * (mid - wT)], [zT + nz, mid], [zF - nz, mid], [zF - 110, wN + 0.6 * (mid - wN)], [zF, wN]];
  if (z <= pts[0][0]) return wT;
  if (z >= pts[pts.length - 1][0]) return wN;
  for (let i = 1; i < pts.length; i += 1) {
    if (z <= pts[i][0]) { const [z0, x0] = pts[i - 1]; const [z1, x1] = pts[i]; return Math.min(L, x0 + ((x1 - x0) * (z - z0)) / (z1 - z0)); }
  }
  return wN;
}

/** As formas em milímetro: cada uma com `nome`, `material` (chave da cor), `tipo` e as medidas. */
function derivarFormas(C) {
  const { P, perfil: V, L, Lf, zF, zT, zFrente, zTras, R, Rarc, soleira, soleiraTras, cintura, capo, altura, cor } = C;
  const H = Math.max(Lf, L) + 260;
  const Cx = C.comprimento / 2 + 150;
  const Y1 = altura + 150;
  const Hc = H + 50;
  const Cc = Cx + 50;
  const Yc = Y1 + 50;
  const prismaX = (perfil) => ({ k: 'x', perfil, x0: -H, x1: H });
  const prismaZ = (perfil) => ({ k: 'z', perfil, z0: -Cx, z1: Cx });
  const prismaY = (perfil, y0 = 0, y1 = Y1) => ({ k: 'y', perfil, y0, y1 });
  const caixa = (x0, x1, y0, y1, z0, z1) => ({ k: 'caixa', x0, x1, y0, y1, z0, z1 });
  const formas = [];
  const mat = (k) => cor[k].chave;
  const zLim = V.ladoLimites ?? [-Cc, Cc];

  /* carroceria */
  formas.push({
    nome: 'carroceria', tipo: 'vistas', material: mat('carroceria'),
    solidos: [prismaX(V.lado), prismaY(planta(C, L, L + 60)), caixa(-L, L, -50, Yc, zLim[0], zLim[1])],
  });

  /* para-lamas salientes */
  if (C.paraLamasQuais) {
    const secao = espelhar([[Lf, soleira - 120], [Lf, capo - 210], [L + (Lf - L) * 0.27, capo - 100]]);
    const secaoTras = espelhar([[Lf, soleira - 120], [Lf, cintura - 210], [L + (Lf - L) * 0.27, cintura - 100]]);
    const margem = 150;
    const faixas = [['Frente', Math.max(zFrente - Rarc - margem, zTras + 100), Math.min(zF, zFrente + Rarc + margem), secao], ['Tras', Math.max(zT - 80, zTras - Rarc - margem), Math.min(zFrente - 100, zTras + Rarc + margem), secaoTras]];
    for (const [ponta, z0, z1, sec] of faixas) {
      for (const s of [-1, 1]) {
        const lado2 = s > 0 ? 'Dir' : 'Esq';
        if (!C.paraLamasQuais.includes(`${ponta.toLowerCase()}${lado2}`)) continue;
        const [x0, x1] = s > 0 ? [L, Lf + 50] : [-(Lf + 50), -L];
        formas.push({
          nome: `paraLama${ponta}${lado2}`, tipo: 'vistas', material: mat('paraLamas'),
          solidos: [prismaX(V.lado), prismaZ(sec), prismaY(planta(C, Lf, Lf + 60)), caixa(x0, x1, -50, Yc, z0, z1)],
        });
      }
    }
  }

  /* tomada de ar do capô */
  if (C.tomada) {
    const t = C.tomada;
    const z0 = C.comprimento / 2 - t.d1; // atrás
    const z1 = C.comprimento / 2 - t.d0; // frente
    const h = t.altura;
    const r = t.rampa;
    const yb = capo;
    const lado2 = [[z0 - (50 * r) / h, yb - 50], [z0 + r, yb + h], [z1 - r, yb + h], [z1 + (50 * r) / h, yb - 50]];
    const wf = t.mF;
    const wt = t.mT;
    formas.push({
      nome: 'tomadaDeAr', tipo: 'vistas', material: mat('tomadaDeAr'),
      solidos: [prismaX(lado2), prismaY(espelhar([[wf, z1 + 60], [wt, z0 - 60]])), caixa(-Hc, Hc, yb, Yc, -Cc, Cc)],
    });
  }

  /* cabine */
  const wB = V.wB;
  const larguraCabine = (y) => wB + ((V.wTeto - wB) * (y - V.cabineBaseY)) / (altura - V.cabineBaseY);
  const secaoCabine = (margem = 0) => {
    const y0 = V.cabineBaseY - 100;
    const y1 = altura + 100;
    const xb = larguraCabine(V.cabineBaseY) - margem;
    return espelhar([[xb, y0], [xb, V.cabineBaseY], [larguraCabine(y1) - margem, y1]]);
  };
  formas.push({
    nome: 'cabine', tipo: 'vistas', material: mat('teto'),
    solidos: [prismaX(V.cabine), prismaZ(secaoCabine()), caixa(-Hc, Hc, V.cabineBaseY, Yc, -Cc, Cc)],
  });

  /* vidros */
  const secaoInterna = secaoCabine(P.moldura);
  const esp = 12;
  const ct = V.centro;
  formas.push({
    nome: 'parabrisa', tipo: 'vistas', material: mat('vidros'),
    solidos: [prismaX(placaSobreAresta(V.pA, V.aFront, V.yParabrisa[0], V.yParabrisa[1], esp, ct)), prismaZ(secaoInterna)],
  });
  formas.push({
    nome: 'vidroTraseiro', tipo: 'vistas', material: mat('vidros'),
    solidos: [prismaX(placaSobreAresta([V.zFoot, V.yFoot], V.aRear, V.yTraseiro[0], V.yTraseiro[1], esp, ct)), prismaZ(secaoInterna)],
  });
  const laje = (s) => {
    const y0 = V.cabineBaseY;
    const y1 = altura + 100;
    const meia = [[larguraCabine(y0), y0], [larguraCabine(y1), y1], [larguraCabine(y1) + esp, y1], [larguraCabine(y0) + esp, y0]];
    return meia.map(([x, y]) => [s * x, y]);
  };
  for (const s of [1, -1]) {
    const lado2 = s > 0 ? 'Dir' : 'Esq';
    const lista = [['vidroLateralFrente', V.janelaFrente, V.nomeJanelaFrente], ['vidroLateralTras', V.janelaTras, V.nomeJanelaTras]];
    for (const [nome, janela, nomeCamada] of lista) {
      if (!janela) continue;
      const nomeFinal = s > 0 && nomeCamada ? nomeCamada : `${nome}${lado2}`;
      formas.push({ nome: nomeFinal, tipo: 'vistas', material: mat('vidros'), solidos: [prismaX(janela), prismaZ(laje(s))] });
    }
  }

  /* picape: paredes e tampa da caçamba */
  if (V.tipo === 'picape' && !P.pranchaLateral) {
    const e = 70;
    const yBase = V.yTampaTopo;
    const zIni = V.zFoot;
    for (const s of [1, -1]) {
      formas.push({ nome: `paredeCacamba${s > 0 ? 'Dir' : 'Esq'}`, tipo: 'cubo', material: mat('cacamba'), larg: e, alt: cintura - yBase, prof: zIni - zT, xc: s * (L - e / 2), y0: yBase, zc: (zIni + zT) / 2 });
    }
    formas.push({ nome: 'tampaCacamba', tipo: 'cubo', material: mat('cacamba'), larg: 2 * (L - e), alt: cintura - yBase, prof: e, xc: 0, y0: yBase, zc: zT + e / 2 });
  }

  /* para-choques: faixa rente à lataria que segue a planta da ponta (a mesma da carroceria) e sai `saliencia` mm do plano da face */
  const faixaDoParaChoque = (frente) => {
    const sinal = frente ? 1 : -1;
    const z0 = frente ? zF : zT;
    const w0 = frente ? C.wN : C.wT;
    const sal = frente ? P.paraChoqueSalienciaFrente : P.paraChoqueSalienciaTras;
    const meio = L + 60;
    const nz = 380;
    /* meia largura da planta da carroceria a d mm da ponta (a mesma curva de `planta`); o para-choque nunca fica mais largo que ela na mesma posição, só avança `sal` mm além do plano da ponta com a largura da ponta */
    const larguraEm = (d) => Math.min(L, d <= 110 ? w0 + ((0.6 * (meio - w0)) * d) / 110 : w0 + 0.6 * (meio - w0) + ((0.4 * (meio - w0)) * (d - 110)) / (nz - 110));
    const borda = frente ? zFrente + Math.sqrt(Math.max(0, Rarc * Rarc - (soleira - R) ** 2)) : zTras - Math.sqrt(Math.max(0, Rarc * Rarc - (soleiraTras - R) ** 2));
    const dFim = Math.max(80, Math.min(nz, P.paraChoqueDobra, (frente ? z0 - borda : borda - z0) - 30));
    const dQuina = (110 * (L - w0)) / (0.6 * (meio - w0));
    const ds = [0, ...(dQuina > 0 && dQuina < Math.min(110, dFim) ? [dQuina] : []), ...(dFim > 110 ? [110] : []), dFim];
    const meia = [[w0, z0 + sinal * sal], ...ds.map((d) => [larguraEm(d), z0 - sinal * d])];
    meia.push([larguraEm(dFim) - 20, z0 - sinal * dFim], [w0 - 20, z0 - sinal * 20]);
    return espelhar(meia);
  };
  /* fundo da carroceria em z: o menor y em que o perfil lateral cruza esse z (fora do perfil vale o da ponta) */
  const fundoDoCorpo = (z) => {
    const zc = Math.min(zF, Math.max(zT, z));
    let menor = Infinity;
    for (let i = 0; i < V.lado.length; i += 1) {
      const [za, ya] = V.lado[i];
      const [zb, yb] = V.lado[(i + 1) % V.lado.length];
      if (za === zb || (zc < Math.min(za, zb)) || (zc > Math.max(za, zb))) continue;
      menor = Math.min(menor, ya + ((yb - ya) * (zc - za)) / (zb - za));
    }
    return menor;
  };
  /* a faixa é a planta (prisma em y) cortada por um perfil lateral que segue o fundo da carroceria: a base nunca fica abaixo do fundo do corpo naquele z e não sobra fresta, e a altura é a mesma em todo z */
  const pcAlt = P.paraChoqueAltura;
  const perfilLateralDaFaixa = (frente, base0) => {
    const sinal = frente ? 1 : -1;
    const z0 = frente ? zF : zT;
    const sal = frente ? P.paraChoqueSalienciaFrente : P.paraChoqueSalienciaTras;
    const dfim = Math.max(80, Math.min(380, P.paraChoqueDobra, (frente ? zF - (zFrente + Math.sqrt(Math.max(0, Rarc * Rarc - (soleira - R) ** 2))) : (zTras - Math.sqrt(Math.max(0, Rarc * Rarc - (soleiraTras - R) ** 2))) - zT) - 30));
    const zIni = z0 - sinal * (dfim + 10);
    const zFim = z0 + sinal * (sal + 10);
    const [za, zb] = zIni < zFim ? [zIni, zFim] : [zFim, zIni];
    const zs = [...new Set([za, zb, z0, ...V.lado.map(([z]) => z).filter((z) => z > za && z < zb)])].sort((x, y) => x - y);
    const todos = zs.map((z) => [z, Math.max(base0, fundoDoCorpo(z))]);
    /* tira os pontos que ficam a menos de 1,5 mm da curva, para não pesar o arquivo */
    const baixo = simplificar(todos, 1.5);
    return [...baixo, ...[...baixo].reverse().map(([z, y]) => [z, y + pcAlt])];
  };
  const faixaDeParaChoque = (nome, frente, base0, giro) => ({
    nome, tipo: 'vistas', material: mat('paraChoques'), giro,
    solidos: [prismaY(faixaDoParaChoque(frente), 0, Y1), prismaX(perfilLateralDaFaixa(frente, base0))],
  });
  formas.push(faixaDeParaChoque('paraChoqueFrente', true, C.pcBaixo, P.paraChoqueFrenteGiro ? { graus: P.paraChoqueFrenteGiro, pivoY: C.pcBaixo + pcAlt / 2 } : null));
  formas.push(faixaDeParaChoque('paraChoqueTras', false, C.pcBaixo + (soleiraTras - soleira), null));

  /* faróis, grade e lanternas */
  /* faróis embutidos: moldura rente à face, lente que sai 2 mm da moldura e pisca no lado de fora */
  {
    const m2 = P.farolMoldura;
    const larg = C.fxF - C.fx0;
    for (const s of [-1, 1]) {
      const l2 = s > 0 ? 'Dir' : 'Esq';
      formas.push({ nome: `farol${l2}`, tipo: 'cubo', material: mat('farolMoldura'), larg, alt: P.farolAltura, prof: P.farolEsp, xc: (s * (C.fx0 + C.fxF)) / 2, y0: C.yFarolBase, zc: zF + P.farolEsp / 2 });
      formas.push({ nome: `lente${l2}`, tipo: 'cubo', material: mat('farois'), larg: larg - 2 * m2, alt: P.farolAltura - 2 * m2, prof: P.farolEsp + 2, xc: (s * (C.fx0 + C.fxF)) / 2, y0: C.yFarolBase + m2, zc: zF + (P.farolEsp + 2) / 2 });
      if (P.piscaLargura > 0) {
        const hp = Math.max(30, P.farolAltura * 0.6);
        formas.push({ nome: `pisca${l2}`, tipo: 'cubo', material: mat('pisca'), larg: P.piscaLargura, alt: hp, prof: P.farolEsp, xc: (s * (C.fx1 + C.fx1 - P.piscaLargura)) / 2, y0: C.yFarolBase + (P.farolAltura - hp) / 2, zc: zF + P.farolEsp / 2 });
      }
    }
  }
  if (C.grade) {
    const g = C.grade;
    formas.push({ nome: 'grade', tipo: 'cubo', material: mat('grade'), larg: 2 * g.meia, alt: g.y1 - g.y0, prof: g.esp, xc: 0, y0: g.y0, zc: zF + g.esp / 2 });
    if (g.friso) formas.push({ nome: 'friso', tipo: 'cubo', material: mat('friso'), larg: 2 * g.meia, alt: 14, prof: g.esp + 4, xc: 0, y0: (g.y0 + g.y1) / 2 - 7, zc: zF + (g.esp + 4) / 2 });
  }
  /* capô: vinco central ou duas nervuras, em relevo leve sobre a rampa e o trecho plano */
  if (C.capoExtra) {
    const c = C.capoExtra;
    const zIni = zF - P.chanfroDoNariz - 100;
    const zFim = V.zFimCapo;
    const xs = c.estilo === 'vinco' ? [0] : [-c.afastamento, c.afastamento];
    const topoPts = [[zIni, V.yCapoEm(zIni) + c.altura]];
    if (!V.continuo && V.capoFimZ < zIni && V.capoFimZ > zFim) topoPts.push([V.capoFimZ, capo + c.altura]);
    topoPts.push([zFim, V.yCapoEm(zFim) + c.altura]);
    const perfilLado = [...topoPts, [zFim, V.yCapoEm(zFim) - 30], [zIni, V.yCapoEm(zIni) - 30]];
    xs.forEach((xc, i) => {
      formas.push({
        nome: c.estilo === 'vinco' ? 'capoVinco' : `capoNervura${i + 1}`, tipo: 'vistas', material: mat('capo'),
        solidos: [prismaX(perfilLado), prismaY([[xc - c.largura / 2, -Cc], [xc + c.largura / 2, -Cc], [xc + c.largura / 2, Cc], [xc - c.largura / 2, Cc]])],
      });
    });
  }
  for (const s of [-1, 1]) {
    formas.push({ nome: `lanterna${s > 0 ? 'Dir' : 'Esq'}`, tipo: 'cubo', material: mat('lanternas'), larg: C.lx1 - C.lx0, alt: P.lanternaAltura, prof: P.lanternaEsp, xc: (s * (C.lx0 + C.lx1)) / 2, y0: C.yLanternaBase, zc: zT - P.lanternaEsp / 2 });
  }

  /* retrovisores */
  if (C.retrovisor) {
    for (const s of [-1, 1]) {
      const larg = 110;
      formas.push({ nome: `retrovisor${s > 0 ? 'Dir' : 'Esq'}`, tipo: 'cubo', material: mat('retrovisores'), larg, alt: 75, prof: 90, xc: s * (L + larg / 2), y0: cintura - 28, zc: V.zA0 - 320 });
    }
  }

  /* rodas */
  const W = P.rodaLargura;
  const ch = P.rodaChanfro ?? Math.round(Math.min(0.045 * P.rodaDiametro, W / 4));
  const rodas = [];
  for (const [ponta, zc] of [['Frente', zFrente], ['Tras', zTras]]) {
    for (const s of [-1, 1]) {
      const lado2 = s > 0 ? 'Dir' : 'Esq';
      const comPL = C.paraLamasQuais?.includes(`${ponta.toLowerCase()}${lado2}`);
      const xo = P.pneuFaceExterna ?? (comPL ? Lf : L) + 5;
      rodas.push({ ponta, lado: lado2, s, zc, xo, xi: xo - W });
    }
  }
  const caixaX = (ponta) => Math.min(...rodas.filter((r) => r.ponta === ponta).map((r) => r.xi));
  const arcoPts = (ponta) => (ponta === 'Frente' ? V.arcoD : V.arcoT) ?? arcoDaRoda(ponta === 'Frente' ? zFrente : zTras, R, Rarc, ponta === 'Frente' ? soleira : soleiraTras, P.arcoLados);
  for (const ponta of ['Frente', 'Tras']) {
    formas.push({ nome: `caixaRoda${ponta}`, tipo: 'prisma', material: mat('forro'), solido: { k: 'x', perfil: arcoPts(ponta), x0: -caixaX(ponta), x1: caixaX(ponta) } });
  }
  const estilo = P.estiloDaRoda;
  const aroR = P.aroRaio ?? Math.round(R * (estilo === 'liga' ? 0.78 : 0.72));
  const nRaios = P.rodaRaios ?? (estilo === 'liga' ? 10 : 5);
  const hubR = P.cuboRaio ?? Math.round(R * (estilo === 'cubo' ? 0.36 : 0.22));
  /* perfil de revolução [raio, eixo] com o relevo virado para fora: do lado esquerdo o eixo x cresce para dentro, então o perfil se espelha */
  const virar = (perfil, esp, s) => (s > 0 ? perfil : perfil.map(([r, a]) => [r, esp - a]).reverse());
  for (const r of rodas) {
    const sufixo = `${r.ponta}${r.lado}`;
    const peca = (nome, material, perfil, esp, xFace, lados, extra = {}) => formas.push({
      nome: `${nome}${sufixo}`, tipo: 'torno', material, lados, x0: r.s > 0 ? xFace : -(xFace + esp), yc: R + (extra.dy ?? 0), zc: r.zc + (extra.dz ?? 0), perfil: virar(perfil, esp, r.s),
    });
    formas.push({
      nome: `pneu${sufixo}`, tipo: 'torno', material: mat('pneus'), lados: P.rodaLados, x0: r.s > 0 ? r.xi : -r.xo, yc: R, zc: r.zc,
      perfil: [[0, 0], [R - ch, 0], [R, ch], [R, W - ch], [R - ch, W], [0, W]],
    });
    if (estilo === 'cubo') peca('cubo', mat('aros'), [[0, 0], [hubR, 0], [hubR, 12], [0, 12]], 12, r.xo, P.cuboLados);
    if (estilo === 'aco') {
      /* calota de aço: disco de borda chanfrada, cubo central e cinco porcas */
      peca('aro', mat('aros'), [[0, 0], [aroR, 0], [aroR - 14, 14], [0, 14]], 14, r.xo, P.rodaLados);
      peca('cubo', mat('aros'), [[0, 0], [hubR, 0], [hubR - 6, 10], [0, 10]], 10, r.xo + 14, P.cuboLados);
      for (let k = 0; k < 5; k += 1) {
        const a = (2 * Math.PI * k) / 5 + Math.PI / 2;
        const rp = Math.round(aroR * 0.55);
        peca(`porca${k + 1}`, mat('porcas'), [[0, 0], [11, 0], [11, 8], [0, 8]], 8, r.xo + 14, 6, { dy: rp * Math.sin(a), dz: rp * Math.cos(a) });
      }
    }
    if (estilo === 'raios' || estilo === 'liga') {
      /* aro de borda chanfrada por cima de um disco vazado que deixa os raios (largos no estilo raios, finos na liga) */
      const larguraRaio = Math.round(aroR * (estilo === 'liga' ? 0.085 : 0.26));
      formas.push({
        nome: `aroRaios${sufixo}`, tipo: 'disco', material: mat('aros'), x0: r.s > 0 ? r.xo : -(r.xo + 10), esp: 10, yc: R, zc: r.zc, raio: aroR - 8,
        vazios: vaziosDoAro(R, r.zc, nRaios, hubR + 16, aroR - 36, larguraRaio),
      });
      peca('aro', mat('aroBorda'), [[aroR - 32, 0], [aroR, 0], [aroR - 14, 12], [aroR - 32, 12], [aroR - 32, 0]], 12, r.xo, P.rodaLados);
      peca('cubo', mat('aros'), [[0, 0], [hubR, 0], [hubR - 6, 10], [0, 10]], 10, r.xo + 10, P.cuboLados);
    }
  }

  /* bagageiro: duas longarinas de perfil quadrado, elevadas do teto por pés nas pontas e no meio, e travessas por cima */
  if (C.bagageiro) {
    const b = C.bagageiro;
    const t = b.tubo;
    const pesZ = b.pes <= 1 ? [(b.z0 + b.z1) / 2] : Array.from({ length: b.pes }, (_, i) => b.z0 + t / 2 + ((b.z1 - b.z0 - t) * i) / (b.pes - 1));
    for (const s of [-1, 1]) {
      const l2 = s > 0 ? 'Dir' : 'Esq';
      formas.push({ nome: `trilho${l2}`, tipo: 'cubo', material: mat('bagageiro'), larg: t, alt: t, prof: b.z1 - b.z0, xc: s * b.x, y0: altura + b.elevacao, zc: (b.z0 + b.z1) / 2 });
      pesZ.forEach((z, i) => formas.push({ nome: `peBagageiro${l2}${i + 1}`, tipo: 'cubo', material: mat('bagageiro'), larg: t, alt: b.elevacao, prof: t, xc: s * b.x, y0: altura, zc: z }));
    }
    for (let i = 0; i < b.travessas; i += 1) {
      const z = b.travessas === 1 ? (b.z0 + b.z1) / 2 : b.z0 + t / 2 + ((b.z1 - b.z0 - t) * i) / (b.travessas - 1);
      formas.push({ nome: `travessa${i + 1}`, tipo: 'cubo', material: mat('bagageiro'), larg: 2 * b.x + t, alt: t, prof: t, xc: 0, y0: altura + b.elevacao + t, zc: z });
    }
  }
  return formas;
}

/* ------------------------------------------------------------------ passos ------------------------------------------------------------------ */

const pontosM = (lista) => lista.map(([a, b]) => [arred(m(a)), arred(m(b))]);
const emM = (v) => {
  if (typeof v === 'number') return arred(m(v));
  if (Array.isArray(v)) return v.map(emM);
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, emM(x)]));
};

/** Perfil [u, v] de cada eixo de extrusão, anti-horário: eixo x leva [u, v] a y = -u e z = v; eixo z a x = u e y = -v; eixo y a x = u e z = v. */
function perfilDoPrisma(s) {
  if (s.k === 'x') return antihorario(s.perfil.map(([z, y]) => [-y, z]));
  if (s.k === 'z') return antihorario(s.perfil.map(([x, y]) => [x, -y]));
  return Array.isArray(s.perfil) ? antihorario(s.perfil) : s.perfil;
}

function passoDoSolido(s, id, segmentosArco) {
  if (s.k === 'caixa') return ['cubo', { origemId: id, larg: m(s.x1 - s.x0), alt: m(s.y1 - s.y0), prof: m(s.z1 - s.z0), em: [m((s.x0 + s.x1) / 2), m(s.y0), m((s.z0 + s.z1) / 2)] }];
  const perfil = perfilDoPrisma(s);
  const p = Array.isArray(perfil) ? pontosM(perfil) : emM(perfil);
  const extra = Array.isArray(perfil) ? {} : { segmentosArco };
  if (s.k === 'x') return ['extrusao', { origemId: id, eixo: 'x', altura: m(s.x1 - s.x0), em: [m(s.x0), 0, 0], perfil: p, ...extra }];
  if (s.k === 'z') return ['extrusao', { origemId: id, eixo: 'z', altura: m(s.z1 - s.z0), em: [0, 0, m(s.z0)], perfil: p, ...extra }];
  return ['extrusao', { origemId: id, eixo: 'y', altura: m(s.y1 - s.y0), em: [0, m(s.y0), 0], perfil: p, ...extra }];
}

function gerarPassos(formas, segArco) {
  const passos = [];
  formas.forEach((f, k) => {
    const base = 100 * (k + 1);
    let sel;
    if (f.tipo === 'vistas') {
      f.solidos.forEach((s, j) => passos.push(passoDoSolido(s, base + 1 + j, segArco)));
      passos.push(['intersectar', { origemId: base + 50, solidos: f.solidos.map((s, j) => ({ origem: { op: s.k === 'caixa' ? 'cubo' : 'extrusao', id: base + 1 + j } })) }]);
      sel = { origem: { op: 'intersectar', id: base + 50 } };
    } else if (f.tipo === 'prisma') {
      passos.push(passoDoSolido(f.solido, base + 1, segArco));
      sel = { origem: { op: 'extrusao', id: base + 1 } };
    } else if (f.tipo === 'torno') {
      passos.push(['lathe', { origemId: base + 1, eixo: 'x', perfil: pontosM(f.perfil), lados: f.lados, em: [m(f.x0), m(f.yc), m(f.zc)] }]);
      sel = { origem: { op: 'lathe', id: base + 1 } };
    } else if (f.tipo === 'disco') {
      passos.push(['extrusao', { origemId: base + 1, eixo: 'x', altura: m(f.esp), em: [m(f.x0), 0, 0], segmentosArco: 8, perfil: { circulo: { raio: m(f.raio), centro: [arred(m(-f.yc)), arred(m(f.zc))] } }, furos: f.vazios.map((v) => pontosM(v)) }]);
      sel = { origem: { op: 'extrusao', id: base + 1 } };
    } else {
      passos.push(['cubo', { origemId: base + 1, larg: m(f.larg), alt: m(f.alt), prof: m(f.prof), em: [m(f.xc), m(f.y0), m(f.zc)] }]);
      sel = { origem: { op: 'cubo', id: base + 1 } };
    }
    if (f.giro) passos.push(['rotaciona', { eixo: 'z', graus: f.giro.graus, pivo: [0, m(f.giro.pivoY), 0], sel }]);
    passos.push(['parte', { nome: f.nome, sel }]);
    passos.push(['material', { sel, usa: f.material }]);
  });
  return passos;
}

/* ------------------------------------------------------------------ API ------------------------------------------------------------------ */

/** Confere os parâmetros sem gerar a malha. Devolve a lista de erros (vazia se está tudo certo). */
export function validarCarro(params = {}) {
  return resolverCarro(params).erros;
}

/** Gera a receita do carro. Lança `ErroDeCarro` (com `.erros`, uma mensagem por problema) se os parâmetros não fecham. */
export function gerarCarro(params = {}) {
  const { erros, C } = resolverCarro(params);
  if (erros.length) throw new ErroDeCarro(erros);
  const formas = derivarFormas(C);
  const PASSOS = gerarPassos(formas, 8);
  const MATERIAIS = {};
  for (const c of Object.values(C.cor)) MATERIAIS[c.chave] = { tipo: 'liso', cor: c.cor };
  const nomes = formas.map((f) => f.nome);
  const naoLataria = /^(pneu|cubo|aro|porca|farol|lente|pisca|lanterna|paraChoque|trilho|travessa|peBagageiro|retrovisor|grade|friso|capoVinco|capoNervura|tomadaDeAr)/;
  const P = C.P;
  const { pranchaLateral, pranchaCamadas, ...paramsLegiveis } = P;
  void pranchaCamadas;
  return {
    meta: { nome: P.nome, desc: `carro low poly de traseira ${P.traseira}, ${P.comprimento} mm de comprimento, ${P.largura} de largura e ${P.altura} de altura, gerado por carro-lowpoly` },
    PARAMS: { ...paramsLegiveis, balancoDianteiro: C.baD, balancoTraseiro: C.baT, comPrancha: Boolean(pranchaLateral) },
    MATERIAIS,
    TOPO: { origem: 'chão, no meio do carro em x e em z; y para cima e a frente do carro em +z', frenteDaPeca: '+z' },
    PASSOS,
    CONFERENCIA: { lataria: nomes.filter((n) => !naoLataria.test(n)), vidros: nomes.filter((n) => /^vidro/.test(n)) },
    partes: nomes,
  };
}

/** As predefinições do arquivo `predefinicoes.json`: { nome: { descricao, params } }. */
export function carregarPredefinicoes() {
  return JSON.parse(readFileSync(join(AQUI, 'predefinicoes.json'), 'utf8'));
}

/** Os parâmetros de uma predefinição com os ajustes por cima (objetos como `cores` e `extras` se mesclam por chave). */
export function parametrosDaPredefinicao(nome, ajustes = {}) {
  const todas = carregarPredefinicoes();
  if (!todas[nome]) {
    const [parecido] = maisParecido(nome, Object.keys(todas));
    throw new ErroDeCarro([`predefinição '${nome}' não existe; as predefinições são: ${Object.keys(todas).join(', ')} (parecida: '${parecido}')`]);
  }
  return mesclar(todas[nome].params, { nome, ...ajustes });
}

/** Atalho das receitas finas: `gerarCarroDaPredefinicao('hatch-compacto', { cores: { carroceria: 'azul-escuro' } })`. */
export function gerarCarroDaPredefinicao(nome, ajustes = {}) {
  return gerarCarro(parametrosDaPredefinicao(nome, ajustes));
}

export default gerarCarro;
