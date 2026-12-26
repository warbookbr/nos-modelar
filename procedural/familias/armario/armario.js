/* armario.js — dos parâmetros da família às partes do móvel, em milímetro: x na largura, com o meio em zero, y para cima, com o chão (ou a parte de baixo
   do móvel suspenso) em zero, e z das costas (zero) para a frente. Cada parte é `{ nome, vertices, faces }`, uma malha fechada; as partes só se encostam.

   O móvel tem a base (rodapé, pés ou fio de luz), o corpo repartido em até três faixas empilhadas e o tampo. A faixa lisa, de portas ou de gavetas tem um
   bloco maciço atrás, com as frentes finas aplicadas; a faixa aberta ou de vidro é uma caixa de tábuas. Na porta de correr o móvel ganha moldura: laterais e
   base até a frente, o bloco (`miolo`) recuado e as folhas em dois trilhos. Não há corrediça, dobradiça nem interior de gaveta. */
import { caixa, torneado, volume } from '../estofado/formas.js';

export const FAIXAS_FECHADAS = ['lisa', 'portas', 'gavetas'];
export const FOLGA_MAXIMA = 12;
export const COSTAS = 20;
export const SOBREPOSICAO = 50;
const ENTRE_TRILHOS = 14;

/** A espessura das laterais e das prateleiras acompanha a do tampo; sem tampo, ou com um bloco grosso no alto, é de 25 mm. */
export const chapaDe = ({ espessuraDoTampo: e }) => (e >= 18 && e <= 60 ? e : 25);

/** As faixas presentes, de baixo para cima, com o começo e o fim de cada uma. A última presente toma o que sobra do corpo. */
export function faixasDe(p) {
  const presentes = [1, 2, 3].filter((i) => p[`tipo${i}`] !== 'nenhuma');
  let y = p.alturaDaBase;
  return presentes.map((i, k) => {
    const de = y; y = k === presentes.length - 1 ? p.altura - p.espessuraDoTampo : de + p[`altura${i}`];
    return { tipo: p[`tipo${i}`], colunas: p[`colunas${i}`], linhas: p[`linhas${i}`], de, ate: y, fechada: FAIXAS_FECHADAS.includes(p[`tipo${i}`]) };
  });
}

/* `m` vira do avesso a malha espelhada, para o volume continuar positivo */
const paraFora = (M) => (volume(M) < 0 ? { ...M, faces: M.faces.map(([a, b, c]) => [a, c, b]) } : M);
/* o botão: um cilindro de doze lados deitado, do plano z0 ao z1 */
function botao(x, y, raio, z0, z1) {
  const { vertices, faces } = torneado([[raio, z0], [raio, z1]], [x, 0], 12);
  return paraFora({ vertices: vertices.map(([a, b, c]) => [a, y + c, b]), faces });
}
/* a alça: uma barra em U, vista de cima, com as duas pontas na frente da gaveta */
function alca(x, y, largura, z0, z1) {
  const a = largura / 2; const e = Math.min(12, (z1 - z0) / 2, a / 3);
  const contorno = [[-a, z0], [-a + e, z0], [-a + e, z1 - e], [a - e, z1 - e], [a - e, z0], [a, z0], [a, z1], [-a, z1]];
  const tampa = [[0, 1, 2], [0, 2, 7], [7, 2, 3], [7, 3, 6], [6, 3, 4], [6, 4, 5]]; const n = contorno.length;
  const vertices = [y - e / 2, y + e / 2].flatMap((h) => contorno.map(([u, z]) => [x + u, h, z]));
  const faces = [...tampa, ...tampa.map(([i, j, k]) => [i + n, k + n, j + n]), ...contorno.flatMap((_, i) => { const j = (i + 1) % n; return [[i, i + n, j + n], [i, j + n, j]]; })];
  return paraFora({ vertices, faces });
}

