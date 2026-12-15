# O aceite e o contorno no pacote da peça

Apoio da skill `contorno-da-imagem`. Abra ao gravar o aceite humano, ou quando o contorno fechado seguir ao crítico da peça ou faltar medir um detalhe da foto.

O pacote do contorno fica ao lado da imagem (`lateral.png` dá `lateral.pacote`), onde `npm run objeto` o procura. O contorno grava o caminho da imagem; imagem fora do repositório (foto de terceiro, `referencias/locais/`) pede `--fora-do-repositorio="<motivo>"`, e a guarda do acervo reprova contorno sem uma das duas origens. O mapa de partes pinta cada parte a 20% por cima da imagem, com número e nome.

O aceite vai para `aceite.json` na pasta de rodadas, com quem, quando, a última nota, os defeitos em aberto do último veredito e as pendências, e a ação passa a ser fechou com motivo aceite humano. A ferramenta recusa aceite sem `--por` ou sem rodada registrada, e `--nova-serie` arquiva o aceite junto com as rodadas.

O crítico desta skill julga o mapa de partes e continua pelo `roteiro.md` do pacote do contorno. O contorno que fecha aqui serve depois ao crítico da peça:
`npm run vistas:critica -- <peça>` o desenha sobre a vista ortográfica em `contorno-sobreposto.png`, com o trecho que é encontro com outra região do mapa tracejado e fora da medida, e o deixa de fora, com o motivo no pedido, quando toda instância da peça está fixa no registro da montagem. Esse crítico recebe o pedido por perguntas fechadas nas duas ordens, e a nota sai de `node tools/modelar/vistas-para-critica.mjs --juntar=<pasta da rodada> <resposta A> <resposta B>`, como diz [O laço do crítico](../../../../docs/modelar/usar/REFERENCIA-E-CRITICA-VISUAL.md#o-laço-do-crítico). A medida de um detalhe da foto que o contorno de parte inteira não dá continua por script, que pode tomar a régua e a região do JSON da prancha modelo e foto (`node tools/modelar/prancha-de-referencia.mjs`).
