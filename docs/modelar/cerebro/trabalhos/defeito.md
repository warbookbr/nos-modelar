# Corrigir um defeito

Um comportamento contradiz o que o código ou a documentação promete. A correção que devolve o prometido não precisa de plano; a que muda o prometido precisa.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

1. Reproduza o defeito com um comando e guarde a saída. Se ele apareceu no meio de uma peça, grave antes onde ela parou.
2. Ache onde o comportamento está prometido: o texto de `--ajuda`, um teste, o contrato ou o guia. Se ninguém o prometeu, isto é obra nova e segue por `npm run lugar -- --trabalho=plano`.
3. Ache o teste que falha por causa do defeito, ou escreva um que falhe antes da correção. O de uma operação do núcleo mora em `procedural/nucleo/operacoes/<operação>.test.ts`. O teste novo leva no primeiro comentário o cabeçalho de verificação, como os vizinhos dele.
4. Corrija na origem, e não onde o sintoma aparece, até o teste passar. O teste não muda para caber na correção. Se a causa não aparece em duas tentativas, pare e diga o que cada uma mediu.
5. Se a correção muda o que alguma peça do acervo gera, ou o formato de um arquivo salvo, ela vira plano: leve-a à pessoa.
6. Responda se o processo teria pego o defeito sozinho. Quando não, o que falta vira gate, campo ou instrução no mesmo envio.

A correção que uma peça revelou vai para a ferramenta, e não para a receita dela. O que só serve a um objeto entra como opção declarada sobre a ferramenta geral.

## As ferramentas daqui

- Saber que arquivo faz o quê: `docs/MAPA.md`
- Saber o que uma operação promete: `npm run capacidade -- <nome>`
- Rodar um teste: `npx vitest run <arquivo de teste>`
- Refazer os arquivos gerados: `npm run mapa`
- Conferir tudo antes do envio, só quem conduz: `npm run gates -- --completo`

## O que se pode gravar

O código do defeito, o teste dele e o texto que ficou errado. O arquivo fora do território dos planos ativos se declara no commit, com a linha `Fora-do-territorio: <arquivo>, <motivo>`.

## A saída

O teste do defeito passando, e o relato com a causa, a correção e o que passa a pegá-la. Se havia uma peça parada, `npm run lugar -- <peça>` volta a ela.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `arquitetura`: quando a correção atravessa o núcleo, o adaptador e a interface.
- `contrato-de-plano`: quando a correção vira plano.
