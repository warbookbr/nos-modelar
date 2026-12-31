/* validar.js — a recusa do esqueleto, do movimento e do clipe (../FORMATO.md), com o caminho do campo e o nome que não existe. */
import { conferirAuxiliares, validarClipe } from '../../../procedural/nucleo/animacao.js';
import { cruz, escalar, tamanho } from './vetor.js';

export const FORMATO_ESQUELETO = 'modelar.esqueleto@1';
export const FORMATO_MOVIMENTO = 'modelar.movimento@1';
export const FORMATO_CLIPE = 'modelar.clipe@1';
export const INTERPOLACOES = ['linear', 'suave', 'cubica', 'degrau'];

export class ErroDeMovimento extends Error {
  constructor(mensagem) { super(`movimento: ${mensagem}`); this.name = 'ErroDeMovimento'; }
}
const recusar = (m) => { throw new ErroDeMovimento(m); };
const ehObjeto = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
const tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const nomes = (l) => [...l].join(', ') || 'nenhum';

function campos(o, onde, permitidos, obrigatorios = []) {
  if (!ehObjeto(o)) recusar(`${onde} deve ser um objeto`);
  for (const k of Object.keys(o)) if (!permitidos.includes(k)) recusar(`campo desconhecido "${k}" em ${onde}; aceitos: ${permitidos.join(', ')}`);
  for (const k of obrigatorios) if (o[k] === undefined) recusar(`falta o campo "${k}" em ${onde}`);
}
function numero(x, onde, { min = -Infinity, max = Infinity, abertoEmBaixo = false } = {}) {
  if (typeof x !== 'number' || !Number.isFinite(x)) recusar(`${onde} deve ser um número finito; veio ${JSON.stringify(x)}`);
  if (x < min || x > max || (abertoEmBaixo && x === min)) recusar(`${onde} deve ficar entre ${min} e ${max}; veio ${x}`);
}
function vetor(v, onde, n = 3) {
  if (!Array.isArray(v) || v.length !== n) recusar(`${onde} deve ter ${n} números`);
  v.forEach((x, i) => numero(x, `${onde}[${i}]`));
}
const texto = (s, onde) => { if (typeof s !== 'string' || !s) recusar(`${onde} deve ser um nome`); };
const booleano = (b, onde) => { if (typeof b !== 'boolean') recusar(`${onde} deve ser true ou false`); };
const lista = (l, onde) => { if (!Array.isArray(l)) recusar(`${onde} deve ser uma lista`); };
function existe(nome, conjunto, oque, onde) {
  if (!conjunto.has(nome)) recusar(`${onde} cita ${oque} "${nome}", que não existe; existem: ${nomes(conjunto)}`);
}
const formato = (o, esperado) => {
  if (!ehObjeto(o)) recusar(`esperado um objeto ${esperado}`);
  if (o.formato !== esperado) recusar(`formato "${o.formato}" não é ${esperado}`);
};

