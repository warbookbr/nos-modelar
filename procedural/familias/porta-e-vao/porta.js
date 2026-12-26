/* porta.js — dos parâmetros da família às partes da folha ou do marco, em milímetro: x para a direita de quem olha a frente, y para cima e z para a
   frente. A origem é a da peça do jogo, que gira ou corre a folha por ela: a folha diz onde fica com `centro` (x do meio), `base` (y de baixo) e `recuo`
   (z de trás); o marco de guarnição fica no meio da parede, e o marco de moldura encosta na parede em z = 0. Cada parte é `{ nome, liso, vertices, faces }`.

   O que cada parâmetro quer dizer na folha e no marco:
   - `espessura`: a do corpo da folha; no marco de guarnição, a da parede; no de moldura, quanto a moldura salta da parede.
   - `montante`: a largura do montante (no visor, a do lado do puxador), da guarnição ou da moldura.
   - `travessa`: a altura da travessa de cima, da guarnição de cima ou da verga.
   - `rodape`: a altura da travessa de baixo (no visor, o painel de baixo inteiro) ou da soleira.
   - `travessaDoMeio` e `alturaDoMeio`: a travessa (ou faixa, ou travessa da bandeira) e a altura da face de baixo dela a partir da base.
   - `ripas` e `ripasDeitadas`: a grade sobre o enchimento de cima; na folha lisa, `ripasDeitadas` são os frisos.
   - `larguraDoVisor`: a do visor, ou a da faixa de cortina da folha toda de vidro.
   - `saliencia`: quanto o puxador salta de cada face; no marco de guarnição, a espessura da guarnição.
   - `recuo`: o z de trás da folha; no marco de moldura, a profundidade da soleira.
   - `batente` e `sobreposicao`: a espessura do batente e quanto ele entra atrás da guarnição. `aba`: quanto a soleira passa da moldura. */
import { caixa, torneado } from '../estofado/formas.js';

export const LISO = Object.freeze({ caixa: 20, torneado: 50 });
const RIPA = 22; const FUNDO_DA_RIPA = 6;

const parte = (nome, limites, chanfro = 0) => ({ nome, liso: LISO.caixa, ...caixa(limites, chanfro) });

/* O puxador redondo é o torneado em pé deitado para a frente: trocar y por z inverte o lado das faces, que voltam a apontar para fora. */
function redondo(nome, x, y, z0, z1) {
  const M = torneado([[32, z0], [32, z1]], [x, y], 14);
  return { nome, liso: LISO.torneado, vertices: M.vertices.map(([a, b, c]) => [a, c, b]), faces: M.faces.map(([a, b, c]) => [a, c, b]) };
}

/* o que a folha tem: o lado do puxador (`s`), as bordas, a base e as faces do corpo */
function lugarDaFolha(p) {
  const comPuxadorNasDuas = ['redondo', 'chapa', 'comprido'].includes(p.puxador);
  const za = p.recuo + (comPuxadorNasDuas ? p.saliencia : 0);
  return { s: p.lado === 'esquerda' ? -1 : 1, xa: p.centro - p.largura / 2, xb: p.centro + p.largura / 2, y0: p.base, y1: p.base + p.altura, za, zb: za + p.espessura, zm: za + p.espessura / 2 };
}

function puxadores(p, L) {
  const { s, xa, xb, y0, za, zb } = L; const y = y0 + p.alturaDoPuxador; const fora = zb + p.saliencia; const atras = za - p.saliencia;
  const nasDuas = (nome, x0, x1, ya, yb, frente, tras) => [parte(frente, [x0, x1, ya, yb, zb, fora]), parte(tras, [x0, x1, ya, yb, atras, za])];
  if (p.puxador === 'redondo') {
    const x = (s < 0 ? xa : xb) - s * (p.montante / 2 + 15);
    return [redondo('puxadorFrente', x, y, zb, fora), redondo('puxadorTras', x, y, atras, za)];
  }
  if (p.puxador === 'chapa') return [['A', xa + p.montante / 2], ['B', xb - p.montante / 2]].flatMap(([nome, x]) => nasDuas(nome, x - 13, x + 13, y - 120, y + 120, `puxador${nome}Frente`, `puxador${nome}Tras`));
  if (p.puxador === 'comprido') { const x = (s < 0 ? xa : xb) - s * 60; return nasDuas('', x - 15, x + 15, y - 150, y + 150, 'puxador', 'puxadorT'); }
  if (p.puxador === 'barra') {
    const x = p.centro + s * (p.largura / 2 - p.montante + 75);
    return [
      ...[y - 185, y + 175].map((yy, i) => parte(`apoio${i}`, [x - 15, x + 15, yy, yy + 30, zb, zb + 20])),
      parte('barra', [x - 20, x + 20, y - 235, y + 235, zb + 20, zb + 34]),
    ];
  }
  return [];
}

