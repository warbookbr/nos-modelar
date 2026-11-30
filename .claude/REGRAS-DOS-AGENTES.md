# Regras comuns a todo agente despachado

Quem conduz cita este arquivo no pedido, em vez de copiar a lista. Valem para todo agente, além do que a definição dele diz.

1. Trabalhe só na cópia isolada (worktree) e no ramo que o pedido der. Não rode `git reset`, `git checkout` de outro ramo, `git stash`, `git push` nem `git merge`.
2. Rode cada comando git sozinho, com `git -C <pasta da cópia>`, sem `cd` para outra pasta e sem encadear com `&&`: o ambiente recusa o comando git composto que não consegue conferir. Se a cópia não tiver `node_modules`, rode `npm ci` nela uma vez, antes da bancada e dos testes (uns 10 s); não ligue nem copie a pasta da raiz, que o servidor da bancada não serve.
3. Grave um commit ao fim de cada etapa que funciona, mesmo com o trabalho incompleto, com a mensagem dizendo o que falta. Trabalho sem commit se perde se o agente parar.
4. Não rode `npm run gates`, `npm test` nem a bateria inteira. Rode só `npx vitest run <arquivos tocados>` e os gates de documento que o pedido citar.
5. Uma carga pesada por vez: a máquina tem quatro núcleos e outros agentes trabalham ao lado. Nada de execuções em paralelo dentro do agente.
6. Não rode `pkill`, `kill`, `find /` nem comando que varra o disco fora do repositório.
7. Teste novo que leva mais de 12 s sozinho entra em `TESTES_LENTOS`, em `tools/testes-lentos.mjs`.
8. Mexa só nos arquivos do pedido. Se a tarefa pedir outro arquivo, pare e relate: o `territorio:check` reprova o envio que muda arquivo fora do território dos planos ativos sem declarar o motivo.
9. A mensagem de commit é em pt-BR, sem nome de modelo em lugar nenhum, e termina com as linhas de atribuição que o pedido trouxer, copiadas como estão, ou sem linha de atribuição quando o pedido não trouxer nenhuma.
10. Nenhuma imagem de terceiro, marca, nome de fabricante ou dado pessoal entra no repositório.
11. O relatório final é curto: o que foi feito, os números medidos com o comando, o hash do último commit, o que ficou de fora e cada atrito, com o comando que o reproduz.

## A medida usada como prova

12. Toda medida de qualidade nova, ou usada como prova de que uma forma está certa, traz um teste com defeito plantado que ela acusa, e mede também fora dos pontos que a operação fixa (uma medida só nos pontos que a própria operação ajusta confirma a operação, e não a forma). Ao investigar um defeito, faça primeiro o ensaio de controle: a mesma medida sobre uma forma sabidamente certa e sobre uma sabidamente errada, para saber se a medida enxerga o defeito antes de confiar no número que ela deu.
13. A investigação de causa pedida que não a acha em duas tentativas volta como pergunta a quem conduz, com o que cada tentativa fez e mediu, em vez de seguir para uma terceira. A regra não vale para as três voltas de correção parte por parte do modelador.
14. A ação recusada pelo sistema de permissões não se refaz por outra ferramenta nem por outro caminho: ela volta a quem conduz, com o comando e a recusa.

## O atrito, no relatório e no diário do objeto

Um atrito é o que custou tempo ou causou erro e que a ferramenta, o gate ou a instrução podia ter evitado. O agente o relata; quem conduz o reproduz e o grava no `ATRITOS.md` da pasta do objeto no banco de provas. Desde 2026-11-13 cada atrito é um item numerado com quatro campos, nesta ordem e com estes nomes; os diários antigos não são reescritos.

1. O que aconteceu, em uma ou duas frases, com o comando que reproduz.
   Custo: quantas rodadas ou minutos se perderam.
   O processo pegou: `sim`, com o gate ou a recusa que pegou, ou `não`.
   Destino: um de `ferramenta`, `gate`, `instrução`, `só esta peça`, `backlog` ou `nenhum`, seguido do arquivo que mudou ou do motivo de não mudar.

O campo de destino é o que permite contar quantos atritos viraram correção geral. Atrito sem destino está aberto.
