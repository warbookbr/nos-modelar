/* contrato.js — o contrato `mecanifica.familia@1` da família carro-lowpoly, lido por `lerFamilia` (src/autoria/familia.js).

   Os 27 parâmetros numéricos e as faixas são os da ficha do motor
   (docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/FICHA-DO-MOTOR.md), com o padrão e o ponto médio no carro de
   base aprovado; as duas escolhas deste plano, o ombro do arco e o perfil da traseira, têm as quatro opções da ficha, e só a
   primeira de cada uma tem forma construída (as outras são recusadas pela chamada, em `index.js`, até a pessoa aprovar a
   forma delas). As restrições são as de construção que a revisão do motor lista
   (docs/modelar/banco-de-provas/carro-lowpoly-base-2026-12-18/REVISAO-DO-MOTOR.md, "Restrições e mensagens") e que já
   valem para o corpo sem ombro; a do arco dianteiro é o espelho da do traseiro. As que leem uma forma colhida usam a fração
   dela: 0,041667 (altura do pé do para-brisa entre a cintura e a borda do teto) e 0,908219 (o nariz entre o eixo dianteiro e
   a ponta), da frente, e 0,876471 (a cauda entre o eixo traseiro e a ponta), da traseira de três volumes.

   O contrato mora em módulo e não em `familia.json` porque a família ainda não entra em FAMILIAS: a aprovação mecânica
   (`tools/modelar/aprovacao-da-familia.mjs`) pede os três pontos com todos os parâmetros no mesmo extremo construídos, e com
   as faixas da ficha o ponto máximo dá um balanço traseiro de 112 mm para um arco de 787 mm de raio, que nenhuma forma
   constrói; e a varredura por opção reprova as opções declaradas e ainda não construídas. A decisão está no relato da
   rodada em TENTATIVAS.md. */

const razao = (padrao, minimo, maximo) => ({ tipo: 'numero', unidade: 'razao', padrao, minimo, maximo, medio: padrao });
const mm = (padrao, minimo, maximo) => ({ tipo: 'numero', unidade: 'mm', padrao, minimo, maximo, medio: padrao });
const contagem = (padrao, minimo, maximo) => ({ tipo: 'inteiro', unidade: 'contagem', padrao, minimo, maximo, medio: padrao });

