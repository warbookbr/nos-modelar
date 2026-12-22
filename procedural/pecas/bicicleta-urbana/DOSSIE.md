# Dossiê: bicicleta-urbana

Gerado por `npm run dossie -- bicicleta-urbana` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- bicicleta-urbana --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.


Planos encerrados que citam o objeto (o texto está no git, no commit que a crônica indica):

- `2026-11-29-mesma-malha-em-qualquer-motor.md`: Mesma malha em qualquer motor (2026-11-29): a ferramenta npm run malha:motores e os cinco ensaios; a malha é igual entre Node 20 e 22 e entre Manifold 3.5.4 e 3.5.5, e no Chromium difere no último dígito salvo o pneu da roda esportiva e a bicicleta urbana, levados a investigação (commit `da019f9a`)

## O alvo

- Objeto: bicicleta urbana de marcha única, rodas de 670 mm, entre-eixos de 1000 mm, quadro médio de alumínio, guidão riser de 722 mm
- Escala: diâmetro externo do pneu, 670 mm
- Referências: `referencias/alvo.md`
- Partes do plano:
  - `quadro`: tubos redondos: superior, inferior (mais grosso), do selim, caixa de direção grossa, 2 gancheiras superiores que chegam à luva do tubo do selim logo abaixo da braçadeira, 2 inferiores, abraçadeira do canote, movimento c…. Técnica declarada: loft de seções circulares entre nós derivados; lathe no movimento central
  - `garfo`: garfo reto: cabeça larga e arredondada, duas pernas que afinam e convergem até as pontas do eixo, e coluna coaxial à caixa de direção. Técnica declarada: loft circular por perna, ponte e coluna
  - `rodaDianteira`: cubo com porcas, 36 raios cruzados e aro, centrados entre as pernas do garfo. Técnica declarada: lathe de aro e cubo; raios por loft e arranja radial
  - `pneuDianteiro`: pneu de 48 mm de largura e 42 mm de altura, com sulcos, assentado no aro da roda dianteira. Técnica declarada: lathe do perfil do pneu
  - `pneuTraseiro`: pneu de 48 mm de largura e 42 mm de altura, com sulcos, assentado no aro da roda traseira. Técnica declarada: lathe do perfil do pneu
  - `rodaTraseira`: cubo com porcas, 36 raios cruzados e aro, centrados entre as gancheiras. Técnica declarada: lathe de aro e cubo; raios por loft e arranja radial
  - `mesa`: braçadeira na coluna, pescoço curto inclinado para a frente e para cima e braçadeira que segura o guidão pelo centro. Técnica declarada: loft circular
  - `guidao`: guidão riser de 722 mm: sai da mesa subindo em cerca de 30 graus por uns 70 mm e segue subindo suave, uns 6 graus, até as pontas, recuando levemente. Técnica declarada: loft circular ao longo de caminho calculado
  - `manoplas`: duas manoplas cilíndricas nas pontas do guidão. Técnica declarada: loft circular sobre o mesmo caminho das pontas
  - `canote`: tubo fino dentro do tubo do selim, coaxial, saindo acima dele. Técnica declarada: loft circular coaxial ao tubo do selim
  - `selim`: assento acolchoado arredondado, bico estreito e traseira larga, dois trilhos e braçadeira. Técnica declarada: loft de seções elípticas; trilhos em loft; lathe da braçadeira
  - `pedivela`: coroa de 40 dentes (um cubo por dente) sobre aro, aranha de cinco braços à vista dentro de um anel protetor escuro, eixo com tampa e dois braços opostos, achatados e afunilados, no movimento central. Técnica declarada: dentes por cubo e arranja radial; aro, cubo e anel do protetor em lathe; braços em extrusão do contorno de lado, em dois degraus
  - `pedais`: dois pedais de plataforma iguais, duas barras laterais com janela retangular, corpo cilíndrico no meio e fileira de pinos, cada um num eixo na ponta do braço. Técnica declarada: extrusão com furo das barras, cubos dos pinos, lathe do corpo e do eixo
  - `catraca`: pinhão de 16 dentes no cubo traseiro, no plano da coroa. Técnica declarada: lathe com 16 lados
  - `corrente`: corrente de elos simples ligando a coroa à catraca por dois trechos retos e dois enrolamentos. Técnica declarada: cubo de elo repetido por arranja linear e radial
