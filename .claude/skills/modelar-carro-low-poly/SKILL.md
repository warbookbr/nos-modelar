---
name: modelar-carro-low-poly
description: Faz sedã, hatch, perua, picape, SUV, van ou conversível low poly novos pelo gerador de carros, simples ou detalhado, ou no estilo brinquedo ou mínimo, com uma rodada de crítica. Use para esses carros. Não use para outro tipo de veículo.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: [alinhar-modelagem, laco-de-modelagem]
abertura: descricao
---

# Modelar um carro low poly

## O gerador faz este carro?

A família `carro-lowpoly` faz os perfis da ficha do passo 1; o hatch só com quatro portas, a perua com duas e o conversível de capota recolhida. Outra forma: pare, como a ficha manda.

## Passos

1. Rode `npm run lugar -- <peça> --nova --familia=carro-lowpoly` e siga a ficha; no passo 3 dela valem os passos 2 a 5 daqui. Fora das faixas, pare.
2. O sedã vai sem `perfil`; os outros, com o da ficha (`'van'` leva passageiros, `'van-furgao'` carga). Picape sem cabine dita: pergunte. SUV: as portas pedidas e o comprimento mais próximo. As medidas do pedido entram na `TABELA`.
3. Do modelo `procedural/pecas/carro-lowpoly-base/receita.js` copie os imports, o trecho de `let registro` ao fim de `gerarPassos` e, da `receita`, os getters `contatos`, `ilhas` e `formas`. Troque a cor da `lataria`. Não copie a `TABELA` dele: as escolhas de forma vencem o estilo.
4. No `PLANO`, `partes` é `montagemDoCarro(TABELA).partesDoPlano`, e os critérios de reprovação são os do pedido e `montagemDoCarro(TABELA).criterios`.
5. Carro detalhado, ou com peças como retrovisor, maçaneta e placa: `detalhe: 'detalhado'` na `TABELA`, sem `estilo`. `brinquedo` e `minimo` o recusam: pergunte qual vale. Teto: 4.000 triângulos (`faces` no `descrever`), 4.500 no conversível. Estilo pedido: `estilo: 'brinquedo'` (curto, cantos redondos) ou `'minimo'` (poucos triângulos), com as cores `{ ...MATERIAIS, ...materiaisDoEstilo(estilo, { lataria: '#…' }) }`, função do `index.js` da família; `piso` é o da caçamba.
   Sedã realista, de chapa curva: `detalhe: 'realista'`, sem `estilo`, e `farol` entre `'projetores'`, `'regua'` e `'refletor'`. Só sai o sedã, com `construcao: 'inteiro'` (portas riscadas). Leva 15 s por carro e tem perto de 135 mil triângulos.
6. Meça com `npm run descrever -- <peça>` e pela ficha de `npm run lugar -- <peça>`, e olhe tudo numa abertura: `npm run bancada -- <peça> --capturas='[{"vistas":"direita,isometrica,isometrica-traseira","enquadrar":true},{"vistas":"isometrica-traseira","mirar":"0,400,-2000,2500"}]'`, com o z da traseira do carro no `mirar` (`x,y,z,distância`, em mm). As vistas de perto do detalhado vêm no pacote.
7. Passe uma vez pelo `critico-visual`, capture de novo (o pacote apaga) e mostre à pessoa.

## As proporções que decidem

- A linha da frente da porta fica atrás do arco dianteiro (na van, contorna o arco), e no hatch e na perua o vidro de trás acaba logo antes da face de trás.
- A cabine não vai para a frente nem é espelhada: no sedã a coluna de trás é a mais grossa (376 mm no pé), e as janelas diferem. No SUV e na van ela termina na face de trás; no `brinquedo`, antes dela, com um degrau.
- Fora do sedã, só mude proporções se o pedido ou uma recusa mandar; no hatch e na perua mais longos, aumente `comprimentoDoTeto` de 0,01 em 0,01 até o vidro de trás voltar a 30° da vertical no hatch e 37° na perua. No sedã com altura acima de 0,4 do comprimento, baixe a cintura e levante o para-brisa (`inclinacaoDoParaBrisa` se mede da vertical).
