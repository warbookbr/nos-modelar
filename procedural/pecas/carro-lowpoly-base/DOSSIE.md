# Dossiê: carro-lowpoly-base

Gerado por `npm run dossie -- carro-lowpoly-base` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-lowpoly-base --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

- alinhamento: registro anterior ao formato: # Carro low poly de base: alinhamento Leitura conjunta das imagens aprovada pela pessoa em 2026-12-18: "Sim, confirmo a leitura e aprovo" e, sobre o teto, "Pode ser os 3 sim" (por: brigsd, 2026-12-18); a aba chanfrada entre os vidros e o t… ([ALINHAMENTO.md](ALINHAMENTO.md))
- rascunho: sem aceite registrado

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: sedã compacto de três volumes, genérico e sem marca, inteiro, em low poly de faces planas e arestas vivas: capô, cabine com estufa mais estreita e porta-malas curto, com quatro rodas
- Escala: comprimento total, 4120 mm
- Referências: `referencias/lateral.prancha.svg`, `referencias/frontal.prancha.svg`, `referencias/superior.prancha.svg`, `referencias/lateral.jpg`, `referencias/tres-quartos.jpg`
- Partes do plano:
  - `carroceria`: corpo de baixo com capô, tampa plana no pé da estufa e arcos sem lábio, unido à estufa reta com para-brisa a 38 graus, teto plano e vidro traseiro até o pé; sulco de 8 mm de largura e 10 de fundo nas portas e na soleira…. Técnica declarada: família carro-lowpoly, operação carroLowpoly: duas camadas, cada uma interseção das vistas lateral, superior e frontal, unidas; o sulco sai da lataria pela camada de detalhes (detalhes.js), sem peça que o encha
  - `rodas`: quatro pneus poligonais de 12 lados, de 620 mm, iguais nos dois eixos, tocando o chão dentro dos arcos. Técnica declarada: família carro-lowpoly, operação carroLowpoly: prisma de ladosDoPneu lados nos centros do esqueleto
  - `vidros`: duas janelas laterais por lado, coluna B de 80 mm, moldura de 40 mm; para-brisa e vidro traseiro até o alto das portas, com lataria larga até o teto e moldura de 40 mm nos lados e no pé; azul claro, rentes à estufa. Técnica declarada: família carro-lowpoly, técnica rebaixado rente: a carroceria perde o recorte de 10 mm de cada vidro, e o vidro o enche com a face de fora no plano da estufa; janelas pelo vão das portas menos molduraDaJanela
  - `farois`: dois faróis retangulares amarelos na face da frente, entre o para-choque e o capô, que dobram o canto reto em 90 graus para a lateral, como as folhas frontal, lateral e superior. Técnica declarada: família carro-lowpoly, camada de detalhes (detalhes.js), escolha farois com cantos reto: a carroceria perde o recorte do farol na face da frente e na lateral, e a peça o enche, rente
  - `grade`: grade escura entre os faróis, na mesma faixa, na face da frente. Técnica declarada: família carro-lowpoly, camada de detalhes, escolha farois: recorte rente na face da frente
  - `lanternas`: duas lanternas vermelhas escuras nos cantos da face de trás, que dobram o canto reto em 90 graus para a lateral. Técnica declarada: família carro-lowpoly, camada de detalhes, escolha lanternas com cantos reto: recorte rente na face de trás e na lateral
  - `calotas`: calota de 10 lados e 175 mm de raio no centro da face de fora de cada pneu, cinza metálica. Técnica declarada: família carro-lowpoly, camada de detalhes, escolha aro: o pneu perde o recorte da calota e ela o enche, rente
  - `paraChoques`: dois para-choques cinza escuros, rentes à lataria, cada um do canto da frente ou da cauda até o retorno pelo flanco que a folha lateral desenha, entre as alturas do perfil na ponta. Técnica declarada: família carro-lowpoly, camada de detalhes (detalhes.js): a carroceria perde o recorte do para-choque e a peça, interseção das vistas do corpo de baixo cortadas pelo retorno, o enche com a face de fora na da lataria
