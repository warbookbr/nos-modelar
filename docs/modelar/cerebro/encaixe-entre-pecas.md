# O encaixe entre peças

O que liga uma peça a outra no objeto de várias peças. A ficha de `modelar-parte` traz a primeira seção ao modelador e a segunda a quem conduz.

## A porta, de quem modela

### O encaixe com as outras peças

A receita publica uma porta para cada junta da tabela acima que cita esta peça. Escreva o passo junto com a parte de onde a porta sai, mesmo que a outra peça ainda não exista, porque a porta acrescentada depois reabre a peça aceita:

```js
['publicarPorta', { id: 'dobradica', de: { op: 'cilindro', id: 13 }, interface: { forma: 'cilindro', papel: 'externa',
  eixo: [1, 0, 0], centro: [0, m(D.alturaDoPino), m(D.fundoDoPino)], raio: m(T.raioDoPino), inicio: m(-T.meioPino), fim: m(T.meioPino), referencia: [0, 1, 0] } }]
```

- O `id` é o que a posição ou o vínculo do estado já cita; sem citação, o nome da junta.
- `papel` é `'externa'` no pino e `'interna'` no furo. `inicio` e `fim` contam do `centro`, ao longo do `eixo`, e `referencia` fixa o giro: nas duas peças, a direção que coincide com o objeto montado.
- A junta sem eixo usa `{ forma: 'plano', papel: 'recebe', ponto, normal, extensao: [largura, comprimento], referencia }` na peça que recebe, e `'apoia'` na outra, com a normal oposta.
- A peça com posição no estado se modela na origem que for mais simples, e a montagem a leva ao lugar. Sem posição, ela nasce onde fica no objeto, a partir das portas já construídas.
- O vínculo do estado troca o valor de uma chave da `TABELA`: use o nome que ele cita.

Com outra peça já construída, confira as duas juntas antes de entregar:

- Ver no lugar: `npm run etapas -- procedural/pecas/{{peca}}/montagem.json --olhar --vistas=direita,isometrica --foco={{instancia}}`
- Medir: `npm run etapas -- procedural/pecas/{{peca}}/montagem.json --auditar`. A linha que diz que esta peça `interpenetram` se corrige na receita; se a causa é a posição ou o vínculo, devolva a quem conduz. O par que só `encostam` por ser o encaixe também vai a ele, que o declara.

## A posição e o vínculo, de quem conduz

### O encaixe entre as peças

Antes de despachar a peça que encaixa em outra já construída, escreva em `procedural/pecas/{{peca}}/montagem.json` onde ela fica: uma entrada em `posicoes`, com a porta que ela vai publicar e a porta da outra, e um item em `vinculos` para cada medida que sai da vizinha. A peça que nasce no lugar, sem posição, leva `pose` identidade na instância. O formato sai de `npm run abrir -- encaixe-entre-pecas`.

Antes do pacote, rode também `npm run etapas -- procedural/pecas/{{peca}}/montagem.json --auditar`. A interpenetração se corrige na posição, no vínculo ou na receita. O contato que é o encaixe se declara em `auditoriaIntersecoes.expectativas`, com o motivo. A auditoria incompleta é normal enquanto falta peça.

`--efeito=aceita` grava que a pessoa aceitou a forma da peça, em `decidir`; `--fixar` grava, em `montar`, que ela aceitou o encaixe dela no objeto, e recusa a peça sem lugar declarado ou enterrada em outra.

## O formato

No `montagem.json`, com medidas em milímetro e poses em metro:

```json
{
  "posicoes": [{ "id": "tampaNoCorpo", "instancia": "tampa", "porta": "dobradica", "em": { "instancia": "corpo", "porta": "dobradica" }, "unidade": "mm", "afastamento": 0 }],
  "vinculos": [{ "id": "furoDaManga", "alvo": { "instancia": "tampa", "param": "raioDoFuro" }, "de": { "instancia": "corpo", "porta": "dobradica", "medida": "raio" }, "unidade": "mm", "acrescimo": 0.2 }],
  "auditoriaIntersecoes": { "toleranciaNumerica": 0.000001, "expectativas": [{ "id": "tampaAssenta", "a": { "caminho": ["corpo"] }, "b": { "caminho": ["tampa"] }, "motivo": "a tampa fechada assenta na borda do corpo" }] }
}
```

- `param` é a chave da `TABELA` da peça que recebe a medida. A `medida` é `raio`, `inicio` ou `fim` da porta cilíndrica, e `acrescimo` é a folga, escrita mesmo quando é zero.
- `afastamento` desloca a peça ao longo do eixo da porta. Cada instância tem uma posição só, e cada porta recebe uma peça só: dois encaixes no mesmo pino pedem duas portas. `giro`, em graus, vira a peça em torno do eixo.
- A peça que nasce no lugar: `{ "id": "trinco", "alvo": { "tipo": "peca", "ref": "caixa/trinco" }, "pose": { "rotacao": [[1,0,0],[0,1,0],[0,0,1]], "deslocamento": [0,0,0] } }`. A instância com posição não leva `pose`.

A porta de `anel` troca `raio` por `raioInterno` e `raioExterno`, com `papel` `'recebe'` ou `'ocupa'`.

## O curso das juntas que se movem

Cada linha da tabela de juntas que se move tem uma entrada em `articulacoes.json`, ao lado do `montagem.json`, com o nome da junta em `id`, em minúsculas e sem acento:

```json
{ "articulacoes": [{
  "id": "dobradica", "tipo": "revolucao",
  "fixo": { "caminho": ["corpo"], "porta": "dobradica" }, "movel": { "caminho": ["tampa"], "porta": "dobradica" },
  "unidade": "graus", "curso": { "minimo": 0, "maximo": 100 }, "passos": 50, "folga": { "valor": 0.05, "unidade": "mm" }
}] }
```

- `caminho` é a instância na montagem, e o eixo sai da porta da peça que fica. O zero é a pose da montagem, e o sentido positivo é o da mão direita em volta desse eixo: se a tampa gira para dentro da caixa, troque o sinal do curso.
- A junta que desliza usa `"tipo": "prismatica"`, com `unidade` `mm` ou `m`.
- `passos` divide o curso; a colisão que cabe inteira entre dois passos não é vista. Um passo de 2 graus serve à maioria.
- `folga` é quanto uma peça pode entrar na outra sem reprovar, e fica perto de zero. Não é a folga da tabela, que já está no raio do furo.
- `"acompanham": [["garra"]]` lista as outras instâncias que vão junto com a que se move.
- `"permitidos": [{ "movel": ["tampa"], "fixo": ["corpo"], "motivo": "a tampa encosta no batente no fim do curso" }]` aceita o contato pretendido.

A junta que não se move leva `fixa` na coluna do curso da tabela, e não entra aqui.
