# Menos polígonos na origem: a receita do furgão, a tolerância nas ferramentas e a subdivisão que junta o plano

**Estado:** concluído

**Núcleo:** sim

**Território:** `procedural/pecas/furgao-realista/`, `procedural/nucleo/operacoes/geradores-avancados.js`, `procedural/nucleo/operacoes/primitivas-superficie.js`, `procedural/nucleo/perfil2d.js`, `procedural/nucleo/curva2d.js`, `procedural/nucleo/tolerancia-de-lados.test.mjs`, `tools/modelar/descrever-peca.mjs`, `docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/`. A etapa 3, com a junção depois do último passo, acrescenta `procedural/nucleo/subdivisao.js`, `procedural/nucleo/operacoes/subdivisao.js`, `procedural/nucleo/uso-operacoes.js`, `procedural/nucleo/triangulacao-face.js`, `procedural/nucleo/triangulacao-giro.test.mjs`, `procedural/nucleo/subdivisao-juncao.test.mjs` e os testes ao lado deles; friso, abertura e booleana ficam fora. O fechamento acrescenta `tools/modelar/luz-rasante.mjs`, `tools/modelar/luz-rasante.test.mjs` e `tools/fixtures/luz-rasante/`, com a citação em `docs/modelar/guias/modelar-carroceria.md`.

Ativado pela pessoa em 2026-11-30 ("Entendido, aprovado, pode criar o plano novo e encerrar o atual") como gaiola rala na origem, e reescrito em 2026-11-30 ("pode seguir com suas recomendações") depois da fatia 1 e da análise das ferramentas de modelagem.

**Responsável:** a IA da sessão mede, implementa e prepara as imagens; a pessoa aprova a forma por imagem.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-11-30.

## Problema observado

Medido em 2026-11-30 (banco de provas deste plano): o `furgao-realista` tem 518.520 triângulos. A `subdivisao` responde por 73% deles e por 219 mil dos 250 mil de excesso contra o piso do redutor a 0,5 mm e 10 graus (a chapa da carroceria 199.033 contra 74.354; as outras 33 chapas 180.168 contra 85.842); as demais operações juntas têm menos de 31 mil de excesso. A `subdivisao` multiplica cada face por quatro por nível, plana ou curva, sem flecha. Parte vem da receita: o para-brisa e os vidros traseiros planos saem com subdivisão (o para-brisa iria de 9.408 a 910 triângulos), os seis refletores por subdivisão somam 41.392 (piso 18.172) e os para-choques 45.736 (piso 29.012). `lathe`, `loft` e `esfera` decidem os lados por número fixo do autor, sem `{desvio}`, e os perfis usam 4 segmentos por quarto de arco qualquer que seja o raio. Juntar os filhos coplanares da subdivisão e ralear a gaiola esbarram no mesmo bloqueio: a abertura e a booleana recusam o vértice de duas faces (`cascaAberta`) e o friso relê a chapa por posição ([chapa plana](../decisoes/PLANOS-ENCERRADOS.md) e a fatia 1 deste plano).

## Resultado

O furgão chega perto de 400 mil triângulos na malha do núcleo, com a forma aprovada pela pessoa, pela receita, pela tolerância declarada nas ferramentas e pela subdivisão que junta os filhos coplanares.

## Filtro Agent-First

REFATORAR `lathe`, `loft`, `esfera` e os perfis com a opção `{desvio}` (flecha), como `cilindro`, `cone` e `furo` já aceitam, com o padrão igual byte a byte. REFATORAR a `subdivisao` com a junção exata como opção, na etapa 3. USAR DIRETO o redutor e a conferência independente como régua. ADIAR o redutor como passo final do núcleo e o friso sem estação colinear.

## Incluído

- etapa 1, a receita do furgão: vidros planos sem subdivisão, refletores e as chapas densas com nível e lados pelo piso medido, e os para-choques pela varredura com seção variável se ela couber aqui, cada parte com imagem antes e depois;
- etapa 2, a tolerância nas ferramentas: `{desvio}` em `lathe`, `loft`, `esfera` e nos arcos e curvas dos perfis, com teste nos dois sentidos e o padrão igual;
- etapa 3, a junção exata dos filhos coplanares que nenhum passo tocou, depois do último passo, como opção declarada, precedida da correção da triangulação que hoje parte faces com triângulo invertido e do gate que cobra isso;
- o aviso de orçamento por tolerância no `descrever`;
- o banco de provas com a tabela de tentativas, e o comparador de luz rasante registrado como ferramenta no fechamento.

