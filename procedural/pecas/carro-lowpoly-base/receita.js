/* carro-lowpoly-base — o sedã compacto de três volumes em low poly, genérico e sem marca, gerado pela família `carro-lowpoly`.
 *
 * A forma é toda da família (`procedural/familias/carro-lowpoly/`): a carroceria em duas camadas, corpo de baixo e estufa, cada uma
 * uma interseção das vistas, as quatro rodas de `ladosDoPneu` lados, os seis vidros rentes à face da estufa e a camada de detalhes
 * (os dois para-choques, as frestas das portas e da soleira, os faróis com a grade e as lanternas), pela operação própria
 * da família, `carroLowpoly`. A receita só escolhe o perfil e as opções e dá material às partes que a família nomeia. O alvo, as medidas fixadas pela pessoa e as decisões estão
 * em `ALINHAMENTO.md`; as pranchas aprovadas estão em `referencias/`.
 *
 * A cadeia: a TABELA diz o perfil do contrato da família (o carro de base é o perfil `base`, e as medidas dele são os padrões do
 * contrato, em milímetro e em razão); `derivar` chama a família, que recusa valor fora da faixa ou restrição violada; `gerarPassos`
 * expande a chamada e dá material a cada parte. `VARIANTES` são os cinco perfis declarados no contrato, para a pessoa ver o que a
 * família consegue ser, e `GRUPOS_DE_VARIANTES` junta a eles as três opções do ombro da cintura, as três do teto, as três do
 * porta-malas, as duas do alto do vidro traseiro, as três da fresta, as duas do para-choque, as das luzes, as duas do aro, as três novas dos cantos e as duas do chanfro do ombro no capô.
 *
 * A operação `carroLowpoly` vem da família e está também no registro de operações da receita comum (`REGISTRO_DA_RECEITA`), que
 * soma as operações das famílias: a bancada, as variantes, o `descrever` e a `guarda:acervo` executam a receita sem registro próprio. */
import { chamar, criarRegistroDeFamilias } from '../../familias/index.js';
import { arosDasRodas, bolsoesDaCarroceria, interiorDoVao, pisoDaCacamba } from '../../familias/carro-lowpoly/index.js';
import { expandirChamadasDeComposicao } from '../../nucleo/composicoes.js';

/* `ombro` é a escolha do ombro da cintura da família. O padrão da família é o `duplo`; o carro de base é o `simples`, escolhido pela
   pessoa ao ver as três opções (ALINHAMENTO.md, 2026-12-20). `teto` é a escolha do teto. O padrão da família é o `tres-faces`; o
   carro de base é o `plano-sem-chanfro`, escolhido pela pessoa ao ver as três opções (ALINHAMENTO.md, 2026-12-20). `portaMalas` é a
   escolha do porta-malas. O padrão da família é o `com-quebra`; o carro de base é o `tampa-no-pe`, escolhido pela pessoa ao ver as
   três opções do grupo `traseira` (ALINHAMENTO.md, 2026-12-20). `topoDoParaBrisa` e `topoDoVidroTraseiro` são os altos do para-brisa
   e do vidro traseiro. O padrão da família é o `no-teto`; o carro de base tem os dois `no-corte-das-portas`, com o alto de cada vidro
   na altura do alto das portas, o corte delas, e a lataria mais larga entre ele e o teto, pedidos pela pessoa (ALINHAMENTO.md,
   2026-12-21, no lugar do `nas-janelas` de 2026-12-20, 40 mm abaixo).
   `paraChoque` e `fresta` são a camada de detalhes. O padrão da família é o carro sem ela (`na-lataria`, `nenhuma`); o carro de base
   tem o para-choque como peça, com o retorno pelo flanco que a folha lateral desenha, e as frestas das portas e da soleira por vinco
   (`vinco`): o sulco aberto que a folha lateral desenha ("portas por sulco"), de 8 mm de largura e 10 de fundo, na lataria e da cor
   dela, escolhido pela pessoa ao ver as três opções do grupo `frestas` (ALINHAMENTO.md, 2026-12-20).
   `farois` e `lanternas` são as luzes da mesma camada. O padrão da família é o carro sem elas (`nenhum`, `nenhuma`); o carro de base tem os
   faróis `dois-retangulares`, dois faróis que dobram o canto com a grade entre eles, e as lanternas `nos-cantos`, uma em cada canto, que
   dobram para a lateral, escolhidos pela pessoa ao ver as versões na prancha (ALINHAMENTO.md, 2026-12-20); as folhas da peça trazem os
   dois. `aro` é a roda: o `liso` é só o pneu, um cilindro, e a `calota`, a do carro de base, tem a quina de fora do pneu chanfrada, a borda
   inclinada, a calota afundada e o miolo, escolhidos pela pessoa entre três desenhos (ALINHAMENTO.md, 2026-12-24). `cantos` é o canto da lataria acima do para-choque, onde há luz: o
   padrão da família é o `chanfro-inteiro`, com o corte do canto do para-choque até o alto, e o carro de base tem o canto `reto`, sem
   corte, escolhido pela pessoa entre as três opções do grupo `cantos` (ALINHAMENTO.md, 2026-12-21). `ombroNaFrente` é o chanfro do ombro
   no capô: o padrão da família, `afinando`, é o carro de hoje, com o chanfro afinando com a descida do capô até o nariz; o `constante`,
   apontado pelo crítico da rodada 7, fica no grupo `ombroNaFrente` para a pessoa escolher por imagem. */
