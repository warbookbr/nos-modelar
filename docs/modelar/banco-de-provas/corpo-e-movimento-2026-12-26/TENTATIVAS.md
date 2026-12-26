# Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a Unity toca o clipe do `.glb` na mesma posição calculada aqui | controle: andar e golpe de prova, 22 ossos, 5 instantes (`ensaios/unity/Prova.cs`) | andar 0,03 mm; golpe 3,90 mm na mão | descartada para giro grande |
| o desvio vem de a Unity misturar as componentes do quaternion | chaves no mesmo arco a cada 15 graus na exportação | golpe de 3,90 a 0,04 mm | ficou |
| o tempo de quadro mostra o custo de 40 cópias | jogo de teste com e sem animação | 8,3 ms nos dois casos, preso à taxa do monitor | descartada; mede-se o tempo de trabalho |
| o custo aparece no tempo de trabalho, sem a espera do monitor | 40 e 400 cópias, 1.500 e 5.000 triângulos, 2 e 4 ossos por vértice (`ensaios/unity/custo.txt`) | 40 cópias: animação 0,16 ms, pele 0,12 ms; 2 e 4 ossos por vértice iguais dentro do ruído | ficou |
