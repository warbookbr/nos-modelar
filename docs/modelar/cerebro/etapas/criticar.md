# Criticar: a receita ganha o julgamento de quem não a fez

Você conduz e não julga a forma. Aqui a receita de hoje passa pela medida, o crítico olha as imagens sem saber como a peça foi feita, e a rodada fica gravada com o que ele disse. Parte com passo escrito ainda pode não ter geometria, e por isso a medida vem antes.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Meça a receita e siga o que a medição disser:
   - Reprovou: `npm run lugar -- {{peca}} --parte=<nome>` traz a ficha de quem despacha o modelador para a parte do relatório. Depois de três voltas reprovadas, registre a rodada sem o crítico, e a peça volta a `modelar-parte` com o relatório no estado.
   - Só o texto mudou, e a medição diz que o julgamento da última rodada vale: grave com `--conferir`. A decisão da pessoa também continua, e ela não responde de novo.
   - A pessoa já tinha deixado a peça sem rodada, e a receita mudou: pergunte se segue assim, e grave com `--sem-rodada`.
   - Passou: gere o pacote.
2. Se a pessoa já aceitou uma diferença da referência, escreva-a antes na receita, no bloco abaixo. Gere o pacote e resolva os avisos dele antes de despachar. Ele mede de novo, recusa a receita reprovada e diz onde gravou o `pedido.md`, que é a ficha do crítico: a forma prometida de cada parte, os critérios e as imagens. Havendo prancha, foto, chapa de superfície livre ou montagem, abra antes `pacote-e-referencia`.
3. Despache um `critico-visual` novo com a mensagem abaixo e nada mais. Não diga o que mudou, qual foi a nota anterior, o que a pessoa pediu nem o que você acha. Se o pedido descreve errado o que foi combinado, corrija o texto do `PLANO` ou a ferramenta e gere outro pacote.
4. Guarde a resposta dele num arquivo fora do repositório, como veio. Ela termina num bloco cercado por ```json, que o registro lê: se só a cerca se perdeu, reponha a cerca, sem pedir outro julgamento.
5. Antes de aceitar nota 8 ou mais, abra as imagens do pacote e confira cada critério de reprovação. O defeito que você vê e o crítico não citou vai para `--atrito`, e a pessoa o recebe em `decidir`.
6. Diga de quem é cada defeito, com a evidência, em `--atrito="<defeito>: atribuído ao <quem>, <por quê>"`: ao modelador, quando o `PLANO` dizia e a entrega não cumpre; ao plano, quando ele e a referência discordam, e então a pessoa decide qual vale; à ferramenta, quando a imagem ou a medida não deixava ver; ao crítico, quando a medida o desmente.
7. Registre a rodada com a resposta do modelador e a do crítico. O registro recusa o pacote que não é da receita medida. Leia no resumo as contradições e as repetições entre rodadas: elas ficam com você, e nunca vão ao crítico.

O veredito que reprova não serve de linha de base. A parte que ele não citou não está aprovada, e a rodada seguinte é julgada inteira, com o mesmo rigor, contra o `PLANO` e a referência.

### A diferença aceita

O crítico não sabe o que a pessoa já aceitou e o cobraria de novo. A receita o diz como forma combinada, sem contar rodada nem correção, e com as palavras dela em `por`, que o pedido não mostra:

```js
export const CRITICA = { diferencasAceitas: [{ parte: 'corpo', texto: 'liso, sem os frisos que a referência mostra', por: '<quem>, <AAAA-MM-DD>: <palavras>' }] };
```

### A mensagem do despacho

> O seu roteiro é `<caminho do pedido.md>`. Leia-o, siga-o e abra só as imagens que ele cita.

O caminho é o que o comando do pacote imprime na linha `PEDIDO`, inteiro.

## As ferramentas daqui

- Medir e saber a ação: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --acao`
- Gerar o pacote: `npm run vistas:critica -- {{foco}}`
- Registrar com o veredito: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --registrar --modelador <arquivo> --critico <arquivo> --atrito="<atribuição>"`
- Registrar a que a medida reprovou: o mesmo comando, sem `--critico`.
- Gravar que só o texto mudou: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --conferir`
- Gravar que a pessoa a deixa sem rodada: `node tools/modelar/rodada-de-modelagem.mjs {{foco}} --sem-rodada "<quem decidiu>, <AAAA-MM-DD>: <as palavras dela>" --motivo "<por quê>"`

## O que se pode gravar

A rodada, pelo comando de registro, a conferência e a declaração da pessoa. Não edite o veredito, nem para encurtar: se o registro recusar um campo, peça o bloco de novo ao crítico. Não reescreva rodada gravada, e na receita só mexa em `CRITICA` e no texto errado do `PLANO`, que não muda para caber no que saiu.

## A saída

A rodada gravada, e `npm run mapa` antes do commit dela. A última linha do registro diz o lugar seguinte: `decidir`, quando ela fechou ou o laço parou, ou `modelar-parte`, com os defeitos.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `pacote-e-referencia`: quando há prancha, foto, chapa de superfície livre ou montagem, antes de gerar o pacote.
- `registro-da-rodada`: quando o registro recusar, ou quando os `PONTOS` mudaram e ele pede o motivo.
- `registro-a-mao`: quando a resposta do modelador ou a do crítico se perdeu e não há arquivo para o registro ler.
