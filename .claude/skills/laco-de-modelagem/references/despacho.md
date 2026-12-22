# O despacho do modelador e do crítico

Apoio da skill [`laco-de-modelagem`](../SKILL.md). Abra-o ao despachar o modelador ou o crítico.

O laço começa depois da rodada de `alinhar-modelagem`. Sem plano, não há o que cumprir nem contra o que julgar.

## O modelador

Na ação modelar, o despacho leva o plano, os contatos e, da segunda rodada em diante, só os defeitos em aberto que o comando imprimiu, mais o relatório da medição quando ela é o motivo. As operações de superfície que o motor tem e que se nomeiam quando o realismo combinado pedir: `arredondarAresta` e `filete` quebram aresta, `liso` sombreia sem faceta (com `angulo`, em graus, deixa nítida a quina mais fechada que ele, como o smooth by angle do Blender), `lathe` faz revolução com perfil. Isso é dizer o que existe, e não palpite. O que faltou ao modelador é o `atrito` da rodada.

## O crítico

Na ação revisar, `npm run vistas:critica -- <peça>` mede a receita antes de capturar e recusa a que reprova, e grava as imagens e, na pasta da rodada (`tools/bancadas/out/critica-<peça>/rodada-NN/`), o `pedido.md` pronto, tirado da receita; a cópia que vai ao crítico fica ao lado, em `para-o-critico/`, sem o número da rodada no caminho, e é a que o comando diz; o despacho do `critico-visual` leva só o caminho dele. Não se copia caminho, promessa de parte ou critério do `PLANO` para o pedido. Não se manda o que mudou, porque contar como foi feito faz revisão virar concordância. Sem alvo, busque o alvo e despache de novo, sem inventar nota.

O que o crítico recebe e não recebe, o veredito e o limite de rodadas estão em [O laço do crítico](../../../../docs/modelar/usar/REFERENCIA-E-CRITICA-VISUAL.md#o-laço-do-crítico).

A receita que mudou depois da última rodada volta ao crítico, salvo quando a malha que ela produz e o `PLANO` são os da cópia que a rodada julgou, como ao declarar o `REFINA` depois de fechar; a ação diz isso no motivo.

Plano errado se corrige com a pessoa, numa rodada de alinhamento nova.
