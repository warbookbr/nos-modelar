# Tentativas: a ponta do para-choque longe do arco da roda

Plano: [a ponta do para-choque longe do arco](../../planos/2026-12-24-para-choque-perto-do-arco.md). A tira é a lataria entre o ponto mais largo do arco e a borda de dentro do para-choque, no comprimento, medida na malha.

| Carro | Tira de trás antes, em mm | Tira de trás depois | Tira da frente | Ponta de trás além da lanterna, depois |
| --- | --- | --- | --- | --- |
| `alto` | 173,0 | igual | 126,3 | 107 |
| `baixo` | 241,9 | igual | 46,9 | 102 |
| `base` | 179,8 | igual | 101,7 | 96 |
| `compacto` | 20,0 | 42,1 | 123,8 | 3 |
| `grande` | 352,2 | igual | 105,2 | 129 |
| `hatch` | 28,4 | 44,9 | 102,2 | 51 |
| `perua` | 308,1 | igual | 102,7 | 117 |
| hatch de 3.600 por 1.620 por 1.450 mm | 20,7 | 44,9 | 102,2 | 33 |

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A folga em linha reta da ponta ao arco mede a tira | a menor distância entre as duas bordas na malha | o hatch da prova dá 34,9 mm e a frente do `baixo` 46,9, porque atrás o para-choque fica acima do centro da roda; a medida esconde a lasca | descartada: a tira se mede no comprimento |
| Uma razão de 0,15 do raio do pneu serve a todos | os 292 extremos aceitos a partir dos sete perfis | o farol do `alto` com o menor balanço dianteiro fica com 9,7 mm de dobra, abaixo dos 10 que o teste pede | descartada |
| 0,145 do raio do pneu tira a lasca sem mexer nos perfis que já leem bem | os sete perfis, os 292 extremos e o hatch da prova | mudam só o `compacto` e o `hatch`; a frente do `baixo`, a mais curta que lê bem, tem 0,157; nenhum extremo abaixo de 0,145 | ficou |
| A ponta mais curta cabe em todo carro aceito | cerca de 198 mil pedidos aceitos, sorteados com semente fixa | com 0,15, 348 ficavam com a ponta ou o farol abaixo de 10 mm, alguns do avesso | recusa `para-choque-dobra-o-canto` (ponta de ao menos 30 mm) e `farol-cabe-na-frente` com a tira descontada: 0 |

Em seis dos 292 extremos a ponta de trás é menor que a volta da lanterna, os mesmos seis de antes, agora por uma diferença maior: `compacto` com `folgaDoArco` 0,25 (23 mm, era 1), `base` com `balancoDianteiro` 0,26 (26, era 1), `grande` com `entreEixos` 0,72 (33, era 6), `baixo` com `entreEixos` 0,72 (39, era 16), `alto` com `balancoDianteiro` 0,26 (60, era 26) e `hatch` com `comprimento` 2.720 (72, era 48).

Antes e depois, na mesma escala: [o hatch de 3.600 mm](prova-antes-e-depois.png), [o perfil `hatch`](hatch-antes-e-depois.png) e [o perfil `compacto`](compacto-antes-e-depois.png).

A vista [de perto](de-perto.png) dos dois perfis aprovados que mudaram foi levada à pessoa em 2026-12-24.

A resposta: "sim, aceito a nova ponta do para-choque e pode enviar" (por: brigsd, 2026-12-24), dada também aos tamanhos extremos em que a ponta fica mais curta que a lanterna.
