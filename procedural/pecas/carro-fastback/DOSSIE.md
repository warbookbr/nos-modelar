# Dossiê: carro-fastback

Gerado por `npm run dossie -- carro-fastback` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-fastback --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

- alinhamento: aceite registrado: aceito pela pessoa em 2026-11-14, "Aceito as quatro", depois de ver as quatro recomendações; as medidas, o nível e as partes vêm das decisões dela no plano. ([ALINHAMENTO.md](ALINHAMENTO.md))
- rascunho: sem aceite registrado

## Planos que cobrem a pasta

- [Modelagem de carro de passeio: o que já serve, onde a carroceria travou antes e por onde começar](../../../docs/modelar/planos/congelados/2026-11-14-modelagem-de-carro.md) (congelado)
  - banco de provas: [carro-fastback-2026-11-14](../../../docs/modelar/banco-de-provas/carro-fastback-2026-11-14); sem tabela de tentativas; sem ATRITOS.md

Planos encerrados que citam o objeto (o texto está no git, no commit que a crônica indica):

- `2026-11-18-divisao-por-contorno.md`: divisaoPorContorno fecha partes na curva (inclusive pela borda da chapa e boca de vao), provada no paralamaTraseiro e rebaixoLateral do carro-fastback (commit `367c0300`)
- `2026-11-17-curvas-lisas-e-zebra-numerica.md`: ajustarCurvaLisa no núcleo (cadeia de clotoides com leitura exata, ajuste guardado e objetivo de lisura independente do sentido dos pontos, com pontos esparsos, trecho mínimo e rumo fixo nas pontas) e a zebra numérica por região com exclusões, provados fora do carro e medidos na lataria do carro-fa… (commit `99b4e8c5`)
- `2026-11-17-abrir-peca-com-filtros.md`: A janela de abrir da bancada busca por nome (sem maiúscula e acento) e filtra por categoria com contagem e por situação, com as de ensaio escondidas por padrão; a categoria é declarada pelo objeto (PLANO.categoria e categoria na montagem em dados, lista fechada), e só carro-fastback/lataria fica em… (commit `8798cd5f`)

## Parte `lataria`

Pasta: `procedural/pecas/carro-fastback/partes/lataria/`

- Objeto: o quarto traseiro de um cupê fastback de 4750 mm, do meio da porta para trás, lado +x
- Escala: comprimento total do carro, de z -2375 a 2375, 4750 mm
- Referências: `../../referencias/lateral.prancha.svg`, `../../referencias/traseira.prancha.svg`, `../../referencias/superior.prancha.svg`, `../../referencias/locais/lateral.png`, `../../referencias/locais/traseira.png`
- Partes do plano:
  - `chapa`: chapa contínua de 2 mm do meio da porta à traseira, lisa, com teto, coluna até a tampa, quina, arco, degrau do ombro, degrau das lanternas (aba da tampa sobre a faixa recuada) e os vãos de vidro e lanterna. Técnica declarada: subdivisao de uma gaiolaPorRede cujas arestas seguem as curvas da prancha, com os vãos por furoPassante e aberturaPorContorno
  - `paralamaTraseiro`: a faixa da chapa do para-lama traseiro, que sai 38 mm sobre a linha da porta vista de cima, sem moldura de arco. Técnica declarada: região da mesma chapa, da pele analítica da planta (meia largura 950 contra 912)
  - `rebaixoLateral`: o rebaixo côncavo em cunha da lateral, do meio da porta até morrer antes do arco, sob o vinco do ombro. Técnica declarada: região da mesma chapa, com um sino de profundidade entre a base e o topo do rebaixo
- Critérios de reprovação:
  - a chapa não vai de z 0 a -2375, ou a silhueta de lado, de cima ou de trás sai da prancha além da tolerância da rodada
  - o para-lama traseiro não sai cerca de 40 mm sobre a linha da porta, ou ganha moldura de arco
  - o rebaixo da lateral é convexo, ou continua além do arco traseiro, ou some antes da porta
  - falha de ondulação fora das saliências declaradas, quina do ombro sem raio, ou aresta facetada
  - o vão do vidro lateral, o arco da roda ou o vão da lanterna ausentes, ou a coluna sem cair até a tampa
  - a traseira sem o degrau das lanternas: a tampa que não termina em aba sobre a faixa recuada dos vãos, ou a chapa que não volta para fora abaixo dela

