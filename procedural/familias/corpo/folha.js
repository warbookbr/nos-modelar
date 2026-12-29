/* folha.js — o que entra na folha de imagens padrão de um corpo: em repouso e em silhueta, a cabeça com a nuca, as pontas (mãos, pés), o tamanho da tela a 4, 15 e
   25 m, as posturas do exame (`poses-do-exame.js`), os piores instantes que a medida achou e os quadros seguidos dos movimentos deles. Aqui só se escolhe e se posa; o desenho é de `desenho.js`
   e a medida é de `comparacao.js`. Cada célula é `{ V, faces, N, rumo, cima, alvo, meiaAltura, distancia?, silhueta?, legenda }`. As vistas sorteadas saem de uma
   semente, e a mesma entrada dá a mesma folha. Nada aqui nomeia osso, corpo ou clipe: a cabeça e as pontas saem da árvore do esqueleto. */
import { ehAcessorio } from './musculos.js';
import { cinematicaDireta } from '../../../modulos/movimento/src/cinematica.js';
import { MEDIDAS } from './comparacao.js';
import { enquadrar, normaisDoRepouso, normaisPostas } from './desenho.js';
import { deformar, donosDosPontos, lerClipeDoCorpo, posturaDosGiros } from './medidas.js';
import { POSES_DO_EXAME, posturaDaPose } from './poses-do-exame.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

const FRENTE = 0, TRES = -Math.PI / 4, LADO = -Math.PI / 2, COSTAS = Math.PI, TRES_DE_COSTAS = (-3 * Math.PI) / 4;
const QUATRO = [['frente', FRENTE], ['tres quartos', TRES], ['lado', LADO], ['costas', COSTAS]];
export const QUANTOS = 12;
/* o teto de instantes por medida, por osso e de queda, para um defeito só não tomar a folha */
const POR_MEDIDA = 2, POR_OSSO = 2, DE_QUEDA = 2;
/** A tela em que as distâncias são desenhadas: 1080 linhas e 60 graus de abertura na vertical, a da troca de nível medida em `perfis.js` do pacote. */
export const TELA = Object.freeze({ linhas: 1080, graus: 60 });
export const DISTANCIAS = Object.freeze([4, 15, 25]);
/* daqui para cima vai a malha de longe (familia.json: o corpo visto a mais de 10 m) */
const LONGE_DESDE = 10;