function montar(p) {
  const h = p.largura / 2; const D = p.profundidade; const y0 = p.alturaDaBase; const y1 = p.altura - p.espessuraDoTampo; const t = chapaDe(p); const c = p.chanfro;
  const correr = p.porta === 'correr'; const g = p.espessuraDaFrente; const zf = D - p.recuoDaFrente; const zc = correr ? zf - 2 * g - ENTRE_TRILHOS : zf - g;
  const folga = Math.min(p.margemLateral, FOLGA_MAXIMA); const faixas = faixasDe(p); const partes = []; const conta = {};
  const por = (nome, forma, extra = {}) => { partes.push({ nome, ...forma, ...extra }); };
  const cx = (nome, x0, x1, ya, yb, z0, z1, chanfro = 0, extra = {}) => por(nome, caixa([x0, x1, ya, yb, z0, z1], chanfro), extra);
  const proximo = (tipo) => { conta[tipo] = (conta[tipo] ?? -1) + 1; return conta[tipo]; };
  const numerado = (nome) => { const k = proximo(nome); return k ? `${nome}${k}` : nome; };

  /* a base */
  if (y0 > 0) {
    const xb = h - p.recuoDaBase;
    if (p.base === 'luz') cx('luz', -xb, xb, 0, y0, 60, 110);
    else if (p.base === 'rodape') cx('rodape', -xb, xb, 0, y0, 0, (zc > 0 ? zc : zf) - (y0 >= 120 ? 70 : 20));
    else {
      let n = 0;
      for (const x of [-xb + 22, xb - 22]) for (const z of [32, zf - 46]) {
        if (p.base === 'pes-conicos') por(`pe${n}`, torneado([[18, 0], [22, y0 * 0.3], [14, y0]], [x, z], 6));
        else cx(`pe${n}`, x - 22, x + 22, 0, y0, z - 22, z + 22);
        n += 1;
      }
    }
  }

  /* o corpo: blocos para as faixas fechadas e caixas de tábuas para as abertas, juntando as faixas vizinhas do mesmo jeito */
  const corridas = [];
  for (const f of faixas) { const ultima = corridas.at(-1); if (ultima && ultima.fechada === f.fechada) { ultima.faixas.push(f); ultima.ate = f.ate; } else corridas.push({ fechada: f.fechada, de: f.de, ate: f.ate, faixas: [f] }); }
  const vaos = [];
  corridas.forEach((corrida, i) => {
    const { de, ate, fechada } = corrida;
    if (correr) {
      const piso = i === 0 ? de + t : de; const lado = numerado('lateralEsq'); const outro = lado.replace('Esq', 'Dir');
      cx(lado, -h, -h + t, de, ate, 0, D, c); cx(outro, h - t, h, de, ate, 0, D, c);
      if (i === 0) cx('base', -h + t, h - t, de, piso, 0, D, c);
      if (fechada) cx(numerado('miolo'), -h + t, h - t, piso, ate, 0, zc);
    } else if (fechada) { if (zc > 0) cx(numerado('corpo'), -h, h, de, ate, 0, zc); }
    else {
      const lado = numerado('lateralEsq'); cx(lado, -h, -h + t, de, ate, 0, zc); cx(lado.replace('Esq', 'Dir'), h - t, h, de, ate, 0, zc);
      if (i === 0) cx('base', -h + t, h - t, de, de + t, 0, zc);
    }
    if (fechada) { corrida.faixas.forEach((f, k) => vaos.push({ ...f, piso: correr && i === 0 && k === 0 ? f.de + t : f.de, primeira: k === 0, ultima: k === corrida.faixas.length - 1 })); return; }
    const baixo = i === 0 ? de + t : de; const alto = i === corridas.length - 1 && p.espessuraDoTampo === 0 ? ate - t : ate;
    if (alto < ate) cx('forro', -h + t, h - t, alto, ate, 0, zc);
    cx(numerado('costas'), -h + t, h - t, baixo, alto, 0, COSTAS);
    const fundoDaTabua = zc - 10;
    corrida.faixas.forEach((f, k) => {
      /* a faixa vizinha, dentro da mesma caixa, se separa por uma prateleira centrada na divisa */
      const s = k === 0 ? baixo : f.de; const e = k === corrida.faixas.length - 1 ? alto : f.ate;
      const prateleira = (y) => cx(numerado('prateleira'), -h + t, h - t, y - t / 2, y + t / 2, COSTAS, f.tipo === 'vidro' ? zc - 30 : fundoDaTabua);
      if (k > 0) prateleira(f.de);
      for (let l = 1; l < f.linhas; l += 1) prateleira(s + l * (e - s) / f.linhas);
      vaos.push({ ...f, piso: k === 0 ? s : s + t / 2, teto: k === corrida.faixas.length - 1 ? e : e - t / 2 });
    });
  });

  /* as frentes, de baixo para cima e da esquerda para a direita */
  for (const f of vaos) {
    if (f.tipo === 'vidro') {
      const vao = (2 * (h - t) - (f.colunas - 1) * 4) / f.colunas;
      for (let k = 0; k < f.colunas; k += 1) { const x = -h + t + k * (vao + 4); cx(`vidro${proximo('vidro')}`, x, x + vao, f.piso, f.teto, zc - 14, zc - 6, 0, { coluna: k, linha: 0 }); }
      continue;
    }
    if (f.tipo !== 'portas' && f.tipo !== 'gavetas') continue;
    const porta = f.tipo === 'portas'; const folhas = porta && correr;
    const xa = -h + (correr ? t : 0) + p.margemLateral; const ya = f.piso + (f.primeira ? p.margemVertical : folga / 2); const yb = f.ate - (f.ultima ? p.margemVertical : folga / 2);
    const L = -2 * xa; const alt = (yb - ya - (f.linhas - 1) * folga) / f.linhas;
    const larg = folhas ? (L + SOBREPOSICAO * (f.colunas - 1)) / f.colunas : (L - (f.colunas - 1) * folga) / f.colunas;
    for (let l = 0; l < f.linhas; l += 1) for (let k = 0; k < f.colunas; k += 1) {
      const n = proximo(f.tipo); const x0 = xa + k * (larg - (folhas ? SOBREPOSICAO : -folga)); const x1 = x0 + larg; const a = ya + l * (alt + folga); const b = a + alt;
      const lugar = { coluna: k, linha: l, colunas: f.colunas }; const nome = `${porta ? 'porta' : 'gaveta'}${n}`; const pux = `${porta ? 'puxadorPorta' : 'puxadorGaveta'}${n}`;
      const espelhada = porta && p.porta === 'espelho';
      const zt = folhas ? zc + (k % 2) * (g + ENTRE_TRILHOS) : zc; const face = folhas ? zt + g : espelhada && k % 2 ? zf - 8 : zf;
      cx(nome, x0, x1, a, b, zt, face, folhas ? 0 : c, lugar);

      if (folhas) {
        /* a folha de correr tem duas almofadas e o puxador em pé do lado que a folha vizinha não cobre */
        const bx = Math.min(75, larg * 0.2); const by = Math.min(75, alt * 0.1); const meio = a + alt * 0.36;
        cx(`painelBaixo${n}`, x0 + bx, x1 - bx, a + by, meio - by / 2, face, face + 10, 4, lugar);
        cx(`painelAlto${n}`, x0 + bx, x1 - bx, meio + by / 2, b - by, face, face + 10, 4, lugar);
        if (p.puxador !== 'nenhum') { const [recuo, fino, pe] = [Math.min(24, bx * 0.35), Math.min(26, bx * 0.6), meio - Math.min(20, alt * 0.1)]; const x = k === 0 ? x0 + recuo : x1 - recuo - fino; cx(pux, x, x + fino, pe, pe + Math.min(220, alt * 0.4), face, face + 10, 0, lugar); }
        continue;
      }
      if (espelhada) {
        if (k % 2) { const bx = Math.min(60, larg * 0.2); const by = Math.min(65, alt * 0.2); cx(`espelho${proximo('espelho')}`, x0 + bx, x1 - bx, a + by, b - by, face, face + 4, 0, lugar); }
        else if (p.puxador !== 'nenhum') { const m = Math.min(45, larg * 0.2); const comp = Math.min(400, alt * 0.5); const y = a + alt * 0.52; cx(pux, x1 - m - Math.min(25, larg * 0.1), x1 - m, y - comp / 2, y + comp / 2, zf, p.espessuraDoTampo > 0 ? Math.min(zf + 12, D) : D, 0, lugar); }
        continue;
      }
      if (porta && p.porta === 'frestas') {
        const bx = Math.min(60, larg * 0.2); const s = Math.min(1, alt / 1810);
        [270, 220, 170].forEach((d, i) => cx(`fresta${n}x${i}`, x0 + bx, x1 - bx, b - d * s, b - (d - 15) * s, zf, zf + 3, 0, lugar));
      }
      if (p.puxador === 'nenhum' || (p.puxador === 'alca' && porta)) continue;
      const [w, a0] = [x1 - x0, b - a];
      /* na porta, o puxador fica na altura da mão e abaixo do alto, onde as frestas estão */
      const altoDaMao = (meia) => Math.max(a + meia + 10, Math.min(b - Math.max(80, a0 * 0.17) - meia, 950));
      const centroX = (x0 + x1) / 2; const centroY = porta ? (a + b) / 2 : b - (a0 >= 300 ? 100 : a0 / 2);
      /* a porta de um par abre pelo meio; as outras, pela direita */
      const aDireita = !(f.colunas === 2 && k === 1);
      if (p.puxador === 'barra' && porta) {
        const comp = Math.min(160, a0 * 0.4); const m = Math.min(30, w * 0.15); const x = aDireita ? x1 - m - 24 : x0 + m;
        const y = altoDaMao(comp / 2);
        cx(pux, x, x + 24, y - comp / 2, y + comp / 2, zf, D, 0, lugar);
      } else if (p.puxador === 'barra') { const comp = Math.min(160, w * 0.3); cx(pux, centroX - comp / 2, centroX + comp / 2, centroY - 11, centroY + 11, zf, D, 0, lugar); }
      else if (p.puxador === 'botao' || p.puxador === 'quadrado') {
        /* o puxador pequeno fica no meio da gaveta e, na porta, do lado que abre, na altura da mão */
        const s = p.puxador === 'botao' ? Math.min(20, w * 0.25, a0 * 0.25) : Math.min(15, w * 0.25, a0 * 0.25); const m = Math.min(30, w * 0.15);
        const x = !porta ? centroX : aDireita ? x1 - m - s : x0 + m + s; const y = porta ? altoDaMao(s) : centroY;
        if (p.puxador === 'botao') por(pux, botao(x, y, s, zf, D), lugar); else cx(pux, x - s, x + s, y - s, y + s, zf, D, 0, lugar);
      }
      else if (p.puxador === 'chave') { const s = Math.min(30, w * 0.4, a0 * 0.4); const x = x1 - Math.min(30, w * 0.15); cx(pux, x - s, x, centroY - s / 2, centroY + s / 2, zf, D, 0, lugar); }
      else if (p.puxador === 'macaneta') { const s = Math.min(80, w * 0.4, a0 * 0.4); const x = x1 - Math.min(50, w * 0.15); cx(pux, x - s, x, (a + b) / 2 - s / 2, (a + b) / 2 + s / 2, zf, D, Math.min(5, (D - zf) * 0.3), lugar); }
      else if (p.puxador === 'alca') por(pux, alca(centroX, (a + b) / 2, Math.min(132, w * 0.5), zf, D), lugar);
      else if (p.puxador === 'filete') { const m = Math.min(20, w * 0.1); cx(pux, x0 + m, x1 - m, (a + b) / 2 - 4, (a + b) / 2 + 4, zf, D, 0, lugar); }
    }
  }

  if (p.espessuraDoTampo > 0) {
    /* o tampo de quina viva sobre faixa aberta é a tábua de cima da caixa e acaba nela, desde que outra parte já dê a profundidade; os outros avançam até a frente */
    const rente = c === 0 && corridas.at(-1)?.fechada === false && partes.some((q) => q.vertices.some((v) => v[2] >= D - 1e-6));
    cx('tampo', -h, h, y1, p.altura, 0, rente ? zc : D, c);
  }
  return partes;
}

const guardados = new Map();
/** As partes do móvel, pelos parâmetros completos da família. A receita, a semente e a exportação pedem a mesma, e a última fica guardada. */
export function armario(p) {
  const chave = JSON.stringify(p);
  if (!guardados.has(chave)) { if (guardados.size >= 16) guardados.delete(guardados.keys().next().value); guardados.set(chave, montar(p)); }
  return guardados.get(chave);
}