## Excluído

- a raleação da gaiola, medida na fatia 1 (15 a 19% da chapa, com o mesmo bloqueio);
- o redutor como passo final da malha do núcleo;
- o friso sem estação colinear e a pele de dentro mais rala, que vão ao backlog com a medida;
- ligar qualquer opção por padrão no acervo.

## Invariantes

Sem as opções, a saída de toda peça é igual byte a byte e o retrato do acervo não muda. Com elas, o desvio de cada parte fica abaixo da tolerância declarada, medido por código que não é o da ferramenta, a casca continua fechada e o núcleo não ganha nome de objeto.

## Gate de saída

1. A medida da fatia 1 no banco de provas.
2. Cada etapa com a contagem antes e depois, por parte e no furgão, e o desvio pela conferência independente.
3. A tolerância nas ferramentas com teste nos dois sentidos e a mesma saída em duas execuções.
4. O furgão perto de 400 mil triângulos na malha do núcleo, com as operações seguintes passando.
5. As imagens de superfície antes e depois de cada parte mudada, com a forma aprovada pela pessoa.
6. Revisão adversarial sem bloqueio por etapa; `npm run gates` e o CI verdes.

## Fatias

1. Só mede (feita).
2. Etapa 1, a receita do furgão (feita).
3. Os para-choques pela varredura com seção variável (feita).
4. A triangulação de face sem triângulo invertido, com o gate e o teste nos dois sentidos (feita).
5. A junção dos filhos coplanares depois do último passo: a função pura com fixture e a opção declarada.
6. O furgão com a junção, pela conferência independente e por imagem.
7. O fechamento; a etapa 2 entra só no que a medida mostrar que vale.

## Coordenação

Em 2026-12-04, pela decisão da pessoa sobre a nova ordem do custo fixo no plano da reconstrução rápida, aquele plano mudou `tools/modelar/descrever-peca.mjs`, que é deste território: o `descrever` com o cache passa à memória das medidas o armazém por parte e por par (`armazemDasMedidas`), guarda-o ao fim e passa a memória a `formasDaPeca`. A saída do `descrever` não muda; o registro está também na Coordenação daquele plano.

Em 2026-12-06, ao juntar a main no ramo do carro quadrado, o plano da topologia de vão trouxe uma mudança em `tools/modelar/descrever-peca.mjs`, registrada na Coordenação dele: o `descrever` pede o onde dos contatos (`comOnde`), escreve a penetração em mm com o ponto mais fundo, e põe no stderr as linhas dos avisos da chapa inteira, das composições, das réguas de malha e do núcleo, que a guarda só lê por ali, sem mudar a malha.

## Riscos e parada

A etapa 3 muda a conferência de casca da booleana, que vale para todo o acervo, e a variante com triângulos de transição deixou as janelas 9 vezes mais lentas na medida da chapa plana. Para e volta à pessoa se a etapa 3 exigir afrouxar a conferência de casca para malha que não seja a juntada, ou se a soma das etapas 1 e 2 já fechar a faixa e a etapa 3 deixar de valer o risco.

## Decisão da pessoa

Decidido pela pessoa em 2026-11-30 ("Entendido, aprovado"): o alvo é 150 a 250 mil triângulos, com a tolerância perto de 0,5 mm escolhida pelas imagens da fatia 1; a raleação pode mudar a forma dentro da tolerância, com aprovação por imagem; os para-choques ficam no item do backlog da varredura com seção variável; o redutor não vira passo final da malha do núcleo por agora.


Decidido pela pessoa em 2026-11-30 ("pode seguir com suas recomendações"), depois da fatia 1 e da análise das ferramentas: o plano passa a ter três etapas, na ordem receita do furgão, tolerância nas ferramentas e subdivisão que junta o plano; a etapa 3 entra depois das duas primeiras, combinada com o plano da booleana; a tolerância é 0,2 mm nas partes curvas e brilhantes e 0,5 mm nas demais, pela recomendação tirada das folhas da fatia 1.