- Critérios de reprovação:
  - uma roda fora do centro entre as pernas do garfo ou das gancheiras
  - o pneu toca ou atravessa quadro, garfo ou gancheira
  - a corrente não liga a coroa à catraca, ou coroa e catraca fora do mesmo plano x
  - o selim ou o guidão abaixo do tubo superior
  - o canote ou a coluna do garfo fora do eixo do tubo que os recebe
  - guidão diferente da vista frontal: largura perto de 722 mm, saída da mesa subindo em ângulo e pontas subindo suave e recuando

### Operações

Passos da receita: 635. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `moldura-e` (fora do `PLANO`) | extrusao ×1, arredondarAresta ×6, parte ×8, material ×7 |
| `pedais` | extrusao ×6, subtrair ×6, parte ×86, material ×84, cubo ×8, lathe ×74 |
| `moldura-d` (fora do `PLANO`) | extrusao ×1, arredondarAresta ×6, parte ×8, material ×7 |
| `quadro` | loft ×9, liso ×4, extrusao ×2, lathe ×3, unir ×2, friso ×1, parte ×4, material ×4 |
| `garfo` | loft ×6, liso ×6, lathe ×2, unir ×2, friso ×1, parte ×6, material ×6 |
| `mesa` | loft ×2, liso ×3, lathe ×1, extrusao ×15, unir ×1, subtrair ×5, rotaciona ×5, parte ×7, material ×7 |
| `guidao` | loft ×1, liso ×1, parte ×1, material ×1 |
| `manoplas` | loft ×2, liso ×2, parte ×2, material ×2 |
| `canote` | loft ×2, liso ×2, parte ×2, material ×2 |
| `selim` | loft ×4, liso ×2, lathe ×1, parte ×5, material ×5 |
| `rodaDianteira` | lathe ×4, liso ×4, loft ×4, arranja ×4, parte ×12, material ×12 |
| `pneuDianteiro` | lathe ×1, liso ×1, parte ×1, material ×1 |
| `rodaTraseira` | lathe ×4, liso ×4, loft ×4, arranja ×4, parte ×12, material ×12 |
| `pneuTraseiro` | lathe ×1, liso ×1, parte ×1, material ×1 |
| `corrente` | cubo ×4, rotaciona ×4, arranja ×4, parte ×8, material ×8 |
| `pedivela` | lathe ×6, liso ×8, cubo ×1, arranja ×1, loft ×12, parte ×20, material ×20 |
| `catraca` | lathe ×1, liso ×1, parte ×1, material ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- quadro numa união só, com o cordão de solda pelo `friso` na costura: a pessoa tinha reprovado por imagem a ponta alargada de cada tubo, que parecia luva (plano da costura em nó de tubos; aprovada por imagem em 2026-11-16)
- pneus como partes separadas do quadro e do garfo: a folga mínima de 5 mm passa a ser medida pela malha (commit `5a7bd75e2`, 2026-11-15)
- faces para fora: a porca direita do cubo de cada roda (`rodaDianteira` e `rodaTraseira`) tinha o perfil do `lathe` escrito descendo por fora, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 escreve o perfil subindo, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- face quase degenerada em `quadro` (dobro da área de 1,61e-9 m², abaixo do piso da peça inteira): a `guarda:acervo` de 2026-12-22 avisa e não reprova, e a peça sairia inconclusiva na auditoria de interseções se entrasse inteira numa montagem; não há decisão da pessoa gravada sobre isto
- malha diferente entre o Node e o Chromium por empate de último dígito no refino da costura: medido no ensaio entre motores de 2026-11-29 e está no BACKLOG
<!-- dossie:a-mao:peca.divida:fim -->
