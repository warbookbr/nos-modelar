---
name: modelar-carro-low-poly
description: Faz um sedã ou hatch low poly novo pelo gerador de carros, sem prancha nem receita à mão, com uma rodada de crítica. Use para esses carros no estilo do carro de base. Não use para perua, picape, SUV ou van, que o gerador não faz.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: [alinhar-modelagem, laco-de-modelagem]
abertura: descricao
---

# Modelar um carro low poly

## Antes de tudo: o gerador faz este carro?

A família `carro-lowpoly` faz sedã (`perfilDaTraseira: 'tres-volumes'`, o padrão) e hatch de traseira em pé (`'hatch'`). Pedido de perua, picape, SUV, van ou conversível para aqui: diga à pessoa que falta a forma no gerador, recomende um plano para acrescentá-la e espere a resposta. Não aproxime com um sedã nem faça à mão.

As faixas estão em `procedural/familias/carro-lowpoly/familia.json`. Fora delas, pare também.

## Passos

1. Siga `npm run lugar -- <peça> --nova`. A prancha e a receita à mão saem do roteiro; o alinhamento, o `PLANO`, a medida e a crítica ficam.
2. Escreva a receita pelo modelo de `procedural/pecas/carro-lowpoly-base/receita.js`: a chamada da família, os materiais, os bolsões, os contatos e as ilhas. As três medidas do pedido entram direto na `TABELA`. No sedã, sem `perfil`; no hatch, com `perfil: 'hatch'`, que traz as proporções aprovadas. Reescreva os textos; as variantes e a parte `frestas` ficam de fora. As escolhas de visual são o padrão da família e só entram quando o pedido as muda.
3. Acerte as proporções pela seção abaixo.
4. Meça com `npm run descrever` e com a guarda do acervo da peça, e olhe a lateral e as isométricas da frente e de trás por `npm run bancada`, com `--enquadrar`.
5. Gere o pacote com `npm run vistas:critica` e passe por uma rodada do `critico-visual`, com o texto do pedido na chamada, corrija e meça de novo. Segunda rodada, só com defeito estrutural.
6. Leve a imagem à pessoa.

## As proporções que decidem

- A linha da frente da porta fica atrás do arco dianteiro, e no hatch o vidro de trás acaba logo antes da face de trás. O gerador recusa quando não fica e diz o parâmetro e o valor que serve.
- A cabine não vai para a frente: com o capô curto demais e o vidro traseiro muito deitado, o carro parece deformado.
- A cabine não é espelhada: a coluna de trás é bem mais grossa que a da frente (no sedã do exemplo, 376 mm no pé), o que sai de `fimDaEstufa`, `comprimentoDoTeto` e do para-brisa, e as janelas da frente e de trás têm desenhos diferentes. Se o crítico apontar a coluna grossa, deixe: a pessoa a preferiu.
- No hatch, o perfil já traz as proporções; mude-as só se o pedido mandar. No sedã com altura acima de 0,4 do comprimento, baixe a cintura e levante o para-brisa aos poucos (`inclinacaoDoParaBrisa` se mede da vertical).

O sedã aprovado, com a tabela, está no [banco de provas](../../../docs/modelar/banco-de-provas/carro-lowpoly-caminhos-2026-12-18/TENTATIVAS.md).

O roteiro saiu de poucos carros; se um novo pedir muita correção, reveja-o.