export const TABELA = { perfil: 'base', ombro: 'simples', teto: 'plano-sem-chanfro', portaMalas: 'tampa-no-pe', topoDoParaBrisa: 'no-corte-das-portas', topoDoVidroTraseiro: 'no-corte-das-portas', paraChoque: 'peca', fresta: 'vinco', farois: 'dois-retangulares', lanternas: 'nos-cantos', aro: 'calota', cantos: 'reto', ombroNaFrente: 'afinando' };

let registro = null;
const familias = () => { registro ??= criarRegistroDeFamilias(); return registro; };

/* `chamar` completa pelo perfil e pelos padrões do contrato, e recusa o que sai da faixa. */
export function derivar(t = TABELA) {
  return chamar(familias().obter('carro-lowpoly'), 'carro', t);
}

/* As cores da imagem de referência, pedidas pela pessoa ao aceitar a forma: "Só muda a cor dele para ficar igual a imagem de
   referencia." (por: brigsd, 2026-12-22). Cada cor foi acertada para que o carro na bancada mostre a cor medida em `lateral.jpg` e
   `tres-quartos.jpg`; por isso o código daqui é mais escuro que o da imagem, que a luz da bancada clareia. A calota é fosca, como na
   referência, e a grade tem o cinza dela, mais claro que o bolsão da roda. */
export const MATERIAIS = {
  lataria: { tipo: 'liso', cor: '#8c423f' },
  pneu: { tipo: 'liso', cor: '#37383a' },
  bolsao: { tipo: 'liso', cor: '#141416' },
  vidro: { tipo: 'liso', cor: '#1c1c1c' },
  paraChoque: { tipo: 'liso', cor: '#404041' },
  farol: { tipo: 'liso', cor: '#bbb778' },
  grade: { tipo: 'liso', cor: '#363636' },
  lanterna: { tipo: 'liso', cor: '#9f2c22' },
  aro: { tipo: 'liso', cor: '#808183' },
  couro: { tipo: 'liso', cor: '#8a6a45' },
  plastico: { tipo: 'liso', cor: '#5b5c61' },
  comando: { tipo: 'liso', cor: '#17171a' },
  mostrador: { tipo: 'liso', cor: '#c9c6bb' },
  forro: { tipo: 'liso', cor: '#5f4b35' },
  carpete: { tipo: 'liso', cor: '#33302d' },
  lona: { tipo: 'liso', cor: '#2b2c33' },
};

/* Parte sem material é erro. O sulco do vinco é da carroceria e fica na lataria, sem cor própria. A parte `frestas` só existe com a
   fresta por linha, que o carro de base não usa e o grupo `frestas` mostra, e é o escuro do bolsão. */
export const MATERIAL_DA_PARTE = { carroceria: 'lataria', rodas: 'pneu', vidros: 'vidro', paraChoques: 'paraChoque', frestas: 'bolsao', farois: 'farol', grade: 'grade', lanternas: 'lanterna',
  bancos: 'couro', painel: 'plastico', comandos: 'comando', mostradores: 'mostrador', forro: 'forro', barra: 'paraChoque', capota: 'lona' };

