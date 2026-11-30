# Gaiola rala na origem: a malha nasce com a densidade que a forma pede, por uma tolerância que a pessoa escolhe

**Estado:** ativo

**Núcleo:** sim

**Território:** `procedural/nucleo/ralear-gaiola.js`, `procedural/nucleo/ralear-gaiola.test.mjs`, `procedural/nucleo/fixtures/gaiola-para-ralear.js`, `procedural/nucleo/operacoes/subdivisao.js`, `procedural/pecas/furgao-realista/`, `tools/modelar/descrever-peca.mjs`, `docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/`.

Ativado pela pessoa em 2026-11-30 ("Entendido, aprovado, pode criar o plano novo e encerrar o atual"), sobre o estudo dos caminhos para menos polígonos e as recomendações dele.

**Responsável:** a IA da sessão mede, implementa e prepara as imagens; a pessoa escolhe a tolerância e aprova a forma por imagem.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-11-30.

## Problema observado

Medido em 2026-11-30 sobre a main `8316ddf`: o `furgao-realista` tem 261.195 faces e 518.520 triângulos, 39% na carroceria e 61% nas outras 126 partes; os 34 passos `subdivisao` respondem por 185 mil das faces. A gaiola da chapa tem 12.514 faces em 32,9 m² e 75 anéis, e 67% das faces têm a menor aresta abaixo de 30 mm, porque cada linha de porta, fresta, canto de vão e vinco vira um anel ou coluna que dá a volta inteira; 56 dos 74 espaços entre anéis têm menos de 40 mm, contra o passo nominal de 130 a 150 mm. O redutor da exportação chega a 370 mil triângulos a 0,05 mm e 2 graus, 320 mil a 0,2 mm e 269 mil a 0,5 mm (estes dois só contados), tirando vértice da malha pronta. A junção das faces coplanares tira cerca de 5% do furgão e pede três mudanças no núcleo ([plano cancelado](../decisoes/PLANOS-ENCERRADOS.md)). As gaiolas do núcleo não têm colunas que nascem e morrem.

## Resultado

Uma função geral do núcleo raleia a gaiola nomeada de qualquer construtor, terminando anéis e colunas onde a superfície limite não muda além de uma tolerância declarada, com o desvio medido e recusa acima dele, e o furgão chega à faixa de 150 a 250 mil triângulos com a forma aprovada pela pessoa.

## Filtro Agent-First

REFATORAR a geração da gaiola com uma função pura sobre a gaiola nomeada, declarada na receita com a tolerância e com recusa que diz passo, ponto e limite. USAR DIRETO o redutor e a conferência independente como régua de medida. ADIAR o redutor como passo final do núcleo e a varredura com seção variável dos para-choques.

## Incluído

- a medida da fatia 1: o orçamento por parte em três tolerâncias, com o redutor como régua e a conferência independente, as imagens de luz rasante nas três para a pessoa escolher, o censo da gaiola (anel e coluna estrutural ou de enchimento) e o protótipo da raleação fora do núcleo, com as operações seguintes rodando;
- a função de raleação no núcleo, com fixture geral (painel plano, quina, vão, vinco, costura) e testes nos dois sentidos;
- a opção na receita, desligada por padrão, que nunca tira ponto citado por vinco, friso ou porta;
- a chapa do furgão e as outras partes (tornos, varreduras, pneus, molduras, forros) pela tolerância escolhida, cada uma com imagem antes e depois;
- o aviso de orçamento por tolerância no `descrever`;
- o banco de provas com a tabela de tentativas.

## Excluído

- a junção das faces coplanares e qualquer mudança na conferência de casca da booleana;
- a retopologia automática por ajuste da gaiola inteira;
- o redutor como passo final da malha do núcleo;
- os para-choques, que dependem da varredura com seção variável do backlog;
- ligar a raleação por padrão no acervo.

## Invariantes

