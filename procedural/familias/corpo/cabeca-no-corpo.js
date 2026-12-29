/* cabeca-no-corpo.js — o corpo de um perfil inteiro: os tubos de `tubos.js` até o pescoço, com a cabeça de `cabeca.js` costurada ponto a ponto no último anel
   deles. No corpo em partes rígidas a cabeça é uma peça fechada, a da versão de longe. O perfil diz o rosto em `rosto`; sem ele, o corpo é só dos tubos. */
import { cabeca, completar } from './cabeca.js';
import { recuarBeiras } from './beiras-da-imagem.js';
import { mapaDaImagem, usarGerador } from './mapa-da-imagem.js';
import { conferirPele } from './medidas.js';
import { conferirRosto } from './medidas-do-rosto.js';
import { corpoContinuo, defeitoDasOpcoes, corpoRigido, limitarPesos } from './tubos.js';

/* a última seção do tronco que fica: a do meio do pescoço, 40 mm abaixo do pivô da cabeça */
const atePescoco = (secoes) => secoes.findLastIndex((s) => s.osso === 'pescoco') + 1;
/* a largura do pescoço é do rosto: a seção de cima fica com ela, e a da base muda pela metade */
function semCabeca(perfil) {
  const { largura } = completar(perfil.rosto).pescoco; return { ...perfil, tubos: perfil.tubos.map((t) => {
    if (t.id !== 'tronco') return t; const n = atePescoco(t.secoes), k = largura / 2 / t.secoes[n - 1].largura;
    return { ...t, secoes: t.secoes.slice(0, n).map((q, i) => { if (q.osso !== 'pescoco') return q; const e = i === n - 1 ? k : (1 + k) / 2; return { ...q, largura: q.largura * e, frente: q.frente * Math.sqrt(e), tras: q.tras * Math.sqrt(e) }; }) };
  }) };
}
/* O perfil visto de longe: sem as seções e os tubos marcados com `soPerto`, com as pintas e as feridas nos anéis que ficam. */
function deLonge(perfil) {
  return { ...perfil, tubos: perfil.tubos.filter((t) => !t.soPerto).map(({ dePerto: _, ...t }) => {
    const nova = (i) => t.secoes.slice(0, i).filter((q) => !q.soPerto).length; const muda = (l) => l?.map((q) => ({ ...q, aneis: [nova(q.aneis[0]), Math.max(nova(q.aneis[0]) + 1, nova(q.aneis[1]))] }));
    /* o trecho da ferida que perdeu um anel é outro, e `meio` a leva para perto de onde ela estava. Abrir o trecho até o anel de antes tiraria o da panturrilha, e o joelho perde volume */
    const ferida = (f) => { const [a, b] = f.aneis.map((i) => t.secoes[i]), perdeu = (a.soPerto || b.soPerto) && a.osso === b.osso; return { ...muda([f])[0], ...(perdeu ? { meio: { osso: a.osso, em: (a.em + b.em) / 2 } } : {}) }; };
    const janela = t.inicio?.janela; const inicio = janela?.boca?.laco?.soPerto ? { ...t.inicio, janela: { ...janela, boca: { ...janela.boca, laco: undefined } } } : t.inicio;
    return { ...t, ...(inicio ? { inicio } : {}), secoes: t.secoes.filter((q) => !q.soPerto), ...(t.pintas ? { pintas: muda(t.pintas) } : {}), ...(t.feridas ? { feridas: t.feridas.map(ferida) } : {}) };
  }) };
}
/* O perfil visto de perto: o tubo que diz em `dePerto` outro desenho de si é trocado por ele. A versão de longe e o corpo em partes ficam com o de fora. */
function dePerto(perfil) {
  const recusa = perfil.tubos.find((t) => t.dePerto?.recusa); if (recusa) throw new Error(`corpo: o tubo '${recusa.id}' não tem desenho de perto: ${recusa.dePerto.recusa}`);
  return perfil.tubos.some((t) => t.dePerto) ? { ...perfil, tubos: perfil.tubos.map((t) => t.dePerto ?? t) } : perfil;
}
const degrau = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
/* A faixa em que o peso passa do pescoço para a cabeça, em milímetro a partir do pivô dela: o centro, a meia altura e quanto a frente troca mais embaixo que o lado, porque
   a garganta fica entre o pescoço e o queixo, que é só da cabeça. Com a faixa no pivô, a pele sob o queixo esticava 2,2 vezes com a cabeça girada. */
const TROCA = Object.freeze({ centro: -10, meia: 50, frente: 20, raio: 65 });
/* o pescoço largo esticava além do teto com a cabeça girada, e a faixa mais baixa resolve; baixa demais, ela faz o queixo caído entrar no peito. A faixa desce de
   uma à outra conforme a largura que a base do pescoço tem depois da compleição, em mm, e não a do rosto, que não sabe do pescoço engrossado pela região */
