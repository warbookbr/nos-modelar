# Faces finas do carro low poly

## A medida de partida

Medida em 2026-12-26, no commit a33b152a4: 60 pedidos por perfil, com comprimento, largura e altura sorteados a até 7% dos do perfil, arredondados a 10 mm. A conta é a de `node medir.mjs <perfis> 60`, nesta pasta, com o mesmo sorteio em cada perfil. Conta-se a face fina da carroceria, por `finas` (`procedural/familias/carro-lowpoly/medir-picape.js`).

| Perfil | Construídos | Com face fina | Pior carro | No tamanho do perfil |
|---|---|---|---|---|
| base | 60 | 60 | 2 | 2 |
| compacto | 60 | 1 | 1 | 0 |
| grande | 60 | 60 | 10 | 6 |
| alto | 60 | 34 | 5 | 0 |
| baixo | 51 | 51 | 6 | 1 |
| hatch | 54 | 54 | 5 | 4 |
| perua | 49 | 26 | 9 | 0 |
| picape | 60 | 30 | 6 | 0 |
| picape-estendida | 60 | 34 | 6 | 0 |
| picape-dupla | 60 | 33 | 6 | 0 |
| suv | 52 | 14 | 5 | 0 |
| suv-longo | 54 | 34 | 7 | 0 |
| suv-curto | 60 | 10 | 3 | 0 |
| van | 47 | 46 | 8 | 0 |
| van-furgao | 47 | 45 | 7 | 0 |
| minivan | 60 | 40 | 7 | 0 |
| conversivel | 55 | 23 | 4 | 0 |
| roadster | 28 | 8 | 2 | 0 |
| conversivel-compacto | 34 | 9 | 2 | 0 |
| total | 1.011 | 612 | 10 | |

## As tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
