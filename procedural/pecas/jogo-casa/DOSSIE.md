# Dossiê: jogo-casa

Gerado por `npm run dossie -- jogo-casa` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- jogo-casa --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: casa de 8000 por 6000 mm, pé-direito de 2600 mm: cozinha, sala e quarto, paredes chanfradas, janelas em vão, mureta na frente, parede baixa da direita com portal de entrada sem folha, sem telhado
- Escala: pé-direito, 2600 mm
- Referências: `referencias/alvo.md`
- Partes do plano:
  - `piso`: laje do piso de 8000 por 100 por 6000 mm, de y 0 a y 100. Técnica declarada: chamferBox
  - `canteiro`: canteiro de terra de 1800 por 60 por 2000 mm do lado de fora da parede da esquerda, encostado no piso. Técnica declarada: chamferBox
  - `varanda`: deck da entrada de 1800 por 60 por 2000 mm do lado de fora da parede da direita, diante do portal, encostado no piso; espelha o canteiro para o centro da peça ficar no centro da casa. Técnica declarada: chamferBox
  - `muretaFrente`: mureta baixa de 400 mm no lugar da parede da frente (+z), de ponta a ponta. Técnica declarada: chamferBox
  - `fundo1`: parede de 200 mm de espessura do fundo, trecho cheio à esquerda da janela da cozinha. Técnica declarada: chamferBox
  - `peitoralJanelaA`: peitoral sob a janela da cozinha, de y 100 a y 1000. Técnica declarada: chamferBox
  - `vergaJanelaA`: verga sobre a janela da cozinha, de y 2000 a y 2700. Técnica declarada: chamferBox
  - `fundo2`: parede de 200 mm de espessura do fundo, trecho cheio entre as duas janelas. Técnica declarada: chamferBox
  - `peitoralJanelaB`: peitoral sob a janela do quarto. Técnica declarada: chamferBox
  - `vergaJanelaB`: verga sobre a janela do quarto. Técnica declarada: chamferBox
  - `fundo3`: parede de 200 mm de espessura do fundo, trecho cheio à direita da janela do quarto. Técnica declarada: chamferBox
  - `esq1`: parede de 200 mm de espessura da esquerda, trecho cheio do fundo até a janela da sala. Técnica declarada: chamferBox
  - `peitoralJanelaE`: peitoral sob a janela da sala. Técnica declarada: chamferBox
  - `vergaJanelaE`: verga sobre a janela da sala. Técnica declarada: chamferBox
  - `esq2`: parede de 200 mm de espessura da esquerda, trecho cheio da janela da sala até a mureta. Técnica declarada: chamferBox
  - `dir1`: parede baixa da direita, na altura da mureta (400 mm), do fundo até a entrada. Técnica declarada: chamferBox
  - `dir2`: parede baixa da direita, na altura da mureta (400 mm), da entrada até a mureta da frente. Técnica declarada: chamferBox
  - `portal`: portal da entrada, batente em U invertido inteiro de 1000 por 2100 mm e 200 mm de profundidade (dois montantes de 100 mm e a travessa de 100 mm), sem folha, em cor de destaque. Técnica declarada: chamferBox
  - `divisoriaX`: meia-parede de 1400 mm entre a cozinha e o quarto, do fundo até a face da frente do quarto. Técnica declarada: chamferBox
  - `divisoriaZ1`: meia-parede do quarto voltada para a sala, trecho junto à divisória, até o vão da porta do quarto. Técnica declarada: chamferBox
  - `divisoriaZ2`: meia-parede do quarto voltada para a sala, do vão da porta do quarto até a parede da direita. Técnica declarada: chamferBox
  - `rodapeFundoSala`: rodapé de 150 mm no fundo da cozinha, do rodapé da esquerda até a divisória. Técnica declarada: chamferBox
  - `rodapeFundoQuarto`: rodapé de 150 mm no fundo do quarto. Técnica declarada: chamferBox
  - `rodapeEsq`: rodapé de 150 mm ao longo da parede da esquerda, de ponta a ponta. Técnica declarada: chamferBox
  - `rodapeDirA`: rodapé de 150 mm na parede da direita, dentro do quarto. Técnica declarada: chamferBox
  - `rodapeDirB`: rodapé de 150 mm na parede da direita, da meia-parede do quarto até a porta. Técnica declarada: chamferBox
  - `rodapeDirC`: rodapé de 150 mm na parede da direita, da porta até a mureta. Técnica declarada: chamferBox
- Critérios de reprovação:
  - planta diferente de 8000 por 6000 mm
  - parede da frente (+z) ou parede da direita mais alta que a mureta de 400 mm, ou telhado cobrindo a vista de cima
  - janela fechada por parede, em vez de vão
  - folha na entrada, ou portal sem cor de destaque
  - mais de seis cores
  - texto, marca ou número
  - parte aberta ou parte que atravessa outra
  - móvel modelado dentro da casa

### Operações