/* a folha de tábuas, com um friso rebaixado entre cada duas */
function lisa(p) {
  const L = lugarDaFolha(p); const { xa, xb, y0, y1, za, zb } = L; const n = p.ripasDeitadas; const passo = p.altura / (n + 1); const partes = [];
  const frisos = Array.from({ length: n }, (_, k) => y0 + (k + 1) * passo - 20);
  for (let k = 0; k <= n; k += 1) partes.push(parte(`tabua${k}`, [xa, xb, k ? frisos[k - 1] + 12 : y0, k < n ? frisos[k] : y1, za, zb]));
  frisos.forEach((y, k) => partes.push(parte(`friso${k}`, [xa, xb, y, y + 12, za + 3, zb - 3])));
  return [...partes, ...puxadores(p, L)];
}

/* a grade de ripas sobre um enchimento de espessura `e`, igual nas duas faces; a ripa em pé é cortada nos cruzamentos */
function grade(p, [x0, x1, y0, y1], zm, e) {
  const partes = []; const n = p.ripas; const m = p.ripasDeitadas; const r = RIPA / 2;
  const xs = Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + 1) / (n + 1)); const ys = Array.from({ length: m }, (_, j) => y0 + (y1 - y0) * (j + 1) / (m + 1));
  const cortes = [y0, ...ys.flatMap((y) => [y - r, y + r]), y1];
  for (const [lado, z0, z1] of [['Frente', zm + e / 2, zm + e / 2 + FUNDO_DA_RIPA], ['Tras', zm - e / 2 - FUNDO_DA_RIPA, zm - e / 2]]) {
    ys.forEach((y, j) => partes.push(parte(`ripa${lado}Deitada${j + 1}`, [x0, x1, y - r, y + r, z0, z1])));
    let k = 0;
    for (const x of xs) for (let j = 0; j <= m; j += 1) { k += 1; partes.push(parte(m ? `ripa${lado}EmPe${k}` : `ripa${lado}${k}`, [x - r, x + r, cortes[2 * j], cortes[2 * j + 1], z0, z1])); }
  }
  return partes;
}

/* a folha de quadro: montantes, travessas, enchimentos e grade. O enchimento dá o nome das partes, como na peça do jogo de cada tipo. */
function quadro(p) {
  const L = lugarDaFolha(p); const { s, xa, xb, y0, y1, za, zb, zm } = L; const m = p.montante;
  const [xi, xf] = [xa + m, xb - m]; const meio = p.travessaDoMeio > 0; const ym = y0 + p.alturaDoMeio; const yp = meio ? ym + p.travessaDoMeio : y0 + p.rodape; const yq = y1 - p.travessa;
  const vidro = p.enchimento === 'vidro'; const corpo = (nome, x0, x1, ya, yb) => parte(nome, [x0, x1, ya, yb, za, zb]);
  const pano = (nome, x0, x1, ya, yb, e) => parte(nome, [x0, x1, ya, yb, zm - e / 2, zm + e / 2]);
  const partes = [];
  if (vidro && !meio) {
    /* folha toda de vidro: as travessas vão de ponta a ponta, e os montantes entre elas */
    if (p.rodape) partes.push(corpo('quadroBase', xa, xb, y0, y0 + p.rodape));
    partes.push(corpo('quadroTopo', xa, xb, yq, y1), corpo('quadroA', xa, xi, yp, yq), corpo('quadroB', xf, xb, yp, yq));
    const v = p.larguraDoVisor;
    if (!v) partes.push(pano('vidro', xi, xf, yp, yq, 6));
    else {
      /* a faixa de cortina fica do lado oposto ao do puxador */
      const corte = s < 0 ? xf - v : xi + v; const [claro, cortina] = s < 0 ? [[xi, corte], [corte, xf]] : [[corte, xf], [xi, corte]];
      partes.push(pano('vidroClaro', ...claro, yp, yq, 6), pano('vidroCortina', ...cortina, yp, yq, 6));
    }
  } else {
    const [a, b] = vidro ? ['ladoA', 'ladoB'] : p.enchimento === 'papel' ? ['montanteEsq', 'montanteDir'] : ['montanteA', 'montanteB'];
    partes.push(corpo(a, xa, xi, y0, y1), corpo(b, xf, xb, y0, y1), corpo(vidro ? 'topo' : 'travessaTopo', xi, xf, yq, y1));
    if (p.rodape) partes.push(corpo(vidro ? 'base' : 'travessaBase', xi, xf, y0, y0 + p.rodape));
    /* a faixa sobre o vidro é rebaixada; a travessa de madeira tem a espessura do corpo */
    if (meio) partes.push(vidro ? parte('faixa', [xi, xf, ym, yp, za + 6, zb - 6]) : corpo('travessaMeio', xi, xf, ym, yp));
    if (vidro) partes.push(pano('vidroBaixo', xi, xf, y0 + p.rodape, ym, 6), pano('vidroAlto', xi, xf, yp, yq, 6));
    else partes.push(pano('painel', xi, xf, y0 + p.rodape, ym, 10), pano(p.enchimento === 'papel' ? 'papel' : 'vidro', xi, xf, yp, yq, 4));
  }
  return [...partes, ...grade(p, [xi, xf, yp, yq], zm, vidro ? 6 : 4), ...puxadores(p, L)];
}

