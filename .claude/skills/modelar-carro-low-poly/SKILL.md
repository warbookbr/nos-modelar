---
name: modelar-carro-low-poly
description: Faz sedã, hatch, perua ou picape low poly novos pelo gerador de carros, sem prancha nem receita à mão, com uma rodada de crítica. Use para esses carros no estilo do carro de base. Não use para SUV ou van, que o gerador não faz.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: [alinhar-modelagem, laco-de-modelagem]
abertura: descricao
---

# Modelar um carro low poly

## Antes de tudo: o gerador faz este carro?

A família `carro-lowpoly` faz sedã, hatch de quatro portas, perua de duas portas e picape de cabine simples, estendida ou dupla. Pedido de SUV, van ou conversível para aqui: diga à pessoa que falta a forma no gerador, recomende um plano para acrescentá-la e espere a resposta. Não aproxime com um sedã nem faça à mão.

## Passos

1. Rode `npm run lugar -- <peça> --nova --familia=carro-lowpoly` e siga a ficha, que traz as formas, as faixas e a ordem. Fora das faixas, pare.
2. O sedã vai sem `perfil`; os outros, com `perfil: 'hatch'`, `'perua'`, `'picape'`, `'picape-estendida'` ou `'picape-dupla'`, que traz as proporções aprovadas. Se o pedido de picape não disser a cabine, pergunte. As três medidas do pedido entram direto na `TABELA`. Do modelo `procedural/pecas/carro-lowpoly-base/receita.js` tire só o que o exemplo da ficha não tem: os materiais de cada parte, os bolsões, os contatos e as ilhas. Na picape, pinte o piso com `pisoDaCacamba`, exportado pela família, no cinza dos vidros. As escolhas de visual só entram quando o pedido as muda.
3. Acerte as proporções pela seção abaixo.
4. Meça com `npm run descrever` e com a guarda do acervo da peça, e olhe a lateral e as isométricas da frente e de trás por `npm run bancada`, com `--enquadrar`.
5. Passe uma vez pelo `critico-visual`, como manda a ficha de `npm run lugar -- <peça>`: ela traz o pacote, a mensagem do despacho e o registro.
6. Leve a imagem à pessoa.

## As proporções que decidem

- A linha da frente da porta fica atrás do arco dianteiro, e no hatch e na perua o vidro de trás acaba logo antes da face de trás. O gerador recusa quando não fica e diz o valor que serve.
- A cabine não vai para a frente: com o capô curto demais e o vidro traseiro muito deitado, o carro parece deformado.
- A cabine não é espelhada: a coluna de trás é bem mais grossa que a da frente (no sedã do exemplo, 376 mm no pé), o que sai de `fimDaEstufa`, `comprimentoDoTeto` e do para-brisa, e as janelas da frente e de trás têm desenhos diferentes. O crítico pode apontá-la; a pessoa a preferiu.
- No hatch, na perua e na picape, só mude as proporções do perfil se o pedido ou uma recusa mandar; no hatch e na perua mais longos, aumente `comprimentoDoTeto` até o vidro de trás voltar à inclinação dele. No sedã com altura acima de 0,4 do comprimento, baixe a cintura e levante o para-brisa aos poucos (`inclinacaoDoParaBrisa` se mede da vertical).

O sedã aprovado, com a tabela, está no [banco de provas](../../../docs/modelar/banco-de-provas/carro-lowpoly-caminhos-2026-12-18/TENTATIVAS.md).