const NO_LARGO = Object.freeze({ centro: -20, frente: 30, de: 71, ate: 90 });
const larguraDaBase = (perfil) => { const { secoes } = semCabeca(perfil).tubos.find((t) => t.id === 'tronco'); return secoes.find((s) => s.osso === 'pescoco').largura; };
const faixaDoPescoco = (largura) => { const t = Math.max(0, Math.min(1, (largura - NO_LARGO.de) / (NO_LARGO.ate - NO_LARGO.de))); return { ...TROCA, centro: TROCA.centro + (NO_LARGO.centro - TROCA.centro) * t, frente: TROCA.frente + (NO_LARGO.frente - TROCA.frente) * t }; };
const daCabeca = (p, pivo, f) => degrau((p[1] - pivo - f.centro + f.frente * Math.max(-1, Math.min(1, p[2] / f.raio)) + f.meia) / (2 * f.meia));
/* até onde o sombreado é macio, em graus: o plano do rosto e a massa do cabelo aparecem, e o corpo segue redondo */
export const VINCO = Object.freeze({ corpo: 62, cabelo: 28 });
const vincoDaCabeca = (C, i) => (['cabelo', 'mecha'].includes(C.zonas[i]) ? VINCO.cabelo : C.medidas.vinco);

/* `detalhe` e `troca` são da cabeça, e o gerador dos tubos recusa o que não é dele */
function semDaCabeca({ detalhe: _, troca, ...doTubo }) {
  const estranho = Object.keys(troca ?? {}).find((c) => !Object.hasOwn(TROCA, c) || !Number.isFinite(troca[c])); if (estranho) throw new Error(`corpo: troca.${estranho} é ${troca[estranho]}; a troca do pescoço leva números em ${Object.keys(TROCA).join(', ')}`);
  return doTubo;
}
function comCabeca(perfil, esqueleto, opcoes) {
  const corpo = corpoContinuo(semCabeca(perfil), esqueleto, semDaCabeca(opcoes)); const anel = corpo.aneis.filter((a) => a.tubo === 'tronco').at(-1); const noAnel = new Set(anel.vs);
  /* a tampa do pescoço é o vértice que só toca o anel */
  const vizinhos = corpo.vertices.map(() => new Set()); for (const f of corpo.faces) for (const a of f) for (const b of f) if (a !== b) vizinhos[a].add(b);
  const tampa = vizinhos.findIndex((v) => v.size === noAnel.size && [...v].every((x) => noAnel.has(x))); const tira = (v) => (v > tampa ? v - 1 : v); const fica = corpo.faces.map((f) => !f.includes(tampa));
  const m = {
    vertices: corpo.vertices.filter((_, i) => i !== tampa), pesos: corpo.pesos.filter((_, i) => i !== tampa), faces: corpo.faces.filter((_, i) => fica[i]).map((f) => f.map(tira)), zonas: corpo.zonas.filter((_, i) => fica[i]),
    ossosDasFaces: corpo.ossosDasFaces.filter((_, i) => fica[i]), vincos: corpo.faces.map((_, i) => corpo.vincos?.[i] ?? VINCO.corpo).filter((_, i) => fica[i]), ...(corpo.cantos ? { cantos: corpo.cantos.filter((_, i) => fica[i]) } : {}), aneis: corpo.aneis.map((a) => ({ ...a, vs: a.vs.map(tira), ...(a.ponta === undefined ? {} : { ponta: tira(a.ponta) }) })),
  };
  const C = cabeca(perfil.rosto, anel.vs.map((v) => corpo.vertices[v]), opcoes); const costura = anel.vs.map(tira), de = m.vertices.length - 16, novo = (v) => (v < 16 ? costura[v] : v + de);
  const pivo = esqueleto.ossos.find((o) => o.nome === 'cabeca').pivo[1] * 1000, ordem = new Map(esqueleto.ossos.map((o, i) => [o.nome, i])), doPescoco = new Set(C.pescoco);
  /* `troca` nas opções muda a faixa: é com que o teste planta a de antes */
  const faixa = { ...faixaDoPescoco(larguraDaBase(perfil)), ...opcoes.troca }; const troca = (p) => { const u = daCabeca(p, pivo, faixa); return limitarPesos(new Map([['pescoco', 1 - u], ['cabeca', u]].filter(([, w]) => w > 0)), opcoes.ossosPorVertice ?? 2, ordem); };
  m.pesos = m.pesos.map((q, v) => ([...q.keys()].every((n) => n === 'pescoco' || n === 'cabeca') ? troca(m.vertices[v]) : q));
  C.vertices.slice(16).forEach((p, i) => {
    m.vertices.push(p); m.pesos.push(doPescoco.has(i + 16) ? troca(p) : new Map([['cabeca', 1]]));
  });
  m.cantos?.push(...C.cantos); C.faces.forEach((f, i) => { m.faces.push(f.map(novo)); m.zonas.push(C.zonas[i]); m.ossosDasFaces.push(null); m.vincos.push(vincoDaCabeca(C, i)); });
  m.aneis.splice(m.aneis.findLastIndex((a) => a.tubo === 'tronco') + 1, 0, { tubo: 'tronco', s: anel.s + 32, osso: 'cabeca', vs: C.pescoco.map(novo) });
  m.nomes = new Map([...C.nomes].map(([n, v]) => [n, novo(v)])); conferirPele(m, esqueleto); conferirRosto(m); return m;
}

