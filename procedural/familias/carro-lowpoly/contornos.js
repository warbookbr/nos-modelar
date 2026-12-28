/* contornos.js — os contornos 2D da família carro-lowpoly nas vistas lateral, frontal e planta (a de cima), por conta
   direta dos parâmetros da ficha do motor
   (docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/FICHA-DO-MOTOR.md), antes de existir malha.

   Função pura, sem estado e sem aleatoriedade: os mesmos parâmetros dão os mesmos contornos. Os nomes de trecho e de
   ponto são os das folhas da prancha aprovada do carro de base (procedural/pecas/carro-lowpoly-base/referencias/), que
   tools/modelar/prancha/prancha-contra-contornos.mjs compara trecho a trecho. A família não importa aquelas folhas nem o
   esqueleto delas: o que é medida sai dos parâmetros; o que é forma de escolha (o perfil da frente, o da traseira e a
   seção de frente) é forma pronta, guardada aqui como dado, em que cada coordenada é a fração entre duas âncoras
   calculadas dos parâmetros. Mudar o comprimento ou a altura estica a forma entre as âncoras.

   Referencial das vistas, o mesmo das folhas: lateral em [z, y], frente em +z, chão em y = 0, origem no meio do
   entre-eixos; frontal em [x, y], com x positivo à direita do desenho; planta em [z, x].

   As formas foram colhidas uma vez da prancha aprovada em 2026-12-19, com os parâmetros sem arredondamento do carro de
   base; os casos que nenhum parâmetro da ficha dá estão em
   docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/TENTATIVAS.md. */

import { CABINE, ladoDaMoldura, medidasDaCabine } from './cabine-aberta.js';
import { cinturaArredondada, meiaAbertura, parametrosComRaio, raioQueCabe } from './arredondado.js';

/* Os 27 parâmetros numéricos da ficha, na ordem dela. */
export const PARAMETROS = Object.freeze([
  'comprimento', 'largura', 'altura', 'entreEixos', 'balancoDianteiro', 'diametroPneu', 'larguraPneu', 'recuoDaRoda',
  'alturaDaSoleira', 'alturaDaCintura', 'folgaDoArco', 'ladosDoArco', 'ladosDoPneu',
  'alturaDoNariz', 'alturaDaCauda', 'afunilamentoDaFrente', 'afunilamentoDaTraseira',
  'baseDoParaBrisa', 'inclinacaoDoParaBrisa', 'comprimentoDoTeto', 'faceCentralDoTeto', 'picoDoTeto', 'fimDaEstufa',
  'afunilamentoDaEstufa', 'molduraDaJanela', 'salienciaDoOmbro', 'alturaDoOmbro',
]);
/* O que entrou depois da ficha, com o valor de quem não o traz: a escala das medidas de gente da cabine aberta (`cabine-aberta.js`)
   e o raio das quinas da lataria (`arredondado.js`). */
export const PARAMETROS_DEPOIS_DA_FICHA = Object.freeze({ escalaDaCabine: 1, raioDosCantos: 0 });
/* os lados do arco e do pneu do carro detalhado, no lugar dos do perfil */
const LADOS_DO_DETALHADO = 16;

/* As escolhas entre formas prontas, com as opções que já têm forma colhida. A primeira de cada uma é a da prancha
   aprovada em 2026-12-18, que vale para o esqueleto pedido sem a escolha; o padrão da família é o do contrato (`familia.json`), as
   escolhas do carro de base desde 2026-12-22. As outras opções da ficha entram quando a pessoa as aprovar. */
export const ESCOLHAS = Object.freeze({
  ombroDoArco: Object.freeze(['nenhum']),
  /* o perfil da traseira (`TRASEIRA`): o três volumes, com porta-malas, o hatch e a perua, de dois volumes, a picape, com caçamba, o SUV e a van, com
     o vidro traseiro até a face de trás, ou o conversível, sem a cabine */
  perfilDaTraseira: Object.freeze(['tres-volumes', 'hatch', 'perua', 'picape', 'suv', 'van', 'conversivel']),
  /* a cabine da picape (`CABINES`); nos outros perfis não muda o carro */
  cabine: Object.freeze(['simples', 'estendida', 'dupla']),
  /* as portas do SUV e da van (`PORTAS_DO_SUV`, `PORTAS_DA_VAN`); nos outros perfis não muda o carro */
  portas: Object.freeze(['quatro', 'quatro-longo', 'duas']),
  /* na van, as janelas do lado: todas, ou só a da porta da frente, o furgão; nos outros perfis não muda o carro */
  janelasDoLado: Object.freeze(['todas', 'so-na-frente']),
  /* os lugares do conversível (`LUGARES`); nos outros perfis não muda o carro */
  lugares: Object.freeze(['quatro', 'dois', 'quatro-com-barra']),
  /* o ombro da cintura na seção de frente, entre a lateral reta e o pé da estufa (`SECAO.corpoDeBaixo`) */
  ombro: Object.freeze(['duplo', 'simples', 'reto']),
  /* o teto, no comprimento e no canto com o para-brisa e o vidro traseiro (`TETOS`) */
  teto: Object.freeze(['tres-faces', 'plano', 'plano-sem-chanfro']),
  /* o porta-malas, na lateral e na seção acima do pé da estufa (`PORTA_MALAS`) */
  portaMalas: Object.freeze(['com-quebra', 'sem-quebra', 'tampa-no-pe']),
  /* o alto do para-brisa e o do vidro traseiro, na rampa de cada um (`TOPOS_DOS_VIDROS`) */
  topoDoParaBrisa: Object.freeze(['no-teto', 'nas-janelas', 'no-corte-das-portas']),
  topoDoVidroTraseiro: Object.freeze(['no-teto', 'nas-janelas', 'no-corte-das-portas']),
  /* a camada de detalhes (`detalhes.js`): a fresta das portas e da soleira e o para-choque */
  fresta: Object.freeze(['nenhuma', 'vinco', 'linha']),
  paraChoque: Object.freeze(['na-lataria', 'peca']),
  /* as luzes, da mesma camada (`LUZES`, abaixo) */
  farois: Object.freeze(['nenhum', 'dois-retangulares']),
  lanternas: Object.freeze(['nenhuma', 'nos-cantos']),
  /* a roda: o pneu com o aro e a calota afundada (`roda.js`), ou só o pneu, um cilindro liso (`liso`) */
  aro: Object.freeze(['liso', 'calota']),
  /* os cantos da lataria acima do para-choque, onde há luz (`CANTOS`, abaixo) */
  cantos: Object.freeze(['chanfro-inteiro', 'chanfro-ate-o-ombro', 'reto', 'chanfro-nas-luzes']),
  /* o chanfro do ombro no capô, onde o capô desce abaixo do pé da estufa (`OMBRO_NA_FRENTE`, abaixo) */
  ombroNaFrente: Object.freeze(['afinando', 'constante']),
  /* o nível de detalhe (`detalhado.js` e `realista-pedido.js`), que muda aqui só os lados do arco e do pneu, e as escolhas do realista: como
     o carro se divide, o desenho das luzes e, nas portas em peças, o quanto cada uma está aberta */
  detalhe: Object.freeze(['simples', 'detalhado', 'realista']),
  construcao: Object.freeze(['inteiro', 'portas', 'interior']),
  farol: Object.freeze(['projetores', 'regua', 'refletor']),
  aberturaDianteiraEsq: Object.freeze(['fechada', 'meia', 'aberta']),
  aberturaDianteiraDir: Object.freeze(['fechada', 'meia', 'aberta']),
  aberturaTraseiraEsq: Object.freeze(['fechada', 'meia', 'aberta']),
  aberturaTraseiraDir: Object.freeze(['fechada', 'meia', 'aberta']),
});
/** As escolhas que só valem no `detalhe: 'realista'`; nenhuma muda contorno daqui. */
export const ESCOLHAS_DO_REALISTA = Object.freeze(Object.keys(ESCOLHAS).filter((nome) => nome === 'construcao' || nome === 'farol' || nome.startsWith('abertura')));

/* O chanfro do ombro no capô, a escolha `ombroNaFrente`, pedida pelo crítico da rodada 7 do carro de base (2026-12-21): o capô desce do
   pé do para-brisa ao nariz abaixo da altura do pé da estufa, e o chanfro do ombro, que a seção de frente põe entre a linha do ombro e
   o pé, fica entre a linha do ombro e o capô.
   - `afinando`, o padrão, o carro de antes da escolha: a seção é a mesma no comprimento inteiro, e o chanfro afina com a descida do
     capô, de inteiro onde o capô passa do pé a quase nada no nariz; vista de três quartos, uma cunha entre o farol e o pé do para-brisa.
   - `constante`: a linha do ombro fica na altura dela até o nariz, e a borda do capô entra na planta para o chanfro manter, em cada
     estação do capô abaixo do pé (onde ele cruza o pé e cada vértice do perfil dele até o nariz), a largura que tem na seção, da linha
     do ombro ao pé; entre as estações o chanfro é a superfície regrada das duas bordas, em dois triângulos planos por trecho. Atrás, a
     tampa no pé deixa o chanfro inteiro até a cauda nos dois casos. No `duplo`, os dois chanfros giram juntos em volta da linha do
     ombro, com o vinco do meio; no `reto` não há chanfro e a escolha não muda o carro. */
export const OMBRO_NA_FRENTE = ESCOLHAS.ombroNaFrente;

/* Os cantos da lataria acima do para-choque, a escolha `cantos`, que só vale na ponta que tem luz (sem luz, o canto é reto), pedidos pela
   pessoa em 2026-12-21 ao estranhar o encontro do corte do canto com a linha do ombro:
   - `chanfro-inteiro`, o carro de antes da escolha: o corte do afunilamento vai do alto do para-choque até acima do carro, e
     corta também o chanfro do ombro, o capô e a tampa no canto.
   - `chanfro-ate-o-ombro`: o mesmo corte, do alto do para-choque à linha do ombro (o alto da lateral reta, `corpo`), e acima dela a
     lataria fica inteira; o alto do corte é a linha do ombro que dobra o canto.
   - `reto`, o padrão: sem corte; o canto fica em ângulo reto, e a luz que dobra o canto passa da face da ponta à lateral em 90 graus, até o mesmo z.
   - `chanfro-nas-luzes`: o corte só na faixa das luzes, do alto do para-choque ao alto da luz mais alta daquela ponta, e acima a lataria
     volta ao canto reto. */
export const CANTOS = ESCOLHAS.cantos;
/* no `chanfro-nas-luzes`, o corte passa do alto da luz por esta margem, em mm: com o alto do corte no da luz, o alto da peça ficava no
   plano da prateleira, e a borda de cima da face do afunilamento sumia sobre a dobra da luz */
export const MARGEM_DO_CORTE_NAS_LUZES = 20;

/* A fresta das portas, a escolha `fresta`, da camada de detalhes (`detalhes.js`), pedida pelo crítico da rodada 5 do carro de base (as
   linhas de porta e de soleira que a folha lateral desenha e o modelo não tinha):
   - `nenhuma`: a lataria sem a linha, o carro de antes da camada de detalhes.
   - `vinco`, o padrão: a carroceria perde um sulco raso em volta de cada porta, centrado na linha da folha; o fundo e as paredes do sulco ficam à
     vista, na cor da lataria.
   - `linha`: o mesmo sulco, cheio por uma tira rente (a parte `frestas`), com a face de fora no plano da lataria, como o vidro rente, a
     que a receita dá um material próprio: a linha fica desenhada na cor, sem degrau. */
export const FRESTAS = ESCOLHAS.fresta;
/* O para-choque, a escolha `paraChoque`, da mesma camada, pedido pelo crítico da rodada 5 (o retorno do para-choque pelo flanco, que a
   folha lateral desenha com uns 200 mm em cada ponta e que, rente à lataria, não aparecia):
   - `na-lataria`: o para-choque é parte da carroceria, o carro de antes da camada de detalhes.
   - `peca`, o padrão: cada para-choque é um sólido à parte (a parte `paraChoques`), a interseção do corpo de baixo com a caixa que a folha lateral
     desenha, e a carroceria perde esse volume; a face de fora fica onde a lataria estava, e a receita dá a ele um material próprio. */
export const PARA_CHOQUES = ESCOLHAS.paraChoque;

/* O alto do para-brisa e o do vidro traseiro, as escolhas `topoDoParaBrisa` e `topoDoVidroTraseiro`, pedidas pela pessoa em 2026-12-20
   ("desce o alto do parabrisa, cria tipo uma soleira, digo, aumenta a lataria"):
   - `no-teto`: o vidro sobe pela rampa até a borda do teto no `tres-faces` e, nos planos, até uma moldura abaixo do alto.
   - `nas-janelas`: a borda de cima do vidro, na face de fora, fica na altura do alto das janelas laterais (`yTopoDasJanelas`, a borda
     de cima delas, `molduraDaJanela` abaixo do alto das portas), e a lataria entre o vidro e o teto fica mais larga; os lados e o pé
     do vidro não mudam (`vidros.js`).
   - `no-corte-das-portas`, o padrão, pedido pela pessoa em 2026-12-21 ("o topo do para-brisa alinhado com o corte das portas"): o mesmo, com a
     borda de cima do vidro na altura do alto das portas (`yAltoDaPorta`, o corte delas), `molduraDaJanela` acima do alto das janelas. */
