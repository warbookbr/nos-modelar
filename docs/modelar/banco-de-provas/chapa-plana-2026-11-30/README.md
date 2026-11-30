# Chapa plana sem subdivisão a mais: a medida da fatia 1

Medido em 2026-11-30 sobre a main `8316ddf`, para o plano `docs/modelar/planos/2026-11-30-chapa-plana-sem-subdivisao.md`. Nada mudou no núcleo nem na receita: o protótipo envolve a operação `subdivisao` no registro de operações (`juntar-coplanares.mjs`), junta os filhos coplanares de cada face da gaiola na chapa do `furgao-realista` (a origem 1) e entrega a malha juntada aos passos seguintes pelo executor de sempre.

## O que a medida diz

A junção exata funciona como superfície e como contagem: a chapa sai do passo `subdivisao` com 62.561 faces em vez de 102.844 (39,2% a menos; a pele de fora de 49.546 para 29.088 e a de dentro de 49.546 para 29.721), a casca fica fechada, nenhuma aresta passa de duas faces e a distância nos dois sentidos até a malha uniforme é de 4,7e-7 mm, abaixo de 1e-6 mm. O tempo do furgão, porém, não cai, e a abertura de janela recusa a chapa juntada. A parada do plano dispara pelas duas condições.

O tempo. A `aberturaPorContorno`, que o plano apontava como o custo de percorrer a chapa densa, leva 11,3 s com a chapa juntada contra 11,4 s com a uniforme (os dois cortes grandes das janelas, passos 91 e 92, levam 2,0 e 1,6 s contra 1,9 e 1,4 s). O furgão inteiro leva 34,9 s (34,7 e 35,1) com a chapa juntada, contra 31,0 s (30,5 e 31,4) sem protótipo e 35,8 s (34,7 e 36,8) com o protótipo envolvido e nada juntado. Contra o controle de mesmo caminho a queda é de 2,5%; contra a execução normal o furgão fica 12% mais lento, e esse excesso é custo do protótipo (a junção leva 0,65 s e a simulação do `friso` 5,4 s contra 1,8 s dele). Descontados esses dois, a estimativa é de 30,5 s, 1,6% a menos que o normal; é conta, e não medida. Em qualquer leitura a queda fica longe dos 10% da parada. As faces do furgão inteiro vão de 261.195 para 223.421 (14,5% a menos), e o corte não ficou mais barato; a hipótese é que a booleana recorta a vizinhança do vão e o custo dela não acompanha o tamanho da chapa, mas não a medi.

A recusa. Com a conferência de casca como está, o primeiro corte de janela (passo 91) recusa a chapa juntada: "o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 23093 vértice(s) com vínculo que não é um laço só", e as 16 aberturas e os 33 passos que dependem dele caem em cascata (289 recusas ao todo, contra 0 do normal). A causa é uma só: `cascaAberta` (`booleanas.js`) conta como não-manifold o vértice com menos de três faces. Na malha uniforme nenhum vértice tem duas faces; na juntada, o meio de uma aresta da gaiola entre duas faces juntadas tem exatamente duas, e há 24.195 deles antes do primeiro corte (`valencia-2.mjs`). A variante em triângulos para as faces de transição deixa 19.606, e recusa do mesmo modo (18.771). Triângulos em todo polígono com canto alinhado deixam 2.392, e tirar o vértice alinhado de valência 2 das duas faces deixa 3.614, dos quais 3.578 são canto de verdade, em arestas curvas entre duas faces planas: tirá-los muda a superfície. Nenhuma variante resolve a recusa sem mudar a conferência de casca.

Para saber o que acontece depois da recusa, repeti a medida numa cópia fora do repositório em que a conferência aceita o vértice de duas faces (`ensaio-valencia-2.sh`). Nela a chapa juntada passa por todos os cortes sem recusa (0 recusas), as 11.912 faces com canto alinhado que saem da subdivisão ficam quase todas como estão (a abertura reparte 357 e altera 753, e 11.354 chegam ao fim), `subtrair` e `limparLascas` não tocam nenhuma, e as lascas do fim são as mesmas 69 do normal. A variante de transição em triângulos, nessa cópia, deixa as duas janelas grandes 9 vezes mais lentas (17,7 s e 15,1 s nos passos 91 e 92, e 41,9 s na operação toda, contra 11,4 s), termina com 127 lascas contra 69 e perde quatro frisos de arco.

O `friso` lê a chapa por id e por posição, supondo a malha uniforme (`linhaNaSuperficie`), e recusa a face juntada ("a face da chapa sob a linha ... mudou depois do passo 0"). Para a medida seguir, o protótipo devolve a malha uniforme ao grupo só durante o passo do friso de superfície e a junta de novo depois; é a simulação da fatia 2 do plano (o friso lendo `st.chapas[].pele`). Dos 11 frisos de superfície, nenhum mexeu na chapa. Quatro frisos de arco (passos 419, 422, 425 e 428) recusam nas variantes de triângulo porque uma operação anterior reescreve os cantos das faces e a simulação só devolve os grupos que ninguém mexeu; com o friso lendo a pele guardada isso não se aplica, e não conto como recusa do produto.

