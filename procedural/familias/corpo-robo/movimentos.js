/* movimentos.js — o parado e o andar do robô, descritos para o módulo de movimento sobre o esqueleto de controle. Os comprimentos do movimento são frações da perna e da largura
   dos quadris, de modo que outro porte dobra o joelho do mesmo jeito. Sem pouso de calcanhar e sem balanço vertical: a sola fica plana e a bacia em altura constante. */
import { marcha, o } from '../../movimentos/marchas.js';
import { FORMATO_MOVIMENTO } from '../../../modulos/movimento/src/validar.js';
import { posicoesDaFicha } from './esqueleto.js';

export const JOELHO_PARADO = 17;
/* passos por minuto (ciclo de 0,8 s) e a parte do ciclo com o pé no chão */
export const CADENCIA = 150, APOIO = 0.58;
/* os dois andares: velocidade em m/s e quanto a bacia fica abaixo da perna reta, em parte da perna (50 e 30 mm numa perna de 610) */
export const ANDARES = Object.freeze({ andar: { velocidade: 0.8, abaixo: 50 / 610 }, 'andar-lento': { velocidade: 0.6, abaixo: 30 / 610 } });
/* quanto o pé sobe e quanto a bacia vai para o lado do apoio, em parte da perna e da distância entre os quadris (60 e 20 mm no primeiro robô) */
const PE_SOBE = 60 / 610, BACIA_DE_LADO = 20 / 160;
/* no ar o pé acompanha a canela e cai de ponta até 21 graus; isto o devolve em parte ao plano. Com -14 passa de 0,1 grau fora do eixo, porque o módulo compõe este giro depois do giro de lado */
export const PONTA_NO_AR = -6;
/* braços, em graus (suposição): 12 para cada lado, opostos à perna do mesmo lado */
const ABRE = 6, BRACO = 5, BALANCO = 12, COTOVELO = -30;

const PONTOS = ['E', 'D'].flatMap((L) => ['ponta', 'calcanhar'].map((ponto) => ({ apoio: `pe.${L}`, ponto, superficie: 'chao' })));

export function parado(ficha) {
  const p = posicoesDaFicha(ficha), { coxa, canela, alturaDoTornozelo } = ficha, j = (JOELHO_PARADO * Math.PI) / 180;
  /* a distância do quadril ao tornozelo com o joelho dobrado, com o tornozelo logo abaixo do quadril */
  const reta = Math.sqrt(coxa * coxa + canela * canela + 2 * coxa * canela * Math.cos(j));
  const cadeias = Object.fromEntries(['E', 'D'].map((L) => [`perna.${L}`, { alvo: [((L === 'E' ? 1 : -1) * p.ladoDoQuadril) / 1000, alturaDoTornozelo / 1000, 0], orientacao: [0, 0, 0] }]));
  const braco = { inclinar: BRACO, abrir: ABRE }, antebraco = { dobrar: -15 };
  return {
    formato: FORMATO_MOVIMENTO, id: 'parado', tipo: 'poses', repete: true,
    poses: [
      { tempo: 0, contatos: PONTOS, corpo: { posicao: [0, (reta - coxa - canela) / 1000, 0] }, cadeias, giros: { 'braco.E': braco, 'braco.D': braco, 'antebraco.E': antebraco, 'antebraco.D': antebraco } },
      { tempo: 1, contatos: PONTOS },
    ],
  };
}

/** `ajuste` troca `abaixo` ou `peSobe` (partes da perna) ou `ar` (graus), para medir o que muda no joelho e nos motores. */
export function andar(ficha, id = 'andar', ajuste = {}) {
  const perna = (ficha.coxa + ficha.canela) / 1000, { velocidade, abaixo, peSobe, ar } = { ...ANDARES[id], peSobe: PE_SOBE, ar: PONTA_NO_AR, ...ajuste };
  const pe = (fase) => ({ fase, fracaoDeApoio: APOIO, alturaDoPe: peSobe * perna, toque: 0, saida: 0, ar });
  const braco = (atraso) => ({ inclinar: o(BRACO, BALANCO, atraso), abrir: ABRE });
  return marcha(id, velocidade, CADENCIA, {
    apoios: { 'pe.E': pe(0), 'pe.D': pe(0.5) },
    corpo: { posicao: { x: o(0, (BACIA_DE_LADO * ficha.distanciaEntreQuadris) / 1000, APOIO / 2), y: -abaixo * perna, z: 0 }, giro: { flexao: 3 } },
    /* o braço vai para trás (sinal positivo) no toque do pé do mesmo lado, e o tronco leva o ombro junto */
    giros: { tronco: { girar: o(0, 4, 0) }, 'braco.E': braco(0), 'braco.D': braco(0.5), 'antebraco.E': { dobrar: COTOVELO }, 'antebraco.D': { dobrar: COTOVELO } },
  });
}

export const movimentosDoRobo = (ficha) => [parado(ficha), ...Object.keys(ANDARES).map((id) => andar(ficha, id))];