### Operações de `lataria`

Passos da receita: 10. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `chapa` | subdivisao ×1, subtrair ×1, limparLascas ×1, aberturaPorContorno ×3, parte ×1, divisaoPorContorno ×2 |

Partes do `PLANO` sem passo `parte`: `paralamaTraseiro`, `rebaixoLateral`.

### Rodadas de `lataria`

| Rodada | Registrada | Medidas | Faces | Segundos da guarda | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-11-15 | reprovou | - | - | sem veredito | - | sem decisão gravada |
| 2 | 2026-11-17 | passou | - | - | 6.8 | 2 | sem decisão gravada |
| 3 | 2026-11-17 | passou | - | - | 6.8 | 2 | sem decisão gravada |
| 4 | 2026-11-17 | passou | - | - | 6.8 | 2 | sem decisão gravada |
| 5 | 2026-11-18 | passou | - | - | 7 | 3 | sem decisão gravada |
| 6 | 2026-11-22 | passou | - | - | 7 | 4 | sem decisão gravada |
| 7 | 2026-11-22 | passou | - | - | 6 | 5 | sem decisão gravada |
| 8 | 2026-12-20 | passou | 123865 | 0.08 (cache: recomeçou do passo 0 de 10) | 5 | 4 | sem decisão gravada |