- Critérios de reprovação:
  - A lateral perde a leitura dos três volumes: capô, cabine e porta-malas não se distinguem na silhueta.
  - O arco da roda aparece com lábio, ombro ou alargador no carro de base.
  - O teto sai em mais de uma face plana, a estufa dobra entre o pé e o teto, a lataria nos lados e no pé dos vidros de rampa não tem largura uniforme, ou o alto do para-brisa ou do vidro traseiro não fica no alto das portas.
  - As rodas não tocam a linha do chão, ou os dois eixos têm pneus de tamanhos diferentes.
  - Alguma vista traz superfície curva suave em vez de faces planas.
  - O sulco das portas e da soleira ou o retorno do para-choque saem a mais de 5 mm do traçado da folha lateral, ou o sulco não tem 8 mm de largura e 10 de fundo.

### Operações

Passos da receita: 62. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `carroceria` | parte ×1, material ×2, solido ×1 |
| `rodas` | parte ×4, solido ×1 |
| `vidros` | parte ×6, solido ×1 |
| `paraChoques` | parte ×2, solido ×1 |
| `farois` | parte ×2, solido ×1 |
| `grade` | parte ×1, solido ×1 |
| `lanternas` | parte ×2, solido ×1 |
| `calotas` | parte ×4, solido ×1 |

### Rodadas

| Rodada | Registrada | Medidas | Faces | Segundos da guarda | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-19 | passou | 592 | 0.07 (cache: recomeçou do passo 14 de 14) | 8 | 1 | sem decisão gravada |
| 2 | 2026-12-19 | passou | 632 | 0.07 (cache: recomeçou do passo 0 de 28) | 8 | 1 | sem decisão gravada |
| 3 | 2026-12-20 | passou | 750 | 0.07 (cache: recomeçou do passo 0 de 30) | 8 | 2 | sem decisão gravada |
| 4 | 2026-12-20 | passou | 720 | 0.07 (cache: recomeçou do passo 0 de 30) | 6 | 4 | sem decisão gravada |
| 5 | 2026-12-20 | passou | 718 | 0.11 (cache: recomeçou do passo 0 de 30) | 8 | 1 | sem decisão gravada |
| 6 | 2026-12-20 | passou | 1158 | 0.09 (cache: recomeçou do passo 0 de 36) | 8 | 2 | sem decisão gravada |
| 7 | 2026-12-21 | passou | 1666 | 0.1 (cache: recomeçou do passo 62 de 62) | 9 | 1 | sem decisão gravada |
| 8 | 2026-12-21 | passou | 1666 | 0.07 (cache: recomeçou do passo 0 de 62) | 9 | 0 | sem decisão gravada |

