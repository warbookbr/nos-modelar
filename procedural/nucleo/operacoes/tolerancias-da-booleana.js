/* tolerancias-da-booleana.js: a tabela única das tolerâncias numéricas de `booleanas.js`.
 *
 * Cada linha diz o que a tolerância decide, a unidade e a natureza dela:
 *  - `relativa`: o valor é uma fração de uma escala da peça (a meia caixa dos operandos, o tamanho do sólido, o volume ou a área);
 *    a escala é fornecida por quem usa, na hora, e a mesma peça em outra escala dá o mesmo resultado.
 *  - `adimensional`: razão, cosseno ou seno de vetores unitários; não depende da escala.
 *  - `absoluta`: precisão numérica pura (arredondamento de ponto flutuante) ou piso que só vale quando a escala é minúscula; não se
 *    deriva da peça e fica declarada como tal.
 *  - `mista`: o valor é uma fração de uma escala, mas com um piso absoluto de unidade que a escala pequena não acompanha (documentado
 *    na linha; hoje nenhuma linha é mista).
 *
 * O arquivo não importa nada: o núcleo o carrega como dado. Mudar um valor aqui muda a malha das peças que passam por ele; rode
 * `npm run malha:motores -- gerar` antes e depois e `comparar`. */

export const TOLERANCIAS = Object.freeze({
  /* ---- a conferência por volume (decisão da pessoa, 2026-11-29) ---- */
  volumeRelativo: { valor: 0.005, natureza: 'relativa', unidade: 'fração do volume esperado', decide: 'a diferença entre o volume entregue e o da Manifold direta acima da qual o passo é recusado' },
  volumePisoDaCaixa: { valor: 1e-9, natureza: 'relativa', unidade: 'fração do volume da caixa (produto das três extensões)', decide: 'piso absoluto da conferência de volume quando o volume esperado é minúsculo' },
  semVolume: { valor: 1e-12, natureza: 'relativa', unidade: 'fração do cubo da caixa dos operandos', decide: 'volume do resultado abaixo do qual a casca é tratada como sem volume' },
  volumeDoSumico: { valor: 1e-6, natureza: 'relativa', unidade: 'fração do volume do operando', decide: 'diferença de volume que acusa operando que sumiu da união sem deixar face' },

  /* ---- a precisão da Manifold (Float32) ---- */
  fracaoDaGrade: { valor: 2 ** -20, natureza: 'relativa', unidade: 'fração do tamanho da caixa', decide: 'a grade de potência de dois em que a coordenada local entra na Manifold, e a razão máxima entre a caixa e a menor aresta' },
  tamanhoMinimoDaGrade: { valor: 1e-12, natureza: 'absoluta', unidade: 'unidade do modelo', decide: 'piso do tamanho que escolhe a grade, só para o logaritmo não explodir num tamanho nulo' },
  fracaoDoTetoDeCorrecao: { valor: 2 ** -15, natureza: 'relativa', unidade: 'fração da meia caixa', decide: 'quanto o vértice da costura pode andar para voltar aos planos das faces' },
  fracaoDaSolda: { valor: 2 ** -15, natureza: 'relativa', unidade: 'fração da meia caixa', decide: 'distância abaixo da qual dois cantos novos são o mesmo' },
  fracaoDaArestaCurta: { valor: 2 ** -19, natureza: 'relativa', unidade: 'fração da meia caixa', decide: 'aresta de canto novo abaixo da qual a união repete com reforço' },
  pisoDaMeiaCaixa: { valor: 1e-9, natureza: 'absoluta', unidade: 'unidade do modelo', decide: 'piso da meia caixa nas três frações acima, só para uma caixa degenerada não zerar a tolerância' },
  solda: { valor: 1e9, natureza: 'absoluta', unidade: 'divisões por unidade do modelo', decide: 'a grade de arredondamento da solda de cantos repetidos (1e-9 da unidade), precisão de ponto flutuante' },
  amortecimentoMaximo: { valor: 1e12, natureza: 'adimensional', unidade: 'razão ao maior termo da matriz de planos', decide: 'o amortecimento do ajuste dos vértices para de crescer aqui, quando nem assim o passo cabe no teto' },
  paradaDaBissecao: { valor: 1e-9, natureza: 'adimensional', unidade: 'fração do intervalo', decide: 'parada da bisseção do amortecimento do ajuste dos vértices' },
  direcaoIndependente: { valor: 1e-6, natureza: 'adimensional', unidade: 'comprimento de um vetor unitário', decide: 'resto abaixo do qual um plano não acrescenta direção nova ao ajuste do vértice' },
  empateDeArea: { valor: 1e-9, natureza: 'relativa', unidade: 'fração da maior área', decide: 'áreas que empatam na escolha do pedaço que fica com o id da face cortada' },
  escalaDoPoligono: { valor: 1e-6, natureza: 'relativa', unidade: 'fração da meia caixa', decide: 'tolerância do ponto dentro de polígono coplanar na atribuição de triângulos; tinha piso de 1 unidade (max(meia caixa, 1)), tirado na fatia 3 do plano da booleana por volume depois de medir 147 peças iguais bit a bit' },
  sobreposicaoDeCaixas: { valor: 1e-12, natureza: 'relativa', unidade: 'fração da meia caixa', decide: 'sobreposição mínima das caixas de dois operandos para valerem como se cruzando' },

  /* ---- o peso de osso da costura ---- */
  pesoDesprezivel: { valor: 1e-9, natureza: 'relativa', unidade: 'fração do peso total do vértice', decide: 'o osso com fração abaixo disto sai da mistura de pesos do vértice novo' },

  /* ---- lascas e áreas ---- */
  escalaMinimaDaPeca: { valor: 1e-9, natureza: 'absoluta', unidade: 'unidade do modelo', decide: 'piso da escala do sólido (o dobro da meia caixa), só para uma caixa degenerada' },
  pisoDaLasca: { valor: 2e-9, natureza: 'relativa', unidade: 'fração do quadrado da escala do sólido', decide: 'área abaixo da qual um triângulo é lasca, o dobro do piso da guarda de malha' },
  pisoDaGuardaDeMalha: { valor: 1e-9, natureza: 'relativa', unidade: 'fração do quadrado da escala do sólido', decide: 'área do triângulo do leque abaixo da qual o portão de lasca grita nas classes do arredondamento' },
  fracaoDaFaceSemArea: { valor: 0.2, natureza: 'adimensional', unidade: 'fração do piso da lasca', decide: 'face feita só de triângulos abaixo disto é degenerada' },
  faceSemAreaAbsoluta: { valor: 1e-12, natureza: 'absoluta', unidade: 'quadrado da unidade do modelo', decide: 'piso de área da face sem área, quando o piso relativo é menor' },
  fracaoDaFaceFundida: { valor: 1e-3, natureza: 'adimensional', unidade: 'fração do piso da lasca', decide: 'área do pedaço abaixo da qual ele não conta na fusão dos pedaços de uma face' },
  planoDaFusao: { valor: 1e-9, natureza: 'relativa', unidade: 'fração da escala do sólido', decide: 'quanto o polígono fundido pode sair do próprio plano' },
  senoDaFusao: { valor: 1e-9, natureza: 'adimensional', unidade: 'seno do ângulo', decide: 'curva para dentro que ainda se aceita num canto do polígono fundido' },

  /* ---- a costura e o arredondamento (geometria de planos e arestas) ---- */
  cossenoDoPlanoDoOperando: { valor: 1e-9, natureza: 'adimensional', unidade: '1 menos o cosseno', decide: 'duas normais de operandos são o mesmo plano ao escolher o plano candidato de um triângulo' },
  cossenoDaQuina: { valor: 1e-9, natureza: 'adimensional', unidade: 'cosseno somado a raiz de 1/2', decide: 'folga do cosseno máximo de 45 graus que define a quina entre duas faces' },
  cossenoDoPlanoDaCostura: { valor: 1e-9, natureza: 'adimensional', unidade: '1 menos o cosseno', decide: 'duas arestas de costura têm a mesma normal ao procurar o plano que têm em comum' },
  distanciaDoPlanoDaCostura: { valor: 1e-9, natureza: 'relativa', unidade: 'fração de max(1, |p|), p a posição do plano', decide: 'duas arestas de costura têm o mesmo plano, na distância dele à origem' },
  cossenoDoMesmoPlano: { valor: 1e-9, natureza: 'adimensional', unidade: '1 menos o cosseno', decide: 'duas normais são o mesmo plano ao agrupar faces' },
  distanciaDoMesmoPlano: { valor: 1e-9, natureza: 'relativa', unidade: 'fração de max(1, |p|), p a posição do plano', decide: 'dois planos de mesma normal são o mesmo, na distância à origem' },
  cossenoDaCurvaSuave: { valor: 1e-9, natureza: 'adimensional', unidade: '1 menos o cosseno', decide: 'o encontro de duas faces é plano demais para pedir concordância' },
  cossenoDoPlanoLimitante: { valor: 1e-9, natureza: 'adimensional', unidade: '1 menos o cosseno', decide: 'um plano da concordância já é um dos planos limitantes' },
  cossenoDaFace: { valor: 1e-9, natureza: 'adimensional', unidade: '1 menos o cosseno', decide: 'uma face da tampa está no plano da face de referência' },
  parametroDoTrecho: { valor: 1e-9, natureza: 'adimensional', unidade: 'parâmetro de 0 a 1', decide: 'folga do parâmetro de um ponto sobre o trecho de uma quebra' },
  distanciaAoTrecho2: { valor: 1e-14, natureza: 'absoluta', unidade: 'quadrado da unidade do modelo (distância ao quadrado)', decide: 'distância mínima de um ponto ao trecho da quebra para valer como sobre ele; absoluta, mantida como estava' },
  parametroDaVarredura: { valor: 1e-9, natureza: 'adimensional', unidade: 'parâmetro de 0 a 1', decide: 'folga do parâmetro da interseção da varredura com um segmento' },
  parametroDoFimDaCurva: { valor: 1e-9, natureza: 'adimensional', unidade: 'parâmetro de 0 a 1', decide: 'o ponto está no fim ou no começo de um segmento da curva da concordância' },
  multiploDaFolga: { valor: 1e3, natureza: 'adimensional', unidade: 'múltiplo de folgaDoPlano vezes a escala', decide: 'quantas folgas separam dois pontos ou planos distintos na concordância' },
  cruzamentoNulo: { valor: 1e-18, natureza: 'adimensional', unidade: 'fração do quadrado do comprimento do segmento', decide: 'produto vetorial de segmento e direção abaixo disto: paralelos, sem interseção' },
  bissetrizNula: { valor: 1e-9, natureza: 'absoluta', unidade: 'unidade do modelo', decide: 'comprimento abaixo do qual a bissetriz de uma costura é nula' },
  bissetrizDaConcordanciaNula: { valor: 1e-9, natureza: 'absoluta', unidade: 'unidade do modelo', decide: 'comprimento abaixo do qual a bissetriz da concordância é nula' },
  bissetrizCurta: { valor: 1e-9, natureza: 'adimensional', unidade: 'fração do produto dos comprimentos', decide: 'o resto da bissetriz é curto demais para dar direção' },
  denominadorNulo: { valor: 1e-9, natureza: 'adimensional', unidade: 'determinante de vetores unitários', decide: 'denominador abaixo do qual dois eixos são paralelos na interseção de planos' },
  senoDoArcoMinimo: { valor: 1e-6, natureza: 'adimensional', unidade: 'seno do ângulo', decide: 'arco de concordância abaixo do qual a estação é pulada' },
  escalaMinimaDaSuperficie: { valor: 1e-12, natureza: 'absoluta', unidade: 'unidade do modelo', decide: 'piso da diagonal da caixa da superfície da concordância, só para a caixa degenerada' },
  raioMinimoDaBusca: { valor: 1e-3, natureza: 'relativa', unidade: 'fração do raio', decide: 'o menor raio que a busca por bisseção do arredondamento tenta' },
  volumeMinimoDoOperando: { valor: 1e-30, natureza: 'absoluta', unidade: 'unidade do modelo ao cubo', decide: 'piso do volume do operando na razão do operando sumido, só contra divisão por zero' },
  empateDaNota: { valor: 1e-12, natureza: 'adimensional', unidade: 'soma de produtos escalares de vetores unitários', decide: 'a nota de um emparelhamento só ganha se for menor que a anterior por mais que isto' },
  senoDaRotacao: { valor: 1e-12, natureza: 'adimensional', unidade: 'seno do ângulo', decide: 'rotação abaixo da qual o vetor não gira' },
  frenteDaAresta: { valor: 1e-9, natureza: 'adimensional', unidade: 'seno do ângulo diedro', decide: 'a aresta é plana, ou do outro tipo, abaixo disto' },
  anguloMinimoDaAresta: { valor: 1e-6, natureza: 'adimensional', unidade: 'radiano', decide: 'ângulo diedro abaixo disto, ou acima de pi menos isto, não vira costura' },
  cruzamentoDeEixos: { valor: 1e-6, natureza: 'adimensional', unidade: 'comprimento do produto vetorial de vetores unitários', decide: 'eixos paralelos nas arestas encontradas' },
  encosto: { valor: 1e-6, natureza: 'relativa', unidade: 'fração da soma dos recuos', decide: 'folga do encosto de duas costuras' },
  paraleloDaBissetriz: { valor: 1e-6, natureza: 'adimensional', unidade: 'razão entre componentes', decide: 'a bissetriz paralela ao eixo da costura' },
  paradaDoNewton: { valor: 1e-12, natureza: 'relativa', unidade: 'fração da diagonal da superfície', decide: 'parada do Newton da concordância, que acompanha a precisão da coordenada' },
  determinanteDoNewton: { valor: 1e-12, natureza: 'adimensional', unidade: 'determinante', decide: 'sistema singular no Newton da concordância' },
  folgaDoPlano: { valor: 1e-9, natureza: 'relativa', unidade: 'fração da diagonal da superfície', decide: 'tolerância dos planos limitantes da concordância' },
  mergulhoDoArco: { valor: 1e-3, natureza: 'relativa', unidade: 'fração do raio', decide: 'quanto o arco mergulha na parede, medido de 8 a 30 mm no ombro' },
  planoDaFace: { valor: 1e-7, natureza: 'relativa', unidade: 'fração de max(1, |q|)', decide: 'ponto de tampa que ainda vale como dentro do plano da face' },
  folgaDaTampa: { valor: 1e-9, natureza: 'relativa', unidade: 'fração de max(1, |v|)', decide: 'folga do ponto da tampa em relação à face' },
  limparDoRaio: { valor: 0.005, natureza: 'relativa', unidade: 'fração do raio', decide: 'tolerância de limpeza de lascas do arredondar, quando `limpar` é true' },
  limparDaDiagonal: { valor: 6e-6, natureza: 'relativa', unidade: 'fração da diagonal do sólido aparado', decide: 'tolerância de limpeza de lascas do aparar, quando `limpar` é true' },
  pesoDesprezivel: { valor: 1e-9, natureza: 'adimensional', unidade: 'fração da soma dos pesos de osso do vértice', decide: 'influência de osso que o vértice novo do corte não leva' },
});

/* O objeto de números, para quem só quer o valor; congelado como a tabela. */
export const T = Object.freeze(Object.fromEntries(Object.entries(TOLERANCIAS).map(([k, v]) => [k, v.valor])));

/** O que se deriva da escala da peça. `meiaCaixa` é a maior meia extensão da caixa dos operandos. As contas repetem as de
 *  `booleanas.js` na mesma ordem, de modo que o resultado é bit a bit o mesmo. */
export function derivarDaCaixa(meiaCaixa) {
  const base = Math.max(meiaCaixa, T.pisoDaMeiaCaixa);
  return {
    razaoMaxima: meiaCaixa * T.fracaoDaGrade,
    cuboSemVolume: (2 * meiaCaixa) ** 3 * T.semVolume,
    tetoDaCorrecao: base * T.fracaoDoTetoDeCorrecao,
    tolSolda: base * T.fracaoDaSolda,
    pisoDePrecisao: base * T.fracaoDaArestaCurta,
    escalaDoPoligono: meiaCaixa * T.escalaDoPoligono,
    escalaDaPeca: Math.max(T.escalaMinimaDaPeca, 2 * meiaCaixa),
  };
}
