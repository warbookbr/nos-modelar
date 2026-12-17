/* medida.js — o contorno de cada parte contra as bordas da própria imagem.
   Para cada parte, a fração do perímetro que fica a até `distancia` pixels de
   uma borda que o Canny acha na imagem. Parte abaixo do mínimo volta ao
   desenhador sem passar pelo crítico: a divisa dela não segue nada que a
   imagem mostra. */
import { PNG } from 'pngjs';
import { carregarOpenCV } from './opencv.js';
import { MAXIMO_DO_BURACO_PX2, MAXIMO_DO_DENTE_PX2, ALCANCE_DO_SEM_DONO_PX } from './regioes.js';
import { TOLERANCIA_DO_TRACO_PX } from './borda-subpixel.js';

export const MINIMO_NA_BORDA = 0.8;

/* Quem fica abaixo do mínimo. A parte em `foraDoModelo` não entra no modelo e
   muitas vezes não tem borda nítida (a sombra em degradê da lateral da
   empilhadeira, que travou os sete ensaios de 2026-12-15): o valor dela continua
   medido e vai para `avisos`, mas só `bloqueiam` manda a rodada de volta ao
   desenhador. */
export function abaixoDoMinimo(naBorda, foraDoModelo = [], minimo = MINIMO_NA_BORDA) {
  const abaixo = Object.entries(naBorda).filter(([, v]) => v < minimo).map(([nome]) => nome);
  return { bloqueiam: abaixo.filter((n) => !foraDoModelo.includes(n)), avisos: abaixo.filter((n) => foraDoModelo.includes(n)) };
}

/* Fração máxima da silhueta que pode ficar sem dono depois do anexo. Medido
   em 2026-12-17: os mapas aceitos do repositório ficam em até 190 px (0,26% da
   silhueta, braço robótico); a lateral da carcaça da empilhadeira parou em
   13.413 a 14.920 px (10,5% a 11,7%) no ensaio da fatia 6. */
export const SEM_DONO_MAXIMO = 0.02;

/* Os pixels sem dono acima do limite mandam a rodada de volta ao desenhador,
   como a parte abaixo do mínimo na borda. `maximo` é fração da silhueta. */
export function semDonoAcima(semDonoPx, silhuetaPx, maximo = SEM_DONO_MAXIMO) {
  const fracao = silhuetaPx > 0 ? semDonoPx / silhuetaPx : 0;
  const limitePx = Math.floor(maximo * silhuetaPx);
  return { acima: semDonoPx > limitePx, semDonoPx, silhuetaPx, fracao: Number(fracao.toFixed(4)), maximo, limitePx };
}

/* Cada pedaço sem dono da silhueta (pixel da silhueta com o rótulo do fundo,
   1, ligado aos vizinhos nas oito direções), com a caixa em pixel da imagem
   (`x0`, `y0`, `x1`, `y1`, inclusivas) e a contagem (`px`), do maior para o
   menor e, no empate, de cima para baixo e da esquerda para a direita. A
   contagem só dizia quanto ficou sem dono e não onde pôr a semente. */
export function pedacosSemDono(rotulos, silhueta, largura, altura) {
  const n = largura * altura;
  const visto = new Uint8Array(n);
  const pedacos = [];
  for (let inicio = 0; inicio < n; inicio += 1) {
    if (visto[inicio] || !silhueta[inicio] || rotulos[inicio] !== 1) continue;
    visto[inicio] = 1;
    const pilha = [inicio];
    let x0 = largura; let y0 = altura; let x1 = -1; let y1 = -1; let px = 0;
    while (pilha.length) {
      const p = pilha.pop();
      const x = p % largura; const y = (p - x) / largura;
      px += 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
        const a = x + dx; const b = y + dy;
        if ((!dx && !dy) || a < 0 || b < 0 || a >= largura || b >= altura) continue;
        const q = b * largura + a;
        if (!visto[q] && silhueta[q] && rotulos[q] === 1) { visto[q] = 1; pilha.push(q); }
      }
    }
    pedacos.push({ x0, y0, x1, y1, px });
  }
  return pedacos.sort((a, b) => b.px - a.px || a.y0 - b.y0 || a.x0 - b.x0);
}