Faces é o total de faces da malha. Segundos da guarda é o tempo da guarda do acervo na rodada, a primeira execução da receita na medição, e não o custo da receita: depende do cache por passo, que o registro mostra quando o gravou (recomeçou do passo n de total: com n acima de zero o cache estava quente e o tempo é só dos passos que mudaram; zero, a receita executou inteira); a rodada sem a nota do cache não diz o estado dele, e as rodadas sem o número são anteriores à gravação e não foram reescritas.

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Rede com 6 estacoes ao comprimento e niveis soleira/base/meio/topo/ombro/quina/eixo, pele analitica da TABELA; calota da traseira por contornos pela… | atrito: aberturaPorContorno exige o vao inteiro dentro da chapa: o arco que abre pela soleira so saiu por furoPassant…; com a grade de 9 estacoes o corte do vidro lateral por aberturaPorContorno falhou com borda que nao fecha; co… (e mais 7)
- rodada 2: nota: Alisamento de 3 mm nas curvas com ponto no para-lama ou no rebaixo, resto sem alisar: 1 mm no resto subiu a chapa de 304 para 326 com a secao partida… | atrito: continuidade G1 e limitesDaEmenda (fatia 4) nao estao no ramo carro: o pedido os dava como disponiveis; alisarCurvas nao parte a curva no no em que ela cruza um vinco abaixo do anguloDeCanto; o remedio cantos vira… (e mais 9)
- rodada 3: nota: Degrau das lanternas: recuo no perfil da traseira (y 900 a z -2190, uns 35 mm sob a aba, proporção lida na foto) e vinco topoDaCalota 0,3 só na curva… | atrito: o README da fatia 5 cita tmp/correcao-f5/carro/receita.js, que nao existe no ramo; marcar as curvas pede copi…; medida-na-curva e onde-ondula, na superficie limite sem os cortes, deram o contrario da malha final para pass… (e mais 8)
- rodada 4: nota: Rodada 5: níveis do flanco em reta mais degraus de quinto grau e queda em lei única, ajustados por mínimos quadrados (0,9 a 5,6 mm dos pontos), com o… | atrito: conferir-pontos reprovou por 0,7 mm: o z esperado vem do mínimo da tabela traseira e o canto obtido move com…; mudança de 1 mm na traseira levou as faces finas de 1 para 7 (vão da lanterna e arco caem sobre vértices) (e mais 9)
- rodada 5: nota: A planta sai de ajustarCurvaLisa (3 mm, 9 clotoides, 2,76 mm), simetrizada no eixo. A porta nao melhorava so com isso: a chapa saia ate 6 mm da pele… | atrito: ajustarCurvaLisa nao tem condicao de ponta: a meia planta cruza o eixo do carro a 3,6 graus da perpendicular;…; ajustarCurvaLisa devolve ponto(s) por interpolacao em cordas e nao devolve o rumo em s: a normal por diferenc… (e mais 11)
- rodada 6: nota: Receita da main em cd153459, com a divisão por contorno nas duas regiões; nenhuma mudança de forma nesta rodada, que é a linha de base da rodada 8. | atrito: rodada de base da série 8: a receita mudou fora do laço, pela fatia 3 do plano da divisão por contorno (borda…; o serrilhado das bordas das duas regiões, defeito da rodada 5, não voltou no veredito: a divisão por contorno… (e mais 1)
- rodada 7: nota: Retalhar a tampa pela quina foi o que mais valeu: a crista vinha do preenchimento do retalho de três lados, e nenhuma curva guia nem alisamento a tir… | atrito: O regravar-ajustes-de-curva recusa sem gravar quando a variante não cabe na tolerância, e testar trechoMinimo…; A rodada-de-modelagem imprime 4 avisos de ajuste guardado diferente porque compara a cópia da receita anterio… (e mais 7)
- rodada 8: nota: Sem mudança de forma; a rodada só registra a folha com a tela maior. | atrito: a rodada foi pedida porque a tela da folha mudou, embora nenhum ponto em mm tenha mudado

Defeitos da rodada 8, a última com veredito:

- `chapa`, ausencia (faltando): canto traseiro, parede lateral entre a aba da tampa e o bojo inferior (z -1965 a -2306, y 690 a 905)
- `chapa`, ausencia (faltando): vão do vidro da porta, de z -690 a 0, entre o ombro (y≈1040) e o teto (y≈1300)
- `chapa`, superficie (anguloso): contorno do vão do vidro traseiro, borda do topo (z≈-1770) e borda inferior
- `chapa`, superficie (segmentado): painel lateral entre o ombro e a soleira, do corte da porta ao arco e atrás do arco, nos dois lados

Observação do crítico: Silhueta lateral, superior e traseira a cerca de 20 mm da prancha; pesaram os cantos traseiros vazados, o vidro da porta ausente e a ondulação dos flancos. Lado presumido: o do nome do arquivo, sem espelhamento.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`lataria`)

<!-- dossie:a-mao:lataria:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- chapa por `subdivisao` de uma gaiola de `gaiolaPorRede`, com as arestas da gaiola nas curvas planejadas da seção e do comprimento: porque cada ponto-chave sai da pele analítica da TABELA lida das pranchas (cabeçalho da receita, rodadas 2 a 8).
- planta, teto, quina e perfil da traseira por `ajustarCurvaLisa`, a 3 mm da leitura de cada prancha: tirou a onda das tabelas lidas por pixel e trouxe a quina de 11,6 mm para dentro da tolerância (rodadas 6 e 7).
- lei do ombro de z 0 a -650 e a quina do teto continuada pela tampa em dois retalhos: as ilhas do ombro e a crista de 16 mm da tampa saíram da zebra (rodada 8 da série 8).
<!-- dossie:a-mao:lataria:fim -->

### Dívida conhecida, à mão (`lataria`)

<!-- dossie:a-mao:lataria.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- cantos traseiros vazados entre a aba da tampa e o bojo inferior: apontado pelo crítico no registro 8, sem correção ainda; a peça segue sem limite de rodadas por decisão da pessoa de 2026-11-18.
- vão do vidro da porta ausente de z -690 a 0: apontado no registro 8, fora da fatia do quarto traseiro.
- ondulação nos painéis laterais e contorno anguloso do vão do vidro traseiro: apontados no registro 8, sem correção ainda.
<!-- dossie:a-mao:lataria.divida:fim -->
