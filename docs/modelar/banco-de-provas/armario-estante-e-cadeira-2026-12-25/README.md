# Armário, estante e cadeira do jogo: linha de base

Medida da fatia 1 do [plano de armário, estante e cadeira](../../planos/2026-12-25-armario-estante-e-cadeira.md), em 2026-12-25, sobre os `.glb` do jogo no commit 7d30db5 dele. A tabela sai de `node docs/modelar/banco-de-provas/armario-estante-e-cadeira-2026-12-25/medir.mjs <pasta dos .glb>`, e cada peça foi também desenhada e olhada sem os objetos. O que está guardado no móvel ou em cima dele (livros, frascos, etiquetas, televisão) ficou fora da conta, pela lista `OBJETOS` do script.

As 38 peças da lista do plano foram confirmadas.

| Peça | Família | Largura × altura × profundidade (mm) | Triângulos | Partes |
| --- | --- | --- | --- | --- |
| `jp-armario-alto` | `armario` | 1350 × 700 × 348 | 60 | 5 |
| `jp-armarios` | `armario` | 1800 × 1900 × 500 | 372 | 31 |
| `jp-armario-correr` | `armario` | 1800 × 1900 × 750 | 484 | 19 |
| `jp-armario-cozinha` | `armario` | 800 × 1900 × 350 | 424 | 22 |
| `jp-armario-remedios` | `armario` | 900 × 1900 × 394 | 132 | 11 |
| `jp-armario-fraldas` | `armario` | 1000 × 1700 × 450 | 232 | 18 |
| `jp-arquivo` | `armario` | 1000 × 1400 × 400 | 472 | 18 |
| `jp-arquivo-moderno` | `armario` | 1000 × 1400 × 400 | 120 | 10 |
| `jp-criado` | `armario` | 400 × 500 × 400 | 228 | 11 |
| `jp-criado-hospital` | `armario` | 470 × 766 × 454 | 316 | 9 |
| `jp-criado-moderno` | `armario` | 440 × 460 × 386 | 68 | 3 |
| `jp-gavetas-cofre` | `armario` | 1600 × 1800 × 450 | 780 | 65 |
| `jp-gavetas-frias` | `armario` | 2400 × 2000 × 900 | 540 | 13 |
| `jp-gaveteiro-parafusos` | `armario` | 1400 × 1850 × 400 | 1044 | 87 |
| `jp-guarda-roupa` | `armario` | 1800 × 2000 × 600 | 536 | 18 |
| `jp-guarda-roupa-moderno` | `armario` | 1400 × 2000 × 550 | 84 | 7 |
| `jp-guarda-roupa-pequeno` | `armario` | 1400 × 2000 × 550 | 424 | 14 |
| `jp-sapateira` | `armario` | 950 × 1000 × 350 | 228 | 11 |
| `jp-tv-rack` | `armario` | 1150 × 420 × 400 | 188 | 13 |
| `jp-rack-moderno` | `armario` | 1150 × 305 × 400 | 60 | 5 |
| `jp-aparador-moderno` | `armario` | 1400 × 790 × 380 | 108 | 9 |
| `jp-aparador-cafe` | `armario` | 1800 × 2000 × 400 | 224 | 16 |
| `jp-estante-executiva` | `armario` | 1400 × 2100 × 400 | 108 | 9 |
| `jp-estante` | `estante` | 1200 × 1900 × 350 | 120 | 10 |
| `jp-estante-moderna` | `estante` | 1200 × 1900 × 350 | 120 | 10 |
| `jp-estante-garrafas` | `estante` | 1600 × 2000 × 400 | 96 | 8 |
| `jp-estante-lencois` | `estante` | 1600 × 2000 × 500 | 96 | 8 |
| `jp-estante-paes` | `estante` | 1600 × 1800 × 450 | 188 | 13 |
| `jp-prateleira` | `estante` | 1600 × 2000 × 400 | 200 | 14 |
| `jp-prateleira-baixa` | `estante` | 1200 × 1400 × 350 | 108 | 9 |
| `jp-prateleira-conservas` | `estante` | 1500 × 1850 × 380 | 84 | 7 |
| `jp-prateleira-metal` | `estante` | 1500 × 2000 × 500 | 96 | 8 |
| `jp-cadeira-escritorio` | `cadeira-giratoria` | 391 × 898 × 398 | 744 | 16 |
| `jp-cadeira-giratoria` | `cadeira-giratoria` | 459 × 943 × 447 | 1008 | 22 |
| `jp-cadeira-executiva` | `cadeira-giratoria` | 459 × 1123 × 447 | 1008 | 22 |
| `jp-banqueta` | `cadeira-giratoria` | 343 × 620 × 352 | 468 | 7 |
| `jp-cadeira` | `cadeira` | 400 × 900 × 400 | 440 | 11 |
| `jp-cadeira-cafe` | `cadeira` | 400 × 900 × 400 | 496 | 13 |

## A cadeira que já existe

A forma dos 5 perfis atuais da família `cadeira` não pode mudar. O hash de cada um, na aprovação mecânica da versão 1.2.0:

| Perfil | Hash |
| --- | --- |
| `cadeira-branca-de-madeira` | `sha256:ff711f346e68ca024a336a76757f57ea0fdd73d6585eb869c87e327aeeff5a66` |
| `cadeira-branca-simples` | `sha256:827415d084001d52cb244b4f164498f12bb4a0b3d8e984e363bd0d6b3882c046` |
| `cadeira-de-madeira` | `sha256:a5aef8a83b79bbb7bba381c286a85e24f84157fa8ab33eacda68933df32dec54` |
| `cadeira-rustica` | `sha256:087e60c3b3677068bdda4625efb8f3b361ec8fbe8e520627be1ac6179a32b81d` |
| `cadeira-trabalhada` | `sha256:16b762bbcc4845077e2f25fb088695fbd66ab756cc8f71a8e7a0af3844e657fb` |

## A conferência das receitas

`node docs/modelar/banco-de-provas/armario-estante-e-cadeira-2026-12-25/conferir.mjs <pasta dos .glb>` gera cada receita de `tools/fixtures/armario-estante-e-cadeira/` duas vezes e a compara com a peça do jogo de mesmo nome: medidas, triângulos, faces sem parte, vértices soltos, sha256 e o tom de cada material. A receita sem peça de mesmo nome é tratada como variante.
