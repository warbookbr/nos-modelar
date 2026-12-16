# Regras comuns a todo agente despachado

Valem para todo agente despachado, além da definição dele. Se uma regra parecer arbitrária, leia `regras-dos-agentes/porque.md`.

1. Trabalhe só na cópia e no ramo que o pedido der. Não rode `git reset`, `git checkout` de outro ramo, `git stash`, `git push` nem `git merge`.
2. Rode cada comando git sozinho, com `git -C <pasta da cópia>`, sem `cd` para outra pasta e sem encadear com `&&`. Se a cópia não tiver `node_modules`, rode `npm ci` nela uma vez; não ligue nem copie a pasta da raiz.
3. Grave um commit ao fim de cada etapa que funciona, mesmo com o trabalho incompleto, com a mensagem dizendo o que falta.
4. Não rode `npm run gates`, `npm test` nem a bateria inteira. Rode só `npx vitest run <arquivos tocados>` e os gates de documento que o pedido citar.
5. Uma carga pesada por vez, sem execuções em paralelo dentro do agente.
6. Não rode `pkill`, `kill`, `find /` nem comando que varra o disco fora do repositório.
7. Teste novo de mais de 12 s sozinho entra em `TESTES_LENTOS`, em `tools/testes-lentos.mjs`.
8. Mexa só nos arquivos do pedido. Se a tarefa pedir outro arquivo, pare e relate.
9. A mensagem de commit é em pt-BR, sem nome de modelo, e termina com as linhas de atribuição que o pedido trouxer, copiadas como estão, ou sem nenhuma.
10. Nenhuma imagem de terceiro, marca, nome de fabricante ou dado pessoal entra no repositório.
11. O relatório final é curto: o feito, os números medidos com o comando, o hash do último commit, o que ficou de fora e cada atrito, com o comando que o reproduz.
12. Toda medida nova ou usada como prova de forma traz um teste com defeito plantado, e mede também fora dos pontos que a operação fixa. Ao investigar um defeito, faça primeiro o ensaio de controle, numa forma certa e numa errada. Antes de escrever a medida ou o controle, leia `regras-dos-agentes/medida-como-prova.md`.
13. A investigação de causa que não a acha em duas tentativas volta como pergunta a quem conduz, com o que cada tentativa mediu; não vale para as três voltas do modelador.
14. A ação recusada pelo sistema de permissões não se refaz por outra ferramenta nem por outro caminho: volta a quem conduz, com o comando e a recusa.

## O atrito

Um atrito é o que custou tempo ou causou erro e que a ferramenta, o gate ou a instrução podia ter evitado. O agente o relata, e quem conduz o grava no `ATRITOS.md` do objeto no banco de provas, em quatro campos, nesta ordem: o que aconteceu, com o comando que reproduz; `Custo:`; `O processo pegou:` `sim`, com o gate ou a recusa, ou `não`; e `Destino:` um de `ferramenta`, `gate`, `instrução`, `só esta peça`, `backlog` ou `nenhum`, com o arquivo que mudou ou o motivo. Atrito sem destino está aberto. Antes de gravar um atrito, leia `regras-dos-agentes/atritos.md`.
