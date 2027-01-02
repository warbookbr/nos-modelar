---
name: modelar-robo-humanoide
description: Faz um robô humanoide novo pelo gerador de robôs, com a altura e o porte pedidos, movimentos e níveis leves, sem mexer em código. Use ao receber pedido de robô com corpo de gente. Não use para pessoa, zumbi, bicho, robô com rodas nem braço de fábrica.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: [alinhar-modelagem]
abertura: descricao
---

# Modelar um robô humanoide

## O gerador faz este robô?

Ele faz o bípede de 1,15 a 1,85 m, com duas mãos de cinco dedos, na carcaça lisa aprovada: placas claras, juntas escuras e cabeça vazada. O que muda de um robô para outro é o porte. Outra cabeça, outra carcaça, outra cor ou outro número de membros é trabalho de código no plano do robô: pare e diga isso à pessoa.

## Passos

1. Tire do pedido a altura e o porte. Sem altura dita, pergunte; o resto tem um valor comum.
2. Crie a ficha: `npm run robo -- novo <nome> --altura=1650 --robustez=1.2`. Sem nome, o comando lista as escolhas, as faixas e o que cada uma muda. A robustez engrossa o corpo todo; `ombros`, `quadris`, `pernas` e `bracos` multiplicam o comum daquele porte, e por isso ficam perto de 1.
3. Prove: `npm run robo -- provar <nome>`. Em menos de um minuto ele confere os oito movimentos, as peças, as emendas e os três níveis leves, e desenha em `tmp/robo/<nome>` o robô ao lado do de referência.
4. Em cada recusa, faça o ajuste que ela diz, um por vez, com `novo ... --trocar`, e prove de novo. Se três ajustes não resolverem, o defeito é do gerador: corrija-o em `procedural/familias/corpo-robo/`, pelo plano do robô, e não na ficha.
5. Olhe as três folhas e mostre-as à pessoa; `npm run robo -- pagina --ficha=<nome>` faz a página em que ela vê os dois robôs em movimento. Ela aprova a forma; a prova só diz que nada bate, solta ou passa do teto.
6. Com o aceite, exporte: `npm run robo -- exportar gravar <pasta> --ficha=<nome>` para o pacote de jogo, com os níveis de perto e de celular, e `exportar principal` ou `exportar realista` para os mais detalhados.

## O que decide a leitura

- Para outro porte, mude primeiro a altura e a robustez: 0,95 lê como esguio, 1 como o de referência e 1,2 como carregador.
- Só a altura, sem robustez, dá o mesmo robô maior.
- Medida que o pedido traz em milímetro entra na ficha em `procedural/familias/corpo-robo/fichas/<nome>.json`, depois do passo 2. Motor, mão e espessura do tronco acompanham a altura e a robustez, e a prova recusa o que fugir delas.
