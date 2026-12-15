# O alinhamento sem pessoa na rodada

Apoio da skill [`alinhar-modelagem`](../SKILL.md). Abra-o ao escrever o `ALINHAMENTO.md`.

O agente despachado não faz a rodada de perguntas, e o alinhamento que ele escreve não vale como aprovado. Ele escreve o `ALINHAMENTO.md` inteiro com a tabela, as partes e o que reprova, e põe cada escolha que a referência não decide na seção `## Decisões que dependem da pessoa`, um parágrafo por decisão, com a recomendação dele. `npm run fluxo:objeto` lê isso como alinhamento proposto, aguardando a pessoa, lista as decisões e não manda criar receita; o mesmo vale para o rascunho.

As linhas de aceite, na seção `## Aceite`, escritas por quem conduziu a rodada com a pessoa:

```
- alinhamento: aceito pela pessoa em AAAA-MM-DD, "..."
- rascunho: ...
- delegação: pela pessoa em AAAA-MM-DD, "..."
```

A delegação vale para os dois. A sessão que recebe a delegação registra a linha com as palavras que a pessoa usou; o agente despachado não cria aceite.
