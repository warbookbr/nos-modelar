---
name: modelar-carro-low-poly
description: Faz sedã, hatch, perua, picape, SUV, van ou conversível low poly novos pelo gerador de carros, no estilo do carro de base, brinquedo ou mínimo, com uma rodada de crítica. Use para esses carros. Não use para outro tipo de veículo.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: [alinhar-modelagem, laco-de-modelagem]
abertura: descricao
---

# Modelar um carro low poly

## Antes de tudo: o gerador faz este carro?

A família `carro-lowpoly` faz sedã, hatch de quatro portas, perua de duas portas, picape de cabine simples, estendida ou dupla, SUV de quatro ou duas portas, van, furgão, minivan e conversível de capota recolhida. Outra forma: diga que falta, recomende um plano e espere.

## Passos

1. Rode `npm run lugar -- <peça> --nova --familia=carro-lowpoly` e siga a ficha. Fora das faixas, pare.
2. O sedã vai sem `perfil`; os outros, com o `perfil` que a ficha lista (`'van'` leva passageiros, `'van-furgao'` carga). Picape sem cabine dita: pergunte. SUV: as portas pedidas e o comprimento mais próximo. As três medidas do pedido entram direto na `TABELA`. Do modelo `procedural/pecas/carro-lowpoly-base/receita.js` tire só o que o exemplo da ficha não tem: em `gerarPassos`, os materiais, os bolsões e os aros, e, no `PLANO`, contatos e ilhas, e confira o texto copiado contra a imagem. Pinte como o modelo o piso da picape (`pisoDaCacamba`) e o vão do conversível (`interiorDoVao`), que tem duas portas e o interior pronto, com contatos e furos a declarar se cobrados.
3. Estilo pedido entra na `TABELA`, ao lado do `perfil`: `estilo: 'brinquedo'` (curto, roda grande, cantos redondos) ou `'minimo'` (poucos triângulos). Não copie da `TABELA` do modelo as escolhas de forma, que vencem o estilo. As cores: `{ ...MATERIAIS, ...materiaisDoEstilo(estilo, { lataria: '#…' }) }`, com os do modelo e a função do `index.js` da família; `piso` é o da caçamba.
4. Sem estilo, siga as proporções abaixo.
5. Meça com `npm run descrever` e com a guarda do acervo da peça, e olhe lateral e isométricas por `npm run bancada -- --enquadrar`.
6. Passe uma vez pelo `critico-visual`, como manda a ficha de `npm run lugar -- <peça>`.
7. Capture de novo (o pacote as apaga) e leve à pessoa.

## As proporções que decidem

- A linha da frente da porta fica atrás do arco dianteiro (na van, contorna o arco), e no hatch e na perua o vidro de trás acaba logo antes da face de trás.
- A cabine não vai para a frente nem é espelhada: no sedã a coluna de trás é mais grossa que a da frente (376 mm no pé), e as janelas diferem. No SUV e na van ela termina na face de trás; no `brinquedo`, antes dela, com vidro inclinado e um degrau.
- Fora do sedã, só mude as proporções se o pedido ou uma recusa mandar; no hatch e na perua mais longos, aumente `comprimentoDoTeto` até o vidro de trás voltar à inclinação dele. No sedã com altura acima de 0,4 do comprimento, baixe a cintura e levante o para-brisa (`inclinacaoDoParaBrisa` se mede da vertical).
