---
name: prancha-dos-contornos
description: Faz a prancha de uma vista (lateral, topo ou frontal) pelos contornos do mapa de partes, com desenhista de cotas e crítico. Use depois do mapa, antes da modelagem. Não use para carroceria por medida declarada (é a desenhar-prancha).
tipo: skill
assuntos: [prancha, referencia]
vigencia: vigente
substitui: []
apoia-se: [contorno-da-imagem, desenhista-de-prancha]
abertura: descricao
---

# Prancha dos contornos

Você conduz e não desenha. Quem escolhe é o agente `desenhista-de-prancha`, e quem julga é o `critico-visual`.

## Regras

- A prancha só começa com o mapa de partes fechado (`npm run objeto -- <objeto>` mostra).
- A prancha é de uma vista só, a da imagem, declarada em `"vista"` no `<imagem>.prancha.json`.
- A prancha se faz só das imagens de papel `principal` em `papeis.json`; imagem de `apoio` entra só por `origem`, e imagem `substituida` não entra.
- Toda parte declara largura e altura: medida nesta vista, vinda de outra por `origem` ou `medivel: false` com motivo.
- `prevalece: "<motivo>"` só entra citando a decisão da pessoa sobre qual vista vale; motivo vazio é recusado, e sem decisão da pessoa o campo não entra.

## Passos

1. Pergunte a ação, sempre: `npm run contorno:prancha -- <imagem>.contornos.json --acao`.
2. desenhar: despache o `desenhista-de-prancha` com os contornos, o alinhamento e, da segunda rodada em diante, só os defeitos do tipo `cota` que o comando imprimiu. Defeito de forma de contorno apontado na prancha não vai ao desenhista: leve-o ao mapa de partes (skill `contorno-da-imagem`) e refaça a prancha depois.
3. Não aceite a devolução se `npm run contorno:prancha -- <imagem>.contornos.json` sair com código diferente de zero; o crítico não recebe prancha com colisão.
4. Despache o `critico-visual` com a imagem de referência como alvo, `<imagem>.prancha.png` como modelo e o roteiro `<imagem>.prancha.pacote/roteiro.md`. Pergunte se a silhueta e cada parte da prancha seguem a imagem, se as cotas estão nas partes que o modelador precisa e se alguma medida contradiz o alinhamento. Nunca mande as escolhas do agente nem o que mudou.
5. Antes de levar a prancha à pessoa, rode a leitura combinada da prancha contra a imagem descrita em `docs/modelar/usar/CONFERIR-CONTRA-REFERENCIA.md` e leve o `consolidado.md` junto.
6. Registre o veredito sem editar: `npm run contorno:prancha -- <imagem>.contornos.json --registrar=<veredito.json>`, com `--por="<quem,data>"`. Nota 9 ou mais fecha. Abaixo disso volta ao agente, até três rodadas.

## Parar

- Depois da terceira rodada a decisão é da pessoa, e nenhum agente estende o limite.
- Se a pessoa decidir tentar de novo, arquive a série com `--nova-serie --por=<quem decidiu>`.
- Pessoa aceitou a série com defeito em aberto, ou reabriu série fechada: `npm run contorno:prancha -- <imagem>.contornos.json --aceite-humano --por="<quem, data: motivo>" --pendencias="<texto>"`. Nenhum agente usa `--aceite-humano` por conta própria; só com o aceite dito pela pessoa, com as palavras dela em `--por`.

## Entregar

A prancha `<imagem>.prancha.png` vai à pessoa com a nota e o `consolidado.md`.

## Apoios

- `references/cotas.md`: leia antes de escrever o `<imagem>.prancha.json` ou quando o comando recusar uma cota.
- `references/vistas.md`: quando a vista da prancha for `topo` ou `frontal`.
- `references/fechamento.md`: ao gravar `--aceite-humano` ou `--nova-serie`.
