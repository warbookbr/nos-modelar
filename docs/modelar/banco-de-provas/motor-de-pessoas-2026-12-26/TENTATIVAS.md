# Contrato da pessoa: tentativas

O controle da medida de lugar é o cilindro de raio conhecido em `procedural/humanoide/cilindro.prova.mjs`: o certo responde a menos de 0,5 mm e o de raio 3 mm maior é acusado.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a pele do lugar é a do próprio osso ou de um vizinho dele, e filtrar as faces por osso evita responder pelo braço | `npx vitest run tools/humanoide/corpos.test.mjs` com 30 lugares sorteados além dos nomeados | o raio do tórax a 112 graus, altura 0,73, saía pelo braço (neto do osso) e era recusado sem pele | descartada: o primeiro encontro do raio, sem filtro, tem de ser de dentro para fora; os 56 lugares passam a menos de 1 mm nos três corpos |
| a pessoa 2 aceita a mesma largura da pessoa 1 | `conferirPessoa` com a pessoa 2 a 1,05, 1,08, 1,10 e 1,15 | a pele do pescoço estica de 1,82 a 2,02 vezes (teto 1,80) | descartada: a sexta largura do lote é a pessoa 1 zumbi a 1,10; a recusa é do plano do corpo |
| o mesmo vale para a pessoa 2 zumbi mais fina | `conferirPessoa` a 0,93; a pessoa 2 viva a 0,85 | no golpe o braço cai a 0,62 e 0,67 do volume (piso 0,70) | descartada: fora do lote |
| a folga por vértice, guardada na superfície e medida na direção da normal, diz o espaço da cava | comparar com a distância do vértice à face do membro vizinho (revisão de 2026-12-26) | 22 de 32 vértices apertados com folga nula no corpo largo; o vão de 3 mm cai no meio da face | descartada: o campo saiu e `menorVao` mede quando se pergunta (48, 31 e 6 mm na cava dos três corpos) |
| o primeiro encontro do raio basta para saber que a resposta é da parte pedida | varrer cada osso em altura e volta, lendo os pesos do ponto | a coxa respondia a outra perna, o braço o flanco oposto e o tórax o braço | descartada: o membro pedido tem de pesar 0,5 no ponto (nos lugares nomeados o menor é 0,79) |
| a beira de uma peça é só a aresta aberta | camisa inflada com 3 mm de espessura nos três corpos | gola e barra deixavam de responder, porque a boca grossa não tem aresta aberta | descartada: o raio que passa a até 10 mm de qualquer aresta responde a beira |
| fica para depois: o tempo do vão numa malha refinada | a folga antiga levava 50 s com 44 mil faces; `menorVao` não foi medido nessa escala | sem número | medir quando existir nível de detalhe com essa contagem |
| fica para depois: a emenda da imagem na `cava.D` | o mesmo lugar em dois corpos cai a 0,147 da imagem de distância | a pintura presa ao lugar salta nessa emenda | plano do corpo, ao abrir as coordenadas de imagem |
| conferir a ficha do gerador basta para saber que a `@2` se monta | roupa citando um anel que não existe | `resolver` aceitava; a recusa só vinha ao montar o perfil | descartada: o adaptador monta a ficha traduzida antes de devolvê-la |
