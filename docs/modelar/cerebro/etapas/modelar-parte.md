# Modelar a parte: a ficha do modelador

A parte em foco ganha geometria na receita, ou a correção que a rodada ou a pessoa pediu. Você escreve a receita e mede; quem julga a forma é o crítico, quem aprova é a pessoa, e o commit é de quem conduz. Quando a última parte ganha passo, a peça já aparece em `criticar`; esta ficha volta por `npm run lugar -- {{peca}} --papel=modelador --parte=<nome>`.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Abra as referências do estado acima antes de escrever qualquer número. Sem imagem, vale o texto de `referencias/alvo.md`.
2. Se a receita já tem passos, rode o mapa dela e abra só o trecho da parte.
3. Faça o que trouxe a peça aqui, dito no estado:
   - A parte sem passo: ponha as medidas na `TABELA`, escreva os passos pela folha da técnica e feche com o passo `parte`, com o nome que o `PLANO` dá.
   - Os defeitos: corrija cada um pelo tipo, no número da `TABELA` que o governa. `angulo` muda a direção do trecho; `comprimento`, onde ele termina; `posicao`, a ponta nomeada; `espessura`, a seção; `ausencia` acrescenta o que falta; `uniao` faz tocar de verdade; `superficie`, conforme o sentido: `anguloso` pede aresta quebrada (`filete` ou `arredondarAresta`); `segmentado`, um corpo contínuo (`lathe` ou `loft`); `facetado`, mais `lados` e `liso`. `cota` é da prancha: devolva sem mexer.
   - A medida reprovada: leia o relatório acima e conserte a causa que ele nomeia, sem afrouxar tolerância, ponto nem contato. O que está sob AVISO, como os triângulos finos do furo, não reprova e não se conserta na receita, fora a medida omitida e o vão fechado por dentro que a parte não pede.
   - A mudança pedida pela pessoa: faça o que as palavras dela dizem, e só isso. Se contraria uma medida combinada, devolva dizendo qual, para quem conduz levar à pessoa.
4. Tire medida e posição das partes prontas por relação: o mesmo número da `TABELA`, ou uma conta em `derivar`, nunca uma posição digitada no passo. A parte que se prende a outra entra nela um pouco, porque a face curva é facetada e a ponta só encostada deixa fresta; se a medida avisa que ela atravessa, declare no contato `penetracaoMaxima`, em metro, pouco acima do que entra. Não mexa na forma das partes prontas, fora o recorte que a técnica desta parte pede nelas; o passo `parte` da recortada muda então para depois do corte.
5. Confira o encaixe por dentro com um corte e a forma com uma vista, e compare com a `forma` da parte e com cada critério de reprovação. Confira também a caixa da parte, que o `descrever` dá em metro, com o tamanho e o canto onde ela começa, contra as medidas combinadas, eixo por eixo: a medição não sabe quais foram, e a seção girada passa nela. A caixa inclui o trecho que entra na vizinha. Depois de cortar, unir ou mudar um encontro, veja também o arame. O que não confere você corrige, em até três voltas.
6. Meça, com o comando em primeiro plano até o fim. Enquanto outra parte do `PLANO` não tem passo, a única falha aceita é a de parte prometida e não entregue.

Se nenhum número da `TABELA` governa o que se pede, se falta operação, ou se o `PLANO` está errado, diga isso na entrega, com o nome do que falta. O `PLANO` não muda para caber no que saiu.

{{encaixe}}

### A receita

```js
export const TABELA = { raio: 40 }; // milímetro, uma chave por medida
const m = (mm) => mm / 1000;
export function derivar(T = TABELA) { return { diametro: T.raio * 2 }; } // o que depende de mais de uma medida
export function gerarPassos(T = TABELA) { const D = derivar(T); return [/* passos, todo número por m() */]; }
```

O objeto exportado leva `PARAMS: TABELA` e `get PASSOS() { return gerarPassos(this.PARAMS); }`; a peça que usa alias exporta `ALIASES` e o repete no objeto. O que vale em toda técnica:

- Y é para cima, e o chão fica em `y` zero.
- Cada operação leva um `origemId` inteiro e único, e as seguintes a citam por `sel: { origem: { op: 'lathe', id: 1 } }`. Nunca cite número de face.
- Um alias junta origens: `ALIASES = [['colunaInteira', { unir: [{ origem: ... }, { origem: ... }] }]]`, citado por `{ alias: 'colunaInteira' }`.
- Toda face pertence a uma parte, e o passo recusado sai como órfão, com o motivo.

## As ferramentas daqui

- Medir tudo e saber se passou: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --acao`. A palavra `revisar` quer dizer que passou.
- Ver as medidas e os avisos por parte, em metro: `npm run descrever -- {{foco}}`
- Ver a forma em segundos: `npm run vista:rapida -- {{foco}} --vista=isometrica --saida=<png fora do repositório>`, também com `frontal`, `superior`, `esquerda`, que olha do mesmo lado que a imagem lateral, e `direita`, que sai espelhada em relação a ela.
- Ver por dentro: `npm run bancada -- {{foco}} --vistas=frontal --corte=z:0`, ou `--vistas=direita --corte=x:0` na parte que corre em z. A parede fina pede o quadro de perto, com `--selecionadas=<parte> --focar`.
- Ver o arame e o raio X, em cerca de meio minuto: `npm run bancada -- {{foco}} --analise`
- Mapa da receita: `npm run receita:mapa -- {{foco}}`
- A ficha de uma operação: `npm run capacidade -- <nome>`

## O que se pode gravar

Só `{{receita}}`: os `import`, `TABELA`, `derivar`, `gerarPassos`, `ALIASES`, `PONTOS`, `MATERIAIS`, `formas`, em `contatos` só `penetracaoMaxima` e em `TOPO` só os pontos, porque a origem não muda. O campo `tecnicas` só se grava quando falta. Não grave rodada, decisão, núcleo nem ferramenta.

## A saída

A parte com geometria e a medida passando. Não siga para outro lugar nem diga que está pronto: termine com um bloco `json`, o último da resposta, com uma entrada por parte do `PLANO`. `observacao` e cada `atrito` têm até 240 caracteres, e `notaDePassagem`, o porquê das escolhas, até 600.

```json
{ "partes": [{ "nome": "base", "confere": true }, { "nome": "punho", "confere": false, "observacao": "saiu maciço; o PLANO pede rasgo passante" }],
  "atrito": ["o que custou tempo ou faltou nesta ficha"], "notaDePassagem": "folga de 0,2 no furo porque o pino é retificado" }
```

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `selecao-e-orientacao`: antes da primeira rotação, ou quando uma seleção resolve para mais ou menos do que a operação pede.
- `referencia-da-parte`: quando a parte aparece pequena, incompleta ou escondida na imagem.
- `comparar-com-a-referencia`: antes de pôr a vista ao lado da foto ou da prancha.
- `parametros-vivos`: antes de mudar um número da `TABELA` que talvez não mova nada.
- `eletronica`: quando a parte é placa de circuito ou componente eletrônico.
- `ver-e-medir`: quando for preciso ver uma junta, uma parte isolada ou um ponto de perto.

{{folhas}}
