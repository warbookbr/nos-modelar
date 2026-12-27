/* detalhado-luzes.js — a frente e a traseira com profundidade do carro detalhado, em mm: cada farol e cada lanterna com a moldura rente e a
   lente recuada dentro dela, a grade com moldura, fundo escuro e três barras, e a entrada de ar com moldura, fundo escuro e duas barras, na
   chapa inclinada debaixo do para-choque. As luzes ficam onde o esqueleto já as põe (`E.luzes`) e dobram o canto do mesmo jeito.
   Função pura e determinística. */
import { FORA, caixa, corpo, dosDoisLados, entre, naPlanta, noLado, recorteDosDois } from './detalhado-solidos.js';

/* a largura da moldura, o recuo da lente e o fundo do recorte */
const BORDA = 12;
const RECUO = 10;
const FUNDO_DA_LUZ = 24;
/* o fundo da grade e a chapa dele */
const FUNDO_DA_GRADE = 24;
const CHAPA = 6;
const BARRAS_DA_GRADE = { quantas: 3, altura: 13, recuo: 5 };
/* a entrada de ar: a distância às bordas da chapa inclinada, o fundo no pé dela e as barras */
const ENTRADA = { daBorda: 26, fundo: 34, quantas: 2, altura: 12, recuo: 6, moldura: 0.14 };

/* as alturas de `quantas` barras iguais entre y0 e y1, com vãos iguais */
const alturas = ({ quantas, altura }, [y0, y1]) => {
  const vao = (y1 - y0 - quantas * altura) / (quantas + 1);
  return Array.from({ length: quantas }, (_, k) => { const y = y0 + vao + k * (altura + vao); return [y, y + altura]; });
};

/* a camada de uma luz entre duas profundidades, dobrando o canto: de `x0` na face até `z1` na lateral */
const camada = (nome, X, { zFace, sentido: q }, { x0, z1, ys }, d0, d1) => naPlanta(nome, [[x0, zFace - q * d0], [X - d0, zFace - q * d0], [X - d0, z1], [X - d1, z1], [X - d1, zFace - q * d1], [x0, zFace - q * d1]], ys);

/** As luzes, a grade e a entrada de ar: `{ recortes, pecas }`. */
export function luzesComFundo(E) {
  const recortes = [];
  const pecas = [];
  const X = E.A.meiaLargura;
  for (const luz of Object.values(E.luzes)) {
    const { nome, parte, x, y, dobra } = luz.pecas.find((p) => !p.centro);
    const fora = { x0: x[0], z1: dobra.z, ys: y };
    const dentro = { x0: x[0] + BORDA, z1: dobra.z + luz.sentido * BORDA, ys: [y[0] + BORDA, y[1] - BORDA] };
    const Nome = nome[0].toUpperCase() + nome.slice(1);
    const apoios = [{ em: 'carroceria', para: [0, 0, -luz.sentido] }];
    recortes.push(...recorteDosDois(`fundoDo${Nome}`, camada(`fundoDo${Nome}`, X, luz, fora, -FORA, FUNDO_DA_LUZ)));
    pecas.push(...dosDoisLados('molduras', `moldura${Nome}`, [camada('moldura', X, luz, fora, 0, FUNDO_DA_LUZ)], { menos: [camada('vao', X, luz, dentro, -FORA, FUNDO_DA_LUZ + 1)], apoios }));
    pecas.push(...dosDoisLados(parte, nome, [camada('lente', X, luz, dentro, RECUO, FUNDO_DA_LUZ)], { apoios }));
  }

  const { x: xs, y: ys } = E.luzes.frente.pecas.find((p) => p.centro);
  const z = E.luzes.frente.zFace;
  const [cx, cy] = [xs, ys].map(([a, b]) => [a + BORDA, b - BORDA]);
  const noFundo = [{ em: 'carroceria', para: [0, 0, -1] }];
  const zs = [z - FUNDO_DA_GRADE - CHAPA, z];
  recortes.push(['fundoDaGrade', caixa('fundoDaGrade', xs, ys, [zs[0], z + FORA])]);
  pecas.push(corpo('grade', 'grade', [caixa('moldura', xs, ys, zs)], { menos: [caixa('vao', cx, cy, [zs[0] - 1, z + FORA])], apoios: noFundo }));
  pecas.push(corpo('fundos', 'fundoDaGrade', [caixa('fundo', cx, cy, [zs[0], z - FUNDO_DA_GRADE])], { apoios: noFundo }));
  alturas(BARRAS_DA_GRADE, cy).forEach((y, k) => pecas.push(corpo('barras', `barraDaGrade${k + 1}`, [caixa('barra', cx, y, [z - FUNDO_DA_GRADE, z - BARRAS_DA_GRADE.recuo])], { apoios: [{ em: 'fundoDaGrade', para: [0, 0, -1] }] })));

  const [pe, alto] = E.linhaFrente;
  const naChapa = (y) => entre([pe[0], alto[0]], [pe[1], alto[1]], y);
  const yAr = [pe[1] + ENTRADA.daBorda, alto[1] - ENTRADA.daBorda];
  const zf = naChapa(yAr[0]) - ENTRADA.fundo;
  recortes.push(['entradaDeAr', caixa('entradaDeAr', xs, yAr, [zf, alto[0] + FORA])]);
  /* a moldura tem a borda da grade, mais estreita na chapa baixa, e a face de fora na da chapa */
  const borda = Math.min(BORDA, ENTRADA.moldura * (yAr[1] - yAr[0]));
  const [dx, dy] = [xs, yAr].map(([a, b]) => [a + borda, b - borda]);
  const naFace = (nome, [y0, y1], [xa, xb], recuo, de) => noLado(nome, [[de, y0], [naChapa(y0) - recuo, y0], [naChapa(y1) - recuo, y1], [de, y1]], [xa, xb]);
  pecas.push(corpo('molduras', 'molduraDaEntradaDeAr', [naFace('moldura', yAr, xs, 0, zf)], { menos: [caixa('vao', dx, dy, [zf - 1, alto[0] + FORA])], apoios: noFundo }));
  pecas.push(corpo('fundos', 'fundoDaEntradaDeAr', [caixa('fundo', dx, dy, [zf, zf + CHAPA])], { apoios: noFundo }));
  alturas(ENTRADA, dy).forEach((y, k) => pecas.push(corpo('molduras', `barraDaEntradaDeAr${k + 1}`, [naFace('barra', y, dx, ENTRADA.recuo, zf + CHAPA)], { apoios: [{ em: 'fundoDaEntradaDeAr', para: [0, 0, -1] }] })));
  return { recortes, pecas };
}
