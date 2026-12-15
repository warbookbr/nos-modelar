# Parâmetros vivos e varredura

Apoio da skill `auditar-peca`. Abra ao rodar `npm run parametros` ou `npm run varrer`.

Ele responde quais números de `PARAMS` movem a peça medida e quais estão só declarados. Uma receita cujos `PASSOS` são literais fixos aceita qualquer alteração de parâmetro sem mudar um vértice, e sem avisar — recomendar "reduza a espessura" numa receita dessas gasta a rodada de quem seguir o conselho.

A varredura diz quais parâmetros movem o critério, quanto, e o que cada movimento quebra — o achado típico é que um parâmetro entre vinte importa, e que a direção que mais melhora é a que cria interferência. Com faixa declarada (`--livres=<caminho>:<min>..<max>:<passos>` e `--maximizar`, `--minimizar` ou `--alvo=`) ela compara candidatos em lote. Ela não aplica o vencedor: relate o candidato e a evidência, e decida com a imagem. Critérios, objetivos e limites em [`PARAMETROS-VIVOS.md`](../../../../docs/modelar/usar/PARAMETROS-VIVOS.md).