Decidido pela pessoa em 2026-12-02 ("pode fazer a varredura nos para-choques" e "pra mim parece normal, pode seguir"): a forma da etapa 1 está aprovada, inclusive os copos de posição com 24 lados, e os para-choques entram neste plano pela varredura com seção variável, como fatia depois da etapa 1.

Decidido pela pessoa em 2026-12-03 ("pode seguir com suas recomendações"), depois do preparo da etapa 3 (banco de provas, `etapa3/`): a meta passa a ser perto de 400 mil triângulos, porque as partes fora das chapas somam 194 mil e o piso do redutor a 0,5 mm é 259 mil; a junção é feita depois do último passo, que é exata e não muda friso, abertura nem booleana; a etapa 3 vem antes da etapa 2.

Decidido pela pessoa em 2026-12-03 ("aprovado"): no fechamento, a reconstrução do furgão do zero, com o atual como referência de forma, entra no backlog com as medidas deste plano; quando esse trabalho for aberto, começa pelo alinhamento das partes, que define o que é malha profissional e bem distribuída para virar conferência automática e não só leitura por imagem.

Decidido pela pessoa em 2026-12-03 ("pode seguir com o caminho 2, forma aprovada"), depois das folhas da fatia 6: a forma do furgão com a junção está aprovada; a vista de curvatura da bancada passa a calcular sobre a malha de antes da junção, refeita pelo registro, para ficar igual à da malha sem a opção; a triangulação melhor das faces juntadas (Delaunay em vez do leque) vai ao backlog com a reconstrução do furgão.

Decidido pela pessoa em 2026-12-10 ("Pode ser sim"), depois da medida do teto da etapa 2 (34.866 triângulos a 0,2 mm e 63.120 a 0,5 mm nas 110 partes que a junção não muda): a etapa 2 vai ao backlog com a medida, porque a meta está alcançada e a reconstrução refaz essas partes; os dois achados de acabamento da rodada 26 ficam para a reconstrução, que vai ao backlog em cinco etapas, cada uma um plano próprio (decidido em 2026-12-04, "Sim. Pode ser assim").

## Andamento

Fatia 1 feita em 2026-11-30, só medida (banco de provas `docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/`), e a parada do plano dispara pelas duas condições. O redutor sozinho deixa o furgão em 366.130, 319.628 e 268.928 triângulos a 0,05 mm e 2°, 0,2 mm e 5° e 0,5 mm e 10°, 116 mil, 70 mil e 19 mil acima do teto de 250 mil; os para-choques valem 29.012 deles a 0,5 mm e sem eles o total cairia para 239.916, de modo que a faixa não fecha sem a varredura com seção variável deles; a conferência independente aprova só a tolerância de 0,05 mm (a grade e uma moldura de arco dão normal de 90° nas outras). O censo da gaiola (12.514 faces, 75 anéis, 218 colunas, 2.979 pontos citados, 68% das faces sem ponto citado e 67% com aresta abaixo de 30 mm) está no `censo.md`. O protótipo da raleação, que termina filas de pontos de valência 4 em pentágonos de canto reto e mantém o nome, a simetria e a malha regular, tira de 16,7 a 20,7% das faces da gaiola e de 15 a 19% da chapa, mas só 5,5 a 7,3% dos triângulos do furgão (480 a 490 mil), porque o limite é o número de pontos de ponta e não a tolerância; os passos seguintes passam sem recusa, mas a conferência do furgão inteiro acha 4,8 a 8,2 mm de desvio na carroceria e na grade, com 178 faces de canto alinhado que a abertura por contorno e a booleana não tratam. A terminação de anel não exige nada do núcleo; a raleação exige mudar a abertura e a booleana. A pessoa decide entre permitir o redutor como passo final, tolerância acima de 0,5 mm com a varredura dos para-choques, ou seguir a raleação com a mudança da booleana; as folhas de luz rasante com a original e as três tolerâncias estão em `folhas/`.