Passos da receita: 84. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `piso` | chamferBox ×1, parte ×1, material ×1 |
| `canteiro` | chamferBox ×1, parte ×1, material ×1 |
| `varanda` | chamferBox ×1, parte ×1, material ×1 |
| `muretaFrente` | chamferBox ×1, parte ×1, material ×1 |
| `fundo1` | chamferBox ×1, parte ×1, material ×1 |
| `peitoralJanelaA` | chamferBox ×1, parte ×1, material ×1 |
| `vergaJanelaA` | chamferBox ×1, parte ×1, material ×1 |
| `fundo2` | chamferBox ×1, parte ×1, material ×1 |
| `peitoralJanelaB` | chamferBox ×1, parte ×1, material ×1 |
| `vergaJanelaB` | chamferBox ×1, parte ×1, material ×1 |
| `fundo3` | chamferBox ×1, parte ×1, material ×1 |
| `esq1` | chamferBox ×1, parte ×1, material ×1 |
| `peitoralJanelaE` | chamferBox ×1, parte ×1, material ×1 |
| `vergaJanelaE` | chamferBox ×1, parte ×1, material ×1 |
| `esq2` | chamferBox ×1, parte ×1, material ×1 |
| `dir1` | chamferBox ×1, parte ×1, material ×1 |
| `dir2` | chamferBox ×1, parte ×1, material ×1 |
| `portal` | cubo ×3, unir ×1, parte ×1, material ×1 |
| `divisoriaX` | chamferBox ×1, parte ×1, material ×1 |
| `divisoriaZ1` | chamferBox ×1, parte ×1, material ×1 |
| `divisoriaZ2` | chamferBox ×1, parte ×1, material ×1 |
| `rodapeFundoSala` | chamferBox ×1, parte ×1, material ×1 |
| `rodapeFundoQuarto` | chamferBox ×1, parte ×1, material ×1 |
| `rodapeEsq` | chamferBox ×1, parte ×1, material ×1 |
| `rodapeDirA` | chamferBox ×1, parte ×1, material ×1 |
| `rodapeDirB` | chamferBox ×1, parte ×1, material ×1 |
| `rodapeDirC` | chamferBox ×1, parte ×1, material ×1 |

### Rodadas

| Rodada | Registrada | Medidas | Faces | Segundos da guarda | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-10 | passou | 728 | 0.3 (cache: recomeçou do passo 0 de 84) | 8 | 0 | sem decisão gravada |
| 2 | 2026-12-10 | passou | 698 | 0.37 (cache: recomeçou do passo 0 de 84) | 8 | 1 | sem decisão gravada |

Faces é o total de faces da malha. Segundos da guarda é o tempo da guarda do acervo na rodada, a primeira execução da receita na medição, e não o custo da receita: depende do cache por passo, que o registro mostra quando o gravou (recomeçou do passo n de total: com n acima de zero o cache estava quente e o tempo é só dos passos que mudaram; zero, a receita executou inteira); a rodada sem a nota do cache não diz o estado dele, e as rodadas sem o número são anteriores à gravação e não foram reescritas.

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Meias-paredes de 1,4 m no quarto para a camera enxergar dentro, o resto com o pe-direito de 2,6 m. Varanda espelha o canteiro so para o pivo do GLB c… | atrito: rodapes longos e finos com chanfro pequeno geram faces finas (razao abaixo de 0,003): descobri so na medicao…; --origem=chao centra o GLB pela caixa envolvente, entao peca assimetrica (canteiro so de um lado) desloca tod… (e mais 2)
- rodada 2: nota: Parede da direita na altura da mureta (yMureta) para a camera ver o quarto. O portal e uma parte unica por unir de tres cubos, sem chanfro, para nao… | atrito: PLANO.objeto passou de 240 caracteres e so o descrever avisou, depois de a receita rodar; vistas:critica tenta o host redirector.gvt1.com e o proxy recusa, embora as imagens saiam

Defeitos da rodada 2, a última com veredito:

- `portal`, superficie (anguloso): cantos externos dos montantes e da travessa

Observação do crítico: Sem alvo, a comparação não foi possível; as seis vistas, o arame e o raio X não mostram defeito estrutural nem critério de reprovação violado, e é um único achado de superfície.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- paredes em `chamferBox` com o chanfro nas arestas à vista e juntas retas: o V de dois chanfros encostados lia como fresta na gôndola e no carrinho (rodadas 1 e 2 deles), e a casa nasceu sem ele (rodada 1, nota 8)
- parede da direita na altura da mureta e portal sem folha: a câmera em terceira pessoa precisa ver o quarto, decisão da sessão do jogo em 2026-12-10 (rodada 2, nota 8)
- varanda espelhada ao canteiro: `--origem=chao` centra pela caixa envolvente, e sem ela o pivô saía 0,9 m fora do centro da casa (medida das âncoras no GLB, rodada 1)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- portal sem chanfro, de cantos vivos: é o estilo das juntas retas, e a sessão do jogo aprovou a forma por imagem em 2026-12-10 (rodada 2)
- a varanda existe só para o pivô cair no centro: sai quando a exportação aceitar origem por ponto declarado, no backlog desde 2026-12-10
<!-- dossie:a-mao:peca.divida:fim -->
