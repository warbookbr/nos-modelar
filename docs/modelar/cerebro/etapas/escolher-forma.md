# Escolher a forma: a pessoa decide vendo

Ficou em aberto uma escolha que não se resolve em palavras. Aqui você mostra as opções lado a lado, feitas pelas operações da peça, junto da imagem quando ela existe, e grava a escolha nas palavras da pessoa. A peça segue sem geometria até lá.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Leia o que está em disputa no campo `plano` do esboço, dito no estado. Se uma decisão acima já responde, não mostre de novo: grave-a com as palavras que estão lá.
2. Escreva as opções em `{{esboco}}.esboco.json`, em milímetro. São duas ou três, cada uma com uma diferença que se vê, e tudo o mais fica igual nelas. Entra só a parte em disputa e o que for preciso para ela se ler, com as medidas do `PLANO` e, se há contorno, as dele. `titulo` é o nome curto que a pessoa vai dizer, e `nota` diz em uma frase o que muda.
   - A opção que precisa de código, como uma chapa, vai num módulo `{{esboco}}.esboco.mjs`, e o `.esboco.json` leva só o `titulo` e a `nota` de cada uma.
   - Se a peça já tem geometria e a escolha é de valor, declare `VARIANTES` na receita e rode `npm run variantes`; o `.esboco.json` leva o `titulo` igual ao `nome` de cada variante, e a `nota`.
3. Monte sem abrir a bancada. O comando imprime, por opção, as partes, a caixa em milímetro e quem encosta ou atravessa quem. A opção que o núcleo recusa não é opção: corrija-a ou troque-a. A caixa tem de dar as medidas combinadas.
4. Gere a imagem, com a vista que mostra a diferença, e com `--referencia` quando há imagem do objeto.
5. Abra a imagem com `Read` antes de mostrá-la e confira: cada opção mostra a diferença que a `nota` promete, nada foi cortado, nenhuma forma saiu virada ou solta, e o que devia ser igual está igual. O comando imprime que a câmera é a mesma. Se a pessoa não veria a diferença, troque a vista ou aumente a diferença, e gere de novo.
6. Mostre a imagem à pessoa com uma frase por opção e a sua recomendação, e pergunte qual se parece mais com o objeto. Se ela pede uma mistura ou nenhuma serve, escreva a opção nova e volte ao passo 3.
7. Grave a escolha pelo comando, com as palavras dela. Depois escreva a forma escolhida, com os números da opção, na `forma` da parte no `PLANO`, e a medida que mudou na tabela do `ALINHAMENTO.md`. O `PLANO` que muda por esta escolha não pede outro aceite; se mudar mais alguma coisa, pergunte de novo.

O agente despachado não escolhe pela pessoa: ele para no passo 5 e devolve a imagem, as frases e a recomendação a quem conduz.

### O esboço

```json
{ "emAberto": true, "plano": "a ponta da alça: de quina viva ou chanfrada", "vista": "esquerda",
  "opcoes": [
    { "titulo": "quina viva", "nota": "a ponta termina em aresta viva", "formas": [
      { "id": "corpo", "op": "cubo", "args": { "larg": 60, "alt": 80, "prof": 60 }, "centro": [0, 40, 0] },
      { "id": "alca", "op": "cubo", "args": { "larg": 12, "alt": 12, "prof": 40 }, "encosta": { "id": "corpo", "lado": "+z" } } ] },
    { "titulo": "chanfrada", "nota": "as arestas da ponta são cortadas em 3 mm", "formas": [
      { "id": "corpo", "op": "cubo", "args": { "larg": 60, "alt": 80, "prof": 60 }, "centro": [0, 40, 0] },
      { "id": "alca", "op": "chamferBox", "args": { "larg": 12, "alt": 12, "prof": 40, "chanfro": 3 }, "encosta": { "id": "corpo", "lado": "+z" } } ] } ] }
```

Cada forma tem `id`, a operação do núcleo em `op` com os `args`, e a posição: `centro`, `sobre` outra forma, ou `encosta` com o lado em que ela toca. Os `args` são os que `npm run capacidade -- <operação>` lista, em milímetro.

## As ferramentas daqui

- Montar e conferir os números: `npm run esboco:nucleo -- {{esboco}}.esboco.json --so-montar`
- Gerar a imagem: `npm run esboco:nucleo -- {{esboco}}.esboco.json --vista=<vista> --referencia=<imagem> --saida=<png fora do repositório>`. As vistas são `isometrica`, `frontal`, `traseira`, `direita`, `esquerda`, `superior` e `inferior`, e `--vistas=<a,b>` mostra mais de uma. A `esquerda` olha do mesmo lado que a imagem lateral.
- Comparar valores numa peça pronta: `npm run variantes -- {{foco}} --vista=<vista>`
- Gravar a escolha: `npm run escolha -- {{peca}} --opcao="<titulo>" --por="<quem>, <AAAA-MM-DD>: <palavras>"`
- Saber onde a peça está: `npm run lugar -- {{peca}}`

## O que se pode gravar

O esboço e, com a escolha gravada, a `forma` da parte no `PLANO` e a medida no `ALINHAMENTO.md`. O campo `escolha` só se grava pelo comando. A receita não ganha passo aqui, fora `VARIANTES` na peça que já tem geometria.

## A saída

O campo `escolha` no esboço, com a opção e as palavras da pessoa. Se outro esboço está em aberto, o lugar continua este, com o foco nele. Depois vem `modelar-parte`, e a escolha aparece entre as decisões da ficha do modelador.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `esboco`: quando a forma pedir giro, repetição, espelho ou contorno desenhado.
- `variantes`: antes de escrever `VARIANTES` na receita.
- `opcoes-de-forma`: quando a escolha pedir um crítico antes de ir à pessoa.