export const TOPOS_DOS_VIDROS = ESCOLHAS.topoDoParaBrisa;
/** A altura da borda de cima do vidro de rampa com o alto dado, no esqueleto `E`: a do alto das janelas no `nas-janelas`, a do alto das
    portas no `no-corte-das-portas`, e `null` no `no-teto`, em que o vidro vai até o teto. */
export function yDoAltoDoVidro(E, topo) {
  if (topo === 'nas-janelas') return E.yTopoDasJanelas;
  if (topo === 'no-corte-das-portas') return E.yAltoDaPorta;
  if (topo === 'no-teto') return null;
  throw new Error(`carro-lowpoly: alto do vidro ${JSON.stringify(topo)}; os que existem são ${TOPOS_DOS_VIDROS.join(', ')}`);
}

/* As formas do porta-malas, a escolha `portaMalas`, pedidas para a pessoa comparar na rodada 4 (2026-12-20). No carro da prancha a
   tampa sobe acima do pé da estufa (990 no pé do vidro traseiro, 962 na quebra e 906 na cauda, contra o pé em 905), e acima do pé o corpo de
   baixo tem a seção da estufa: a lateral do porta-malas segue a inclinação da cabine, uma cunha no tom da estufa.
   - `com-quebra`, o carro da prancha: a tampa desce do pé do vidro traseiro numa faceta curta (`quebraDaTampa`) antes do plano dela.
   - `sem-quebra`: sem a faceta, a tampa vai reta do pé do vidro traseiro à cauda; a cunha fica.
   - `tampa-no-pe`, o padrão: o vidro traseiro desce pela reta dele até a altura do pé da estufa, e a tampa fica nela até a cauda, sem a quebra:
     nada do porta-malas passa do pé, e a lateral dele não tem a inclinação da cabine.
   A seção do corpo de baixo a prumo acima do pé (`lateral-a-prumo`, o ensaio de 2026-12-20) ficou de fora: os degraus no pé das colunas
   (6 a 23 mm) e a faixa a prumo (21 a 36 mm) são faces estreitas que nenhuma folha pede, em todos os perfis (TENTATIVAS.md). */
export const PORTA_MALAS = ESCOLHAS.portaMalas;

/* As formas do teto, a escolha `teto`. A borda do teto é sempre a altura `altura - picoDoTeto`, de onde a ficha mede o vão do teto
   (`comprimentoDoTeto`) e de onde as janelas laterais saem; o que muda é o que sobe dela ao alto:
   - `tres-faces`, o carro de base de 2026-12-19: o para-brisa e o vidro traseiro sobem até a borda do teto, e o teto tem três faces
     no comprimento, a central plana na altura do pico, de `faceCentralDoTeto` do vão, e duas rampas que descem dela às bordas dos
     vidros; o chanfro lateral do teto vai da borda lateral ao alto, e cada canto é cortado pelo plano dos três pontos do canto
     (`cortes` da estufa). O vidro vai de coluna a coluna, pela seção dos vidros (`SECAO.vidros`), e o plano do corte passa pelo canto
     dele: a lataria entre o vidro e o corte afina a zero no canto.
   - `plano`: o para-brisa e o vidro traseiro sobem pela mesma reta até o alto, e o teto é uma face só, plana, do alto de um ao alto
     do outro, com o chanfro lateral; o canto do teto é o encontro de três faces (o vidro, o chanfro e o teto), sem corte.
   - `plano-sem-chanfro`, o padrão: o teto plano, e a face lateral da estufa sobe reta, pela reta do pé à borda lateral, até o alto.
   Nos dois planos, o para-brisa e o vidro traseiro saem da face da rampa por deslocamento, como as janelas da porta: a borda de fora
   da face (a face lateral, o chanfro e a borda de cima) deslocada `molduraDaJanela` mm para dentro, na perpendicular e no plano da
   rampa; embaixo, o vidro encosta no pé (`vidros.js`). A lataria em volta do vidro fica com a mesma largura, sem afinar no canto.
   O teto de rampas curtas (as três faces com a face central de 70 a 84% do vão) ficou de fora: o corte do canto deixava na rampa de trás
   um vértice a 2 mm do canto do vidro, e as faces finas do carro de base passavam de 13 a 14 (TENTATIVAS.md, 2026-12-20). */
export const TETOS = ESCOLHAS.teto;

/* ------------------------------------------------------------ formas prontas, colhidas da prancha aprovada */
/* Uma coordenada é o nome de uma âncora, ou [âncora de, âncora até, fração]. */

/* Perfil da frente na lateral: do pé (fim do arco dianteiro) ao pé do para-brisa, que é a âncora da estufa. As alturas de
   baixo vão do chão ao nariz; o z, do eixo dianteiro à ponta. */
const FRENTE = Object.freeze({
  pe: ['chao', 'yNariz', 0.290909],
  linha: [
    { z: ['zD', 'zFrente', 0.849315], y: ['chao', 'yNariz', 0.317576] },
    { z: ['zD', 'zFrente', 0.908219], y: ['chao', 'yNariz', 0.484848] },
    { z: 'zFrente', y: ['chao', 'yNariz', 0.484848] },
    { z: 'zFrente', y: ['chao', 'yNariz', 0.642424] },
    { z: ['zD', 'zFrente', 0.908219], y: ['chao', 'yNariz', 0.642424] },
    { nome: 'nariz', z: ['zD', 'zFrente', 0.908219], y: 'yNariz' },
    { z: ['zBasePB', 'zFrente', 0.537037], y: ['yNariz', 'yBasePB', 0.594286] },
  ],
  /* a altura do pé do para-brisa, que nenhum parâmetro dá: da cintura à borda do teto */
  basePB: ['yCintura', 'yBordaDoTeto', 0.041667],
  pontos: { pontaDianteira: { z: 'zFrente', y: ['chao', 'yNariz', 0.563636] } },
  /* na planta: a face da frente na largura afunilada, com o chanfro a 45° até o flanco; a ponta fica no meio da face */
  planta: { chanfroGraus: 45 },
});

/* Perfil da traseira na lateral, do topo do vidro traseiro ao pé (começo do arco traseiro). O z vai do eixo traseiro à
   ponta de trás; as alturas de baixo, do chão à cauda.
   - `tres-volumes`, o padrão: a tampa do porta-malas vai do pé do vidro traseiro à cauda e dela desce à face de trás.
   - `hatch`, a traseira em pé que a pessoa escolheu por esboço em 2026-12-23: sem tampa nem cauda, a lataria vai do pé do vidro traseiro
     direto ao alto da face de trás. O vidro desce sempre ao pé da estufa (`semPortaMalas`), e a escolha `portaMalas` não muda o carro. O
     pé do vidro fica à frente da face de trás, pela restrição `estufa-antes-da-face-de-tras`. Da face de trás para baixo a forma
     é a do três volumes, e as lanternas e o para-choque são os mesmos.
   - `perua`, a que a pessoa desenhou por cima do esboço em 2026-12-23: a traseira do hatch, com o teto até perto da ponta, e o `lado` dela:
     duas portas (sem a porta de trás, nem o sulco dela), a coluna do meio mais à frente (`colunaB`), com a linha da frente da porta
     (`joelho`) onde ela estava antes de a pessoa tirar 130 mm do meio da porta, em 2026-12-24, e a janela de trás fixa, com a borda de trás dada
     na própria janela (`janelaDeTras`): em cada altura, a fração `t` do caminho da reta do vidro traseiro do carro à coluna do meio. A
     coluna que sobra entre a janela e o vidro alarga de cima para baixo. O lado vem da opção, e não de escolha à parte: as duas
     portas e a janela foram desenhadas para este contorno, e a escolha solta pediria forma para o sedã e o hatch também. */
const FACE_DE_TRAS = Object.freeze([
  { nome: 'altoDaFaceTraseira', z: ['zT', 'zTras', 0.924706], y: ['chao', 'yCauda', 0.895028] },
  { z: ['zT', 'zTras', 0.924706], y: ['chao', 'yCauda', 0.618785] },
  { z: 'zTras', y: ['chao', 'yCauda', 0.618785] },
  { z: 'zTras', y: ['chao', 'yCauda', 0.453039] },
  { z: ['zT', 'zTras', 0.924706], y: ['chao', 'yCauda', 0.453039] },
  { z: ['zT', 'zTras', 0.870588], y: ['chao', 'yCauda', 0.314917] },
]);
const DE_TRAS = Object.freeze({
  'tres-volumes': Object.freeze({
    pe: ['chao', 'yCauda', 0.314917],
    /* a altura do pé do vidro traseiro, que nenhum parâmetro dá: da cintura à borda do teto */
    baseTampa: ['yCintura', 'yBordaDoTeto', 0.166667],
    linha: [
      { nome: 'quebraDaTampa', z: ['zBaseTampa', 'zTras', 0.064935], y: ['yCauda', 'yBaseTampa', 0.670588] },
      { nome: 'cauda', z: ['zT', 'zTras', 0.876471], y: 'yCauda' },
      ...FACE_DE_TRAS,
    ],
    pontos: { pontaTraseira: { z: 'zTras', y: ['chao', 'yCauda', 0.535912] } },
    /* na planta: a face de trás em fração da meia largura, com o chanfro a 45° até o flanco */
    planta: { chanfroGraus: 45, face: ['zero', 'meiaLargura', 0.927273] },
  }),
  hatch: Object.freeze({
    semPortaMalas: true,
    pe: ['chao', 'yCauda', 0.314917],
    baseTampa: ['yCintura', 'yBordaDoTeto', 0.166667],
    linha: FACE_DE_TRAS,
    pontos: { pontaTraseira: { z: 'zTras', y: ['chao', 'yCauda', 0.535912] } },
    planta: { chanfroGraus: 45, face: ['zero', 'meiaLargura', 0.927273] },
  }),
});
/* A picape, a que a pessoa aprovou por desenho em 2026-12-24 (docs/modelar/banco-de-provas/picape-lowpoly-2026-12-24): a cabine acaba na
   parede dela, e dali a lataria segue na altura do pé da estufa até a tampa, com a caçamba aberta por cima (`CACAMBA`). A tampa desce
   inclinada da borda à linha do ombro e em pé dali ao para-choque.

   O que muda de uma cabine para a outra fica em `CABINES`, uma entrada por opção da escolha `cabine`:
   - `paredeEmPe`: a parede de trás é vertical, no fim do teto (`comprimentoDoTeto`), e `fimDaEstufa` não muda o carro. Sem ela, a parede
     vai do fim do teto ao pé que o `fimDaEstufa` dá, deitada, como o vidro traseiro dos outros perfis.
   - `lado`: o mesmo campo da perua. Sem a `janelaDeTras` o lado só tem a janela da porta; com ela, a janela fixa atrás da porta. A
     `portaDeTras` é a segunda porta: a borda de trás dela (`coluna`), como em `VAO_DAS_PORTAS.colunaTraseira`, e o `recorte`, que desce
     em pé da cintura ao `pe`, vai à `quina` e dela ao fundo, em raios do arco a partir do centro da roda (as alturas do `pe` e da `quina`
     para cima, e as distâncias da `quina` e do `fundo` para a frente). Nenhum trecho chega a menos de 1,1 raio do centro. Sem o `lado`, as
     duas portas do sedã.
   A caçamba, a linha entre ela e a cabine e a tampa saem da parede, qualquer que seja a cabine. */
const CABINES = Object.freeze({
  simples: Object.freeze({ paredeEmPe: true, lado: Object.freeze({ colunaB: ['zBasePB', 'zBaseTampa', 0.918531], joelho: 0.1141 }) }),
  estendida: Object.freeze({ lado: Object.freeze({ colunaB: ['zBasePB', 'zBaseTampa', 0.710244], joelho: 0.110837, janelaDeTras: Object.freeze({ alto: 0.171894, cintura: 0.199986 }) }) }),
  dupla: Object.freeze({
    lado: Object.freeze({ colunaB: ['zBasePB', 'zBaseTampa', 0.562795], joelho: 0.118882, portaDeTras: Object.freeze({ coluna: Object.freeze([{ y: 'yAltoDaPorta', t: 0.061358 }, { y: 'yCintura', t: 0.080976 }]), recorte: Object.freeze({ pe: 1.1535, quina: Object.freeze([1.312, 0.7724]), fundo: 1.4118 }) }) }),
  }),
});
/** A largura das frestas (`detalhes.js`), em mm. */
export const LARGURA_DA_FRESTA = 8;
/* A caçamba, em mm onde não diz: a `folga` da parede da cabine à linha que as separa, a espessura das paredes (`parede`) na borda, a altura
   do piso, e a `capa`, a chapa entre o arco da roda e o volume que o cobre por dentro. O piso fica ao menos `sobreOParaChoque` acima do
   para-choque de trás, que enche a lataria de lado a lado e apareceria dentro dela; o volume entra ao menos `volume` na caçamba. */