/* A linha da recusa SEM DONO, com a caixa de cada pedaço (no máximo `maximo`
   deles, e quantos ficaram de fora). */
export function textoDoSemDono(semDono, pedacos, maximo = 10) {
  const fmt = (p) => `${p.px} px em x ${p.x0}–${p.x1}, y ${p.y0}–${p.y1}`;
  const lista = pedacos.slice(0, maximo).map(fmt).join('; ');
  const resto = pedacos.length > maximo ? `; e mais ${pedacos.length - maximo} pedaço(s)` : '';
  return `SEM DONO ACIMA DO LIMITE: ${semDono.semDonoPx} pixel(s), ${(semDono.fracao * 100).toFixed(2)}% da silhueta, limite ${(semDono.maximo * 100).toFixed(2)}% (${semDono.limitePx} px), em ${pedacos.length} pedaço(s): ${lista}${resto} — volta ao desenhador antes do crítico; ponha sementes nessas caixas`;
}

/* Os parâmetros de silhueta e borda do arquivo de regiões e o padrão de cada
   um. Um bloco copiado de outro objeto desligava a borda subpixel, os dentes e
   o anexo sem aviso nenhum (ensaio N3, 2026-12-15). */
export const PADROES_DA_BORDA = {
  realce: false,
  buracoMaximo: MAXIMO_DO_BURACO_PX2,
  denteMaximo: MAXIMO_DO_DENTE_PX2,
  alcanceSemDono: ALCANCE_DO_SEM_DONO_PX,
  bordaSubpixel: true,
  toleranciaDoTraco: TOLERANCIA_DO_TRACO_PX,
  fundo: 'mediana do cinza fora da silhueta',
  semDonoMaximo: SEM_DONO_MAXIMO,
};

/** Cada parâmetro de borda declarado com valor diferente do padrão: `[{ parametro, valor, padrao }]`. */
export function parametrosForaDoPadrao(config = {}) {
  return Object.entries(PADROES_DA_BORDA)
    .filter(([nome, padrao]) => config[nome] !== undefined && config[nome] !== padrao)
    .map(([parametro, padrao]) => ({ parametro, valor: config[parametro], padrao }));
}

export async function proximidadeDaBorda(pngBuffer, segmentacao, { distancia = 2, canny = [20, 60] } = {}) {
  const { cv } = await carregarOpenCV();
  const png = PNG.sync.read(pngBuffer);
  const mats = [];
  const novo = (m) => { mats.push(m); return m; };
  try {
    const src = novo(cv.matFromImageData({ data: png.data, width: png.width, height: png.height }));
    const cinza = novo(new cv.Mat()); cv.cvtColor(src, cinza, cv.COLOR_RGBA2GRAY);
    const suave = novo(new cv.Mat()); cv.GaussianBlur(cinza, suave, new cv.Size(3, 3), 0);
    const bordas = novo(new cv.Mat()); cv.Canny(suave, bordas, canny[0], canny[1]);
    const inverso = novo(new cv.Mat()); cv.bitwise_not(bordas, inverso);
    const dist = novo(new cv.Mat()); cv.distanceTransform(inverso, dist, cv.DIST_L2, 3);
    const perto = (x, y) => dist.floatAt(Math.min(png.height - 1, Math.max(0, y)), Math.min(png.width - 1, Math.max(0, x))) <= distancia;
    const resultado = {};
    for (const [nome, r] of Object.entries(segmentacao.regioes)) {
      const p = r.contornoPx; let total = 0; let dentro = 0;
      for (let i = 0; i < p.length; i += 1) {
        const [ax, ay] = p[i]; const [bx, by] = p[(i + 1) % p.length];
        const passos = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
        for (let s = 0; s < passos; s += 1) {
          total += 1;
          if (perto(Math.round(ax + ((bx - ax) * s) / passos), Math.round(ay + ((by - ay) * s) / passos))) dentro += 1;
        }
      }
      resultado[nome] = Number((dentro / total).toFixed(3));
    }
    return resultado;
  } finally {
    mats.forEach((m) => m.delete());
  }
}
