# Etapa 3, preparo: a junção exata dos filhos coplanares medida no furgão

Este banco mede, com protótipo fora do núcleo, quanto a junção exata dos filhos coplanares da subdivisão tira do furgão de hoje, o que o núcleo recusa
quando recebe a malha juntada e quanto custa em tempo. Nada aqui mudou núcleo nem receita. As mudanças de núcleo ensaiadas estão em dois arquivos de
diferença, aplicados só a uma cópia do núcleo fora do repositório (`copia-do-nucleo.sh`).

## Resultado

A junção exata não leva o furgão à faixa de 150 a 250 mil triângulos. A melhor variante exata fica em 397 mil, e o piso do redutor a 0,5 mm na malha
de hoje é 259 mil, também fora da faixa. A condição de volta à pessoa que o plano prevê para a etapa 3 está, portanto, cumprida antes de a etapa
começar.

| Variante | Triângulos | Carroceria | Recusas | Peças fora da tolerância |
| --- | ---: | ---: | ---: | ---: |
| Malha de hoje | 481.976 | 201.962 | 0 | |
| Junção na origem, todos os vértices da borda ficam (`juncao`) | 450.472 | 174.690 | 0 com as duas mudanças de núcleo | 6 |
| Junção na origem, saem os vértices alinhados (`tirando`) | 408.378 | 138.778 | 0 com as duas mudanças de núcleo | 6 |
| Junção na origem, sai todo vértice de duas faces (`semduas`) | 397.004 | 128.992 | 0 com a mudança do friso | 6 |
| Junção depois do último passo, mesma regra (`nofim`) | 400.330 | 129.624 | 0 no núcleo como está | 0 |
| Estimativa com regiões inteiras em vez de face da gaiola | cerca de 374 mil | | não rodada | |
| Piso do redutor na malha de hoje, 0,5 mm e 10° | 259.240 | 76.666 | | |
| Piso do redutor na malha de hoje, 0,2 mm e 5° | 310.856 | | | |

Por peça, na variante `semduas`: carroceria 201.962 para 128.992, para-choque dianteiro 20.688 para 19.456, traseiro 14.704 para 13.508, saias
presas 9.992 e 9.216 para 9.172 e 8.604, forros de arco 4.552 para 3.966 cada, colunas de janela 1.184 para 496, bases de retrovisor 1.320 para 504.
As outras 108 peças somam cerca de 194 mil triângulos e não mudam, porque não vêm de subdivisão com faces planas. Esse é o motivo de a faixa não ser
alcançada: mesmo com a carroceria no piso do redutor, o resto do furgão já passa de 180 mil.

A tolerância de coplanaridade não fecha a diferença. Com 0,001 mm o total é 407.920 e com 0,01 mm é 406.168, contra 408.378 da junção exata na mesma
variante. A partir de 0,05 mm a receita recusa: 171 recusas com 0,05 mm (a primeira na abertura do passo 113, "camadas se sobrepõem em profundidade")
e 273 com 0,2 e 0,5 mm (passo 109, "borda que não fecha", e os frisos 419 a 428). O nível menor nas partes planas não foi medido como variante
separada, porque a junção já devolve a face da gaiola inteira onde ela é plana, que é o mesmo resultado do nível zero ali.

## A forma

A junção em si é exata. Conferida logo depois do passo de subdivisão, nenhum ponto se afasta mais de 1e-6 mm, e as peças que nenhuma abertura corta
ficam a 1e-13 mm. A diferença aparece nas aberturas quando a junção acontece na origem: seis peças saem da tolerância na conferência independente
(`conferir.mjs`, com `conferirReducao`), a carroceria com 7,83 mm, a grade com 8,33 mm, as borrachas da porta da cabine com 1,62 e 2,38 mm e os
vidros da porta da cabine com 1,91 e 0,54 mm. O desvio nasce em cada `aberturaPorContorno` (8 pontos e 0,54 mm depois do passo 91, 58 pontos e 1,8 mm
depois do 92). A causa não foi isolada. A leitura do código aponta a limpeza da costura (`limparCostura` e `fundirLascas` em
`abertura-por-contorno.js`), cujo limiar é 1% da maior aresta das faces vizinhas e por isso muda com a densidade da malha. Em um dos pontos
examinados o defeito está na malha de hoje, que tem um quadrilátero 5,9 mm fora do plano onde a malha juntada é plana. Em outro, na grade, a malha
juntada tem quadriláteros 3,8 mm fora do plano onde a de hoje não tem face. Os mesmos lugares apareceram na raleação da fatia 1.

