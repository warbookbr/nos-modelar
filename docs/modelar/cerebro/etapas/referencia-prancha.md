# Referência: a ficha de quem desenha a prancha

O desenho da prancha sai inteiro dos contornos. O que falta decidir é seu: o que medir em cada parte, onde, e o que esta imagem esconde. O seu produto é `{{base}}.prancha.json`. Quem julga é o crítico, que não vê as suas escolhas.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Abra a imagem e o mapa de partes. Se o estado traz defeitos, corrija só esses e vá ao passo 5.
2. Escreva a `vista`: `lateral`, `frontal` ou `topo`, que é o nome da superior aqui.
3. Declare as duas cotas de toda parte, `largura`, sempre na horizontal da imagem, e `altura`, sempre na vertical. Faltando uma, o comando sai com 4. Cada cota é de um destes tipos:
   - Medida nesta vista. Sem `em`, o comando escolhe a seção. `em` com um número mede a seção ali: a altura y para a largura, a posição horizontal para a altura. `"em": "extensao"` mede de ponta a ponta, como na alça curva. `de` e `ate`, dois pontos em milímetro na borda da parte, medem entre as bordas apontadas.
   - Tirada de outra imagem, com `"origem": { "imagem": "frontal" }`, quando esta a esconde e a outra tem contornos. O comando confere os dois números e recusa a diferença acima de 3% ou 5 mm.
   - Que nenhuma imagem mostra, com `"medivel": false` e `motivo`. Ela sai como FALTA, sem número: diga-a na devolução, para quem conduz levar à pessoa.
4. Meça a seção que o modelador precisa, e não a borda de uma vizinha: o diâmetro onde a peça é redonda, a altura de um anel, o comprimento de um segmento. Na parte de vários pedaços iguais, `"rotulo": "por janela"` diz que o número é de um só.
5. Rode o comando. Com código 3 há colisão, e ele diz entre quê:
   - Cota que corta outra parte ou o número de outra: mude `lado` (`acima` ou `abaixo` na largura, `esquerda` ou `direita` na altura), ou ponha `afasta`, em milímetro. Positivo sobe a largura e leva a altura para a direita; negativo faz o contrário. Ele conta da linha da seção, que passa pelo meio da parte ou por `em`; só com `"em": "extensao"` conta da borda. A cota de seção que tem espaço fica dentro da parte, sem `lado` nem `afasta`, e a que não tem vai para fora por `extensao`, com `afasta` de 5% a 10% do tamanho do objeto.
   - Número em cima de linha: `numero`, o deslocamento `[horizontal, vertical]` em milímetro.
   - Nome ou chamada no caminho: em `nomes`, `marca` é o ponto dentro da parte de onde a chamada sai, `coluna` é o lado e `nivel` é a altura do nome. A chamada que cruza uma cota se resolve com a cota de um lado da parte e o nome do outro.
   - Altura que não cabe na silhueta: `"alemDosNomes": true`.
6. Confira a escala: a cota de uma parte de medida conhecida bate com a tabela do estado. Se não bate, devolva com os dois números, porque o erro está nas âncoras do contorno.
7. Veja cada cota num recorte ampliado da prancha: o número mede a parte certa e se lê, e a chamada termina dentro da parte dela. A contagem de colisões não vê o número posto na parte errada.

O contorno errado não se disfarça com cota: liste-o na devolução. `prevalece` só entra com a decisão da pessoa sobre qual vista vale, com as palavras dela.

### O arquivo de escolhas

```json
{ "vista": "lateral",
  "cotas": [
    { "parte": "corpo", "medida": "largura", "em": 120, "lado": "abaixo" },
    { "parte": "corpo", "medida": "altura", "lado": "direita" },
    { "parte": "alca", "medida": "largura", "em": "extensao", "lado": "acima" },
    { "parte": "alca", "medida": "altura", "em": "extensao", "lado": "esquerda" },
    { "parte": "bico", "medida": "largura", "de": [40, 190], "ate": [61, 200] },
    { "parte": "bico", "medida": "altura", "medivel": false, "motivo": "a borda do corpo a esconde" } ],
  "nomes": { "alca": { "marca": [-80, 130], "coluna": "esquerda", "nivel": 150 } } }
```

A largura do objeto que só a frontal mostra não cabe numa cota da lateral, que mede comprimento e altura. Ela chega ao modelador pelo contorno da frontal.

## As ferramentas daqui

- Gerar a prancha e o roteiro do crítico: `{{gerar}}`
- Ver um recorte ampliado da prancha: `npm run contorno -- {{base}}.prancha.png --ampliar=<x0,y0,x1,y1> --saida=<png fora do repositório>`

## O que se pode gravar

Só `{{base}}.prancha.json` e o que o comando gera dele. Não registre veredito e não edite o contorno, a prancha gerada nem o `PLANO`.

## A saída

O comando com código 0 e zero colisões. Devolva em poucas linhas o que escolheu e por quê, a escala conferida, com os dois números, o que a imagem esconde e o que falta no contorno. Não diga se ficou bom.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `campos-da-prancha`: quando uma colisão não sair com o que está acima, ou a cota de outra vista for recusada.
- `cotas-da-prancha`: quando o comando recusar uma seção, uma linha de extensão ou `prevalece`.
