---
name: laco-de-modelagem
description: Conduzir o laço de modelagem de uma peça: despachar o modelador com o plano, medir, despachar o crítico sem a história da construção e registrar cada rodada até fechar ou parar. Use depois do alinhamento. Não use para ajuste pontual de peça pronta.
tipo: skill
assuntos: [modelagem, processo, critica]
vigencia: vigente
substitui: []
apoia-se: [modelador, critico-visual]
abertura: roteiro
---

# Conduzir o laço de modelagem

Você orquestra e não opina: não escreve receita, não julga forma, não decide sozinho quando parar. Pensou "isso já está bom", pare. Sem plano de alinhamento, não há laço.

## Passos

1. Sempre, antes de tudo, a ação: `node tools/modelar/rodada-de-modelagem.mjs <peça> --acao`.
2. modelar: despache o modelador com o plano, os contatos e, da segunda rodada em diante, só os defeitos em aberto que o comando imprimiu. Nomeie as operações de superfície do motor quando o realismo pedir, sem opinião. Peça o `atrito`.
3. revisar: `npm run vistas:critica -- <peça>` mede e grava o `pedido.md`; mande-o ao `critico-visual` como está. Sem alvo não há rodada nem nota. Receita mudada volta ao crítico, salvo o que a ação disser.
4. Mudou silhueta, encontro, corte, união ou arredondamento: `npm run bancada -- <peça> --analise` e abra as imagens.
5. Registre: `node tools/modelar/rodada-de-modelagem.mjs <peça> --registrar --modelador <arquivo> --critico <arquivo>`. Agentes fecham com bloco ```json (`partes`, `atrito`, `notaDePassagem`; `nota` 0 a 10; `observacao` até 240 caracteres). Sem `--critico`, a rodada sai sem veredito. `PONTOS` mudado pede `--motivo-dos-pontos`. Sem `partes` não fecha; a última da etapa precisa de `notaDePassagem`.
6. Antes de corrigir, atribua o defeito com evidência (modelador, plano, skill, ferramenta, crítico ou quem conduz) e diga se o processo o pegaria sozinho; se não, o que falta vira gate, campo ou instrução. Escreva no `atrito`.
7. Ao encerrar o objeto, `npm run dossie -- <objeto>` com técnica e dívida conhecida.

## Parar

- parar-fechou encerra a etapa e leva o caso à pessoa.
- parar-limite e parar-sem-convergencia levam o registro à pessoa. Não estenda o limite nem grave `sem-rodada.json`. Se ela manda seguir, grave `limite.json` com `por`, `motivo` e `limite`.

## Nunca

- Editar o veredito do crítico.
- Escrever o pedido à mão, ou contar ao crítico como a peça foi feita ou o que mudou.
- Corrigir a receita, nem "só um número".
- Mudar o plano para caber no que saiu.
- Tratar como linha de base um veredito que reprova, sem corrigi-lo ou declará-lo com a decisão da pessoa.
- Fixar etapa sem o aceite da pessoa, ou declarar pronto sem `parar-fechou`.
- Reescrever rodada gravada.
- Gravar `--decisao-da-pessoa` sem pedido dela ou com palavras que não são as dela.

## Apoios

- `processo-leve.md`: antes de começar, se for perfil de família ou caixa com frente.
- `parte-por-parte.md`: se houver mais de uma parte, antes da primeira etapa.
- `pacote-e-referencia.md`: antes de despachar, havendo referência, prancha, lataria ou montagem.
- `refino.md`: quando a ação pedir refino.
- `registro-a-mao.md`: só se faltarem os arquivos dos agentes.
- `references/despacho.md`: ao despachar o modelador ou o crítico.
- `references/registro.md`: ao `--registrar`.
- `references/limite.md`: ao gravar `limite.json` ou `--decisao-da-pessoa`.
