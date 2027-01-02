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
2. Veja as escolhas e as faixas com `npm run robo -- novo` e crie a ficha: `npm run robo -- novo <nome> --altura=1650 --robustez=1.2`. Ele mostra cada largura em parte da altura, ao lado da do robô de referência: por ela se sabe se o pedido, como ombros mais largos, foi atendido.
3. Prove: `npm run robo -- provar <nome>`. Em cerca de um minuto ele confere os oito movimentos, as peças, as emendas e os três níveis leves, e desenha em `tmp/robo/<nome>` as folhas `inteiro.png`, `perto.png`, as duas ao lado do robô de referência, e `movimentos.png`.
4. Em cada recusa, faça o ajuste que ela diz, um por vez, com `novo ... --trocar`, e prove de novo. Se ela diz que nenhuma escolha conserta, ou se três ajustes não resolverem, fique com o último valor que passou e relate a recusa à pessoa: consertar o gerador é outro trabalho, no plano do robô.
5. Olhe as três folhas. O defeito que também aparece no robô de referência já era dele. Se a forma não mostra o que foi pedido, ajuste e prove de novo.
6. Mostre as folhas à pessoa; `npm run robo -- pagina --ficha=<nome>` faz a página em que ela vê os dois robôs em movimento. Ela aprova a forma; a prova só diz que nada bate, solta ou passa do teto.
7. Com o aceite, exporte: `npm run robo -- exportar gravar <pasta> --ficha=<nome>` para o pacote de jogo, com os níveis de perto e de celular, e `exportar principal` ou `exportar realista` para os mais detalhados.

## O que decide a leitura

- Mude primeiro a altura e a robustez: 0,95 lê como esguio, 1 como o de referência e 1,2 como carregador. A robustez alta também alarga os ombros; a baixa não os estreita.
- `ombros`, `quadris`, `pernas` e `bracos` multiplicam o comum daquele porte, e por isso ficam perto de 1.
- Medida que o pedido traz em milímetro entra em `procedural/familias/corpo-robo/fichas/<nome>.json`, depois do passo 2. Motor, mão e espessura do tronco acompanham a altura e a robustez, e a prova recusa o que fugir delas.
