# Dossiê: carro-lowpoly-base

Gerado por `npm run dossie -- carro-lowpoly-base` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-lowpoly-base --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

- alinhamento: registro anterior ao formato: # Carro low poly de base: alinhamento Leitura conjunta das imagens aprovada pela pessoa em 2026-12-18: "Sim, confirmo a leitura e aprovo" e, sobre o teto, "Pode ser os 3 sim" (por: brigsd, 2026-12-18); a aba chanfrada entre os vidros e o t… ([ALINHAMENTO.md](ALINHAMENTO.md))
- rascunho: sem aceite registrado

## Planos que cobrem a pasta

- [Carro low poly de base, plano 2: o motor de carro low poly](../../../docs/modelar/planos/2026-12-18-motor-de-carro-lowpoly.md) (ativo)
  - banco de provas: [carro-lowpoly-motor-2026-12-18](../../../docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18); tabela de tentativas: [TENTATIVAS.md](../../../docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/TENTATIVAS.md); sem ATRITOS.md
    - A escolha entre formas prontas cabe no contrato de família sem mudar as famílias existentes | ensaio: tipo `escolha` e `quando` em `src/autoria/familia.js`, com `npx vitest run src/autoria/familia.test.js src/autoria/cham… | resultado: 51, 16 e 20 testes passam; o hash das leituras das 25 famílias é o mesmo antes e depois; sem a dispensa do `quando`, 3 testes falham | destino: ficou
    - A igualdade com o nome da opção dentro da expressão serve às restrições | ensaio: `ombroDoArco == 'caixa'` na conta da restrição | resultado: descartada antes de escrever: a restrição condicional vira indicador 0/1 dentro da conta, a forma ilegível que a revisão apontou | destino: descartada, trocada por `quando`
    - A folga entre camadas e a largura de faixa, declaradas na prancha, pegam os defeitos que só a pessoa viu no plano 1 | ensaio: `folgas` e `faixas` em `tools/modelar/prancha/prancha-distancias.mjs`, plantando numa cópia o ombro de raio 480, a mold… | resultado: as três plantas recusadas: folga de 0 mm contra 20, faixa de 39,99 a 59,14 contra 40 ± 2, faixa de 37,93 a 47,14 contra 47,2 ± 2; a moldura… | destino: ficou
    - A leitura da família confere toda restrição pelo padrão e pelo ponto médio | ensaio: revisão adversarial com a restrição condicionada `largura >= 100000` só na opção `caixa` | resultado: a leitura aceitava e toda chamada com `caixa` era recusada; a aprovação e a varredura davam `ombro=undefined` | destino: descartada: a leitura passou a conferir cada combinação de…
    - Os contornos tirados dos 27 parâmetros e das formas colhidas da prancha ficam no gate da ficha | ensaio: `procedural/familias/carro-lowpoly/contornos.js` contra as três folhas por `tools/modelar/prancha/prancha-contra-contor… | resultado: passa: pior trecho de 4,71 mm (arco dianteiro), pior ponto de 1,13 mm, silhueta de 0,9974, 0,9995 e 0,9999 na lateral, frontal e planta; co… | destino: ficou
    - O arco em `ladosDoArco` cabe nos 5 mm contra o arco da folha | ensaio: o mesmo conferidor com `ladosDoArco` em 12 e em 6 | resultado: em 12, 4,44 e 4,71 mm, perto do limite só pela flecha das retas; em 6, 15,42 e 16,49 mm: a faixa de 6 a 16 da ficha não cabe no gate de 5 m… | destino: ficou, decidido por quem conduz em 2026-12-19: o gate de 5…
    - Toda medida da prancha sai de um parâmetro ou de uma forma de escolha | ensaio: colheita das formas para `contornos.js` | resultado: não saem: a altura do pé do para-brisa (930) e do pé do vidro traseiro (990), guardadas nas formas da frente e da traseira como fração da c… | destino: ficou, decidido por quem conduz em 2026-12-19, sem mudança…
    - A prova 2D enxerga cada um dos 27 parâmetros | ensaio: cada parâmetro 15% acima do carro de base (as contagens, 4 acima), um por vez, contra as três folhas | resultado: 19 reprovam algum trecho ou ponto pelo nome; não reprovam `recuoDaRoda` (3 mm, abaixo do limite), `ladosDoArco` (16 lados chegam mais perto… | destino: a fazer, decidido por quem conduz em 2026-12-19: a folha la…
    - A interseção pura das três vistas da família dá o corpo do carro de base com as faces nas linhas da prancha | ensaio: `solidoPelasVistas` (`procedural/nucleo/lacos-pelas-vistas.js`) com os contornos do carro de base, por `node procedural… | resultado: o corpo sai fechado, com 256 triângulos, 63 faces, 4.835 L e todo trecho com face; a sombra fica a 0 mm da entrada em todos os trechos das… | destino: ficou o ajudante; decidido por quem conduz em 2026-12-19: a…
    - O carro de base em duas camadas, cada uma uma interseção própria de `solidoPelasVistas`, fecha a estufa nos 5 mm da pra… | ensaio: `procedural/familias/carro-lowpoly/camadas.js` e `solido.js` (união pela Manifold, com o nome da camada e do trecho em… | resultado: a união fecha, com 284 triângulos na carroceria (240 do corpo e 44 da estufa antes da união) e 176 nas quatro rodas, 460 no carro de base e… | destino: ficou o carro em camadas, com a sombra no gate; a estufa no…
    - A família entra em FAMILIAS com a aprovação mecânica, como as outras | ensaio: os três pontos de `pontosDaFamilia` (todos os parâmetros no mesmo extremo) e a varredura por opção, chamados por `param… | resultado: o ponto mínimo é recusado por `pneu-dentro-da-lataria` (recuoDaRoda −40 sem ombro) e o máximo por `arco-traseiro-longe-da-traseira` (balanç… | destino: a decidir por quem conduz: o contrato fica em `contrato.js`…
    - A estufa partida em duas interseções de `solidoPelasVistas`, unidas ao corpo, fecha as linhas de dentro nos 5 mm: o mio… | ensaio: `procedural/familias/carro-lowpoly/camadas.js`, `solido.js` e `contornos.js`, por `node procedural/pecas/carro-lowpoly-… | resultado: a união fecha, com 316 triângulos na carroceria (240 do corpo, 28 do miolo e 44 da placa antes da união), 492 com as rodas e 716 no canto d… | destino: ficou o miolo e a placa, com os vidros, o teto e a face cen…
    - O corte da placa da estufa pelo plano dos três pontos nomeados de cada canto do teto (o canto do vidro na borda do teto… | ensaio: `cortes` de `solidoPelasVistas` (`procedural/nucleo/lacos-pelas-vistas.js`), pela `trimByPlane` da Manifold, com a face… | resultado: cada chanfro do teto passa de 25,03 a 0,92 mm, e o corte só troca, em cada canto, o vértice (615, 1.390) da placa pelo (590, 1.390), sem ti… | destino: ficou o corte por plano no núcleo e na família, com as sete…
    - A família entra em FAMILIAS aprovada por perfis no lugar dos cantos, sem mudar a aprovação das outras 25 | ensaio: `"aprovacao": "por-perfis"` no contrato (`src/autoria/familia.js`) e em `tools/modelar/aprovacao-da-familia.mjs`, com c… | resultado: aprovada em 13 s: ponto médio e cinco perfis construídos, 56 sondas da varredura (9 recusas declaradas) e 270 de escala dos perfis (47 recu… | destino: ficou; as quatro restrições inalcançáveis ficam para quem c…
    - Os sete achados da revisão adversarial se corrigem na ferramenta geral e numa restrição declarada da família, sem mudar… | ensaio: as três restrições em `familia.json`, conferidas contra o sólido em 1.600 pedidos sorteados (perfil e doze parâmetros,… | resultado: 66 pedidos com o corte ruim, todos recusados, e 945 bons, todos aceitos (589 caíram antes em outra restrição); os casos da revisão: perfil… | destino: ficou; a recusa do valor que serve passou a avaliar todas a…
    - A receita do carro de base roda na bancada, nas variantes e na guarda do acervo pelo registro da receita, e a caixa de… | ensaio: `REGISTRO_DA_RECEITA` (`src/autoria/executar-receita.js`) com as extensões das famílias (`extensoesTrazidasPelasFamilia… | resultado: toda família com extensão executa pelo registro da receita, e o antigo dá "operação desconhecida 'carroLowpoly'"; nos cinco perfis o vão en… | destino: ficou; a aprovação da família não mede a face sem área: a r…
    - A camada de vidros sai da família pelos parâmetros, e a técnica se escolhe por medida entre `placa` (o vidro sobre a fa… | ensaio: `procedural/familias/carro-lowpoly/vidros.js` (cada vidro uma interseção de `solidoPelasVistas`: nas janelas, o contorn… | resultado: as janelas da família ficam a 0,22 mm das da folha lateral, com a coluna B de 80 mm e a moldura de 40,0 a 40,0 mm nas quatro (gate 40 ± 2).… | destino: ficou a placa, com 10 mm; o rebaixado fica em `vidros.js` c…
    - As cinco pendências da camada de vidros: a seção do miolo limitada pela face da placa, a janela traseira com três moldu… | ensaio: `menorXDasCadeias` (`procedural/familias/carro-lowpoly/contornos.js`), a borda do menor x entre a reta dos vidros e a f… | resultado: afunilamento 0: o miolo passava 61,03 mm da face da placa no padrão (67,16 no baixo) e a janela tinha 1,46 milhão de mm³ dentro dele; agora… | destino: ficaram o limite, a restrição e o teste das sondas; a borda…
    - O pé da estufa em 775 na família e na folha de cima, como na frontal, tira a prateleira da cintura, e a coluna da estuf… | ensaio: `ESTUFA.xCintura` em `procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs` de 760 para 775 e a planta da estu… | resultado: 712 triângulos com vidros e rodas passam a 632 (carroceria 416 para 368, vidros 120 para 88, rodas 176); a camada da estufa fecha com 60 tr… | destino: ficou; o teto da folha superior mudou na folha aprovada (os…
    - O arco de 735 mm e 30 mm sobre o pneu que o crítico leu na rodada 2 é do sólido, e a folha desenha o arco em 790 a 800 | ensaio: o arco que a vista de lado mostra (a borda entre o bolsão da roda e a lataria voltada para a folha) contra o trecho do… | resultado: o sólido não diverge: 4,71 e 4,44 mm do trecho, largura de 717,9 e 719,1 mm contra 719,8 e 719,9 na folha, alto em y 670,4 e 669,2 contra 6… | destino: ficou a medida, no teste da família; o perfil baixo volta a…
    - O arco não se lê de lado porque a parede do fundo do bolsão olha para o mesmo lado da lataria e tem a cor dela | ensaio: a família diz as faces do bolsão (teto, parede do fundo e fundo da caixa, pelo centro a até o raio do arco mais 1 mm do… | resultado: 152 das 368 faces da carroceria no escuro, iguais às faces de nome do bolsão no carro de base e nos cinco perfis, e a face mais perto fora… | destino: ficou; a cor do bolsão diferente da do pneu pediria cor nov…
    - A sobreposição do pacote do crítico sai pelo centro porque a caixa do desenho vem só do contorno da carroceria (v 225 a… | ensaio: a caixa do desenho passa a sair do que a folha desenha, o contorno e todo elemento com classe que a rasterização mantém… | resultado: 62 testes passam; na fixture, a caixa do contorno recusa com 80 mm embaixo e a do desenho alinha pelas coordenadas, com cobertura acima de… | destino: ficou
    - O para-brisa, o vidro traseiro e as quatro janelas rentes à face da estufa, pelo rebaixado de recuo zero, tiram a linha… | ensaio: `RECUO` 0 e `TECNICA_DO_VIDRO` `rebaixado` em `procedural/familias/carro-lowpoly/vidros.js` (o recorte de 10 mm que o v… | resultado: sombra das folhas sem e com vidro igual: lateral 0,9974 e pior trecho 4,71 mm, frontal 0,9995 e 0,26, superior 0,9999 e 0,52; com a placa,… | destino: ficou o vidro rente nos seis, o bolsão próprio e o pé preso…
    - As faces finas do vidro rente saem com o vidro de rampa de coluna a coluna, a janela lateral no pé da estufa e o defeit… | ensaio: (a) `MARGEM` 0 em `vidros.js`, a solda da união de 0,001 a 0,02 mm em `solido.js` (a face sem área do compacto; 0,05 ab… | resultado: Faces finas da carroceria: 35 com (a) e (b); a recusa do ombro não vinha de corte no chanfro, que o recorte não toca (nenhum vértice da car… | destino: ficou (a), (b) e a troca de diagonais; o recorte no plano d…
    - Os vincos que correm o carro no pé das janelas e nas bordas do capô e do porta-malas (os vértices da seção de frente do… | ensaio: `ombro` com `duplo` (o de hoje, três vincos), `simples` (um chanfro de 825 em y 800 a 775 em y 905, dois) e `reto` (a l… | resultado: O duplo dá a mesma malha de antes (impressão `cbbad80d59afba27`, as três partes da rodada 3 iguais) e as ESPEC padrão das quatro folhas sae… | destino: ficou como escolha da família; a pessoa escolhe a opção pel…
    - A lataria fina no canto de cima do para-brisa vem do corte do canto do teto, cujo plano passa pelo próprio canto do vid… | ensaio: Largura da lataria entre a borda do vidro e a borda da face (a distância de cada vértice da borda do vidro à borda da c… | resultado: No para-brisa a coluna tem 77,0 mm no pé (y 930), 67,3 em 1103, 58,8 em 1252, 51,7 em 1344, 38,8 em 1356, 12,9 em 1379 e 0 no canto (590, 1… | destino: levou às opções do teto abaixo
    - O teto vira a escolha `teto` do contrato, com o padrão `tres-faces` (o de hoje) e duas opções planas, em que a borda do… | ensaio: `teto` com `tres-faces`, `plano` (a face central vai até as rampas e os cantos não são cortados, o chanfro lateral fica… | resultado: No carro de base com o ombro simples: `tres-faces` 742 triângulos (carroceria 478, vidros 88), 13 faces finas, lataria mínima 0; `plano` 79… | destino: ficou como escolha da família; a pessoa escolhe pelas image…
    - Uma terceira opção, rampas curtas (a face central mais longa, a rampa só no canto do vidro, com a moldura), tira a ramp… | ensaio: `FACE_CENTRAL_LONGA` de 0,70, 0,76, 0,80 e 0,84 com a borda do vidro à moldura, e o controle de 0,491 com a moldura | resultado: Em todos os valores o carro de base sai com 14 faces finas contra 13 do padrão: um vértice sobra na aresta do corte a 2 mm do canto do vidr… | destino: recusada, fora do contrato; a causa (o vértice do corte na…
    - A moldura de 40 mm também embaixo do para-brisa e do vidro traseiro, nos tetos planos, tira o pé da coluna A em lasca d… | ensaio: `vistasDoVidroDeRampa` (vidros.js) desloca a borda de baixo do vidro a uma moldura rampa acima do pé, como a de cima; `… | resultado: Lataria de 40,00 mm nos quatro lados dos dois vidros, no carro de base e nos cinco perfis, nos dois tetos planos e nos três porta-malas; o… | destino: ficou
    - A cunha no tom da estufa sobre o porta-malas (rodada 4) vem da tampa acima do pé da estufa: o pé do vidro traseiro fica… | ensaio: escolha `portaMalas` (`com-quebra`, `sem-quebra`, `tampa-no-pe`) no contrato, nas folhas (`especDaFolha({ portaMalas })… | resultado: `sem-quebra`: 716 triângulos, 12 faces finas, a lateral muda 21,6 mm na traseira (a tampa sobe de 962,3 a 983,8 na quebra), as outras folha… | destino: as três ficaram como escolha da família, com o padrão de ho…
    - O alto do para-brisa desce à altura do alto das janelas laterais (1.305) sem mexer nos lados nem no pé do vidro, e a la… | ensaio: escolhas `topoDoParaBrisa` e `topoDoVidroTraseiro` (`no-teto`, o padrão, e `nas-janelas`) no contrato; `vistasDoVidroDe… | resultado: No carro de base (ombro simples, teto plano sem chanfro), o vidro do para-brisa vai de 954,6 a 1.305,0 (era 1.395,4); a lataria acima dele… | destino: o para-brisa nas janelas ficou no carro de base, pela TABEL…

## O alvo

- Objeto: sedã compacto de três volumes, genérico e sem marca, inteiro, em low poly de faces planas e arestas vivas: capô, cabine com estufa mais estreita e porta-malas curto, com quatro rodas
- Escala: comprimento total, 4120 mm
- Referências: `referencias/lateral.prancha.svg`, `referencias/frontal.prancha.svg`, `referencias/superior.prancha.svg`, `referencias/lateral.jpg`, `referencias/tres-quartos.jpg`
- Partes do plano:
  - `carroceria`: corpo de baixo com capô, porta-malas de tampa plana no pé da estufa e arcos redondos sem lábio, unido à estufa com para-brisa a 38 graus, teto plano numa face só e vidro traseiro até o pé, a estufa reta do pé ao teto. Técnica declarada: família carro-lowpoly, operação carroLowpoly: duas camadas, cada uma interseção das vistas lateral, superior e frontal, unidas
  - `rodas`: quatro pneus poligonais de 12 lados, de 620 mm, iguais nos dois eixos, tocando o chão dentro dos arcos. Técnica declarada: família carro-lowpoly, operação carroLowpoly: prisma de ladosDoPneu lados nos centros do esqueleto
  - `vidros`: duas janelas laterais por lado, coluna B de 80 mm, moldura de 40 mm; para-brisa e vidro traseiro até o alto das janelas, com lataria larga até o teto e moldura de 40 mm nos lados e no pé; azul claro, rentes à estufa. Técnica declarada: família carro-lowpoly, técnica rebaixado rente: a carroceria perde o recorte de 10 mm de cada vidro, e o vidro o enche com a face de fora no plano da estufa; janelas pelo vão das portas menos molduraDaJanela
- Critérios de reprovação:
  - A lateral perde a leitura dos três volumes: capô, cabine e porta-malas não se distinguem na silhueta.
  - O arco da roda aparece com lábio, ombro ou alargador no carro de base.
  - O teto sai em mais de uma face plana, a estufa dobra entre o pé e o teto, a lataria nos lados e no pé dos vidros de rampa não tem largura uniforme, ou o alto do para-brisa ou do vidro traseiro não fica no alto das janelas laterais.
  - As rodas não tocam a linha do chão, ou os dois eixos têm pneus de tamanhos diferentes.
  - Alguma vista traz superfície curva suave em vez de faces planas.

### Operações

Passos da receita: 30. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `carroceria` | parte ×1, material ×2, solido ×1 |
| `rodas` | parte ×4, solido ×1 |
| `vidros` | parte ×6, solido ×1 |

### Rodadas

| Rodada | Registrada | Medidas | Faces | Segundos da guarda | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-19 | passou | 592 | 0.07 (cache: recomeçou do passo 14 de 14) | 8 | 1 | sem decisão gravada |
| 2 | 2026-12-19 | passou | 632 | 0.07 (cache: recomeçou do passo 0 de 28) | 8 | 1 | sem decisão gravada |
| 3 | 2026-12-20 | passou | 750 | 0.07 (cache: recomeçou do passo 0 de 30) | 8 | 2 | sem decisão gravada |
| 4 | 2026-12-20 | passou | 720 | 0.07 (cache: recomeçou do passo 0 de 30) | 6 | 4 | sem decisão gravada |
| 5 | 2026-12-20 | passou | 718 | 0.11 (cache: recomeçou do passo 0 de 30) | 8 | 1 | sem decisão gravada |

Faces é o total de faces da malha. Segundos da guarda é o tempo da guarda do acervo na rodada, a primeira execução da receita na medição, e não o custo da receita: depende do cache por passo, que o registro mostra quando o gravou (recomeçou do passo n de total: com n acima de zero o cache estava quente e o tempo é só dos passos que mudaram; zero, a receita executou inteira); a rodada sem a nota do cache não diz o estado dele, e as rodadas sem o número são anteriores à gravação e não foram reescritas.

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Vidros laterais, coluna B e linhas de porta da prancha ainda não são construídos; entram como camada de vidros e detalhes. | atrito: a bancada não conhecia a operação trazida pela família até o registro da receita passar a somá-la; o pacote do crítico tomou a imagem lateral pelo lado oposto e a imagem gerada por IA como alvo até a receita…
- rodada 2: nota: O ombro da cintura em chanfro duplo e a borda saliente de 10 mm do para-brisa e do vidro traseiro na vista lateral ficam para a decisão seguinte; lin… | atrito: a diferença de 15 mm do pé da estufa entre as folhas frontal e superior passou pela tolerância de 12 mm por c…; a parada da superfície do lado dos vidros dependia da coluna recuada e deixou 253 mil mm³ em comum até ser co…
- rodada 3: nota: O ombro da cintura em chanfro duplo e o teto de oito lados na folha de cima estão com a pessoa; linhas de porta, faróis e grade entram como camada de… | atrito: a régua das lascas mede triângulos e a nota de uma face comprida dependia da triangulação da união, até a tro…; a sobreposição do pacote alinhava as vistas frontal e lateral pelo centro porque a caixa do desenho deixava a…
- rodada 4: nota: Moldura de baixo dos vidros de rampa, a quebra da tampa e a cunha da estufa sobre o porta-malas vêm a seguir; frestas de porta entram na camada de de… | atrito: o critério do teto e a descrição dos vidros passavam de 240 caracteres e a normalização do PLANO recusou, uma…
- rodada 5: nota: Retorno do para-choque no flanco, linhas de porta e soleira, faróis e grade entram na camada de detalhes. | atrito: as variantes do vidro traseiro na isométrica e na direita não mostravam a diferença, que só aparece de trás e…

Defeitos da rodada 5, a última com veredito:

- `carroceria`, comprimento (menor): pontas laterais dos para-choques dianteiro e traseiro, onde viram para o flanco

Observação do crítico: Silhueta, estufa, vidros e rodas batem com as três pranchas a ~1 px; o desenho lateral tem linhas de porta e soleira que o modelo não tem, e a forma prometida não pede.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- carroceria pela interseção de três vistas, em camadas (corpo de baixo, caixas de roda, estufa em miolo e placa): a interseção única deixava o para-brisa e o vidro traseiro a 71 a 75 mm da prancha, e em camadas ficam até 3,05 mm (TENTATIVAS do plano 2 do motor).
- cantos do teto de quatro águas cortados pelo plano dos três pontos nomeados: sem o corte o chanfro do teto ficava a 25 mm, com ele a 0,92 mm (TENTATIVAS do plano 2 do motor).
- caixa de roda limitada à largura do pneu: o arco recortado na largura inteira deixava ver o fundo pela lateral (rodada de implementação de 2026-12-19, medida no ponto entre o pneu e o arco nos cinco perfis).
- crítico contra as pranchas aprovadas, e a imagem lateral só como caráter: a imagem é gerada por IA e a pessoa mudou a forma na prancha (rodada 1).
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- vidros laterais, coluna B e linhas de porta da prancha ainda não construídos: a camada de vidros está em andamento no plano 2 do motor (rodada 1, nota 8).
<!-- dossie:a-mao:peca.divida:fim -->