export const CACAMBA = Object.freeze({ folga: 40, parede: 70, piso: ['ySoleira', 'yCintura', 0.462647], capa: 40, sobreOParaChoque: 20, volume: 100 });
/* As linhas da picape, que a fresta desenha: a da cabine com a caçamba, da borda à quina da soleira, e as duas da tampa, a `daLanterna` mm da
   borda de dentro de cada lanterna, da borda ao para-choque. */
const LINHA_DA_TAMPA = Object.freeze({ daLanterna: 40 });
/* O SUV, o que a pessoa aprovou por desenho em 2026-12-25 (docs/modelar/banco-de-provas/suv-lowpoly-2026-12-25), depois de corrigir três
   coisas, que aqui valem em qualquer tamanho por construção:
   - a coluna da frente é fina (`COLUNA_DA_FRENTE_FINA`, em mm na horizontal): a linha da porta fica a `porta` do para-brisa e a borda da
     janela, a `janela` dela, as três paralelas da cintura ao alto;
   - a traseira não tem sobra: `peNaFace` põe o pé do vidro traseiro na face de trás, na altura do pé da estufa, e a face sobe em pé do
     para-choque a ele. O `fimDaEstufa` não muda o carro;
   - cada linha de porta fica no meio da coluna entre as janelas, com uma `molduraDaJanela` de chapa de cada lado.

   O que muda de uma opção de `portas` para outra fica em `PORTAS_DO_SUV`: a linha entre as portas (`colunaB`) e o fim da de trás
   (`fim`), entre o pé do para-brisa e o eixo traseiro, e a borda de trás da janela fixa (`janelaFixa`), como na perua. A `duas` não tem a porta de
   trás. As da `quatro-longo` ficam mais à frente, com a terceira janela mais larga. O fim da porta de trás desce em pé até o círculo de
   `RECORTE_DAS_PORTAS.raio` vezes o raio do arco e segue por ele, em `lados` retas, até a altura do eixo; dali desce em pé. */
const COLUNA_DA_FRENTE_FINA = Object.freeze({ porta: 75, janela: 55 });
const RECORTE_DAS_PORTAS = Object.freeze({ raio: 1.15, lados: 3 });
const PORTAS_DO_SUV = Object.freeze({
  quatro: Object.freeze({ colunaB: 0.489309, fim: 0.857895, janelaFixa: Object.freeze({ alto: 0.257643, cintura: 0.216667 }) }),
  'quatro-longo': Object.freeze({ colunaB: 0.477684, fim: 0.83004, janelaFixa: Object.freeze({ alto: 0.116329, cintura: 0.124138 }) }),
  duas: Object.freeze({ colunaB: 0.58923, janelaFixa: Object.freeze({ alto: 0.097994, cintura: 0.105263 }) }),
});
/* o fundo das portas do SUV, da soleira à cintura: mais perto da soleira, que é alta */
const FUNDO_DAS_PORTAS_ALTAS = ['ySoleira', 'yCintura', 0.026667];
/* A van, a que a pessoa aprovou por desenho em 2026-12-25 (docs/modelar/banco-de-provas/van-lowpoly-2026-12-25): a traseira, a coluna da
   frente e as portas do SUV, com as posições dela em `PORTAS_DA_VAN` (`quatro` é a minivan, `quatro-longo` a van e o furgão), e três coisas
   dela:
   - `portaSobreARoda`: o pé do para-brisa fica perto do eixo dianteiro ou antes dele, e a porta da frente contorna o arco (`emVoltaDoArco`), na mesma distância da
     porta de trás; a que começa antes do eixo anda na horizontal até ele, por cima do arco;
   - `ombroNaFrente`: do pé do para-brisa ao nariz a linha do ombro desce com o capô, até esta fração da altura do ombro abaixo do nariz
     (`cortesDoOmbro`, `camadas.js`). Nivelada, como nos outros, ela passava por cima do nariz. A escolha `ombroNaFrente` não muda a van;
   - `ladoFechavel`: a escolha `janelasDoLado` vale nela. */
const PORTAS_DA_VAN = Object.freeze({
  quatro: Object.freeze({ colunaB: 0.529352, fim: 0.888625, janelaFixa: Object.freeze({ alto: 0.162793, cintura: 0.133929 }) }),
  'quatro-longo': Object.freeze({ colunaB: 0.430359, fim: 0.794296, janelaFixa: Object.freeze({ alto: 0.096998, cintura: 0.092593 }) }),
  duas: Object.freeze({ colunaB: 0.430359, janelaFixa: Object.freeze({ alto: 0.055629, cintura: 0.054152 }) }),
});
/* O conversível, o que a pessoa aprovou por desenho em 2026-12-25 (docs/modelar/banco-de-provas/conversivel-lowpoly-2026-12-25): a lataria do
   SUV até a cintura, com a face de trás em pé e a tampa do porta-malas nivelada na altura do pé da estufa, a linha do ombro da van na
   frente, e a cabine aberta (`cabine-aberta.js`): o vão, a moldura do para-brisa, os bancos e o resto do interior. O teto, as janelas e o vidro de trás não
   existem, e os parâmetros deles não mudam o carro.

   O que muda de uma opção de `lugares` para outra fica em `LUGARES`: o fim da porta (`colunaB`) e o do vão, em fração do pé do para-brisa
   ao eixo de trás; o banco de trás (`atras`); a `barra`, em mm atrás do fim da porta; e a altura da `capota` recolhida, em fração da cintura
   ao alto do carro. */
const LUGARES = Object.freeze({
  quatro: Object.freeze({ colunaB: 0.585714, fimDoVao: 0.971429, atras: true, capota: 0.255556 }),
  dois: Object.freeze({ colunaB: 0.581006, fimDoVao: 0.709497, barra: 70 }),
  'quatro-com-barra': Object.freeze({ colunaB: 0.553398, fimDoVao: 0.966019, atras: true, barra: 0, capota: 0.319149 }),
});
const TRASEIRA = Object.freeze({
  ...DE_TRAS,
  suv: Object.freeze({
    ...DE_TRAS.hatch,
    linha: Object.freeze(FACE_DE_TRAS.slice(1)),
    peNaFace: FACE_DE_TRAS[0].z,
    /* a face das lanternas sobe à linha do ombro, um ponto no meio da face em pé */
    altoDaFaceTraseira: Object.freeze({ z: FACE_DE_TRAS[0].z, y: Object.freeze(['ySoleira', 'yCintura', 0.839416]) }),
    portas: PORTAS_DO_SUV,
  }),
  van: Object.freeze({
    ...DE_TRAS.hatch,
    linha: Object.freeze(FACE_DE_TRAS.slice(1)),
    peNaFace: FACE_DE_TRAS[0].z,
    altoDaFaceTraseira: Object.freeze({ z: FACE_DE_TRAS[0].z, y: Object.freeze(['ySoleira', 'yCintura', 0.839416]) }),
    portas: PORTAS_DA_VAN,
    ombroNaFrente: 1 / 3,
    ladoFechavel: true,
    portaSobreARoda: true,
  }),
  conversivel: Object.freeze({
    ...DE_TRAS.hatch,
    linha: Object.freeze(FACE_DE_TRAS.slice(1)),
    peNaFace: FACE_DE_TRAS[0].z,
    altoDaFaceTraseira: Object.freeze({ z: FACE_DE_TRAS[0].z, y: Object.freeze(['ySoleira', 'yCintura', 0.839416]) }),
    lugares: LUGARES,
    ombroNaFrente: 1 / 3,
  }),
  picape: Object.freeze({
    ...DE_TRAS.hatch,
    linha: Object.freeze([
      { nome: 'bordaDaTampa', z: ['zT', 'zTras', 0.8845], y: 'yCintura' },
      { nome: 'altoDaFaceTraseira', z: ['zT', 'zTras', 0.924706], y: ['ySoleira', 'yCintura', 0.839416] },
      ...FACE_DE_TRAS.slice(1),
    ]),
    cabines: CABINES,
  }),
  perua: Object.freeze({
    ...DE_TRAS.hatch,
    lado: Object.freeze({ colunaB: ['zBasePB', 'zBaseTampa', 0.445424], joelho: 0.07633, janelaDeTras: Object.freeze({ alto: 0.111221, cintura: 0.16128 }) }),
  }),
});

/* Seção de frente, meio lado (x > 0): o corpo de baixo, da soleira à cintura, e a estufa, da cintura ao teto. Nenhum
   parâmetro da ficha dá estas posições além da meia largura, da cintura, da altura e do afunilamento da estufa.

   O corpo de baixo tem uma forma por opção da escolha `ombro`, o ombro da cintura entre a lateral reta e o pé da estufa, e cada
   vértice dele é um vinco que corre o carro inteiro, no pé das janelas e nas bordas do capô e do porta-malas:
   - `duplo`, o carro da prancha aprovada: a lateral reta até y 800, um chanfro a 800 em y 880 e outro ao pé da estufa,
     775 em y 905; três vincos.
   - `simples`, o padrão: um chanfro só, da lateral em y 800 ao pé da estufa; dois vincos.
   - `reto`: sem ombro, a lateral sobe reta até a altura do pé da estufa, e a estufa nasce na meia largura; um vinco, no pé das
     janelas.
   `fundoDaEstufa` é a altura em que a camada da estufa fecha embaixo, por dentro do corpo: a do chanfro de cima do duplo, no
   duplo e no simples (no simples, a do vinco de baixo, em y 800, ficava abaixo do alto do arco traseiro no perfil baixo, e o fundo
   da estufa aparecia no arco em duas faces de 0,5 e 6,6 mm); no reto, a do pé, porque abaixo dele a reta da estufa sai da lateral,
   e a estufa encosta no alto do corpo. */
const LATERAL_RETA = [
  { x: ['zero', 'meiaLargura', 0.957576], y: 'ySoleira' },
  { x: 'meiaLargura', y: ['ySoleira', 'yCintura', 0.153285] },
];
const ALTURA_DO_PE = ['ySoleira', 'yCintura', 0.992701];
const PE_DO_OMBRO = { x: ['zero', 'meiaLargura', 0.939394], y: ALTURA_DO_PE };
const SECAO = Object.freeze({
  corpoDeBaixo: Object.freeze({
    duplo: [
      ...LATERAL_RETA,
      { x: 'meiaLargura', y: ['ySoleira', 'yCintura', 0.839416] },
      { x: ['zero', 'meiaLargura', 0.969697], y: ['ySoleira', 'yCintura', 0.956204] },
      PE_DO_OMBRO,
    ],
    simples: [...LATERAL_RETA, { x: 'meiaLargura', y: ['ySoleira', 'yCintura', 0.839416] }, PE_DO_OMBRO],
    reto: [...LATERAL_RETA, { x: 'meiaLargura', y: ALTURA_DO_PE }],
  }),
  fundoDaEstufa: Object.freeze({
    duplo: ['ySoleira', 'yCintura', 0.956204],
    simples: ['ySoleira', 'yCintura', 0.956204],
    reto: ALTURA_DO_PE,
  }),
  /* a estufa começa no último ponto do corpo de baixo */
  estufa: [
    { x: 'xBordaDoTeto', y: ['yCintura', 'yBordaDoTeto', 0.9375] },
    { x: ['zero', 'xBordaDoTeto', 0.892308], y: 'altura' },
  ],
  /* a seção dos vidros de frente e de trás, colhida das folhas frontal e superior: a borda do para-brisa estreita de 690 no
     pé a 590 na borda do teto, mais estreita que a estufa (o vidro traseiro, de 680 a 590, segue a mesma reta) */
  vidros: [
    { x: ['xBordaDoTeto', 'meiaLargura', 0.228571], y: 'yBasePB' },
    { x: ['zero', 'xBordaDoTeto', 0.907692], y: 'yBordaDoTeto' },
  ],
});

/* O vão das portas acima da cintura, na lateral, colhido da folha lateral: a borda de fora das portas, de onde as janelas
   saem por deslocamento de `molduraDaJanela`. A coluna B, emenda das duas portas, vai em z do pé do para-brisa ao pé do vidro
   traseiro; as alturas vão da cintura à borda do teto. Cada ponto da frente e de trás é dado pela altura e pela fração `t` do
   caminho entre a linha da coluna naquela altura (do pé do para-brisa ou do vidro traseiro à estação da borda do teto na altura da
   borda lateral, e a vertical do pé do vidro abaixo dele) e a coluna B, de modo que o vão fica dentro da face quando a estufa
   muda. A linha é a da coluna recuada que a estufa teve até 2026-12-19, guardada como referência das frações colhidas da folha
   lateral; a coluna da estufa fica agora no plano do vidro, à frente dela, e a face lateral vai até ele. A borda da frente da porta dianteira sobe vertical do pé ao joelho e dali segue paralela ao para-brisa até o
   alto da porta; a borda de trás da traseira desce pela coluna traseira até a cintura. */
const VAO_DAS_PORTAS = Object.freeze({
  altoDaPorta: ['yCintura', 'yBordaDoTeto', 0.906207],
  colunaB: ['zBasePB', 'zBaseTampa', 0.489074],
  joelho: { y: ['yCintura', 'yBordaDoTeto', 0.103756], t: 0.069598 },
  /* a borda de trás da porta traseira, do alto da porta à cintura */
  colunaTraseira: [
    { y: 'yAltoDaPorta', t: 0.190300 },
    { y: ['yCintura', 'yBordaDoTeto', 0.051649], t: 0.262819 },
    { y: 'yCintura', t: 0.263388 },
  ],
});

