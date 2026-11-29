# Tabela completa de volume das booleanas (2026-11-29)

Gerada pelos comandos do README desta pasta. Cada linha é um passo de booleana: o volume entregue pelo núcleo, o da Manifold direta, a diferença e a situação (`final-parcial` é o modo `--final` quando faces do passo já não existem no estado final).

## Acervo e casos (modo por prefixo, sem duas peças)

| Peça | Passo | Op | Entregue | Esperado | Dif. absoluta | Dif. relativa | Situação |
| --- | --- | --- | --- | --- | --- | --- | --- |
| abajur-de-mesa | 32 | unir | 0.000006367149 | 0.000006367121 | 2.84e-11 | 4.46e-6 | divergente |
| alternador | 4 | unir | 0.0001967493 | 0.0001967489 | 3.83e-10 | 1.95e-6 | divergente |
| alternador | 17 | unir | 0.0002222529 | 0.0002222537 | 8.18e-10 | 3.68e-6 | divergente |
| alternador | 32 | unir | 0.0001103303 | 0.0001103302 | 8.45e-11 | 7.66e-7 | ok |
| alternador | 39 | unir | 0.00009427682 | 0.00009427684 | 1.52e-11 | 1.61e-7 | ok |
| alternador | 46 | unir | 0.000003860688 | 0.000003860700 | 1.17e-11 | 3.02e-6 | divergente |
| alternador | 50 | unir | 0.000003860688 | 0.000003860700 | 1.17e-11 | 3.02e-6 | divergente |
| alternador | 54 | unir | 0.000003860688 | 0.000003860700 | 1.17e-11 | 3.02e-6 | divergente |
| alternador | 58 | unir | 0.000003860688 | 0.000003860700 | 1.17e-11 | 3.02e-6 | divergente |
| ambulancia | 32 | intersectar | 1.532009 | 1.532013 | 3.96e-6 | 2.59e-6 | divergente |
| ambulancia | 37 | intersectar | 0.01337923 | 0.01338004 | 8.13e-7 | 6.07e-5 | divergente |
| ambulancia | 42 | intersectar | 0.006721068 | 0.006721016 | 5.18e-8 | 7.71e-6 | divergente |
| ambulancia | 47 | intersectar | 0.006721068 | 0.006721016 | 5.18e-8 | 7.71e-6 | divergente |
| ambulancia | 52 | intersectar | 5.374237 | 5.374238 | 1.38e-6 | 2.57e-7 | ok |
| ambulancia | 57 | intersectar | 1.491296 | 1.491298 | 1.60e-6 | 1.07e-6 | divergente |
| ambulancia | 62 | intersectar | 2.899743 | 2.899744 | 1.35e-6 | 4.67e-7 | ok |
| ambulancia | 67 | intersectar | 7.332207 | 7.332189 | 1.85e-5 | 2.52e-6 | divergente |
| amortecedor-dianteiro | 5 | unir | 0.00008031305 | 0.00008031257 | 4.78e-10 | 5.95e-6 | divergente |
| amortecedor-dianteiro | 7 | subtrair | 0.00007939994 | 0.00007939946 | 4.75e-10 | 5.98e-6 | divergente |
| amortecedor-dianteiro | 10 | subtrair | 0.00007848682 | 0.00007848635 | 4.73e-10 | 6.03e-6 | divergente |
| amortecedor-dianteiro | 28 | unir | 0.00005059591 | 0.00005059583 | 8.27e-11 | 1.63e-6 | divergente |
| aviao/asas | 17 | subtrair | 0.8307741 | 0.8307925 | 1.84e-5 | 2.22e-5 | divergente |
| aviao/asas | 18 | subtrair | 0.05034709 | 0.05034722 | 1.27e-7 | 2.53e-6 | divergente |
| aviao/empenagem-horizontal | 5 | subtrair | 0.09312887 | 0.09312961 | 7.43e-7 | 7.98e-6 | divergente |
| aviao/empenagem-horizontal | 12 | subtrair | 0.02695530 | 0.02695711 | 1.81e-6 | 6.73e-5 | divergente |
| aviao/empenagem-vertical | 7 | subtrair | 0.2501251 | 0.2501241 | 1.04e-6 | 4.14e-6 | divergente |
| aviao/empenagem-vertical | 8 | subtrair | 0.1949686 | 0.1949666 | 1.98e-6 | 1.02e-5 | divergente |
| aviao/fuselagem | 4 | subtrair | 0.2880093 | 0.2880045 | 4.77e-6 | 1.65e-5 | divergente |
| aviao/fuselagem | 28 | subtrair | 11.06758 | 11.06757 | 1.82e-5 | 1.64e-6 | divergente |
| aviao/fuselagem | 36 | subtrair | 0.2817621 | 0.2817593 | 2.83e-6 | 1.00e-5 | divergente |
| aviao/fuselagem | 39 | intersectar | 0.01959092 | 0.01959019 | 7.37e-7 | 3.76e-5 | divergente |
| aviao/fuselagem | 52 | intersectar | 0.004670978 | 0.004670679 | 3.00e-7 | 6.42e-5 | divergente |
| aviao/fuselagem | 60 | intersectar | 0.004670978 | 0.004670671 | 3.07e-7 | 6.57e-5 | divergente |
| aviao/fuselagem | 68 | intersectar | 0.001487748 | 0.001487452 | 2.97e-7 | 1.99e-4 | divergente |
| aviao/fuselagem | 76 | intersectar | 0.001487748 | 0.001487452 | 2.97e-7 | 1.99e-4 | divergente |
| aviao/fuselagem | 84 | intersectar | 0.001675886 | 0.001675526 | 3.60e-7 | 2.15e-4 | divergente |
| aviao/fuselagem | 92 | intersectar | 0.001675985 | 0.001675529 | 4.56e-7 | 2.72e-4 | divergente |
| aviao/fuselagem | 101 | intersectar | 0.002314251 | 0.002314217 | 3.32e-8 | 1.43e-5 | divergente |
| aviao/fuselagem | 110 | intersectar | 0.002314329 | 0.002314217 | 1.12e-7 | 4.83e-5 | divergente |
| aviao/fuselagem | 119 | intersectar | 0.02397706 | 0.02399461 | 1.76e-5 | 7.31e-4 | divergente |
| aviao/fuselagem | 123 | subtrair | 0.02191700 | 0.02187697 | 4.00e-5 | 1.83e-3 | divergente |
| aviao/motor | 3 | subtrair | 1.574851 | 1.574852 | 4.36e-7 | 2.77e-7 | ok |
| aviao/motor | 9 | subtrair | 0.001201919 | 0.001201923 | 3.75e-9 | 3.12e-6 | divergente |
| aviao/motor | 15 | subtrair | 0.01784856 | 0.01784857 | 4.15e-9 | 2.32e-7 | ok |
| aviao/motor | 21 | subtrair | 0.01784856 | 0.01784857 | 4.15e-9 | 2.32e-7 | ok |
| aviao/trem-do-nariz | 3 | subtrair | 0.0001105515 | 0.0001105518 | 2.51e-10 | 2.27e-6 | divergente |
| aviao/trem-do-nariz | 20 | subtrair | 0.05536023 | 0.05535997 | 2.57e-7 | 4.65e-6 | divergente |
| aviao/trens-principais | 3 | subtrair | 0.0005153370 | 0.0005153364 | 6.09e-10 | 1.18e-6 | divergente |
| bicicleta-urbana | 31 | unir | 0.00003939836 | 0.00003939837 | 1.35e-11 | 3.44e-7 | ok |
| bicicleta-urbana | 35 | subtrair | 0.00001025324 | 0.00001025321 | 2.46e-11 | 2.40e-6 | divergente |
| bicicleta-urbana | 39 | subtrair | 3.745501e-8 | 3.745508e-8 | 7.11e-14 | 1.90e-6 | divergente |
| bicicleta-urbana | 42 | subtrair | 3.745501e-8 | 3.745508e-8 | 7.11e-14 | 1.90e-6 | divergente |
| bicicleta-urbana | 45 | subtrair | 3.745501e-8 | 3.745508e-8 | 7.11e-14 | 1.90e-6 | divergente |
| bicicleta-urbana | 48 | subtrair | 3.745501e-8 | 3.745508e-8 | 7.11e-14 | 1.90e-6 | divergente |
| bicicleta-urbana | 168 | subtrair | 0.0001437212 | 0.0001437212 | 4.88e-12 | 3.39e-8 | ok |
| bicicleta-urbana | 181 | subtrair | 0.000006660876 | 0.000006660843 | 3.24e-11 | 4.86e-6 | divergente |
| bicicleta-urbana | 185 | subtrair | 0.000006660874 | 0.000006660845 | 2.89e-11 | 4.33e-6 | divergente |
| bicicleta-urbana | 241 | subtrair | 0.0001437212 | 0.0001437212 | 3.18e-12 | 2.21e-8 | ok |
| bicicleta-urbana | 254 | subtrair | 0.000006660874 | 0.000006660845 | 2.89e-11 | 4.33e-6 | divergente |
| bicicleta-urbana | 258 | subtrair | 0.000006660876 | 0.000006660843 | 3.24e-11 | 4.86e-6 | divergente |
| bicicleta-urbana | 299 | unir | 0.002505793 | 0.002505792 | 3.59e-10 | 1.43e-7 | ok |
| bicicleta-urbana | 301 | unir | 0.002512783 | 0.002512782 | 9.31e-10 | 3.70e-7 | ok |
| bicicleta-urbana | 303 | unir | 0.0004922466 | 0.0004922465 | 7.37e-11 | 1.50e-7 | ok |
| bicicleta-urbana | 305 | unir | 0.0004932491 | 0.0004932518 | 2.62e-9 | 5.31e-6 | divergente |
| biela-de-motor | 5 | subtrair | 0.00009777052 | 0.00009777040 | 1.15e-10 | 1.18e-6 | divergente |
| biela-de-motor | 10 | subtrair | 0.00004220507 | 0.00004220512 | 5.57e-11 | 1.32e-6 | divergente |
| biela-de-motor | 14 | unir | 0.000002701506 | 0.000002701508 | 1.95e-12 | 7.22e-7 | ok |
| biela-de-motor | 17 | unir | 0.000002701506 | 0.000002701508 | 1.95e-12 | 7.22e-7 | ok |
| braco-de-prova/base | 10 | subtrair | 0.00007554879 | 0.00007554932 | 5.23e-10 | 6.92e-6 | divergente |
| braco-de-prova/elo1 | 5 | subtrair | 0.00008048494 | 0.00008048557 | 6.27e-10 | 7.79e-6 | divergente |
| braco-de-prova/elo1 | 15 | subtrair | 0.00007779664 | 0.00007779725 | 6.10e-10 | 7.85e-6 | divergente |
| braco-de-prova/elo1 | 27 | subtrair | 0.000002655711 | 0.000002655712 | 1.50e-13 | 5.66e-8 | ok |
| braco-de-prova/elo2 | 2 | subtrair | 0.00004291641 | 0.00004291735 | 9.36e-10 | 2.18e-5 | divergente |
| braco-de-prova/elo2 | 7 | subtrair | 0.00004291641 | 0.00004291735 | 9.36e-10 | 2.18e-5 | divergente |
| braco-de-prova/elo2 | 18 | subtrair | 0.00001491727 | 0.00001491725 | 1.93e-11 | 1.29e-6 | divergente |
| braco-de-prova/garfo | 8 | subtrair | 0.00008744337 | 0.00008744322 | 1.45e-10 | 1.66e-6 | divergente |
| braco-de-prova/garfo | 15 | subtrair | 0.00009780622 | 0.00009780605 | 1.75e-10 | 1.79e-6 | divergente |
| braco-de-prova/garra | 5 | subtrair | 0.00006810613 | 0.00006810618 | 4.58e-11 | 6.73e-7 | ok |
| braco-de-prova/motor-cotovelo | 5 | subtrair | 0.00007049597 | 0.00007049591 | 6.16e-11 | 8.74e-7 | ok |
| braco-de-prova/motor-ombro | 7 | subtrair | 0.0001737078 | 0.0001737077 | 9.32e-11 | 5.36e-7 | ok |
| braco-de-prova/motor-ombro | 15 | subtrair | 0.0002395164 | 0.0002395167 | 2.73e-10 | 1.14e-6 | divergente |
| braco-de-prova/motor-ombro | 23 | subtrair | 0.000001298680 | 0.000001298664 | 1.60e-11 | 1.23e-5 | divergente |
| braco-de-prova/rolamento | 2 | subtrair | 0.000003934986 | 0.000003934986 | 2.27e-13 | 5.78e-8 | ok |
| braco-de-prova/transmissao | 3 | subtrair | 0.000002180945 | 0.000002180945 | 1.19e-13 | 5.45e-8 | ok |
| braco-de-prova/transmissao | 7 | subtrair | 0.000002174626 | 0.000002174625 | 6.20e-13 | 2.85e-7 | ok |
| braco-de-prova/transmissao | 13 | subtrair | 0.00001580715 | 0.00001580714 | 3.83e-12 | 2.42e-7 | ok |
| braco-de-prova/transmissao | 17 | subtrair | 0.00001580221 | 0.00001580220 | 4.27e-12 | 2.70e-7 | ok |
| braco-de-prova/transmissao | 22 | subtrair | 3.902077e-7 | 3.902073e-7 | 4.46e-13 | 1.14e-6 | divergente |
| braco-de-prova/transmissao | 25 | subtrair | 0.000001468837 | 0.000001468839 | 2.01e-12 | 1.37e-6 | divergente |
| braco-de-prova/transmissao | 32 | unir | 0.000002901447 | 0.000002901471 | 2.34e-11 | 8.07e-6 | divergente |
| braco-robotico/antebraco | 3 | unir | 0.01875336 | 0.01875335 | 5.25e-9 | 2.80e-7 | ok |
| braco-robotico/base | 9 | subtrair | 0.0002099915 | 0.0002099895 | 1.99e-9 | 9.45e-6 | divergente |
| braco-robotico/base | 1549 | subtrair | 3.227888e-9 | 3.227888e-9 | 3.85e-16 | 1.19e-7 | ok |
| braco-robotico/base | 1619 | subtrair | 3.227888e-9 | 3.227888e-9 | 3.85e-16 | 1.19e-7 | ok |
| braco-robotico/base | 1689 | subtrair | 3.227888e-9 | 3.227888e-9 | 3.85e-16 | 1.19e-7 | ok |
| braco-robotico/base | 1759 | subtrair | 3.227888e-9 | 3.227888e-9 | 3.85e-16 | 1.19e-7 | ok |
| braco-robotico/base | 1829 | subtrair | 3.227888e-9 | 3.227888e-9 | 3.85e-16 | 1.19e-7 | ok |
| braco-robotico/base | 1899 | subtrair | 3.227888e-9 | 3.227888e-9 | 3.85e-16 | 1.19e-7 | ok |
| braco-robotico/base | 1970 | subtrair | 0.000001170619 | 0.000001170619 | 4.57e-13 | 3.90e-7 | ok |
| braco-robotico/base | 1973 | subtrair | 2.146969e-8 | 2.146968e-8 | 3.10e-15 | 1.44e-7 | ok |
| braco-robotico/base | 1976 | subtrair | 2.146969e-8 | 2.146968e-8 | 3.10e-15 | 1.44e-7 | ok |
| braco-robotico/base | 2000 | subtrair | 1.058836e-8 | 1.058812e-8 | 2.48e-13 | 2.34e-5 | divergente |
| braco-robotico/base | 2024 | unir | 4.117000e-9 | 4.116954e-9 | 4.64e-14 | 1.13e-5 | divergente |
| braco-robotico/base | 2075 | subtrair | 3.335399e-8 | 3.335399e-8 | 2.47e-16 | 7.39e-9 | ok |
| braco-robotico/braco | 3 | unir | 0.02161605 | 0.02161603 | 2.13e-8 | 9.86e-7 | ok |
| braco-robotico/elo-punho-4 | 2 | unir | 0.003971445 | 0.003971449 | 4.24e-9 | 1.07e-6 | divergente |
| braco-robotico/elo-punho-5 | 2 | unir | 0.002222263 | 0.002222261 | 2.16e-9 | 9.73e-7 | ok |
| caminhao-bombeiro | 5 | intersectar | 0.4912343 | 0.4912325 | 1.80e-6 | 3.66e-6 | divergente |
| caminhao-bombeiro | 61 | intersectar | 0.01676888 | 0.01676826 | 6.17e-7 | 3.68e-5 | divergente |
| caminhao-bombeiro | 66 | intersectar | 0.0008148271 | 0.0008148039 | 2.32e-8 | 2.85e-5 | divergente |
| caminhao-bombeiro | 71 | intersectar | 0.0008148271 | 0.0008148039 | 2.32e-8 | 2.85e-5 | divergente |
| caminhao-bombeiro | 103 | intersectar | 6.621218 | 6.621222 | 3.79e-6 | 5.72e-7 | ok |
| caminhao-bombeiro | 106 | subtrair | 6.055036 | 6.055031 | 5.48e-6 | 9.05e-7 | ok |
| caminhao-bombeiro | 111 | intersectar | 4.404524 | 4.404533 | 8.59e-6 | 1.95e-6 | divergente |
| caminhao-bombeiro | 114 | subtrair | 4.036987 | 4.036985 | 1.99e-6 | 4.93e-7 | ok |
| caminhao-bombeiro | 119 | intersectar | 7.890843 | 7.890866 | 2.29e-5 | 2.91e-6 | divergente |
| caminhao-bombeiro | 122 | subtrair | 7.523306 | 7.523297 | 9.04e-6 | 1.20e-6 | divergente |
| caminhao-entrega-aberto | 2 | intersectar | 1.610375 | 1.610373 | 1.78e-6 | 1.10e-6 | divergente |
| caminhao-entrega-aberto | 7 | intersectar | 1.781989 | 1.781996 | 6.55e-6 | 3.68e-6 | divergente |
| caminhao-entrega-aberto | 12 | intersectar | 0.01710644 | 0.01710792 | 1.48e-6 | 8.67e-5 | divergente |
| caminhao-entrega-aberto | 17 | intersectar | 0.01878419 | 0.01878374 | 4.46e-7 | 2.38e-5 | divergente |
| caminhao-entrega-aberto | 22 | intersectar | 0.01336283 | 0.01336268 | 1.51e-7 | 1.13e-5 | divergente |
| caminhao-entrega-aberto | 27 | intersectar | 0.007142759 | 0.007143137 | 3.78e-7 | 5.29e-5 | divergente |
| caminhao-entrega-aberto | 32 | intersectar | 0.007142759 | 0.007143137 | 3.78e-7 | 5.29e-5 | divergente |
| caminhao-entrega-aberto | 109 | intersectar | 0.08924878 | 0.08924885 | 7.69e-8 | 8.62e-7 | ok |
| caminhao-entrega-aberto | 114 | intersectar | 0.08924878 | 0.08924885 | 7.69e-8 | 8.62e-7 | ok |
| caminhao-entrega | 20 | intersectar | 0.09637613 | 0.09637706 | 9.28e-7 | 9.62e-6 | divergente |
| caminhao-entrega | 34 | intersectar | 1.530836 | 1.530841 | 4.54e-6 | 2.96e-6 | divergente |
| caminhao-entrega | 42 | intersectar | 0.01334414 | 0.01334259 | 1.55e-6 | 1.16e-4 | divergente |
| caminhao-entrega | 47 | intersectar | 0.006743058 | 0.006743721 | 6.63e-7 | 9.83e-5 | divergente |
| caminhao-entrega | 52 | intersectar | 0.006743058 | 0.006743721 | 6.63e-7 | 9.83e-5 | divergente |
| caminhao-entrega | 63 | intersectar | 16.00337 | 16.00336 | 1.32e-5 | 8.25e-7 | ok |
| caminhao-entrega | 68 | intersectar | 0.03962813 | 0.03962694 | 1.19e-6 | 3.01e-5 | divergente |
| caminhao-lixo | 23 | intersectar | 1.092591 | 1.092580 | 1.05e-5 | 9.59e-6 | divergente |
| caminhao-lixo | 28 | intersectar | 1.559236 | 1.559243 | 7.05e-6 | 4.52e-6 | divergente |
| caminhao-lixo | 33 | intersectar | 0.1677360 | 0.1677390 | 3.04e-6 | 1.81e-5 | divergente |
| caminhao-lixo | 38 | intersectar | 0.02206106 | 0.02205907 | 1.99e-6 | 9.02e-5 | divergente |
| caminhao-lixo | 43 | intersectar | 0.006710618 | 0.006711155 | 5.37e-7 | 8.00e-5 | divergente |
| caminhao-lixo | 48 | intersectar | 0.006710618 | 0.006711155 | 5.37e-7 | 8.00e-5 | divergente |
| carrinho-de-mao/cacamba | 12 | unir | 0.00003932003 | 0.00003931986 | 1.71e-10 | 4.34e-6 | divergente |
| carrinho-de-mao/cacamba | 13 | subtrair | 0.00003537821 | 0.00003537853 | 3.20e-10 | 9.04e-6 | divergente |
| carrinho-de-mao/roda | 3 | subtrair | 0.0001621139 | 0.0001621139 | 6.94e-11 | 4.28e-7 | ok |
| carro-corrida-futurista | 2 | intersectar | 2.279680 | 2.279686 | 6.41e-6 | 2.81e-6 | divergente |
| carro-corrida-futurista | 7 | intersectar | 0.04649198 | 0.04649156 | 4.24e-7 | 9.12e-6 | divergente |
| carro-corrida-futurista | 45 | intersectar | 0.2229970 | 0.2229970 | 5.01e-8 | 2.25e-7 | ok |
| carro-corrida-futurista | 50 | intersectar | 0.04071461 | 0.04071482 | 2.09e-7 | 5.14e-6 | divergente |
| carro-corrida | 22 | intersectar | 1.768693 | 1.768691 | 2.35e-6 | 1.33e-6 | divergente |
| carro-corrida | 42 | intersectar | 0.2225746 | 0.2225749 | 2.82e-7 | 1.27e-6 | divergente |
| carro-corrida | 47 | intersectar | 0.02620042 | 0.02620047 | 4.81e-8 | 1.83e-6 | divergente |
| carro-esportivo-hatch | 5 | intersectar | 2.319945 | 2.319939 | 5.89e-6 | 2.54e-6 | divergente |
| carro-esportivo-hatch | 10 | intersectar | 0.05375830 | 0.05375774 | 5.61e-7 | 1.04e-5 | divergente |
| carro-esportivo-hatch | 15 | intersectar | 0.004600554 | 0.004602038 | 1.48e-6 | 3.22e-4 | divergente |
| carro-esportivo-hatch | 20 | intersectar | 0.001706846 | 0.001706740 | 1.06e-7 | 6.22e-5 | divergente |
| carro-esportivo-hatch | 25 | intersectar | 0.005019492 | 0.005019913 | 4.21e-7 | 8.38e-5 | divergente |
| carro-esportivo-hatch | 30 | intersectar | 0.005019492 | 0.005019913 | 4.21e-7 | 8.38e-5 | divergente |
| carro-esportivo-hatch | 35 | intersectar | 0.0003283747 | 0.0003284056 | 3.09e-8 | 9.42e-5 | divergente |
| carro-esportivo-hatch | 40 | intersectar | 0.0003283747 | 0.0003284056 | 3.09e-8 | 9.42e-5 | divergente |
| carro-esportivo-hatch | 69 | intersectar | 0.2655471 | 0.2655474 | 3.36e-7 | 1.27e-6 | divergente |
| carro-esportivo-hatch | 74 | intersectar | 0.2016248 | 0.2016235 | 1.29e-6 | 6.40e-6 | divergente |
| carro-esportivo-sedan | 5 | intersectar | 0.2368340 | 0.2368364 | 2.43e-6 | 1.03e-5 | divergente |
| carro-esportivo-sedan | 10 | intersectar | 1.367289 | 1.367296 | 6.44e-6 | 4.71e-6 | divergente |
| carro-esportivo-sedan | 15 | intersectar | 0.3381725 | 0.3381754 | 2.86e-6 | 8.46e-6 | divergente |
| carro-esportivo-sedan | 26 | intersectar | 1.749973 | 1.749967 | 6.38e-6 | 3.64e-6 | divergente |
| carro-esportivo-sedan | 31 | intersectar | 0.01017041 | 0.01016954 | 8.69e-7 | 8.55e-5 | divergente |
| carro-esportivo-sedan | 36 | intersectar | 0.005546296 | 0.005545864 | 4.32e-7 | 7.79e-5 | divergente |
| carro-esportivo-sedan | 41 | intersectar | 0.002861610 | 0.002861615 | 5.66e-9 | 1.98e-6 | divergente |
| carro-esportivo-sedan | 46 | intersectar | 0.002861610 | 0.002861615 | 5.66e-9 | 1.98e-6 | divergente |
| carro-esportivo-sedan | 63 | intersectar | 0.001503672 | 0.001503875 | 2.03e-7 | 1.35e-4 | divergente |
| carro-esportivo-sedan | 68 | intersectar | 0.0003395962 | 0.0003395966 | 4.17e-10 | 1.23e-6 | divergente |
| carro-esportivo-sedan | 76 | intersectar | 0.001503672 | 0.001503875 | 2.03e-7 | 1.35e-4 | divergente |
| carro-esportivo-sedan | 81 | intersectar | 0.0003395962 | 0.0003395966 | 4.17e-10 | 1.23e-6 | divergente |
| carro-fastback/lataria | 2 | subtrair | 0.01622083 | 0.01622080 | 3.05e-8 | 1.88e-6 | divergente |
| carro-perua | 3 | intersectar | 6.600790 | 6.600805 | 1.45e-5 | 2.20e-6 | divergente |
| carro-perua | 9 | intersectar | 0.8177271 | 0.8177240 | 3.05e-6 | 3.73e-6 | divergente |
| carro-perua | 15 | intersectar | 0.05804314 | 0.05804414 | 1.00e-6 | 1.73e-5 | divergente |
| carro-perua | 21 | intersectar | 0.6326702 | 0.6326651 | 5.13e-6 | 8.11e-6 | divergente |
| carro-perua | 27 | intersectar | 0.05804314 | 0.05804414 | 1.00e-6 | 1.73e-5 | divergente |
| carro-perua | 33 | intersectar | 0.6694907 | 0.6694869 | 3.73e-6 | 5.57e-6 | divergente |
| carro-perua | 39 | intersectar | 0.2974150 | 0.2974136 | 1.39e-6 | 4.66e-6 | divergente |
| carro-policia | 2 | intersectar | 1.061286 | 1.061286 | 3.13e-7 | 2.95e-7 | ok |
| carro-policia | 7 | intersectar | 3.237962 | 3.237966 | 4.20e-6 | 1.30e-6 | divergente |
| carro-policia | 12 | intersectar | 1.770286 | 1.770286 | 1.04e-7 | 5.88e-8 | ok |
| carro-policia | 17 | intersectar | 2.874906 | 2.874909 | 3.32e-6 | 1.15e-6 | divergente |
| carro-policia | 25 | intersectar | 0.02325819 | 0.02325647 | 1.72e-6 | 7.40e-5 | divergente |
| carro-policia | 30 | intersectar | 0.01231308 | 0.01231268 | 3.99e-7 | 3.24e-5 | divergente |
| carro-policia | 35 | intersectar | 0.006946656 | 0.006946272 | 3.84e-7 | 5.53e-5 | divergente |
| carro-policia | 40 | intersectar | 0.006946656 | 0.006946272 | 3.84e-7 | 5.53e-5 | divergente |
| carro-policia | 64 | intersectar | 0.3331259 | 0.3331258 | 1.44e-7 | 4.33e-7 | ok |
| carro-policia | 70 | intersectar | 0.2756421 | 0.2756456 | 3.50e-6 | 1.27e-5 | divergente |
| carro-quadrado/lataria | 2 | subtrair | 0.1139198 | 0.1139210 | 1.13e-6 | 9.90e-6 | divergente |
| carro-quadrado/lataria | 5 | subtrair | 0.1104535 | 0.1104546 | 1.16e-6 | 1.05e-5 | divergente |
| carro-quadrado/lataria | 15 | subtrair | 0.04120549 | 0.04120575 | 2.62e-7 | 6.36e-6 | divergente |
| carro-quadrado/lataria | 16 | subtrair | 0.08474612 | 0.08474686 | 7.44e-7 | 8.77e-6 | divergente |
| carro-sedan-angular | 2 | intersectar | 6.028784 | 6.028802 | 1.88e-5 | 3.12e-6 | divergente |
| carro-sedan-angular | 7 | intersectar | 0.09485279 | 0.09485524 | 2.45e-6 | 2.58e-5 | divergente |
| carro-sedan-angular | 12 | intersectar | 0.7097195 | 0.7097138 | 5.69e-6 | 8.01e-6 | divergente |
| carro-sedan-angular | 17 | intersectar | 0.04606733 | 0.04606878 | 1.46e-6 | 3.16e-5 | divergente |
| carro-sedan-angular | 22 | intersectar | 0.6366838 | 0.6366794 | 4.36e-6 | 6.85e-6 | divergente |
| carro-sedan-classico | 3 | intersectar | 3.440628 | 3.440641 | 1.26e-5 | 3.67e-6 | divergente |
| carro-sedan-classico | 10 | intersectar | 0.02053396 | 0.02053376 | 1.98e-7 | 9.63e-6 | divergente |
| carro-sedan-classico | 17 | intersectar | 0.02053396 | 0.02053376 | 1.98e-7 | 9.63e-6 | divergente |
| carro-sedan-classico | 24 | intersectar | 0.01868727 | 0.01868718 | 9.60e-8 | 5.14e-6 | divergente |
| carro-sedan-classico | 31 | intersectar | 0.01868727 | 0.01868718 | 9.60e-8 | 5.14e-6 | divergente |
| carro-sedan-classico | 37 | intersectar | 0.06309120 | 0.06309093 | 2.65e-7 | 4.20e-6 | divergente |
| carro-sedan-classico | 43 | intersectar | 1.390215 | 1.390208 | 6.60e-6 | 4.74e-6 | divergente |
| carro-sedan-classico | 48 | intersectar | 0.007680579 | 0.007679775 | 8.04e-7 | 1.05e-4 | divergente |
| carro-sedan-classico | 53 | intersectar | 0.005887157 | 0.005887639 | 4.82e-7 | 8.19e-5 | divergente |
| carro-sedan-classico | 58 | intersectar | 0.004702500 | 0.004702898 | 3.98e-7 | 8.47e-5 | divergente |
| carro-sedan-classico | 63 | intersectar | 0.001161000 | 0.001161089 | 8.92e-8 | 7.68e-5 | divergente |
| carro-sedan-classico | 68 | intersectar | 0.004702500 | 0.004702898 | 3.98e-7 | 8.47e-5 | divergente |
| carro-sedan-classico | 73 | intersectar | 0.001161000 | 0.001161089 | 8.92e-8 | 7.68e-5 | divergente |
| carro-sedan-compacto | 5 | subtrair | 3.736880 | 3.736900 | 2.01e-5 | 5.37e-6 | divergente |
| carro-sedan-compacto | 13 | subtrair | 4.555946 | 4.555941 | 4.76e-6 | 1.04e-6 | divergente |
| carro-sedan-compacto | 39 | subtrair | 0.01647695 | 0.01647699 | 3.79e-8 | 2.30e-6 | divergente |
| carro-sedan-compacto | 44 | subtrair | 0.01647695 | 0.01647699 | 3.78e-8 | 2.29e-6 | divergente |
| carro-sedan-compacto | 49 | subtrair | 0.01647695 | 0.01647699 | 3.79e-8 | 2.30e-6 | divergente |
| carro-sedan-compacto | 54 | subtrair | 0.01647695 | 0.01647699 | 3.78e-8 | 2.29e-6 | divergente |
| carro-suv-luxo | 3 | intersectar | 3.771261 | 3.771274 | 1.28e-5 | 3.39e-6 | divergente |
| carro-suv-luxo | 9 | intersectar | 4.390076 | 4.390063 | 1.36e-5 | 3.09e-6 | divergente |
| carro-suv-luxo | 15 | intersectar | 0.6401698 | 0.6401703 | 5.75e-7 | 8.98e-7 | ok |
| carro-suv-luxo | 20 | intersectar | 0.009886639 | 0.009885893 | 7.45e-7 | 7.54e-5 | divergente |
| carro-suv-luxo | 25 | intersectar | 0.002788781 | 0.002788247 | 5.35e-7 | 1.92e-4 | divergente |
| carro-suv-luxo | 30 | intersectar | 0.007762079 | 0.007762774 | 6.95e-7 | 8.95e-5 | divergente |
| carro-suv-luxo | 35 | intersectar | 0.007762079 | 0.007762774 | 6.95e-7 | 8.95e-5 | divergente |
| carro-suv-luxo | 40 | intersectar | 0.004517848 | 0.004518236 | 3.89e-7 | 8.60e-5 | divergente |
| carro-suv | 2 | intersectar | 3.746894 | 3.746894 | 3.72e-8 | 9.92e-9 | ok |
| carro-suv | 10 | intersectar | 1.449955 | 1.449954 | 3.86e-7 | 2.66e-7 | ok |
| carro-suv | 15 | intersectar | 2.729019 | 2.729025 | 6.43e-6 | 2.36e-6 | divergente |
| carro-suv | 20 | intersectar | 0.01681680 | 0.01681716 | 3.58e-7 | 2.13e-5 | divergente |
| carro-suv | 25 | intersectar | 0.003872438 | 0.003871770 | 6.68e-7 | 1.73e-4 | divergente |
| carro-suv | 30 | intersectar | 0.003872438 | 0.003871770 | 6.68e-7 | 1.73e-4 | divergente |
| carro-suv | 35 | intersectar | 0.003908678 | 0.003909508 | 8.30e-7 | 2.12e-4 | divergente |
| carro-suv | 133 | intersectar | 0.2981426 | 0.2981427 | 1.31e-7 | 4.39e-7 | ok |
| carro-taxi | 6 | intersectar | 0.3424202 | 0.3424203 | 1.23e-7 | 3.60e-7 | ok |
| carro-taxi | 12 | intersectar | 1.706489 | 1.706497 | 8.33e-6 | 4.88e-6 | divergente |
| carro-taxi | 18 | intersectar | 0.5243639 | 0.5243653 | 1.44e-6 | 2.74e-6 | divergente |
| carro-taxi | 23 | intersectar | 3.400449 | 3.400449 | 4.95e-8 | 1.45e-8 | ok |
| carro-taxi | 28 | intersectar | 0.09155055 | 0.09155050 | 5.16e-8 | 5.63e-7 | ok |
| carro-taxi | 33 | intersectar | 0.01156409 | 0.01156655 | 2.46e-6 | 2.13e-4 | divergente |
| carro-taxi | 38 | intersectar | 0.009944949 | 0.009943875 | 1.07e-6 | 1.08e-4 | divergente |
| carro-taxi | 43 | intersectar | 0.005957096 | 0.005956850 | 2.46e-7 | 4.13e-5 | divergente |
| carro-taxi | 48 | intersectar | 0.005957096 | 0.005956850 | 2.46e-7 | 4.13e-5 | divergente |
| disco-de-embreagem | 11 | unir | 0.00001117706 | 0.00001117739 | 3.38e-10 | 3.03e-5 | divergente |
| disco-de-embreagem | 12 | subtrair | 0.00006361255 | 0.00006361299 | 4.43e-10 | 6.96e-6 | divergente |
| disco-de-embreagem | 13 | unir | 0.00006624675 | 0.00006624716 | 4.15e-10 | 6.27e-6 | divergente |
| disco-de-embreagem | 25 | unir | 0.00001117706 | 0.00001117739 | 3.38e-10 | 3.03e-5 | divergente |
| disco-de-embreagem | 26 | subtrair | 0.00006361255 | 0.00006361299 | 4.43e-10 | 6.96e-6 | divergente |
| disco-de-embreagem | 27 | unir | 0.00006624675 | 0.00006624716 | 4.15e-10 | 6.26e-6 | divergente |
| disco-de-embreagem | 28 | unir | 0.0001324935 | 0.0001324943 | 8.30e-10 | 6.26e-6 | divergente |
| disco-de-embreagem | 36 | unir | 0.00008010812 | 0.00008010585 | 2.27e-9 | 2.84e-5 | divergente |
| disco-de-embreagem | 41 | unir | 0.00001059090 | 0.00001059108 | 1.78e-10 | 1.69e-5 | divergente |
| disco-de-embreagem | 42 | subtrair | 0.00007714350 | 0.00007714144 | 2.05e-9 | 2.66e-5 | divergente |
| disco-de-embreagem | 48 | unir | 0.00003140141 | 0.00003140145 | 3.36e-11 | 1.07e-6 | divergente |
| disco-de-embreagem | 53 | unir | 0.000003967358 | 0.000003967357 | 1.60e-12 | 4.04e-7 | ok |
| disco-de-embreagem | 61 | unir | 0.00001377182 | 0.00001377173 | 9.19e-11 | 6.67e-6 | divergente |
| disco-de-embreagem | 62 | subtrair | 0.00002396717 | 0.00002396828 | 1.11e-9 | 4.63e-5 | divergente |
| disco-de-embreagem | 68 | unir | 0.00001377182 | 0.00001377173 | 9.19e-11 | 6.67e-6 | divergente |
| disco-de-embreagem | 69 | subtrair | 0.00002396717 | 0.00002396828 | 1.11e-9 | 4.63e-5 | divergente |
| disco-de-embreagem | 72 | unir | 0.00004892472 | 0.00004892688 | 2.16e-9 | 4.41e-5 | divergente |
| disco-de-freio-ventilado | 3 | unir | 0.001139704 | 0.001139699 | 5.59e-9 | 4.91e-6 | divergente |
| disco-de-freio-ventilado | 5 | subtrair | 0.001138487 | 0.001138494 | 7.24e-9 | 6.36e-6 | divergente |
| disco-de-freio-ventilado | 8 | subtrair | 0.001137269 | 0.001137276 | 7.21e-9 | 6.34e-6 | divergente |
| disco-de-freio-ventilado | 11 | subtrair | 0.001136052 | 0.001136059 | 7.19e-9 | 6.33e-6 | divergente |
| disco-de-freio-ventilado | 14 | subtrair | 0.001134834 | 0.001134841 | 7.17e-9 | 6.32e-6 | divergente |
| disco-de-freio-ventilado | 17 | subtrair | 0.001133617 | 0.001133624 | 7.14e-9 | 6.30e-6 | divergente |
| disco-de-freio-ventilado | 20 | subtrair | 0.001133312 | 0.001133320 | 7.14e-9 | 6.30e-6 | divergente |
| disco-de-freio-ventilado | 23 | subtrair | 0.001133008 | 0.001133015 | 7.13e-9 | 6.30e-6 | divergente |
| empilhadeira/canal-interno | 3 | unir | 0.02679040 | 0.02679104 | 6.39e-7 | 2.39e-5 | divergente |
| empilhadeira/canal-interno | 4 | unir | 0.03488324 | 0.03488351 | 2.72e-7 | 7.80e-6 | divergente |
| empilhadeira/carcaca | 3 | unir | 0.008725973 | 0.008726028 | 5.56e-8 | 6.37e-6 | divergente |
| empilhadeira/carcaca | 4 | intersectar | 0.004504559 | 0.004504446 | 1.13e-7 | 2.52e-5 | divergente |
| empilhadeira/carcaca | 6 | unir | 0.005706113 | 0.005706132 | 1.92e-8 | 3.36e-6 | divergente |
| empilhadeira/carcaca | 13 | intersectar | 0.002633594 | 0.002633588 | 6.60e-9 | 2.50e-6 | divergente |
| empilhadeira/carcaca | 17 | intersectar | 0.002633497 | 0.002633491 | 6.73e-9 | 2.55e-6 | divergente |
| empilhadeira/carcaca | 21 | unir | 0.008162242 | 0.008162168 | 7.32e-8 | 8.96e-6 | divergente |
| empilhadeira/carcaca | 27 | intersectar | 0.03605100 | 0.03605104 | 3.66e-8 | 1.02e-6 | divergente |
| empilhadeira/carcaca | 30 | intersectar | 0.03605100 | 0.03605104 | 3.66e-8 | 1.02e-6 | divergente |
| empilhadeira/carcaca | 34 | intersectar | 0.5693769 | 0.5693771 | 2.26e-7 | 3.97e-7 | ok |
| empilhadeira/carcaca | 42 | unir | 0.6747360 | 0.6747366 | 5.91e-7 | 8.75e-7 | ok |
| empilhadeira/carcaca | 47 | subtrair | 0.5071481 | 0.5071489 | 7.53e-7 | 1.48e-6 | divergente |
| empilhadeira/carcaca | 64 | subtrair | 0.1275229 | 0.1275226 | 3.23e-7 | 2.53e-6 | divergente |
| empilhadeira/carcaca | 74 | intersectar | 0.02166596 | 0.02166595 | 7.87e-9 | 3.63e-7 | ok |
| empilhadeira/carcaca | 77 | intersectar | 0.02166596 | 0.02166595 | 7.87e-9 | 3.63e-7 | ok |
| empilhadeira/carcaca | 80 | unir | 0.06133522 | 0.06133489 | 3.31e-7 | 5.40e-6 | divergente |
| empilhadeira/carcaca | 87 | subtrair | 0.03269545 | 0.03269539 | 5.74e-8 | 1.76e-6 | divergente |
| empilhadeira/carcaca | 101 | subtrair | 0.009661382 | 0.009661357 | 2.56e-8 | 2.65e-6 | divergente |
| empilhadeira/carcaca | 104 | intersectar | 0.001790972 | 0.001790977 | 4.49e-9 | 2.51e-6 | divergente |
| empilhadeira/carcaca | 107 | subtrair | 0.009661382 | 0.009661357 | 2.56e-8 | 2.65e-6 | divergente |
| empilhadeira/carcaca | 110 | intersectar | 0.001790972 | 0.001790977 | 4.49e-9 | 2.51e-6 | divergente |
| empilhadeira/carcaca | 112 | unir | 0.05325286 | 0.05325306 | 1.93e-7 | 3.61e-6 | divergente |
| empilhadeira/carcaca | 120 | subtrair | 0.08199194 | 0.08199185 | 8.65e-8 | 1.06e-6 | divergente |
| empilhadeira/carcaca | 122 | subtrair | 0.2292550 | 0.2292552 | 2.45e-7 | 1.07e-6 | divergente |
| empilhadeira/carcaca | 131 | subtrair | 0.001843019 | 0.001843019 | 2.56e-10 | 1.39e-7 | ok |
| empilhadeira/carcaca | 151 | subtrair | 0.09076764 | 0.09076762 | 2.13e-8 | 2.34e-7 | ok |
| empilhadeira/carro | 5 | unir | 0.005493750 | 0.005493751 | 9.89e-10 | 1.80e-7 | ok |
| empilhadeira/carro | 7 | unir | 0.01098750 | 0.01098740 | 1.05e-7 | 9.51e-6 | divergente |
| empilhadeira/carro | 8 | unir | 0.02039150 | 0.02039138 | 1.20e-7 | 5.87e-6 | divergente |
| empilhadeira/carro | 16 | unir | 0.001239000 | 0.001238984 | 1.61e-8 | 1.30e-5 | divergente |
| empilhadeira/carro | 17 | unir | 0.002884000 | 0.002883984 | 1.61e-8 | 5.57e-6 | divergente |
| empilhadeira/coluna-direcao | 2 | unir | 0.005212334 | 0.005212309 | 2.50e-8 | 4.80e-6 | divergente |
| empilhadeira/coluna-direcao | 5 | subtrair | 0.004771357 | 0.004771351 | 6.52e-9 | 1.37e-6 | divergente |
| empilhadeira/coluna-direcao | 11 | unir | 0.0002497195 | 0.0002497191 | 4.32e-10 | 1.73e-6 | divergente |
| empilhadeira/coluna-direcao | 14 | unir | 0.0002805605 | 0.0002805600 | 4.86e-10 | 1.73e-6 | divergente |
| empilhadeira/coluna-direcao | 17 | unir | 0.0002497195 | 0.0002497191 | 4.32e-10 | 1.73e-6 | divergente |
| empilhadeira/coluna-direcao | 18 | unir | 0.0007799995 | 0.0007799943 | 5.26e-9 | 6.75e-6 | divergente |
| empilhadeira/coluna-direcao | 24 | unir | 0.0001065368 | 0.0001065360 | 7.82e-10 | 7.34e-6 | divergente |
| empilhadeira/coluna-direcao | 27 | unir | 0.0001065368 | 0.0001065360 | 7.82e-10 | 7.34e-6 | divergente |
| empilhadeira/coluna-direcao | 30 | unir | 0.0001065368 | 0.0001065360 | 7.82e-10 | 7.34e-6 | divergente |
| empilhadeira/coluna-direcao | 31 | unir | 0.0003196104 | 0.0003196086 | 1.78e-9 | 5.57e-6 | divergente |
| empilhadeira/correntes | 2 | unir | 0.0005256000 | 0.0005255736 | 2.64e-8 | 5.02e-5 | divergente |
| empilhadeira/correntes | 5 | unir | 0.0002304000 | 0.0002304033 | 3.28e-9 | 1.42e-5 | divergente |
| empilhadeira/correntes | 6 | unir | 0.0007560000 | 0.0007560184 | 1.84e-8 | 2.43e-5 | divergente |
| empilhadeira/eixo-dianteiro | 3 | unir | 0.03043734 | 0.03043732 | 1.97e-8 | 6.48e-7 | ok |
| empilhadeira/eixo-dianteiro | 9 | unir | 0.005314292 | 0.005314277 | 1.51e-8 | 2.85e-6 | divergente |
| empilhadeira/eixo-traseiro | 2 | unir | 0.01050206 | 0.01050209 | 2.40e-8 | 2.28e-6 | divergente |
| empilhadeira/eixo-traseiro | 12 | unir | 0.001183968 | 0.001183967 | 8.04e-10 | 6.79e-7 | ok |
| empilhadeira/eixo-traseiro | 14 | unir | 0.002367936 | 0.002367932 | 4.26e-9 | 1.80e-6 | divergente |
| empilhadeira/eixo-traseiro | 28 | unir | 0.004352709 | 0.004352731 | 2.22e-8 | 5.11e-6 | divergente |
| empilhadeira/escape | 3 | intersectar | 0.0009142035 | 0.0009142036 | 1.19e-10 | 1.30e-7 | ok |
| empilhadeira/escape | 4 | subtrair | 0.005878038 | 0.005878030 | 7.37e-9 | 1.25e-6 | divergente |
| empilhadeira/garfo | 2 | intersectar | 0.006386898 | 0.006386920 | 2.17e-8 | 3.40e-6 | divergente |
| empilhadeira/glp | 2 | unir | 0.05077627 | 0.05077629 | 2.17e-8 | 4.27e-7 | ok |
| empilhadeira/glp | 8 | subtrair | 0.0004545904 | 0.0004545892 | 1.21e-9 | 2.66e-6 | divergente |
| empilhadeira/glp | 10 | intersectar | 0.0003163697 | 0.0003163685 | 1.19e-9 | 3.77e-6 | divergente |
| empilhadeira/glp | 13 | subtrair | 0.0004545904 | 0.0004545892 | 1.21e-9 | 2.66e-6 | divergente |
| empilhadeira/glp | 15 | intersectar | 0.0003163697 | 0.0003163685 | 1.19e-9 | 3.77e-6 | divergente |
| empilhadeira/glp | 16 | unir | 0.0006327394 | 0.0006327419 | 2.52e-9 | 3.98e-6 | divergente |
| empilhadeira/glp | 25 | unir | 0.006352410 | 0.006352418 | 8.10e-9 | 1.27e-6 | divergente |
| empilhadeira/glp | 26 | subtrair | 0.004864589 | 0.004864597 | 8.30e-9 | 1.71e-6 | divergente |
| empilhadeira/protetor | 4 | intersectar | 0.01198513 | 0.01198503 | 1.02e-7 | 8.52e-6 | divergente |
| empilhadeira/protetor | 5 | unir | 0.02649074 | 0.02649074 | 3.70e-10 | 1.40e-8 | ok |
| empilhadeira/protetor | 7 | subtrair | 0.02640278 | 0.02640276 | 1.41e-8 | 5.36e-7 | ok |
| empilhadeira/protetor | 9 | subtrair | 0.02628090 | 0.02628090 | 5.90e-9 | 2.24e-7 | ok |
| empilhadeira/protetor | 14 | intersectar | 0.01198513 | 0.01198503 | 1.02e-7 | 8.52e-6 | divergente |
| empilhadeira/protetor | 15 | unir | 0.02649074 | 0.02649074 | 2.59e-9 | 9.79e-8 | ok |
| empilhadeira/protetor | 17 | subtrair | 0.02640277 | 0.02640277 | 1.66e-9 | 6.28e-8 | ok |
| empilhadeira/protetor | 19 | subtrair | 0.02628090 | 0.02628089 | 1.06e-8 | 4.04e-7 | ok |
| empilhadeira/protetor | 22 | intersectar | 0.001694130 | 0.001694137 | 7.77e-9 | 4.58e-6 | divergente |
| empilhadeira/protetor | 24 | unir | 0.05871146 | 0.05871138 | 7.42e-8 | 1.26e-6 | divergente |
| empilhadeira/protetor | 36 | unir | 0.007069230 | 0.007069207 | 2.34e-8 | 3.30e-6 | divergente |
| empilhadeira/protetor | 42 | unir | 0.003003900 | 0.003003892 | 7.70e-9 | 2.56e-6 | divergente |
| empilhadeira/protetor | 48 | unir | 0.0004510000 | 0.0004510127 | 1.27e-8 | 2.81e-5 | divergente |
| empilhadeira/protetor | 54 | unir | 0.0008561000 | 0.0008561017 | 1.74e-9 | 2.03e-6 | divergente |
| empilhadeira/roda-dianteira | 3 | subtrair | 0.0006295156 | 0.0006295151 | 5.58e-10 | 8.86e-7 | ok |
| empilhadeira/roda-traseira | 3 | subtrair | 0.0001919000 | 0.0001918998 | 1.74e-10 | 9.06e-7 | ok |
| empilhadeira/torre | 3 | unir | 0.001667751 | 0.001667749 | 2.07e-9 | 1.24e-6 | divergente |
| empilhadeira/torre | 4 | subtrair | 0.0007929703 | 0.0007929737 | 3.41e-9 | 4.30e-6 | divergente |
| empilhadeira/torre | 11 | unir | 0.001667751 | 0.001667749 | 2.07e-9 | 1.24e-6 | divergente |
| empilhadeira/torre | 12 | subtrair | 0.0007929703 | 0.0007929737 | 3.41e-9 | 4.30e-6 | divergente |
| empilhadeira/torre | 21 | unir | 0.01341000 | 0.01340983 | 1.65e-7 | 1.23e-5 | divergente |
| empilhadeira/torre | 23 | unir | 0.02682000 | 0.02682067 | 6.70e-7 | 2.50e-5 | divergente |
| empilhadeira/torre | 24 | unir | 0.03238800 | 0.03238874 | 7.37e-7 | 2.27e-5 | divergente |
| empilhadeira/volante | 2 | subtrair | 0.0007412736 | 0.0007412777 | 4.08e-9 | 5.50e-6 | divergente |
| empilhadeira/volante | 8 | unir | 0.001174798 | 0.001174802 | 4.16e-9 | 3.54e-6 | divergente |
| empilhadeira/volante | 9 | subtrair | 0.001150149 | 0.001150147 | 1.70e-9 | 1.48e-6 | divergente |
| escrivaninha-com-gaveta | 17 | subtrair | 0.001346880 | 0.001346918 | 3.77e-8 | 2.80e-5 | divergente |
| escrivaninha-com-gaveta | 32 | subtrair | 0.003592512 | 0.003592523 | 1.06e-8 | 2.94e-6 | divergente |
| escrivaninha-com-gaveta | 33 | unir | 0.004442512 | 0.004442533 | 2.11e-8 | 4.76e-6 | divergente |
| filtro-de-oleo | 2 | unir | 0.00002268632 | 0.00002268639 | 6.48e-11 | 2.86e-6 | divergente |
| filtro-de-oleo | 8 | unir | 0.000009576155 | 0.000009576159 | 3.76e-12 | 3.93e-7 | ok |
| furgao | 5 | intersectar | 0.2635330 | 0.2635351 | 2.13e-6 | 8.08e-6 | divergente |
| furgao | 10 | intersectar | 1.675317 | 1.675327 | 1.00e-5 | 5.99e-6 | divergente |
| furgao | 15 | intersectar | 0.3770719 | 0.3770742 | 2.30e-6 | 6.10e-6 | divergente |
| furgao | 20 | intersectar | 5.519878 | 5.519875 | 2.15e-6 | 3.89e-7 | ok |
| furgao | 25 | intersectar | 0.2402549 | 0.2402580 | 3.08e-6 | 1.28e-5 | divergente |
| furgao | 30 | intersectar | 0.01111095 | 0.01111210 | 1.16e-6 | 1.04e-4 | divergente |
| furgao | 35 | intersectar | 0.008373467 | 0.008374087 | 6.20e-7 | 7.41e-5 | divergente |
| furgao | 40 | intersectar | 0.006606994 | 0.006607574 | 5.80e-7 | 8.78e-5 | divergente |
| furgao | 45 | intersectar | 0.006606994 | 0.006607574 | 5.80e-7 | 8.78e-5 | divergente |
| garrafa-de-vidro | 2 | unir | 0.00009718616 | 0.00009718686 | 7.01e-10 | 7.21e-6 | divergente |
| geladeira-compacta-branca | 16 | subtrair | 0.007608616 | 0.007608608 | 7.53e-9 | 9.90e-7 | ok |
| instalacao-solar/emenda | 3 | subtrair | 0.00001079159 | 0.00001079181 | 2.16e-10 | 2.01e-5 | divergente |
| instalacao-solar/emenda | 8 | unir | 0.000001372302 | 0.000001372303 | 8.66e-13 | 6.31e-7 | ok |
| instalacao-solar/emenda | 13 | unir | 0.000001372302 | 0.000001372303 | 8.66e-13 | 6.31e-7 | ok |
| instalacao-solar/grampo-intermediario | 2 | subtrair | 0.00001797511 | 0.00001797508 | 3.11e-11 | 1.73e-6 | divergente |
| instalacao-solar/grampo-intermediario | 7 | unir | 0.000001910355 | 0.000001910356 | 1.32e-12 | 6.91e-7 | ok |
| instalacao-solar/grampo-ponta-30 | 2 | subtrair | 0.00001122658 | 0.00001122660 | 1.50e-11 | 1.33e-6 | divergente |
| instalacao-solar/grampo-ponta-30 | 4 | subtrair | 0.00001107750 | 0.00001107748 | 2.38e-11 | 2.15e-6 | divergente |
| instalacao-solar/grampo-ponta-30 | 15 | unir | 9.320191e-7 | 9.320188e-7 | 3.18e-13 | 3.42e-7 | ok |
| instalacao-solar/grampo-ponta-30 | 20 | subtrair | 6.122853e-7 | 6.122854e-7 | 1.71e-13 | 2.80e-7 | ok |
| instalacao-solar/grampo-ponta-40 | 2 | subtrair | 0.00001235158 | 0.00001235161 | 3.02e-11 | 2.45e-6 | divergente |
| instalacao-solar/grampo-ponta-40 | 4 | subtrair | 0.00001220250 | 0.00001220248 | 2.79e-11 | 2.29e-6 | divergente |
| instalacao-solar/grampo-ponta-40 | 15 | unir | 9.320191e-7 | 9.320188e-7 | 3.18e-13 | 3.42e-7 | ok |
| instalacao-solar/grampo-ponta-40 | 20 | subtrair | 6.122853e-7 | 6.122854e-7 | 1.71e-13 | 2.80e-7 | ok |
| instalacao-solar/painel-30 | 3 | unir | 0.001066705 | 0.001066786 | 8.12e-8 | 7.61e-5 | divergente |
| instalacao-solar/painel-40 | 3 | unir | 0.001320334 | 0.001320308 | 2.57e-8 | 1.95e-5 | divergente |
| instalacao-solar/suporte-l | 3 | subtrair | 0.00002714499 | 0.00002714496 | 2.80e-11 | 1.03e-6 | divergente |
| instalacao-solar/suporte-l | 12 | unir | 0.000001466222 | 0.000001466223 | 7.90e-13 | 5.39e-7 | ok |
| jipe-aberto | 5 | intersectar | 3.783220 | 3.783199 | 2.07e-5 | 5.48e-6 | divergente |
| jipe-aberto | 22 | intersectar | 0.1070903 | 0.1070904 | 1.43e-7 | 1.34e-6 | divergente |
| jipe-aberto | 28 | intersectar | 0.009986260 | 0.009983880 | 2.38e-6 | 2.38e-4 | divergente |
| jipe-aberto | 48 | intersectar | 0.01808160 | 0.01808186 | 2.62e-7 | 1.45e-5 | divergente |
| jipe-aberto | 53 | intersectar | 0.01808160 | 0.01808186 | 2.62e-7 | 1.45e-5 | divergente |
| jipe-aberto | 58 | intersectar | 0.07753057 | 0.07753183 | 1.26e-6 | 1.62e-5 | divergente |
| jipe-aberto | 63 | intersectar | 0.07753057 | 0.07753183 | 1.26e-6 | 1.62e-5 | divergente |
| junta-do-cabecote | 29 | subtrair | 3.386510e-7 | 3.385824e-7 | 6.86e-11 | 2.03e-4 | divergente |
| kukri | 4 | subtrair | 0.00008538511 | 0.00008538512 | 1.36e-11 | 1.59e-7 | ok |
| lava-loucas-compacta-branca | 9 | subtrair | 0.007349466 | 0.007349396 | 6.95e-8 | 9.45e-6 | divergente |
| lavadora-secadora-branca | 18 | subtrair | 0.3070767 | 0.3070767 | 2.26e-8 | 7.38e-8 | ok |
| lavadora-secadora-branca | 24 | subtrair | 0.001719599 | 0.001719620 | 2.05e-8 | 1.19e-5 | divergente |
| lavadora-secadora-branca | 42 | unir | 0.00003328671 | 0.00003328713 | 4.20e-10 | 1.26e-5 | divergente |
| mesa-de-centro-oval | 18 | unir | 0.0003476520 | 0.0003476560 | 3.95e-9 | 1.14e-5 | divergente |
| mesa-de-centro-oval | 24 | unir | 0.0003476520 | 0.0003476560 | 3.95e-9 | 1.14e-5 | divergente |
| mesa-de-centro-oval | 30 | unir | 0.0003476520 | 0.0003476560 | 3.95e-9 | 1.14e-5 | divergente |
| mesa-de-centro-oval | 36 | unir | 0.0003476520 | 0.0003476560 | 3.95e-9 | 1.14e-5 | divergente |
| mesa-de-centro-oval | 37 | unir | 0.001390608 | 0.001390606 | 2.26e-9 | 1.63e-6 | divergente |
| mesa-de-centro-oval | 46 | unir | 0.0003088984 | 0.0003088940 | 4.32e-9 | 1.40e-5 | divergente |
| mesa-de-jantar | 12 | unir | 0.002586912 | 0.002586898 | 1.45e-8 | 5.61e-6 | divergente |
| mesa-de-jantar | 25 | unir | 0.002586912 | 0.002586898 | 1.45e-8 | 5.61e-6 | divergente |
| mesa-de-jantar | 38 | unir | 0.002586912 | 0.002586898 | 1.45e-8 | 5.61e-6 | divergente |
| mesa-de-jantar | 51 | unir | 0.002586912 | 0.002586898 | 1.45e-8 | 5.61e-6 | divergente |
| micro-ondas-branco | 60 | subtrair | 0.0007580197 | 0.0007580238 | 4.15e-9 | 5.48e-6 | divergente |
| onibus-rodoviario | 3 | intersectar | 33.76880 | 33.76876 | 3.67e-5 | 1.09e-6 | divergente |
| onibus-rodoviario | 9 | intersectar | 9.007569 | 9.007445 | 1.25e-4 | 1.38e-5 | divergente |
| onibus-rodoviario | 15 | intersectar | 6.836369 | 6.836506 | 1.37e-4 | 2.00e-5 | divergente |
| onibus-rodoviario | 21 | intersectar | 1.068399 | 1.068384 | 1.52e-5 | 1.42e-5 | divergente |
| onibus-rodoviario | 27 | intersectar | 0.7624279 | 0.7624360 | 8.07e-6 | 1.06e-5 | divergente |
| onibus-rodoviario | 33 | intersectar | 1.387712 | 1.387714 | 2.58e-6 | 1.86e-6 | divergente |
| onibus-rodoviario | 39 | intersectar | 0.2092028 | 0.2091946 | 8.17e-6 | 3.90e-5 | divergente |
| onibus-rodoviario | 45 | intersectar | 3.226372 | 3.226378 | 6.46e-6 | 2.00e-6 | divergente |
| onibus-rodoviario | 51 | intersectar | 0.2092028 | 0.2092124 | 9.57e-6 | 4.57e-5 | divergente |
| onibus-rodoviario | 57 | intersectar | 3.314702 | 3.314695 | 6.44e-6 | 1.94e-6 | divergente |
| onibus-rodoviario | 63 | intersectar | 0.2092028 | 0.2092124 | 9.57e-6 | 4.57e-5 | divergente |
| onibus-rodoviario | 69 | intersectar | 2.870727 | 2.870733 | 6.16e-6 | 2.15e-6 | divergente |
| onibus-rodoviario | 75 | intersectar | 0.2092028 | 0.2091946 | 8.17e-6 | 3.90e-5 | divergente |
| onibus-rodoviario | 81 | intersectar | 3.293782 | 3.293787 | 5.02e-6 | 1.52e-6 | divergente |
| onibus-rodoviario | 87 | intersectar | 0.2092028 | 0.2092124 | 9.57e-6 | 4.57e-5 | divergente |
| onibus-rodoviario | 93 | intersectar | 3.184531 | 3.184525 | 6.09e-6 | 1.91e-6 | divergente |
| onibus-rodoviario | 99 | intersectar | 0.2092028 | 0.2092124 | 9.57e-6 | 4.57e-5 | divergente |
| onibus-rodoviario | 105 | intersectar | 3.193829 | 3.193836 | 6.55e-6 | 2.05e-6 | divergente |
| onibus-rodoviario | 111 | intersectar | 0.2092028 | 0.2091946 | 8.17e-6 | 3.90e-5 | divergente |
| onibus-rodoviario | 117 | intersectar | 2.012996 | 2.013010 | 1.48e-5 | 7.36e-6 | divergente |
| onibus-rodoviario | 123 | intersectar | 0.2092028 | 0.2091946 | 8.17e-6 | 3.90e-5 | divergente |
| onibus-rodoviario | 129 | intersectar | 1.727085 | 1.727097 | 1.18e-5 | 6.83e-6 | divergente |
| onibus-urbano | 3 | intersectar | 56.35434 | 56.35425 | 9.41e-5 | 1.67e-6 | divergente |
| onibus-urbano | 9 | intersectar | 0.3262662 | 0.3262683 | 2.18e-6 | 6.69e-6 | divergente |
| onibus-urbano | 13 | intersectar | 0.3262662 | 0.3262683 | 2.18e-6 | 6.69e-6 | divergente |
| onibus-urbano | 17 | intersectar | 0.3262662 | 0.3262683 | 2.18e-6 | 6.69e-6 | divergente |
| onibus-urbano | 21 | intersectar | 0.3262662 | 0.3262683 | 2.18e-6 | 6.69e-6 | divergente |
| onibus-urbano | 25 | intersectar | 0.3262662 | 0.3262683 | 2.18e-6 | 6.69e-6 | divergente |
| onibus-urbano | 29 | intersectar | 0.2550808 | 0.2550768 | 4.05e-6 | 1.59e-5 | divergente |
| onibus-urbano | 35 | intersectar | 2.099968 | 2.099971 | 2.94e-6 | 1.40e-6 | divergente |
| onibus-urbano | 39 | intersectar | 2.200814 | 2.200818 | 4.23e-6 | 1.92e-6 | divergente |
| onibus-urbano | 43 | intersectar | 2.312041 | 2.312040 | 1.66e-7 | 7.17e-8 | ok |
| onibus-urbano | 47 | intersectar | 2.205263 | 2.205264 | 1.79e-6 | 8.14e-7 | ok |
| onibus-urbano | 51 | intersectar | 2.051028 | 2.051024 | 4.18e-6 | 2.04e-6 | divergente |
| onibus-urbano | 55 | intersectar | 2.181534 | 2.181543 | 9.14e-6 | 4.19e-6 | divergente |
| onibus-urbano | 59 | intersectar | 0.3325885 | 0.3325829 | 5.57e-6 | 1.68e-5 | divergente |
| onibus-urbano | 65 | intersectar | 2.099968 | 2.099971 | 2.94e-6 | 1.40e-6 | divergente |
| onibus-urbano | 69 | intersectar | 2.200814 | 2.200818 | 4.23e-6 | 1.92e-6 | divergente |
| onibus-urbano | 73 | intersectar | 2.312041 | 2.312040 | 1.66e-7 | 7.17e-8 | ok |
| onibus-urbano | 77 | intersectar | 2.205263 | 2.205264 | 1.79e-6 | 8.14e-7 | ok |
| onibus-urbano | 81 | intersectar | 2.051028 | 2.051024 | 4.18e-6 | 2.04e-6 | divergente |
| onibus-urbano | 85 | intersectar | 2.181534 | 2.181543 | 9.14e-6 | 4.19e-6 | divergente |
| onibus-urbano | 89 | intersectar | 0.3325885 | 0.3325829 | 5.57e-6 | 1.68e-5 | divergente |
| onibus-urbano | 95 | intersectar | 9.219353 | 9.219350 | 3.27e-6 | 3.55e-7 | ok |
| onibus-urbano | 101 | intersectar | 13.09938 | 13.09931 | 6.41e-5 | 4.89e-6 | divergente |
| onibus-urbano | 113 | intersectar | 0.003632126 | 0.003632287 | 1.61e-7 | 4.44e-5 | divergente |
| onibus-urbano | 119 | intersectar | 0.003632125 | 0.003632287 | 1.61e-7 | 4.44e-5 | divergente |
| picape-angular | 3 | intersectar | 5.244802 | 5.244802 | 4.90e-8 | 9.34e-9 | ok |
| picape-angular | 9 | intersectar | 1.909030 | 1.909033 | 2.85e-6 | 1.49e-6 | divergente |
| picape-angular | 15 | intersectar | 0.2400477 | 0.2400498 | 2.09e-6 | 8.71e-6 | divergente |
| picape-angular | 27 | intersectar | 1.425184 | 1.425181 | 2.53e-6 | 1.77e-6 | divergente |
| picape-angular | 33 | intersectar | 0.06296793 | 0.06297099 | 3.06e-6 | 4.86e-5 | divergente |
| picape-angular | 39 | intersectar | 0.009942288 | 0.009942645 | 3.57e-7 | 3.59e-5 | divergente |
| picape-angular | 45 | intersectar | 0.006474740 | 0.006474830 | 8.98e-8 | 1.39e-5 | divergente |
| picape-angular | 51 | intersectar | 0.006474740 | 0.006474830 | 8.98e-8 | 1.39e-5 | divergente |
| picape-compacta | 3 | intersectar | 2.409174 | 2.409170 | 4.60e-6 | 1.91e-6 | divergente |
| picape-compacta | 9 | intersectar | 0.1785054 | 0.1785038 | 1.54e-6 | 8.64e-6 | divergente |
| picape-compacta | 15 | intersectar | 0.2864421 | 0.2864392 | 2.93e-6 | 1.02e-5 | divergente |
| picape-compacta | 30 | intersectar | 0.08900989 | 0.08900915 | 7.38e-7 | 8.29e-6 | divergente |
| picape-compacta | 50 | intersectar | 1.950894 | 1.950895 | 6.34e-7 | 3.25e-7 | ok |
| picape-compacta | 55 | intersectar | 0.02713442 | 0.02713629 | 1.87e-6 | 6.89e-5 | divergente |
| picape-compacta | 60 | intersectar | 0.01681014 | 0.01681265 | 2.51e-6 | 1.49e-4 | divergente |
| picape-compacta | 65 | intersectar | 0.005287722 | 0.005286479 | 1.24e-6 | 2.35e-4 | divergente |
| picape-compacta | 70 | intersectar | 0.005287722 | 0.005286479 | 1.24e-6 | 2.35e-4 | divergente |
| picape-plataforma | 2 | intersectar | 2.552345 | 2.552342 | 3.45e-6 | 1.35e-6 | divergente |
| picape-plataforma | 7 | intersectar | 1.935248 | 1.935261 | 1.27e-5 | 6.57e-6 | divergente |
| picape-plataforma | 12 | intersectar | 0.01649643 | 0.01649610 | 3.28e-7 | 1.99e-5 | divergente |
| picape-plataforma | 17 | intersectar | 0.006478510 | 0.006477623 | 8.87e-7 | 1.37e-4 | divergente |
| picape-plataforma | 22 | intersectar | 0.006478510 | 0.006477623 | 8.87e-7 | 1.37e-4 | divergente |
| picape-plataforma | 31 | intersectar | 0.1690587 | 0.1690589 | 1.30e-7 | 7.67e-7 | ok |
| picape-plataforma | 37 | intersectar | 0.1690587 | 0.1690589 | 1.30e-7 | 7.67e-7 | ok |
| picape-plataforma | 43 | intersectar | 0.1490312 | 0.1490300 | 1.13e-6 | 7.55e-6 | divergente |
| picape-plataforma | 87 | intersectar | 0.3841449 | 0.3841425 | 2.39e-6 | 6.22e-6 | divergente |
| picape-plataforma | 92 | intersectar | 0.9725051 | 0.9724991 | 5.97e-6 | 6.14e-6 | divergente |
| picape-plataforma | 97 | intersectar | 0.2001272 | 0.2001259 | 1.31e-6 | 6.53e-6 | divergente |
| pistao-de-motor | 5 | unir | 0.0001530609 | 0.0001530606 | 3.01e-10 | 1.97e-6 | divergente |
| pistao-de-motor | 9 | subtrair | 0.0001369711 | 0.0001369704 | 6.37e-10 | 4.65e-6 | divergente |
| radiador | 9 | unir | 0.00006240000 | 0.00006240988 | 9.88e-9 | 1.58e-4 | divergente |
| radiador | 13 | unir | 0.00006240000 | 0.00006240988 | 9.88e-9 | 1.58e-4 | divergente |
| radiador | 21 | unir | 0.0009253919 | 0.0009253946 | 2.73e-9 | 2.96e-6 | divergente |
| roda-esportiva | 3 | subtrair | 0.004489184 | 0.004489176 | 8.39e-9 | 1.87e-6 | divergente |
| roda-esportiva | 6 | intersectar | 0.001089674 | 0.001089675 | 1.36e-9 | 1.25e-6 | divergente |
| roda-esportiva | 11 | subtrair | 0.001041209 | 0.001041209 | 4.50e-10 | 4.32e-7 | ok |
| roda-esportiva | 13 | unir | 0.005422574 | 0.005422564 | 9.89e-9 | 1.82e-6 | divergente |
| roda-esportiva | 31 | subtrair | 0.04046789 | 0.04046790 | 1.15e-8 | 2.84e-7 | ok |
| sedan-chassi-e-lataria/rodas | 3 | subtrair | 0.0008844123 | 0.0008844143 | 2.01e-9 | 2.27e-6 | divergente |
| sedan-chassi-e-lataria/rodas | 30 | subtrair | 0.0008844123 | 0.0008844143 | 2.01e-9 | 2.27e-6 | divergente |
| sedan-chassi-e-lataria/rodas | 57 | subtrair | 0.0008844123 | 0.0008844143 | 2.01e-9 | 2.27e-6 | divergente |
| sedan-chassi-e-lataria/rodas | 88 | subtrair | 0.0008844123 | 0.0008844143 | 2.01e-9 | 2.27e-6 | divergente |
| trator-pa | 20 | intersectar | 0.08870558 | 0.08870495 | 6.39e-7 | 7.20e-6 | divergente |
| trator-pa | 28 | intersectar | 2.919898 | 2.919915 | 1.61e-5 | 5.53e-6 | divergente |
| trator-pa | 36 | intersectar | 0.01595983 | 0.01595556 | 4.27e-6 | 2.68e-4 | divergente |
| trator-pa | 41 | intersectar | 0.01489748 | 0.01489599 | 1.50e-6 | 1.01e-4 | divergente |
| trator-pa | 46 | intersectar | 0.01154091 | 0.01154017 | 7.43e-7 | 6.44e-5 | divergente |
| trator-pa | 51 | intersectar | 0.01154091 | 0.01154017 | 7.43e-7 | 6.44e-5 | divergente |
| trator-sirene | 29 | intersectar | 1.405158 | 1.405149 | 8.85e-6 | 6.30e-6 | divergente |
| trator-sirene | 34 | intersectar | 0.2686796 | 0.2686826 | 2.98e-6 | 1.11e-5 | divergente |
| trator-sirene | 39 | intersectar | 0.2686796 | 0.2686826 | 2.98e-6 | 1.11e-5 | divergente |
| trator-sirene | 44 | intersectar | 0.01054290 | 0.01054211 | 7.88e-7 | 7.47e-5 | divergente |
| trator-sirene | 52 | intersectar | 0.007299792 | 0.007300435 | 6.42e-7 | 8.80e-5 | divergente |
| trator-sirene | 57 | intersectar | 0.007299792 | 0.007300435 | 6.42e-7 | 8.80e-5 | divergente |
| trator-sirene | 168 | intersectar | 0.005873294 | 0.005873193 | 1.00e-7 | 1.70e-5 | divergente |
| trator | 5 | intersectar | 0.005906654 | 0.005906616 | 3.83e-8 | 6.49e-6 | divergente |
| trator | 43 | intersectar | 0.3809246 | 0.3809234 | 1.18e-6 | 3.10e-6 | divergente |
| trator | 48 | intersectar | 0.3809246 | 0.3809234 | 1.18e-6 | 3.10e-6 | divergente |
| trator | 56 | intersectar | 0.01144497 | 0.01144533 | 3.59e-7 | 3.14e-5 | divergente |
| trator | 61 | intersectar | 0.008844377 | 0.008844191 | 1.86e-7 | 2.10e-5 | divergente |
| trator | 66 | intersectar | 0.008844377 | 0.008844191 | 1.86e-7 | 2.10e-5 | divergente |
| trator | 71 | intersectar | 0.006128618 | 0.006129150 | 5.32e-7 | 8.69e-5 | divergente |
| turbocompressor | 3 | unir | 0.0003793584 | 0.0003793592 | 7.71e-10 | 2.03e-6 | divergente |
| turbocompressor | 20 | unir | 0.00005734366 | 0.00005734360 | 5.75e-11 | 1.00e-6 | divergente |
| turbocompressor | 22 | intersectar | 0.00005025725 | 0.00005025722 | 2.93e-11 | 5.82e-7 | ok |
| turbocompressor | 25 | unir | 0.00005358410 | 0.00005358404 | 6.19e-11 | 1.15e-6 | divergente |
| turbocompressor | 36 | unir | 0.0003590048 | 0.0003590051 | 3.20e-10 | 8.92e-7 | ok |
| turbocompressor | 43 | unir | 0.0005395120 | 0.0005395120 | 5.22e-11 | 9.68e-8 | ok |
| turbocompressor | 49 | unir | 0.000006126692 | 0.000006126690 | 1.87e-12 | 3.04e-7 | ok |
| turbocompressor | 55 | unir | 0.00003289260 | 0.00003289264 | 4.35e-11 | 1.32e-6 | divergente |
| vaso-de-ceramica | 5 | subtrair | 0.0005849817 | 0.0005849824 | 6.77e-10 | 1.16e-6 | divergente |
| vela-de-ignicao | 8 | intersectar | 0.000002096993 | 0.000002096992 | 1.02e-12 | 4.87e-7 | ok |
| vela-de-ignicao | 16 | unir | 0.000002483068 | 0.000002483090 | 2.22e-11 | 8.96e-6 | divergente |
| vela-de-ignicao | 22 | unir | 3.988800e-8 | 3.988809e-8 | 9.40e-14 | 2.36e-6 | divergente |
| caso/contato-por-aresta-parcial/aresta-0 | 2 | unir | 2.000000 | 2.000000 | 0 | 0 | ok |
| caso/contato-por-aresta-parcial/aresta-1 | 2 | unir | 2.000000 | 2.000000 | 0 | 0 | ok |
| caso/contato-por-aresta-parcial/aresta-2 | 2 | unir | 2.000000 | 2.000000 | 0 | 0 | ok |
| caso/contato-por-aresta-parcial/aresta-3 | 2 | unir | 2.000000 | 2.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-0 | 2 | intersectar | 0.9999914 | 0.9999924 | 9.30e-7 | 9.30e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-1 | 2 | intersectar | 0.9999016 | 0.9999027 | 1.10e-6 | 1.10e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-2 | 2 | intersectar | 0.9999937 | 0.9999943 | 5.95e-7 | 5.95e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-3 | 2 | intersectar | 0.9999559 | 0.9999561 | 2.56e-7 | 2.56e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-4 | 2 | intersectar | 0.9999664 | 0.9999657 | 7.46e-7 | 7.46e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-5 | 2 | intersectar | 0.9998416 | 0.9998417 | 1.25e-7 | 1.25e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-6 | 2 | intersectar | 0.9998845 | 0.9998856 | 1.07e-6 | 1.07e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-7 | 2 | intersectar | 0.9999193 | 0.9999084 | 1.08e-5 | 1.08e-5 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-8 | 2 | intersectar | 0.9999262 | 0.9999237 | 2.54e-6 | 2.54e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-9 | 2 | intersectar | 0.9999308 | 0.9999294 | 1.36e-6 | 1.36e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-10 | 2 | intersectar | 0.9999287 | 0.9999294 | 7.20e-7 | 7.20e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-11 | 2 | intersectar | 0.9999814 | 0.9999809 | 4.27e-7 | 4.27e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-12 | 2 | intersectar | 0.9999289 | 0.9999294 | 4.94e-7 | 4.94e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-13 | 2 | intersectar | 0.9999864 | 0.9999866 | 2.66e-7 | 2.66e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-14 | 2 | intersectar | 0.9998450 | 0.9998436 | 1.38e-6 | 1.38e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-15 | 2 | intersectar | 0.9999687 | 0.9999676 | 1.17e-6 | 1.17e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-16 | 2 | intersectar | 0.9999846 | 0.9999847 | 1.49e-7 | 1.49e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-17 | 2 | intersectar | 0.9998993 | 0.9998989 | 3.43e-7 | 3.43e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-18 | 2 | intersectar | 0.9998451 | 0.9998455 | 4.14e-7 | 4.14e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-19 | 2 | intersectar | 0.9999809 | 0.9999809 | 7.39e-8 | 7.39e-8 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-20 | 2 | intersectar | 0.9998347 | 0.9998341 | 6.27e-7 | 6.27e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-21 | 2 | intersectar | 0.9999514 | 0.9999466 | 4.85e-6 | 4.85e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-22 | 2 | intersectar | 0.9999481 | 0.9999485 | 4.48e-7 | 4.48e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-23 | 2 | intersectar | 0.9999347 | 0.9999352 | 4.25e-7 | 4.25e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-24 | 2 | intersectar | 0.9999569 | 0.9999523 | 4.59e-6 | 4.59e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-25 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-26 | 2 | intersectar | 0.9999004 | 0.9999008 | 4.14e-7 | 4.14e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-27 | 2 | intersectar | 0.9999738 | 0.9999733 | 4.69e-7 | 4.69e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-28 | 2 | intersectar | 0.9999843 | 0.9999714 | 1.29e-5 | 1.29e-5 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-29 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-30 | 2 | intersectar | 0.9999235 | 0.9999237 | 1.98e-7 | 1.98e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-31 | 2 | intersectar | 0.9998600 | 0.9998589 | 1.11e-6 | 1.11e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-32 | 2 | intersectar | 0.9999824 | 0.9999828 | 4.52e-7 | 4.52e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-33 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-34 | 2 | intersectar | 0.9999649 | 0.9999657 | 7.81e-7 | 7.81e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-35 | 2 | intersectar | 0.9998873 | 0.9998875 | 1.20e-7 | 1.20e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-36 | 2 | intersectar | 0.9999703 | 0.9999695 | 7.79e-7 | 7.79e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-37 | 2 | intersectar | 0.9999360 | 0.9999352 | 8.87e-7 | 8.87e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-38 | 2 | intersectar | 0.9999242 | 0.9999237 | 4.49e-7 | 4.49e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-39 | 2 | intersectar | 0.9998932 | 0.9998932 | 2.20e-8 | 2.20e-8 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-40 | 2 | intersectar | 0.9999372 | 0.9999371 | 1.36e-7 | 1.36e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-41 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-42 | 2 | intersectar | 0.9999282 | 0.9999199 | 8.34e-6 | 8.34e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-43 | 2 | intersectar | 0.9999428 | 0.9999428 | 4.95e-8 | 4.95e-8 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-44 | 2 | intersectar | 0.9999456 | 0.9999447 | 9.17e-7 | 9.17e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-45 | 2 | intersectar | 0.9999801 | 0.9999790 | 1.09e-6 | 1.09e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-46 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-47 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-48 | 2 | intersectar | 0.9999412 | 0.9999409 | 3.64e-7 | 3.64e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-49 | 2 | intersectar | 0.9998511 | 0.9998512 | 1.68e-7 | 1.68e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-50 | 2 | intersectar | 0.9999527 | 0.9999523 | 4.33e-7 | 4.33e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-51 | 2 | intersectar | 0.9999738 | 0.9999695 | 4.27e-6 | 4.27e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-52 | 2 | intersectar | 0.9999163 | 0.9999161 | 2.01e-7 | 2.01e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-53 | 2 | intersectar | 0.9999367 | 0.9999352 | 1.55e-6 | 1.55e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-54 | 2 | intersectar | 0.9999729 | 0.9999733 | 4.06e-7 | 4.06e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-55 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-56 | 2 | intersectar | 0.9999653 | 0.9999638 | 1.50e-6 | 1.50e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-57 | 2 | intersectar | 0.9999776 | 0.9999771 | 4.99e-7 | 4.99e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-58 | 2 | intersectar | 0.9999507 | 0.9999504 | 3.11e-7 | 3.11e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-59 | 2 | intersectar | 0.9999990 | 0.9999981 | 9.11e-7 | 9.11e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-60 | 2 | intersectar | 0.9999768 | 0.9999771 | 2.73e-7 | 2.73e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-61 | 2 | intersectar | 0.9998121 | 0.9998112 | 8.92e-7 | 8.92e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-62 | 2 | intersectar | 0.9997706 | 0.9997692 | 1.39e-6 | 1.39e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-63 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-64 | 2 | intersectar | 0.9999031 | 0.9999027 | 3.41e-7 | 3.41e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-65 | 2 | intersectar | 0.9999013 | 0.9999008 | 4.50e-7 | 4.50e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-66 | 2 | intersectar | 0.9999588 | 0.9999580 | 7.49e-7 | 7.49e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-67 | 2 | intersectar | 0.9999693 | 0.9999695 | 1.97e-7 | 1.97e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-68 | 2 | intersectar | 0.9998226 | 0.9998226 | 3.53e-8 | 3.53e-8 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-69 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-70 | 2 | intersectar | 0.9999319 | 0.9999313 | 5.58e-7 | 5.58e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-71 | 2 | intersectar | 0.9999480 | 0.9999390 | 9.00e-6 | 9.01e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-72 | 2 | intersectar | 0.9999376 | 0.9999390 | 1.35e-6 | 1.35e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-73 | 2 | intersectar | 0.9998702 | 0.9998703 | 1.37e-7 | 1.37e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-74 | 2 | intersectar | 0.9999887 | 0.9999886 | 1.22e-7 | 1.22e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-75 | 2 | intersectar | 0.9998915 | 0.9998913 | 2.23e-7 | 2.23e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-76 | 2 | intersectar | 0.9999450 | 0.9999447 | 3.21e-7 | 3.21e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-77 | 2 | intersectar | 0.9998344 | 0.9998341 | 3.36e-7 | 3.36e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-78 | 2 | intersectar | 0.9999797 | 0.9999733 | 6.44e-6 | 6.44e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-79 | 2 | intersectar | 0.9999091 | 0.9999065 | 2.55e-6 | 2.55e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-80 | 2 | intersectar | 0.9998784 | 0.9998779 | 4.97e-7 | 4.97e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-81 | 2 | intersectar | 0.9999208 | 0.9999084 | 1.23e-5 | 1.23e-5 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-82 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-83 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-84 | 2 | intersectar | 0.9999110 | 0.9999027 | 8.24e-6 | 8.24e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-85 | 2 | intersectar | 0.9999879 | 0.9999886 | 7.00e-7 | 7.00e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-86 | 2 | intersectar | 0.9998691 | 0.9998665 | 2.66e-6 | 2.66e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-87 | 2 | intersectar | 0.9999233 | 0.9999237 | 4.10e-7 | 4.10e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-88 | 2 | intersectar | 0.9999037 | 0.9999027 | 9.57e-7 | 9.57e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-89 | 2 | intersectar | 0.9999824 | 0.9999771 | 5.27e-6 | 5.27e-6 | divergente |
| caso/contato-quase-coincidente-no-intersectar/quase-90 | 2 | intersectar | 0.9998429 | 0.9998436 | 7.43e-7 | 7.43e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-91 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-92 | 2 | intersectar | 0.9999273 | 0.9999275 | 2.07e-7 | 2.07e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-93 | 2 | intersectar | 0.9999821 | 0.9999828 | 7.68e-7 | 7.68e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-94 | 2 | intersectar | 0.9999387 | 0.9999390 | 2.59e-7 | 2.59e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-95 | 2 | intersectar | 0.9999425 | 0.9999428 | 2.97e-7 | 2.97e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-96 | 2 | intersectar | 0.9999416 | 0.9999409 | 7.70e-7 | 7.70e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-97 | 2 | intersectar | 0.9999114 | 0.9999123 | 8.17e-7 | 8.17e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-98 | 2 | intersectar | 1.000000 | 1.000000 | 0 | 0 | ok |
| caso/contato-quase-coincidente-no-intersectar/quase-99 | 2 | intersectar | 0.9999534 | 0.9999542 | 8.28e-7 | 8.28e-7 | ok |
| caso/contato-quase-coincidente-no-intersectar/lamina-0 | 2 | intersectar | 0.00009699337 | 0.00009726736 | 2.74e-7 | 2.82e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-1 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, 500) mm; é defeito do cálculo, não da receita, e nada |
| caso/contato-quase-coincidente-no-intersectar/lamina-2 | 2 | intersectar | 0.000001000000 | 0.000001907341 | 9.07e-7 | 4.76e-1 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-3 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-4 | 2 | intersectar | 0.00005176031 | 0.00005126100 | 4.99e-7 | 9.74e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-5 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 4 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-6 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-7 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia sem nenhuma face (casca vazia); é defeito do cálculo, não da receita, e nada foi alterado |
| caso/contato-quase-coincidente-no-intersectar/lamina-8 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-9 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 4 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, 500) mm; é defeito do cálculo, não da receita, e nada |
| caso/contato-quase-coincidente-no-intersectar/lamina-10 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-11 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -496) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-12 | 2 | intersectar | 0.00007699363 | 0.00007628769 | 7.06e-7 | 9.25e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-13 | 2 | intersectar | 0.00006875015 | 0.00006841597 | 3.34e-7 | 4.88e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-14 | 2 | intersectar | 0.00005672108 | 0.00005694043 | 2.19e-7 | 3.85e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-15 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, 500) mm; é defeito do cálculo, não da receita, e nada |
| caso/contato-quase-coincidente-no-intersectar/lamina-16 | 2 | intersectar | 0.00009599196 | 0.00009535925 | 6.33e-7 | 6.64e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-17 | 2 | intersectar | 0.00009500000 | 0.00009536470 | 3.65e-7 | 3.82e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-18 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 1000, -500) mm; é defeito do cálculo, não da receita, e  |
| caso/contato-quase-coincidente-no-intersectar/lamina-19 | 2 | intersectar | 5.000000e-7 | 0.000001907330 | 1.41e-6 | 7.38e-1 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-20 | 2 | intersectar | 0.00002166437 | 0.00002669972 | 5.04e-6 | 1.89e-1 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-21 | 2 | intersectar | 0.00003778574 | 0.00003793183 | 1.46e-7 | 3.85e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-22 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -496) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-23 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 1000, 500) mm; é defeito do cálculo, não da receita, e n |
| caso/contato-quase-coincidente-no-intersectar/lamina-24 | 2 | intersectar | 0.00006999255 | 0.00007056436 | 5.72e-7 | 8.10e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-25 | 2 | intersectar | 0.00005900000 | 0.00005912612 | 1.26e-7 | 2.13e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-26 | 2 | intersectar | 0.00006464599 | 0.00006449662 | 1.49e-7 | 2.32e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-27 | 2 | intersectar | 0.00008546181 | 0.00008529356 | 1.68e-7 | 1.97e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-28 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-29 | 2 | intersectar | 0.00005445203 | 0.00005476200 | 3.10e-7 | 5.66e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-30 | 2 | intersectar | 0.00009399367 | 0.00009345367 | 5.40e-7 | 5.78e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-31 | 2 | intersectar | 0.00005554853 | 0.00005486708 | 6.81e-7 | 1.24e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-32 | 2 | intersectar | 0.00007700000 | 0.00007629234 | 7.08e-7 | 9.28e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-33 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-34 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -495) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-35 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia sem nenhuma face (casca vazia); é defeito do cálculo, não da receita, e nada foi alterado |
| caso/contato-quase-coincidente-no-intersectar/lamina-36 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-37 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-38 | 2 | intersectar | 0.00009061324 | 0.00009116367 | 5.50e-7 | 6.04e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-39 | 2 | intersectar | 0.00008269750 | 0.00008361747 | 9.20e-7 | 1.10e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-40 | 2 | intersectar | 0.00006100000 | 0.00006103353 | 3.35e-8 | 5.49e-4 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-41 | 2 | intersectar | 0.00004094163 | 0.00003999733 | 9.44e-7 | 2.36e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-42 | 2 | intersectar | 0.00008400000 | 0.00008392046 | 7.95e-8 | 9.48e-4 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-43 | 2 | intersectar | 0.00008431357 | 0.00008513754 | 8.24e-7 | 9.68e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-44 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-45 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia sem nenhuma face (casca vazia); é defeito do cálculo, não da receita, e nada foi alterado |
| caso/contato-quase-coincidente-no-intersectar/lamina-46 | 2 | intersectar | 0.00009798998 | 0.00009726458 | 7.25e-7 | 7.46e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-47 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -493) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-48 | 2 | intersectar | 0.00007825176 | 0.00007746058 | 7.91e-7 | 1.02e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-49 | 2 | intersectar | 0.00008898512 | 0.00008963034 | 6.45e-7 | 7.20e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-50 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-51 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia sem nenhuma face (casca vazia); é defeito do cálculo, não da receita, e nada foi alterado |
| caso/contato-quase-coincidente-no-intersectar/lamina-52 | 2 | intersectar | 0.00001300000 | 0.00001335144 | 3.51e-7 | 2.63e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-53 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-54 | 2 | intersectar | 0.00008200000 | 0.00008201521 | 1.52e-8 | 1.85e-4 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-55 | 2 | intersectar | 0.00008899460 | 0.00008963991 | 6.45e-7 | 7.20e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-56 | 2 | intersectar | 0.00009506873 | 0.00009444229 | 6.26e-7 | 6.63e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-57 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -493) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-58 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia sem nenhuma face (casca vazia); é defeito do cálculo, não da receita, e nada foi alterado |
| caso/contato-quase-coincidente-no-intersectar/lamina-59 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -499) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-60 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -498) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-61 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 4 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-62 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-63 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-64 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia sem nenhuma face (casca vazia); é defeito do cálculo, não da receita, e nada foi alterado |
| caso/contato-quase-coincidente-no-intersectar/lamina-65 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-66 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-67 | 2 | intersectar | 0.00008799342 | 0.00008773051 | 2.63e-7 | 3.00e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-68 | 2 | intersectar | 0.00003799375 | 0.00003814064 | 1.47e-7 | 3.85e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-69 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 4 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-70 | 2 | intersectar | 0.00009599246 | 0.00009535961 | 6.33e-7 | 6.64e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-71 | 2 | intersectar | 0.0001000000 | 0.00009917910 | 8.21e-7 | 8.28e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-72 | 2 | intersectar | 0.00008676867 | 0.00008750476 | 7.36e-7 | 8.41e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-73 | 2 | intersectar | 0.00005400000 | 0.00005340423 | 5.96e-7 | 1.12e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-74 | 2 | intersectar | 0.00007651351 | 0.00007581156 | 7.02e-7 | 9.26e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-75 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-76 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-77 | 2 | intersectar | 0.00008825406 | 0.00008889374 | 6.40e-7 | 7.20e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-78 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-79 | 2 | intersectar | 0.00006490451 | 0.00006475462 | 1.50e-7 | 2.31e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-80 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia sem nenhuma face (casca vazia); é defeito do cálculo, não da receita, e nada foi alterado |
| caso/contato-quase-coincidente-no-intersectar/lamina-81 | 2 | intersectar | 5.000000e-7 | 0.000001907312 | 1.41e-6 | 7.38e-1 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-82 | 2 | intersectar | 0.00006099117 | 0.00006102631 | 3.51e-8 | 5.76e-4 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-83 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-84 | 2 | intersectar | 0.00003297916 | 0.00003240446 | 5.75e-7 | 1.77e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-85 | 2 | intersectar | 0.00008263785 | 0.00008355711 | 9.19e-7 | 1.10e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-86 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-87 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-88 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -497) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-89 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-90 | 2 | intersectar | 0.00006299743 | 0.00006293998 | 5.74e-8 | 9.13e-4 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-91 | 2 | intersectar | 0.00003099853 | 0.00003051595 | 4.83e-7 | 1.58e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-92 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -496) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-93 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -497) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-94 | 2 | intersectar | 0.00003172286 | 0.00003214409 | 4.21e-7 | 1.31e-2 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-95 | 2 | intersectar | 0.00006756149 | 0.00006822178 | 6.60e-7 | 9.68e-3 | divergente |
| caso/contato-quase-coincidente-no-intersectar/lamina-96 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-97 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia sem nenhuma face (casca vazia); é defeito do cálculo, não da receita, e nada foi alterado |
| caso/contato-quase-coincidente-no-intersectar/lamina-98 | 2 | intersectar | - | - | - | - | recusada: o resultado sairia aberto ou não-manifold: 0 aresta(s) dirigida(s) sem par, 1 vértice(s) com vínculo que não é um laço só, o primeiro em (-500, 0, -500) mm; é defeito do cálculo, não da receita, e nad |
| caso/contato-quase-coincidente-no-intersectar/lamina-99 | 2 | intersectar | 0.00003083831 | 0.00003035838 | 4.80e-7 | 1.58e-2 | divergente |
| caso/parede-abaixo-de-15-um-no-subtrair/parede-100um | 2 | subtrair | 0.0003999600 | 0.0004005031 | 5.43e-7 | 1.36e-3 | divergente |
| caso/parede-abaixo-de-15-um-no-subtrair/parede-30um | 2 | subtrair | 0.0001199964 | 0.0001182521 | 1.74e-6 | 1.48e-2 | divergente |
| caso/parede-abaixo-de-15-um-no-subtrair/parede-15um | 2 | subtrair | 0.00005999910 | 0.00006103422 | 1.04e-6 | 1.70e-2 | divergente |
| caso/parede-abaixo-de-15-um-no-subtrair/parede-10um | 2 | subtrair | 0.00001999990 | 0.00003814661 | 1.81e-5 | 4.76e-1 | divergente |
| caso/parede-abaixo-de-15-um-no-subtrair/parede-5um | 2 | subtrair | 0.000009999975 | 0.00001907340 | 9.07e-6 | 4.76e-1 | divergente |

