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
| A maior parte das faces finas é triangulação ruim de uma face plana | a melhor triangulação de cada face da união, sem mover vértice | 68 das 2.152 finas; só 19 dos 612 carros ficariam limpos; 2 finas sem conclusão | recusada: o resto vem de dois cantos do desenho a poucos milímetros um do outro, a parede de 10 mm do recorte do vidro de rampa em carro largo (cerca de 945), o vértice do arco junto da quina de baixo da lateral (cerca de 640), as linhas das portas (cerca de 200) e a tira do ombro no capô da van (68) |
| Engrossar a parede do recorte dos vidros basta | a espessura pela largura do carro, em todo pedido | 509 carros com fina, e 9 perfis sem fina mudaram | entrou só no carro que sai com fina |
| Alinhar os encontros no desenho basta | arco com a quina, dobra do capô e vidro | 298 carros com fina | entrou, com a limpeza da malha |
| Tirar os vértices colineares da malha inteira limpa o resto | `tirarColineares` sem marcar faces | criava faces finas novas | trocado por `desfazerFinas`, que só aceita o colapso que deixa menos finas |
| Só a limpeza da malha, com 3 mm de tolerância, dispensa o desenho | `desfazerFinas` a 3 mm, com o vidro grosso | 29 carros com fina | recusada: a superfície pode entortar até 3 mm, e as peças encostadas saem do desenho sem saber |
| Um plano do ombro pelo capô limpa a van | `cortesDoOmbro` pelo ponto do capô, para os dois lados | limpa conversível e minivan; na van deixa tira de 0,38 mm, com faces finas novas, e no ombro `duplo`, degrau de 3,34 mm | ficou só para dentro e no ombro de um chanfro |
| Dois acertos em sequência, escolhendo o melhor | o ombro alinhado a 0,05 mm e, se sobrar, sem ele a 1 mm | 3 carros com fina, mas reprovou `solido.test.mjs`, `ombro.test.mjs` e `van.test.mjs` | trocado por um acerto só |
| Um acerto só, com `desfazerFinas` a 0,6 mm | os 1.140 pedidos de `medir.mjs` | 6 carros com fina (2 conversíveis e 4 picapes de cabine dupla, 2 finas cada), de 612; nenhuma recusa nova; superfície até 2,06 mm; os 15 perfis sem fina iguais | ficou |

Os quatro perfis que mudaram estão no [antes e depois](antes-e-depois.png), com a mesma câmera. A superfície andou no máximo 0,32 mm no base, 1,24 no grande, 0,07 no hatch e 0,65 no baixo.

As seis que sobram: na picape de cabine dupla, a linha da cabine cruza o arco de trás a 1,1 a 1,7 mm de um vértice dele; num conversível, a tira do ombro com o capô tem 3,4 mm, além do alcance de 3 mm; no outro, a moldura do para-brisa.

A lição: a face fina vem quase sempre de dois cantos do desenho a poucos milímetros um do outro, e não da triangulação; alinhar os cantos no desenho, de onde as peças encostadas também saem, vem antes de limpar a malha.