export function validarEsqueleto(e) {
  formato(e, FORMATO_ESQUELETO);
  campos(e, 'esqueleto', ['formato', 'id', 'ossos', 'cadeias', 'apoios', 'fundidos'], ['id', 'ossos']);
  texto(e.id, 'esqueleto.id');
  lista(e.ossos, 'ossos');
  if (!e.ossos.length) recusar('o esqueleto não tem ossos');
  const vistos = new Map();
  let raizes = 0;
  for (const o of e.ossos) {
    const onde = `osso "${o?.nome}"`;
    campos(o, onde, ['nome', 'pai', 'pivo', 'par', 'eixos', 'limites', 'auxiliar'], ['nome', 'pai', 'pivo']);
    texto(o.nome, `${onde}.nome`);
    if (vistos.has(o.nome)) recusar(`${onde} aparece duas vezes`);
    if (o.pai === null) raizes++;
    else if (!vistos.has(o.pai)) recusar(`${onde} tem o pai "${o.pai}", que não existe ou vem depois dele`);
    vetor(o.pivo, `${onde}.pivo`);
    if (o.eixos !== undefined) {
      if (!ehObjeto(o.eixos)) recusar(`${onde}.eixos deve ser um objeto`);
      const eixos = Object.entries(o.eixos);
      if (!eixos.length || eixos.length > 3) recusar(`${onde}.eixos deve ter de 1 a 3 eixos`);
      for (const [n, v] of eixos) {
        vetor(v, `${onde}.eixos.${n}`);
        if (Math.abs(tamanho(v) - 1) > 1e-6) recusar(`${onde}.eixos.${n} deve ter comprimento 1`);
      }
      for (let i = 1; i < eixos.length; i++) {
        if (Math.abs(escalar(eixos[i - 1][1], eixos[i][1])) > 1e-6) recusar(`${onde}: o eixo "${eixos[i][0]}" deve ser perpendicular a "${eixos[i - 1][0]}"`);
      }
    }
    if (o.limites !== undefined) {
      if (!ehObjeto(o.limites)) recusar(`${onde}.limites deve ser um objeto`);
      for (const [n, l] of Object.entries(o.limites)) {
        existe(n, new Set(Object.keys(o.eixos ?? {})), 'o eixo', `${onde}.limites`);
        vetor(l, `${onde}.limites.${n}`, 2);
        if (l[0] > l[1]) recusar(`${onde}.limites.${n} está invertido`);
      }
    }
    vistos.set(o.nome, o);
  }
  if (raizes !== 1) recusar(`o esqueleto deve ter uma raiz; tem ${raizes}`);
  try { conferirAuxiliares(e.ossos); } catch (erro) { recusar(erro.message); }
  const ossos = new Set(vistos.keys());
  for (const o of e.ossos) {
    if (o.par === undefined) continue;
    existe(o.par, ossos, 'o osso', `osso "${o.nome}".par`);
    if (vistos.get(o.par).par !== o.nome) recusar(`osso "${o.nome}" tem par "${o.par}", que não aponta de volta`);
  }
  if (e.cadeias !== undefined && !ehObjeto(e.cadeias)) recusar('cadeias deve ser um objeto');
  for (const [n, c] of Object.entries(e.cadeias ?? {})) {
    const onde = `cadeia "${n}"`;
    if (ossos.has(n)) recusar(`${onde} tem o nome de um osso`);
    campos(c, onde, ['ossos', 'dobra'], ['ossos']);
    lista(c.ossos, `${onde}.ossos`);
    if (![1, 3, 4].includes(c.ossos.length)) recusar(`${onde} deve ter 3 ossos (dois trechos e a ponta), 4 (três trechos e a ponta) ou 1 (só leva pontos de apoio); tem ${c.ossos.length}`);
    c.ossos.forEach((o, i) => {
      existe(o, ossos, 'o osso', onde);
      if (i && vistos.get(o).pai !== c.ossos[i - 1]) recusar(`${onde}: o pai de "${o}" não é "${c.ossos[i - 1]}"`);
    });
    if (c.ossos.length > 1) {
      if (c.dobra === undefined) recusar(`falta o campo "dobra" em ${onde}`);
      vetor(c.dobra, `${onde}.dobra`);
      const p = c.ossos.map((o) => vistos.get(o).pivo);
      const eixo = p[0].map((x, i) => p.at(-1)[i] - x);
      if (tamanho(cruz(c.dobra, eixo)) < 1e-6) recusar(`${onde}.dobra está ao longo da própria cadeia`);
    }
  }
  if (e.apoios !== undefined && !ehObjeto(e.apoios)) recusar('apoios deve ser um objeto');
  for (const [n, a] of Object.entries(e.apoios ?? {})) {
    const onde = `apoio "${n}"`;
    campos(a, onde, ['cadeia', 'pontos'], ['cadeia', 'pontos']);
    existe(a.cadeia, new Set(Object.keys(e.cadeias ?? {})), 'a cadeia', onde);
    if (!ehObjeto(a.pontos) || !Object.keys(a.pontos).length) recusar(`${onde} não tem pontos`);
    for (const [p, v] of Object.entries(a.pontos)) vetor(v, `${onde}.pontos.${p}`);
  }
  if (e.fundidos !== undefined && !ehObjeto(e.fundidos)) recusar('fundidos deve ser um objeto');
  for (const [ausente, fica] of Object.entries(e.fundidos ?? {})) {
    if (ossos.has(ausente)) recusar(`fundidos: o osso "${ausente}" existe neste esqueleto`);
    existe(fica, ossos, 'o osso', 'fundidos');
  }
  return e;
}