A superfície (`conferir-superficie.mjs`, que usa a `conferirReducao` do banco de provas de reduzir polígonos, sem importar nada da junção, com ids deslocados de 2^50 nos dois lados):

| lado | faces | desvio máximo (mm) | normal máxima | casca |
| --- | --- | --- | --- | --- |
| uniforme contra uniforme (controle) | 102.844 | 6,5e-13 | 2,1e-6 graus | fechada |
| junção | 62.561 | 4,7e-7 | 4,7e-6 graus na de fora, 180 graus em um ponto da de dentro | fechada |
| transição em triângulos | 75.812 | 4,7e-7 | idem | fechada |
| tirando o alinhado de valência 2 | 75.812 | 4,7e-7 | idem | fechada |
| tolerância de 5 mm (defeito plantado) | 30.832 | 2,7 | 180 graus | fechada |
| vértice deslocado de 0,01 mm (defeito plantado) | 62.561 | 1,0e-2 | 180 graus | fechada |

Os dois defeitos plantados reprovam, um deles com o desvio no meio do polígono, longe do vértice que a junção fixa. A normal de 180 graus da pele de dentro é um triângulo-lasca de um polígono em que o canto fica a menos de 1e-6 mm da reta, mas não exatamente nela: o canto não conta como alinhado, o triângulo tem área quase zero e a normal dele muda de lado com o ruído. O gate de saída pede a normal igual; este ponto não passa, e não investiguei além disso porque a parada já dispara. A triangulação do núcleo (`triangularFace`), que o adaptador desenha, parte 902 dos 13.628 polígonos juntados com um triângulo de área negativa (um triângulo para fora do polígono, que dá 3,6 mm de desvio e arestas de mais de duas faces na conferência); a conferência usa por isso um corte de orelhas só nos polígonos de mais de quatro cantos, e os quadriláteros ficam com a diagonal do núcleo dos dois lados. Se a junção seguir, esse polígono precisa de triangulação própria na exportação e no desenho.

## Tabelas

Tempo médio de duas execuções, em segundos, e faces ao fim; núcleo como está (`resumir.mjs`):

| lado | execuções | média | faces | recusas | aberturaPorContorno | subtrair | subdivisao | friso | limparLascas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| normal | 30,5 e 31,4 | 31,0 | 261.195 | 0 | 11,4 | 3,2 | 2,5 | 1,8 | 1,9 |
| identidade (envolvido, nada juntado) | 34,7 e 36,8 | 35,8 | 261.195 | 0 | 11,7 | 3,3 | 2,3 | 5,5 | 2,0 |
| junção | 33,2 e 35,9 | 34,5 | 204.350 | 289 | 11,1 | 4,2 | 3,2 | 4,7 | 1,7 |
| transição em triângulos | 37,3 e 32,9 | 35,1 | 217.601 | 289 | 11,0 | 4,0 | 3,5 | 5,6 | 1,7 |

Cópia com a conferência aceitando vértice de duas faces:

| lado | execuções | média | faces | recusas | aberturaPorContorno | subtrair | subdivisao | friso | limparLascas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| junção | 35,1 e 34,7 | 34,9 | 223.421 | 0 | 11,3 | 3,5 | 3,1 | 5,4 | 1,6 |
| transição em triângulos | 64,3 e 68,2 | 66,2 | 234.055 | 28 | 41,9 | 3,4 | 3,2 | 6,0 | 2,2 |
| tirando o alinhado de valência 2 | 64,3 e 63,8 | 64,1 | 233.403 | 28 | 39,5 | 3,3 | 3,7 | 6,0 | 2,2 |

As recusas das linhas de 289 são o primeiro corte de janela mais a cascata de `parte`, `material`, `friso` e das aberturas seguintes; as 28 são os quatro frisos de arco e a cascata de `parte` e `material` deles. A coluna de tempo de um passo inclui o que o executor faz depois dele, e a de `subdivisao` inclui a junção. Faces com canto alinhado ao sair da subdivisão: 0 no normal (e 552 ao fim, de outras peças), 11.912 na junção, 9.683 na transição em triângulos e 2.505 tirando o alinhado. A junção do passo da chapa traz 6.932 grupos juntados na pele de fora e 6.696 na de dentro (5.582 e 5.818 ficam uniformes por não serem coplanares a 1e-6 mm), nenhum vértice de curva declarada tocado, 1.356 e 1.329 faces de transição.

## Como reproduzir

