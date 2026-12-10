/* contornos-da-prancha — lê o ESPEC de uma prancha (`*.prancha.mjs`) e devolve cada camada como polilinha em milímetro no plano da vista
 * (lateral [z, y]; planta [z, x]; frontal e traseira [x, y]; topo [x, z]), com os filetes resolvidos pela mesma geometria do motor de prancha.
 * A receita importa o contorno pelo nome da camada (`arcoDianteiro`, `vidroDaPorta`, `paraBrisaETeto`...) em vez de copiar números.
 * Opções: `escala` (fator sobre todas as coordenadas) ou `comprimento` (mm; a escala sai de comprimento / ESPEC.envelope.comprimento) e `deslocamento` ([a, b], somado depois da escala).
 * Camada fechada sai sem o ponto final repetido: o anel se fecha sozinho. */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import * as G from '../tools/modelar/prancha/prancha-geometria.mjs';

export function amostrarCamada(c) {
  const op = { fechado: Boolean(c.fechado) };
  switch (c.tipo) {
    case 'circulo': return G.circulo(c.centro, c.raio);
    case 'arco': return G.arcoSuperior(c.centro, c.raio);
    case 'poli': return G.poli(c.pts, op);
    case 'suave': return G.suave(c.pts, op);
    default: return G.filete(c.pts, op);
  }
}

const igual = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;

/** contornosDaPrancha(espec, { escala, comprimento, deslocamento, vista }) -> Map nome -> { nome, vista, classe, contorno, fechado, tipo, pts } (pts em mm) */
export function contornosDaPrancha(espec, { escala, comprimento, deslocamento = [0, 0], vista } = {}) {
  const k = escala ?? (comprimento ? comprimento / espec.envelope.comprimento : 1);
  const mapa = new Map();
  for (const c of espec.camadas) {
    if (vista && c.vista !== vista) continue;
    if (!c.nome) continue;
    let pts = amostrarCamada(c).map(([a, b]) => [a * k + deslocamento[0], b * k + deslocamento[1]]);
    if (c.fechado && pts.length > 2 && igual(pts[0], pts[pts.length - 1])) pts = pts.slice(0, -1);
    if (mapa.has(c.nome)) throw new Error(`camada repetida na prancha: ${c.nome}`);
    mapa.set(c.nome, { nome: c.nome, vista: c.vista, classe: c.classe ?? (c.contorno ? 'contorno' : 'painel'), contorno: Boolean(c.contorno), fechado: Boolean(c.fechado) || c.tipo === 'circulo', tipo: c.tipo, pts });
  }
  return mapa;
}

/** O contorno de uma camada pelo nome. */
export function contornoDe(mapa, nome) {
  const c = mapa.get(nome);
  if (!c) throw new Error(`a prancha não tem a camada '${nome}' (tem: ${[...mapa.keys()].join(', ')})`);
  return c.pts;
}

/** Importa o ESPEC de um arquivo `.prancha.mjs`. */
export async function carregarPrancha(arquivo) {
  const mod = await import(pathToFileURL(resolve(arquivo)).href);
  if (!mod.ESPEC) throw new Error(`${arquivo} não exporta ESPEC`);
  return mod.ESPEC;
}

/* ---------- o anel da silhueta ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Os valores da segunda coordenada onde a reta (primeira coordenada = c) corta o anel fechado. */
export function cortesDoAnel(anel, c) {
  const ys = [];
  for (let i = 0; i < anel.length; i += 1) {
    const a = anel[i], b = anel[(i + 1) % anel.length];
    if ((a[0] - c) * (b[0] - c) > 0 || a[0] === b[0]) continue;
    ys.push(a[1] + ((b[1] - a[1]) * (c - a[0])) / (b[0] - a[0]));
  }
  return ys;
}

/** Encadeia camadas ({ nome, pts }) pelas pontas mais próximas e devolve a lista na ordem em que encaixam (cada uma virada, se preciso). */
export function encadearCamadas(camadas) {
  const rest = camadas.map((c) => ({ nome: c.nome, pts: c.pts.slice() }));
  const ordem = [rest.shift()];
  while (rest.length) {
    const fim = ordem[ordem.length - 1].pts.at(-1);
    let melhor = 0, rev = false, d = Infinity;
    rest.forEach((c, i) => {
      const d0 = dist(fim, c.pts[0]), d1 = dist(fim, c.pts.at(-1));
      if (d0 < d) { d = d0; melhor = i; rev = false; }
      if (d1 < d) { d = d1; melhor = i; rev = true; }
    });
    const [c] = rest.splice(melhor, 1);
    if (rev) c.pts.reverse();
    ordem.push(c);
  }
  return ordem;
}

/** O anel da silhueta lateral: as camadas `contorno: true` encadeadas. Com `semArcos`, cada camada `arco*` sai e as pontas vizinhas se ligam em reta (a chapa sem o recorte do arco). */
export function anelDaSilhueta(mapa, { semArcos = false } = {}) {
  const cs = [...mapa.values()].filter((c) => c.contorno && !(semArcos && /^arco/.test(c.nome)));
  return encadearCamadas(cs).flatMap((c) => c.pts);
}