## furgao-realista (modo --final)

| furgao-realista | 434 | subtrair | 0.0003391312 | 0.0003391299 | 1.31e-9 | 3.87e-6 | divergente |
| furgao-realista | 438 | subtrair | 0.05896686 | 0.05896678 | 7.86e-8 | 1.33e-6 | divergente |
| furgao-realista | 443 | subtrair | 0.0006496793 | 0.0006496634 | 1.60e-8 | 2.46e-5 | divergente |
| furgao-realista | 473 | subtrair | 0.0003391312 | 0.0003391299 | 1.31e-9 | 3.87e-6 | divergente |
| furgao-realista | 477 | subtrair | 0.05896686 | 0.05896678 | 7.86e-8 | 1.33e-6 | divergente |
| furgao-realista | 482 | subtrair | 0.0006496793 | 0.0006496634 | 1.60e-8 | 2.46e-5 | divergente |
| furgao-realista | 516 | subtrair | 0.0003391312 | 0.0003391299 | 1.31e-9 | 3.87e-6 | divergente |
| furgao-realista | 520 | subtrair | 0.05896686 | 0.05896678 | 7.86e-8 | 1.33e-6 | divergente |
| furgao-realista | 525 | subtrair | 0.0006496793 | 0.0006496634 | 1.60e-8 | 2.46e-5 | divergente |
| furgao-realista | 555 | subtrair | 0.0003391312 | 0.0003391299 | 1.31e-9 | 3.87e-6 | divergente |
| furgao-realista | 559 | subtrair | 0.05896686 | 0.05896678 | 7.86e-8 | 1.33e-6 | divergente |
| furgao-realista | 564 | subtrair | 0.0006496793 | 0.0006496634 | 1.60e-8 | 2.46e-5 | divergente |
| furgao-realista | 644 | intersectar | 0.00004948534 | 0.0001368055 | 8.73e-5 | 6.38e-1 | final-parcial: 10 de 86 faces do passo não existem mais no estado final |
| furgao-realista | 647 | subtrair | 0.0001686668 | 0.0004968108 | 3.28e-4 | 6.61e-1 | final-parcial: 32 de 100 faces do passo não existem mais no estado final |
| furgao-realista | 651 | intersectar | 0.0002860766 | 0.0002860773 | 7.19e-10 | 2.51e-6 | divergente |
| furgao-realista | 654 | subtrair | 0.004536960 | 0.005603909 | 1.07e-3 | 1.90e-1 | divergente |
| furgao-realista | 657 | subtrair | 0.004996907 | 0.005194936 | 1.98e-4 | 3.81e-2 | divergente |
| furgao-realista | 660 | unir | 0.0004670777 | 0.0004792098 | 1.21e-5 | 2.53e-2 | final-parcial: 20 de 496 faces do passo não existem mais no estado final |
| furgao-realista | 661 | unir | 0.005413061 | 0.005651509 | 2.38e-4 | 4.22e-2 | final-parcial: 19 de 981 faces do passo não existem mais no estado final |
| furgao-realista | 666 | unir | 0.006093733 | 0.006093730 | 3.13e-9 | 5.13e-7 | ok |
| furgao-realista | 693 | intersectar | 0.00005068424 | 0.0001368055 | 8.61e-5 | 6.30e-1 | final-parcial: 8 de 86 faces do passo não existem mais no estado final |
| furgao-realista | 696 | subtrair | 0.0001543161 | 0.0004968108 | 3.42e-4 | 6.89e-1 | final-parcial: 30 de 96 faces do passo não existem mais no estado final |
| furgao-realista | 700 | intersectar | 0.0002860766 | 0.0002860773 | 7.17e-10 | 2.51e-6 | divergente |
| furgao-realista | 703 | subtrair | 0.004538299 | 0.005603909 | 1.07e-3 | 1.90e-1 | divergente |
| furgao-realista | 706 | subtrair | 0.004998245 | 0.005194936 | 1.97e-4 | 3.79e-2 | divergente |
| furgao-realista | 709 | unir | 0.0004671609 | 0.0004792098 | 1.20e-5 | 2.51e-2 | final-parcial: 19 de 496 faces do passo não existem mais no estado final |
| furgao-realista | 710 | unir | 0.005413611 | 0.005651509 | 2.38e-4 | 4.21e-2 | final-parcial: 17 de 985 faces do passo não existem mais no estado final |
| furgao-realista | 715 | unir | 0.006093732 | 0.006093732 | 5.53e-10 | 9.08e-8 | ok |

