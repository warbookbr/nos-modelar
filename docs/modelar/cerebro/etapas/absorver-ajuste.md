# Absorver o ajuste: o que a pessoa puxou na bancada vira receita

A pessoa arrastou a peça na bancada e salvou o que queria. O arquivo traz medida, e não receita: a caixa e os pontos de cada parte, e os cantos que ela puxou. Aqui quem conduz reescreve a receita para chegar à mesma forma, com números que se explicam. É a única etapa em que você mexe na receita, porque a dúvida sobre o gesto se resolve com a pessoa e a régua diz se chegou.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Leia o gesto. O comando diz, parte por parte, se ela transladou, girou, escalou, esticou ou dobrou, em milímetro, e em que passo da receita a parte nasce. "Sem padrão" é resposta, e então vale a medida.
2. Decida o que o gesto quer dizer. Puxar a ponta de um tubo 12 mm pode ser tubo mais comprido ou apoio mais longe, e as duas leituras dão a mesma malha. Quando duas couberem na medida, pergunte à pessoa, com a sua recomendação; quando só uma couber, siga e diga qual escolheu.
3. Meça antes de mexer, para saber quanto cada parte está fora.
4. Reescreva a receita. Prefira mudar um número que a `TABELA` já tem. Quando nenhum alcança a forma, crie um parâmetro com nome do objeto (a altura do ombro, o recuo da base), use-o em `derivar` ou em `PASSOS` e diga em `ORIGENS` de onde ele veio: "ajuste da pessoa na bancada, <data>" é origem válida. O gesto numa parte não muda a outra que ela não tocou.
5. Meça de novo até sair `CHEGOU`. A tolerância é de meio milímetro e não se afrouxa. Pare e leve à pessoa quando:
   - a forma só fecha com termo que não corresponde a nada do objeto;
   - o ajuste acrescentou ou tirou parte, ou só se escreveria com número de vértice ou posição de passo;
   - três reescritas seguidas não aproximaram.
6. Olhe a peça e compare com o que ela pediu. Dentro da tolerância a forma ainda pode ter perdido um chanfro ou aberto uma fresta que a caixa da parte não acusa.
7. Se o ajuste contraria uma medida combinada, atualize com a pessoa o `PLANO` e o `ALINHAMENTO.md` antes de gravar.
8. Grave a absorção. O comando mede outra vez, só grava se a receita chegou e todo parâmetro novo tem origem, e escreve no ajuste a impressão da receita. Faça então o commit da receita e do ajuste juntos.

## As ferramentas daqui

- Ler o gesto: `npm run descrever:gesto -- {{ajuste}} --receita={{foco}}`
- Medir: `npm run absorver -- {{ajuste}} --receita={{foco}}`. Sai com erro enquanto não chega, que é o normal no começo.
- Olhar: `npm run bancada -- {{foco}} --vistas=isometrica,frontal,direita,superior --cores`
- Gravar: `npm run absorver -- {{ajuste}} --receita={{foco}} --gravar`

## O que se pode gravar

A receita, em `{{receita}}`, e o campo `absorvidoPor` do ajuste, só pelo comando. Não edite as medidas do ajuste, não guarde na receita lista de vértices nem correção por cima da forma, e não apague o arquivo: ele é o registro do que a pessoa pediu.

## A saída

O ajuste com a impressão da receita que o absorveu. A receita mudou, e o lugar seguinte é quase sempre `criticar`, porque a medida que chegou não aprova forma. Com outro ajuste à espera, a peça continua aqui.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `gesto-e-receita`: na primeira vez, para saber por que um gesto tem mais de uma leitura.
- `ajuste-da-bancada`: quando a descrição sai sem padrão, quando a contagem de faces difere ou quando é preciso escrever `ORIGENS`.
