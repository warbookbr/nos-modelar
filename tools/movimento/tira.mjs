/* tira.mjs — a tira de quadros de um clipe em SVG: de lado, de frente e o rastro, com o chão que anda e os contatos.
 *
 * O lado esquerdo do corpo é azul e o direito é laranja. O traço no chão anda na velocidade do clipe: o pé apoiado fica sobre a mesma
 * marca de um quadro ao outro. O círculo verde é contato, e o amarelo é contato que arrasta. */
import { lerClipe, pontoDoApoio, prepararEsqueleto } from '../../modulos/movimento/src/index.js';
import { girar, menos, soma } from '../../modulos/movimento/src/vetor.js';

const COR = { E: ['#2f6fd0', '#1c4587'], D: ['#e8792b', '#9c4a12'], meio: ['#8a8f98', '#50555e'] };
const PASSO_DA_MARCA = 0.25;
export const ladoDe = (nome) => (nome.endsWith('.E') ? 'E' : nome.endsWith('.D') ? 'D' : 'meio');

export function palitosDe(prep, volumes, corpo) {
  return prep.nomes.flatMap((nome, i) => (volumes[nome] ?? []).map((v) => {
    const pivo = prep.esqueleto.ossos[i].pivo, no = (p) => soma(corpo.posicoes[i], girar(corpo.orientacoes[i], menos(p, pivo)));
    return { nome, a: no(v.de ?? pivo), b: no(v.ate), raio: v.raio };
  }));
}

export function tiraEmSvg({ esqueleto, clipe, volumes, titulo, quadros = 8, de = 0, ate = clipe.duracao }) {
  const prep = prepararEsqueleto(esqueleto), leitor = lerClipe(prep, clipe), inteiro = de === 0 && ate === clipe.duracao;
  const tempos = Array.from({ length: quadros }, (_, i) => de + ((ate - de) * i) / (clipe.repete && inteiro ? quadros : quadros - 1));
  const cenas = tempos.map((t) => { const corpo = leitor.corpo(t); return { t, corpo, palitos: palitosDe(prep, volumes, corpo) }; });
  const VISTAS = { lado: { h: 2, fundo: (p) => -p[0] }, frente: { h: 0, fundo: (p) => p[2] } };
  const escala = 118, partes = [], topo = Math.max(1.3, ...cenas.flatMap((c) => c.palitos.flatMap((p) => [p.a[1] + p.raio, p.b[1] + p.raio])));
  const ALTURA = Math.ceil(topo * escala) + 42;
  let y0 = 34, largura = 0;
  for (const [vista, { h, fundo }] of Object.entries(VISTAS)) {
    const xs = cenas.flatMap((c) => c.palitos.flatMap((p) => [p.a[h] - p.raio, p.b[h] - p.raio, p.a[h] + p.raio, p.b[h] + p.raio]));
    const min = Math.min(...xs) - 0.08, max = Math.max(...xs) + 0.08, w = Math.max(120, (max - min) * escala), chao = y0 + ALTURA - 18;
    cenas.forEach((c, i) => {
      const x = (v) => (10 + i * (w + 6) + (v - min) * escala).toFixed(1), y = (v) => (chao - v * escala).toFixed(1);
      const x0 = 10 + i * (w + 6);
      partes.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${ALTURA}" fill="#f6f7f9"/><line x1="${x0}" x2="${x0 + w}" y1="${chao}" y2="${chao}" stroke="#333"/>`);
      if (h === 2) {
        const anda = clipe.velocidade[2] * c.t;
        for (let k = Math.ceil((min + anda) / PASSO_DA_MARCA); k * PASSO_DA_MARCA - anda < max; k++) partes.push(`<line x1="${x(k * PASSO_DA_MARCA - anda)}" x2="${x(k * PASSO_DA_MARCA - anda)}" y1="${chao}" y2="${chao + (k % 4 ? 5 : 11)}" stroke="#333" stroke-width="${k % 4 ? 1 : 2.4}"/>`);
      }
      for (const p of [...c.palitos].sort((a, b) => fundo(a.a) + fundo(a.b) - fundo(b.a) - fundo(b.b))) {
        const [cor, borda] = COR[ladoDe(p.nome)], linha = `x1="${x(p.a[h])}" y1="${y(p.a[1])}" x2="${x(p.b[h])}" y2="${y(p.b[1])}" stroke-linecap="round"`;
        partes.push(`<line ${linha} stroke="${borda}" stroke-width="${(2 * p.raio * escala + 1.6).toFixed(1)}"/><line ${linha} stroke="${cor}" stroke-width="${(2 * p.raio * escala - 1).toFixed(1)}"/>`);
      }
      for (const k of clipe.contatos) {
        if (c.t < k.de || c.t > k.ate) continue;
        const p = pontoDoApoio(prep, c.corpo, k.apoio, k.ponto);
        partes.push(`<circle cx="${x(p[h])}" cy="${y(p[1])}" r="3.6" fill="${k.arrasta ? '#f2c200' : '#17a34a'}" stroke="#fff"/>`);
      }
      partes.push(`<text x="${x0 + 5}" y="${y0 + 14}" font-size="12" fill="#222">${i + 1}: ${c.t.toFixed(2)} s</text>`);
    });
    largura = Math.max(largura, 10 + quadros * (w + 6));
    y0 += ALTURA + 8;
  }
  // o rastro, de lado: os pontos de apoio que tocam o chão no clipe, as mãos e a raiz, ao longo do clipe inteiro
  const n = 160, corpos = Array.from({ length: n + 1 }, (_, i) => leitor.corpo((clipe.duracao * i) / n));
  const usados = [...new Set(clipe.contatos.map((c) => `${c.apoio}/${c.ponto}`))].map((s) => s.split('/'));
  const linhas = [
    ...usados.map(([a, p]) => ({ cor: COR[ladoDe(a)][0], tracejado: p === 'calcanhar', pontos: corpos.map((c) => pontoDoApoio(prep, c, a, p)) })),
    ...prep.nomes.map((nome, i) => ({ nome, i })).filter(({ nome, i }) => i === prep.raiz || /^(mao|cabeca)/.test(nome)).map(({ nome, i }) => ({ cor: COR[ladoDe(nome)][1], pontos: corpos.map((c) => c.posicoes[i]) })),
  ];
  const zs = linhas.flatMap((l) => l.pontos.map((p) => p[2])), min = Math.min(...zs) - 0.1, chao = y0 + ALTURA - 18;
  const larg = (Math.max(...zs) + 0.1 - min) * escala;
  partes.push(`<rect x="10" y="${y0}" width="${larg}" height="${ALTURA}" fill="#f6f7f9"/><line x1="10" x2="${10 + larg}" y1="${chao}" y2="${chao}" stroke="#333"/><text x="15" y="${y0 + 14}" font-size="12">rastro de lado (tracejado: calcanhar)</text>`);
  for (const l of linhas) partes.push(`<polyline fill="none" stroke="${l.cor}" stroke-width="1.6" ${l.tracejado ? 'stroke-dasharray="4 3"' : ''} points="${l.pontos.map((p) => `${(10 + (p[2] - min) * escala).toFixed(1)},${(chao - p[1] * escala).toFixed(1)}`).join(' ')}"/>`);
  const W = Math.ceil(Math.max(largura, larg + 20)), H = y0 + ALTURA + 8;
  return { largura: W, altura: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="sans-serif"><rect width="100%" height="100%" fill="#fff"/><text x="10" y="21" font-size="15" font-weight="bold">${titulo}: azul é o lado esquerdo do corpo, laranja é o direito</text>${partes.join('')}</svg>` };
}
