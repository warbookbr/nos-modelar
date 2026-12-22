# Referência: a ficha de quem conduz

A imagem principal vira medida antes de a peça ser modelada: primeiro o contorno de cada parte, em milímetro, e depois a prancha com as cotas. A imagem de apoio que mostra medida ausente na principal passa só pelo contorno, e dele a medida chega ao modelador. Você não desenha nem julga: despacha quem desenha, despacha o crítico e registra. Esta ficha traz só o passo de agora, e volta com o seguinte a cada `npm run lugar -- {{peca}}`.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

### Passo: contorno por desenhar

1. Confira a imagem. Ela é de frente para a vista, sem perspectiva, e o nome começa por `lateral`, `frontal`, `superior` ou `topo`, porque é do nome que a medida da peça tira a vista. Se o nome não serve, renomeie a imagem e os arquivos que nascem dela, e mude o nome no `papeis.json` e no `PLANO`.
2. Se a imagem é desenho de traço escuro, avise o desenhista de que a parte de uma semente só pode ficar com o traço de todas, e de que a fração na borda dá 1 mesmo assim. Só o mapa de partes mostra isso. Se duas partes vizinhas têm cinza parecido, o comando não vê a divisa: refaça a imagem com mais contraste entre elas.
3. Despache um `desenhador-de-contorno` novo com a mensagem abaixo.
4. Quando ele devolver, peça o lugar de novo. Enquanto o comando reprovar o contorno, ou o arquivo de regiões mudar sem ele rodar, o passo continua este.

### Passo: contorno por criticar

1. Abra o mapa de partes, `{{pacote}}/mapa-de-partes.png`, e confira só se a imagem está inteira e legível.
2. Grave a ficha do crítico num arquivo fora do repositório: `npm run lugar -s -- {{peca}} --papel=critico > <arquivo>`. Ela não traz sementes, notas nem o que mudou.
3. Despache um `critico-visual` novo com a mensagem abaixo e nada mais.
4. Guarde a resposta inteira num arquivo e registre-a sem editar. Nota 9 ou mais fecha. Abaixo disso o contorno volta a quem desenha, até três rodadas.

### Passo: prancha por desenhar

1. Leve à pessoa a medida que nenhuma imagem mostra, se o alinhamento não a tem. A resposta vai para a `forma` da parte no `PLANO` e para a tabela de medidas.
2. Se duas vistas dão números diferentes para a mesma medida, a pessoa diz qual vale. Só com essa decisão a cota leva `prevalece`.
3. Despache um `desenhista-de-prancha` novo com a mensagem abaixo.
4. Quando ele devolver, peça o lugar de novo. A prancha com colisão, com cota sem declarar ou mais velha que os contornos deixa o passo onde está.

### Passo: prancha por criticar

1. Abra a prancha, `{{base}}.prancha.png`, e confira só se ela está inteira e legível.
2. Grave a ficha do crítico num arquivo fora do repositório: `npm run lugar -s -- {{peca}} --papel=critico > <arquivo>`. Ela não traz escolhas, notas nem o que mudou.
3. Despache um `critico-visual` novo com a mensagem abaixo e nada mais.
4. Guarde a resposta inteira num arquivo e registre-a sem editar. Nota 9 ou mais fecha. Abaixo disso, a cota errada volta ao desenhista da prancha e a forma errada volta ao contorno; o lugar diz qual dos dois.
5. Com a prancha fechada, mostre-a à pessoa ao lado da imagem, com a nota.

### Passo: decisão da pessoa

Três rodadas passaram sem nota 9, e nenhum agente estende o limite. Mostre à pessoa a imagem, o desenho e os defeitos do estado acima, com a sua recomendação, e grave o que ela decidir:

- Ela aceita com o defeito em aberto: `{{registrar}} --aceite-humano --por="<quem, AAAA-MM-DD: palavras>" --pendencias="<o que ficou>"`.
- Ela quer tentar de novo, com outra imagem ou com a ferramenta corrigida: `{{registrar}} --nova-serie --por="<quem, AAAA-MM-DD: palavras>"`, que guarda a série e recomeça a contagem.

A resposta por delegação leva em `--por` as palavras com que ela delegou.

### A mensagem do despacho

{{despacho}}

## As ferramentas daqui

- Registrar o veredito: `{{registrar}} --registrar=<arquivo> --por="critico-visual, <AAAA-MM-DD>"`. Ele aceita a resposta inteira do crítico e recusa o veredito dado a outro desenho, o segundo sobre o mesmo desenho reprovado, e o desenho que o comando reprovou.
- Gerar o desenho de novo: `{{gerar}}`
- Saber onde a peça está: `npm run lugar -- {{peca}}`

## O que se pode gravar

As rodadas e o aceite, pelos comandos; o papel de cada imagem e o `mede` do apoio em `referencias/papeis.json`; a resposta da pessoa no `PLANO` e no `ALINHAMENTO.md`. O arquivo de regiões, o das cotas e o veredito não se editam aqui, e a receita não ganha passo.

## A saída

O fechamento, por nota ou por aceite, do contorno de toda imagem em uso e da prancha da principal. O arquivo gravado não basta, e o fechamento deixa de valer quando o desenho muda depois dele. O lugar seguinte é `escolher-forma`, se ficou uma escolha em aberto, ou `modelar-parte`.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `papel-das-imagens`: quando faltar decidir qual imagem é principal, apoio ou substituída.
- `prancha-por-medida`: quando a peça é carroceria ou carenagem com medidas declaradas, sem imagem de que tirar contorno.
- `leitura-combinada`: quando a pessoa quiser a prancha conferida região por região contra a imagem.
- `imagem-e-escala`: quando duas vistas divergem na proporção.
