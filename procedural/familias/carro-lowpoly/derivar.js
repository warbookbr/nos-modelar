/* derivar.js — dos parâmetros completos da família à chamada da composição: os parâmetros passam como vieram, nas unidades do
   contrato, para a operação `carroLowpoly`, e cada roda ganha a semente do raio que a nomeia, em metro, a 10 m abaixo do chão, no
   centro dela na largura e um décimo do raio à frente do centro no comprimento (fora da aresta do vértice que toca o chão). */
import { esqueletoDaFamilia } from './contornos.js';
import { ID_DO_CARRO, RODAS, sementeDaRoda } from './composicoes.js';

const m = (mm) => mm / 1000;
const BAIXO = -10;

export function derivar(parametros) {
  const { A } = esqueletoDaFamilia(parametros);
  const centros = { dianteiraEsq: [A.meiaBitola, A.zD], dianteiraDir: [-A.meiaBitola, A.zD], traseiraEsq: [A.meiaBitola, A.zT], traseiraDir: [-A.meiaBitola, A.zT] };
  const sementes = Object.fromEntries(RODAS.map((roda) => {
    const [x, z] = centros[roda];
    return [sementeDaRoda(roda), [m(x), BAIXO, m(z + A.R / 10)]];
  }));
  return { composicao: ID_DO_CARRO, argumentos: { ...parametros, ...sementes } };
}