Faces é o total de faces da malha. Segundos da guarda é o tempo da guarda do acervo na rodada, a primeira execução da receita na medição, e não o custo da receita: depende do cache por passo, que o registro mostra quando o gravou (recomeçou do passo n de total: com n acima de zero o cache estava quente e o tempo é só dos passos que mudaram; zero, a receita executou inteira); a rodada sem a nota do cache não diz o estado dele, e as rodadas sem o número são anteriores à gravação e não foram reescritas.

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Vidros laterais, coluna B e linhas de porta da prancha ainda não são construídos; entram como camada de vidros e detalhes. | atrito: a bancada não conhecia a operação trazida pela família até o registro da receita passar a somá-la; o pacote do crítico tomou a imagem lateral pelo lado oposto e a imagem gerada por IA como alvo até a receita…
- rodada 2: nota: O ombro da cintura em chanfro duplo e a borda saliente de 10 mm do para-brisa e do vidro traseiro na vista lateral ficam para a decisão seguinte; lin… | atrito: a diferença de 15 mm do pé da estufa entre as folhas frontal e superior passou pela tolerância de 12 mm por c…; a parada da superfície do lado dos vidros dependia da coluna recuada e deixou 253 mil mm³ em comum até ser co…
- rodada 3: nota: O ombro da cintura em chanfro duplo e o teto de oito lados na folha de cima estão com a pessoa; linhas de porta, faróis e grade entram como camada de… | atrito: a régua das lascas mede triângulos e a nota de uma face comprida dependia da triangulação da união, até a tro…; a sobreposição do pacote alinhava as vistas frontal e lateral pelo centro porque a caixa do desenho deixava a…
- rodada 4: nota: Moldura de baixo dos vidros de rampa, a quebra da tampa e a cunha da estufa sobre o porta-malas vêm a seguir; frestas de porta entram na camada de de… | atrito: o critério do teto e a descrição dos vidros passavam de 240 caracteres e a normalização do PLANO recusou, uma…
- rodada 5: nota: Retorno do para-choque no flanco, linhas de porta e soleira, faróis e grade entram na camada de detalhes. | atrito: as variantes do vidro traseiro na isométrica e na direita não mostravam a diferença, que só aparece de trás e…
- rodada 6: nota: Aro das rodas e o trecho vertical no canto de baixo das janelas laterais ficam para a rodada seguinte, junto de faróis, grade e lanternas. | atrito: o vinco some na vista direita porque o fundo do sulco tem a cor e a normal da lataria
- rodada 7: nota: Os dois defeitos da rodada 7 eram da promessa desatualizada; a geometria segue a escolha do canto reto da pessoa. | atrito: a promessa das partes no PLANO não acompanhou a escolha dos cantos, e nenhum gate compara o texto com a escol…
- rodada 8: nota: Sem mudança de forma: a rodada registra a escolha ombroNaFrente afinando na TABELA, decidida pela pessoa.

Defeitos da rodada 8, a última com veredito:

- nenhum

Observação do crítico: Silhueta casa com a prancha nas tres vistas dentro de ~30-50 mm; sulcos e retornos abaixo de 10 mm nao se conferem nestas imagens e ficam sem julgamento.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- carroceria pela interseção de três vistas, em camadas (corpo de baixo, caixas de roda, estufa em miolo e placa): a interseção única deixava o para-brisa e o vidro traseiro a 71 a 75 mm da prancha, e em camadas ficam até 3,05 mm (TENTATIVAS do plano 2 do motor).
- cantos do teto de quatro águas cortados pelo plano dos três pontos nomeados: sem o corte o chanfro do teto ficava a 25 mm, com ele a 0,92 mm (TENTATIVAS do plano 2 do motor).
- caixa de roda limitada à largura do pneu: o arco recortado na largura inteira deixava ver o fundo pela lateral (rodada de implementação de 2026-12-19, medida no ponto entre o pneu e o arco nos cinco perfis).
- crítico contra as pranchas aprovadas, e a imagem lateral só como caráter: a imagem é gerada por IA e a pessoa mudou a forma na prancha (rodada 1).
- camada de detalhes pela técnica do vidro rente, reversível pelas escolhas `fresta` e `paraChoque` da família, cujo padrão é o carro de antes: a carroceria perde o recorte que a folha lateral desenha e uma peça o enche com a face de fora na da lataria, e a sombra fica a mesma. O para-choque como peça mostra o retorno de 203 mm na frente e 250 atrás pelo flanco, a 2,29 e 3,76 mm da folha; as portas e a soleira são um sulco de 8 mm por 10 de fundo, centrado na linha da folha (1,66 mm), em 4 lados no recorte do arco traseiro, que a folha desenha em 10, para caber em 1.500 triângulos (1.422 no carro de base). Os pontos do crítico da rodada 5 e as medidas estão nas TENTATIVAS do plano 2 do motor.
- fresta por linha de material, e não por sulco aberto: o sulco aberto não se lê de lado, com o fundo na cor da lataria voltado para o mesmo lado (grupo `frestas` das variantes, 2026-12-20); a linha é o mesmo sulco cheio rente, no escuro do bolsão.
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- faróis, grade e lanternas do ALINHAMENTO não construídos: as folhas aprovadas não os desenham (a frontal diz "sem farol nem grade"), e a camada de detalhes só faz o que a folha traça; entram quando uma folha os desenhar.
<!-- dossie:a-mao:peca.divida:fim -->