/**
 * O corpo contínuo de um perfil, no formato de `tubos.js`, com `vincos`, o ângulo de sombreado de cada face, e `nomes`, os pontos do rosto. Com `imagem`, leva também
 * `cantos`, três [u, v] por face, e `ilhas`, o nome da ilha de cada uma; os vértices, as faces e os pesos são os mesmos.
 */
export function corpoDoPerfil(inteiro, esqueleto, { imagem = false, ...opcoes } = {}) {
  if (!imagem) return semImagem(inteiro, esqueleto, opcoes); if (opcoes.detalhe === 'longe') throw new Error(`corpo: ${SO_DE_PERTO}`); if (!inteiro.rosto) throw new Error('corpo: o perfil sem rosto não tem lugar na imagem');
  const mapa = mapaDaImagem(), m = semImagem(inteiro, esqueleto, { ...opcoes, mapa }); const sem = m.cantos.findIndex((c) => !c || c.some((p) => !p)); if (sem >= 0) throw new Error(`corpo: a face ${sem}, da zona '${m.zonas[sem]}', ficou sem lugar na imagem`);
  const ilhas = m.cantos.map((c) => mapa.ilhaDe(c[0]));
  return { ...m, ilhas, cantos: recuarBeiras({ ...m, ilhas }) };
}
/** Por que o corpo de longe e o em partes não levam imagem: a mais de 10 m bastam as cores lisas, e um segundo molde seria outra pintura a manter. */
export const SO_DE_PERTO = 'a imagem é só do corpo contínuo visto de perto; o de longe e o em partes saem com a cor lisa de cada zona';
usarGerador((perfil, mapa) => semImagem(perfil, perfil.esqueleto, { mapa }));
function conferirDetalhe(detalhe, resto = {}) {
  const defeito = defeitoDasOpcoes({ detalhe, ...resto }, ['detalhe']); if (defeito) throw new Error(`corpo: ${defeito}`);
}
function semImagem(inteiro, esqueleto, { detalhe = 'perto', ...resto }) {
  conferirDetalhe(detalhe); const longe = detalhe === 'longe', perfil = longe ? deLonge(inteiro) : dePerto(inteiro), opcoes = { ...resto, feridasPintadas: longe };
  if (perfil.rosto) return comCabeca(perfil, esqueleto, { ...opcoes, detalhe }); const m = corpoContinuo(perfil, esqueleto, opcoes); return { ...m, vincos: m.faces.map((_, i) => m.vincos?.[i] ?? VINCO.corpo) };
}

/** O corpo em partes rígidas de um perfil. De perto a cabeça é a da malha própria, na versão de longe dela; de longe, é o trecho do tubo. */
export function corpoRigidoDoPerfil(perfil, esqueleto, { detalhe = 'perto', ...resto } = {}) {
  conferirDetalhe(detalhe, resto);
  const m = corpoRigido(perfil, esqueleto); if (!perfil.rosto || detalhe === 'longe') return { ...m, vincos: m.faces.map(() => VINCO.corpo) };
  const fica = m.faces.map((_, i) => m.ossosDasFaces[i] !== 'cabeca'), usa = new Set(m.faces.filter((_, i) => fica[i]).flat()), novo = new Map(); m.vertices.forEach((_, v) => { if (usa.has(v)) novo.set(v, novo.size); });
  const r = { vertices: m.vertices.filter((_, v) => usa.has(v)), pesos: m.pesos.filter((_, v) => usa.has(v)), faces: m.faces.filter((_, i) => fica[i]).map((f) => f.map((v) => novo.get(v))), zonas: m.zonas.filter((_, i) => fica[i]), ossosDasFaces: m.ossosDasFaces.filter((_, i) => fica[i]), aneis: [] };
  r.vincos = r.faces.map(() => VINCO.corpo); const tubos = corpoContinuo(semCabeca(perfil), esqueleto, {}); const anel = tubos.aneis.filter((a) => a.tubo === 'tronco').at(-1).vs.map((v) => tubos.vertices[v]); const C = cabeca(perfil.rosto, anel, { detalhe: 'longe' }), de = r.vertices.length;
  const poe = (f, zona, vinco) => { r.faces.push(f); r.zonas.push(zona); r.ossosDasFaces.push('cabeca'); r.vincos.push(vinco); }; C.vertices.forEach((p) => { r.vertices.push(p); r.pesos.push(new Map([['cabeca', 1]])); }); C.faces.forEach((f, i) => poe(f.map((v) => v + de), C.zonas[i], vincoDaCabeca(C, i)));
  for (let k = 1; k + 1 < 16; k += 1) poe([de, de + k + 1, de + k], 'pele', C.medidas.vinco); conferirPele(r, esqueleto, { encaixes: true }); return r;
}