/* O aro de cada roda (a borda, a calota e o miolo, que a família seleciona por `arosDasRodas`) sai do pneu e tem o cinza dele. O piso da
   caçamba da picape (`pisoDaCacamba`) tem o cinza escuro da cor `vidro`, porque o do pneu, com a luz de cima, lia mais claro que as laterais, para se distinguir da lataria vista de cima. */
export const MATERIAL_DOS_AROS = 'aro';
export const MATERIAL_DO_PISO = 'vidro';
/* O lado de dentro do vão do conversível (`interiorDoVao`): o piso no carpete, e a prateleira e as paredes no forro, para a cabine não ler como
   um buraco da cor da lataria. */
export const MATERIAL_DO_VAO = { piso: 'carpete', prateleira: 'carpete', padrao: 'forro' };

/* O bolsão de cada roda (o teto, a parede do fundo e o fundo da caixa de roda, que a família seleciona por `bolsoesDaCarroceria`) sai
   da lataria e vai a um escuro próprio, mais escuro que o pneu (#141416, o mesmo de outras receitas do acervo): de lado, a parede do
   fundo olhava para o mesmo lado da lataria, com a mesma cor, e o arco não se lia (rodada 2, 2026-12-19); com o material do pneu,
   o bolsão e o pneu não se separavam de lado. */
export const MATERIAL_DOS_BOLSOES = 'bolsao';

export function gerarPassos(t = TABELA) {
  const chamada = derivar(t);
  const { passos: daFamilia } = expandirChamadasDeComposicao(familias().registroComposicoes, [chamada]);
  const bolsoes = bolsoesDaCarroceria(chamada.argumentos).map(({ sel }) => ['material', { usa: MATERIAL_DOS_BOLSOES, sel }]);
  const aros = arosDasRodas(chamada.argumentos).map(({ sel }) => ['material', { usa: MATERIAL_DOS_AROS, sel }]);
  const piso = pisoDaCacamba(chamada.argumentos);
  const daCarroceria = [...bolsoes, ...(piso ? [['material', { usa: MATERIAL_DO_PISO, sel: piso }]] : []), ...interiorDoVao(chamada.argumentos).map(({ nome, sel }) => ['material', { usa: MATERIAL_DO_VAO[nome] ?? MATERIAL_DO_VAO.padrao, sel }])];
  /* as faces do aro são escolhidas no grupo das quatro rodas, que se completa na última parte delas */
  const ultimaRoda = daFamilia.findLastIndex(([operacao, argumentos]) => operacao === 'parte' && argumentos.nome === 'rodas');
  return daFamilia.flatMap((passo, k) => {
    const [operacao, argumentos] = passo;
    if (operacao !== 'parte') return [passo];
    const usa = MATERIAL_DA_PARTE[argumentos.nome];
    if (!usa) throw new Error(`carro-lowpoly-base: a parte '${argumentos.nome}' da família não tem material na receita`);
    return [passo, ['material', { usa, sel: argumentos.sel }], ...(argumentos.nome === 'carroceria' ? daCarroceria : []), ...(k === ultimaRoda ? aros : [])];
  });
}

/* Os cinco perfis do contrato da família, na ordem em que o contrato os motiva. */
export const VARIANTES = [
  { nome: 'base', nota: 'o carro de base da prancha aprovada, três volumes de 4,12 m', tabela: { perfil: 'base' } },
  { nome: 'compacto', nota: 'sedã curto, de 3,4 m', tabela: { perfil: 'compacto' } },
  { nome: 'grande', nota: 'sedã grande, de 5,2 m', tabela: { perfil: 'grande' } },
  { nome: 'baixo', nota: 'sedã baixo, de 1,15 m de altura', tabela: { perfil: 'baixo' } },
  { nome: 'alto', nota: 'sedã alto, de 1,85 m de altura', tabela: { perfil: 'alto' } },
];

/* Os grupos de variantes que `npm run variantes -- <peça> --grupo=<nome>` roda no lugar de `VARIANTES`: os perfis, que são as
   `VARIANTES`, e as três opções do ombro da cintura no carro de base, para a pessoa escolher entre os vincos que correm o carro no pé
   das janelas e nas bordas do capô e do porta-malas. */
