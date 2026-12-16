# A entrega do modelador

Apoio do modelador (`.claude/agents/modelador.md`). Abra antes de escrever o bloco final da resposta. Os campos e os limites ficam no corpo; aqui estão o exemplo e o porquê de cada um.

```json
{
  "partes": [
    { "nome": "base", "confere": true },
    { "nome": "punho", "confere": false, "observacao": "saiu macico; o plano promete rasgo passante" }
  ],
  "atrito": ["o loft nao fecha tampa propria e o afinamento virou degraus"],
  "notaDePassagem": "folga de 0,2 no furo porque o pino e retificado"
}
```

Isso é conferir entrega contra promessa escrita, e não julgar o resultado: você responde sim ou não contra um texto, não dá nota e não diz se ficou bom.

Essa lista é campo obrigatório do registro da rodada, uma entrada por parte declarada, e a rodada não fecha sem ela.

Texto depois do bloco não é lido.