Quando a junção acontece depois do último passo (`juntar-no-fim.mjs`), só nas faces da gaiola cujos filhos nenhum passo tocou, as 17 peças que mudam
ficam todas dentro da tolerância, com desvio máximo de 5e-7 mm (`conferencia-no-fim.json`). São 15.004 faces da gaiola juntadas de 41.108 intactas, e
25.819 vértices de duas faces tirados, em 1,8 s.

O `descrever` do furgão com a variante `semduas` termina com código 0 e nenhuma medida recusa. Mudam a caixa da grade (361,122 para 361,722 mm em y)
e a moldura do vão da grade (borda de 2387,6 para 2393,4 mm, cobertura de 96,2% para 94,1%), que são os mesmos lugares do desvio
(`descrever-diferenca.txt`).

## O que o núcleo recusa

Com o núcleo como está e a variante `juncao`, a primeira recusa é a `aberturaPorContorno` do passo 91, "23093 vértice(s) com vínculo que não é um
laço só", que vem de `cascaAberta` em `procedural/nucleo/operacoes/booleanas.js` recusar vértice com menos de três faces. Seguem 289 recusas em
cascata. O friso recusa a face juntada com "mudou depois do passo", porque `linhaNaSuperficie` em `procedural/nucleo/operacoes/friso.js` relê a chapa
uniforme por posição.

Na variante `semduas` não sobra vértice de duas faces, e por isso `booleanas.js` não precisa mudar. A mudança de núcleo necessária para a junção na
origem fica assim.

| Arquivo | Função | Mudança mínima | Efeito na malha não juntada |
| --- | --- | --- | --- |
| `procedural/nucleo/subdivisao.js` | função nova e pura | junta os filhos coplanares de cada face da gaiola, tira o vértice de duas faces e roda o laço para o leque do canto zero ser válido | nenhum, a função só é chamada com a opção |
| `procedural/nucleo/operacoes/subdivisao.js` | executor do passo | opção declarada, validação, registro `st.chapas[].juntada` com o filho de cada face juntada, quebras e curvas declaradas preservadas | nenhum sem a opção |
| `procedural/nucleo/operacoes/friso.js` | `linhaNaSuperficie` | lê a pele da chapa pela face juntada quando o filho está em `juntada.doFilho`, com a mesma conferência de "mudou depois do passo" sobre o `vs` entregue (`nucleo-etapa3.patch`) | nenhum, o ramo novo só entra com `juntada` presente |
| `procedural/nucleo/uso-operacoes.js` | esquema e catálogo | a opção nova | nenhum |
| cache de prefixo (`neutro-em-texto`, `impressao-do-neutro`) | ida e volta do estado | `juntada` precisa sobreviver à gravação | a confirmar na implementação |

`booleanas.js` (`cascaAberta`) só mudaria nas variantes que deixam vértice de duas faces, aceitando apenas os vértices que o passo declarou em
`st.verticesDaJuncao` (`nucleo-etapa3-casca.patch`), e a conferência continua igual para qualquer outro vértice. `espessura.js` não precisa mudar.
`abertura-por-contorno.js` fica em aberto: não recusa, mas é onde a forma muda, e precisa de diagnóstico antes de qualquer aprovação de forma. No
friso há um risco anotado: a conferência de "face mudou" passa a valer para a face juntada inteira, que é maior, e por isso dispara em mais casos
(foi o que recusou os frisos 419 a 428 nas variantes com tolerância).

A junção depois do último passo não pede mudança em nenhuma operação existente. Ela seria uma operação nova ou uma opção da entrega, e precisa só que
o passo de subdivisão guarde quais filhos vieram de cada face da gaiola.

## A triangulação