export const GRUPOS_DE_VARIANTES = {
  perfis: VARIANTES,
  ombro: [
    { nome: 'duplo', nota: 'o carro de base: lateral reta até 800, chanfro a 800 em 880 e ao pé da estufa, três vincos', tabela: { ombro: 'duplo' } },
    { nome: 'simples', nota: 'um chanfro só, da lateral em 800 ao pé da estufa, dois vincos', tabela: { ombro: 'simples' } },
    { nome: 'reto', nota: 'sem ombro, a lateral sobe reta e a estufa nasce na meia largura, um vinco no pé das janelas', tabela: { ombro: 'reto' } },
  ],
  /* as três opções do teto, com o ombro da TABELA (o simples): a rampa do teto e a lataria em volta do para-brisa e do vidro traseiro,
     que no de três faces afina a zero no canto; o carro de base é o plano sem chanfro */
  teto: [
    { nome: 'tres-faces', nota: 'o padrão da família: vidros até 1390, rampas de 311 mm à face central em 1420 e o canto cortado; a lataria afina a zero no canto do vidro', tabela: { teto: 'tres-faces' } },
    { nome: 'plano', nota: 'vidros até o alto (1420) e o teto numa face só, com o chanfro lateral e sem corte; lataria de 40 mm em volta dos vidros', tabela: { teto: 'plano' } },
    { nome: 'plano-sem-chanfro', nota: 'o carro de base: o teto plano sem o chanfro lateral: a estufa sobe reta até o alto; lataria de 40 mm em volta dos vidros', tabela: { teto: 'plano-sem-chanfro' } },
  ],
  /* as três opções do porta-malas (a escolha `portaMalas` da família), com o resto da TABELA: a tampa acima do pé da estufa, com a
     quebra entre o vidro traseiro e ela e a lateral na inclinação da cabine (o padrão da família), sem a quebra, ou no pé da estufa (o
     carro de base) */
  traseira: [
    { nome: 'com-quebra', nota: 'o padrão da família: faceta de 29° entre o vidro traseiro (990) e a tampa, que desce a 906 na cauda; acima do pé da estufa (905), a lateral do porta-malas tem a inclinação da cabine', tabela: { portaMalas: 'com-quebra' } },
    { nome: 'sem-quebra', nota: 'sem a faceta: a tampa vai reta do pé do vidro traseiro (990) à cauda (906); a lateral acima do pé fica', tabela: { portaMalas: 'sem-quebra' } },
    { nome: 'tampa-no-pe', nota: 'o carro de base: o vidro traseiro desce pela reta dele até o pé da estufa (905), 98 mm mais para trás, e a tampa fica plana nessa altura até a cauda: nada do porta-malas acima do pé', tabela: { portaMalas: 'tampa-no-pe' } },
  ],
  /* as três opções do alto do vidro traseiro (a escolha `topoDoVidroTraseiro` da família), com o resto da TABELA (o para-brisa no corte
     das portas e a tampa no pé); o carro de base é o no-corte-das-portas */
  vidroTraseiro: [
    { nome: 'no-teto', nota: 'o padrão da família: o vidro traseiro sobe até 40 mm do alto, em 1394, acima do alto das janelas (1305)', tabela: { topoDoVidroTraseiro: 'no-teto' } },
    { nome: 'nas-janelas', nota: 'o alto do vidro traseiro desce à altura do alto das janelas (1305), e a lataria acima dele vai até o teto', tabela: { topoDoVidroTraseiro: 'nas-janelas' } },
    { nome: 'no-corte-das-portas', nota: 'o carro de base: o alto do vidro traseiro na altura do alto das portas (1345), como o do para-brisa, e a lataria acima dele vai até o teto', tabela: { topoDoVidroTraseiro: 'no-corte-das-portas' } },
  ],
  /* as três opções da fresta das portas e da soleira (a escolha `fresta` da família), com o para-choque como peça: a folha lateral
     desenha o traçado; a forma do corte ela deixa em aberto */
  frestas: [
    { nome: 'nenhuma', nota: 'o padrão da família: lateral lisa, sem corte de porta nem de soleira', tabela: { fresta: 'nenhuma' } },
    { nome: 'vinco', nota: 'o carro de base: sulco de 8 mm de largura e 10 de fundo na lataria, pela linha das portas e da soleira da folha lateral, da cor da lataria', tabela: { fresta: 'vinco' } },
    { nome: 'linha', nota: 'o mesmo sulco cheio por uma peça escura rente à lataria: a fresta vira uma linha de material de 8 mm, sem sombra', tabela: { fresta: 'linha' } },
  ],
  /* as luzes (as escolhas `farois` e `lanternas` da família), com o resto da TABELA: o carro sem nenhuma, o padrão da família, e com as
     escolhidas pela pessoa na prancha; os faróis e as lanternas em separado, para ver cada ponta */
  luzes: [
    { nome: 'sem-luzes', nota: 'o padrão da família: a face da frente e a de trás lisas, na cor da lataria, e o canto reto acima do para-choque', tabela: { farois: 'nenhum', lanternas: 'nenhuma' } },
    { nome: 'so-farois', nota: 'os faróis dois-retangulares e a grade, sem as lanternas', tabela: { farois: 'dois-retangulares', lanternas: 'nenhuma' } },
    { nome: 'so-lanternas', nota: 'as lanternas nos cantos, sem os faróis', tabela: { farois: 'nenhum', lanternas: 'nos-cantos' } },
    { nome: 'com-luzes', nota: 'o carro de base: faróis amarelos que dobram o canto, a grade escura entre eles e as lanternas vermelhas escuras nos cantos de trás', tabela: { farois: 'dois-retangulares', lanternas: 'nos-cantos' } },
  ],
  /* as duas opções do aro (a escolha `aro` da família), com o resto da TABELA */
  aro: [
    { nome: 'liso', nota: 'só o pneu, um cilindro preto liso, sem aro', tabela: { aro: 'liso' } },
    { nome: 'calota', nota: 'o carro de base e o padrão da família: a quina de fora do pneu chanfrada, a borda do aro inclinada, a calota afundada e o miolo no centro', tabela: { aro: 'calota' } },
  ],
  /* as três opções novas dos cantos da lataria acima do para-choque (a escolha `cantos` da família), com o resto da TABELA, para a pessoa
     escolher por imagem; o carro de hoje é o `chanfro-inteiro`, da TABELA, cujo corte sobe até o alto e cruza a linha do ombro */
  cantos: [
    { nome: 'chanfro-ate-o-ombro', nota: 'o corte do canto sobe do para-choque até a linha do ombro (800) e para nela: o alto do corte é a linha do ombro que dobra o canto, e acima a lataria fica inteira', tabela: { cantos: 'chanfro-ate-o-ombro' } },
    { nome: 'reto', nota: 'sem corte: o canto fica em ângulo reto, e o farol e a lanterna dobram o canto em 90 graus para a lateral', tabela: { cantos: 'reto' } },
    { nome: 'chanfro-nas-luzes', nota: 'o corte só na faixa das luzes, do para-choque a 20 mm acima do alto do farol (765) ou da lanterna (780), e a lataria volta ao canto reto acima', tabela: { cantos: 'chanfro-nas-luzes' } },
  ],
  /* as duas opções do chanfro do ombro no capô (a escolha `ombroNaFrente` da família), com o resto da TABELA: o carro de hoje, com o
     chanfro afinando com a descida do capô, e o chanfro de largura constante até o nariz, apontado pelo crítico da rodada 7 */
  ombroNaFrente: [
    { nome: 'afinando', nota: 'o carro de hoje: o chanfro do ombro afina com a descida do capô, de 116 mm onde o capô passa do pé da estufa (905) a 28 mm no nariz', tabela: { ombroNaFrente: 'afinando' } },
    { nome: 'constante', nota: 'a linha do ombro segue em 800 até o nariz e a borda do capô entra na planta (de 775 a 712): o chanfro mantém os 116 mm até a ponta do capô', tabela: { ombroNaFrente: 'constante' } },
  ],
  /* as duas opções do para-choque (a escolha `paraChoque` da família), com a fresta da TABELA */
  paraChoque: [
    { nome: 'na-lataria', nota: 'o padrão da família: o para-choque é a própria lataria, sem corte nem retorno', tabela: { paraChoque: 'na-lataria' } },
    { nome: 'peca', nota: 'o carro de base: cada para-choque é peça cinza escura, rente à lataria, com o retorno pelo flanco que a folha lateral desenha (203 mm na frente e 250 atrás, do canto da ponta para o arco), de 130 e 150 mm de altura', tabela: { paraChoque: 'peca' } },
  ],
};

