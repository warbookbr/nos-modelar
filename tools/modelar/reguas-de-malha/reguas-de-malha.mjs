/* reguas-de-malha.mjs — as réguas de malha juntas (plano "costuras e furos limpos", fatia 1; a de face torcida é exportada à parte, fora do conjunto medido): a face degenerada, o triângulo fino em região plana e o
   serrilhado da costura. Cada uma lê só o estado neutro (`V`, `F`, e `procedencia` para achar as faces do arredondamento). O `descrever` as roda como aviso
   que não reprova (`avisosDasReguasDeMalha`, em `tools/modelar/descrever-peca.mjs`; o triângulo fino só em peça de até 50 mil faces), e o `guarda:acervo`
   recusa a face degenerada e a casca aberta. */
import { medirFaceDegenerada } from './face-degenerada.mjs';
import { medirTrianguloFino } from './triangulo-fino.mjs';
import { medirSerrilhadoDaCostura } from './serrilhado-da-costura.mjs';
import { medirFaceTorcida } from './face-torcida.mjs';
import { medirTrianguloInvertido } from './triangulo-invertido.mjs';

export { medirFaceDegenerada, medirTrianguloFino, medirSerrilhadoDaCostura, medirFaceTorcida, medirTrianguloInvertido };

/** Os números das três réguas de uma peça executada. */
export function medirReguasDeMalha(neutro) {
  const degenerada = medirFaceDegenerada(neutro);
  const fino = medirTrianguloFino(neutro);
  const serrilhado = medirSerrilhadoDaCostura(neutro);
  return {
    facesDegeneradas: degenerada.total,
    triangulosFinos: fino.finos,
    regioesComFinos: fino.regioes,
    piorRazao: fino.pior,
    facesDeCostura: serrilhado.faces,
    pontasDeSerra: serrilhado.pontas,
    trechosDeSerrilhado: serrilhado.trechos,
  };
}