const COMUNS = ['formato', 'id', 'tipo', 'repete', 'comanda', 'saiDe', 'voltaA', 'eventos', 'deslocamento'];
const DA_MARCHA = ['velocidade', 'cadencia', 'apoios', 'corpo', 'giros'];
/* Passos por minuto. Fora disto é erro de unidade: 400 é o dobro da corrida mais rápida da biblioteca, e abaixo de 10 o clipe passa de 12 s. */
const CADENCIAS = { min: 10, max: 400 };
export const CAMPOS_DO_APOIO = ['fase', 'fracaoDeApoio', 'alturaDoPe', 'arrasta', 'toque', 'saida', 'meio', 'assenta', 'descola', 'ar', 'pico', 'frente', 'lado', 'abre', 'circula', 'chegaExata'];

function onda(o, onde) {
  if (typeof o === 'number') { numero(o, onde); return; }
  campos(o, onde, ['desvio', 'amplitude', 'atraso', 'vezes', 'ondas']);
  if (o.ondas !== undefined && (o.amplitude !== undefined || o.atraso !== undefined || o.vezes !== undefined)) recusar(`${onde} traz "ondas" e também uma onda solta; use um dos dois`);
  if (o.desvio !== undefined) numero(o.desvio, `${onde}.desvio`);
  const ondas = o.ondas ?? [o];
  lista(ondas, `${onde}.ondas`);
  ondas.forEach((w, i) => {
    const aqui = o.ondas ? `${onde}.ondas[${i}]` : onde;
    if (o.ondas) campos(w, aqui, ['amplitude', 'atraso', 'vezes'], ['amplitude']);
    for (const k of ['amplitude', 'atraso']) if (w[k] !== undefined) numero(w[k], `${aqui}.${k}`);
    if (w.vezes !== undefined && !(Number.isInteger(w.vezes) && w.vezes >= 1)) recusar(`${aqui}.vezes deve ser inteiro de 1 em diante, para o ciclo fechar`);
  });
}

function comuns(o, ossos, cadeias, duracao) {
  if (o.comanda !== undefined && o.comanda !== null) {
    lista(o.comanda, 'comanda');
    for (const n of o.comanda) existe(n, new Set([...ossos.keys(), ...Object.keys(cadeias)]), 'a cadeia ou o osso', 'comanda');
  }
  for (const k of ['saiDe', 'voltaA']) if (o[k] !== undefined && o[k] !== null) texto(o[k], k);
  if (o.eventos !== undefined) {
    lista(o.eventos, 'eventos');
    o.eventos.forEach((ev, i) => {
      campos(ev, `eventos[${i}]`, ['nome', 'tempo'], ['nome', 'tempo']);
      texto(ev.nome, `eventos[${i}].nome`);
      numero(ev.tempo, `eventos[${i}].tempo`, { min: 0, max: duracao });
    });
  }
  if (o.deslocamento !== undefined) {
    lista(o.deslocamento, 'deslocamento');
    let antes = -Infinity;
    o.deslocamento.forEach((d, i) => {
      if (!Array.isArray(d) || d.length !== 2) recusar(`deslocamento[${i}] deve ser [tempo, [x, y, z]]`);
      numero(d[0], `deslocamento[${i}][0]`, { min: 0, max: duracao });
      if (d[0] <= antes) recusar(`deslocamento[${i}] tem o tempo fora de ordem`);
      antes = d[0];
      vetor(d[1], `deslocamento[${i}][1]`);
    });
  }
}

/* A duração que a descrição pede: na marcha, dois passos por ciclo; nas poses, o tempo da última. */
export const duracaoDoMovimento = (m) => (m.tipo === 'marcha' ? 120 / m.cadencia : m.poses.at(-1).tempo);

