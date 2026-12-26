---
name: modelar-carro-low-poly
description: Faz sedã, hatch, perua, picape, SUV, van ou conversível low poly novos pelo gerador de carros, sem prancha nem receita à mão, com uma rodada de crítica. Use para esses carros no estilo do carro de base. Não use para outro tipo de veículo.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: [alinhar-modelagem, laco-de-modelagem]
abertura: descricao
---

# Modelar um carro low poly

## Antes de tudo: o gerador faz este carro?

A família `carro-lowpoly` faz sedã, hatch de quatro portas, perua de duas portas, picape de cabine simples, estendida ou dupla, SUV de quatro ou duas portas, van, furgão, minivan e conversível de capota recolhida. Outra forma: diga à pessoa que falta, recomende um plano e espere.

## Passos

1. Rode `npm run lugar -- <peça> --nova --familia=carro-lowpoly` e siga a ficha. Fora das faixas, pare.
2. O sedã vai sem `perfil`; os outros, com `perfil: 'hatch'`, `'perua'`, `'picape'`, `'picape-estendida'`, `'picape-dupla'`, `'suv'`, `'suv-longo'`, `'suv-curto'` (jipe de duas portas), `'van'` (passageiros), `'van-furgao'` (carga, lado fechado), `'minivan'`, `'conversivel'` (quatro lugares), `'roadster'` (dois) ou `'conversivel-compacto'` (quatro, com barra). Picape sem cabine dita: pergunte. SUV: o perfil com as portas pedidas e o comprimento mais próximo. As três medidas do pedido entram direto na `TABELA`. Do modelo `procedural/pecas/carro-lowpoly-base/receita.js` tire só o que o exemplo da ficha não tem: em `gerarPassos`, os materiais, os bolsões e os aros, e, no `PLANO`, contatos e ilhas, e confira cada texto copiado contra a imagem. Pinte como o modelo o piso da picape (`pisoDaCacamba`) e o vão do conversível (`interiorDoVao`), que tem duas portas e o interior pronto, com contatos e furos a declarar quando cobrados.
3. Acerte as proporções pela seção abaixo.
4. Meça com `npm run descrever` e com a guarda do acervo da peça, e olhe a lateral e as isométricas por `npm run bancada`, com `--enquadrar`.
5. Passe uma vez pelo `critico-visual`, como manda a ficha de `npm run lugar -- <peça>`: ela traz o pacote, a mensagem do despacho e o registro.
6. Capture de novo, porque o pacote apaga as capturas, e leve a imagem à pessoa.

## As proporções que decidem

- A linha da frente da porta fica atrás do arco dianteiro (na van, contorna o arco), e no hatch e na perua o vidro de trás acaba logo antes da face de trás. O gerador recusa e diz o valor que serve.
- A cabine não vai para a frente: parece deformado.
- A cabine não é espelhada: a coluna de trás é bem mais grossa que a da frente (376 mm no pé do sedã), e as janelas diferem. No SUV e na van ela termina na face de trás.
- Fora do sedã, só mude as proporções se o pedido ou uma recusa mandar; no hatch e na perua mais longos, aumente `comprimentoDoTeto` até o vidro de trás voltar à inclinação dele. No sedã com altura acima de 0,4 do comprimento, baixe a cintura e levante o para-brisa aos poucos (`inclinacaoDoParaBrisa` se mede da vertical).

O sedã aprovado está no [banco de provas](../../../docs/modelar/banco-de-provas/carro-lowpoly-caminhos-2026-12-18/TENTATIVAS.md).