Fatia 2 (etapa 1, a receita do furgão) feita em 2026-11-30, com a tolerância decidida pela pessoa (0,2 mm nas partes curvas e brilhantes, 0,5 mm nas demais): o furgão vai de 518.520 a 492.320 triângulos (-26.200), cada parte mudada dentro da tolerância pela conferência independente, com ids distintos dos dois lados, e as medidas da rodada 24 passam. Os cristais das portas traseiras, que são planos, caem de 3.480 para 108 triângulos cada, a 0 mm, por um polígono só com a volta refinada; faróis (3.840 para 3.072), copos (2.448 para 1.008), pisca (5.440 para 4.160), luz de canto (7.344 para 6.480), saias das portas (1.088 para 464 e 568 para 256), molduras (até -18%) e forros (-15%) descem pelos parâmetros da receita, e o que ficou foi medido: o para-brisa é curvo e o nível 0 errou 4 mm, as lanternas desviam 1,3 mm ou mais com qualquer redução, a saia presa desvia 0,9 mm e os para-choques 6 a 8 mm (pedem a varredura com seção variável). A receita sozinha tira 5% do furgão; a faixa de 150 a 250 mil depende da carroceria (201.962), da etapa 3 e do redutor. A normal máxima medida por parte é 73,16° nos copos, 40,84° e 44,28° nas molduras dianteiras, 27,52° e 24,42° nas traseiras e 2,27° nos forros, em cascas finas de 2 mm, e a moldura dianteira esquerda fica a 4 µm da tolerância (0,4962 contra 0,5 mm). Folhas de luz rasante em `etapa1/folhas/` do banco de provas; a forma foi aprovada pela pessoa.

Fatia 3 (os para-choques) feita em 2026-12-02 pelas estações da própria receita, sem mudar o núcleo: a varredura (`gaiolaVarrida`) só aceita seção rígida e o para-choque muda a escala na quina, e a mudança dela cairia fora do território. A reta, de seção igual, ficou com 8 estações (pontas, 100 mm da quina, bordas do lugar da placa e uma vizinha de cada borda, a 50 mm na dianteira e 16 na traseira), a lateral com 3 e a descida do alargamento com 10 passos: o para-choque dianteiro vai de 26.256 a 20.688 triângulos (0,3747 mm) e o traseiro de 19.480 a 14.704 (0,4001 mm), pela conferência independente, ambos de casca fechada, e o furgão de 492.320 a 481.976. O desvio de 6,5 a 7,8 mm de antes vinha do canto do bolso da placa, não da reta. Os dois valem 35.392 contra 29.012 do redutor a 0,5 mm; o que falta está nas linhas da seção e na quina, que mudam o canto do bolso e a forma (tentativas no banco de provas, seção 7). A normal máxima é 89,8° e 90° na borda da casca de 2 mm e na parede do bolso, com p99 de 4,1° e 3,2°. Rodada 25 passou, folhas em `fatia3/folhas/`; a forma aguarda a pessoa.

Fatia 4 (a triangulação sem triângulo invertido) feita em 2026-12-03: `triangularSemDegenerado` só aceita o leque do canto 0 quando nenhum triângulo gira contra a face, e o gate é a régua `triangulo-invertido.mjs` no `guarda:acervo` (limite zero; a face de volta cruzada, que nenhuma triangulação serve, sai como aviso). Pelo acervo inteiro, 7 peças mudam a triangulação em 65 faces simples, todas invertidas antes (16.609 mm² fora da face, que viram 0), e as 31 faces cruzadas ficam iguais byte a byte, com a mesma área fora (233,2 mm²); o retrato do acervo fica igual nas 147 peças, e o furgão muda 34 faces (as 10 cruzadas dele não mudam). Medida em `etapa3/acervo-triangulacao.mjs`, seção 8 do banco de provas. O gate e a régua ficam fora do território do plano (`tools/modelar/`), declarados no commit.