export function validarMovimento(m, esqueleto) {
  formato(m, FORMATO_MOVIMENTO);
  if (!['marcha', 'poses'].includes(m.tipo)) recusar(`tipo "${m.tipo}" não existe; use marcha ou poses`);
  const marcha = m.tipo === 'marcha';
  campos(m, `movimento "${m.id}"`, [...COMUNS, ...(marcha ? DA_MARCHA : ['poses'])], ['id', 'repete', ...(marcha ? ['velocidade', 'cadencia', 'apoios'] : ['poses'])]);
  texto(m.id, 'id');
  booleano(m.repete, 'repete');
  const ossos = new Map(esqueleto.ossos.map((o) => [o.nome, o]));
  const cadeias = esqueleto.cadeias ?? {}, apoios = esqueleto.apoios ?? {};
  const raiz = esqueleto.ossos.find((o) => o.pai === null);
  const giros = (g, onde, valor) => {
    if (!ehObjeto(g)) recusar(`${onde} deve ser um objeto`);
    for (const [n, eixos] of Object.entries(g)) {
      existe(n, ossos, 'o osso', onde);
      if (n === raiz.nome) recusar(`${onde}: o giro da raiz "${n}" se declara em corpo.giro`);
      girosDoOsso(eixos, ossos.get(n), `${onde}.${n}`, valor);
    }
  };
  const girosDoOsso = (eixos, osso, onde, valor) => {
    if (!ehObjeto(eixos)) recusar(`${onde} deve ser um objeto de eixos`);
    for (const [e, v] of Object.entries(eixos)) {
      existe(e, new Set(Object.keys(osso.eixos ?? {})), 'o eixo', onde);
      valor(v, `${onde}.${e}`);
    }
  };
  const semCadeiaResolvida = (usadas, comGiro) => {
    for (const c of usadas) {
      const presos = cadeias[c].ossos.length > 1 ? cadeias[c].ossos : [];
      for (const o of presos) if (comGiro.has(o)) recusar(`o osso "${o}" tem giro declarado e também é resolvido pela cadeia "${c}"; use um dos dois`);
    }
  };

  if (marcha) {
    if (!m.repete) recusar('a marcha é um ciclo: declare repete true');
    numero(m.velocidade, 'velocidade', { min: 0 });
    numero(m.cadencia, 'cadencia', CADENCIAS);
    if (!ehObjeto(m.apoios) || !Object.keys(m.apoios).length) recusar('a marcha não tem apoios');
    const usadas = [];
    Object.entries(m.apoios).forEach(([n, a], i) => {
      const onde = `apoios.${n}`;
      existe(n, new Set(Object.keys(apoios)), 'o apoio', 'apoios');
      campos(a, onde, CAMPOS_DO_APOIO, ['fase', 'fracaoDeApoio', 'alturaDoPe']);
      for (const k of CAMPOS_DO_APOIO) if (k !== 'arrasta' && k !== 'chegaExata' && a[k] !== undefined) numero(a[k], `${onde}.${k}`);
      numero(a.fase, `${onde}.fase`, { min: 0, max: 1 });
      if (i === 0 && a.fase !== 0) recusar(`o primeiro apoio ("${n}") deve ter fase 0, porque o clipe começa no toque dele; veio ${a.fase}`);
      if (a.fase === 1) recusar(`${onde}.fase deve ser menor que 1`);
      numero(a.fracaoDeApoio, `${onde}.fracaoDeApoio`, { min: 0.05, max: 0.95 });
      numero(a.alturaDoPe, `${onde}.alturaDoPe`, { min: 0 });
      for (const k of ['arrasta', 'chegaExata']) if (a[k] !== undefined) booleano(a[k], `${onde}.${k}`);
      if (a.arrasta && (a.toque ?? 0) < 0) recusar(`${onde}: o pé que arrasta não levanta a ponta; toque deve ser 0 ou mais`);
      if ((a.meio ?? 0) < 0) recusar(`${onde}.meio deve ser 0 ou mais`);
      if ((a.meio ?? 0) > 0 && (a.toque ?? 0) < 0) recusar(`${onde}: quem toca com o calcanhar (toque ${a.toque}) assenta o pé inteiro; meio deve ser 0`);
      const as = a.assenta ?? 0.15, de = a.descola ?? 0.55;
      if (!(as >= 0 && as < de && de < 1)) recusar(`${onde}: assenta (${as}) deve vir antes de descola (${de}), entre 0 e 1`);
      if (a.pico !== undefined && !(a.pico > 0 && a.pico < 1)) recusar(`${onde}.pico deve ficar entre 0 e 1`);
      if (!tem(apoios[n].pontos, 'ponta')) recusar(`o apoio "${n}" não tem o ponto "ponta", que a marcha usa`);
      if (cadeias[apoios[n].cadeia].ossos.length === 1) recusar(`o apoio "${n}" está numa cadeia de 1 osso, que não alcança o chão sozinha`);
      usadas.push(apoios[n].cadeia);
    });
    if (new Set(usadas).size !== usadas.length) recusar('dois apoios da marcha usam a mesma cadeia');
    if (m.corpo !== undefined) {
      campos(m.corpo, 'corpo', ['posicao', 'giro']);
      if (m.corpo.posicao !== undefined) {
        campos(m.corpo.posicao, 'corpo.posicao', ['x', 'y', 'z']);
        for (const [k, v] of Object.entries(m.corpo.posicao)) onda(v, `corpo.posicao.${k}`);
      }
      if (m.corpo.giro !== undefined) girosDoOsso(m.corpo.giro, raiz, 'corpo.giro', onda);
    }
    giros(m.giros ?? {}, 'giros', onda);
    semCadeiaResolvida(usadas, new Set(Object.keys(m.giros ?? {})));
  } else {
    lista(m.poses, 'poses');
    if (m.poses.length < 2) recusar('as poses devem ser pelo menos duas');
    const usadas = new Set(), comGiro = new Set();
    m.poses.forEach((p, i) => {
      const onde = `poses[${i}]`;
      campos(p, onde, ['tempo', 'corpo', 'cadeias', 'giros', 'contatos', 'interpolacao'], ['tempo']);
      numero(p.tempo, `${onde}.tempo`, { min: 0 });
      if (i === 0 && p.tempo !== 0) recusar(`a primeira pose deve ter tempo 0; veio ${p.tempo}`);
      if (i && p.tempo <= m.poses[i - 1].tempo) recusar(`${onde}.tempo (${p.tempo}) não vem depois da anterior (${m.poses[i - 1].tempo})`);
      if (p.interpolacao !== undefined && !INTERPOLACOES.includes(p.interpolacao)) recusar(`${onde}.interpolacao "${p.interpolacao}" não existe; use ${INTERPOLACOES.join(', ')}`);
      if (p.corpo !== undefined) {
        campos(p.corpo, `${onde}.corpo`, ['posicao', 'giro']);
        if (p.corpo.posicao !== undefined) vetor(p.corpo.posicao, `${onde}.corpo.posicao`);
        if (p.corpo.giro !== undefined) girosDoOsso(p.corpo.giro, raiz, `${onde}.corpo.giro`, numero);
      }
      if (p.cadeias !== undefined && !ehObjeto(p.cadeias)) recusar(`${onde}.cadeias deve ser um objeto`);
      for (const [n, c] of Object.entries(p.cadeias ?? {})) {
        existe(n, new Set(Object.keys(cadeias)), 'a cadeia', `${onde}.cadeias`);
        if (cadeias[n].ossos.length === 1) recusar(`${onde}: a cadeia "${n}" tem 1 osso e não aceita alvo`);
        campos(c, `${onde}.cadeias.${n}`, ['alvo', 'orientacao', 'dobra']);
        for (const k of ['alvo', 'orientacao', 'dobra']) if (c[k] !== undefined) vetor(c[k], `${onde}.cadeias.${n}.${k}`);
        usadas.add(n);
      }
      if (p.giros !== undefined) { giros(p.giros, `${onde}.giros`, numero); Object.keys(p.giros).forEach((o) => comGiro.add(o)); }
      if (p.contatos !== undefined) {
        lista(p.contatos, `${onde}.contatos`);
        p.contatos.forEach((c, j) => {
          const aqui = `${onde}.contatos[${j}]`;
          campos(c, aqui, ['apoio', 'ponto', 'superficie', 'arrasta'], ['apoio', 'ponto']);
          existe(c.apoio, new Set(Object.keys(apoios)), 'o apoio', aqui);
          existe(c.ponto, new Set(Object.keys(apoios[c.apoio].pontos)), 'o ponto', aqui);
          if (c.superficie !== undefined && c.superficie !== 'chao') recusar(`${aqui}.superficie "${c.superficie}" não existe; só "chao"`);
          if (c.arrasta !== undefined) booleano(c.arrasta, `${aqui}.arrasta`);
        });
      }
    });
    semCadeiaResolvida(usadas, comGiro);
  }
  comuns(m, ossos, cadeias, duracaoDoMovimento(m));
  return m;
}

/* O clipe tem uma conferência só, a do núcleo, que o exportador também usa. */
export { validarClipe };