export const CONTRATO = Object.freeze({
  formato: 'mecanifica.familia@1',
  id: 'carro-lowpoly',
  versao: '0.1.0',
  nivel: 'componente',
  parametros: {
    /* esqueleto */
    comprimento: mm(4120, 2400, 5600),
    largura: mm(1650, 1300, 2100),
    altura: mm(1420, 1100, 2100),
    entreEixos: razao(0.617, 0.5, 0.72),
    balancoDianteiro: razao(0.177, 0.12, 0.26),
    diametroPneu: razao(0.437, 0.34, 0.6),
    larguraPneu: razao(0.331, 0.25, 0.5),
    recuoDaRoda: mm(20, -40, 80),
    alturaDaSoleira: razao(0.726, 0.5, 1.2),
    alturaDaCintura: razao(0.641, 0.5, 0.72),
    folgaDoArco: razao(0.161, 0.06, 0.25),
    ladosDoArco: contagem(12, 6, 16),
    ladosDoPneu: contagem(12, 8, 24),
    /* corpo */
    alturaDoNariz: razao(0.907, 0.75, 1),
    alturaDaCauda: razao(0.995, 0.8, 1.05),
    afunilamentoDaFrente: razao(0.08, 0, 0.2),
    afunilamentoDaTraseira: razao(0.05, 0, 0.15),
    /* estufa */
    baseDoParaBrisa: razao(0.138, -0.15, 0.35),
    inclinacaoDoParaBrisa: { tipo: 'numero', unidade: 'graus', padrao: 52, minimo: 15, maximo: 65, medio: 52 },
    comprimentoDoTeto: razao(0.297, 0.15, 0.5),
    faceCentralDoTeto: razao(0.491, 0, 0.8),
    picoDoTeto: mm(30, 0, 60),
    fimDaEstufa: razao(-0.031, -0.3, 0.3),
    afunilamentoDaEstufa: mm(175, 0, 200),
    molduraDaJanela: mm(40, 30, 120),
    /* ombro */
    salienciaDoOmbro: mm(60, 0, 140),
    alturaDoOmbro: razao(0.333, 0, 1),
    /* escolhas */
    ombroDoArco: { tipo: 'escolha', opcoes: ['nenhum', 'labio', 'bolha', 'caixa'], padrao: 'nenhum' },
    perfilDaTraseira: { tipo: 'escolha', opcoes: ['tres-volumes', 'dois-volumes', 'fastback', 'perua'], padrao: 'tres-volumes' },
  },
  restricoes: [
    {
      id: 'arco-traseiro-longe-da-traseira',
      expressao: 'comprimento * (1 - entreEixos - balancoDianteiro) - diametroPneu * altura / 2 * (1 + folgaDoArco) >= 80',
      motivo: 'o arco de trás chega a menos de 80 mm da traseira; diminua o entre-eixos, o balanço dianteiro, o pneu ou a folga do arco, ou alongue o carro',
    },
    {
      id: 'arco-dianteiro-longe-da-frente',
      expressao: 'comprimento * balancoDianteiro - diametroPneu * altura / 2 * (1 + folgaDoArco) >= 80',
      motivo: 'o arco da frente chega a menos de 80 mm da frente; aumente o balanço dianteiro ou diminua o pneu ou a folga do arco',
    },
    {
      id: 'topo-do-arco-abaixo-da-cintura',
      expressao: 'alturaDaCintura * altura - diametroPneu * altura / 2 * (2 + folgaDoArco) >= 60',
      motivo: 'o topo do arco fica a menos de 60 mm da cintura; suba a cintura ou diminua o pneu ou a folga do arco',
    },
    {
      id: 'arcos-nao-se-tocam',
      expressao: 'entreEixos * comprimento - diametroPneu * altura * (1 + folgaDoArco) > 0',
      motivo: 'os dois arcos se tocam; aumente o entre-eixos ou diminua o pneu ou a folga do arco',
    },
    {
      id: 'soleira-abaixo-do-arco',
      expressao: 'alturaDaSoleira <= 1 + 0.7 * (1 + folgaDoArco)',
      motivo: 'a soleira passa do centro da roda mais 0,7 do raio do arco, e o arco não tem onde começar; baixe a soleira',
    },
    {
      id: 'pneu-dentro-da-lataria',
      quando: { ombroDoArco: ['nenhum'] },
      expressao: 'recuoDaRoda >= 0',
      motivo: 'sem ombro, a face de fora do pneu sai da lataria; use recuoDaRoda de 0 para cima ou um ombro',
    },
    {
      id: 'para-brisa-atras-do-nariz',
      expressao: '0.908219 * balancoDianteiro + baseDoParaBrisa * entreEixos > 0',
      motivo: 'o pé do para-brisa passa à frente do nariz; aumente baseDoParaBrisa ou o balanço dianteiro',
    },
    {
      id: 'teto-antes-do-vidro-traseiro',
      expressao: 'comprimento * entreEixos * (1 - baseDoParaBrisa - fimDaEstufa) - (altura - picoDoTeto - alturaDaCintura * altura) * 0.958333 * tan(inclinacaoDoParaBrisa) - comprimentoDoTeto * comprimento > 0',
      motivo: 'a borda de trás do teto passa do pé do vidro traseiro, e a estufa sai fora de ordem; encurte o teto, ponha o para-brisa mais em pé ou mais à frente, ou leve o fim da estufa para trás',
    },
    {
      id: 'teto-de-ao-menos-150',
      expressao: 'comprimentoDoTeto * comprimento >= 150',
      motivo: 'o teto fica com menos de 150 mm entre as bordas; aumente comprimentoDoTeto',
    },
    {
      id: 'vidro-traseiro-antes-da-cauda',
      quando: { perfilDaTraseira: ['tres-volumes'] },
      expressao: 'fimDaEstufa * entreEixos + 0.876471 * (1 - entreEixos - balancoDianteiro) > 0',
      motivo: 'no três volumes, o pé do vidro traseiro passa da cauda e a tampa some; leve o fim da estufa para a frente',
    },
  ],
  portas: [],
  ferramentas: ['booleana', 'esqueleto', 'perfil'],
  perguntas: {
    carroceria: [
      'O corpo de baixo e a estufa leem como um carro de três volumes de base, com a estufa mais estreita que a lataria?',
      'O para-brisa, o teto e o vidro traseiro ficam nas linhas da prancha, ou alguma coluna sai larga demais?',
      'Os arcos das rodas ficam redondos o bastante com 12 lados?',
    ],
    roda: [
      'A roda fica dentro do arco, com o vértice de baixo no chão e a face de fora rente à lataria?',
    ],
  },
});