## sedan-chassi-e-lataria/carroceria (modo --final)

| sedan-chassi-e-lataria/carroceria | 13 | subtrair | 0.007900585 | 0.007900856 | 2.71e-7 | 3.43e-5 | divergente |
| sedan-chassi-e-lataria/carroceria | 66 | intersectar | 0.0007844725 | 4.732696 | 4.73e+0 | 1.00e+0 | final-parcial: 57 de 64 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 69 | intersectar | 0.000000 | 1.730756 | 1.73e+0 | 1.00e+0 | final-parcial: 11 de 11 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 70 | unir | 0.0007844725 | 6.120634 | 6.12e+0 | 1.00e+0 | final-parcial: 70 de 77 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 75 | intersectar | 3.921347e-21 | 4.674169 | 4.67e+0 | 1.00e+0 | final-parcial: 65 de 66 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 78 | intersectar | 0.000000 | 1.690671 | 1.69e+0 | 1.00e+0 | final-parcial: 10 de 11 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 79 | unir | 0.000002669784 | 6.052909 | 6.05e+0 | 1.00e+0 | final-parcial: 76 de 79 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 84 | intersectar | 0.000004920327 | 4.740041 | 4.74e+0 | 1.00e+0 | final-parcial: 59 de 62 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 87 | intersectar | 0.000000 | 1.735808 | 1.74e+0 | 1.00e+0 | final-parcial: 11 de 11 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 88 | unir | 0.000004920327 | 6.129117 | 6.13e+0 | 1.00e+0 | final-parcial: 72 de 75 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 92 | unir | 0.008588063 | 0.008591172 | 3.11e-6 | 3.62e-4 | divergente |
| sedan-chassi-e-lataria/carroceria | 100 | intersectar | 0.03430943 | 0.03430805 | 1.38e-6 | 4.01e-5 | divergente |
| sedan-chassi-e-lataria/carroceria | 105 | intersectar | 0.03430943 | 0.03430805 | 1.38e-6 | 4.01e-5 | divergente |
| sedan-chassi-e-lataria/carroceria | 118 | intersectar | 0.001681043 | 0.001940318 | 2.59e-4 | 1.34e-1 | final-parcial: 4 de 32 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 123 | intersectar | 0.01775562 | 0.02730938 | 9.55e-3 | 3.50e-1 | final-parcial: 3 de 18 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 129 | unir | 0.009277453 | 0.01991789 | 1.06e-2 | 5.34e-1 | final-parcial: 5 de 20 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 130 | intersectar | 0.01289417 | 0.01487801 | 1.98e-3 | 1.33e-1 | final-parcial: 5 de 31 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 135 | intersectar | 0.001740994 | 0.003458230 | 1.72e-3 | 4.97e-1 | final-parcial: 8 de 18 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 140 | intersectar | 0.003015264 | 0.004734392 | 1.72e-3 | 3.63e-1 | final-parcial: 6 de 18 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 145 | intersectar | 0.008064181 | 0.008790338 | 7.26e-4 | 8.26e-2 | divergente |
| sedan-chassi-e-lataria/carroceria | 150 | intersectar | 0.002152434 | 0.003815697 | 1.66e-3 | 4.36e-1 | final-parcial: 5 de 18 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 155 | intersectar | 0.004272947 | 0.007940963 | 3.67e-3 | 4.62e-1 | final-parcial: 6 de 15 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 161 | unir | 0.004618212 | 0.01804704 | 1.34e-2 | 7.44e-1 | final-parcial: 3 de 14 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 162 | intersectar | 0.004742447 | 0.008817089 | 4.07e-3 | 4.62e-1 | final-parcial: 7 de 21 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 164 | intersectar | 0.0001660415 | 0.0005442987 | 3.78e-4 | 6.95e-1 | final-parcial: 5 de 11 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 165 | unir | 0.006003308 | 0.009328519 | 3.33e-3 | 3.56e-1 | final-parcial: 12 de 38 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 170 | intersectar | 0.004611291 | 0.007116634 | 2.51e-3 | 3.52e-1 | final-parcial: 3 de 13 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 178 | intersectar | 0.001659406 | 0.001659799 | 3.93e-7 | 2.37e-4 | divergente |
| sedan-chassi-e-lataria/carroceria | 182 | intersectar | 0.001613375 | 0.001613729 | 3.54e-7 | 2.19e-4 | divergente |
| sedan-chassi-e-lataria/carroceria | 192 | intersectar | 0.008290902 | 0.008790338 | 4.99e-4 | 5.68e-2 | divergente |
| sedan-chassi-e-lataria/carroceria | 197 | intersectar | 0.002192465 | 0.003815697 | 1.62e-3 | 4.25e-1 | final-parcial: 5 de 19 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 202 | intersectar | 0.004348111 | 0.007940963 | 3.59e-3 | 4.52e-1 | final-parcial: 5 de 14 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 208 | unir | 0.005130776 | 0.01804704 | 1.29e-2 | 7.16e-1 | final-parcial: 4 de 17 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 209 | intersectar | 0.005246293 | 0.008817089 | 3.57e-3 | 4.05e-1 | final-parcial: 8 de 24 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 211 | intersectar | 0.0001015923 | 0.0005442987 | 4.43e-4 | 8.13e-1 | final-parcial: 5 de 11 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 212 | unir | 0.005941828 | 0.009328519 | 3.39e-3 | 3.63e-1 | final-parcial: 12 de 41 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 217 | intersectar | 0.004616610 | 0.007116634 | 2.50e-3 | 3.51e-1 | final-parcial: 3 de 13 faces do passo não existem mais no estado final |
| sedan-chassi-e-lataria/carroceria | 225 | intersectar | 0.001659406 | 0.001659799 | 3.93e-7 | 2.37e-4 | divergente |
| sedan-chassi-e-lataria/carroceria | 229 | intersectar | 0.001613375 | 0.001613729 | 3.54e-7 | 2.19e-4 | divergente |
| sedan-chassi-e-lataria/carroceria | 290 | unir | 0.0001950897 | 0.0001950311 | 5.86e-8 | 3.00e-4 | divergente |