```
node docs/modelar/banco-de-provas/chapa-plana-2026-11-30/autoteste.mjs
node docs/modelar/banco-de-provas/chapa-plana-2026-11-30/medir.mjs --tudo --lados=normal,identidade,juncao,transicao --contar=normal --saida=resultados-nucleo-atual.json
bash docs/modelar/banco-de-provas/chapa-plana-2026-11-30/ensaio-valencia-2.sh
node docs/modelar/banco-de-provas/chapa-plana-2026-11-30/resumir.mjs
node docs/modelar/banco-de-provas/chapa-plana-2026-11-30/valencia-2.mjs
node docs/modelar/banco-de-provas/chapa-plana-2026-11-30/conferir-superficie.mjs
```

O `medir.mjs` roda uma execução por processo e grava os `resultados-*.json`; o `--modo=contar` envolve só as operações que leem a chapa (`subdivisao`, `aberturaPorContorno`, `subtrair`, `unir`, `intersectar`, `limparLascas`, `friso`) e conta o destino das faces de canto alinhado passo a passo, e por isso é mais lento e não vale como tempo. O `conferir-superficie.mjs` leva uns 12 minutos. O `autoteste.mjs` confere as medidas do protótipo contra defeito plantado (octógono com o meio puxado, degrau de 1e-5 mm no centro, filho virado, pinça, três pontos numa reta).

O protótipo sai do caminho rápido do executor para os passos que envolve (o retrato inteiro da malha é refeito depois deles, uns 0,3 s cada em 100 mil faces), por isso envolve só o passo da chapa e os 11 frisos da superfície dela, escolhidos pelos `PASSOS` da receita, e a linha "identidade" mede esse custo. Um gancho para trocar o estado no meio do passo, que mantenha a operação no caminho rápido, pouparia a simulação do friso e esse custo.

## Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a medida da superfície enxerga o defeito | `conferir-superficie.mjs`: uniforme contra uniforme, tolerância de 5 mm, vértice deslocado de 0,01 mm | 6,5e-13 mm; 2,7 mm; 1,0e-2 mm | ficou, é o ensaio de controle |
| juntar os filhos coplanares a 1e-6 mm, com os vértices da borda, não muda a superfície | `medir.mjs --lado=juncao`; `conferir-superficie.mjs --lados=juncao` | 102.844 para 62.561 faces na chapa; desvio 4,7e-7 mm; casca fechada | ficou |
| as operações seguintes aceitam a face juntada | `medir.mjs --lado=juncao --modo=tempo` no núcleo como está | friso recusa a face ("mudou depois do passo 0"); a primeira abertura recusa com 23.093 vértices de duas faces; 289 recusas | descartada: a conferência de casca da booleana recusa vértice de duas faces |
| o friso passa se ler a malha uniforme (a fatia 2) | friso envolvido que devolve a malha uniforme ao grupo durante o passo | os 11 frisos de superfície passam e não mexem na chapa | ficou como simulação; o friso real precisa ler `st.chapas[].pele` |
| a abertura fica mais barata com a chapa mais rala | cópia com a conferência aceitando vértice de duas faces, `ensaio-valencia-2.sh` | aberturaPorContorno 11,3 s contra 11,4 s; furgão 34,9 s contra 31,0 s (35,8 s do controle) | descartada: o tempo não cai |
| a face de transição em triângulos resolve a recusa | `medir.mjs --lado=transicao`; `valencia-2.mjs` | 19.606 vértices de duas faces e 18.771 recusados; na cópia, janelas 9 vezes mais lentas, 127 lascas contra 69 | descartada |
| tirar o vértice alinhado de valência 2 resolve a recusa | `medir.mjs --lado=tirando`; `valencia-2.mjs` | 23.093 para 4.621 vértices recusados, 3.614 de duas faces que sobram, 3.578 cantos de verdade | descartada: o resto não sai sem mudar a superfície |
| triângulo em todo polígono com canto alinhado resolve a recusa | `valencia-2.mjs --lados=todas` | 2.392 vértices de duas faces e 2.067 recusados; 122.121 faces na chapa de 102.844 | descartada |
| os ids dos triângulos podem vir dos ids que a junção liberou | variante de triângulos com a simulação do friso | um id liberado e reusado como triângulo de outro grupo era apagado pela simulação do friso | corrigido: ids do fim do bloco do passo |
| a face é a mesma se o objeto é o mesmo | simulação do friso depois dos cortes | a booleana reescreve o `vs` da face no lugar; o objeto igual escondia a face mudada | corrigido: a prova é o `vs` guardado |
| envolver toda `subdivisao` e todo `friso` é barato | `medir.mjs --lado=identidade` | 34 subdivisões e 32 frisos envolvidos custam 20 s a mais (caminho rápido do executor perdido) | corrigido: envolve só 12 passos, pelos `PASSOS` |
| a triangulação do núcleo serve para o polígono juntado | teste de áreas e sinais sobre os 13.628 polígonos | 902 com triângulo de área negativa; 3,6 mm de desvio na conferência | achado: corte de orelhas na conferência |

A lição para quem retomar: juntar os filhos é fácil e exato; o que bloqueia é a conferência de casca da booleana, que não aceita o vértice de duas faces que a junção cria, e o tempo do furgão não está na densidade da chapa nas aberturas.
