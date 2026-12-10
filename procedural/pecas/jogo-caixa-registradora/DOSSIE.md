# Dossiê: jogo-caixa-registradora

Gerado por `npm run dossie -- jogo-caixa-registradora` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- jogo-caixa-registradora --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: balcão de caixa de supermercado de 1800 por 600 mm, com o tampo a 900 mm, esteira rolante, registradora com monitor e gaveta e um espaço de ensacamento
- Escala: altura do tampo, 900 mm
- Referências: `referencias/alvo.md`
- Partes do plano:
  - `corpo`: caixa de 1800 por 860 por 600 mm com cantos chanfrados de 20 mm, do chão até y 860. Técnica declarada: chamferBox
  - `faixafrente`: faixa azul de 1760 por 300 por 8 mm colada na frente (+z) do corpo, de y 180 a y 480, sobre a face plana que o chanfro deixa. Técnica declarada: extrusao
  - `tampo`: laje de 1840 por 40 por 640 mm sobre o corpo, saliente 20 mm em cada lado, de y 860 a y 900. Técnica declarada: chamferBox
  - `calha`: base baixa de 1220 por 10 por 400 mm sobre o tampo, a que a esteira assenta. Técnica declarada: chamferBox
  - `esteira`: faixa escura de 1200 por 24 por 360 mm com as pontas chanfradas de 10 mm, que sugerem os roletes. Técnica declarada: chamferBox
  - `registradora`: caixa de 240 por 110 por 240 mm sobre o tampo, junto à borda do operador, entre a esteira e o ensacamento. Técnica declarada: chamferBox
  - `gaveta`: gaveta de 200 por 50 por 40 mm saída da face -z da registradora, até a borda do tampo. Técnica declarada: chamferBox
  - `haste`: haste de 40 por 60 por 40 mm sobre a registradora. Técnica declarada: chamferBox
  - `monitor`: placa lisa de 180 por 130 por 24 mm sobre a haste, sem número nem texto. Técnica declarada: chamferBox
  - `ensacamento`: plataforma baixa de 260 por 30 mm no fim do tampo, encostada na registradora. Técnica declarada: chamferBox
- Critérios de reprovação:
  - tampo fora de y 900
  - comprimento diferente de 1840 mm ou largura diferente de 640 mm
  - a esteira sem as pontas chanfradas
  - a registradora do lado do cliente (+z)
  - mais de seis cores
  - faixa azul ausente na frente (+z) do balcão
  - texto, marca ou número na tela
  - parte aberta ou parte que atravessa outra

### Operações

Passos da receita: 30. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `corpo` | chamferBox ×1, parte ×1, material ×1 |
| `tampo` | chamferBox ×1, parte ×1, material ×1 |
| `calha` | chamferBox ×1, parte ×1, material ×1 |
| `esteira` | chamferBox ×1, parte ×1, material ×1 |
| `registradora` | chamferBox ×1, parte ×1, material ×1 |
| `gaveta` | chamferBox ×1, parte ×1, material ×1 |
| `haste` | chamferBox ×1, parte ×1, material ×1 |
| `monitor` | chamferBox ×1, parte ×1, material ×1 |
| `faixafrente` | extrusao ×1, parte ×1, material ×1 |
| `ensacamento` | chamferBox ×1, parte ×1, material ×1 |

### Rodadas

| Rodada | Registrada | Medidas | Faces | Segundos da guarda | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-10 | passou | 234 | 0.18 (cache: recomeçou do passo 0 de 27) | 9 | 0 | sem decisão gravada |
| 2 | 2026-12-10 | passou | 240 | 0.21 (cache: recomeçou do passo 0 de 30) | 8 | 0 | sem decisão gravada |

Faces é o total de faces da malha. Segundos da guarda é o tempo da guarda do acervo na rodada, a primeira execução da receita na medição, e não o custo da receita: depende do cache por passo, que o registro mostra quando o gravou (recomeçou do passo n de total: com n acima de zero o cache estava quente e o tempo é só dos passos que mudaram; zero, a receita executou inteira); a rodada sem a nota do cache não diz o estado dele, e as rodadas sem o número são anteriores à gravação e não foram reescritas.

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Balcão centrado pelo tampo (1840 por 640 mm), para a origem do chão não deslocar nada e as âncoras do TOPO valerem no GLB. A gaveta fica rente à bord… | atrito: o worktree nasceu sem procedural/pecas/jogo-produtos e tools/fixtures/jogo; o merge --ff-only respondeu 'Alre…; o campo commit do manifesto sai com o hash do HEAD anterior ao commit da peça (989206ef3), e não o do commit…
- rodada 2: nota: A faixa azul assenta na face plana da frente do corpo (1760 por 300 mm, y 180 a 480), abaixo do tampo que sobra 20 mm; as âncoras esteira e operador… | atrito: a extrusão com eixo z inverte o eixo v do perfil para -y, e a ficha da operação não diz

Defeitos da rodada 2, a última com veredito:

- nenhum

Observação do crítico: Nenhum critério de reprovação disparou e a faixa azul confere com a caixa informada; sem alvo, o julgamento de forma é opinião, e lista vazia não é aprovação.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- todas as partes em `chamferBox`, com a esteira de chanfro de 10 mm nas pontas sugerindo os roletes: o crítico leu os roletes sem cilindro (rodada 1, nota 9)
- faixa azul sobre a face plana da frente do corpo: pedida pela sessão do jogo para tirar o branco e cinza dominante (rodada 2, nota 8)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

nenhuma
<!-- dossie:a-mao:peca.divida:fim -->