A medição revelou um defeito que já existe hoje e que nenhum gate pega. `triangularSemDegenerado` em `procedural/nucleo/triangulacao-face.js` aceita
o leque do canto zero sem conferir o sentido dos triângulos, e as booleanas e a abertura entregam esse leque à Manifold. No furgão de hoje 44 faces
(36 na carroceria), quase todas quadriláteros côncavos, são partidas com um triângulo invertido, e 16.534 mm² são desenhados fora da face. A junção
aumenta o número para 524 na variante `semduas` e 542 na `nofim`, porque cria polígonos côncavos maiores. Entregando o laço rodado para o leque do
canto zero ser válido (`--exigir`), sobram 22 no fim, com 397.050 triângulos e nenhuma recusa, sem mudar `triangulacao-face.js`. A correção direta
na triangulação muda a malha de hoje em 44 faces e é assunto de correção pontual separada, com gate próprio.

A primeira rodada de conferências deste banco usou a triangulação do núcleo e relatou desvios falsos de até 3,14 mm por causa desse defeito. As
conferências guardadas usam `triangular-certo.mjs` dos dois lados.

## O tempo

O banco de chapa plana mediu as janelas nove vezes mais lentas com triângulos de transição. A junção exata não repete isso, porque não cria triângulo
de transição nem aresta em T: os vértices da borda ficam nas duas faces vizinhas ou saem das duas. Em duas rodadas de cada lado, a receita normal
leva 38,6 s, com 14,49 s nas aberturas (passos 91 e 92 com 2,2 e 1,7 s). A variante `semduas` leva 43,2 s, com 11,77 s nas aberturas (19% a menos,
passos 91 e 92 com 1,3 a 1,5 s e 0,84 a 1,0 s), 3,57 s em `subtrair` contra 3,94 e 1,70 s em `limparLascas` contra 2,29. O excesso no total é o
custo do protótipo, medido com a variante `identidade` em 45,1 s. A variante `juncao`, que deixa todos os vértices da borda, é a única que piora as
aberturas (15,38 s, passo 91 com 2,4 a 3,2 s). A junção no fim soma 1,8 s e não acelera nada.

## Tentativas

| Tentativa | Resultado | Fica? |
| --- | --- | --- |
| Junção na origem com o núcleo como está | 289 recusas a partir do passo 91 | não |
| Junção na origem deixando os vértices da borda, com mudança em `cascaAberta` e no friso | 450.472, 0 recusas, aberturas mais lentas | não |
| Tirar só os vértices alinhados | 408.378, ainda pede a mudança em `cascaAberta` | não |
| Tirar todo vértice de duas faces juntadas | 397.004, só o friso muda, 6 peças com desvio nas aberturas | candidata, depende do diagnóstico das aberturas |
| Tolerância de coplanaridade de 0,001 a 0,5 mm | ganho de até 2 mil triângulos, recusas a partir de 0,05 mm | não |
| Junção depois do último passo | 400.330, forma exata, nenhuma operação muda | candidata recomendada |
| Leque do canto zero como causa do desvio nas aberturas | desvios iguais com o laço rodado | hipótese descartada |
| Corrigir a triangulação no núcleo | muda 44 faces da malha de hoje | fora desta etapa |

## Como repetir

`node medir.mjs --lado=normal|identidade|juncao|tirando|semduas|nofim --saida=<json> --guardar=<malha.gz>` roda a receita uma vez. As variantes
`juncao`, `tirando` e `semduas` com `--friso=nucleo` pedem a cópia do núcleo, feita por `copia-do-nucleo.sh` e indicada em `ETAPA3_NUCLEO`.
`node conferir.mjs --original=<gz> --nova=<gz> --rapida --saida=<json>` faz a conferência por peça. `tempo.sh` repete as medidas de tempo,
`piso-do-redutor.mjs` o piso do redutor, `regioes.mjs` a estimativa por regiões, `triangulacao.mjs` o censo das faces mal partidas e
`descrever-com-juncao.mjs` o `descrever` com o protótipo.

## O que depende da pessoa

A faixa de 150 a 250 mil não é alcançada pela etapa 3, e a pessoa decide se muda a meta, se aceita o redutor como parte do caminho ou se encerra a
etapa. Caso a etapa siga, a recomendação é a junção depois do último passo, que entrega quase o mesmo número (400 mil contra 397 mil) com forma
exata e sem tocar friso, abertura nem booleana. A junção na origem só vale depois de um diagnóstico das costuras da abertura, e a forma nos vãos
teria de ser aprovada por imagem. O defeito da triangulação merece correção pontual e gate, independentemente da etapa.
