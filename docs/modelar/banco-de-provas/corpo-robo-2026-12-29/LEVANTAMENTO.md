# Medidas lidas em robôs humanoides reais

Lidas em 2026-12-29 em páginas de fabricante, manuais, fichas técnicas e artigos públicos. Os robôs estão numerados e sem nome, porque marca e fabricante não entram no repositório; por isso a conferência de um número pede refazer a busca. Só entram números, e nenhum arquivo de modelo foi baixado. "Do fabricante" é página, manual ou ficha de quem faz o robô ou o distribui; "secundária" é texto de terceiro.

## Tamanho e segmentos

| Robô | Altura | Largura | Espessura | Perna, coxa e canela | Braço | Eixos | Fonte |
|---|---|---|---|---|---|---|---|
| 1 | 1.320 mm; outras fontes dão 1.270 e 1.300 | 450 | 200 | 600 mm, 45% | 450 mm, leitura interpretada | 23: 6 por perna, 1 na cintura, 5 por braço | do fabricante |
| 2 | 1.230 | 357 | 190 | 600 mm, 49% | 420 mm, 34% | 6 por perna, 4 ou 5 por braço, 0 ou 2 na cintura e na cabeça | do fabricante |
| 3 | 1.180 | 470 | 230 | 570 mm, 48% | 450 mm, 38% | 23: 6 por perna, 1 na cintura, 4 por braço, 2 na cabeça | do fabricante |
| 4 | 1.245 | 441 | 202 | não publicada | envergadura 1.240 mm | 23, cabeça fixa | do fabricante |
| 5 | 1.750 | 552 | 275 | 465 e 378 mm, 48% | envergadura 1.520 mm | 6 por perna, 7 por braço, 1 na cintura, 2 na cabeça | do fabricante |
| 6 | 1.800 e 1.790, duas versões | 570 e 510 | 220 e 287 | 400 e 400 mm, 44% e 45% | 685 mm, 38% | 5 e 6 por perna | do fabricante |
| 7 | 1.820 | 456 | 218 | 1.045 mm, 57%, fora da faixa por não dizer como foi medida | 690 mm, 38% | 3 na cintura, 2 na cabeça | do fabricante |
| 8, de 2001 | 1.200, ombro a 910 (76%) | 450 | 440 | 610 mm da virilha ao chão, 51% | não lido | não lido | artigo do fabricante |

## Limites das juntas, em graus

O sinal segue a página de cada um. O manual do robô 1 traz nomes e valores em colunas separadas, pareados pela ordem.

| Robô | Quadril: inclinar; abrir; girar | Joelho | Tornozelo: inclinar; lado | Cintura | Ombro: inclinar; abrir; girar | Cotovelo | Punho |
|---|---|---|---|---|---|---|---|
| 1 | -145 a 165; -30 a 170; 158 para cada lado | -5 a 165 | -50 a 30; 15 | 150 | -177 a 153; -91 a 129; 150 | curso de 180 | 113 |
| 2 | -168 a 146; -60 a 100; 157 | -10 a 139 | não lido | 150 | não lido | não lido | não lido |
| 3 | 118; -21 a 88; 58 | 0 a 123 | -50 a 20; 25 | 58 | não lido | não lido | não tem |
| 4 | 150; -15 a 90; 150 | -5 a 135 | 25; 25 | 150 | 170; -10 a 160; 105 | -20 a 95 | 105 |
| 5 | 150; -34 a 90; -40 a 90 | -5 a 135 | 45; 22 | 150 | 170; -30 a 160; 105 | -87,5 a 27,5 | 105 |
| 9, de 1.200 mm | 90; 45; 45 | 0 a 86 | 20; 5,7 | 90 | -180 a 50; até 90; 90 | 0 a 140 | 180 |

A ordem publicada no quadril dos robôs 1, 4, 5 e 9 é inclinar, abrir e girar, seguida de joelho e tornozelo. Existe a ordem inversa num robô de pesquisa.

## Motores, em milímetro

| Uso | Diâmetro x espessura | Fonte |
|---|---|---|
| joelho | 123 x 50 | artigo, robô de pesquisa de 850 mm |
| quadril e tornozelo | 104 x 50 e 104 x 55 | o mesmo artigo |
| tornozelo de lado | 54,6 x 53 | o mesmo artigo |
| quadril e joelho | 120 x 56 | secundária, linha comercial |
| tornozelo | 88 x 49 | secundária |
| ombro e cotovelo | 78,5 x 45,5 | secundária |
| punho | 57 x 51 e 46 x 44 | secundária |

## Andar

| Medida | Valor | Fonte |
|---|---|---|
| ciclo de marcha | 0,8 s, com apoio em 55% e pé a 80 mm | código público de treino de caminhada |
| em pé | joelho 17 graus, quadril -6, tornozelo -11 | o mesmo código |
| ciclo em robô real | 0,8 s a 0,75 m/s; de 0,78 a 0,82 s a 0,625 m/s | dois artigos |
| velocidade publicada | de 1,1 m/s, no robô 8, a 3,3 m/s, em recorde do robô 6 | do fabricante |

O joelho dobrado mantém a altura do corpo e evita a perna esticada, difícil de controlar. Um estudo de 2025 também fez o robô 1 andar com a perna de apoio esticada.

Nenhuma fonte trouxe a folga entre carcaças, a altura da cintura nem a largura entre os eixos dos ombros.
