# O aceite humano e a série nova

Apoio da skill `prancha-dos-contornos`. Abra ao gravar `--aceite-humano` ou `--nova-serie`.

Quando a pessoa decidir aceitar a série com defeito em aberto, ou registrar o que ela reabriu numa série que já fechou com nota 9, grave o aceite com `npm run contorno:prancha -- <imagem>.contornos.json --aceite-humano --por="<quem, data: motivo>" --pendencias="<texto>"`. O aceite vai para `aceite.json` na pasta de rodadas, com quem, quando, a última nota, os defeitos em aberto do último veredito e as pendências, e a ação passa a ser fechou com motivo aceite humano. A ferramenta recusa aceite sem `--por` ou sem rodada registrada, e `--nova-serie` arquiva o aceite junto com as rodadas.
