/* realista-montagem.js — o que a receita do carro realista declara: as partes, os pares que se tocam por desenho, a forma de cada parte e os
   critérios de reprovação, na forma de `montagemDosParametros` (`montagem.js`), que a devolve. Função pura e determinística. */
import { PARTES_DA_CONSTRUCAO } from './realista-pedido.js';

/* cada peça perde triângulos por si, e duas que se encostam podem entrar até isto uma na outra, em metro */
const ENCOSTO = 0.0004;
const par = (a, b, motivo) => ({ par: [a, b], motivo, penetracaoMaxima: ENCOSTO });
const CONTATOS = [
  par('colunas', 'carroceria', 'a coluna preta entre as portas e o triângulo do retrovisor assentam no fundo do vão das janelas, atrás do vidro'),
  par('vidros', 'carroceria', 'cada vidro assenta no fundo do vão dele, 2,5 mm atrás da chapa, com a junta de borracha em volta'),
  par('farois', 'carroceria', 'a caixa de cada farol enche a abertura dela na lataria'),
  par('lanternas', 'carroceria', 'a caixa de cada lanterna enche a abertura dela na lataria'),
  par('farois', 'lentes', 'a lente do farol assenta na borda da caixa dele'),
  par('lanternas', 'lentes', 'a lente da lanterna assenta na borda da caixa dela'),
  par('molduras', 'carroceria', 'a moldura da grade e a da entrada de ar encostam na parede do recorte delas'),
  par('barras', 'carroceria', 'cada barra encosta por trás no fundo escuro da grade ou da entrada de ar'),
  par('barras', 'molduras', 'as pontas de cada barra encostam por dentro na moldura'),
  par('macanetas', 'carroceria', 'os dois pés de cada maçaneta entram na cava dela, na porta, sem volume comum com a lataria'),
  par('pesDosRetrovisores', 'colunas', 'o pé de cada retrovisor nasce no triângulo preto do canto da janela da frente'),
  par('pesDosRetrovisores', 'retrovisores', 'o pé de cada retrovisor acaba na casca dele'),
  par('espelhos', 'retrovisores', 'cada espelho fica no fundo da cava da casca do retrovisor'),
  par('limpadores', 'carroceria', 'o braço de cada limpador nasce no pé do para-brisa'),
  par('limpadores', 'vidros', 'a palheta e o braço de cada limpador correm sobre o para-brisa'),
  par('placas', 'carroceria', 'cada placa enche a cava rasa dela'),
  par('escapamento', 'carroceria', 'cada ponteira sobe até o fundo da lataria, que a segura'),
];
/* com as portas em peças, o que assentava na lataria da porta assenta na porta, e as dobradiças ligam a porta à carroceria */
const DA_PORTA = ['colunas', 'macanetas'];
const CONTATOS_DAS_PORTAS = [
  ...CONTATOS.map((c) => (DA_PORTA.includes(c.par[0]) && c.par[1] === 'carroceria' ? { ...c, par: [c.par[0], 'portas'] } : c)),
  par('vidros', 'portas', 'o vidro de cada porta assenta no fundo do vão da janela dela, 2,5 mm atrás da chapa'),
  par('dobradicas', 'carroceria', 'o garfo de cada dobradiça nasce no suporte do batente'),
  par('dobradicas', 'portas', 'a aba do olhal de cada dobradiça entra na chapa de dentro da porta'),
];
/* a forma das partes que não mudam com o farol: as luzes e a lataria têm furos que mudam com as medidas, e a conferência mede se elas fecham */
const FORMAS = Object.freeze({
  colunas: 'solido', vidros: 'solido', lentes: 'solido', barras: 'solido', macanetas: 'solido', placas: 'solido', retrovisores: 'solido', pesDosRetrovisores: 'solido', espelhos: 'solido', limpadores: 'solido', escapamento: 'solido',
  molduras: { furos: 2, corpos: 2 }, rodas: { furos: 4, corpos: 4 },
});
/* a porta tem o vão da janela, e o olhal de cada dobradiça, o furo do pino */
const FORMAS_DAS_PORTAS = Object.freeze({ portas: { furos: 4, corpos: 4 }, dobradicas: { furos: 8, corpos: 16 } });
const CRITERIOS = [
  'onda, amassado ou dobra que ninguém pediu na lataria, vista pelo reflexo',
  'linha de porta que muda de sentido ao atravessar a chapa',
  'teto redondo de ponta a ponta, sem o trecho quase plano do meio',
  'retrovisor fora do triângulo da janela, ou com o pé na lataria',
  'fresta de largura desigual em volta da lente, ou lente fora do plano da chapa',
  'peça pequena solta, enterrada ou diferente da do outro lado',
];

const CRITERIOS_DAS_PORTAS = ['buraco no batente, na soleira ou na borda da porta que mostre o avesso', 'porta aberta que atravessa a lataria, a vizinha ou o retrovisor'];

export const montagemDoRealista = ({ construcao }, ilhas) => ({
  partes: [...PARTES_DA_CONSTRUCAO[construcao]],
  partesDoPlano: PARTES_DA_CONSTRUCAO[construcao].map((nome) => ({ nome, forma: `${nome}, como a família faz no carro realista`, tecnica: 'família carro-lowpoly, operação carroLowpoly, detalhe realista', tecnicas: ['familia'] })),
  criterios: [...CRITERIOS, ...(construcao === 'portas' ? CRITERIOS_DAS_PORTAS : [])],
  contatos: (construcao === 'portas' ? CONTATOS_DAS_PORTAS : CONTATOS).map((c) => ({ ...c, par: [...c.par] })),
  ilhas,
  formas: { ...FORMAS, ...(construcao === 'portas' ? FORMAS_DAS_PORTAS : {}) },
});
