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
