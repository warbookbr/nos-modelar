# Contrato da pessoa: tentativas

O controle da medida de lugar é o cilindro de raio conhecido em `procedural/humanoide/cilindro.prova.mjs`: o certo responde a menos de 0,5 mm e o de raio 3 mm maior é acusado.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a pele do lugar é a do próprio osso ou de um vizinho dele, e filtrar as faces por osso evita responder pelo braço | `npx vitest run tools/humanoide/corpos.test.mjs` com 30 lugares sorteados além dos nomeados | o raio do tórax a 112 graus, altura 0,73, saía pelo braço (neto do osso) e era recusado sem pele | descartada: o primeiro encontro do raio, sem filtro, tem de ser de dentro para fora; os 56 lugares passam a menos de 1 mm nos três corpos |
| a pessoa 2 aceita a mesma largura da pessoa 1 | `conferirPessoa` com a pessoa 2 a 1,05, 1,08, 1,10 e 1,15 | a pele do pescoço estica de 1,82 a 2,02 vezes (teto 1,80) | descartada: a sexta largura do lote é a pessoa 1 zumbi a 1,10; a recusa é do plano do corpo |
| o mesmo vale para a pessoa 2 zumbi mais fina | `conferirPessoa` a 0,93; a pessoa 2 viva a 0,85 | no golpe o braço cai a 0,62 e 0,67 do volume (piso 0,70) | descartada: fora do lote |