/* a folha cega de hospital, com o visor do lado do puxador, a chapa de baixo e a faixa de cor */
function visor(p) {
  const L = lugarDaFolha(p); const { s, xa, xb, y0, y1, za, zb, zm } = L; const [ya, yb] = [y0 + p.rodape, y1 - p.travessa];
  const fora = p.centro + s * (p.largura / 2 - p.montante); const dentro = fora - s * p.larguraDoVisor; const [v0, v1] = [Math.min(fora, dentro), Math.max(fora, dentro)];
  const oposto = s > 0 ? [xa + 10, v0 - 10] : [v1 + 10, xb - 10];
  return [
    parte('folha', [xa, xb, y0, ya, za, zb]), parte('alto', [xa, xb, yb, y1, za, zb]), parte('ladoE', [xa, v0, ya, yb, za, zb]), parte('ladoD', [v1, xb, ya, yb, za, zb]),
    parte('vidro', [v0, v1, ya, yb, zm - 3, zm + 3]),
    parte('chapa', [xa + 10, xb - 10, y0 + 40, y0 + 300, zb, zb + 3]), parte('faixa', [...oposto, y0 + 1100, y0 + 1180, zb, zb + 3]),
    ...puxadores(p, L),
  ];
}

/* o marco no meio da parede: o batente dentro dela e a guarnição nas duas faces */
function guarnicao(p) {
  const h = p.largura / 2; const w = p.espessura / 2; const e = p.saliencia; const gi = h - p.montante; const ya = p.altura - p.travessa;
  const fora = gi + p.sobreposicao; const dentro = fora - p.batente; const topo = ya + p.sobreposicao; const c = p.chanfro; const partes = [];
  if (p.rodape) partes.push(parte('soleira', [-dentro, dentro, 0, p.rodape, -w, w]));
  const [je, jd, jt] = c ? ['marcoEsq', 'marcoDir', 'marcoTopo'] : ['dentro0', 'dentro1', 'topoD'];
  partes.push(parte(je, [-fora, -dentro, 0, topo - p.batente, -w, w]), parte(jd, [dentro, fora, 0, topo - p.batente, -w, w]), parte(jt, [-fora, fora, topo - p.batente, topo, -w, w]));
  for (const [lado, sufixo, z0, z1] of [['Frente', '', w, w + e], ['Tras', 'T', -w - e, -w]]) {
    const [ge, gd, gt] = c ? [`guarnicao${lado}Esq`, `guarnicao${lado}Dir`, `guarnicao${lado}Topo`] : [`lado${sufixo}0`, `lado${sufixo}1`, `topo${sufixo}`];
    partes.push(parte(ge, [-h, -gi, 0, ya, z0, z1], c), parte(gd, [gi, h, 0, ya, z0, z1], c), parte(gt, [-h, h, ya, p.altura, z0, z1], c));
  }
  return partes;
}

/* o marco de porta de fora, encostado na parede: soleira, moldura saliente e, com a travessa do meio, a bandeira de vidro */
function moldura(p) {
  const h = p.largura / 2; const xi = h - p.montante; const c = p.chanfro; const d = p.espessura; const yv = p.altura - p.travessa; const bandeira = p.travessaDoMeio > 0;
  const partes = [
    parte('soleira', [-h - p.aba, h + p.aba, 0, p.rodape, 0, p.recuo], 8),
    parte(c ? 'molduraEsq' : 'ladoEsq', [-h, -xi, p.rodape, p.altura, 0, d], c),
    parte(c ? 'molduraDir' : 'ladoDir', [xi, h, p.rodape, p.altura, 0, d], c),
    parte(c && !bandeira ? 'molduraTopo' : 'verga', [-xi, xi, yv, p.altura, 0, d], c),
  ];
  if (bandeira) {
    const yt = p.alturaDoMeio + p.travessaDoMeio;
    partes.push(parte(c ? 'travessaBandeira' : 'trilho', [-xi, xi, p.alturaDoMeio, yt, 0, d - 10], Math.max(0, c - 2)));
    partes.push(parte(c ? 'vidroBandeira' : 'vidro', [-xi, xi, yt, yv, c ? 0 : 10, c ? 12 : 18]));
  }
  return partes;
}

const MODELOS = { 'folha-lisa': lisa, 'folha-quadro': quadro, 'folha-visor': visor, 'marco-guarnicao': guarnicao, 'marco-moldura': moldura };
const guardados = new Map();
/** As partes da folha ou do marco, pelos parâmetros completos da família. A receita, a semente e a exportação pedem a mesma, e a última fica guardada. */
export function porta(p) {
  const chave = JSON.stringify(p);
  if (!guardados.has(chave)) { if (guardados.size >= 16) guardados.delete(guardados.keys().next().value); guardados.set(chave, MODELOS[p.modelo](p)); }
  return guardados.get(chave);
}