/* As portas inteiras na lateral, colhidas da folha lateral: abaixo da cintura, a porta dianteira desce do joelho, na vertical, ao fundo
   das portas, e a coluna B, do alto ao fundo; a traseira desce da coluna traseira ao pé dela e contorna o arco traseiro por um polígono
   concêntrico a ele, de `LADOS_DO_RECORTE` lados circunscritos ao raio do ombro do arco mais a folga do ombro à porta (a restrição
   `ombroForaDaPorta` da folha), até o fundo. As alturas vão da soleira à cintura. */
const PORTAS = Object.freeze({
  fundo: ['ySoleira', 'yCintura', 0.094891],
  peDaColunaTraseira: ['ySoleira', 'yCintura', 0.759124],
});
/* a folga do ombro do arco à porta e ao para-choque, em mm: a regra das restrições `ombroForaDaPorta` e `ombroForaDoParaChoque` da folha
   lateral, que a ficha do motor declara como regra, e não como parâmetro */
export const FOLGA_DO_OMBRO = 20;
export const LADOS_DO_RECORTE = 4;
/* O menor trecho do flanco entre o fim do retorno da frente e o nariz, em mm: o farol que dobra o canto vai nele, e no carro de frente
   curta a ponta do ombro chegava ao nariz ou passava dele, com o farol do avesso ou o para-choque sem comprimento (2026-12-22). */
export const FLANCO_MINIMO_DO_FAROL = 60;
/* A menor tira de lataria entre a ponta do para-choque e o arco da roda, em fração do raio do pneu, medida no comprimento, do ponto mais
   largo do arco ao fim do retorno: com menos, a ponta encurta até ela, atrás e na frente. No carro de traseira curta a tira de 20 mm lia
   como lasca (o hatch de 3.600 mm, 2026-12-24). A razão fica abaixo do que os perfis dão: o `compacto`, o mais apertado, chega
   a 0,155 antes de a ponta ficar menor que a volta da lanterna, a frente do `baixo`, que lê bem, tem 0,157, e acima de 0,147 o farol
   do `alto` com o menor balanço dianteiro perde a dobra. As restrições `farol-cabe-na-frente` e `para-choque-dobra-o-canto` a repetem. */
export const TIRA_ANTES_DO_ARCO = 0.145;
/* O retorno do para-choque pelo flanco, da folha lateral: o da frente acaba a `FOLGA_DO_OMBRO` da ponta do ombro do arco dianteiro (o
   raio do ombro a partir do eixo), derivado, ou a `FLANCO_MINIMO_DO_FAROL` do nariz, se a ponta do ombro passa dali; o de trás, numa fração do balanço traseiro, colhida. Nenhum chega ao arco: cada um fica ao
   menos `TIRA_ANTES_DO_ARCO` do raio do pneu além do raio do arco. A altura é a do bloco da frente e da traseira, que o perfil já tem. */
const PARA_CHOQUE = Object.freeze({ fimTraseiro: ['zT', 'zTras', 0.635294] });

/* As luzes, a escolha `farois` na face da frente e a `lanternas` na de trás, da camada de detalhes (`detalhes.js`),
   colhidos das folhas da peça (procedural/pecas/carro-lowpoly-base/referencias/detalhes.mjs e lateral.prancha.mjs), em que a pessoa
   escolheu a frente `dois-retangulares` e a traseira `nos-cantos` (2026-12-20). Desde 2026-12-22 as três são o padrão da família.

   A face de cada luz é a vertical da ponta acima do para-choque: na frente, do alto do bloco do para-choque ao nariz, no z do nariz e
   na meia largura da face do para-choque (`faceF`); atrás, do alto do bloco à face de trás (`altoDaFaceTraseira`), na meia largura
   `AFUNILAMENTO_DOS_CANTOS.faceTraseira`. Com a luz, a lataria acima do para-choque afunila nos dois cantos daquela ponta, vista de
   cima, numa face vertical inclinada, a que a folha de cima desenha (`afunilamentoDa<Frente|Traseira>`): na frente, do fim do retorno
   do para-choque no flanco até o canto da face; atrás, de `AFUNILAMENTO_DOS_CANTOS.inicioTraseiro` até o canto da face. A luz que
   dobra o canto continua nessa face por uma fração do comprimento dela em z, a partir da face (`dobra`).

   Cada peça tem a parte da receita que a pinta, a meia largura em fração da da face (`centro`, a que cruza a linha de centro, ou `de`,
   a borda de dentro) e as alturas em fração do vão da face (`f`). As réguas de dentro da grade, que a folha desenha como linhas, não
   têm largura nem fundo na folha e ficam de fora. */
export const AFUNILAMENTO_DOS_CANTOS = Object.freeze({
  inicioTraseiro: ['zT', 'zTras', 0.517226],
  faceTraseira: ['zero', 'meiaLargura', 0.951515],
});
export const LUZES = Object.freeze({
  farois: Object.freeze({
    'dois-retangulares': Object.freeze([
      { parte: 'grade', nome: 'grade', centro: 0.527009, f: [0.303635, 0.727072] },
      { parte: 'farois', nome: 'farol', de: 0.579710, dobra: 0.594934, f: [0.303635, 0.727072] },
    ]),
  }),
  lanternas: Object.freeze({
    'nos-cantos': Object.freeze([
      { parte: 'lanternas', nome: 'lanterna', de: 0.713376, dobra: 0.433256, f: [0.198196, 0.797753] },
    ]),
  }),
});

/* ------------------------------------------------------------ conta */

class ErroContornos extends Error {
  constructor(mensagem) { super(mensagem); this.name = 'ErroContornos'; }
}

function lerParametros(parametros) {
  if (!parametros || typeof parametros !== 'object') throw new ErroContornos(`parametros: recebido ${typeof parametros}; esperado um objeto com ${PARAMETROS.join(', ')}, ${Object.keys(ESCOLHAS).join(', ')}`);
  const conhecidos = new Set([...PARAMETROS, ...Object.keys(PARAMETROS_DEPOIS_DA_FICHA), ...Object.keys(ESCOLHAS)]);
  const estranhos = Object.keys(parametros).filter((k) => !conhecidos.has(k));
  if (estranhos.length) throw new ErroContornos(`parametros: ${estranhos.join(', ')} não são parâmetros da ficha; esperados ${PARAMETROS.join(', ')}, ${Object.keys(ESCOLHAS).join(', ')}`);
  for (const nome of PARAMETROS) {
    if (typeof parametros[nome] !== 'number' || !Number.isFinite(parametros[nome])) throw new ErroContornos(`parametros.${nome}: recebido ${JSON.stringify(parametros[nome])}; esperado um número finito, com a unidade da ficha do motor`);
  }
  for (const nome of Object.keys(PARAMETROS_DEPOIS_DA_FICHA)) {
    const v = parametros[nome] ?? PARAMETROS_DEPOIS_DA_FICHA[nome];
    if (!(Number.isFinite(v) && (v > 0 || v === PARAMETROS_DEPOIS_DA_FICHA[nome]))) throw new ErroContornos(`parametros.${nome}: recebido ${JSON.stringify(v)}; esperado um número maior que zero, com a unidade do contrato`);
  }
  for (const nome of ['ladosDoArco', 'ladosDoPneu']) {
    if (!Number.isInteger(parametros[nome]) || parametros[nome] < 1) throw new ErroContornos(`parametros.${nome}: recebido ${parametros[nome]}; esperada uma contagem inteira, como 12`);
  }
  for (const [nome, opcoes] of Object.entries(ESCOLHAS)) {
    const v = parametros[nome] ?? opcoes[0];
    if (!opcoes.includes(v)) throw new ErroContornos(`parametros.${nome}: a opção ${JSON.stringify(v)} não tem forma colhida; as que têm são ${opcoes.join(', ')}`);
  }
  return parametros.detalhe === 'detalhado' || parametros.detalhe === 'realista' ? { ...parametros, ladosDoArco: LADOS_DO_DETALHADO, ladosDoPneu: LADOS_DO_DETALHADO } : parametros;
}

/* As âncoras, em mm, que os parâmetros dão. */
export function ancorasDaFamilia(p) {
  const L = p.comprimento;
  const eE = p.entreEixos * L;
  const zD = eE / 2;
  const zFrente = zD + p.balancoDianteiro * L;
  const R = (p.diametroPneu * p.altura) / 2;
  const meiaLargura = p.largura / 2;
  const yCintura = p.alturaDaCintura * p.altura;
  return {
    chao: 0,
    zero: 0,
    zD,
    zT: -zD,
    zFrente,
    zTras: zFrente - L,
    R,
    raioDoArco: R * (1 + p.folgaDoArco),
    ySoleira: p.alturaDaSoleira * R,
    yCintura,
    yNariz: p.alturaDoNariz * yCintura,
    yCauda: p.alturaDaCauda * yCintura,
    altura: p.altura,
    yBordaDoTeto: p.altura - p.picoDoTeto,
    zBasePB: zD - p.baseDoParaBrisa * eE,
    zBaseTampa: -zD + p.fimDaEstufa * eE,
    meiaLargura,
    xBordaDoTeto: meiaLargura - p.afunilamentoDaEstufa,
    meiaBitola: meiaLargura - p.recuoDaRoda - (p.larguraPneu * 2 * R) / 2,
  };
}

const coordenada = (A, c) => {
  if (typeof c === 'string') return A[c];
  const [de, ate, t] = c;
  return A[de] + t * (A[ate] - A[de]);
};
const ponto = (A, { z, x, y }) => [coordenada(A, z ?? x), coordenada(A, y)];

/* arco da roda, da ponta de trás à da frente pelo alto, em `lados` retas com os vértices no círculo */
function arcoDaRoda(zc, A, yTras, yFrente, lados) {
  const { R, raioDoArco: r } = A;
  const a0 = Math.PI - Math.asin((yTras - R) / r);
  const a1 = Math.asin((yFrente - R) / r);
  return Array.from({ length: lados + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / lados;
    return [zc + r * Math.cos(a), R + r * Math.sin(a)];
  });
}

/** Até onde o acerto leva um ponto do desenho para alinhar um encontro, em mm. */
export const ALCANCE_DO_ACERTO = 3;
/* o arco com o vértice que cai perto da altura `y` da quina de baixo da lateral posto nela, andando pelo próprio círculo: a 1 ou 2 mm uma da
   outra, a quina e o vértice deixavam na lataria uma aresta desse tamanho, em triângulos finos. As pontas ficam */
export function arcoNaQuina(arco, zC, { R, raioDoArco: r }, y, alcance = ALCANCE_DO_ACERTO) {
  if (Math.abs(y - R) >= r) return arco;
  return arco.map((q, i) => {
    if (i === 0 || i === arco.length - 1) return q;
    const naAltura = [zC + Math.sign(q[0] - zC) * Math.sqrt(r * r - (y - R) ** 2), y];
    return Math.hypot(naAltura[0] - q[0], naAltura[1] - q[1]) < alcance ? naAltura : q;
  });
}

