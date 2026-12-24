# Tecido: as tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a régua acusa o pano que entra no apoio mesmo quando nenhum vértice entra | `node medir.mjs --controle`: caixa a 5 mm, caixa 20 mm para dentro e triângulo cortado por uma quina | folga de 5 mm; fundo de 20 mm; fundo de 50 mm com 0 mm nos vértices | ficou |
| uma simulação por restrições de posição com passos fixos cabe na geração da peça | sonda descartável, pano de 1,8 m sobre caixa de 1 m, 512 a 4.608 triângulos, 3 s simulados | 0,1 a 1,4 s, esticamento médio de 0,27% a 0,64%, os mesmos bytes ao repetir na mesma máquina | ficou (parcial): falta o repouso e outra máquina |
| basta afastar os pontos do pano para ele não entrar no apoio | a mesma sonda, contando as arestas que entram mais de 1 mm | 36 de 544 arestas entram com 512 triângulos | descartada: a colisão precisa valer na aresta e na face |
