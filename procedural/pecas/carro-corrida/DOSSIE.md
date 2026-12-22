# Dossiê: carro-corrida

Gerado por `npm run dossie -- carro-corrida` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-corrida --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: carro de corrida de rodas descobertas de 4518 mm de comprimento, 2294 mm de largura e 1293 mm de altura, com monocoque laranja, asas cinza, pontões e quatro rodas grandes
- Escala: comprimento total do carro, de z -2259 a 2259, da asa traseira à placa da asa dianteira, 4518 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `asaDianteira`: lâmina cinza de 1236 mm de largura, de y 177 a 353 e z 1906 a 2171, na ponta do nariz. Técnica declarada: cubo encostado na face da frente do nariz
  - `placaAsaDianteiraDir`: placa laranja de x 618 a 794, de z 1729 a 2259, com o topo inclinado de y 530 a 441, na ponta direita da asa. Técnica declarada: extrusao em x de perfil lateral trapezoidal
  - `placaAsaDianteiraEsq`: placa laranja de x -794 a -618, de z 1729 a 2259, com o topo inclinado de y 530 a 441, na ponta esquerda da asa. Técnica declarada: extrusao em x de perfil lateral trapezoidal
  - `nariz`: prisma laranja de 534 mm de largura, de z 576 a 1906, que sobe de y 353 na asa até o deck em y 862, com uma quebra curta na ponta. Técnica declarada: extrusao em x de perfil lateral
  - `bracoFrenteDir`: haste cinza de 165 mm de diâmetro de x 267 a 530 e disco de 386 mm até x 618, no eixo da roda da frente direita. Técnica declarada: lathe em torno de x, com o degrau do disco no perfil
  - `bracoFrenteEsq`: haste cinza de 165 mm de diâmetro de x -530 a -267 e disco de 386 mm desde x -618, no eixo da roda da frente esquerda. Técnica declarada: lathe em torno de x, com o degrau do disco no perfil
  - `monocoque`: corpo laranja de y 177 ao deck em 862, que alarga de 267 a 618 de meia-largura em z 576 a 292, desce em rampa de z -359 a -1906 e termina em bloco baixo até z -2259. Técnica declarada: interseção do perfil lateral extrudado em x com a planta extrudada em y
  - `pontaoDir`: pontão cinza de x 618 a 1059, de y 177 a 530, com a quina de fora cortada, de z -767 a 292. Técnica declarada: extrusao em z de seção frontal
  - `pontaoEsq`: pontão cinza de x -1059 a -618, de y 177 a 530, com a quina de fora cortada, de z -767 a 292. Técnica declarada: extrusao em z de seção frontal
  - `aletaDir`: caixa laranja de x 618 a 971, de y 686 a 862 e z 116 a 292, sobre a lateral direita do monocoque. Técnica declarada: cubo encostado na lateral do monocoque
  - `aletaEsq`: caixa laranja de x -971 a -618, de y 686 a 862 e z 116 a 292, sobre a lateral esquerda do monocoque. Técnica declarada: cubo encostado na lateral do monocoque
  - `cockpit`: bloco oval claro de y 862 a 1116, de 890 mm de largura, com a frente arredondada em z 171 e o fundo reto em z -359. Técnica declarada: extrusao em y da planta oval
  - `cobertura`: cunha laranja escura atrás do cockpit, de 445 a 187 de meia-largura, com o topo descendo de y 1116 a 698, de z -359 a -1906. Técnica declarada: interseção do perfil lateral extrudado em x com a planta extrudada em y
  - `nadadeira`: bloco laranja de 236 mm de largura sobre o fim do cockpit, até y 1293, que desce em rampa pela cobertura até z -1418. Técnica declarada: interseção do perfil lateral extrudado em x com a planta extrudada em y
  - `asaTraseira`: lâmina cinza de 882 mm de largura, de y 858 a 946 e z -2259 a -1729, entre as placas traseiras. Técnica declarada: cubo encostado nas faces de dentro das placas
  - `placaAsaTraseiraDir`: placa laranja de x 441 a 618, de z -2259 a -1729, de y 177 até um topo inclinado de 1034 a 1123, com o chanfro do fundo. Técnica declarada: extrusao em x de perfil lateral
  - `placaAsaTraseiraEsq`: placa laranja de x -618 a -441, de z -2259 a -1729, de y 177 até um topo inclinado de 1034 a 1123, com o chanfro do fundo. Técnica declarada: extrusao em x de perfil lateral
  - `rodaFrenteDir`: pneu escuro de 1059 mm de diâmetro, de x 618 a 1135, com os ombros chanfrados, fora da carroceria, na frente à direita. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaFrenteEsq`: pneu escuro de 1059 mm de diâmetro, de x -1135 a -618, com os ombros chanfrados, fora da carroceria, na frente à esquerda. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaTrasDir`: pneu escuro de 1059 mm de diâmetro, de x 618 a 1135, com os ombros chanfrados, fora da carroceria, atrás à direita. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaTrasEsq`: pneu escuro de 1059 mm de diâmetro, de x -1135 a -618, com os ombros chanfrados, fora da carroceria, atrás à esquerda. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `aroFrenteDir`: anel laranja de 291 a 450 mm de raio e 12 mm de espessura, de x 1135 a 1147, na face de fora do pneu da frente direita. Técnica declarada: lathe em torno de x
  - `aroFrenteEsq`: anel laranja de 291 a 450 mm de raio e 12 mm de espessura, de x -1147 a -1135, na face de fora do pneu da frente esquerda. Técnica declarada: lathe em torno de x
  - `aroTrasDir`: anel laranja de 291 a 450 mm de raio e 12 mm de espessura, de x 1135 a 1147, na face de fora do pneu de trás direito. Técnica declarada: lathe em torno de x
  - `aroTrasEsq`: anel laranja de 291 a 450 mm de raio e 12 mm de espessura, de x -1147 a -1135, na face de fora do pneu de trás esquerdo. Técnica declarada: lathe em torno de x
  - `cuboFrenteDir`: disco cinza de 582 mm de diâmetro e 12 mm de espessura no centro do aro da frente direita. Técnica declarada: lathe em torno de x
  - `cuboFrenteEsq`: disco cinza de 582 mm de diâmetro e 12 mm de espessura no centro do aro da frente esquerda. Técnica declarada: lathe em torno de x
  - `cuboTrasDir`: disco cinza de 582 mm de diâmetro e 12 mm de espessura no centro do aro de trás direito. Técnica declarada: lathe em torno de x
  - `cuboTrasEsq`: disco cinza de 582 mm de diâmetro e 12 mm de espessura no centro do aro de trás esquerdo. Técnica declarada: lathe em torno de x
- Critérios de reprovação:
  - o conjunto não mede 4518 mm de comprimento, 2294 mm de largura ou 1293 mm de altura, ou alguma roda não toca o chão
  - um lado do carro difere do outro em medida ou posição de peça simétrica
  - a planta do monocoque não é estreita no nariz e larga atrás, com a cintura de 534 mm de largura entre a asa e as aletas
  - as rodas ficam dentro de arco ou de caixa de roda, em vez de fora da carroceria, ou o pneu atravessa o monocoque
  - a asa traseira não fica solta no alto, apoiada só nas duas placas laterais, ou a asa dianteira não tem as duas placas nas pontas
  - o cockpit não é um bloco oval claro acima do deck, ou a cobertura e a nadadeira não descem em rampa até a asa traseira
  - as rodas da frente não têm braço até o nariz ou os pontões não ficam ao lado do monocoque, de z -767 a 292
  - a silhueta lateral ou superior não confere com a referência em mais de cinco por cento do comprimento

### Operações

Passos da receita: 107. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `asaDianteira` | cubo ×1, parte ×1, material ×1 |
| `placaAsaDianteiraDir` | extrusao ×1, parte ×1, material ×1 |
| `placaAsaDianteiraEsq` | extrusao ×1, parte ×1, material ×1 |
| `nariz` | extrusao ×1, parte ×1, material ×1 |
| `bracoFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `bracoFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `monocoque` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `pontaoDir` | extrusao ×1, parte ×1, material ×1 |
| `pontaoEsq` | extrusao ×1, parte ×1, material ×1 |
| `aletaDir` | cubo ×1, parte ×1, material ×1 |
| `aletaEsq` | cubo ×1, parte ×1, material ×1 |
| `cockpit` | extrusao ×1, parte ×1, material ×1 |
| `cobertura` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `nadadeira` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `asaTraseira` | cubo ×1, parte ×1, material ×1 |
| `placaAsaTraseiraDir` | extrusao ×1, parte ×1, material ×1 |
| `placaAsaTraseiraEsq` | extrusao ×1, parte ×1, material ×1 |
| `rodaFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- monocoque, cobertura do motor e nadadeira por interseção do perfil lateral com a planta: neste carro a forma vive na planta (cabeçalho da receita; silhueta com média de 1 mm e máxima de 13 mm, `referencias/alvo.md`)
- faces para fora: em `bracoFrenteEsq`, o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- cubo da roda em disco chato, aro em peça separada de 12 mm e manchas de cor só aproximadas: diferenças para a fonte listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