/** Um sorteio de 0 a 1, o mesmo para a mesma semente. */
export function sorteio(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Os itens em ordem sorteada. */
export const embaralhar = (itens, r) => { const l = [...itens]; for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

const semLado = (l) => l.replace(/\.[ED]$/, '');
/**
 * Os piores instantes de `tabelas` (`{ versão: medirNoMovimento }`), na escala de `comparacao.js`. Primeiro o pior de cada medida, para a de número grande não tirar as
 * outras da folha; depois o que mais sai do neutro, até `quantos`, sem repetir instante, no máximo dois por medida e dois por osso. O mesmo osso não entra duas vezes no mesmo movimento.
 * Em queda (`quedas` são os movimentos que acabam no chão) entram no máximo dois.
 */
export function pioresInstantesDaMedida(tabelas, { quedas = new Set(), quantos = QUANTOS } = {}) {
  const todos = [];
  for (const [versao, movimentos] of Object.entries(tabelas)) for (const [movimento, lugares] of Object.entries(movimentos)) for (const [lugar, medidas] of Object.entries(lugares)) {
    for (const [medida, [valor, t, onde]] of Object.entries(medidas)) {
      const M = MEDIDAS[medida], peso = ((valor - M.neutro) * M.sentido) / M.escala; if (peso <= M.tolera / M.escala) continue;
      const [tipo, osso] = lugar.split(' '); todos.push({ versao, movimento, tipo, osso, medida, valor, t, onde, peso });
    }
  }
  const chave = (x) => `${x.versao} ${x.movimento} ${x.tipo} ${x.osso} ${x.medida}`;
  todos.sort((a, b) => b.peso - a.peso || chave(a).localeCompare(chave(b)));
  const saida = [];
  const osso = (x) => saida.filter((y) => semLado(y.osso) === semLado(x.osso));
  /* o close é do osso: no primeiro passo, dois ossos podem dividir o instante */
  const cabe = (x) => !osso(x).some((y) => y.movimento === x.movimento) && (!quedas.has(x.movimento) || saida.filter((y) => quedas.has(y.movimento)).length < DE_QUEDA);
  const novo = (x) => !saida.some((y) => y.versao === x.versao && y.movimento === x.movimento && Math.abs(y.t - x.t) < 0.05);
  for (const x of todos) if (saida.length < quantos && !saida.some((y) => y.medida === x.medida) && cabe(x)) saida.push(x);
  for (const x of todos) if (saida.length < quantos && saida.filter((y) => y.medida === x.medida).length < POR_MEDIDA && osso(x).length < POR_OSSO && novo(x) && cabe(x)) saida.push(x);
  return saida;
}

/** A postura de um movimento (`pose:<id>` ou o id de um clipe) no instante `t`. */
export function posturaNoInstante(prep, clipes, movimento, t) {
  if (movimento.startsWith('pose:')) return posturaDosGiros(prep, POSES_EXTREMAS.find((p) => `pose:${p.id}` === movimento).giros);
  return lerClipeDoCorpo(prep, clipes.find((c) => c.id === movimento)).postura(t);
}

/* a malha com as normais de repouso e o osso que mais pesa em cada ponto */
function preparar(malha, esqueleto) {
  return { malha, normais: normaisDoRepouso(malha), donos: donosDosPontos(malha, esqueleto) };
}
const postar = (p, prep, postura) => ({ V: deformar(p.malha, prep, postura), faces: p.malha.faces, N: normaisPostas(p.malha, p.normais, prep, postura) });
/* só as faces que tocam um ponto dos ossos dados, para o resto do corpo não tapar a parte */
const recorte = (p, posta, ossos) => { const fica = p.malha.faces.map((f) => f.some((v) => ossos.has(p.donos[v]))); return { V: posta.V, faces: posta.faces.filter((_, i) => fica[i]), N: posta.N.filter((_, i) => fica[i]) }; };

/* os ossos sem filho que não seja auxiliar: a cabeça é o de pivô mais alto, e os outros são as pontas dos membros */
function pontas(esqueleto) {
  const folhas = esqueleto.ossos.filter((o) => !ehAcessorio(o) && !esqueleto.ossos.some((f) => f.pai === o.nome && !ehAcessorio(f)));
  const [cabeca, ...membros] = [...folhas].sort((a, b) => b.pivo[1] - a.pivo[1]);
  return { cabeca, membros: membros.sort((a, b) => b.pivo[1] - a.pivo[1] || (a.nome < b.nome ? -1 : 1)) };
}
/* o ponto do repouso a `onde` do comprimento do osso: até o filho mais longe, ou pelo dobro do meio dos pontos dele */
function trechoDoOsso(p, esqueleto, nome, onde) {
  const osso = esqueleto.ossos.find((o) => o.nome === nome), a = osso.pivo.map((x) => x * 1000), meus = p.malha.vertices.map((_, v) => v).filter((v) => p.donos[v] === nome);
  const filhos = esqueleto.ossos.filter((o) => o.pai === nome && !ehAcessorio(o)).map((o) => o.pivo.map((x) => x * 1000)).sort((x, y) => Math.hypot(...y.map((n, e) => n - a[e])) - Math.hypot(...x.map((n, e) => n - a[e])));
  const b = filhos[0] ?? [0, 1, 2].map((e) => 2 * (meus.reduce((s, v) => s + p.malha.vertices[v][e], 0) / meus.length) - a[e]);
  const d = b.map((n, e) => n - a[e]), L = d.reduce((s, x) => s + x * x, 0) || 1, ao = (v) => d.reduce((s, x, e) => s + x * (p.malha.vertices[v][e] - a[e]), 0) / L;
  const perto = meus.filter((v) => Math.abs(ao(v) - onde) < 0.2); return perto.length ? perto : meus;
}
/* o close de um instante: a junta pelo pivô posto, o osso pelo trecho que a medida apontou */
function close(p, esqueleto, prep, postura, posta, x) {
  if (x.tipo === 'junta') return { alvo: cinematicaDireta(prep, postura).posicoes[prep.indice.get(x.osso)].map((n) => n * 1000), meiaAltura: 230 };
  const vs = trechoDoOsso(p, esqueleto, x.osso, x.onde ?? 0.5); return { alvo: [0, 1, 2].map((e) => vs.reduce((s, v) => s + posta.V[v][e], 0) / vs.length), meiaAltura: 230 };
}

/**
 * As folhas de um corpo. `versoes` é `[{ nome, perto, longe }]`, na ordem em que entram; `instantes`, os de `pioresInstantesDaMedida`; `clipes`, os resolvidos.
 * Cada folha é `{ id, grupo, titulo, w, h, linhas }`; `grupo` diz que perguntas a acompanham.
 */
export function folhasDoCorpo({ versoes, esqueleto, prep, instantes, clipes, semente = 1 }) {
  const r = sorteio(semente), prontas = new Map(), pronta = (m) => { if (!prontas.has(m)) prontas.set(m, preparar(m, esqueleto)); return prontas.get(m); };
  const repouso = posturaDosGiros(prep, {}), em = (m) => postar(pronta(m), prep, repouso);
  const altura = Math.max(...versoes[0].perto.vertices.map((p) => p[1])), sorteada = () => r() * 2 * Math.PI;
  const folhas = [];
  /* a mesma escala e o mesmo alvo em todas as vistas e versões, para o tamanho se comparar; a célula alarga até caber o braço aberto */
  const raio = Math.max(...versoes.flatMap((v) => v.perto.vertices.map((p) => Math.hypot(p[0], p[2])))), largo = (h, meia, w) => Math.max(w, Math.ceil((h * raio * 1.05) / meia));
  const inteiro = (posta, rumo, extra) => ({ ...posta, rumo, cima: 0, alvo: [0, altura / 2, 0], meiaAltura: altura * 0.54, ...extra });
  const rumoSorteado = sorteada();
  folhas.push({ id: 'repouso', grupo: 'corpo', titulo: 'em repouso', w: largo(640, altura * 0.54, 380), h: 640, linhas: versoes.map((v) => { const p = em(v.perto); return [...QUATRO, ['sorteada', rumoSorteado]].map(([t, rumo]) => inteiro(p, rumo, { legenda: [v.nome, t] })); }) });
  folhas.push({ id: 'silhueta', grupo: 'corpo', titulo: 'silhueta em repouso', w: largo(500, altura * 0.54, 300), h: 500, linhas: versoes.map((v) => { const p = em(v.perto); return QUATRO.map(([t, rumo]) => inteiro(p, rumo, { silhueta: true, legenda: [v.nome, t] })); }) });
  if (versoes.length > 1) folhas.push({ id: 'lado-a-lado', grupo: 'dois', titulo: 'as versoes lado a lado', w: largo(640, altura * 0.54, 380), h: 640, linhas: [FRENTE, LADO].map((rumo) => versoes.map((v) => inteiro(em(v.perto), rumo, { legenda: [v.nome] }))) });

  const [primeira] = versoes, P = pronta(primeira.perto), parado = em(primeira.perto), { cabeca, membros } = pontas(esqueleto);
  const daParte = (osso, vistas, w, h, folga) => {
    const meus = parado.V.filter((_, v) => P.donos[v] === osso.nome), parte = recorte(P, parado, new Set([osso.nome, osso.pai]));
    return vistas.map(([t, rumo, cima = 0]) => ({ ...parte, rumo, cima, ...enquadrar(meus, rumo, cima, w, h, folga), legenda: [osso.nome, t] }));
  };
  folhas.push({ id: 'cabeca', grupo: 'cabeca', titulo: 'cabeca e nuca', w: 380, h: 420, linhas: [daParte(cabeca, [['frente', FRENTE], ['tres quartos', TRES], ['lado', LADO]], 380, 420, 1.4), daParte(cabeca, [['tres quartos de costas', TRES_DE_COSTAS], ['costas, a nuca', COSTAS], ['nuca, de baixo', COSTAS, -0.35]], 380, 420, 1.4)] });
  if (membros.length) folhas.push({ id: 'pontas', grupo: 'pontas', titulo: 'maos e pes de perto', w: 300, h: 300, linhas: membros.map((o) => daParte(o, [['frente', FRENTE], ['lado', LADO], ['de cima', FRENTE, 1.2], ['tres quartos', TRES]], 300, 300, 1.25)) });

  /* o tamanho da tela: a abertura vertical e as linhas dizem quantos milímetros cabem em cada ponto da imagem */
  const naTela = (m, h) => (h / 2) * m * 1000 * Math.tan((TELA.graus * Math.PI) / 360) / (TELA.linhas / 2);
  const malhaA = (v, m) => (m > LONGE_DESDE ? v.longe ?? v.perto : v.perto);
  folhas.push({ id: 'distancias', grupo: 'tela', titulo: `na tela de ${TELA.linhas} linhas a ${DISTANCIAS.join(', ')} m`, w: largo(480, naTela(DISTANCIAS[0], 480), 300), h: 480, linhas: DISTANCIAS.map((m) => { const p = em(malhaA(primeira, m)); return QUATRO.map(([t, rumo]) => ({ ...p, rumo, cima: 0, alvo: [0, altura / 2, 0], meiaAltura: naTela(m, 480), distancia: m * 1000, legenda: [`${m} m`, t] })); }) });

  const poses = Object.entries(POSES_DO_EXAME).map(([id, x]) => { const postura = posturaDaPose(prep, x), p = postar(P, prep, postura), rumo = (x.rumo * Math.PI) / 180; return { ...p, rumo, cima: 0.12, ...enquadrar(p.V, rumo, 0.12, 320, 420), legenda: [id, ...(postura.falta ?? []).map((f) => `o punho ${f.lado} nao alcanca, faltam ${f.mm.toFixed(0)} mm`)] }; });
  folhas.push({ id: 'poses', grupo: 'posicoes', titulo: 'posturas do exame', w: 320, h: 420, linhas: Array.from({ length: Math.ceil(poses.length / 6) }, (_, i) => poses.slice(6 * i, 6 * i + 6)) });

  const piores = instantes.map((x) => {
    const v = versoes.find((y) => y.nome === x.versao), p = pronta(v.perto), postura = posturaNoInstante(prep, clipes, x.movimento, x.t), posta = postar(p, prep, postura), rumo = sorteada(), cima = r() * 0.5 - 0.1;
    const perto = close(p, esqueleto, prep, postura, posta, x), legenda = [`${x.versao} ${x.movimento} ${x.t.toFixed(2)} s`, `${x.medida} ${x.valor.toFixed(2)} ${x.tipo} ${x.osso}${x.onde === null ? '' : ` a ${Math.round(100 * x.onde)}%`}`];
    return [{ ...posta, rumo, cima, ...enquadrar(posta.V, rumo, cima, 380, 520), legenda }, { ...posta, rumo, cima, ...perto, legenda: ['de perto, mesma vista'] }, { ...posta, rumo: rumo + Math.PI / 2, cima, ...perto, legenda: ['de perto, a 90 graus'] }];
  });
  if (piores.length) folhas.push({ id: 'piores', grupo: 'posicoes', titulo: 'piores instantes que a medida achou', w: 380, h: 520, linhas: piores });

  /* os quadros seguidos dos dois movimentos dos piores instantes, na versão em que foram achados */
  const andados = instantes.filter((x) => !x.movimento.startsWith('pose:')).filter((x, i, l) => l.findIndex((y) => y.movimento === x.movimento) === i).slice(0, 2);
  andados.forEach((x, k) => {
    const v = versoes.find((y) => y.nome === x.versao), c = clipes.find((y) => y.id === x.movimento), leitor = lerClipeDoCorpo(prep, c);
    const quadros = (m) => Array.from({ length: 8 }, (_, i) => postar(pronta(m), prep, leitor.postura((c.duracao * i) / 7)));
    const perto = quadros(v.perto), longe = quadros(v.longe ?? v.perto), todos = perto.flatMap((q) => q.V);
    folhas.push({ id: `quadros-${k + 1}`, grupo: 'movimento', titulo: `quadros seguidos de ${x.versao} ${x.movimento}`, w: 260, h: 380, linhas: [LADO, TRES].map((rumo) => { const q = enquadrar(todos, rumo, 0, 260, 380, 1.05); return perto.map((p, i) => ({ ...p, rumo, cima: 0, ...q, legenda: [`${i + 1}`] })); }) });
    if (!k) { const meio = enquadrar(todos, LADO, 0, 130, 160).alvo; folhas.push({ id: 'quadros-na-tela', grupo: 'tela', titulo: `quadros seguidos de ${x.movimento} a ${DISTANCIAS[1]} m`, w: 260, h: 200, linhas: [LADO, TRES].map((rumo) => longe.map((p, i) => ({ ...p, rumo, cima: 0, alvo: meio, meiaAltura: naTela(DISTANCIAS[1], 200), distancia: DISTANCIAS[1] * 1000, legenda: [`${i + 1}`] }))) }); }
  });
  return folhas;
}
