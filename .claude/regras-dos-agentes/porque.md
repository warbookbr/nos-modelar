# Por que as regras comuns dos agentes são assim

Apoio de `.claude/REGRAS-DOS-AGENTES.md`. Abra quando uma regra comum parecer arbitrária, antes de contorná-la; a regra fica no corpo, e aqui está o motivo, como o texto o dava antes de 2026-12-16.

Quem conduz cita este arquivo no pedido, em vez de copiar a lista.

O texto dos itens com o motivo, como estava antes do encurtamento:

2. Rode cada comando git sozinho, com `git -C <pasta da cópia>`, sem `cd` para outra pasta e sem encadear com `&&`: o ambiente recusa o comando git composto que não consegue conferir. Se a cópia não tiver `node_modules`, rode `npm ci` nela uma vez, antes da bancada e dos testes (uns 10 s); não ligue nem copie a pasta da raiz, que o servidor da bancada não serve.
3. Grave um commit ao fim de cada etapa que funciona, mesmo com o trabalho incompleto, com a mensagem dizendo o que falta. Trabalho sem commit se perde se o agente parar.
5. Uma carga pesada por vez: a máquina tem quatro núcleos e outros agentes trabalham ao lado. Nada de execuções em paralelo dentro do agente.
8. Mexa só nos arquivos do pedido. Se a tarefa pedir outro arquivo, pare e relate: o `territorio:check` reprova o envio que muda arquivo fora do território dos planos ativos sem declarar o motivo.
