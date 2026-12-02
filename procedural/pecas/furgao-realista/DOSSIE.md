# Dossiê: furgao-realista

Gerado por `npm run dossie -- furgao-realista` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- furgao-realista --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

- [Menos polígonos na origem: a receita do furgão, a tolerância nas ferramentas e a subdivisão que junta o plano](../../../docs/modelar/planos/2026-11-30-gaiola-rala-na-origem.md) (ativo)
  - banco de provas: [gaiola-rala-2026-11-30](../../../docs/modelar/banco-de-provas/gaiola-rala-2026-11-30); tabela de tentativas: [README.md](../../../docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/README.md); sem ATRITOS.md
    - a medida da raleação enxerga o defeito e não inventa desvio | ensaio: `node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/autoteste.mjs`: controle (gaiola contra ela mesma), forma cer… | resultado: controle 8e-11 mm e 2e-6°; forma certa 0,336 mm; forma errada 49,98 mm e 87,9°, com o pior ponto a 14,4 mm do ponto tirado mais perto (dent… | destino: ficou
    - o redutor chega ao alvo de 150 a 250 mil triângulos | ensaio: `orcamento.mjs --tol=<t> --graus=<g>` para 0,05/2, 0,2/5 e 0,5/10 | resultado: 366.130, 319.628 e 268.928 triângulos; 116.130, 69.628 e 18.928 acima do teto | destino: ficou (parcial): não fecha, os para-choques valem 29.012 a…
    - o recorte de perto por face mostra a mesma região nas quatro imagens | ensaio: `orcamento.mjs` com `recortar` por centro de face | resultado: borda rasgada e cunhas cinzas na reduzida: o triângulo grande da reduzida cai dentro ou fora da caixa de outro jeito que as faces pequenas | destino: descartada: o recorte é por retângulo de pixels da malha in…
    - terminar anéis e colunas de enchimento onde a superfície não muda tira muito da gaiola | ensaio: `ralear.mjs --tol=0.5 --graus=10`, medida pelo refino de um nível, aceite 0,8 | resultado: gaiola 12.514 para 10.996 faces (-12,1%); a chapa com espessura (`medir-raleacao.mjs --so-chapa`): 93.552 faces e 0,5948 mm pela conferênci… | destino: descartada: a medida de um nível não vê a pele de dentro
    - medir a raleação sobre as duas peles da chapa e usar a recusa da operação como árbitro | ensaio: `medir-raleacao.mjs --tol=<t> --graus=<g>` | resultado: gaiola -16,7%, -20,7% e -17,5%; chapa -15,3%, -19,1% e -16,0%; desvio da chapa 0,0494, 0,2197 e 0,5439 mm | destino: ficou (parcial): aceite de 0,8 deixa passar 10% a mais a 0,…
    - a troca da gaiola na execução do passo da chapa basta para os passos seguintes | ensaio: `medir-raleacao.mjs` com o registro de operações trocando `vertices` e `faces` | resultado: 77 recusas no `friso` do vão do para-brisa ("a face da chapa ... mudou depois do passo 0") | destino: descartada: o `friso` relê a gaiola pelos argumentos do pas…
    - os passos seguintes aceitam a gaiola raleada | ensaio: `medir-raleacao.mjs` com a gaiola nos PASSOS | resultado: 0 recusas nas três; a conferência do furgão inteiro acha 4,8 a 8,2 mm de desvio na carroceria e na grade, e 178 faces da carroceria com can… | destino: ficou (parcial): passam sem recusar, mas mudam a forma; a p…
    - menos anéis e colunas na receita dão a gaiola rala sem raleação | ensaio: `passos-do-gerador.mjs` | resultado: até -27% de faces, e 4,0 a 16,5 mm de desvio | destino: descartada: muda a forma
    - o cristal plano da porta traseira vira um polígono só e a forma não muda | ensaio: `etapa1/comparar.mjs`: `receita/vidro-plano.js` (refino de um nível, volta sem colineares) com o passo `subdivisao` em… | resultado: 3.480 para 108 triângulos a 0 mm; o controle errou 3,05 mm (porta traseira) e 3,99 mm (para-brisa) nos cantos, e a medida o enxergou | destino: ficou (portas traseiras); o para-brisa não é plano (26 mm d…
    - as conchas do farol aguentam menos lados e segmentos | ensaio: `etapa1/variantes.mjs` com `farol_concha_lados` e `farol_concha_segmentos` | resultado: 48 lados e 10 segmentos: 0,201 e 0,211 mm; 48 e 12: 0,17 e 0,18 mm mas a lâmpada entra 5,5 mm no refletor (limite 2 e 3); 48 e 14: o reflet… | destino: ficou: 48 lados e 16 segmentos (3.072); a medida da forma s…
    - o copo e os refletores de revolução do farol aguentam metade dos lados | ensaio: `variantes.mjs` com `farol_copo_lados` 24 e `farol_copo_segmentos` 6 e 7 | resultado: 6 segmentos: 0,182 mm; 7: 0,171 mm | destino: ficou: 24 lados e 7 segmentos
    - o refletor do pisca e o da luz de canto vão ao nível 0 com a mesma gaiola | ensaio: `comparar.mjs` com `pisca_lateral_niveis` e `luz_canto_niveis` em 0 | resultado: pisca 0,233 mm e luz de canto 0,675 mm; com o arco de 6 graus (borda mais fiel) 0,316 e 1,26 mm: a borda do nível 0 não tem o encolhimento… | destino: descartada: nível 1 com menos anéis
    - menos anéis no refletor do pisca e da luz de canto | ensaio: `variantes.mjs` com `pisca_lateral_aneis` e `luz_canto_aneis` | resultado: pisca 6 anéis 0,153 mm (4.160), 5 anéis 0,44 mm; luz de canto 7 anéis 0,185 mm (6.480), 6 anéis 0,31 mm | destino: ficou: 6 e 7 anéis
    - as lanternas aguentam passo maior da borda ou menos anéis | ensaio: `variantes.mjs` com `lanterna_refletor_passo` 50, 60, 80 e `lanterna_aneis` de 4 | resultado: 1,28 a 8,43 mm de desvio em todas | destino: descartada: lanternas ficam como estão
    - a saia aguenta estações mais largas | ensaio: `variantes.mjs` com `saia_passo` 200 e 260, `saia_passo_porta` 400 | resultado: presa 0,895 mm (passo 200) e 1,1 mm (400); portas 0 a 0,001 mm | destino: ficou só nas portas (400); a presa fica
    - a moldura e o forro aguentam menos passos de seção e estações mais largas | ensaio: `variantes.mjs` com `moldura_secao_passos` 8 a 12 e `moldura_passo_graus` 5, 6, 7 e 10 | resultado: 10 graus: 2,1 a 2,5 mm; 9 passos e 5 graus: 0,25 a 0,50 mm; 9 e 6: 0,416 e 0,5028 mm; 8 e 7: 0,88 a 1,04 mm; forro a 6 graus 0,302 mm | destino: ficou: 9 passos e 5 graus nas molduras, 6 graus nos forros…
    - os para-choques aguentam estações mais largas | ensaio: `variantes.mjs` com `parachoque_passo_x` 250 e `moldura_descida_passos` 8 e 9 | resultado: 250 mm: 7,75 e 6,48 mm; descida a 9: 0,63 e 7,42 mm | destino: descartada: pedem a varredura com seção variável

## O alvo

- Objeto: furgão médio de teto alto: chapa de 5400 por 2040 por 2500 com frestas, saia, para-choques, forro e rodas, cristais, interior simples, luzes da frente e lanterna de quatro faixas atrás, cada luz com lente, refletor e lâmpada
- Escala: comprimento total da carroceria, do nariz em z 2700 à traseira em z -2700, 5400 mm
- Referências: `referencias/quatro-vistas.prancha.png`, `referencias/alvo.md`
- Partes do plano:
  - `carroceria`: chapa de 2040 de largura: lateral vertical até 1190, fechando 3,9 graus até o teto de ±650; capô 1100 a 1480, para-brisa até 2110, teto de raios 1290 e 405; portas traseiras de lados verticais em x 856, topo 2280. Técnica declarada: subdivisao de gaiola de anéis, ombro e cobertura com colunas nas portas e arco de 580; porta dividida meia fresta por lado, borda dobrada 4 mm; frente em dois arcos tangentes com coroa em y; cantos dos vãos em diagonal de duas células
  - `abaVaoParaBrisa`: aba da borda do vão ParaBrisa, dobrada para dentro a 90 graus com raio de 3 mm e perna de 20 mm, em volta do vão inteiro, cantos arredondados incluídos. Técnica declarada: friso com aba sobre a borda do vão, pelos nomes da gaiola
  - `abaVaoPortaCabineEsquerda`: aba da borda do vão PortaCabineEsquerda, dobrada para dentro a 90 graus com raio de 3 mm e perna de 20 mm, em volta do vão inteiro, cantos arredondados incluídos. Técnica declarada: friso com aba sobre a borda do vão aberto pelo contorno (superficie aberturaPorContorno)
  - `abaVaoPortaCabineDireita`: aba da borda do vão PortaCabineDireita, dobrada para dentro a 90 graus com raio de 3 mm e perna de 20 mm, em volta do vão inteiro, cantos arredondados incluídos. Técnica declarada: friso com aba sobre a borda do vão aberto pelo contorno (superficie aberturaPorContorno)
  - `abaVaoPortaTraseiraEsquerda`: aba da borda do vão PortaTraseiraEsquerda, dobrada para dentro a 90 graus com raio de 3 mm e perna de 20 mm, em volta do vão inteiro, cantos arredondados incluídos. Técnica declarada: friso com aba sobre a borda do vão, pelos nomes da gaiola
  - `abaVaoPortaTraseiraDireita`: aba da borda do vão PortaTraseiraDireita, dobrada para dentro a 90 graus com raio de 3 mm e perna de 20 mm, em volta do vão inteiro, cantos arredondados incluídos. Técnica declarada: friso com aba sobre a borda do vão, pelos nomes da gaiola
  - `abaArcoDianteiroEsquerdo`: aba leve em volta do arco dianteiro esquerdo: lábio de 4 mm de altura sobre a lateral, 32 mm de largura no alto do arco e 16 nas pontas, afinando até sumir na soleira. Técnica declarada: friso de perfil desenhado sobre a borda do arco, com variacao da largura e pontas fechadas
  - `abaArcoDianteiroDireito`: aba leve em volta do arco dianteiro direito: lábio de 4 mm de altura sobre a lateral, 32 mm de largura no alto do arco e 16 nas pontas, afinando até sumir na soleira. Técnica declarada: friso de perfil desenhado sobre a borda do arco, com variacao da largura e pontas fechadas
  - `abaArcoTraseiroEsquerdo`: aba leve em volta do arco traseiro esquerdo: lábio de 4 mm de altura sobre a lateral, 32 mm de largura no alto do arco e 16 nas pontas, afinando até sumir na soleira. Técnica declarada: friso de perfil desenhado sobre a borda do arco, com variacao da largura e pontas fechadas
  - `abaArcoTraseiroDireito`: aba leve em volta do arco traseiro direito: lábio de 4 mm de altura sobre a lateral, 32 mm de largura no alto do arco e 16 nas pontas, afinando até sumir na soleira. Técnica declarada: friso de perfil desenhado sobre a borda do arco, com variacao da largura e pontas fechadas
  - `saiaPresaEsquerda`: saia do lado esquerdo, plástico escuro por fora da lateral: sai 20 mm, de 299 a 463, borda de cima redonda e a de baixo dobrando para dentro; sobe no alargamento junto dos arcos, na mesma malha, até a boca. Técnica declarada: subdivisao da pele da seção varrida em linha reta e, junto dos arcos, em faixas pelo perfil do alargamento, engrossada 2 mm, cortada pelas frestas das portas
  - `saiaPresaDireita`: saia do lado direito, plástico escuro por fora da lateral: sai 20 mm, de 299 a 463, borda de cima redonda e a de baixo dobrando para dentro; sobe no alargamento junto dos arcos, na mesma malha, até a boca. Técnica declarada: subdivisao da pele da seção varrida em linha reta e, junto dos arcos, em faixas pelo perfil do alargamento, engrossada 2 mm, cortada pelas frestas das portas
  - `saiaPortaCabineEsquerda`: trecho da saia que a porta da cabine do lado esquerdo leva, de 383 a 463, com a mesma seção e a fresta de 6 mm em 380 entre ele e a parte presa. Técnica declarada: subdivisao da pele da seção da saia varrida em linha reta pela largura da porta, engrossada para dentro 2 mm
  - `saiaPortaCabineDireita`: trecho da saia que a porta da cabine do lado direito leva, de 383 a 463, com a mesma seção e a fresta de 6 mm em 380 entre ele e a parte presa. Técnica declarada: subdivisao da pele da seção da saia varrida em linha reta pela largura da porta, engrossada para dentro 2 mm
  - `saiaPortaCorrer`: trecho da saia que a porta de correr (lado direito) leva, de 383 a 463, com a mesma seção e a fresta de 6 mm em 380 entre ele e a parte presa. Técnica declarada: subdivisao da pele da seção da saia varrida em linha reta pela largura da porta, engrossada para dentro 2 mm
  - `molduraArcoDianteiroEsquerdo`: moldura do arco dianteiro esquerdo, em plástico preto acetinado e granulado: alargamento de 150 mm que sai 30, cheio até 30 da boca e descendo tangente à chapa; dobra de 10 mm para dentro; pontas horizontais em 463, 580…. Técnica declarada: subdivisao da pele da seção varrida em torno do eixo da roda, com as pontas em altura fixa, engrossada para dentro 2 mm, material do plástico preto acetinado
  - `molduraArcoDianteiroDireito`: moldura do arco dianteiro direito, em plástico preto acetinado e granulado: alargamento de 150 mm que sai 30, cheio até 30 da boca e descendo tangente à chapa; dobra de 10 mm para dentro; pontas horizontais em 463, 580…. Técnica declarada: subdivisao da pele da seção varrida em torno do eixo da roda, com as pontas em altura fixa, engrossada para dentro 2 mm, material do plástico preto acetinado
  - `molduraArcoTraseiroEsquerdo`: moldura do arco traseiro esquerdo, em plástico preto acetinado e granulado: alargamento de 150 mm que sai 30, cheio até 30 da boca e descendo tangente à chapa; dobra de 10 mm para dentro; pontas horizontais em 463, 580…. Técnica declarada: subdivisao da pele da seção varrida em torno do eixo da roda, com as pontas em altura fixa, engrossada para dentro 2 mm, material do plástico preto acetinado
  - `molduraArcoTraseiroDireito`: moldura do arco traseiro direito, em plástico preto acetinado e granulado: alargamento de 150 mm que sai 30, cheio até 30 da boca e descendo tangente à chapa; dobra de 10 mm para dentro; pontas horizontais em 463, 580 e…. Técnica declarada: subdivisao da pele da seção varrida em torno do eixo da roda, com as pontas em altura fixa, engrossada para dentro 2 mm, material do plástico preto acetinado
  - `parachoqueDianteiro`: para-choque dianteiro de plástico escuro, de 300 a 724: sai 50 mm, com a faixa da entrada de ar 20 mm recuada, de quina a quina (388 a 482), e o lábio; dobra nas quinas e sobe no alargamento até a boca; lugar da placa d…. Técnica declarada: subdivisao da pele da seção varrida pela planta (reta, quina de raio 300, lateral e faixa do alargamento), vincos nos degraus da entrada de ar, bolso de paredes vivas para a placa
  - `parachoqueTraseiro`: para-choque traseiro de plástico escuro, de 300 a 580: sai 110 mm atrás das portas, com o degrau plano de carga em 580 e o lugar da placa de 400 por 130; dobra nas quinas e sobe no alargamento até a boca. Técnica declarada: subdivisao da pele da seção varrida pela planta (reta, quina de raio 210, lateral e faixa do alargamento), vinco na borda do degrau, bolso de paredes vivas para a placa
  - `forroArcoDianteiroEsquerdo`: forro escuro do arco dianteiro esquerdo, por dentro da chapa: aba em volta da boca (passa 8 mm), túnel a 25 mm do pneu e parede de dentro a 25 mm dele, fechando o oco. Técnica declarada: subdivisao da pele da seção varrida em arco em torno do eixo da roda, com vinco vivo nas duas dobras, engrossada 2 mm para dentro, plástico escuro
  - `forroArcoDianteiroDireito`: forro escuro do arco dianteiro direito, por dentro da chapa: aba em volta da boca (passa 8 mm), túnel a 25 mm do pneu e parede de dentro a 25 mm dele, fechando o oco. Técnica declarada: subdivisao da pele da seção varrida em arco em torno do eixo da roda, com vinco vivo nas duas dobras, engrossada 2 mm para dentro, plástico escuro
  - `forroArcoTraseiroEsquerdo`: forro escuro do arco traseiro esquerdo, por dentro da chapa: aba em volta da boca (passa 8 mm), túnel a 25 mm do pneu e parede de dentro a 25 mm dele, fechando o oco. Técnica declarada: subdivisao da pele da seção varrida em arco em torno do eixo da roda, com vinco vivo nas duas dobras, engrossada 2 mm para dentro, plástico escuro
  - `forroArcoTraseiroDireito`: forro escuro do arco traseiro direito, por dentro da chapa: aba em volta da boca (passa 8 mm), túnel a 25 mm do pneu e parede de dentro a 25 mm dele, fechando o oco. Técnica declarada: subdivisao da pele da seção varrida em arco em torno do eixo da roda, com vinco vivo nas duas dobras, engrossada 2 mm para dentro, plástico escuro
  - `vidroParaBrisa`: cristal claro, de leve tom verde, do vão do para-brisa: a mesma superfície do vão, rente à lataria, com a volta recuada 7,5 mm da borda e 4 mm de espessura para dentro. Técnica declarada: subdivisao das faces que o vão tirou da chapa, com a volta recuada pela superfície, vidro por transmissão (claro com tom verde no para-brisa, escurecido nas portas traseiras)
  - `vidroPortaCabineEsquerda`: vidro único da janela do lado esquerdo: o grande atrás (quase tão largo quanto alto, borda de trás inclinada, pé redondo, base própria) e o triângulo na frente (a 150 mm do para-brisa), encostados na barra. Técnica declarada: aberturaPorContorno na vista pelo eixo x num vão só, com lente recuada 7,5 mm: o vidro é a lente, no material do vidro claro com tom verde
  - `vidroPortaCabineDireita`: vidro único da janela do lado direito: o grande atrás (quase tão largo quanto alto, borda de trás inclinada, pé redondo, base própria) e o triângulo na frente (a 150 mm do para-brisa), encostados na barra. Técnica declarada: aberturaPorContorno na vista pelo eixo x num vão só, com lente recuada 7,5 mm: o vidro é a lente, no material do vidro claro com tom verde
  - `vidroPortaTraseiraEsquerda`: cristal escurecido do vão da porta traseira esquerda: a mesma superfície do vão, rente à lataria, com a volta recuada 7,5 mm da borda e 4 mm de espessura para dentro. Técnica declarada: subdivisao das faces que o vão tirou da chapa, com a volta recuada pela superfície, vidro por transmissão (claro com tom verde no para-brisa, escurecido nas portas traseiras)
  - `vidroPortaTraseiraDireita`: cristal escurecido do vão da porta traseira direita: a mesma superfície do vão, rente à lataria, com a volta recuada 7,5 mm da borda e 4 mm de espessura para dentro. Técnica declarada: subdivisao das faces que o vão tirou da chapa, com a volta recuada pela superfície, vidro por transmissão (claro com tom verde no para-brisa, escurecido nas portas traseiras)
  - `borrachaParaBrisa`: borracha escura de vão em volta do vidroParaBrisa: seção de 25 mm (15 sobre a chapa e 10 sobre o cristal) e 2,2 mm de altura, entrando 1,5 mm na chapa e no cristal, cobrindo a junta e a aba. Técnica declarada: friso de perfil desenhado sobre a volta do vão, nos nomes da gaiola, declarado com a aba na moldura do vão
  - `borrachaPortaCabineEsquerda`: borracha escura contínua em volta do vidroPortaCabineEsquerda inteiro, vidro grande e triângulo: moldura de 20 mm (12 sobre a chapa, 8 sobre o cristal), 2,2 mm de altura. Técnica declarada: friso de perfil desenhado sobre a borda do vão aberto pelo contorno, o mesmo perfil dos outros vãos de vidro, declarado com a aba na moldura do vão
  - `borrachaPortaCabineDireita`: borracha escura contínua em volta do vidroPortaCabineDireita inteiro, vidro grande e triângulo: moldura de 20 mm (12 sobre a chapa, 8 sobre o cristal), 2,2 mm de altura. Técnica declarada: friso de perfil desenhado sobre a borda do vão aberto pelo contorno, o mesmo perfil dos outros vãos de vidro, declarado com a aba na moldura do vão
  - `borrachaPortaTraseiraEsquerda`: borracha escura de vão em volta do vidroPortaTraseiraEsquerda: seção de 25 mm (15 sobre a chapa e 10 sobre o cristal) e 2,2 mm de altura, entrando 1,5 mm na chapa e no cristal, cobrindo a junta e a aba. Técnica declarada: friso de perfil desenhado sobre a volta do vão, nos nomes da gaiola, declarado com a aba na moldura do vão
  - `borrachaPortaTraseiraDireita`: borracha escura de vão em volta do vidroPortaTraseiraDireita: seção de 25 mm (15 sobre a chapa e 10 sobre o cristal) e 2,2 mm de altura, entrando 1,5 mm na chapa e no cristal, cobrindo a junta e a aba. Técnica declarada: friso de perfil desenhado sobre a volta do vão, nos nomes da gaiola, declarado com a aba na moldura do vão
  - `colunaJanelaEsquerda`: barra preta da coluninha, lado esquerdo, da moldura: 25 mm de largura, de z 1217 no alto e 1268 no pé (inclinada para trás no alto), de cima a baixo do vão sobre o vidro, na altura da borracha. Técnica declarada: subdivisao de uma malha sobre a lateral, 2,2 mm para fora e engrossada 4 mm para dentro, no material da borracha; acaba dentro da borracha nas duas pontas
  - `colunaJanelaDireita`: barra preta da coluninha, lado direito, da moldura: 25 mm de largura, de z 1217 no alto e 1268 no pé (inclinada para trás no alto), de cima a baixo do vão sobre o vidro, na altura da borracha. Técnica declarada: subdivisao de uma malha sobre a lateral, 2,2 mm para fora e engrossada 4 mm para dentro, no material da borracha; acaba dentro da borracha nas duas pontas
  - `baseRetrovisorEsquerda`: base do retrovisor esquerda, peça preta rente à chapa, emendada na frente da moldura, na metade da frente do triângulo: trás vertical em z 1486, frente que segue o vidro e abre embaixo até a ponta em z 1767, base reta e…. Técnica declarada: subdivisao de um triângulo plano sobre a lateral, 3 mm para fora e engrossado 4 mm para dentro, em plástico preto, sem vão nem aba; a fresta da porta entra por baixo dela
  - `baseRetrovisorDireita`: base do retrovisor direita, peça preta rente à chapa, emendada na frente da moldura, na metade da frente do triângulo: trás vertical em z 1486, frente que segue o vidro e abre embaixo até a ponta em z 1767, base reta em…. Técnica declarada: subdivisao de um triângulo plano sobre a lateral, 3 mm para fora e engrossado 4 mm para dentro, em plástico preto, sem vão nem aba; a fresta da porta entra por baixo dela
  - `retrovisorEsquerdo`: retrovisor esquerdo, preto: carcaça em concha de 200 por 350, frente plana de borda de 12, a 235 do relevo; braços em colchete girados 10 graus, dobradiça e corpo de apoio sobre o relevo que assenta na base preta. Técnica declarada: loft da carcaça, extrusão do colchete em z, relevo em loft, unir e subtrair, giro de 10 graus na dobra, inclinação da lateral; plástico preto
  - `piscaRetrovisorEsquerdo`: lente âmbar do pisca do retrovisor esquerdo, cortada no canto de baixo de fora da carcaça. Técnica declarada: intersecção da carcaça com uma caixa, na mesma pose da carcaça; lente âmbar translúcida
  - `espelhoPlanoEsquerdo`: espelho plano do retrovisor esquerdo: o vidro maior de cima, rebaixado 8 mm na frente da carcaça, 3 mm de espessura. Técnica declarada: extrusão em z do contorno de cantos redondos; material refletor
  - `espelhoConvexoEsquerdo`: espelho convexo do retrovisor esquerdo: o vidro menor de baixo, rebaixado 8 mm, 8 mm de faixa do plano. Técnica declarada: extrusão em z do contorno de cantos redondos; material refletor
  - `retrovisorDireito`: retrovisor direito, preto: carcaça em concha de 200 por 350, frente plana de borda de 12, a 235 do relevo; braços em colchete girados 10 graus, dobradiça e corpo de apoio sobre o relevo que assenta na base preta. Técnica declarada: loft da carcaça, extrusão do colchete em z, relevo em loft, unir e subtrair, giro de 10 graus na dobra, inclinação da lateral; plástico preto
  - `piscaRetrovisorDireito`: lente âmbar do pisca do retrovisor direito, cortada no canto de baixo de fora da carcaça. Técnica declarada: intersecção da carcaça com uma caixa, na mesma pose da carcaça; lente âmbar translúcida
  - `espelhoPlanoDireito`: espelho plano do retrovisor direito: o vidro maior de cima, rebaixado 8 mm na frente da carcaça, 3 mm de espessura. Técnica declarada: extrusão em z do contorno de cantos redondos; material refletor
  - `espelhoConvexoDireito`: espelho convexo do retrovisor direito: o vidro menor de baixo, rebaixado 8 mm, 8 mm de faixa do plano. Técnica declarada: extrusão em z do contorno de cantos redondos; material refletor
  - `grade`: grade escura e fosca entre os faróis, sem marca, de x -420 a 420 e de y 724 (topo do para-choque) a 1060, cantos de cima de raio 45 e os de baixo vivos; lente recuada 18 mm, aba em volta e três barras retas de 760 mm em…. Técnica declarada: terceira aberturaPorContorno na vista frontal, com lente, base 24 mm abaixo do topo do para-choque; friso com aba, lente transladada 18 mm em z e barras em extrusão em z; tudo na mesma parte
  - `farolEsquerdo`: lente do farol esquerdo, lisa, transparente e incolor, recuada 3 mm, no trapézio de y 840 a 1080 e x 460 a 870 na base: dentro vertical, fora inclinado 15% da base, cantos de raio 30; a aba cinza vai na mesma parte. Técnica declarada: aberturaPorContorno na vista frontal, na camada da frente da chapa, com lente, recuoDaLente e concordância nos cantos; friso com aba sobre a borda do vão; a aba e a lente são a mesma parte, cada uma no seu material
  - `farolDireito`: lente do farol direito, lisa, transparente e incolor, recuada 3 mm, no trapézio de y 840 a 1080 e x 460 a 870 na base: dentro vertical, fora inclinado 15% da base, cantos de raio 30; a aba cinza vai na mesma parte. Técnica declarada: aberturaPorContorno na vista frontal, na camada da frente da chapa, com lente, recuoDaLente e concordância nos cantos; friso com aba sobre a borda do vão; a aba e a lente são a mesma parte, cada uma no seu material
  - `aroFarolEsquerdo`: aro cinza escuro em volta da lente do farol esquerdo, de largura constante: 6 mm sobre a chapa e 6 sobre a borda da lente, 1,8 mm de altura, entrando 1,9 mm na chapa. Técnica declarada: friso de perfil simétrico sobre a borda do vão aberto pelo farol (superficie aberturaPorContorno)
  - `aroFarolDireito`: aro cinza escuro em volta da lente do farol direito, de largura constante: 6 mm sobre a chapa e 6 sobre a borda da lente, 1,8 mm de altura, entrando 1,9 mm na chapa. Técnica declarada: friso de perfil simétrico sobre a borda do vão aberto pelo farol (superficie aberturaPorContorno)
  - `refletorFarolBaixoEsquerdo`: concha do farol baixo do farol esquerdo: casca parabólica cromada de 84 mm de raio e 58 de fundura, parede de 2,5 mm, borda 4,8 mm atrás da superfície da chapa e eixo na normal dela, a 100 mm do lado de dentro; a lâmpad…. Técnica declarada: lathe de um perfil fechado (fundo e frente de uma parábola) em torno de z, girado para o plano da superfície da chapa; material refletor (cromo claro)
  - `refletorFarolAltoEsquerdo`: concha do farol alto do farol esquerdo: casca parabólica cromada de 78 mm de raio e 58 de fundura, parede de 2,5 mm, ao lado da do farol baixo com 8 mm de vão entre as duas, borda 4,8 mm atrás da superfície da chapa. Técnica declarada: lathe de um perfil fechado em torno de z, girado para o plano da superfície da chapa; material refletor (cromo claro)
  - `lampadasFarolEsquerdo`: as duas lâmpadas do farol esquerdo, a do farol baixo e a do alto: soquete de aço escuro de 12 mm de raio passando pelo fundo da concha, o bulbo claro de 11 mm de raio e 40 de comprimento na ponta dele e a tampinha metál…. Técnica declarada: seis lathe em torno de z na mesma pose das conchas (soquete, bulbo e tampinha de cada lâmpada, na mesma parte, cada um no seu material)
  - `copoPosicaoFarolEsquerdo`: copinho cromado de 20 mm de raio e 14 de fundura no canto de baixo de fora do farol esquerdo, com a lâmpada de posição de 5,5 mm de raio e 14 de comprimento no soquete do fundo; borda 4,8 mm atrás da superfície da chapa. Técnica declarada: lathe da casca do copinho (material refletor) e dois lathe do soquete e do bulbo, na mesma parte e na pose da superfície da chapa
  - `carcacaFarolEsquerdo`: caixa escura atrás das conchas do farol esquerdo: fundo de 6 mm inclinado como a frente e paredes de 2 mm em toda a volta, do fundo à lente, no contorno encolhido 8,1 mm, com aba de 4 mm. Técnica declarada: extrusão em z do contorno encolhido, girada em x para a inclinação das conchas, e subdivisão sem níveis de uma faixa de quadriláteros em volta dele, com o topo na lente medida e a parede para dentro; plástico escuro
  - `refletorFarolBaixoDireito`: concha do farol baixo do farol direito: casca parabólica cromada de 84 mm de raio e 58 de fundura, parede de 2,5 mm, borda 4,8 mm atrás da superfície da chapa e eixo na normal dela, a 100 mm do lado de dentro; a lâmpada…. Técnica declarada: lathe de um perfil fechado (fundo e frente de uma parábola) em torno de z, girado para o plano da superfície da chapa; material refletor (cromo claro)
  - `refletorFarolAltoDireito`: concha do farol alto do farol direito: casca parabólica cromada de 78 mm de raio e 58 de fundura, parede de 2,5 mm, ao lado da do farol baixo com 8 mm de vão entre as duas, borda 4,8 mm atrás da superfície da chapa. Técnica declarada: lathe de um perfil fechado em torno de z, girado para o plano da superfície da chapa; material refletor (cromo claro)
  - `lampadasFarolDireito`: as duas lâmpadas do farol direito, a do farol baixo e a do alto: soquete de aço escuro de 12 mm de raio passando pelo fundo da concha, o bulbo claro de 11 mm de raio e 40 de comprimento na ponta dele e a tampinha metáli…. Técnica declarada: seis lathe em torno de z na mesma pose das conchas (soquete, bulbo e tampinha de cada lâmpada, na mesma parte, cada um no seu material)
  - `copoPosicaoFarolDireito`: copinho cromado de 20 mm de raio e 14 de fundura no canto de baixo de fora do farol direito, com a lâmpada de posição de 5,5 mm de raio e 14 de comprimento no soquete do fundo; borda 4,8 mm atrás da superfície da chapa. Técnica declarada: lathe da casca do copinho (material refletor) e dois lathe do soquete e do bulbo, na mesma parte e na pose da superfície da chapa
  - `carcacaFarolDireito`: caixa escura atrás das conchas do farol direito: fundo de 6 mm inclinado como a frente e paredes de 2 mm em toda a volta, do fundo à lente, no contorno encolhido 8,1 mm, com aba de 4 mm. Técnica declarada: extrusão em z do contorno encolhido, girada em x para a inclinação das conchas, e subdivisão sem níveis de uma faixa de quadriláteros em volta dele, com o topo na lente medida e a parede para dentro; plástico escuro
  - `luzDeCantoEsquerda`: lente da luz de canto esquerda, lisa, incolor, recuada 3 mm: lado de dentro inclinado como o de fora do farol, a 14 mm dele, base curta, lado de fora curvo dobrando a quina e entrando 60 mm na lateral. Técnica declarada: aberturaPorContorno com lente, vista pela diagonal da quina ([1, 0, 1] na de +x, [-1, 0, 1] na de -x) e sentido +, concordâncias nos cantos; friso com aba sobre a borda do vão; a aba e a lente são a mesma parte
  - `luzDeCantoDireita`: lente da luz de canto direita, lisa, incolor, recuada 3 mm: lado de dentro inclinado como o de fora do farol, a 14 mm dele, base curta, lado de fora curvo dobrando a quina e entrando 60 mm na lateral. Técnica declarada: aberturaPorContorno com lente, vista pela diagonal da quina ([1, 0, 1] na de +x, [-1, 0, 1] na de -x) e sentido +, concordâncias nos cantos; friso com aba sobre a borda do vão; a aba e a lente são a mesma parte
  - `refletorLuzDeCantoEsquerda`: refletor em concha da luz de canto esquerda: capa de 2 mm em metal claro, a borda 7 mm para dentro do vão, 38 mm de profundidade ao longo da diagonal da quina e furo de soquete de 9 mm de raio. Técnica declarada: subdivisao de uma malha polar, cada ponto levado à superfície da quina na reta da vista e recuado para dentro ao longo dela
  - `refletorLuzDeCantoDireita`: refletor em concha da luz de canto direita: capa de 2 mm em metal claro, a borda 7 mm para dentro do vão, 38 mm de profundidade ao longo da diagonal da quina e furo de soquete de 9 mm de raio. Técnica declarada: subdivisao de uma malha polar, cada ponto levado à superfície da quina na reta da vista e recuado para dentro ao longo dela
  - `lampadaLuzDeCantoEsquerda`: lâmpada da luz de canto esquerda: bulbo de 7 mm de raio e 26 de comprimento com flange, no furo da concha, com o eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 45 graus em y
  - `lampadaLuzDeCantoDireita`: lâmpada da luz de canto direita: bulbo de 7 mm de raio e 26 de comprimento com flange, no furo da concha, com o eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 45 graus em y
  - `piscaLateralEsquerdo`: lente do pisca lateral esquerdo, lisa, âmbar translúcida, recuada 3 mm, no paralama atrás da roda dianteira: pílula de 150 por 58 mm em z 1680 a 1830 e y 1011 a 1069, a ponta da frente mais baixa. Técnica declarada: aberturaPorContorno com lente, vista pelo eixo x ([1, 0, 0] na de +x, [-1, 0, 0] na de -x) e sentido +, pontas de raio 24; friso com aba; a aba e a lente são a mesma parte
  - `piscaLateralDireito`: lente do pisca lateral direito, lisa, âmbar translúcida, recuada 3 mm, no paralama atrás da roda dianteira: pílula de 150 por 58 mm em z 1680 a 1830 e y 1011 a 1069, a ponta da frente mais baixa. Técnica declarada: aberturaPorContorno com lente, vista pelo eixo x ([1, 0, 0] na de +x, [-1, 0, 0] na de -x) e sentido +, pontas de raio 24; friso com aba; a aba e a lente são a mesma parte
  - `refletorPiscaLateralEsquerdo`: refletor em concha do pisca lateral esquerdo: capa de 2 mm em metal claro, a borda 4 mm para dentro do vão e 22 mm de profundidade para dentro da chapa, com furo de soquete de 4,5 mm de raio. Técnica declarada: subdivisao de uma malha polar, a profundidade ao longo de x
  - `refletorPiscaLateralDireito`: refletor em concha do pisca lateral direito: capa de 2 mm em metal claro, a borda 4 mm para dentro do vão e 22 mm de profundidade para dentro da chapa, com furo de soquete de 4,5 mm de raio. Técnica declarada: subdivisao de uma malha polar, a profundidade ao longo de x
  - `lampadaPiscaLateralEsquerdo`: lâmpada do pisca lateral esquerdo: bulbo de 5 mm de raio e 20 de comprimento com flange, no furo da concha, com o eixo em x. Técnica declarada: lathe em torno de x
  - `lampadaPiscaLateralDireito`: lâmpada do pisca lateral direito: bulbo de 5 mm de raio e 20 de comprimento com flange, no furo da concha, com o eixo em x. Técnica declarada: lathe em torno de x
  - `lanternaFreioEsquerda`: faixa vermelha (freio), 35% da altura dentro, topo descendo para fora 40% dela, da lanterna esquerda (y 760 a 1240, de x 856, dobrando a quina e entrando 85 mm na lateral), 7 mm de chapa entre faixas; lente lisa translú…. Técnica declarada: aberturaPorContorno com lente na diagonal da quina ([1, 0, -1] em +x, [-1, 0, -1] em -x), um vão por faixa; friso com aba; aba e lente na mesma parte, cada uma no seu material
  - `lanternaReEsquerda`: faixa incolor (ré), 17% da altura, da lanterna esquerda (y 760 a 1240, de x 856, dobrando a quina e entrando 85 mm na lateral), 7 mm de chapa entre faixas; lente lisa translúcida recuada 3 mm. Técnica declarada: aberturaPorContorno com lente na diagonal da quina ([1, 0, -1] em +x, [-1, 0, -1] em -x), um vão por faixa; friso com aba; aba e lente na mesma parte, cada uma no seu material
  - `lanternaPiscaEsquerda`: faixa âmbar (pisca), 21% da altura, da lanterna esquerda (y 760 a 1240, de x 856, dobrando a quina e entrando 85 mm na lateral), 7 mm de chapa entre faixas; lente lisa translúcida recuada 3 mm. Técnica declarada: aberturaPorContorno com lente na diagonal da quina ([1, 0, -1] em +x, [-1, 0, -1] em -x), um vão por faixa; friso com aba; aba e lente na mesma parte, cada uma no seu material
  - `lanternaNeblinaEsquerda`: faixa vermelha (neblina), 23% da altura, cantos de baixo de raio 55, da lanterna esquerda (y 760 a 1240, de x 856, dobrando a quina e entrando 85 mm na lateral), 7 mm de chapa entre faixas; lente lisa translúcida recuad…. Técnica declarada: aberturaPorContorno com lente na diagonal da quina ([1, 0, -1] em +x, [-1, 0, -1] em -x), um vão por faixa; friso com aba; aba e lente na mesma parte, cada uma no seu material
  - `lanternaFreioDireita`: faixa vermelha (freio), 35% da altura dentro, topo descendo para fora 40% dela, da lanterna direita (y 760 a 1240, de x 856, dobrando a quina e entrando 85 mm na lateral), 7 mm de chapa entre faixas; lente lisa translúc…. Técnica declarada: aberturaPorContorno com lente na diagonal da quina ([1, 0, -1] em +x, [-1, 0, -1] em -x), um vão por faixa; friso com aba; aba e lente na mesma parte, cada uma no seu material
  - `lanternaReDireita`: faixa incolor (ré), 17% da altura, da lanterna direita (y 760 a 1240, de x 856, dobrando a quina e entrando 85 mm na lateral), 7 mm de chapa entre faixas; lente lisa translúcida recuada 3 mm. Técnica declarada: aberturaPorContorno com lente na diagonal da quina ([1, 0, -1] em +x, [-1, 0, -1] em -x), um vão por faixa; friso com aba; aba e lente na mesma parte, cada uma no seu material
  - `lanternaPiscaDireita`: faixa âmbar (pisca), 21% da altura, da lanterna direita (y 760 a 1240, de x 856, dobrando a quina e entrando 85 mm na lateral), 7 mm de chapa entre faixas; lente lisa translúcida recuada 3 mm. Técnica declarada: aberturaPorContorno com lente na diagonal da quina ([1, 0, -1] em +x, [-1, 0, -1] em -x), um vão por faixa; friso com aba; aba e lente na mesma parte, cada uma no seu material
  - `lanternaNeblinaDireita`: faixa vermelha (neblina), 23% da altura, cantos de baixo de raio 55, da lanterna direita (y 760 a 1240, de x 856, dobrando a quina e entrando 85 mm na lateral), 7 mm de chapa entre faixas; lente lisa translúcida recuada…. Técnica declarada: aberturaPorContorno com lente na diagonal da quina ([1, 0, -1] em +x, [-1, 0, -1] em -x), um vão por faixa; friso com aba; aba e lente na mesma parte, cada uma no seu material
  - `refletorLanternaEsquerda`: refletor da lanterna esquerda: capa única de 2 mm em metal claro, quatro conchas na vertical, uma atrás de cada faixa, de fundo plano e 100 mm de profundidade, separadas por paredes rente à lente. Técnica declarada: subdivisao de quatro malhas polares ligadas por faixas de quadriláteros nas bordas que se defrontam, levadas à quina de trás e recuadas na diagonal; o direito é o espelho
  - `refletorLanternaDireita`: refletor da lanterna direita: capa única de 2 mm em metal claro, quatro conchas na vertical, uma atrás de cada faixa, de fundo plano e 100 mm de profundidade, separadas por paredes rente à lente. Técnica declarada: subdivisao de quatro malhas polares ligadas por faixas de quadriláteros nas bordas que se defrontam, levadas à quina de trás e recuadas na diagonal; o direito é o espelho
  - `lampadaLanternaFreioEsquerda`: lâmpada da faixa de freio da lanterna esquerda: bulbo de 6 mm de raio e 30 de comprimento com flange, no furo do centro da concha, eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 135 graus em y (-135 na direita)
  - `lampadaLanternaReEsquerda`: lâmpada da faixa de ré da lanterna esquerda: bulbo de 6 mm de raio e 30 de comprimento com flange, no furo do centro da concha, eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 135 graus em y (-135 na direita)
  - `lampadaLanternaPiscaEsquerda`: lâmpada da faixa de pisca da lanterna esquerda: bulbo de 6 mm de raio e 30 de comprimento com flange, no furo do centro da concha, eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 135 graus em y (-135 na direita)
  - `lampadaLanternaNeblinaEsquerda`: lâmpada da faixa de neblina da lanterna esquerda: bulbo de 6 mm de raio e 30 de comprimento com flange, no furo do centro da concha, eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 135 graus em y (-135 na direita)
  - `lampadaLanternaFreioDireita`: lâmpada da faixa de freio da lanterna direita: bulbo de 6 mm de raio e 30 de comprimento com flange, no furo do centro da concha, eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 135 graus em y (-135 na direita)
  - `lampadaLanternaReDireita`: lâmpada da faixa de ré da lanterna direita: bulbo de 6 mm de raio e 30 de comprimento com flange, no furo do centro da concha, eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 135 graus em y (-135 na direita)
  - `lampadaLanternaPiscaDireita`: lâmpada da faixa de pisca da lanterna direita: bulbo de 6 mm de raio e 30 de comprimento com flange, no furo do centro da concha, eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 135 graus em y (-135 na direita)
  - `lampadaLanternaNeblinaDireita`: lâmpada da faixa de neblina da lanterna direita: bulbo de 6 mm de raio e 30 de comprimento com flange, no furo do centro da concha, eixo na diagonal da quina. Técnica declarada: lathe em torno de z, girado 135 graus em y (-135 na direita)
  - `luzDeFreio`: luz de freio alta no meio, sobre as portas traseiras, na quina curva da traseira para o teto: de x -190 a 190 e de y 2429 a 2467, cerca de 370 por 55 mm, lente vermelha opaca rente de 4 mm e a aba do vão dobrada para de…. Técnica declarada: subdivisao das faces que o vão tirou da chapa, com a volta recuada 5,5 mm pela superfície, e friso com aba sobre a borda do vão
  - `pisoInterior`: piso de 20 mm de y 735,5 a 755,5, 1976 mm de largura de z -2655 a 1740 com cantos de raio 90, assentado no topo dos forros dos arcos e a 10 mm da chapa dos dois lados. Técnica declarada: extrusao de um retângulo de cantos redondos em y
  - `divisoria`: divisória de 30 mm em z 560, entre a cabine e a carga: a seção de dentro da chapa recuada 28 mm, de lado a lado e do piso ao teto, sem janela. Técnica declarada: extrusao em z da seção de dentro (lateral, ombro e teto) derivada do perfil da chapa
  - `bancoMotorista`: banco do motorista, no lado esquerdo (+x) da cabine, volume em L de 540 mm de largura em x 130 a 670: assento até 1190 e encosto até 1790 de z 650 a 770, com 520 mm de profundidade, cantos chanfrados, no piso. Técnica declarada: extrusao em x do perfil em L com os cantos chanfrados
  - `bancoPassageiro`: banco do passageiro, no lado direito da cabine, volume em L de 540 mm de largura em x -670 a -130: assento até 1190 e encosto até 1790 de z 650 a 770, com 520 mm de profundidade, cantos chanfrados, no piso. Técnica declarada: extrusao em x do perfil em L com os cantos chanfrados
  - `painel`: painel da cabine sob o pé do para-brisa, de 1700 mm de largura e z 1470 a 1735, até 1400 de altura com a testa junto ao vidro, a face de baixo recuada e os cantos chanfrados, no piso. Técnica declarada: extrusao em x do perfil lateral com os cantos chanfrados
  - `pneuDianteiroEsquerdo`: pneu 235/65 aro 16 da roda dianteiro esquerdo: 710 mm de diâmetro e 235 de largura, pneumático com bojo no flanco e ombro arredondado, na bitola de 1730 e no eixo dianteiro, apoiado no chão. Técnica declarada: família roda-pneu, perfil furgao-235-65-r16: lathe em torno de x, 112 lados, ombro em arco de três segmentos, quatro sulcos subtraídos da banda, sombreamento liso de 35 graus, banda e flanco cada um no seu material com relevo
  - `aroDianteiroEsquerdo`: barril de aço do aro de 16 polegadas, de 3,6 mm de parede e 70% da largura do pneu, que a banda abraça. Técnica declarada: família roda-pneu: lathe em torno de x de um tubo
  - `cuboDianteiroEsquerdo`: cubo da roda de chapa, com o furo central de 71 mm e a volta de 5 furos de fixação de 20 mm no círculo de 118. Técnica declarada: família roda-pneu: lathe do anel menos o furo central e os cinco furos repetidos em volta do eixo
  - `discoDianteiroEsquerdo`: chapa de aço da roda de 16 polegadas, de 6 mm, do cubo ao aro, deslocada para fora, com a volta de 5 furos de ventilação de 50 mm no círculo de 277. Técnica declarada: família roda-pneu: lathe em torno de x de um anel, tipo 0, menos os cinco furos de ventilação repetidos em volta do eixo
  - `pneuDianteiroDireito`: pneu 235/65 aro 16 da roda dianteiro direito: 710 mm de diâmetro e 235 de largura, pneumático com bojo no flanco e ombro arredondado, na bitola de 1730 e no eixo dianteiro, apoiado no chão. Técnica declarada: família roda-pneu, perfil furgao-235-65-r16: lathe em torno de x, 112 lados, ombro em arco de três segmentos, quatro sulcos subtraídos da banda, sombreamento liso de 35 graus, banda e flanco cada um no seu material com relevo
  - `aroDianteiroDireito`: barril de aço do aro de 16 polegadas, de 3,6 mm de parede e 70% da largura do pneu, que a banda abraça. Técnica declarada: família roda-pneu: lathe em torno de x de um tubo
  - `cuboDianteiroDireito`: cubo da roda de chapa, com o furo central de 71 mm e a volta de 5 furos de fixação de 20 mm no círculo de 118. Técnica declarada: família roda-pneu: lathe do anel menos o furo central e os cinco furos repetidos em volta do eixo
  - `discoDianteiroDireito`: chapa de aço da roda de 16 polegadas, de 6 mm, do cubo ao aro, deslocada para fora, com a volta de 5 furos de ventilação de 50 mm no círculo de 277. Técnica declarada: família roda-pneu: lathe em torno de x de um anel, tipo 0, menos os cinco furos de ventilação repetidos em volta do eixo
  - `pneuTraseiroEsquerdo`: pneu 235/65 aro 16 da roda traseiro esquerdo: 710 mm de diâmetro e 235 de largura, pneumático com bojo no flanco e ombro arredondado, na bitola de 1730 e no eixo traseiro, apoiado no chão. Técnica declarada: família roda-pneu, perfil furgao-235-65-r16: lathe em torno de x, 112 lados, ombro em arco de três segmentos, quatro sulcos subtraídos da banda, sombreamento liso de 35 graus, banda e flanco cada um no seu material com relevo
  - `aroTraseiroEsquerdo`: barril de aço do aro de 16 polegadas, de 3,6 mm de parede e 70% da largura do pneu, que a banda abraça. Técnica declarada: família roda-pneu: lathe em torno de x de um tubo
  - `cuboTraseiroEsquerdo`: cubo da roda de chapa, com o furo central de 71 mm e a volta de 5 furos de fixação de 20 mm no círculo de 118. Técnica declarada: família roda-pneu: lathe do anel menos o furo central e os cinco furos repetidos em volta do eixo
  - `discoTraseiroEsquerdo`: chapa de aço da roda de 16 polegadas, de 6 mm, do cubo ao aro, deslocada para fora, com a volta de 5 furos de ventilação de 50 mm no círculo de 277. Técnica declarada: família roda-pneu: lathe em torno de x de um anel, tipo 0, menos os cinco furos de ventilação repetidos em volta do eixo
  - `pneuTraseiroDireito`: pneu 235/65 aro 16 da roda traseiro direito: 710 mm de diâmetro e 235 de largura, pneumático com bojo no flanco e ombro arredondado, na bitola de 1730 e no eixo traseiro, apoiado no chão. Técnica declarada: família roda-pneu, perfil furgao-235-65-r16: lathe em torno de x, 112 lados, ombro em arco de três segmentos, quatro sulcos subtraídos da banda, sombreamento liso de 35 graus, banda e flanco cada um no seu material com relevo
  - `aroTraseiroDireito`: barril de aço do aro de 16 polegadas, de 3,6 mm de parede e 70% da largura do pneu, que a banda abraça. Técnica declarada: família roda-pneu: lathe em torno de x de um tubo
  - `cuboTraseiroDireito`: cubo da roda de chapa, com o furo central de 71 mm e a volta de 5 furos de fixação de 20 mm no círculo de 118. Técnica declarada: família roda-pneu: lathe do anel menos o furo central e os cinco furos repetidos em volta do eixo
  - `discoTraseiroDireito`: chapa de aço da roda de 16 polegadas, de 6 mm, do cubo ao aro, deslocada para fora, com a volta de 5 furos de ventilação de 50 mm no círculo de 277. Técnica declarada: família roda-pneu: lathe em torno de x de um anel, tipo 0, menos os cinco furos de ventilação repetidos em volta do eixo
  - `antenaPe`: pé da antena: gota baixa de 120 por 60 mm e 35 mm de altura, fina na frente, inclinada como o teto, no meio do teto (x 0) a 60 mm da borda do vão do para-brisa, com a base assentada na curva do teto sem vão. Técnica declarada: loft de seções em superelipse (16 lados) de fundo achatado, com pontas fechadas, girado pela inclinação do teto e com a base entrando 1,7 mm na chapa de 2 mm; sombreamento liso de 40 graus
  - `antenaHaste`: haste da antena: 300 mm acima do pé, afinando de 8 mm de diâmetro na base para 4 na ponta, inclinada 10 graus para trás da vertical, nascendo dentro da seção mais alta do pé. Técnica declarada: lathe de 12 lados de um perfil reto (cone) com a base 10 mm dentro do pé, girada 10 graus em x; plástico preto liso
  - `macanetaCabineEsquerda`: alça horizontal de 180 por 40 mm, a 70 mm da borda da porta que abre (na da cabine, a 160 mm da traseira), a 1293 mm de altura, em U com dois pés de 18 mm a 70 mm do meio da alça, a 15 mm da porta, de plástico preto. Técnica declarada: extrusão de um perfil em U de 14 pontos (barra de 7 mm de espessura com os cantos de fora chanfrados em 4 mm e dois pés), pela altura de 40 mm; os pés entram 1,5 mm na chapa
  - `macanetaCabineDireita`: alça horizontal de 180 por 40 mm, a 70 mm da borda da porta que abre (na da cabine, a 160 mm da traseira), a 1293 mm de altura, em U com dois pés de 18 mm a 70 mm do meio da alça, a 15 mm da porta, de plástico preto. Técnica declarada: extrusão de um perfil em U de 14 pontos (barra de 7 mm de espessura com os cantos de fora chanfrados em 4 mm e dois pés), pela altura de 40 mm; os pés entram 1,5 mm na chapa
  - `macanetaCorrer`: alça horizontal de 180 por 40 mm, a 70 mm da borda da porta que abre (na da cabine, a 160 mm da traseira), a 1060 mm de altura, em U com dois pés de 18 mm a 70 mm do meio da alça, a 15 mm da porta, de plástico preto. Técnica declarada: extrusão de um perfil em U de 14 pontos (barra de 7 mm de espessura com os cantos de fora chanfrados em 4 mm e dois pés), pela altura de 40 mm; os pés entram 1,5 mm na chapa
  - `macanetaTraseiraEsquerda`: alça vertical de 180 por 40 mm, para a porta traseira, junto da borda do meio, a 70 mm dela, a 1060 mm de altura, em U com dois pés de 18 mm a 70 mm do meio da alça, a 15 mm da porta, de plástico preto. Técnica declarada: extrusão de um perfil em U de 14 pontos (barra de 7 mm de espessura com os cantos de fora chanfrados em 4 mm e dois pés), pela altura de 40 mm; os pés entram 1,5 mm na chapa
  - `macanetaTraseiraDireita`: alça vertical de 180 por 40 mm, para a porta traseira, junto da borda do meio, a 70 mm dela, a 1060 mm de altura, em U com dois pés de 18 mm a 70 mm do meio da alça, a 15 mm da porta, de plástico preto. Técnica declarada: extrusão de um perfil em U de 14 pontos (barra de 7 mm de espessura com os cantos de fora chanfrados em 4 mm e dois pés), pela altura de 40 mm; os pés entram 1,5 mm na chapa
  - `placaMacanetaCabineEsquerda`: placa rasa em anel em volta da alça, de 226 por 86 mm por fora e 210 por 70 mm por dentro, 5 mm acima da chapa, da cor da lataria: faz de conta o rebaixo da chapa, que abrir na carroceria mudaria a malha dela. Técnica declarada: extrusão de um retângulo de cantos chanfrados com um furo retangular, entrando 1,5 mm na chapa
  - `placaMacanetaCabineDireita`: placa rasa em anel em volta da alça, de 226 por 86 mm por fora e 210 por 70 mm por dentro, 5 mm acima da chapa, da cor da lataria: faz de conta o rebaixo da chapa, que abrir na carroceria mudaria a malha dela. Técnica declarada: extrusão de um retângulo de cantos chanfrados com um furo retangular, entrando 1,5 mm na chapa
  - `placaMacanetaCorrer`: placa rasa em anel em volta da alça, de 226 por 86 mm por fora e 210 por 70 mm por dentro, 5 mm acima da chapa, da cor da lataria: faz de conta o rebaixo da chapa, que abrir na carroceria mudaria a malha dela. Técnica declarada: extrusão de um retângulo de cantos chanfrados com um furo retangular, entrando 1,5 mm na chapa
  - `placaMacanetaTraseiraEsquerda`: placa rasa em anel em volta da alça, de 226 por 86 mm por fora e 210 por 70 mm por dentro, 5 mm acima da chapa, da cor da lataria: faz de conta o rebaixo da chapa, que abrir na carroceria mudaria a malha dela. Técnica declarada: extrusão de um retângulo de cantos chanfrados com um furo retangular, entrando 1,5 mm na chapa
  - `placaMacanetaTraseiraDireita`: placa rasa em anel em volta da alça, de 226 por 86 mm por fora e 210 por 70 mm por dentro, 5 mm acima da chapa, da cor da lataria: faz de conta o rebaixo da chapa, que abrir na carroceria mudaria a malha dela. Técnica declarada: extrusão de um retângulo de cantos chanfrados com um furo retangular, entrando 1,5 mm na chapa
  - `ponteiraEscapamento`: ponteira de escapamento: tubo reto de 55 mm de diâmetro e 3 de parede, 155 mm, sob o para-choque traseiro no lado esquerdo (x 180), encostado no fundo dele, com a boca 50 mm atrás da face dele. Técnica declarada: extrusão em z de um círculo com furo circular (24 lados), topo entrando 1 mm no fundo do para-choque; aço escuro
- Critérios de reprovação:
  - a silhueta lateral, frontal ou de cima se afasta da prancha cotada mais de 15 mm em média ou 40 mm em algum ponto, medida com os cristais e as borrachas
  - a frente não segue a prancha ajustada: boca do capô fora de 1100, pé do para-brisa fora de 1480, topo fora de 2110, ou a curva do teto sem os dois raios tangentes (1290 e 405) chegando ao teto plano em z 770
  - o para-brisa não envolve as quinas: borda de cima ou de baixo reta na frontal, ou coluna de chapa diferente de cerca de 100 mm por lado, ou a ponta que não dobra pela quina
  - um canto de vão de vidro aparece vivo na luz rasante, em degrau ou em aresta, em vez de arredondado
  - uma fresta de porta não fecha a volta, muda de largura ao longo dela ou sai da linha da prancha
  - falta uma das cinco portas, ou a de correr aparece também do lado esquerdo
  - a aba de um vão de vidro não cobre a borda inteira, ou a borracha não cobre a junta inteira do cristal (15 mm sobre a chapa e 10 sobre o cristal; 12 e 8 na cabine), tem degrau ou dente no canto, sobe mais de 4 mm ou não é escura
  - falta cristal no para-brisa, nas portas da cabine ou nas portas traseiras, ou há vidro no compartimento de carga nas laterais
  - algum vão deixa ver o oco do furgão: por um cristal aparece o vazio, e não o painel, os bancos, a divisória ou o piso
  - o cristal fica saliente ou afundado em relação à lataria além da borracha (mais de 1 mm na luz rasante), ou deixa fresta aberta entre a borda do vão e o cristal que a borracha não cubra
  - falta o piso, a divisória, um dos dois bancos ou o painel, ou algum deles atravessa a chapa, a aba de um vão, um forro, o pneu ou outro volume do interior, ou fica a menos de 10 mm da chapa sem ser o apoio declarado
  - o vinco de cintura ou as nervuras do teto não aparecem na luz rasante, ou aparecem fortes como degrau
  - a aba de um arco sobra solta da lateral ou não acompanha o arco inteiro
  - a lateral não é vertical até o vinco de cintura e inclinada 3,9 graus acima dele, ou um sulco do teto não cabe no teto de ±650
  - a borda de fora de uma porta traseira não é vertical nem rente à lanterna, ou o topo dela passa de 2320, ou os cantos de cima dela não são redondos, ou a janela dela não é um retângulo de bordas paralelas às da porta
  - a luz rasante ou a curvatura mostram amassado, ondulação ou serrilhado que a forma não pede, fora das frestas, dos vãos e dos vincos, nem na fresta da porta da cabine junto ao arco dianteiro
  - um pneu não toca o chão, ou toca ou atravessa o arco da roda, a lateral ou o forro do arco
  - a roda não é a da família roda-pneu no pneu 235/65 aro 16 (710 mm de diâmetro, 235 de largura, com bojo e ombro) numa roda de chapa de aço de 16 polegadas com 5 parafusos, ou não fica na bitola de 1730 e nos eixos da prancha
  - o forro de um arco falta, deixa ver o oco do carro pelo arco, não é escuro, fica a menos de 20 mm ou a mais de 30 mm do pneu em algum ponto, ou não encosta na chapa em volta da boca
  - o alargamento de um arco não cobre o pneu com folga visível, na vista de cima ou na frontal, ou o forro passa para fora da boca do arco
  - a grade não é um vão escuro de lente recuada com três barras horizontais retas e cantos de cima redondos, ou deixa fresta aberta contra o para-choque
  - o farol não é o trapézio com o lado de dentro vertical e o de fora inclinado, lente lisa transparente e incolor e aro cinza escuro de largura constante em volta
  - o farol não tem duas conchas cromadas lado a lado (baixo de 84 mm de raio, alto de 78), cada uma com a lâmpada na ponta do soquete, e o copinho da posição embaixo e fora; uma atravessa a lente ou a outra, ou o cromo sai preto
  - a luz de canto não encosta no farol pelo lado inclinado, por uma fresta, nem dobra a quina; falta o pisca lateral âmbar em pílula atrás da roda dianteira, ou uma luz da frente sem refletor em concha e lâmpada
  - o refletor ou a lâmpada de uma luz da frente atravessa a chapa, o capô, o forro do arco ou outra luz
  - alguma peça fica solta no ar ou atravessa outra sem motivo
  - o lado esquerdo e o direito diferem fora da porta de correr
  - aparece marca, logotipo ou nome de fabricante
  - a saia ou um para-choque não é plástico escuro por fora da chapa com a seção da prancha: saia de 299 a 463 saindo 20, dianteiro saindo 50 em duas alturas, traseiro saindo 110 com o degrau plano em 580
  - a saia não é cortada pelas frestas: cada porta deve levar o seu trecho de 383 a 463, e ficam presos os 299 a 377 sob as portas e os trechos entre as portas e os arcos, sem trecho preso de 10 mm junto à fresta do arco dianteiro
  - a moldura não é do plástico preto da saia e dos para-choques, marca linha na borda de fora (volta à chapa de repente), diminui a boca, não dobra 10 mm para dentro do arco, passa menos de 2 mm acima da aba, ou desce abaixo da ponta vizinha
  - o alargamento não tem 150 de largura e 30 de saída nos quatro arcos, em volta toda, ou não segue na saia e nos para-choques, com a mesma saída, abaixo das pontas até 299
  - a continuação escura do alargamento marca emenda com a saia ou com o para-choque, ou há linhas de fresta, emenda de peça ou de cor a menos de 30 mm uma da outra fora dos encontros
  - a fresta da porta da cabine não corre na borda de fora do alargamento (raio 570, 150 mm da boca) ou corta o alargamento
  - a porta da cabine não tem a borda de trás em z 622, o topo em y 2035 e a frente descendo paralela ao para-brisa, 90 mm atrás dele, até y 1335 e dali vertical em z 1660 até a costura do arco (±30), ou tem degrau na frente
  - o canto de cima da frente da porta da cabine é vivo, e não uma curva aberta de uns 70 mm, ou o topo dela não deixa 75 mm de faixa de teto acima, em 2035
  - a janela da cabine não é um vão só com borracha contínua de uns 20 mm em volta e a coluninha de uns 25 mm como barra preta dela (z 1217 no alto, 1268 no pé), ou há chapa ou tira azul entre a borracha e o vidro ou a base preta
  - o vidro grande não tem largura sobre altura de 0,85 (±0,1), ou a borda de trás dele não é inclinada com o pé mais à frente (z 820 e 747), ou o canto de baixo de trás é vivo, ou a base dele não é reta e desce para a frente até y 1338
  - o alto do triângulo tem trecho reto, em vez de virar logo em cima da coluninha para a descida paralela ao para-brisa, ou a frente não fica 150 mm atrás, ou a base não é mais deitada que a do vidro grande, ou a ponta sai de z 1692 e y 1324
  - a metade da frente do triângulo é vidro, e não a peça preta, ou a borda de trás dela não é vertical em z 1486 (±30), ou a de frente não abre embaixo, ou a fresta da porta não entra por baixo dela e sai pela base
  - a maçaneta da porta da cabine não fica logo abaixo do canto de trás do vidro grande, uns 140 mm abaixo da base dele (z 802 a 986, y 1277 a 1309, ±30)
  - falta a faixa recuada da entrada de ar ou o lugar da placa no para-choque dianteiro, ou o lugar da placa no traseiro
  - o plástico ou a moldura toca ou atravessa o pneu, a saia ou o para-choque toca a aba do arco, ou a silhueta com eles passa de 5560 por 2100 mm
  - a antena flutua sobre o teto, atravessa a chapa por dentro, fica fora do meio do teto ou longe da borda do para-brisa, ou a haste não é fina e quase em pé, inclinada para trás
  - falta uma maçaneta nas portas da cabine, na de correr ou nas duas traseiras, ou uma fica longe da borda da porta que abre, fora da altura dela (1060 mm, ou 1293 na porta da cabine), flutua ou atravessa a porta
  - um retrovisor não é a carcaça de 200 por 350 com frente plana de borda de 12, dois espelhos rebaixados e a lente do pisca no canto de baixo de fora, ou a carcaça fica solta: os braços em colchete não a prendem ao relevo
  - os braços ou o relevo de um retrovisor saem da base preta triangular, ou há fresta entre o relevo e a superfície dela, ou o retrovisor atravessa a porta, a janela, a base ou o para-brisa
  - os retrovisores não são espelhados nos dois lados, ou só a carcaça e os braços passam da largura de 2040 mm da carroceria (que é sem retrovisores), ou a carroceria passa dela
  - a ponteira não sai sob o para-choque traseiro do lado esquerdo, não encosta no fundo dele, fica na frente da face dele ou flutua

### Operações

Passos da receita: 739. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `saiaPresaEsquerda` | subdivisao ×1, parte ×1, material ×1 |
| `saiaPortaCabineEsquerda` | subdivisao ×1, parte ×1, material ×1 |
| `saiaPresaDireita` | subdivisao ×1, parte ×1, material ×1 |
| `saiaPortaCorrer` | subdivisao ×1, parte ×1, material ×1 |
| `saiaPortaCabineDireita` | subdivisao ×1, parte ×1, material ×1 |
| `molduraArcoDianteiroEsquerdo` | subdivisao ×1, parte ×1, material ×1 |
| `molduraArcoDianteiroDireito` | subdivisao ×1, parte ×1, material ×1 |
| `molduraArcoTraseiroEsquerdo` | subdivisao ×1, parte ×1, material ×1 |
| `molduraArcoTraseiroDireito` | subdivisao ×1, parte ×1, material ×1 |
| `forroArcoDianteiroEsquerdo` | subdivisao ×1, parte ×1, material ×1 |
| `forroArcoDianteiroDireito` | subdivisao ×1, parte ×1, material ×1 |
| `forroArcoTraseiroEsquerdo` | subdivisao ×1, parte ×1, material ×1 |
| `forroArcoTraseiroDireito` | subdivisao ×1, parte ×1, material ×1 |
| `parachoqueDianteiro` | subdivisao ×1, parte ×1, material ×1 |
| `parachoqueTraseiro` | subdivisao ×1, parte ×1, material ×1 |
| `baseRetrovisorEsquerda` | subdivisao ×1, parte ×1, material ×1 |
| `baseRetrovisorDireita` | subdivisao ×1, parte ×1, material ×1 |
| `colunaJanelaEsquerda` | subdivisao ×1, parte ×1, material ×1 |
| `colunaJanelaDireita` | subdivisao ×1, parte ×1, material ×1 |
| `abaVaoParaBrisa` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `abaVaoPortaTraseiraEsquerda` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `abaVaoPortaTraseiraDireita` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `vidroParaBrisa` | subdivisao ×1, parte ×1, material ×1 |
| `vidroPortaTraseiraEsquerda` | subdivisao ×1, parte ×1, material ×1 |
| `vidroPortaTraseiraDireita` | subdivisao ×1, parte ×1, material ×1 |
| `borrachaParaBrisa` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `borrachaPortaTraseiraEsquerda` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `borrachaPortaTraseiraDireita` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `luzDeFreio` | subdivisao ×2, friso ×1, parte ×2, material ×2 |
| `abaVaoPortaCabineEsquerda` | subdivisao ×1, aberturaPorContorno ×1, friso ×1, parte ×1, material ×2 |
| `vidroPortaCabineEsquerda` | subdivisao ×1, aberturaPorContorno ×1, parte ×1, material ×1 |
| `borrachaPortaCabineEsquerda` | subdivisao ×1, aberturaPorContorno ×1, material ×2, friso ×1, parte ×1 |
| `abaVaoPortaCabineDireita` | subdivisao ×1, aberturaPorContorno ×2, material ×3, friso ×1, parte ×1 |
| `vidroPortaCabineDireita` | subdivisao ×1, aberturaPorContorno ×2, material ×2, parte ×1 |
| `borrachaPortaCabineDireita` | subdivisao ×1, aberturaPorContorno ×2, material ×3, friso ×1, parte ×1 |
| `farolEsquerdo` | subdivisao ×1, aberturaPorContorno ×3, material ×4, friso ×1, parte ×2 |
| `aroFarolEsquerdo` | subdivisao ×1, aberturaPorContorno ×3, material ×4, friso ×1, parte ×1 |
| `farolDireito` | subdivisao ×1, aberturaPorContorno ×4, material ×5, friso ×1, parte ×2 |
| `aroFarolDireito` | subdivisao ×1, aberturaPorContorno ×4, material ×5, friso ×1, parte ×1 |
| `luzDeCantoEsquerda` | subdivisao ×1, aberturaPorContorno ×5, material ×6, friso ×1, parte ×2 |
| `luzDeCantoDireita` | subdivisao ×1, aberturaPorContorno ×6, material ×7, friso ×1, parte ×2 |
| `piscaLateralEsquerdo` | subdivisao ×1, aberturaPorContorno ×7, material ×8, friso ×1, parte ×2 |
| `piscaLateralDireito` | subdivisao ×1, aberturaPorContorno ×8, material ×9, friso ×1, parte ×2 |
| `refletorLuzDeCantoEsquerda` | subdivisao ×1, parte ×1, material ×1 |
| `refletorLuzDeCantoDireita` | subdivisao ×1, parte ×1, material ×1 |
| `refletorPiscaLateralEsquerdo` | subdivisao ×1, parte ×1, material ×1 |
| `refletorPiscaLateralDireito` | subdivisao ×1, parte ×1, material ×1 |
| `refletorLanternaEsquerda` | subdivisao ×1, parte ×1, material ×1 |
| `refletorLanternaDireita` | subdivisao ×1, parte ×1, material ×1 |
| `lampadaLuzDeCantoEsquerda` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLuzDeCantoDireita` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaPiscaLateralEsquerdo` | lathe ×1, parte ×1, material ×1 |
| `lampadaPiscaLateralDireito` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLanternaFreioEsquerda` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLanternaFreioDireita` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLanternaReEsquerda` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLanternaReDireita` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLanternaPiscaEsquerda` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLanternaPiscaDireita` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLanternaNeblinaEsquerda` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadaLanternaNeblinaDireita` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `refletorFarolBaixoEsquerdo` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadasFarolEsquerdo` | lathe ×6, rotaciona ×9, parte ×6, material ×6 |
| `refletorFarolAltoEsquerdo` | lathe ×1, rotaciona ×2, parte ×1, material ×1 |
| `copoPosicaoFarolEsquerdo` | lathe ×3, rotaciona ×6, parte ×3, material ×3 |
| `refletorFarolBaixoDireito` | lathe ×1, rotaciona ×1, parte ×1, material ×1 |
| `lampadasFarolDireito` | lathe ×6, rotaciona ×9, parte ×6, material ×6 |
| `refletorFarolAltoDireito` | lathe ×1, rotaciona ×2, parte ×1, material ×1 |
| `copoPosicaoFarolDireito` | lathe ×3, rotaciona ×6, parte ×3, material ×3 |
| `carcacaFarolEsquerdo` | extrusao ×1, rotaciona ×1, parte ×3, material ×3, subdivisao ×2 |
| `carcacaFarolDireito` | extrusao ×1, rotaciona ×1, parte ×3, material ×3, subdivisao ×2 |
| `grade` | subdivisao ×1, aberturaPorContorno ×9, material ×13, friso ×1, transladar ×1, parte ×5, extrusao ×3 |
| `lanternaFreioEsquerda` | subdivisao ×1, aberturaPorContorno ×10, material ×11, transladar ×1, friso ×1, parte ×2 |
| `lanternaReEsquerda` | subdivisao ×1, aberturaPorContorno ×11, material ×12, transladar ×1, friso ×1, parte ×2 |
| `lanternaPiscaEsquerda` | subdivisao ×1, aberturaPorContorno ×12, material ×13, transladar ×1, friso ×1, parte ×2 |
| `lanternaNeblinaEsquerda` | subdivisao ×1, aberturaPorContorno ×13, material ×14, transladar ×1, friso ×1, parte ×2 |
| `lanternaFreioDireita` | subdivisao ×1, aberturaPorContorno ×14, material ×15, transladar ×1, friso ×1, parte ×2 |
| `lanternaReDireita` | subdivisao ×1, aberturaPorContorno ×15, material ×16, transladar ×1, friso ×1, parte ×2 |
| `lanternaPiscaDireita` | subdivisao ×1, aberturaPorContorno ×16, material ×17, transladar ×1, friso ×1, parte ×2 |
| `lanternaNeblinaDireita` | subdivisao ×1, aberturaPorContorno ×17, material ×19, transladar ×1, friso ×1, parte ×2 |
| `carroceria` | subdivisao ×1, aberturaPorContorno ×17, material ×18, transladar ×1, parte ×1 |
| `pisoInterior` | extrusao ×1, parte ×1, material ×1 |
| `divisoria` | extrusao ×1, parte ×1, material ×1 |
| `bancoMotorista` | extrusao ×1, parte ×1, material ×1 |
| `bancoPassageiro` | extrusao ×1, parte ×1, material ×1 |
| `painel` | extrusao ×1, parte ×1, material ×1 |
| `abaArcoDianteiroEsquerdo` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `abaArcoDianteiroDireito` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `abaArcoTraseiroEsquerdo` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `abaArcoTraseiroDireito` | subdivisao ×1, friso ×1, parte ×1, material ×1 |
| `pneuDianteiroEsquerdo` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×7, solido ×1, transladar ×1, liso ×1 |
| `aroDianteiroEsquerdo` | lathe ×1, parte ×1, material ×1, solido ×1, transladar ×1, liso ×1 |
| `cuboDianteiroEsquerdo` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, transladar ×1, liso ×1 |
| `discoDianteiroEsquerdo` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, transladar ×1, liso ×1 |
| `pneuDianteiroDireito` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×7, solido ×1, rotaciona ×1, transladar ×1, liso ×1 |
| `aroDianteiroDireito` | lathe ×1, parte ×1, material ×1, solido ×1, rotaciona ×1, transladar ×1, liso ×1 |
| `cuboDianteiroDireito` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, rotaciona ×1, transladar ×1, liso ×1 |
| `discoDianteiroDireito` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, rotaciona ×1, transladar ×1, liso ×1 |
| `pneuTraseiroEsquerdo` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×7, solido ×1, transladar ×1, liso ×1 |
| `aroTraseiroEsquerdo` | lathe ×1, parte ×1, material ×1, solido ×1, transladar ×1, liso ×1 |
| `cuboTraseiroEsquerdo` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, transladar ×1, liso ×1 |
| `discoTraseiroEsquerdo` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, transladar ×1, liso ×1 |
| `pneuTraseiroDireito` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×7, solido ×1, rotaciona ×1, transladar ×1, liso ×1 |
| `aroTraseiroDireito` | lathe ×1, parte ×1, material ×1, solido ×1, rotaciona ×1, transladar ×1, liso ×1 |
| `cuboTraseiroDireito` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, rotaciona ×1, transladar ×1, liso ×1 |
| `discoTraseiroDireito` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, rotaciona ×1, transladar ×1, liso ×1 |
| `antenaPe` | loft ×1, rotaciona ×1, transladar ×1, parte ×1, material ×1, liso ×1 |
| `antenaHaste` | lathe ×1, rotaciona ×1, transladar ×1, parte ×1, material ×1, liso ×1 |
| `macanetaCabineEsquerda` | extrusao ×1, parte ×1, material ×1 |
| `placaMacanetaCabineEsquerda` | extrusao ×1, parte ×1, material ×1 |
| `macanetaCabineDireita` | extrusao ×1, parte ×1, material ×1 |
| `placaMacanetaCabineDireita` | extrusao ×1, parte ×1, material ×1 |
| `macanetaCorrer` | extrusao ×1, parte ×1, material ×1 |
| `placaMacanetaCorrer` | extrusao ×1, parte ×1, material ×1 |
| `macanetaTraseiraEsquerda` | extrusao ×1, parte ×1, material ×1 |
| `placaMacanetaTraseiraEsquerda` | extrusao ×1, parte ×1, material ×1 |
| `macanetaTraseiraDireita` | extrusao ×1, parte ×1, material ×1 |
| `placaMacanetaTraseiraDireita` | extrusao ×1, parte ×1, material ×1 |
| `ponteiraEscapamento` | extrusao ×1, parte ×1, material ×1, liso ×1 |
| `retrovisorEsquerdo` | loft ×2, extrusao ×5, cubo ×3, intersectar ×1, subtrair ×3, unir ×3, rotaciona ×2, limparLascas ×1, transladar ×2, parte ×1, material ×1, liso ×1 |
| `piscaRetrovisorEsquerdo` | loft ×1, cubo ×1, intersectar ×1, rotaciona ×2, limparLascas ×1, transladar ×2, parte ×1, material ×1 |
| `espelhoPlanoEsquerdo` | extrusao ×1, rotaciona ×2, transladar ×2, parte ×1, material ×1 |
| `espelhoConvexoEsquerdo` | extrusao ×1, rotaciona ×2, transladar ×2, parte ×1, material ×1 |
| `retrovisorDireito` | loft ×2, extrusao ×5, cubo ×3, intersectar ×1, subtrair ×3, unir ×3, rotaciona ×2, limparLascas ×1, transladar ×2, parte ×1, material ×1, liso ×1 |
| `piscaRetrovisorDireito` | loft ×1, cubo ×1, intersectar ×1, rotaciona ×2, limparLascas ×1, transladar ×2, parte ×1, material ×1 |
| `espelhoPlanoDireito` | extrusao ×1, rotaciona ×2, transladar ×2, parte ×1, material ×1 |
| `espelhoConvexoDireito` | extrusao ×1, rotaciona ×2, transladar ×2, parte ×1, material ×1 |

### Rodadas

| Rodada | Registrada | Medidas | Faces | Segundos da guarda | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | - | - | 8 | 4 | sem decisão gravada |
| 2 | sem data | passou | - | - | 8 | 4 | sem decisão gravada |
| 3 | sem data | passou | - | - | 7 | 8 | sem decisão gravada |
| 4 | sem data | passou | - | - | 8 | 2 | sem decisão gravada |
| 5 | sem data | passou | - | - | 8 | 4 | sem decisão gravada |
| 6 | sem data | passou | - | - | 8 | 2 | sem decisão gravada |
| 7 | sem data | passou | - | - | 7 | 7 | sem decisão gravada |
| 8 | sem data | passou | - | - | 8 | 4 | sem decisão gravada |
| 9 | sem data | passou | - | - | 8 | 4 | sem decisão gravada |
| 10 | sem data | passou | - | - | 7 | 3 | sem decisão gravada |
| 11 | sem data | passou | - | - | 8 | 4 | sem decisão gravada |
| 12 | sem data | passou | - | - | 8 | 4 | sem decisão gravada |
| 13 | sem data | passou | - | - | 7 | 5 | sem decisão gravada |
| 14 | sem data | passou | - | - | 6 | 4 | sem decisão gravada |
| 15 | sem data | passou | - | - | 7 | 3 | sem decisão gravada |
| 16 | sem data | passou | - | - | 8 | 3 | sem decisão gravada |
| 17 | sem data | passou | - | - | 8 | 2 | sem decisão gravada |
| 18 | sem data | passou | - | - | 8 | 3 | sem decisão gravada |
| 19 | sem data | passou | - | - | 7 | 1 | sem decisão gravada |
| 20 | sem data | passou | - | - | 8 | 2 | sem decisão gravada |
| 21 | sem data | passou | - | - | 7 | 5 | sem decisão gravada |
| 22 | sem data | passou | - | - | 7 | 5 | sem decisão gravada |
| 23 | 2026-11-30 | passou | 261195 | 70.98 (cache: recomeçou do passo 739 de 739) | sem veredito | - | a pessoa, 2026-11-30: "Aprovo sim" (forma do copo de posição do farol com 48 lados e 11 segmentos, pelas imagens; refletor do pisca lateral fica como está) |
| 24 | 2026-11-30 | passou | 247951 | 212.35 (cache: recomeçou do passo 0 de 739) | sem veredito | - | sem decisão gravada |

Faces é o total de faces da malha. Segundos da guarda é o tempo da guarda do acervo na rodada, a primeira execução da receita na medição, e não o custo da receita: depende do cache por passo, que o registro mostra quando o gravou (recomeçou do passo n de total: com n acima de zero o cache estava quente e o tempo é só dos passos que mudaram; zero, a receita executou inteira); a rodada sem a nota do cache não diz o estado dele, e as rodadas sem o número são anteriores à gravação e não foram reescritas.

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Gaiola à mão: anéis por altura, teto em Coons, faixa dos arcos por Winslow (harmônica dobrava). Sem medidas e niveis 1, por tempo e pelo limite do ad… | atrito: comparar-silhueta só lê fonte-partes.json de malha medida e recusa a prancha (falta o campo frente); a silhue…; medidas exatas em todos os 7034 pontos levaram 167 s na execução: o ajuste em subdivisao.js fatora matriz den… (e mais 8)
- rodada 2: nota: Gaiola inteira sem simetria por causa da porta de correr. Anéis guardam a coluna de cada ponto; a lateral plana aceita coluna nova. Cada volta de por… | atrito: gaiolaPorEstacoes e gaiolaPorRede não fazem frestas nem colunas que nascem e morrem; a gaiola, os anéis por c…; a fresta plana de 6 mm não aparece nas vistas da bancada quando o fundo não se vê por ela; foi preciso dobrar… (e mais 6)
- rodada 3: nota: Cantos dos vãos em diagonal de 2 células porque degrau saía visível; coroa só em y para não mexer nas colunas; base do vão e do vidro da porta no mes… | atrito: o script de silhueta aponta para outro worktree e conta vãos e frestas como borda; o do para-brisa tapei com…; descrever e rodada --acao levam uns 6 minutos cada, e a guarda:acervo outros 6, o que limita as rodadas por s… (e mais 5)
- rodada 4: nota: Colunas do capô andam com a quina para não oscilar a face ao lado dela; nós do canto do vão no arco, pois diagonal reta dava chanfro; tampas do arco… | atrito: a faixa ocre da curvatura mostra dentes junto ao arco: vêm dos leques de triângulos da gaiola do lado da port…; colunas de z fixo na lateral entram e saem ao lado do fim da quina e desenham degraus na rasante; nenhuma med… (e mais 5)
- rodada 5: nota: Borda traseira e janela seguem a lateral prolongada por uma só função (xBordaTraseira), para ficar reta; sulcos do teto em 190 e 420 por caberem em ±… | atrito: a prancha dá o vão traseiro a 100 mm da lateral prolongada, que passa 50 mm por fora da quina de raio 300 do…; a contagem de colunas da traseira, ligada à da frente e à do teto por bc igual a nF mais 5, trava qualquer co… (e mais 3)
- rodada 6: nota: A chapa cede as faces da gaiola ao plástico, em vez de o plástico ser posto por cima: assim a superfície de fora é a mesma e nada sobra. A faixa tem… | atrito: o descrever leva uns 8 minutos por rodada, quase todo na conferência de contato e vão sobre 110 mil faces; a…; o PLANO recusa objeto e forma acima de 240 caracteres só no vistas:critica, depois de minutos de descrever; a… (e mais 3)
- rodada 7: nota: A coluna D acima do vidro volta à posição antiga, senão a quina fica sem coluna entre E e D. Quina e topo do para-brisa têm parâmetros próprios para… | atrito: a receita liga quina da frente, topo do vão do para-brisa e fresta da porta numa linha só: recuar a fresta mo…; a gaiola não tem operação de dividir a chapa e o plástico por faces; ao subir a faixa a 460 foi preciso refaz… (e mais 3)
- rodada 8: nota: A faixa leva tudo abaixo de 460 que não tem aresta da aba do arco. O recuo da fresta não moveu o para-brisa: a quina e o abaulamento seguem a linha a… | atrito: a coluna D da gaiola serve à fresta da porta, ao abaulamento do para-brisa e à ordem das colunas da quina ao…; o crítico dá afundamento e dente em imagem, e a ferramenta não diz de onde vem: foi preciso escrever cortes e… (e mais 3)
- rodada 9: nota: Seções na TABELA em [fora, altura]. A moldura começa a 5 mm do arco para não tocar a aba de 4 mm. Saia e para-choques acompanham o círculo de raio 46… | atrito: A silhueta frontal passa 20 mm da prancha porque o contorno frontal dela ignora a moldura dos arcos, que sai…; A chapa voltou à gaiola inteira e trouxe de volta as 33 falhas de ondulação antigas (canto do teto 15,7 mm, o… (e mais 2)
- rodada 10: nota: Moldura com moldura_inicio 0 e borda dobrada para dentro do arco, no material da lataria. A parede da boca toca a raiz da aba e isso está declarado.… | atrito: A parede da moldura na boca (0 a 3 mm do arco) cruza a raiz da aba, porque a seção sai quase vertical em d 0…; O pé da moldura é cortado reto em 299 com 20 mm de saída, e a prancha frontal desenha ali o fundo redondo da… (e mais 1)
- rodada 11: nota: A moldura é varrida por linha da seção: cada linha vai do ângulo em que cruza a altura da ponta da frente ao da de trás, e assim a ponta sai horizont… | atrito: Com as linhas de seção originais, a aresta de ponta da saia e dos para-choques virava corda do círculo da boc…; A subdivisão deixa as pontas das molduras a 0,4 mm abaixo da altura da ponta (462,6) e a boca a 418,3 mm; as… (e mais 3)
- rodada 12: nota: Perfil único de 150 por 30. A moldura azul acaba nas pontas 463, 580 e 724, e o mesmo perfil segue escuro até 299, rolado embaixo, até 76 mm da boca.… | atrito: Mudar porta_folga_arco para 160 deslocou o anel degrauFrente1 de 854 para 830; a chapa ganhou uma ondulação d…; A borda de baixo do alargamento no plástico só casou com a prancha frontal (12,6 para 2,8 mm) depois de enrol… (e mais 3)
- rodada 13: nota: A continuação escura é a mesma malha da saia e dos para-choques: estações por distância da boca, superfície = max(peça, alargamento), borda de baixo… | atrito: O pedido dizia que o trecho da saia da porta leva a continuação, mas a porta fica fora da fresta e o alargame…; A borda de cima voltando à chapa dava curvatura menor que a espessura (1,4 mm) e a subdivisão do traseiro fal… (e mais 3)
- rodada 14: nota: Rodas pelo perfil 2.1.0 com diametro, largura e assento da prancha (710, 235, 406,4); chamada expandida em gerarPassos com ids deslocados e sufixo, c… | atrito: o prazo fixo de 90 s para a bancada carregar o modelo (PRAZO_DE_CARGA_MS) estoura com 41 partes e 187 mil fac…; a prancha nao tem camada de contorno de roda, entao a silhueta com todas as partes do PLANO mede o arco preen… (e mais 5)
- rodada 15: nota: Cristal recuado 7,5 mm: a aba do vao (5 mm) ocupa a borda, a borracha cobre a junta e segura o cristal. Piso nos tuneis dos forros, a 10 mm da chapa.… | atrito: vistas:critica nao roda sem Blender (luz rasante e curvatura da lataria): o pacote do critico desta etapa nao…; vidro translucido exige mistura 'transparente' e opacidade do adaptador, fora do tipo/cor/brilho do modulo de… (e mais 5)
- rodada 16: nota: Borracha de vao com 2,2 mm de altura e o perfil proporcional a ela. Os vidros laterais e traseiros escuros sao a luz: atras deles fica o interior sem… | atrito: o modelador parou quatro vezes por bloqueio automatico do servico; quem conduz fez a correcao da borracha dir…; o crítico não respondeu as 18 perguntas de forma uma a uma nem conferiu os critérios de reprovação item a item
- rodada 17: nota: Lentes com sufixo _lente para nao cruzar nomes com os cristais. Topo da lanterna no anel boca1 (1125). Luz de freio entre os aneis 3 e 4 do ombro. Ne… | atrito: o worktree partia de um commit 5 atras do 'etapa 6 em andamento' que a tarefa dizia ser a base; o descrever so acusa a parte ausente nos contatos e nao mostra os orfaos do nucleo; precisei executar a recei… (e mais 4)
- rodada 18: nota: Base da grade 24 mm abaixo do topo do para-choque: a aba de baixo fica atrás da pele dele e a fresta com forro visível some. Lente recuada por transl… | atrito: bancada sem playwright no worktree e vistas:critica sem Blender; usei o rasterizador de vistas-de-passos em s…; rasterDaVista sem enquadre estoura a pilha na peça inteira (spread de arrays grandes) (e mais 5)
- rodada 19: nota: Porta vertical em x 814 (recuo 105 em y 1190, folga 30 no topo): 739 (recuo 105 no topo) quebrava a abertura da lanterna. Topo 2280 e o anel ombro, 4… | atrito: o bancada de linha de comando tem prazo fixo de 90 s e o furgao leva cerca de 2 min para executar a receita:…; porta traseira vertical com fim de x 739 (recuo 105 no topo) fez aberturaPorContorno da lanterna falhar sem a… (e mais 2)
- rodada 20: nota: Porta em x 846, não 856: a tira da fresta não pode cair sobre o corte do vão da lanterna, que apaga o vértice; a fresta de 6 mm separa porta e lanter… | atrito: o PLANO lista 64 partes de uma vez e eu só conferi a forma de 4 (carroceria, as duas lanternas e a luz de fre…; aberturaPorContorno apaga o vértice de uma borda de fresta que coincide com o corte do vão: o erro só aparece… (e mais 4)
- rodada 21: nota: O farol tem 410 mm de base porque os 545 mm do conjunto não cabem o 2 por 1 e a luz de canto. O pisca lateral fica à frente da fresta da porta, sobre… | atrito: o vão do farol direito deixa a borda aberta na booleana com raio de canto de 20 a 40 mm e lado de dentro em x…; o friso de perfil entra no máximo 1,9 mm na chapa de 2 mm, então o aro não alcança a lente recuada 3 mm e fic… (e mais 5)
- rodada 22: nota: Cauda da coroa em Hermite C1 sai da parábola com a mesma inclinação, sem vinco na coluna A. Facetas do refletor por calha, com peso zero na borda par… | atrito: o Blender não estava no brief; o caminho veio depois e só então as vistas de superfície saíram; ondulacao-da-superficie recusa a peça: o vértice 490 do passo 0 foi tirado por passo posterior (e mais 4)
- rodada 23: nota: Copinho da lâmpada de posição com 48 lados e 11 segmentos de perfil (eram 60 e 16): 2196 para 1320 faces por lado, desvio máximo 0,046 mm medido por… | atrito: o adaptador do ensaio da redução por parte saltava triângulos de ids de vértice iguais nos dois lados, e a id…
- rodada 24: nota: Etapa 1 do plano gaiola rala na origem: cristais traseiros num polígono só, refletores do farol, copos, pisca e luz de canto com menos lados, segment… | atrito: cada variante de refletor, saia ou moldura custa 3 a 4 minutos, porque a receita inteira roda (40 s) antes da…

Defeitos da rodada 22, a última com veredito:

- `carroceria`, superficie (segmentado): pé do para-brisa, entre o capô e a coluna
- `grade`, superficie (segmentado): extremidade direita das três barras, na luz rasante de frente
- `luzDeCantoEsquerda`, superficie (facetado): aro em volta da lente, em todo o contorno
- `molduraArcoDianteiroEsquerdo`, superficie (segmentado): pontas do arco, esquerda afilada em lasca e direita ondulada
- `refletorFarolEsquerdo`, superficie (segmentado): borda de cima e lateral direita da capa, e facetas

Observação do crítico: Silhueta, portas, vãos, luzes e rodas batem com a prancha nas vistas que abri; os defeitos são de forma fina em molduras, refletor e junto do para-brisa. Vi só 12 das cerca de 100 partes.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- cristal de cada porta traseira como um polígono só, com a volta já refinada um nível pela função do núcleo e sem os pontos colineares: de 3.480 para 108 triângulos a 0 mm da forma de antes, porque o cristal é plano (z fixo) e nenhuma face de dentro mudava o que se vê; o nível 0 sobre a gaiola da chapa errava 3 mm nos cantos (rodada 24, plano gaiola rala na origem)
- conchas do farol em revolução de 48 lados e 16 segmentos de perfil (eram 60 e 16), a 0,16 e 0,17 mm: com 12 e 14 segmentos o desvio caía a 0,17 mm mas a lâmpada entrava no refletor baixo 5,9 mm contra o limite de 2 do contato (rodada 24, descrever)
- copo de posição do farol em revolução de 24 lados e 7 segmentos (eram 48 e 11): 2.448 para 1.008 triângulos a 0,171 mm da forma anterior, com normal máxima de 73,16° na casca fina de 2 mm (rodada 24, forma aprovada pela pessoa)
- refletor do pisca lateral com 6 anéis e subdivisão de nível 1 (eram 8): 5.440 para 4.160 triângulos a 0,153 mm; com 5 anéis desvia 0,44 mm e no nível 0 desvia 0,23 a 0,48 mm, porque a borda do nível 0 não tem o encolhimento que a de nível 1 tem (rodada 24)
- refletor da luz de canto com 7 anéis (eram 8): 7.344 para 6.480 triângulos a 0,185 mm; com 6 anéis desvia 0,31 mm (rodada 24)
- saia de cada porta com estações a 400 mm (eram 130): 1.088 para 464 e 568 para 256 triângulos, desvio de 0 a 0,001 mm porque o trecho é plano e sem corte no meio; a saia presa não muda, desvia 0,9 mm com o passo de 200 mm (rodada 24)
- molduras dos arcos com 9 passos na descida da seção (eram 12) e forros dos arcos com estações a 6 graus (eram 5): molduras 7.256 e 5.672 para 5.936 e 4.640 triângulos a 0,25 a 0,496 mm (a dianteira esquerda a 4 µm do limite, a direita a 0,439) e normal máxima de 24 a 44°, forros 5.368 para 4.552 a 0,30 mm e 2,3°; moldura a 10 graus desvia 2,1 mm (rodada 24)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- carroceria densa nas áreas planas, metade das faces do furgão: a subdivisão é uniforme e baixá-la deforma até 5,1 mm, fica para o plano gaiola rala na origem, etapas 2 e 3 (plano ativo, 2026-11-30)
- para-brisa com 9.408 triângulos: o cristal é curvo (26 mm do plano) e a gaiola da chapa não deixa cristal mais ralo sem mudar o que a pessoa viu; o redutor o leva a 2.154 a 0,2 mm (plano gaiola rala na origem, rodada 24)
- para-choques com 45.736 triângulos: o passo das estações de 250 mm desvia 6,5 a 7,8 mm; ficam para a varredura com seção variável do backlog (rodada 24)
- lanternas traseiras com 7.912 triângulos cada: com menos anéis ou passo maior da borda desviam 1,3 a 8,4 mm do refletor de revolução; o fundo plano e a profundidade de 95 mm pedem a gaiola atual (rodada 24)
- saias presas com 9.992 e 9.216 triângulos: o passo de 200 mm já desvia 0,9 mm nos cortes das frestas (rodada 24)
- vidros das portas da cabine e da janela, lentes de aberturaPorContorno: a densidade vem da chapa e só muda com a etapa 3 do plano
<!-- dossie:a-mao:peca.divida:fim -->
