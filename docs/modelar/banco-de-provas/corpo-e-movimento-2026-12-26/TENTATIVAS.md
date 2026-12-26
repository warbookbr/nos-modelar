# Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a Unity toca o clipe do `.glb` na mesma posição calculada aqui | controle: andar e golpe de prova, 22 ossos, 5 instantes (`ensaios/unity/Prova.cs`) | andar 0,03 mm; golpe 3,90 mm na mão | descartada para giro grande |
| o desvio vem de a Unity misturar as componentes do quaternion | chaves no mesmo arco a cada 15 graus na exportação | golpe de 3,90 a 0,04 mm | ficou |
| o tempo de quadro mostra o custo de 40 cópias | jogo de teste com e sem animação | 8,3 ms nos dois casos, preso à taxa do monitor | descartada; mede-se o tempo de trabalho |
| o custo aparece no tempo de trabalho, sem a espera do monitor | 40 e 400 cópias, 1.500 e 5.000 triângulos, 2 e 4 ossos por vértice (`ensaios/unity/custo.txt`) | 40 cópias: animação 0,16 ms, pele 0,12 ms; 2 e 4 ossos por vértice iguais dentro do ruído | ficou |
| o polegar sai da parede da mão sem furar a palma | três começos do polegar no corpo contínuo em repouso | 28, 16 e 0 pares de faces cruzadas; o último, com o primeiro anel inclinado | ficou o último |
| a transição de peso mais larga salva o volume de cotovelo e joelho | `transicao` de 0,5 a 1,5 raio, com um anel em cada junta | joelho a 130 graus: volume de 0,60 a 0,49 e seção sempre 0,42, porque só havia um anel na dobra | descartada |
| dois anéis em volta da junta, a cerca de um terço do raio, seguram a dobra | corpo neutro a 130 graus, antes e depois | cotovelo: volume 0,62 para 0,74 e seção 0,42 para 0,63; joelho: 0,60 para 0,72 e 0,42 para 0,62; faces viradas no lado de dentro sobem de 4 para 20 no cotovelo e de 0 para 10 no joelho, escondidas na dobra | ficou |
| a vizinhança da junta é fixa em 1,8 raio | pares cruzados classificados por osso, cotovelo a 130 graus | 36 pares longe que eram o braço contra o antebraço; com a vizinhança crescendo com o ângulo, 0 longe e 40 perto | a medida mudou |
| o ombro melhora com o primeiro anel do braço dividido com o osso do ombro | 80 combinações de suavização, peso e lugar do anel, no corpo neutro | braço à frente: volume 0,62 para 0,65, seção 0,66 para 0,64, viradas 8 para 2, cruzadas perto 24 para 34; a 150 graus: volume 1,02 para 0,98 e seção 0,80 para 0,82; a manga passa a encostar no peito com o braço baixo (0 para 16 pares longe) | ficou; o braço à frente segue a pior junta |
| 4 ossos por vértice dobram melhor do que 2 | as dez poses extremas nos dois corpos | até 24,4 mm de diferença, no ombro a 150 graus; o volume com 4 é igual ou menor no ombro (0,89 contra 0,98) | ficam 2 |