Fatia 5 (a junção depois do último passo) feita em 2026-12-03: a opção `juntar: true` do passo `subdivisao` registra os filhos de cada face da gaiola, e o núcleo aplica `juntarFilhosCoplanares` (`procedural/nucleo/subdivisao.js`) uma vez, depois do último passo e do aviso de cópia no lugar. Junta o grupo cujos filhos existem com o mesmo `vs` e os mesmos atributos, sem tinta local, coplanares a 1e-6 mm, com um laço só e sem vértice de dentro usado por fora; tira o vértice de duas faces juntadas com os mesmos vizinhos; protege curva declarada, fusão e qualquer peso de osso no laço; e guarda em `chapas[].juncao.tirados` a posição de cada vértice tirado, que as réguas de vinco, ondulação e dobra, a vista de curvatura e a moldura do vão leem na falta do vértice. Sem a opção o retrato do acervo é igual byte a byte nas 147 peças. Numa chapa do tamanho da carroceria custa de 0,5 a 1,7 s. A revisão adversarial achou as réguas e a curvatura cegas, o aviso de casca dupla sumido, a tinta local trocada de lugar e o peso de osso só na borda; nenhum gate pegaria, porque nenhuma peça liga a opção, e o teste da junção passou a rodar as réguas e a calculadora da bancada com a opção ligada (falha sem o conserto). Fica para o fechamento levar ao backlog um teste de contrato que rode as réguas sobre toda opção que tira vértice, e o achado de que o `recusas:check` dá por exercitada a recusa cujo trecho de 14 caracteres aparece em teste sem relação com ela (a recusa da junção passou assim antes de ganhar texto próprio e exceção).

Fatia 6 (o furgão com a junção) feita em 2026-12-03: `juntar: true` em 28 dos 34 passos `subdivisao` (os outros 6 têm nível zero). O furgão vai de 481.976 a 400.330 triângulos, a carroceria de 201.962 a 129.624, com 17 partes mudadas, desvio máximo de 5,2e-7 mm pela conferência independente, casca fechada, as 23 medidas e o `descrever` sem recusa; a receita passa de 41,0 a 45,9 s. A vista de curvatura mudava a escala (10,09 para 10,82) e a cor em 1,6% dos vértices, por causa dos triângulos longos da face juntada, e nenhuma conferência de posição pegaria; pela decisão da pessoa ela calcula agora sobre a malha de antes da junção (`malhaAntesDaJuncao` em `procedural/nucleo/subdivisao.js`, com `chapas[].juncao.filhos`, 2,3% a mais no texto do neutro), e a escala e a cor saem iguais nos 241.060 vértices; no caminho, a embalagem do trabalhador da bancada passou a levar o registro da junção, que ela perdia. Rodada 26 com nota 8 do crítico (dois achados de acabamento de antes: os cantos do aro do farol e as bandas do refletor), forma aprovada pela pessoa. Números, tentativas e folhas em `fatia6/` do banco de provas.

## Fechamento

Concluído em 2026-12-10. O furgão saiu de 518.520 para 400.330 triângulos na malha do núcleo, perto da meta de 400 mil revista com a pessoa em 2026-12-03, com a forma aprovada por imagem em cada etapa e o desvio de cada parte dentro da tolerância pela conferência independente. Entregou a receita do furgão mais rala onde a forma permitia (etapa 1), os para-choques pelas estações da receita, a triangulação de face sem triângulo invertido com a régua no `guarda:acervo`, a junção exata dos filhos coplanares da subdivisão depois do último passo como opção declarada (`juntar: true`), com o registro dos vértices tirados que as réguas, a vista de curvatura e a moldura do vão leem, e o comparador de luz rasante como ferramenta (`npm run luz:rasante`). No caminho, o mapa da receita deixou de gastar linha com valor único e o passo de junção à main do CI passou a instalar as dependências antes de refazer o dossiê. A etapa 2 (a tolerância em `lathe`, `loft`, `esfera` e nos perfis) não foi feita, pela decisão da pessoa, e vai ao backlog com o teto medido, junto com a triangulação das faces juntadas, o teste de contrato das réguas, o ponto fraco do `recusas:check` e a reconstrução do furgão em cinco etapas. Erro de condução: o CI do ramo ficou vermelho de 2026-12-02 a 2026-12-09 sem que eu o acompanhasse; o contrato já manda seguir o CI até a main.
