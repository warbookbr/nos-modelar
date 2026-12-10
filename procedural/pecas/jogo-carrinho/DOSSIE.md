# Dossiê: jogo-carrinho

Gerado por `npm run dossie -- jogo-carrinho` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- jogo-carrinho --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: carrinho de supermercado cartoon de cesto afunilado de 900 por 550 mm no aro, chassi grafite com bandeja, quatro rodas com garfo e calota, alça com punho a 1,0 m do chão atrás e assento infantil dobrado
- Escala: altura da alça, 1000 mm
- Referências: `referencias/alvo.md`
- Partes do plano:
  - `cesto`: casca contínua afunilada de 460 por 820 mm embaixo a 550 por 900 mm em cima, cantos verticais arredondados, parede de 20 mm e fundo de 24 mm, com 3 janelas de cantos arredondados em cada lateral e 2 na frente. Técnica declarada: loft, subtrair
  - `aro`: faixa grossa e arredondada de 36 mm de altura na borda de cima do cesto, com barriga para fora e lábio para dentro. Técnica declarada: loft, subtrair
  - `assento`: placa em pé de 330 por 150 por 24 mm de cantos arredondados sobre o aro de trás, entre as hastes. Técnica declarada: extrusao
  - `bandeja`: prancha de 24 mm de espessura entre as longarinas, de cantos arredondados. Técnica declarada: extrusao
  - `longarinaEsquerda`: barra de 44 por 40 por 920 mm em -X, de z -500 a +420. Técnica declarada: cubo
  - `longarinaDireita`: barra de 44 por 40 por 920 mm em +X, de z -500 a +420. Técnica declarada: cubo
  - `montanteFe`: pilar de 44 por 140 por 44 mm entre a longarina e o fundo, frente esquerda. Técnica declarada: cubo
  - `montanteFd`: pilar de 44 por 140 por 44 mm entre a longarina e o fundo, frente direita. Técnica declarada: cubo
  - `montanteTe`: pilar de 44 por 140 por 44 mm entre a longarina e o fundo, traseira esquerda. Técnica declarada: cubo
  - `montanteTd`: pilar de 44 por 140 por 44 mm entre a longarina e o fundo, traseira direita. Técnica declarada: cubo
  - `suporteFe`: bloco de 44 por 60 por 64 mm sob a longarina, rodízio frente esquerda. Técnica declarada: cubo
  - `suporteFd`: bloco de 44 por 60 por 64 mm sob a longarina, rodízio frente direita. Técnica declarada: cubo
  - `suporteTe`: bloco de 44 por 60 por 64 mm sob a longarina, rodízio traseira esquerda. Técnica declarada: cubo
  - `suporteTd`: bloco de 44 por 60 por 64 mm sob a longarina, rodízio traseira direita. Técnica declarada: cubo
  - `rodaFe`: cilindro de 12 lados, 124 mm de diâmetro e 36 mm de largura, eixo em x, ao lado do suporte, frente esquerda. Técnica declarada: cilindro
  - `rodaFd`: cilindro de 12 lados, 124 mm de diâmetro e 36 mm de largura, eixo em x, ao lado do suporte, frente direita. Técnica declarada: cilindro
  - `rodaTe`: cilindro de 12 lados, 124 mm de diâmetro e 36 mm de largura, eixo em x, ao lado do suporte, traseira esquerda. Técnica declarada: cilindro
  - `rodaTd`: cilindro de 12 lados, 124 mm de diâmetro e 36 mm de largura, eixo em x, ao lado do suporte, traseira direita. Técnica declarada: cilindro
  - `calotaFe`: disco de 10 lados, 56 mm de diâmetro e 8 mm de espessura, eixo em x, na face de fora do garfo, frente esquerda. Técnica declarada: cilindro
  - `calotaFd`: disco de 10 lados, 56 mm de diâmetro e 8 mm de espessura, eixo em x, na face de fora do garfo, frente direita. Técnica declarada: cilindro
  - `calotaTe`: disco de 10 lados, 56 mm de diâmetro e 8 mm de espessura, eixo em x, na face de fora do garfo, traseira esquerda. Técnica declarada: cilindro
  - `calotaTd`: disco de 10 lados, 56 mm de diâmetro e 8 mm de espessura, eixo em x, na face de fora do garfo, traseira direita. Técnica declarada: cilindro
  - `garfoFe`: perfil em U de 10 mm de espessura e 64 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, frente esquerda. Técnica declarada: extrusao
  - `garfoFd`: perfil em U de 10 mm de espessura e 64 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, frente direita. Técnica declarada: extrusao
  - `garfoTe`: perfil em U de 10 mm de espessura e 64 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, traseira esquerda. Técnica declarada: extrusao
  - `garfoTd`: perfil em U de 10 mm de espessura e 64 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, traseira direita. Técnica declarada: extrusao
  - `hasteEsquerda`: cilindro de 8 lados e 28 mm de diâmetro, da longarina até o punho, em z -482. Técnica declarada: cilindro
  - `hasteDireita`: cilindro de 8 lados e 28 mm de diâmetro, da longarina até o punho, em z -482. Técnica declarada: cilindro
  - `alca`: punho de 440 mm de comprimento e seção de 44 por 44 mm de cantos arredondados, centrado em y 1000 e z -482. Técnica declarada: extrusao
- Critérios de reprovação:
  - grade de arame ou um cilindro por arame no cesto
  - cesto sem afunilar ou de cantos verticais vivos
  - entalhe ou V nos cantos do cesto onde painéis se encontram
  - alça fora de y 1000 no centro
  - a alça do lado +Z
  - cesto fora de 900 por 550 mm no aro
  - parte aberta ou flutuando
  - roda sem garfo visível
  - V de dois chanfros numa junta encostada
  - mais de sete cores
  - texto, marca ou logotipo
  - mais de 2500 triângulos