/* corta um polígono pelo semiplano a·p ≥ c (Sutherland–Hodgman) */
function cortarPorSemiplano(pol, [a0, a1], c) {
  const dentro = (q) => a0 * q[0] + a1 * q[1] >= c - 1e-9;
  const saida = [];
  pol.forEach((q, i) => {
    const r = pol[(i + 1) % pol.length];
    if (dentro(q)) saida.push(q);
    if (dentro(q) !== dentro(r)) {
      const t = (c - a0 * q[0] - a1 * q[1]) / (a0 * (r[0] - q[0]) + a1 * (r[1] - q[1]));
      saida.push([q[0] + t * (r[0] - q[0]), q[1] + t * (r[1] - q[1])]);
    }
  });
  return saida;
}
const area2 = (pol) => pol.reduce((s, q, i) => { const r = pol[(i + 1) % pol.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0);

/** A janela de um vão (polígono convexo em [z, y] acima da cintura): cada lado do vão que não está na cintura deslocado
    `moldura` mm para dentro, na perpendicular, com os cantos onde as linhas deslocadas se cruzam; embaixo, a janela encosta
    na cintura. A moldura fica da mesma largura em volta de toda a janela, menos na cintura. Sai sem vértice repetido (a
    menos de 0,01 mm) nem colinear. */
export function janelaDoVao(vao, moldura, yCintura) {
  const sentido = Math.sign(area2(vao));
  let janela = vao;
  vao.forEach((q, i) => {
    const r = vao[(i + 1) % vao.length];
    if (Math.abs(q[1] - yCintura) < 1e-6 && Math.abs(r[1] - yCintura) < 1e-6) return;
    const L = Math.hypot(r[0] - q[0], r[1] - q[1]);
    if (L < 1e-6) return;
    const n = [(-sentido * (r[1] - q[1])) / L, (sentido * (r[0] - q[0])) / L];
    janela = cortarPorSemiplano(janela, n, n[0] * q[0] + n[1] * q[1] + moldura);
  });
  const limpa = [];
  for (const v of janela) if (!limpa.length || Math.hypot(v[0] - limpa.at(-1)[0], v[1] - limpa.at(-1)[1]) > 0.01) limpa.push(v);
  if (limpa.length > 1 && Math.hypot(limpa[0][0] - limpa.at(-1)[0], limpa[0][1] - limpa.at(-1)[1]) <= 0.01) limpa.pop();
  return limpa.filter((v, i) => {
    const a = limpa[(i - 1 + limpa.length) % limpa.length];
    const b = limpa[(i + 1) % limpa.length];
    return Math.abs((v[0] - a[0]) * (b[1] - a[1]) - (v[1] - a[1]) * (b[0] - a[0])) > 1e-3 * Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
}

/* o polígono convexo de uma lista de pontos, na ordem dela e no sentido dela: tira cada ponto que fica para fora do giro dos
   vizinhos (e o colinear), até não sobrar nenhum */
function envoltoria(pts) {
  const sentido = Math.sign(area2(pts)) || 1;
  let anel = [...pts];
  let mudou = true;
  while (mudou && anel.length > 3) {
    mudou = false;
    for (let i = 0; i < anel.length; i += 1) {
      const [a, b, c] = [anel[(i - 1 + anel.length) % anel.length], anel[i], anel[(i + 1) % anel.length]];
      const cruz = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (sentido * cruz <= 1e-9 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1])) { anel.splice(i, 1); mudou = true; break; }
    }
  }
  return anel;
}

/* o x de uma cadeia que sobe em y (meio lado), na altura y: no vértice, o x dele; abaixo do primeiro ponto e acima do último, pela
   reta da ponta */
function xNaCadeia(cadeia, y) {
  const noVertice = cadeia.find((q) => q[1] === y);
  if (noVertice) return noVertice[0];
  let k = cadeia.findIndex((q) => q[1] > y);
  if (k <= 0) k = k === 0 ? 1 : cadeia.length - 1;
  const [[xa, ya], [xb, yb]] = [cadeia[k - 1], cadeia[k]];
  return xa + ((xb - xa) * (y - ya)) / (yb - ya);
}

/** A borda de uma seção limitada por outras, meio lado (x > 0): a polilinha, de y0 a y1 subindo, do menor x entre as cadeias (cada
    uma subindo em y, estendida pelas retas das pontas), com os pontos onde elas se cruzam e sem ponto repetido (a menos de 0,01 mm) nem
    colinear. Quando a primeira cadeia é a menor em toda a altura, sai com os pontos dela, sem outro. */
export function menorXDasCadeias(cadeias, y0, y1) {
  const alturas = new Set([y0, y1]);
  for (const c of cadeias) for (const [, y] of c) if (y > y0 && y < y1) alturas.add(y);
  const ordem = [...alturas].sort((a, b) => a - b);
  const cruzamentos = [];
  for (let i = 1; i < ordem.length; i += 1) {
    const [ya, yb] = [ordem[i - 1], ordem[i]];
    for (let m = 0; m < cadeias.length; m += 1) for (let n = m + 1; n < cadeias.length; n += 1) {
      const da = xNaCadeia(cadeias[m], ya) - xNaCadeia(cadeias[n], ya);
      const db = xNaCadeia(cadeias[m], yb) - xNaCadeia(cadeias[n], yb);
      if (da * db < 0) cruzamentos.push(ya + ((yb - ya) * da) / (da - db));
    }
  }
  const menor = (y) => Math.min(...cadeias.map((c) => xNaCadeia(c, y)));
  const pts = [...ordem, ...cruzamentos].sort((a, b) => a - b).map((y) => [menor(y), y]);
  /* as pontas ficam exatas: o ponto a menos de 0,01 mm da de cima sai no lugar dela */
  const limpa = [];
  pts.forEach((q, i) => {
    const perto = limpa.length && Math.hypot(q[0] - limpa.at(-1)[0], q[1] - limpa.at(-1)[1]) <= 0.01;
    if (!perto) limpa.push(q);
    else if (i === pts.length - 1 && limpa.length > 1) limpa[limpa.length - 1] = q;
  });
  return limpa.filter((q, i) => {
    if (i === 0 || i === limpa.length - 1) return true;
    const [a, b] = [limpa[i - 1], limpa[i + 1]];
    return Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) > 1e-6 * Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
}

/* O pé da porta traseira, da folha lateral (`recorteEmVoltaDoArco` do esqueleto dela): a reta da coluna desce de `acima` ao pé `pe` e o
   recorte contorna o arco, do ponto de tangência, do lado da frente, da reta que vem do pé, até a altura `yFundo`, em `lados` retas com
   os vértices num raio um pouco maior que `raio`, para os lados do polígono não entrarem no círculo. Quando o pé cai dentro do recorte
   (o ombro do arco alto, que a folha do carro de base não tem), a reta da coluna para no círculo e o recorte sai dali. */
function peDaPortaTraseira(C, raio, acima, pe, yFundo, lados) {
  const tangente = Math.hypot(pe[0] - C[0], pe[1] - C[1]) > raio ? recorteEmVolta(C, raio, pe, yFundo, lados) : null;
  if (tangente?.every((q) => q.every(Number.isFinite))) return [pe, ...tangente];
  const u = [pe[0] - acima[0], pe[1] - acima[1]];
  const w = [acima[0] - C[0], acima[1] - C[1]];
  const a = u[0] * u[0] + u[1] * u[1];
  const b = 2 * (u[0] * w[0] + u[1] * w[1]);
  const c = w[0] * w[0] + w[1] * w[1] - raio * raio;
  const disc = b * b - 4 * a * c;
  if (!(c > 0) || !(disc >= 0)) throw new ErroContornos(`portas: a coluna traseira fica dentro do recorte de raio ${raio.toFixed(1)} em volta do arco`);
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  const q = [acima[0] + t * u[0], acima[1] + t * u[1]];
  const a0 = Math.atan2(q[1] - C[1], q[0] - C[0]);
  const a1 = Math.asin((yFundo - C[1]) / raio);
  return [q, ...Array.from({ length: lados }, (_, i) => {
    const ang = a0 + ((a1 - a0) * (i + 1)) / lados;
    return [C[0] + raio * Math.cos(ang), i === lados - 1 ? yFundo : C[1] + raio * Math.sin(ang)];
  })];
}

function recorteEmVolta(C, raio, de, yFundo, lados) {
  const v = [de[0] - C[0], de[1] - C[1]];
  const d = Math.hypot(...v);
  const aDe = Math.atan2(v[1], v[0]);
  const a0 = aDe - Math.acos(raio / d);
  const a1 = Math.asin((yFundo - C[1]) / raio);
  const r = raio / Math.cos((a0 - a1) / lados / 2);
  const b0 = aDe - Math.acos(r / d);
  const b1 = Math.asin((yFundo - C[1]) / r);
  return Array.from({ length: lados + 1 }, (_, i) => {
    const a = b0 + ((b1 - b0) * i) / lados;
    return [C[0] + r * Math.cos(a), i === lados ? yFundo : C[1] + r * Math.sin(a)];
  });
}

const espelhoX = (pts) => pts.map(([x, y]) => [-x, y]);
const espelhoInverso = (pts) => espelhoX(pts).reverse();

/* A caixa de cada para-choque na lateral, em [z, y]: { zDe, zAte, yDe, yAte }, com o bloco de cada ponta do perfil (os dois pontos dele
   na ponta) e o retorno pelo flanco (`PARA_CHOQUE`). */
function paraChoquesDoPerfil(A, raioDoOmbro, linhaFrente, linhaTraseira, zNariz) {
  const naPonta = (linha, z) => linha.filter((q) => Math.abs(q[0] - z) < 1e-6).map((q) => q[1]).sort((a, b) => a - b);
  const [yDeD, yAteD] = naPonta(linhaFrente, A.zFrente);
  const [yDeT, yAteT] = naPonta(linhaTraseira, A.zTras);
  const tira = TIRA_ANTES_DO_ARCO * A.R;
  return {
    dianteiro: { zDe: Math.max(Math.min(A.zD + raioDoOmbro + FOLGA_DO_OMBRO, zNariz - FLANCO_MINIMO_DO_FAROL), A.zD + A.raioDoArco + tira), zAte: A.zFrente, yDe: yDeD, yAte: yAteD },
    traseiro: { zDe: Math.min(coordenada(A, PARA_CHOQUE.fimTraseiro), A.zT - A.raioDoArco - tira), zAte: A.zTras, yDe: yDeT, yAte: yAteT },
  };
}

/* As luzes das duas pontas, em mm: `{ frente, traseira }`, cada uma `null` sem luz ou `{ escolha, opcao, zFace, xFace, yDe, yAte, sentido,
   afunilamento, pecas }`, com o afunilamento do canto em [z, x] (do flanco ao canto da face, do lado esquerdo) e cada peça
   `{ parte, nome, centro, x: [de, ate], y: [de, ate], dobra }`: `centro` diz a que cruza a linha de centro (x de -ate a ate), e `dobra`
   é o fim dela na face do afunilamento, `{ z, x }`, ou `null` na que fica só na face. `sentido` é +1 na frente, -1 atrás: o z cresce
   para fora da ponta com ele. */
function luzesDaFamilia(p, A, { faceF, nariz, altoDeTras, paraChoques, yDoOmbro, yDoOmbroNaFrente }) {
  const cantos = p.cantos ?? ESCOLHAS.cantos[0];
  const pontas = {
    frente: { escolha: 'farois', zFace: nariz[0], yAte: nariz[1], yDe: paraChoques.dianteiro.yAte, xFace: faceF, zInicio: paraChoques.dianteiro.zDe, sentido: 1 },
    traseira: { escolha: 'lanternas', zFace: altoDeTras[0], yAte: altoDeTras[1], yDe: paraChoques.traseiro.yAte, xFace: coordenada(A, AFUNILAMENTO_DOS_CANTOS.faceTraseira), zInicio: coordenada(A, AFUNILAMENTO_DOS_CANTOS.inicioTraseiro), sentido: -1 },
  };
  return Object.fromEntries(Object.entries(pontas).map(([ponta, { escolha, zInicio, ...face }]) => {
    const opcao = p[escolha] ?? ESCOLHAS[escolha][0];
    const formas = LUZES[escolha][opcao];
    if (!formas) return [ponta, null];
    const reto = cantos === 'reto';
    const afunilamento = [[zInicio, A.meiaLargura], [face.zFace, face.xFace]];
    /* no reto, a luz que dobra o canto vai pela lateral, na meia largura */
    const naReta = (z) => (reto ? A.meiaLargura : A.meiaLargura + ((face.xFace - A.meiaLargura) * (z - zInicio)) / (face.zFace - zInicio));
    const pecas = formas.map(({ parte, nome, centro, de, dobra, f }) => {
      const y = f.map((t) => face.yDe + t * (face.yAte - face.yDe));
      if (centro) return { parte, nome, centro: true, x: [-centro * face.xFace, centro * face.xFace], y, dobra: null };
      const zDobra = face.zFace + dobra * (zInicio - face.zFace);
      const fim = { z: zDobra, x: naReta(zDobra) };
      return { parte, nome, centro: false, x: [de * face.xFace, fim.x], y, dobra: fim };
    });
    /* o alto do corte do canto: acima do carro no inteiro, a linha do ombro, ou o alto da luz mais alta da ponta; o reto não tem corte, e
       a face da ponta vai até a meia largura */
    if (cantos === 'chanfro-ate-o-ombro' && !Number.isFinite(yDoOmbro)) throw new Error('carro-lowpoly: a seção não tem a lateral reta na meia largura, onde acaba o ombro');
    const yCorte = { 'chanfro-inteiro': A.altura + 1, 'chanfro-ate-o-ombro': ponta === 'frente' ? yDoOmbroNaFrente : yDoOmbro, 'chanfro-nas-luzes': Math.max(...pecas.map((q) => q.y[1])) + MARGEM_DO_CORTE_NAS_LUZES, reto: null }[cantos];
    if (yCorte === undefined) throw new Error(`carro-lowpoly: cantos ${JSON.stringify(cantos)}; os que existem são ${CANTOS.join(', ')}`);
    if (reto) return [ponta, { escolha, opcao, ...face, xFace: A.meiaLargura, cantos, afunilamento: null, yCorte, pecas }];
    return [ponta, { escolha, opcao, ...face, cantos, afunilamento, yCorte, pecas }];
  }));
}

/* O chanfro do ombro no capô, na escolha `constante` (`OMBRO_NA_FRENTE`): `null` no `afinando`, no ombro sem chanfro e no capô que não
   desce abaixo do pé; senão `{ ombro: [x, y], estacoes: [{ z, y, x, secao }] }`, a linha do ombro na seção (o ponto mais alto da meia
   largura) e, da estação em que o capô cruza a altura do pé (mais a entrada, `ENTRADA_DO_CHANFRO_NO_CAPO`) até o nariz, a altura do capô, o x da borda dele e a `secao` do ombro ali,
   os pontos da seção da linha do ombro ao pé girados em volta da linha do ombro até o último ficar na altura do capô: o chanfro guarda
   a largura de cada trecho, e no `duplo` o vinco do meio gira junto. `capo` é o perfil de cima, do pé do para-brisa ao nariz, em [z, y]. */
/* a primeira estação do chanfro constante fica onde o capô passa do pé por esta altura, em mm (ou por três quartos da subida que o pé
   ainda tem até a largura do chanfro, se menor), e não no pé: ali a seção girada é a de antes, e o recorte do primeiro trecho encostava
   na face do chanfro no mesmo plano, que a união em float32 abria numa fenda (um dente de 10 mm na sombra de lado, no lado direito).
   Com o capô acima do pé, a seção da estação fica fora da lataria e o chanfro novo entra nela de través. Medido nos cinco perfis, com o
   ombro duplo e o simples: com 3 a 6 mm a carroceria do duplo abria em algum perfil, com 8 nenhuma abre */
export const ENTRADA_DO_CHANFRO_NO_CAPO = 8;
function chanfroNoCapo(opcao, { corpo, A, capo }) {
  if (opcao === 'afinando') return null;
  const pe = corpo.at(-1);
  if (Math.abs(pe[0] - A.meiaLargura) < 1e-6) return null;
  const k0 = corpo.findLastIndex(([x]) => Math.abs(x - A.meiaLargura) < 1e-6);
  const [linha, ...doOmbro] = corpo.slice(k0);
  const [dxPe, dyPe] = [pe[0] - linha[0], pe[1] - linha[1]];
  const largura = Math.hypot(dxPe, dyPe);
  const estacoes = [];
  for (let k = 1; k < capo.length; k += 1) {
    const [[za, ya], [zb, yb]] = [capo[k - 1], capo[k]];
    const yEntrada = pe[1] + Math.min(ENTRADA_DO_CHANFRO_NO_CAPO, 0.75 * (largura - (pe[1] - linha[1])));
    if (ya > yEntrada && yb < pe[1]) estacoes.push({ z: za + ((zb - za) * (ya - yEntrada)) / (ya - yb), y: yEntrada });
    if (yb < pe[1]) estacoes.push({ z: zb, y: yb });
  }
  if (!estacoes.length) return null;
  const angulo = Math.atan2(dyPe, dxPe);
  for (const e of estacoes) {
    const sobe = e.y - linha[1];
    if (!(sobe > 1)) throw new ErroContornos(`parametros.ombroNaFrente: o capô desce a ${e.y.toFixed(1)} mm em z ${e.z.toFixed(1)}, a menos de 1 mm acima da linha do ombro (${linha[1].toFixed(1)} mm); o 'constante' pede o capô acima dela até o nariz`);
    /* o giro que leva o pé à altura do capô, para dentro (o ângulo do pé visto da linha do ombro passa de 90 graus) */
    const giro = Math.PI - Math.asin(sobe / largura) - angulo;
    const [c, s] = [Math.cos(giro), Math.sin(giro)];
    e.secao = doOmbro.map(([x, y]) => [linha[0] + c * (x - linha[0]) - s * (y - linha[1]), linha[1] + s * (x - linha[0]) + c * (y - linha[1])]);
    [e.x] = e.secao.at(-1);
    e.secao.at(-1)[1] = e.y;
  }
  return { ombro: [linha[0], linha[1]], estacoes };
}

/* A caçamba da picape, em mm: por dentro, o vão de `zTras` a `zFrente` e de -`x` a `x`, do `piso` à `borda`; o `volume` sobre cada roda, de
   `zTras` a `zFrente`, de `x` à parede do lado e até `y`, que cobre o arco e a parede da caixa de roda com a `capa` de chapa; e as linhas
   que a fresta desenha: a `linhaDaCabine`, em [z, y] no lado, e a `linhaDaTampa`, a `x` mm do centro, em [z, y] na face de trás. */
function cacambaDaPicape(p, A, { corpo, baseTampa, deTras, paraChoque, arcoT }) {
  const { folga, parede, capa } = CACAMBA;
  const [xPe, borda] = corpo.at(-1);
  const zDaLinha = baseTampa[0] - folga;
  const x = xPe - parede;
  const xDaCaixaDeRoda = A.meiaLargura - p.recuoDaRoda - p.larguraPneu * 2 * A.R - (A.raioDoArco - A.R);
  const [lanterna] = LUZES.lanternas['nos-cantos'];
  /* a linha da cabine desce à quina da soleira, ou ao arco, quando ele fica embaixo dela (a cabine dupla): ao ponto mais alto do arco
     na largura do sulco */
  const doArco = arcoT.slice(1).flatMap(([z1, y1], i) => {
    const [z0, y0] = arcoT[i];
    return [-1, 1].map((l) => zDaLinha + (l * LARGURA_DA_FRESTA) / 2).filter((z) => (z - z0) * (z - z1) <= 0 && z0 !== z1).map((z) => y0 + ((y1 - y0) * (z - z0)) / (z1 - z0));
  });
  const peDaLinha = Math.max(corpo[1][1], ...doArco);
  return {
    x,
    zTras: deTras.bordaDaTampa[0] + parede,
    zFrente: zDaLinha - parede,
    piso: Math.max(coordenada(A, CACAMBA.piso), paraChoque.yAte + CACAMBA.sobreOParaChoque),
    borda,
    volume: { x: Math.min(xDaCaixaDeRoda - capa, x - CACAMBA.volume), y: A.R + A.raioDoArco + capa, zTras: A.zT - A.raioDoArco - capa, zFrente: A.zT + A.raioDoArco + capa },
    linhaDaCabine: [[zDaLinha, peDaLinha], [zDaLinha, borda]],
    linhaNoArco: peDaLinha > corpo[1][1],
    linhaDaTampa: { x: lanterna.de * coordenada(A, AFUNILAMENTO_DOS_CANTOS.faceTraseira) - LINHA_DA_TAMPA.daLanterna, pts: [[deTras.altoDaFaceTraseira[0], paraChoque.yAte], deTras.altoDaFaceTraseira, deTras.bordaDaTampa] },
  };
}

/* A linha da porta em volta do arco da roda de centro em z `zC`, pelo círculo de `RECORTE_DAS_PORTAS.raio` raios do arco, do z `z` da linha até a
   altura do eixo, em `lados` retas, em [z, y]; `sentido` é +1 na porta à frente da roda e -1 na de trás dela. A linha que passa ao largo do
   círculo dá `null`, e a que fica além do centro anda na horizontal até ele. A que passa dele por menos de `TRECHO_MINIMO` vai direto ao
   ponto seguinte, sem o trecho curto. Nenhum ponto passa de `yMaximo`. */
const TRECHO_MINIMO = 40;
function emVoltaDoArco(A, zC, z, sentido, yMaximo) {
  const { raio: razao, lados } = RECORTE_DAS_PORTAS;
  const raio = razao * A.raioDoArco;
  const dz = sentido * (z - zC);
  if (dz >= raio) return null;
  const a0 = Math.acos(Math.max(0, dz / raio));
  const pts = Array.from({ length: lados + 1 }, (_, i) => a0 * (1 - i / lados)).map((a) => [zC + sentido * raio * Math.cos(a), Math.min(A.R + raio * Math.sin(a), yMaximo)]);
  if (dz >= 0) return pts;
  return [[z, pts[0][1]], ...(-dz < TRECHO_MINIMO ? pts.slice(1) : pts)];
}

/* O lado do SUV e da van: os vãos de onde as janelas saem por deslocamento da moldura `m`, e as portas inteiras, em [z, y] */
function ladoDeColunaFina({ A, m, zNoParaBrisa, tanPB, zB, doLado, vaoDaJanelaFixa, soNaFrente, contornaAFrente }) {
  const { porta, janela } = COLUNA_DA_FRENTE_FINA;
  const [yC, yAlto, yFundo] = [A.yCintura, A.yAltoDaPorta, coordenada(A, FUNDO_DAS_PORTAS_ALTAS)];
  const naPorta = (y) => [zNoParaBrisa(y) - porta, y];
  /* o vão da janela da frente fica a moldura para fora da borda dela, para a conta da janela a devolver onde a coluna a põe */
  const noVao = (y) => [zNoParaBrisa(y) - porta - janela + m * Math.hypot(1, tanPB), y];
  const zFim = doLado.fim ? coordenada(A, ['zBasePB', 'zT', doLado.fim]) : null;
  const vaos = {
    dianteira: [noVao(yC), noVao(yAlto), [zB, yAlto], [zB, yC]],
    ...(zFim === null || soNaFrente ? {} : { traseira: [[zB, yC], [zB, yAlto], [zFim, yAlto], [zFim, yC]] }),
    ...(soNaFrente ? {} : { fixa: vaoDaJanelaFixa(doLado.janelaFixa, zFim ?? zB) }),
  };
  /* na van, a porta da frente que começa em cima da roda desce em volta do arco; no SUV ela desce reta, e a restrição a põe atrás dele */
  const [zPorta] = naPorta(yC);
  const daRoda = (contornaAFrente ? emVoltaDoArco(A, A.zD, zPorta, -1, yC)?.reverse() : null) ?? [[zPorta, yFundo]];
  const dianteira = [...(daRoda.length > 1 ? [[daRoda[0][0], yFundo]] : []), ...daRoda, naPorta(yC), naPorta(yAlto), [zB, yAlto], [zB, yFundo]];
  if (zFim === null) return { vaos, portas: { dianteira } };
  /* do fim da porta ao eixo, pelo círculo em volta do arco; a porta que já acaba à frente dele desce reta */
  const noArco = emVoltaDoArco(A, A.zT, zFim, 1, yC);
  const pe = noArco ? [...noArco, [noArco.at(-1)[0], yFundo]] : [[zFim, yFundo]];
  return { vaos, portas: { dianteira, traseira: [[zB, yAlto], [zFim, yAlto], ...pe, [zB, yFundo]] } };
}

/* A porta do conversível, em [z, y]: a linha da frente a `COLUNA_DA_FRENTE_FINA.porta` do para-brisa e a de trás em `zB`, do alto da lataria ao
   fundo, cada uma em volta do arco quando chega a ele. O anel fecha no alto, por cima da borda, onde a fresta não desenha nada. */
function portaDoConversivel(A, zB, yAlto) {
  const zPorta = A.zBasePB - COLUNA_DA_FRENTE_FINA.porta;
  const yFundo = coordenada(A, FUNDO_DAS_PORTAS_ALTAS);
  const lado = (zC, z, sentido) => {
    const pts = emVoltaDoArco(A, zC, z, sentido, yAlto) ?? [[z, yFundo]];
    return pts.length > 1 ? [...pts, [pts.at(-1)[0], yFundo]] : pts;
  };
  return { dianteira: [...lado(A.zD, zPorta, -1).reverse(), [zPorta, yAlto], [zB, yAlto], ...lado(A.zT, zB, 1)] };
}

/* O esqueleto da família: as âncoras, os pontos do perfil de lado, a seção de frente e os cantos da planta, em mm, que
   os contornos das três vistas e as camadas do sólido (`camadas.js`) leem. O `acerto` (`solido.js`) é o do carro que saiu com face fina: com
   ele, os encontros que caem a poucos milímetros um do outro se alinham (`arcoNaQuina`, aqui, `cortesDoOmbro` e `espessuraDaRampa`). */
export function esqueletoDaFamilia(parametros, acerto = false) {
  const p = lerParametros(parametros);
  const vivo = esqueletoDeQuinaViva(p, acerto);
  if (!(p.raioDosCantos > 0)) return vivo;
  const raio = raioQueCabe(vivo);
  return cinturaArredondada(esqueletoDeQuinaViva(parametrosComRaio(vivo, raio), acerto, raio), raio);
}
/* o esqueleto do corpo sem os cantos arredondados; com o `raio` deles, a cabine aberta deixa a curva da cintura em volta do vão */
function esqueletoDeQuinaViva(p, acerto, raio = 0) {
  const doPerfil = TRASEIRA[p.perfilDaTraseira ?? ESCOLHAS.perfilDaTraseira[0]];
  /* na picape, o que é da cabine entra na forma da traseira */
  const traseira = doPerfil.cabines ? { ...doPerfil, ...doPerfil.cabines[p.cabine ?? ESCOLHAS.cabine[0]] } : doPerfil;
  const A = ancorasDaFamilia(p);
  A.yBasePB = coordenada(A, FRENTE.basePB);
  A.yBaseTampa = coordenada(A, traseira.baseTampa);
  const tanPB = Math.tan((p.inclinacaoDoParaBrisa * Math.PI) / 180); // da vertical: o recuo por altura
  const zBordaD = A.zBasePB - (A.yBordaDoTeto - A.yBasePB) * tanPB;
  const vaoDoTeto = p.comprimentoDoTeto * p.comprimento;
  const zBordaT = zBordaD - vaoDoTeto;
  if (traseira.paredeEmPe) A.zBaseTampa = zBordaT;
  if (traseira.peNaFace) {
    const [zFace, yPe] = [coordenada(A, traseira.peNaFace), coordenada(A, ALTURA_DO_PE)];
    A.zBaseTampa = zFace + ((zBordaT - zFace) * (A.yBaseTampa - yPe)) / (A.yBordaDoTeto - yPe);
  }
  const zPico = (zBordaD + zBordaT) / 2;
  /* no conversível, a moldura do para-brisa sobe reta até o alto, em qualquer `teto` */
  const teto = traseira.lugares ? 'plano-sem-chanfro' : p.teto ?? ESCOLHAS.teto[0];
  const plano = teto !== 'tres-faces';
  const meiaFace = (p.faceCentralDoTeto * vaoDoTeto) / 2;
  const nomeados = (forma, linha) => ({ ...Object.fromEntries(forma.linha.map((q, i) => [q.nome, linha[i]]).filter(([nome]) => nome)), ...(forma.altoDaFaceTraseira ? { altoDaFaceTraseira: ponto(A, forma.altoDaFaceTraseira) } : {}) });
  /* a linha de baixo da frente e da traseira e o pé de cada arco não descem abaixo da soleira, o fundo do corpo na seção: abaixo dela
     a seção corta a lateral, e o sólido saía mais alto que o contorno (no perfil baixo de 2026-12-19, o pé da frente do arco a y
     188, abaixo do fundo em 217, a 29,43 mm). No carro de base, todos ficam acima, e nada muda */
  const noFundo = ([z, y]) => [z, Math.max(y, A.ySoleira)];
  const linhaFrente = FRENTE.linha.map((q) => noFundo(ponto(A, q)));
  const peDaFrente = Math.max(coordenada(A, FRENTE.pe), A.ySoleira);
  const peDeTras = Math.max(coordenada(A, traseira.pe), A.ySoleira);
  const ombro = p.ombro ?? ESCOLHAS.ombro[0];
  const corpo = SECAO.corpoDeBaixo[ombro].map((q) => ponto(A, q));
  /* o porta-malas: sem a quebra, a tampa vai reta do pé do vidro traseiro à cauda; com a tampa no pé, o vidro traseiro desce pela reta
     dele até a altura do pé da estufa, e a tampa fica nela, do pé do vidro à cauda (nenhum ponto da traseira passa do pé). O vão das
     portas segue lendo o pé do vidro de antes, nas âncoras, e as portas não mudam */
  const portaMalas = p.portaMalas ?? ESCOLHAS.portaMalas[0];
  const yPeDaEstufa = corpo.at(-1)[1];
  const tampaNoPe = (portaMalas === 'tampa-no-pe' || traseira.semPortaMalas) && A.yBaseTampa > yPeDaEstufa;
  const formaDaTraseira = portaMalas === 'com-quebra' ? traseira : { ...traseira, linha: traseira.linha.filter((q) => q.nome !== 'quebraDaTampa') };
  const linhaTraseira = formaDaTraseira.linha.map((q) => noFundo(ponto(A, q))).map(([z, y]) => [z, tampaNoPe ? Math.min(y, yPeDaEstufa) : y]);
  const baseTampa = tampaNoPe
    ? [traseira.peNaFace ? coordenada(A, traseira.peNaFace) : A.zBaseTampa - ((A.yBaseTampa - yPeDaEstufa) * (zBordaT - A.zBaseTampa)) / (A.yBordaDoTeto - A.yBaseTampa), yPeDaEstufa]
    : [A.zBaseTampa, A.yBaseTampa];
  const secaoDaEstufa = [corpo.at(-1), ...SECAO.estufa.map((q) => ponto(A, q))];
  /* sem o chanfro, a face lateral da estufa sobe pela reta do pé à borda lateral até o alto */
  const [peDaEstufa, bordaLateral] = secaoDaEstufa;
  const estufa = teto === 'plano-sem-chanfro'
    ? [peDaEstufa, [peDaEstufa[0] + ((bordaLateral[0] - peDaEstufa[0]) * (A.altura - peDaEstufa[1])) / (bordaLateral[1] - peDaEstufa[1]), A.altura]]
    : secaoDaEstufa;
  /* o vão das portas acima da cintura e as janelas laterais, em [z, y] */
  A.yAltoDaPorta = coordenada(A, VAO_DAS_PORTAS.altoDaPorta);
  const { lado: ladoProprio = null } = traseira;
  const doLado = traseira.portas?.[p.portas ?? ESCOLHAS.portas[0]];
  const lugares = traseira.lugares?.[p.lugares ?? ESCOLHAS.lugares[0]] ?? null;
  const cabineAberta = lugares ? medidasDaCabine({ A, p, corpo: raio ? [...corpo.slice(0, -1), [Math.min(corpo.at(-1)[0], meiaAbertura(A, raio) + CABINE.borda * (p.escalaDaCabine ?? 1)), corpo.at(-1)[1]]] : corpo, tanPB, zCauda: baseTampa[0], lugares }) : null;
  const zB = coordenada(A, doLado ? ['zBasePB', 'zT', doLado.colunaB] : ladoProprio?.colunaB ?? VAO_DAS_PORTAS.colunaB);
  /* a altura da borda lateral da estufa, que o vão das portas lê, em todo teto (sem o chanfro ela não é vértice da estufa) */
  const yBordaLateral = bordaLateral[1];
  /* a linha da coluna de referência do vão: do pé do vidro à borda do teto acima da borda lateral, e vertical abaixo do pé */
  const naColuna = ([zPe, yPe], zBorda) => (y) => (y <= yPe ? zPe : zPe + ((zBorda - zPe) * (y - yPe)) / (yBordaLateral - yPe));
  const colunaDianteira = naColuna([A.zBasePB, A.yBasePB], zBordaD);
  const colunaTraseira = naColuna([A.zBaseTampa, A.yBaseTampa], zBordaT);
  /* o ponto da borda da frente ou de trás do vão; nunca a menos de três molduras da coluna B, que deixam a janela com ao menos
     uma moldura de largura quando a estufa encurta a ponto de a coluna da face passar da coluna B */
  const daColuna = (coluna, lado, { y, t }) => {
    const yy = coordenada(A, y);
    const z = coluna(yy) + t * (zB - coluna(yy));
    return [lado * (z - zB) < 3 * p.molduraDaJanela ? zB + lado * 3 * p.molduraDaJanela : z, yy];
  };
  const joelho = daColuna(colunaDianteira, 1, { ...VAO_DAS_PORTAS.joelho, ...(ladoProprio ? { t: ladoProprio.joelho } : {}) });
  const zNoParaBrisa = (y) => A.zBasePB - (y - A.yBasePB) * tanPB;
  const altoDaFrente = [joelho[0] + zNoParaBrisa(A.yAltoDaPorta) - zNoParaBrisa(joelho[1]), A.yAltoDaPorta];
  /* cada vão é o polígono convexo dos pontos: quando a coluna traseira da face se deita, o canto de cima da borda de trás passa
     para trás do de baixo, e a borda de trás vira uma reta só */
  const portaDeTras = ladoProprio?.portaDeTras;
  const colunaDeTras = (portaDeTras?.coluna ?? VAO_DAS_PORTAS.colunaTraseira).map((q) => daColuna(colunaTraseira, -1, q));
  /* o vão da janela fixa: a borda de trás da janela, pelas frações da opção no alto e na cintura, deslocada a moldura para fora, para a
     conta da janela (`janelaDoVao`) devolver a borda onde a opção a põe */
  const vaoDaJanelaFixa = ({ alto, cintura }, zDaPorta = zB) => {
    const [topo, m] = [plano ? A.altura : A.yBordaDoTeto, p.molduraDaJanela];
    const zTopo = zBordaT + ((zBordaT - A.zBaseTampa) * (topo - A.yBordaDoTeto)) / (A.yBordaDoTeto - A.yBaseTampa);
    const noVidro = (y) => baseTampa[0] + ((zTopo - baseTampa[0]) * (y - baseTampa[1])) / (topo - baseTampa[1]);
    const naBorda = (y, t) => [noVidro(y) + t * (zDaPorta - noVidro(y)), y];
    const [a, c] = [naBorda(A.yAltoDaPorta - m, alto), naBorda(A.yCintura, cintura)];
    const porAltura = (a[0] - c[0]) / (a[1] - c[1]);
    const fora = (y) => [c[0] + porAltura * (y - c[1]) - m * Math.hypot(1, porAltura), y];
    return [[zDaPorta, A.yCintura], [zDaPorta, A.yAltoDaPorta], fora(A.yAltoDaPorta), fora(A.yCintura)];
  };
  const soNaFrente = Boolean(traseira.ladoFechavel) && p.janelasDoLado === 'so-na-frente';
  const lado = doLado ? ladoDeColunaFina({ A, m: p.molduraDaJanela, zNoParaBrisa, tanPB, zB, doLado, vaoDaJanelaFixa, soNaFrente, contornaAFrente: Boolean(traseira.portaSobreARoda) }) : null;
  const vaos = lugares ? {} : lado?.vaos ?? {
    dianteira: envoltoria([[joelho[0], A.yCintura], joelho, altoDaFrente, [zB, A.yAltoDaPorta], [zB, A.yCintura]]),
    ...(ladoProprio && !portaDeTras
      ? (ladoProprio.janelaDeTras ? { traseira: vaoDaJanelaFixa(ladoProprio.janelaDeTras) } : {})
      : { traseira: envoltoria([[zB, A.yCintura], [zB, A.yAltoDaPorta], ...colunaDeTras]) }),
  };
  /* as portas inteiras, em [z, y]: a dianteira fechada, a traseira aberta na coluna B, que a dianteira desenha */
  const yFundoDaPorta = coordenada(A, doLado || lugares ? FUNDO_DAS_PORTAS_ALTAS : PORTAS.fundo);
  const raioDoOmbro = A.R + A.raioDoArco + p.alturaDoOmbro * (A.yCintura - A.R - A.raioDoArco) - A.R;
  const raioDoRecorte = raioDoOmbro + FOLGA_DO_OMBRO;
  /* o lado de trás da porta traseira, do alto ao fundo: no sedã, a reta da coluna e o recorte em volta do arco; na cabine dupla, o
     recorte da opção, e o que dele ficaria à frente da coluna segue na coluna */
  const ladoDeTras = () => {
    if (portaDeTras) {
      const { pe, quina, fundo } = portaDeTras.recorte;
      const zDaColuna = colunaDeTras.at(-1)[0];
      const peDoRecorte = Math.min(A.R + pe * A.raioDoArco, A.yCintura);
      const abaixo = [[zDaColuna, peDoRecorte], [A.zT + quina[0] * A.raioDoArco, A.R + quina[1] * A.raioDoArco], [A.zT + fundo * A.raioDoArco, yFundoDaPorta]].map(([z, y]) => [Math.max(z, zDaColuna), y]);
      const pts = [...colunaDeTras, ...abaixo];
      return pts.filter(([z, y], i) => i === 0 || i === pts.length - 1 || !(z === zDaColuna && pts[i + 1][0] === z && pts[i - 1][0] === z) && !(z === pts[i - 1][0] && y === pts[i - 1][1]));
    }
    const [c1, c2] = colunaDeTras.slice(-2);
    const yPe = coordenada(A, PORTAS.peDaColunaTraseira);
    const peDaColuna = [c1[0] + ((c2[0] - c1[0]) * (yPe - c1[1])) / (c2[1] - c1[1]), yPe];
    return [...colunaDeTras.slice(0, -1), ...peDaPortaTraseira([A.zT, A.R], raioDoRecorte, c1, peDaColuna, yFundoDaPorta, LADOS_DO_RECORTE)];
  };
  /* sem a porta de trás, a dianteira é a única do lado */
  const portas = lugares ? portaDoConversivel(A, cabineAberta.zPorta, yPeDaEstufa) : lado?.portas ?? {
    dianteira: [[joelho[0], yFundoDaPorta], joelho, altoDaFrente, [zB, A.yAltoDaPorta], [zB, yFundoDaPorta]],
    ...(ladoProprio && !portaDeTras ? {} : { traseira: [[zB, A.yAltoDaPorta], ...ladoDeTras(), [zB, yFundoDaPorta]] }),
  };
  const janelas = Object.fromEntries(Object.entries(vaos).map(([nome, vao]) => [nome, janelaDoVao(vao, p.molduraDaJanela, A.yCintura)]));
  const paraChoques = paraChoquesDoPerfil(A, raioDoOmbro, linhaFrente, linhaTraseira, nomeados(FRENTE, linhaFrente).nariz[0]);
  const arco = (zC, yTras, yFrente) => {
    const pts = arcoDaRoda(zC, A, yTras, yFrente, p.ladosDoArco);
    return acerto ? arcoNaQuina(pts, zC, A, corpo[1][1]) : pts;
  };
  const arcoTraseiro = arco(A.zT, peDeTras, A.ySoleira);
  const cacamba = traseira.cabines ? cacambaDaPicape(p, A, { corpo, baseTampa, deTras: nomeados(formaDaTraseira, linhaTraseira), paraChoque: paraChoques.traseiro, arcoT: arcoTraseiro }) : null;
  /* a linha do ombro da van no nariz; sem ombro, ou com o nariz acima dela, a linha segue nivelada */
  const yDoOmbro = Math.max(...corpo.filter(([x]) => Math.abs(x - A.meiaLargura) < 1e-6).map(([, y]) => y));
  const yNoNariz = nomeados(FRENTE, linhaFrente).nariz[1] - (traseira.ombroNaFrente ?? 0) * (yPeDaEstufa - yDoOmbro);
  const ombroDaVan = traseira.ombroNaFrente && ombro !== 'reto' && yNoNariz < yDoOmbro ? yNoNariz : null;
  /* planta */
  const tanChanfro = (g) => Math.tan((g * Math.PI) / 180);
  const faceF = A.meiaLargura - (p.afunilamentoDaFrente * p.largura) / 2;
  const faceT = coordenada(A, traseira.planta.face);
  /* com o canto `reto` e luz na ponta, o chanfro da planta acaba, no comprimento, antes da face da luz ou nela: no balanço curto ele
     passava dela e cortava a lataria acima do para-choque numa face vertical estreita, com a luz em canto vivo por fora (2026-12-23).
     O ângulo fica, e a face da ponta alarga. As luzes seguem lendo `faceF`, e só o canto muda */
  const cantoReto = (p.cantos ?? ESCOLHAS.cantos[0]) === 'reto';
  const faceDaPlanta = (face, escolha, graus, ateALuz) => {
    if (!cantoReto || !LUZES[escolha][p[escolha] ?? ESCOLHAS[escolha][0]]) return face;
    return (A.meiaLargura - face) / tanChanfro(graus) > ateALuz ? A.meiaLargura - ateALuz * tanChanfro(graus) : face;
  };
  const faceFDaPlanta = faceDaPlanta(faceF, 'farois', FRENTE.planta.chanfroGraus, A.zFrente - nomeados(FRENTE, linhaFrente).nariz[0]);
  const faceTDaPlanta = faceDaPlanta(faceT, 'lanternas', traseira.planta.chanfroGraus, nomeados(formaDaTraseira, linhaTraseira).altoDaFaceTraseira[0] - A.zTras);
  const E = {
    p,
    A,
    acerto,
    basePB: [A.zBasePB, A.yBasePB],
    baseTampa,
    bordaD: [zBordaD, A.yBordaDoTeto],
    bordaT: [zBordaT, A.yBordaDoTeto],
    /* o teto escolhido e o alto do para-brisa e do vidro traseiro, onde a rampa deles encontra o teto: a borda do teto, no de três
       faces, que tem o canto cortado; o alto, na reta do vidro, nos planos */
    teto,
    cortaCantos: !plano,
    topoD: plano ? [zBordaD - (A.altura - A.yBordaDoTeto) * tanPB, A.altura] : [zBordaD, A.yBordaDoTeto],
    topoT: plano ? [zBordaT + ((zBordaT - A.zBaseTampa) * (A.altura - A.yBordaDoTeto)) / (A.yBordaDoTeto - A.yBaseTampa), A.altura] : [zBordaT, A.yBordaDoTeto],
    pico: [zPico, A.altura],
    /* a face central do teto; no plano, o teto inteiro, do alto de um vidro ao do outro */
    frenteDaFaceCentral: plano ? [zBordaD - (A.altura - A.yBordaDoTeto) * tanPB, A.altura] : [zPico + meiaFace, A.altura],
    trasDaFaceCentral: plano ? [zBordaT + ((zBordaT - A.zBaseTampa) * (A.altura - A.yBordaDoTeto)) / (A.yBordaDoTeto - A.yBaseTampa), A.altura] : [zPico - meiaFace, A.altura],
    arcoD: arco(A.zD, A.ySoleira, peDaFrente),
    arcoT: arcoTraseiro,
    linhaFrente,
    linhaTraseira,
    daFrente: nomeados(FRENTE, linhaFrente),
    deTras: nomeados(formaDaTraseira, linhaTraseira),
    pontaDianteira: ponto(A, FRENTE.pontos.pontaDianteira),
    pontaTraseira: ponto(A, traseira.pontos.pontaTraseira),
    /* seção de frente, meio lado: o corpo de baixo da soleira à cintura e a estufa, que começa no último ponto dele: o pé, a borda
       lateral e o alto, ou, sem o chanfro, o pé e o alto */
    corpo,
    estufa,
    bordaLateral,
    /* a altura em que a camada da estufa fecha embaixo, por dentro do corpo de baixo */
    yFundoDaEstufa: coordenada(A, SECAO.fundoDaEstufa[ombro]),
    /* o porta-malas escolhido */
    portaMalas,
    /* o alto escolhido do para-brisa e do vidro traseiro, e a altura do alto das janelas laterais, onde o `nas-janelas` o põe */
    topoDoParaBrisa: p.topoDoParaBrisa ?? ESCOLHAS.topoDoParaBrisa[0],
    topoDoVidroTraseiro: p.topoDoVidroTraseiro ?? ESCOLHAS.topoDoVidroTraseiro[0],
    yTopoDasJanelas: lugares ? null : Math.max(...Object.values(janelas).flat().map(([, y]) => y)),
    /* e a do alto das portas, o corte delas, onde o `no-corte-das-portas` o põe */
    yAltoDaPorta: A.yAltoDaPorta,
    /* a borda dos vidros de frente e de trás na seção, do pé à borda do teto */
    vidros: SECAO.vidros.map((q) => ponto(A, q)),
    /* na lateral, o vão das portas acima da cintura (a borda de fora delas) e as janelas, `molduraDaJanela` para dentro */
    vaos,
    janelas,
    /* o furgão: só a porta da frente tem janela */
    soJanelaDaFrente: soNaFrente,
    /* as portas inteiras, na lateral (a dianteira fechada, a traseira aberta na coluna B), com o fundo delas e o raio do recorte da
       traseira em volta do arco, e os dois para-choques, a caixa de cada um na lateral */
    portas,
    yFundoDaPorta,
    raioDoRecorte,
    paraChoques,
    /* a caçamba da picape e as linhas dela (`cacambaDaPicape`); `null` nos outros perfis */
    cacamba,
    /* a cabine aberta do conversível (`cabine-aberta.js`); `null` nos outros perfis */
    cabineAberta,
    fresta: p.fresta ?? ESCOLHAS.fresta[0],
    paraChoque: p.paraChoque ?? ESCOLHAS.paraChoque[0],
    detalhe: p.detalhe ?? ESCOLHAS.detalhe[0],
    /* as luzes de cada ponta (`luzesDaFamilia`) e o aro */
    farois: p.farois ?? ESCOLHAS.farois[0],
    lanternas: p.lanternas ?? ESCOLHAS.lanternas[0],
    cantos: p.cantos ?? ESCOLHAS.cantos[0],
    luzes: luzesDaFamilia(p, A, { faceF, nariz: nomeados(FRENTE, linhaFrente).nariz, altoDeTras: nomeados(formaDaTraseira, linhaTraseira).altoDaFaceTraseira, paraChoques, yDoOmbro, yDoOmbroNaFrente: ombroDaVan ?? yDoOmbro }),
    aro: p.aro ?? ESCOLHAS.aro[0],
    /* o chanfro do ombro no capô (`chanfroNoCapo`): `null` no `afinando` e onde nada muda */
    ombroNaFrente: p.ombroNaFrente ?? ESCOLHAS.ombroNaFrente[0],
    /* na van, a linha do ombro que desce com o capô: a altura dela no nariz */
    ombroNoNariz: ombroDaVan,
    chanfroNoCapo: ombroDaVan ? null : chanfroNoCapo(p.ombroNaFrente ?? ESCOLHAS.ombroNaFrente[0], { corpo, A, capo: [[A.zBasePB, A.yBasePB], ...linhaFrente.slice(FRENTE.linha.findIndex((q) => q.nome === 'nariz')).reverse()] }),
    /* na planta, a meia largura das faces da frente e de trás e o z dos cantos dos chanfros no flanco */
    faceF: faceFDaPlanta,
    faceT: faceTDaPlanta,
    zCantoD: A.zFrente - (A.meiaLargura - faceFDaPlanta) / tanChanfro(FRENTE.planta.chanfroGraus),
    zCantoT: A.zTras + (A.meiaLargura - faceTDaPlanta) / tanChanfro(traseira.planta.chanfroGraus),
    /* a planta da estufa na cintura (do pé do para-brisa ao pé do vidro traseiro): a meia largura mais larga da seção da estufa, que
       é o pé dela (o último ponto do corpo de baixo) e, com a estufa pouco afunilada, a borda lateral do teto; assim a planta nunca
       apara a seção. Era uma fração própria, colhida da folha de cima (760), 15 mm dentro do pé da seção (775), e a interseção
       resolvia a diferença com uma prateleira, uma parede e dois degraus na carroceria (2026-12-19) */
    xCinturaDaEstufa: Math.max(peDaEstufa[0], bordaLateral[0]),
  };
  return E;
}

/* os trechos da lateral do conversível acima da cintura: a moldura do para-brisa, a borda do vão e a traseira */
function doConversivel(E) {
  const { paraBrisa, travessa, trasDaMoldura } = ladoDaMoldura(E.cabineAberta, E.yFundoDaEstufa);
  return { paraBrisa, travessa, trasDaMoldura, bordaDoVao: [trasDaMoldura.at(-1), E.baseTampa], traseira: [E.baseTampa, ...E.linhaTraseira, E.arcoT[0]] };
}

/* Os contornos das três vistas, com os nomes de trecho e de ponto das folhas do carro de base. */
export function contornosDaFamilia(parametros) {
  const E = esqueletoDaFamilia(parametros);
  const { A, basePB, baseTampa, bordaD, bordaT, topoD, topoT, arcoD, arcoT, linhaFrente, linhaTraseira, daFrente, deTras } = E;
  const [zPico] = E.pico;

  /* ---- lateral */
  const lateral = {
    trechos: {
      frente: [arcoD.at(-1), ...linhaFrente, basePB],
      ...(E.cabineAberta ? doConversivel(E) : {
      paraBrisa: [basePB, topoD],
      teto: E.cortaCantos ? [bordaD, E.frenteDaFaceCentral, E.trasDaFaceCentral, bordaT] : [topoD, topoT],
      traseira: [topoT, baseTampa, ...linhaTraseira, arcoT[0]],
      }),
      arcoTraseiro: arcoT,
      soleira: [arcoT.at(-1), arcoD[0]],
      arcoDianteiro: arcoD,
    },
    pontos: {
      pontaDianteira: E.pontaDianteira,
      nariz: daFrente.nariz,
      basePB,
      /* o conversível não tem teto */
      ...(E.cabineAberta ? { topoDoParaBrisa: topoD } : {
        bordaDoTetoDianteira: bordaD,
        frenteDaFaceCentral: E.frenteDaFaceCentral,
        pico: E.pico,
        trasDaFaceCentral: E.trasDaFaceCentral,
        bordaDoTetoTraseira: bordaT,
      }),
      baseTampa,
      /* o hatch e a perua não têm cauda */
      ...(deTras.cauda ? { cauda: deTras.cauda } : {}),
      pontaTraseira: E.pontaTraseira,
      centroDaRodaDianteira: [A.zD, A.R],
      centroDaRodaTraseira: [A.zT, A.R],
      topoDoArcoDianteiro: [A.zD, A.R + A.raioDoArco],
      topoDoArcoTraseiro: [A.zT, A.R + A.raioDoArco],
      soleira: [0, A.ySoleira],
      cintura: [0, A.yCintura],
    },
  };

  /* ---- frontal */
  const { corpo, estufa } = E;
  const frontal = {
    trechos: {
      fundo: [[-corpo[0][0], corpo[0][1]], corpo[0]],
      corpoDeBaixoEsq: corpo,
      estufa: [...estufa, ...espelhoInverso(estufa)],
      corpoDeBaixoDir: espelhoInverso(corpo),
    },
    pontos: {
      pico: [0, A.altura],
      bordaDoTetoDianteira: [0, A.yBordaDoTeto],
      basePB: [0, A.yBasePB],
      cintura: [0, A.yCintura],
      nariz: [0, A.yNariz],
      soleira: [0, A.ySoleira],
    },
  };

  /* ---- planta */
  const { faceF, faceT, zCantoD, zCantoT } = E;
  const ML = A.meiaLargura;
  const planta = {
    trechos: {
      frente: [[zCantoD, -ML], [A.zFrente, -faceF], [A.zFrente, faceF], [zCantoD, ML]],
      ladoEsq: [[zCantoD, ML], [zCantoT, ML]],
      traseira: [[zCantoT, ML], [A.zTras, faceT], [A.zTras, -faceT], [zCantoT, -ML]],
      ladoDir: [[zCantoT, -ML], [zCantoD, -ML]],
    },
    pontos: {
      pontaDianteira: [A.zFrente, 0],
      pontaTraseira: [A.zTras, 0],
      nariz: [daFrente.nariz[0], 0],
      basePB: [A.zBasePB, 0],
      bordaDoTetoDianteira: [bordaD[0], 0],
      pico: [zPico, 0],
      bordaDoTetoTraseira: [bordaT[0], 0],
      baseTampa: [E.baseTampa[0], 0],
      centroDaRodaDianteira: [A.zD, A.meiaBitola],
      centroDaRodaTraseira: [A.zT, A.meiaBitola],
    },
  };

  return { lateral, frontal, planta };
}
