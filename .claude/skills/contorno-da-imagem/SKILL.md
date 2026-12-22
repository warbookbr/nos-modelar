---
name: contorno-da-imagem
description: Mapeia as partes de uma referência por watershed com sementes nomeadas e tira o contorno de cada uma em milímetro, com desenhador e crítico. Use quando a referência pedir contorno por parte para prancha ou conferência. Não use para modelar a peça.
tipo: skill
assuntos: [referencia]
vigencia: vigente
substitui: []
apoia-se: [desenhador-de-contorno, critico-visual]
abertura: descricao
---

# Contorno da imagem

Você conduz e não desenha. Quem põe as sementes é o agente `desenhador-de-contorno`, e quem julga é o `critico-visual`, que não sabe como as sementes foram postas.

## Regras

- O arquivo de regiões fica ao lado da imagem, como `referencias/<imagem>.regioes.json`, com duas âncoras de pixel a milímetro, o limiar do fundo e o nome de cada parte, que vem do alinhamento da peça. Pontos soltos: `[[[x, y]], [[x, y]]]`.
- A região é o que aparece, e parte escondida atrás de outra fica só com o pedaço visível.
- Imagem fora do repositório pede `--fora-do-repositorio="<motivo>"`; a guarda do acervo reprova contorno sem origem.
- Não suba a tolerância da forma declarada para calar o aviso.
- Regerado o contorno de uma imagem que já tem prancha, aponte os pontos das cotas para o contorno novo.

## Passos

1. Pergunte a ação, sempre: `npm run contorno -- --regioes=<regioes.json> --acao`.
2. desenhar: despache o `desenhador-de-contorno` com a imagem, as partes e, da segunda rodada em diante, só os defeitos que o comando imprimiu.
3. Meça antes do crítico: `npm run contorno -- <imagem> --regioes=<json>` grava `<nome>.pacote` ao lado da imagem. Parte listada abaixo do mínimo na borda volta ao desenhador sem passar pelo crítico.
4. Despache o `critico-visual` sempre pelo roteiro: mande o `roteiro.md` do pacote e peça que siga as etapas na ordem. Nunca mande as sementes nem o que mudou.
5. Registre o veredito sem editar: `npm run contorno -- --regioes=<regioes.json> --registrar=<veredito.json> --por="<quem,data>"`. Nota 9 ou mais fecha. Abaixo disso a ação volta a ser desenhar, até três rodadas.

## Parar

- Depois da terceira rodada sem nota 9 a ação é humano: mostre à pessoa o mapa de partes, os recortes e os defeitos em aberto, e ela decide. Nenhum agente estende o limite nem aceita defeito por conta própria.
- Pessoa decidiu corrigir a ferramenta e tentar de novo: `npm run contorno -- --regioes=<json> --nova-serie --por=<quem decidiu>`.
- Pessoa aceitou defeito em aberto ou reabriu série fechada: `npm run contorno -- --regioes=<json> --aceite-humano --por="<quem, data: motivo>" --pendencias="<texto>"`. Nenhum agente usa `--aceite-humano` por conta própria; só com as palavras da pessoa em `--por`.

## Entregar

O contorno em milímetro fica em `<imagem>.contornos.json`, e o mapa de partes (`<imagem>.pacote/mapa-de-partes.png`) vai à pessoa junto com a nota.

## Apoios

- `references/varias-imagens.md`: quando o objeto tem várias imagens.
- `references/borda.md`: no AVISO DE BORDA, ao mexer na silhueta ou na borda, ou se o crítico falar dela.
- `references/forma-declarada.md`: quando o desenhador declarar `formas` ou o comando avisar desvio de forma.
- `references/roteiro.md`: quando o crítico se perder no roteiro ou acusar a fresta pintada.
- `references/fechamento.md`: ao gravar o aceite humano ou passar o contorno ao crítico da peça.