Sem a opção, a saída é igual byte a byte e o retrato do acervo não muda. Com a opção, os pontos que ficam mantêm o nome, a malha continua regular (sem vértice de duas faces), a casca continua fechada, e o desvio da superfície fica abaixo da tolerância declarada, medido por código que não é o da raleação. O núcleo não ganha nome de objeto.

## Gate de saída

1. A medida da fatia 1 no banco de provas e a tolerância escolhida pela pessoa.
2. A raleação com teste nos dois sentidos (a que passa do teto é recusada; o painel plano raleia sem desvio) e a mesma saída em duas execuções.
3. O furgão entre 150 e 250 mil triângulos na malha do núcleo, com o desvio por parte abaixo da tolerância e as operações seguintes (aberturas, booleanas, frisos, divisão por contorno) passando.
4. As imagens de superfície antes e depois de cada parte, com a forma aprovada pela pessoa.
5. Revisão adversarial sem bloqueio; `npm run gates` e o CI verdes.

## Fatias

1. Só mede: o orçamento em três tolerâncias com imagens, o censo da gaiola e o protótipo da raleação fora do núcleo. Volta à pessoa.
2. A raleação no núcleo, com a fixture e a recusa.
3. A chapa do furgão com a opção e os passos de enchimento novos, com conferência e imagens.
4. As outras partes pela tolerância escolhida.
5. O fechamento.

## Riscos e parada

A raleação só no que é exatamente plano dá cerca de 20% da chapa; o ganho grande depende da tolerância acima de zero, que muda a forma. O anel que termina cria vértice extraordinário, que perto de curva marca o reflexo, e as vistas de superfície têm de mostrar. A gaiola do furgão não é simétrica por causa da porta de correr. Para e volta à pessoa se a fatia 1 mostrar que a faixa de 150 a 250 mil não fecha sem os para-choques, ou se a raleação exigir mudar a booleana ou o friso.

## Decisão da pessoa

Decidido pela pessoa em 2026-11-30 ("Entendido, aprovado"): o alvo é 150 a 250 mil triângulos, com a tolerância perto de 0,5 mm escolhida pelas imagens da fatia 1; a raleação pode mudar a forma dentro da tolerância, com aprovação por imagem; os para-choques ficam no item do backlog da varredura com seção variável; o redutor não vira passo final da malha do núcleo por agora.

## Andamento

Fatia 1 feita em 2026-11-30, só medida (banco de provas `docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/`), e a parada do plano dispara pelas duas condições. O redutor sozinho deixa o furgão em 366.130, 319.628 e 268.928 triângulos a 0,05 mm e 2°, 0,2 mm e 5° e 0,5 mm e 10°, 116 mil, 70 mil e 19 mil acima do teto de 250 mil; os para-choques valem 29.012 deles a 0,5 mm e sem eles o total cairia para 239.916, de modo que a faixa não fecha sem a varredura com seção variável deles; a conferência independente aprova só a tolerância de 0,05 mm (a grade e uma moldura de arco dão normal de 90° nas outras). O censo da gaiola (12.514 faces, 75 anéis, 218 colunas, 2.979 pontos citados, 68% das faces sem ponto citado e 67% com aresta abaixo de 30 mm) está no `censo.md`. O protótipo da raleação, que termina filas de pontos de valência 4 em pentágonos de canto reto e mantém o nome, a simetria e a malha regular, tira de 16,7 a 20,7% das faces da gaiola e de 15 a 19% da chapa, mas só 5,5 a 7,3% dos triângulos do furgão (480 a 490 mil), porque o limite é o número de pontos de ponta e não a tolerância; os passos seguintes passam sem recusa, mas a conferência do furgão inteiro acha 4,8 a 8,2 mm de desvio na carroceria e na grade, com 178 faces de canto alinhado que a abertura por contorno e a booleana não tratam. A terminação de anel não exige nada do núcleo; a raleação exige mudar a abertura e a booleana. A pessoa decide entre permitir o redutor como passo final, tolerância acima de 0,5 mm com a varredura dos para-choques, ou seguir a raleação com a mudança da booleana; as folhas de luz rasante com a original e as três tolerâncias estão em `folhas/`.

## Fechamento