### Operações

Passos da receita: 102. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `cesto` | loft ×2, cubo ×3, intersectar ×1, extrusao ×5, subtrair ×1, parte ×1, material ×1 |
| `aro` | loft ×2, cubo ×2, subtrair ×1, parte ×1, material ×1 |
| `assento` | extrusao ×1, parte ×1, material ×1 |
| `longarinaEsquerda` | cubo ×1, parte ×1, material ×1 |
| `longarinaDireita` | cubo ×1, parte ×1, material ×1 |
| `bandeja` | extrusao ×1, parte ×1, material ×1 |
| `montanteFe` | cubo ×1, parte ×1, material ×1 |
| `suporteFe` | cubo ×1, parte ×1, material ×1 |
| `rodaFe` | parte ×1 |
| `calotaFe` | parte ×1 |
| `garfoFe` | extrusao ×1, parte ×1, material ×1 |
| `montanteFd` | cubo ×1, parte ×1, material ×1 |
| `suporteFd` | cubo ×1, parte ×1, material ×1 |
| `rodaFd` | parte ×1 |
| `calotaFd` | parte ×1 |
| `garfoFd` | extrusao ×1, parte ×1, material ×1 |
| `montanteTe` | cubo ×1, parte ×1, material ×1 |
| `suporteTe` | cubo ×1, parte ×1, material ×1 |
| `rodaTe` | parte ×1 |
| `calotaTe` | parte ×1 |
| `garfoTe` | extrusao ×1, parte ×1, material ×1 |
| `montanteTd` | cubo ×1, parte ×1, material ×1 |
| `suporteTd` | cubo ×1, parte ×1, material ×1 |
| `rodaTd` | parte ×1 |
| `calotaTd` | parte ×1 |
| `garfoTd` | extrusao ×1, parte ×1, material ×1 |
| `hasteEsquerda` | parte ×1 |
| `hasteDireita` | parte ×1 |
| `alca` | extrusao ×1, parte ×1, material ×1 |

### Rodadas

| Rodada | Registrada | Medidas | Faces | Segundos da guarda | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-10 | passou | 560 | 0.3 (cache: recomeçou do passo 0 de 70) | 8 | 3 | sem decisão gravada |
| 2 | 2026-12-10 | passou | 292 | 0.48 (cache: recomeçou do passo 0 de 82) | 6 | 3 | sem decisão gravada |
| 3 | 2026-12-10 | passou | 881 | 0.65 (cache: recomeçou do passo 0 de 102) | 8 | 3 | sem decisão gravada |

Faces é o total de faces da malha. Segundos da guarda é o tempo da guarda do acervo na rodada, a primeira execução da receita na medição, e não o custo da receita: depende do cache por passo, que o registro mostra quando o gravou (recomeçou do passo n de total: com n acima de zero o cache estava quente e o tempo é só dos passos que mudaram; zero, a receita executou inteira); a rodada sem a nota do cache não diz o estado dele, e as rodadas sem o número são anteriores à gravação e não foram reescritas.

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Cesto em paineis chamferBox de 22 mm com janela grande por subtrair so nas laterais, sem arame. Rodas ao lado dos suportes (face contra face) para na… | atrito: o PLANO recusa nome de parte com underscore (letras e digitos) sem a mensagem dizer isso; custou uma volta; cilindro com eixo x poe o em no comeco do cilindro, nao no centro; a roda saiu interpenetrando o suporte ate… (e mais 1)
- rodada 2: nota: Juntas encostadas sem chanfro (cubo ou extrusão de planta chanfrada) para não formar V; o garfo em U passa 4 mm acima da roda para não a atravessar e… | atrito: a extrusão com eixo z inverte o eixo v do perfil para -y, e a ficha da operação não diz
- rodada 3: nota: Cesto e aro saem de lofts de planta arredondada com polos alem das faces e lajes tiradas, para ter fundo e borda planos sem V nem entalhe nos cantos.… | atrito: loft por contorno recusa subtrair porque so fecha com polo; a recusa nao aponta a saida (polo alem da face ma…; a ficha do loft nao diz que o contorno em y e lido como [z, x] (e mais 1)

Defeitos da rodada 3, a última com veredito:

- `alca`, superficie (facetado): cantos da seção do punho, visíveis na face de topo e na vista direita
- `assento`, superficie (facetado): quatro cantos da placa, vistos de frente na isométrica e na traseira
- `cesto`, superficie (facetado): cantos das janelas laterais e frontais

Observação do crítico: Conjunto coerente e legível. Só o acabamento dos cantos arredondados fica abaixo do prometido. Sem alvo, e só parte das vistas por parte foi aberta, a nota mede forma prometida e não fidelidade.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- cesto e aro em loft de planta arredondada com polos além das faces e lajes tiradas: os painéis separados deixavam entalhe em V nos cantos (rodada 2, nota 6), e a casca contínua não (rodada 3, nota 8)
- chassi, montantes e suportes em cubo, sem chanfro nas faces que encostam: o V dos chanfros lia como fresta (rodada 1)
- garfo em U com ponte sobre a roda e calota na face de fora: a roda presa só pela face foi apontada na rodada 1 e pedida pela sessão do jogo
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- cantos do assento, do punho e das janelas com poucos segmentos: é o estilo low poly, e a sessão do jogo aprovou a forma como está em 2026-12-10 (rodada 3)
- a ferramenta das rodadas parou por falta de convergência porque cada rodada julgou uma forma pedida diferente (rodadas 1 a 3)
<!-- dossie:a-mao:peca.divida:fim -->
