---
name: modelar-carro-low-poly
description: Faz um sedã low poly novo pelo gerador de carros, sem prancha nem receita à mão, com uma rodada de crítica. Use para carro de três volumes no estilo do carro de base. Não use para hatch, perua, picape, SUV ou van, que o gerador não faz.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: [alinhar-modelagem, laco-de-modelagem]
abertura: descricao
---

# Modelar um carro low poly

## Antes de tudo: o gerador faz este carro?

A família `carro-lowpoly` só faz sedã, com capô, cabine e porta-malas separados. Pedido de hatch, perua, picape, SUV, van ou conversível para aqui: diga à pessoa que falta a forma no gerador (as que existem estão em `perfilDaTraseira`), recomende um plano para acrescentá-la e espere a resposta. Não aproxime com um sedã nem faça à mão por conta própria.

As faixas estão em `procedural/familias/carro-lowpoly/familia.json`. Medida fora delas também para aqui.

## Passos

1. Siga `npm run lugar -- <peça> --nova`. A prancha e a receita à mão saem do roteiro; o alinhamento, o `PLANO`, a medida e a crítica ficam.
2. Escreva a receita pelo modelo de `procedural/pecas/carro-lowpoly-base/receita.js`: a chamada da família, os materiais, os bolsões, os contatos e as ilhas. As três medidas do pedido entram direto na `TABELA`, sem `perfil`. Escreva os textos de novo; as variantes e a parte `frestas` ficam de fora. As escolhas de visual são o padrão da família e só entram quando o pedido as muda.
3. Acerte as proporções pela seção abaixo.
4. Meça com `npm run descrever` e com a guarda do acervo da peça, e olhe a vista lateral e a isométrica por `npm run bancada`.
5. Gere o pacote com `npm run vistas:critica` e passe por uma rodada do `critico-visual`, com o texto do pedido na chamada, corrija e meça de novo. Uma segunda rodada só vale para defeito estrutural.
6. Leve a imagem à pessoa.

## As proporções que decidem

- A linha da frente da porta fica atrás do arco dianteiro. Ela fica cerca de `(baseDoParaBrisa + 0,04) × entreEixos × comprimento` atrás do eixo, e esse valor precisa passar do raio do arco, `diametroPneu × altura / 2 × (1 + folgaDoArco)`, em pelo menos 20 mm. Nenhuma ferramenta acusa o cruzamento.
- A cabine não vai para a frente: com o capô curto demais e o vidro traseiro muito deitado, o carro parece deformado.
- A cabine não é espelhada: a coluna de trás é bem mais grossa que a da frente (no exemplo, 376 mm no pé), o que sai de `fimDaEstufa`, `comprimentoDoTeto` e do para-brisa, e as janelas da frente e de trás têm desenhos diferentes. Se o crítico apontar a coluna grossa, deixe: a pessoa a preferiu.
- Para um carro alto, baixe a cintura e levante o para-brisa aos poucos (`inclinacaoDoParaBrisa` se mede da vertical).

O exemplo aprovado, com a tabela, está no [banco de provas](../../../docs/modelar/banco-de-provas/carro-lowpoly-caminhos-2026-12-18/TENTATIVAS.md).

## O limite desta medida

O roteiro saiu de uma execução por caminho, num carro só. Se um carro novo pedir muita correção, reveja estes passos.