/* O que só esta peça sabe sobre o pacote do crítico: a imagem lateral, gerada por IA e só de caráter, mostra o lado direito do carro
   (olha de +x, frente à esquerda); a prancha lateral aprovada olha de -x, com a frente à direita, e o carro está no referencial em mm dela; a superior tem o comprimento na horizontal e gira 90 graus
   para olhar como a vista de cima da bancada, que tem o comprimento na vertical. */
export const CRITICA = {
  referencias: { 'lateral.jpg': 'direita', 'lateral.prancha.svg': 'esquerda', 'frontal.prancha.svg': 'frontal', 'superior.prancha.svg': 'superior' },
  pranchas: {
    'lateral.prancha.svg': { referencial: true },
    'frontal.prancha.svg': { referencial: true },
    'superior.prancha.svg': { girar: 90, referencial: true },
  },
};

const receita = {
  meta: { nome: 'carro-lowpoly-base', desc: 'sedã compacto de três volumes em low poly, pela família carro-lowpoly' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão sob o centro do carro, y para cima, frente em +z, x para o lado' },
  VARIANTES,
  CRITICA,
  PLANO: {
    objeto: 'sedã compacto de três volumes, genérico e sem marca, inteiro, em low poly de faces planas e arestas vivas: capô, cabine com estufa mais estreita e porta-malas curto, com quatro rodas',
    referencias: ['referencias/lateral.prancha.svg', 'referencias/frontal.prancha.svg', 'referencias/superior.prancha.svg', 'referencias/lateral.jpg', 'referencias/tres-quartos.jpg'],
    escala: { medida: 'comprimento total', milimetros: 4120 },
    familia: 'veiculo',
    familiaProcedural: 'carro-lowpoly',
    partes: [
      { nome: 'carroceria', forma: 'corpo de baixo com capô, tampa plana no pé da estufa e arcos sem lábio, unido à estufa reta com para-brisa a 38 graus, teto plano e vidro traseiro até o pé; sulco de 8 mm de largura e 10 de fundo nas portas e na soleira, pela folha lateral', tecnica: 'família carro-lowpoly, operação carroLowpoly: duas camadas, cada uma interseção das vistas lateral, superior e frontal, unidas; o sulco sai da lataria pela camada de detalhes (detalhes.js), sem peça que o encha' },
      { nome: 'rodas', forma: 'quatro rodas de 12 lados, de 620 mm, iguais nos dois eixos, tocando o chão dentro dos arcos: o pneu com a quina de fora chanfrada, a borda do aro inclinada, a calota afundada e o miolo no centro, cinza', tecnica: 'família carro-lowpoly, operação carroLowpoly, escolha aro: um sólido de revolução de ladosDoPneu lados por roda, com o aro pintado por seleção de faces' },
      { nome: 'vidros', forma: 'duas janelas laterais por lado, coluna B de 80 mm, moldura de 40 mm; para-brisa e vidro traseiro até o alto das portas, com lataria larga até o teto e moldura de 40 mm nos lados e no pé; azul claro, rentes à estufa', tecnica: 'família carro-lowpoly, técnica rebaixado rente: a carroceria perde o recorte de 10 mm de cada vidro, e o vidro o enche com a face de fora no plano da estufa; janelas pelo vão das portas menos molduraDaJanela' },
      { nome: 'farois', forma: 'dois faróis retangulares amarelos na face da frente, entre o para-choque e o capô, que dobram o canto reto em 90 graus para a lateral, como as folhas frontal, lateral e superior', tecnica: 'família carro-lowpoly, camada de detalhes (detalhes.js), escolha farois com cantos reto: a carroceria perde o recorte do farol na face da frente e na lateral, e a peça o enche, rente' },
      { nome: 'grade', forma: 'grade escura entre os faróis, na mesma faixa, na face da frente', tecnica: 'família carro-lowpoly, camada de detalhes, escolha farois: recorte rente na face da frente' },
      { nome: 'lanternas', forma: 'duas lanternas vermelhas escuras nos cantos da face de trás, que dobram o canto reto em 90 graus para a lateral', tecnica: 'família carro-lowpoly, camada de detalhes, escolha lanternas com cantos reto: recorte rente na face de trás e na lateral' },
      { nome: 'paraChoques', forma: 'dois para-choques cinza escuros, rentes à lataria, cada um do canto da frente ou da cauda até o retorno pelo flanco que a folha lateral desenha, entre as alturas do perfil na ponta', tecnica: 'família carro-lowpoly, camada de detalhes (detalhes.js): a carroceria perde o recorte do para-choque e a peça, interseção das vistas do corpo de baixo cortadas pelo retorno, o enche com a face de fora na da lataria' },
    ],
    criteriosDeReprovacao: [
      'A lateral perde a leitura dos três volumes: capô, cabine e porta-malas não se distinguem na silhueta.',
      'O arco da roda aparece com lábio, ombro ou alargador no carro de base.',
      'O teto sai em mais de uma face plana, a estufa dobra entre o pé e o teto, a lataria nos lados e no pé dos vidros de rampa não tem largura uniforme, ou o alto do para-brisa ou do vidro traseiro não fica no alto das portas.',
      'As rodas não tocam a linha do chão, ou os dois eixos têm pneus de tamanhos diferentes.',
      'Alguma vista traz superfície curva suave em vez de faces planas.',
      'O sulco das portas e da soleira ou o retorno do para-choque saem a mais de 5 mm do traçado da folha lateral, ou o sulco não tem 8 mm de largura e 10 de fundo.',
    ],
  },
  /* Sem `contatos` de roda: a roda fica dentro do arco e da caixa de roda com folga, e a família não declara o par. Os vidros, rentes,
     enchem o recorte deles na estufa. */
  contatos: [
    { par: ['paraChoques', 'carroceria'], motivo: 'cada para-choque enche o recorte dele na lataria, com a face de fora na da lataria, encostado no fundo e nas paredes do recorte, sem volume comum com ela' },
    { par: ['farois', 'carroceria'], motivo: 'cada farol, de 10 mm, enche o recorte dele na face da frente e na lateral, com a face de fora na da lataria, sem volume comum com ela' },
    { par: ['grade', 'carroceria'], motivo: 'a grade, de 10 mm, enche o recorte dela na face da frente, com a face de fora na da lataria, sem volume comum com ela' },
    { par: ['lanternas', 'carroceria'], motivo: 'cada lanterna, de 10 mm, enche o recorte dela na face de trás e na lateral, com a face de fora na da lataria, sem volume comum com ela' },
    { par: ['vidros', 'carroceria'], motivo: 'cada vidro, de 10 mm, enche o recorte dele na estufa, com a face de fora no plano da face da estufa (o vidro lateral da seção, o para-brisa ou o vidro traseiro), encostado no fundo e nas paredes do recorte, sem volume comum com ela' },
  ],
  ilhas: [{
    contem: 'rodas',
    motivo: 'as quatro rodas da família, apoiadas no chão sob o arco, com a folga do arco até a lataria e até a parede da caixa de roda; o eixo e a suspensão não são modelados',
  }],
  /* as partes da camada de detalhes existem só com a opção que as faz (`paraChoque: 'peca'`, `fresta: 'linha'`; o vinco do carro de base
     é só o sulco na carroceria, que não muda a topologia dela); a fresta por linha, em
     cada lado, é o anel da porta dianteira com o da traseira, que divide a coluna B e a soleira com ele: dois furos por lado */
  get formas() {
    return {
      carroceria: 'solido', rodas: 'solido', vidros: 'solido',
      ...(this.PARAMS.paraChoque === 'peca' ? { paraChoques: 'solido' } : {}),
      ...(this.PARAMS.fresta === 'linha' ? { frestas: { furos: 4, corpos: 2 } } : {}),
      ...((this.PARAMS.farois ?? 'nenhum') !== 'nenhum' ? { farois: 'solido', grade: 'solido' } : {}),
      ...((this.PARAMS.lanternas ?? 'nenhuma') !== 'nenhuma' ? { lanternas: 'solido' } : {}),
    };
  },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
