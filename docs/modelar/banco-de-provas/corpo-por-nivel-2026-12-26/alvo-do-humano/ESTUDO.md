# O alvo do humano: de "boneco de tubos" a medidas

Estudo de 2026-12-29 para a fatia 10 do plano do corpo por nível. Nada foi modelado e nenhum arquivo versionado mudou. As medidas de hoje saem dos vértices dos quatro corpos sem roupa gravados em `../corpo-reprovado/` (magro, médio, forte e pesado, de perto, 3.244 triângulos), em repouso, com o eixo dos ossos em z = 0 e a frente em +z. `alvo.json` traz as mesmas tabelas em dados. Para refazer as medidas, de dentro desta pasta: `node mede.mjs medidas.json` e `node mede2.mjs medidas2.json`. Os roteiros que montaram este arquivo e o `alvo.json` não foram guardados.

## Como foi medido

Cada nível do tronco e da perna é o corte das faces por um plano horizontal, e o braço é cortado por planos perpendiculares ao osso. A circunferência é o perímetro do casco convexo do corte, que é o que uma fita mede. As faces do braço saem do corte do tronco pelo osso de maior peso dos vértices. A largura nos deltoides e a altura da ponta dos dedos foram medidas com os braços girados 45 graus até a vertical pelo próprio motor de deformação. O volume é o da malha fechada, e a massa usa 1,05 kg por litro.

O queixo está em 1.574 mm: no perfil do meio do rosto, a pele passa de 67 para 92 mm à frente do eixo entre 1.572 e 1.576.

## A base e as fontes

O corpo de hoje representa um homem. A estatura de 1,80 m fica entre o 50º e o 95º percentil dos homens do ANSUR II (1.755 e 1.870) e acima do 99º das mulheres (1.781). A razão entre a largura nos deltoides e a do quadril é 1,65; a do homem medido é 1,48 e a da mulher, 1,27. O nome `neutro` em `perfis.js` não descreve o que a malha é.

As medidas-alvo vêm do ANSUR II (Gordon e outros, 2014, relatório NATICK/TR-15/007, 4.082 homens e 1.986 mulheres). A cópia do relatório no repositório técnico da defesa americana traz a declaração "Approved for public release; distribution is unlimited". A página da Penn State que hospeda os arquivos não declara licença. O estudo usou só percentis publicados (5º, 50º e 95º), lidos da tabela em https://ergoassessment.cam/ansur-2-data-explorer/, que cita o mesmo relatório; nenhum arquivo de dados foi baixado. O relatório em PDF não abriu nesta sessão (o servidor recusou uma cópia e a outra não carregou no tempo), então cada número precisa ser conferido contra a página da medida no relatório antes de virar recusa automática. A recomendação é citar o relatório como fonte e guardar no repositório só os percentis usados, com o nome da medida ao lado.

São militares, com peso mediano de 84,6 kg a 1,755 m, o que dá IMC 27,5. Por isso o médio não recebe a mediana deles. O alvo do médio é um homem de 1,80 m e 78 kg (IMC 24). Três contas levam a ele, e as três são suposição declarada: as medidas do 50º percentil são multiplicadas por 1,0256 para ir de 1,755 a 1,80 m; 78 kg a 1,80 m equivalem a 74,2 kg na estatura do ANSUR, a meio caminho entre o 5º e o 50º percentil de peso (64,4 e 84,6), e cada circunferência, largura e profundidade de parte mole vai a meio caminho entre o 5º e o 50º percentil dela; cabeça, mão, pé e alturas dos marcos ficam no 50º percentil.

O perfil de lado usa a distância das costas a um prumo encostado no ápice do tórax, medida em 584 pessoas sadias (https://air.unimi.it/handle/2434/776981): 39,9 ± 16,7 mm em C7, 21,4 ± 15,3 em T12, 39,9 ± 15,0 em L3 e 20,6 ± 17,0 em S2.

Onde não há medida publicada o texto diz suposição: joelho, cotovelo, braço solto contra flexionado, altura da cabeça do queixo ao topo, e quanto a nádega passa do plano do tórax.

## A crítica, afirmação por afirmação

| afirmação do crítico | o que a malha mede | veredito |
|---|---|---|
| cabeça pequena, 8,7 cabeças de altura | 8,0 cabeças: 225 mm do queixo ao topo, sem cabelo, contra 237 do alvo (7,6 cabeças). Crânio com 145 de largura contra 154 e 192 de comprimento contra 200 | confirma em parte: a cabeça é 5% pequena, e não 15% |
| ombros largos para tórax e quadril estreitos | largura nos deltoides 527 contra 496 do alvo (+31); quadril 319 contra 334 (−15); razão 1,65 contra 1,48. A largura do tórax no mamilo, 289, está no alvo (282) | confirma, e a causa maior é a profundidade: tórax 218 contra 238 e nádega 196 contra 231 |
| tronco sem cintura, peito nem crista do quadril | a cintura mais fina tem 274 de largura contra 319 do quadril, razão 0,86; no adulto medido a cintura no umbigo tem 0,94 da largura do quadril. O relevo do peito tem 10 mm. Entre 1.065 e 1.139 mm não há anel nem marco, e a crista fica em 1.088 | a cintura não se confirma, o corpo afina mais que o adulto medido; peito e crista se confirmam |
| perfil quase reto, sem curva da coluna nem nádega | as costas na cintura ficam 22 mm à frente do ápice do tórax, contra 40 ± 15; a nádega fica 7 mm à frente do ápice, quando deveria encostar no mesmo plano ou passar dele; a frente varia só de 93 a 115 mm do quadril ao peito | confirma |
| ombro em cabide, sem trapézio nem deltoide | a queda do alto do ombro é de 21 graus, contra 22 derivados do ANSUR. A linha é reta do pescoço até o braço, e a nuca na base do pescoço está 20 mm baixa (1.536 contra 1.556) | a inclinação não se confirma; a falta de quebra no acrômio e de volume do trapézio atrás se confirma |
| braço em cone, sem bíceps nem ventre do antebraço | do deltoide ao cotovelo a circunferência só desce: 349, 309, 295, 251, 248. O antebraço tem no máximo 259 contra 288, e a razão dele para o punho é 1,55 contra 1,66 | confirma |
| pulso fino demais | 167 contra 173, dentro da faixa de 166 a 181 | não se confirma; o que afina é o antebraço, e a mão é pequena |
| pernas em coluna | coxa alta 515 contra 593 (−78), coxa baixa 355 contra 393, razão coxa para panturrilha 1,41 contra 1,57; há um vão de 24 a 32 mm entre as coxas no alto. Panturrilha (365 contra 378) e tornozelo (220 contra 223) estão no alvo | confirma na coxa |
| magro e médio quase iguais | o magro tem todos os contornos de 10 a 17% menores e 47 litros contra 59, mas a razão entre cintura e tórax é a mesma (0,88 e 0,91) | confirma como forma: muda o tamanho por igual e não a distribuição |
| forte sem músculo | o forte tem 75 kg, a massa de uma pessoa média, e o braço dele também só afina do ombro ao cotovelo | confirma |
| pesado que é só barriga | cintura +48% contra +33% do alvo e profundidade da cintura +61% contra +42%; braço +13% contra +27%, pescoço +7% contra +17%, tornozelo +4% contra +17%. São 91 kg, IMC 28 | confirma |
| pescoço igual nos quatro | 358, 364, 389 e 389 mm; do 5º ao 95º percentil o pescoço vai de 369 a 454 na mesma estatura | confirma: magro e médio diferem 2%, forte e pesado são iguais |

O estudo achou quatro desvios que o crítico não apontou. O médio tem 59,5 litros, cerca de 62 kg, IMC 19; o magro tem IMC 15 e o pesado, 28, que é a mediana dos militares. Os quatro corpos estão uma compleição abaixo do nome. A mão tem 162 mm do punho à ponta contra 198 e 76 de largura contra 90. O pé tem 245 mm contra 278 e 94 de largura contra 105; as duas medidas são as da mulher mediana. Com o braço abaixado a ponta dos dedos fica a 737 mm do chão contra 671: o braço inteiro é 66 mm curto, 36 da mão e 29 dos ossos (a junta do ombro ao cotovelo tem 290 mm e a do cotovelo ao punho, 262, contra cerca de 307 e 274).

Nenhuma medida do repositório teria pego estes desvios: as que existem conferem volume, seção e cintura em relação ao repouso do próprio corpo, e nenhuma compara o repouso com a anatomia. As seis conferências do fim deste estudo são o que falta.

## Medidas-alvo

As alturas dos marcos, em mm do chão:

| marco | hoje | alvo | desvio | fonte |
|---|---|---|---|---|
| topo da cabeça | 1799 | 1800 | -1 | porte |
| olho | 1681 | 1682 | -1 | ANSUR II eye height |
| queixo | 1574 | 1563 | 11 | derivada, ver a cabeça |
| base do pescoço atrás (C7) | 1536 | 1556 | -20 | ANSUR II cervicale height; hoje é a borda de trás do anel gola |
| fúrcula do esterno | 1501 | 1474 | 27 | ANSUR II suprasternale height; hoje é a borda da frente do anel gola |
| alto do ombro no acrômio (x = 200) | 1469 | 1476 | -7 | ANSUR II acromial height |
| junta do ombro (osso) | 1450 | 1440 | 10 | suposição: 35 a 40 mm abaixo do acrômio |
| axila | 1380 | 1362 | 18 | ANSUR II axilla height |
| mamilo | não há | 1322 |  | ANSUR II chest height; hoje não há marco, e o relevo do peito está em 1330 |
| décima costela | não há | 1148 |  | ANSUR II tenth rib height |
| cintura mais fina | 1140 | 1140 | 0 | entre a décima costela e a crista; o anel cintura está em 1139 |
| crista ilíaca | não há | 1088 |  | ANSUR II iliocristale height; hoje não há marco |
| umbigo | não há | 1082 |  | ANSUR II waist height (omphalion) |
| trocânter | 930 | 922 | 8 | ANSUR II trochanterion height; hoje é o pivô do quadril |
| nádega mais saliente | 900 | 908 | -8 | ANSUR II buttock height |
| virilha | 850 | 867 | -17 | ANSUR II crotch height |
| punho, braço abaixado | 898 | 869 | 29 | ANSUR II wrist height; hoje é o pivô da mão com o braço na vertical |
| joelho | 505 | 504 | 1 | ANSUR II lateral femoral epicondyle height; hoje é o pivô |
| tornozelo | 80 | 75 | 5 | ANSUR II lateral malleolus height; hoje é o pivô |

Larguras, profundidades e circunferências, com os quatro corpos de hoje e o alvo do médio:

| medida | magro | médio | forte | pesado | alvo do médio | faixa | desvio do médio | fonte |
|---|---|---|---|---|---|---|---|---|
| cabeça, do queixo ao topo | 225 | 225 | 225 | 225 | 237 | 229 a 245 | -12 | derivada do ANSUR II (homem, 50º): olho ao topo 115 + mento-sélio 123 − 7 do sélio acima do olho = 231, vezes 1,0256; suposição nos 7 mm |
| estatura em cabeças | 8 | 8 | 8 | 8 | 7.59 | 7.3 a 7.9 | +0.41 | a mesma derivação |
| cabeça, largura do crânio acima da orelha | 145 | 145 | 145 | 145 | 154 | 150 a 160 | -9 | ANSUR II head breadth, homem 50º, sem escala (a cabeça quase não acompanha a estatura; suposição) |
| cabeça, comprimento da testa à nuca | 192 | 192 | 192 | 192 | 200 | 194 a 206 | -8 | ANSUR II head length, homem 50º |
| cabeça, circunferência | 559 | 559 | 559 | 559 | 574 | 560 a 590 | -15 | ANSUR II head circumference, homem 50º; a de hoje é o casco convexo no nível mais largo, com a orelha |
| pescoço, circunferência (1540 mm) | 358 | 364 | 389 | 389 | 387 | 370 a 405 | -23 | ANSUR II neck circumference |
| largura nos deltoides, braço abaixado | 515 | 527 | 545 | 539 | 496 | 485 a 525 | +31 | ANSUR II bideltoid breadth |
| tórax, largura no mamilo (1320 mm) | 260 | 289 | 333 | 347 | 282 | 275 a 310 | +7 | ANSUR II chest breadth |
| tórax, profundidade no mamilo (1320 mm) | 197 | 218 | 251 | 267 | 238 | 228 a 250 | -20 | ANSUR II chest depth |
| tórax, circunferência (1320 mm) | 735 | 815 | 939 | 992 | 1014 | 880 a 1020 | -199 | ANSUR II chest circumference; a fita dá 24% mais que a elipse da largura e da profundidade do próprio ANSUR, e a malha fechada nessas duas chega a cerca de 880 |
| cintura no umbigo, largura (1080 mm) | 247 | 284 | 292 | 380 | 306 | 292 a 318 | -22 | ANSUR II waist breadth |
| cintura no umbigo, profundidade (1080 mm) | 161 | 188 | 193 | 303 | 216 | 200 a 222 | -28 | ANSUR II waist depth |
| cintura no umbigo, circunferência (1080 mm) | 644 | 745 | 765 | 1101 | 874 | 840 a 900 | -129 | ANSUR II waist circumference (omphalion) |
| quadril, largura máxima (880 a 1000 mm) | 286 | 319 | 335 | 376 | 334 | 322 a 346 | -15 | ANSUR II hip breadth |
| nádega, profundidade (920 mm) | 165 | 196 | 207 | 260 | 231 | 218 a 240 | -35 | ANSUR II buttock depth |
| quadril, circunferência (920 mm) | 725 | 825 | 870 | 1016 | 983 | 930 a 1000 | -158 | ANSUR II buttock circumference |
| coxa alta, circunferência (820 mm) | 428 | 515 | 560 | 625 | 593 | 565 a 615 | -78 | ANSUR II thigh circumference |
| coxa baixa, circunferência (560 mm) | 309 | 355 | 396 | 393 | 393 | 378 a 405 | -38 | ANSUR II lower thigh circumference |
| joelho, circunferência mínima (460 a 520 mm) | 305 | 338 | 358 | 358 | 365 | 350 a 385 | -27 | suposição: o ANSUR II público não traz o joelho; fica entre a coxa baixa e a panturrilha |
| panturrilha, circunferência máxima | 317 | 365 | 416 | 409 | 378 | 365 a 392 | -13 | ANSUR II calf circumference |
| tornozelo, circunferência mínima | 206 | 220 | 229 | 229 | 223 | 212 a 232 | -3 | ANSUR II ankle circumference |
| braço no meio, circunferência (50% do osso) | 265 | 303 | 359 | 342 | 315 | 300 a 330 | -12 | ANSUR II biceps circumference, flexed, vezes 0,93 para o braço solto (suposição) |
| cotovelo, circunferência (100% do osso) | 221 | 245 | 270 | 265 | 268 | 258 a 280 | -23 | suposição: o ANSUR II público não traz o cotovelo |
| antebraço, circunferência máxima | 223 | 259 | 298 | 285 | 288 | 278 a 300 | -29 | ANSUR II forearm circumference, flexed, vezes 0,96 para o braço solto (suposição) |
| punho, circunferência (90% do antebraço) | 143 | 167 | 192 | 183 | 173 | 166 a 181 | -6 | ANSUR II wrist circumference |
| mão, comprimento do punho à ponta | 162 | 162 | 162 | 162 | 198 | 185 a 205 | -36 | ANSUR II hand length; a mão de hoje tem os dedos meio dobrados, o que tira até 8 mm |
| mão, largura na base dos dedos | 73 | 76 | 80 | 80 | 90 | 85 a 95 | -14 | ANSUR II hand breadth |
| pé, comprimento | 245 | 245 | 245 | 245 | 278 | 265 a 290 | -33 | ANSUR II foot length |
| pé, largura | 90 | 94 | 94 | 94 | 105 | 99 a 110 | -11 | ANSUR II foot breadth horizontal |
| ponta dos dedos ao chão, braço abaixado | 737 | 737 | 737 | 737 | 671 | 640 a 705 | +66 | ANSUR II, altura da ponta dos dedos em pé (tabela publicada) |
| queda do alto do ombro, de x = 80 a x = 200, em graus | 22 | 21 | 19 | 20 | 22 | 17 a 27 | -1 | derivada do ANSUR II: cervical 1556, acrômio 1476, comprimento do ombro 154, meia largura biacromial 213 e raio da base do pescoço 70 |
| flecha da lombar: costas em 1140 mm à frente do ápice do tórax | 23 | 22 | 36 | 17 | 36 | 25 a 55 | -14 | distância ao prumo em L3, 39,9 ± 15 mm, em 584 pessoas sadias |
| nádega atrás do ápice do tórax (negativo: à frente) | -13 | -7 | -16 | -7 | 8 | 0 a 25 | -15 | suposição: em pé contra a parede, nádega e escápula encostam |
| razão largura nos deltoides / largura do quadril | 1.8 | 1.65 | 1.63 | 1.43 | 1.48 | 1.42 a 1.56 | +0.17 | ANSUR II, homem: 1,48 no 50º percentil, 1,49 no 5º e 1,47 no 95º |
| razão coxa alta / panturrilha | 1.35 | 1.41 | 1.35 | 1.53 | 1.57 | 1.48 a 1.66 | -0.16 | ANSUR II, homem: 1,59 no 50º percentil, 1,54 no 5º e 1,63 no 95º |
| razão antebraço máximo / punho | 1.56 | 1.55 | 1.55 | 1.56 | 1.66 | 1.58 a 1.78 | -0.11 | ANSUR II, homem: 1,76 no 50º percentil com o antebraço flexionado, vezes 0,96 |

O perfil de lado, em mm do eixo dos ossos (negativo para trás). Os níveis são os do médio:

| nível | atrás hoje | atrás alvo | frente hoje | frente alvo | fonte |
|---|---|---|---|---|---|
| nuca (1540) | -57 | -62 | 56 | 58 | atrás: 40 ± 17 mm à frente do prumo do ápice do tórax em C7 (584 pessoas sadias, air.unimi.it/handle/2434/776981); a frente fecha a circunferência do pescoço |
| ápice do tórax (1380) | -110 | -112 | 113 | 124 | referência do prumo; fica como está |
| mamilo (1320) | -106 | -108 | 112 | 128 | profundidade do tórax do ANSUR II, 238 no médio |
| costela baixa, T12 (1220) | -94 | -90 | 100 | 116 | atrás: 21 ± 15 mm à frente do prumo em T12 (mesmo estudo) |
| cintura, L3 (1140) | -88 | -76 | 95 | 116 | atrás: 40 ± 15 mm à frente do prumo em L3 (mesmo estudo), com 4 a 6 mm de músculo ao lado do sulco |
| umbigo (1080) | -91 | -82 | 97 | 124 | profundidade da cintura do ANSUR II, 211 no médio; ficou em 206 para a barriga não passar do peito (suposição) |
| sacro, S2 (1000) | -97 | -100 | 97 | 108 | atrás: 21 ± 17 mm à frente do prumo em S2 (mesmo estudo); fica como está |
| nádega (900) | -103 | -120 | 93 | 105 | profundidade da nádega do ANSUR II, 231 no médio; a nádega encosta no mesmo plano do ápice do tórax ou passa dele (prova da parede; suposição nos 8 mm além) |

O que o perfil pede é pouco em cada ponto e tudo na mesma direção: barriga e peito de 11 a 27 mm para a frente, a lombar 12 mm para a frente e a nádega 17 mm para trás. A curva em S passa de 22 para 36 mm na lombar. Os membros no perfil: a coxa ganha na frente (86 contra 74 no meio), a panturrilha atrás (76 contra 72), o bíceps na frente (54 contra 48).

### Homem e mulher

| medida | homem 50º | mulher 50º | razão na mesma estatura |
|---|---|---|---|
| estatura | 1755 | 1626 | 1 |
| pescoco | 395 | 328 | 0.896 |
| basePescoco | 433 | 370 | 0.922 |
| bideltoide | 509 | 450 | 0.954 |
| biacromial | 415 | 365 | 0.949 |
| toraxCirc | 1056 | 940 | 0.961 |
| toraxProf | 253 | 245 | 1.045 |
| toraxLarg | 289 | 268 | 1.001 |
| cinturaCirc | 937 | 852 | 0.981 |
| cinturaProf | 234 | 209 | 0.964 |
| cinturaLarg | 325 | 298 | 0.99 |
| quadrilCirc | 1017 | 1018 | 1.08 |
| quadrilLarg | 344 | 353 | 1.108 |
| nadegaProf | 246 | 231 | 1.014 |
| coxa | 624 | 613 | 1.06 |
| coxaBaixa | 408 | 398 | 1.053 |
| panturrilha | 392 | 372 | 1.024 |
| tornozelo | 228 | 215 | 1.018 |
| bicepsFlexionado | 357 | 304 | 0.919 |
| antebracoFlexionado | 310 | 263 | 0.916 |
| punho | 176 | 154 | 0.944 |
| cabecaCirc | 574 | 560 | 1.053 |
| cabecaComp | 200 | 190 | 1.025 |
| cabecaLarg | 154 | 147 | 1.03 |
| maoComp | 193 | 180 | 1.007 |
| maoLarg | 88 | 78 | 0.957 |
| peComp | 271 | 246 | 0.98 |
| peLarg | 102 | 93 | 0.984 |

A última coluna diz quanto a mulher difere do homem se os dois tivessem a mesma estatura. O quadril é 11% mais largo e 8% maior em circunferência, a coxa 6% maior, os ombros 5% mais estreitos, o braço e o antebraço 8% mais finos, o pescoço 10% mais fino, a cintura 2% menor e o tórax 4,5% mais fundo por causa do busto. A razão dos deltoides para o quadril cai de 1,48 para 1,27.

A recomendação é que a base seja o homem, declarado como tal, e que a mulher seja uma camada da ficha com a mesma forma da compleição nova (um fator por anel para a largura, outro para a frente e outro para trás), mais o relevo do busto. A camada tem um limite que precisa ficar escrito: a distância entre as juntas dos ombros (380 mm) e a entre as dos quadris (190 mm) são do esqueleto, que é o mesmo dos clipes, e a mulher mediana tem 1,63 m. A mulher em proporção inteira pede um porte próprio, com esqueleto e clipes dele, e isso é decisão de plano.

## As quatro compleições

Fator de cada medida contra o médio. O alvo do magro é o 5º percentil e o do pesado é o 95º, os dois contra o médio definido acima; o forte não tem fonte e é suposição. A coluna do soldado mediano é o 50º percentil, e serve de piso para o forte nos membros e no tórax.

| região | magro hoje | magro alvo | forte hoje | forte alvo | pesado hoje | pesado alvo | soldado mediano |
|---|---|---|---|---|---|---|---|
| pescoço | 0.98 | 0.95 | 1.07 | 1.1 | 1.07 | 1.17 | 1.05 |
| largura nos deltoides | 0.98 | 0.95 | 1.03 | 1.08 | 1.02 | 1.17 | 1.05 |
| tórax, largura | 0.9 | 0.95 | 1.15 | 1.08 | 1.2 | 1.16 | 1.05 |
| tórax, profundidade | 0.9 | 0.91 | 1.15 | 1.1 | 1.22 | 1.28 | 1.09 |
| tórax, circunferência | 0.9 | 0.93 | 1.15 | 1.12 | 1.22 | 1.22 | 1.07 |
| cintura, largura | 0.87 | 0.91 | 1.03 | 1.03 | 1.34 | 1.29 | 1.09 |
| cintura, profundidade | 0.86 | 0.89 | 1.03 | 1.02 | 1.61 | 1.42 | 1.11 |
| cintura, circunferência | 0.86 | 0.9 | 1.03 | 1.03 | 1.48 | 1.33 | 1.1 |
| quadril, largura | 0.9 | 0.94 | 1.05 | 1.03 | 1.18 | 1.19 | 1.06 |
| nádega, profundidade | 0.84 | 0.91 | 1.06 | 1.08 | 1.33 | 1.29 | 1.09 |
| quadril, circunferência | 0.88 | 0.94 | 1.05 | 1.05 | 1.23 | 1.2 | 1.06 |
| coxa alta | 0.83 | 0.92 | 1.09 | 1.12 | 1.21 | 1.25 | 1.08 |
| coxa baixa | 0.87 | 0.94 | 1.12 | 1.08 | 1.11 | 1.21 | 1.06 |
| panturrilha | 0.87 | 0.94 | 1.14 | 1.08 | 1.12 | 1.2 | 1.06 |
| tornozelo | 0.94 | 0.95 | 1.04 | 1.02 | 1.04 | 1.17 | 1.05 |
| braço | 0.87 | 0.92 | 1.18 | 1.18 | 1.13 | 1.27 | 1.08 |
| antebraço | 0.86 | 0.94 | 1.15 | 1.12 | 1.1 | 1.19 | 1.06 |
| punho | 0.86 | 0.96 | 1.15 | 1.03 | 1.1 | 1.13 | 1.04 |

A leitura da tabela é que a gordura não cresce por igual. No pesado a cintura cresce 42% em profundidade e 29% em largura, o tórax 28% e 16%, a nádega 29% em profundidade e o quadril 19% em largura, e o punho só 13%. O volume vai para a frente da barriga, para trás na nádega e para os lados nos flancos. No magro vale o inverso, com a profundidade caindo mais que a largura. Estes percentis incluem gente mais alta e mais baixa, então exageram um pouco a variação na mesma estatura, e são o teto de cada lado.

O forte fica como suposição: tórax +12%, braço +18%, antebraço +12%, coxa +12%, panturrilha +8%, pescoço +10%, deltoides +8%, com a cintura em +3%. A massa do músculo vai para o lado no deltoide e no grande dorsal, para a frente no peitoral, no bíceps e na coxa, e para trás no tríceps, na nádega e na panturrilha.

As massas que resultam, para conferir pelo volume: magro 63 kg (IMC 19,5), médio 78 (24), forte 88 (27) e pesado 105 a 115 (32 a 35). Hoje são 50, 62, 75 e 91.

## A tabela para quem vai modelar

As meias medidas são as do gerador: `largura` para o lado, `frente` e `tras` no sentido de z no tronco e na perna e, no braço em A, na direção em que o cotovelo dobra. `quina` é o expoente do contorno. A circunferência das duas colunas é a do contorno teórico do anel, pela mesma conta, e bate com a malha em 1% (cintura: 725 contra 721 medidos).

| tubo | anel | onde | hoje l/f/t (quina) circ | alvo l/f/t (quina) circ | muda l/f/t | como | fonte | nota |
|---|---|---|---|---|---|---|---|---|
| tronco | virilha | y 904 | 150/92/112 (2) 799 | 160/103/118 (2.5) 891 | 10/11/6 | mover pontos; o contorno tronco-coxa precisa de âncora neste anel | largura do quadril e profundidade da nádega do ANSUR II | a divisão das pernas soma 9 mm à largura; a nádega chega a −120 com o relevo do glúteo, que passa de 14 para 18 mm |
| tronco | quadril | y 984 | 153/96/114 (2) 818 | 160/108/114 (2.3) 880 | 7/12/0 | mover pontos; o contorno tronco-coxa precisa de âncora neste anel | entre o quadril e a cintura do ANSUR II | atrás a pele fica em −100, como hoje |
| tronco | cos | y 1044 | 146/94/96 (2) 766 | 156/116/88 (2.3) 841 | 10/22/-8 | mover pontos; o contorno tronco-coxa precisa de âncora neste anel | interpolado entre os vizinhos | só existe de perto |
| tronco | barra-da-camisa | y 1065 | 140/98/96 (2) 751 | 155/124/82 (2.4) 847 | 15/26/-14 | mover pontos; o contorno tronco-coxa precisa de âncora neste anel | cintura no umbigo do ANSUR II (largura 306, profundidade 211, circunferência 874 no médio) | o umbigo e a crista ficam 17 a 23 mm acima deste anel |
| tronco | cintura | y 1139 | 137/95/88 (2) 725 | 148/116/76 (2.3) 796 | 11/21/-12 | mover pontos; o contorno tronco-coxa precisa de âncora neste anel | flecha da lombar de 40 ± 15 mm; largura um pouco abaixo da do umbigo (suposição) |  |
| tronco | costela | y 1226 | 144/100/94 (2) 764 | 150/116/90 (2.4) 829 | 6/16/-4 | mover pontos; o contorno tronco-coxa precisa de âncora neste anel | prumo em T12; largura do tórax do ANSUR II |  |
| tronco | peito-baixo | y 1293 | 154/110/104 (2) 827 | 152/124/104 (2.5) 874 | -2/14/0 | mover pontos | profundidade do tórax do ANSUR II | só existe de perto; o relevo do peitoral soma 10 mm na frente em 1330 |
| tronco | axila | y 1360 | 160/114/110 (2.3) 883 | 166/122/112 (2.6) 938 | 6/8/2 | mover pontos | largura do tórax do ANSUR II mais o grande dorsal (suposição nos 6 mm) | é anel da cava do ombro |
| tronco | peito-alto | y 1419 | 152/103/110 (2.3) 839 | 156/108/112 (2.3) 863 | 4/5/2 | mover pontos | interpolado | a cava do ombro o consome |
| tronco | alto-do-ombro | y 1488 | 116/72/92 (2) 627 | 116/72/92 (2) 627 | 0/0/0 | fica | a queda do ombro medida, 21 graus, está na faixa da derivada do ANSUR II, 22 | é anel da cava do ombro |
| tronco | gola | y 1518 | 74/50/66 (2) 417 | 80/54/68 (2) 445 | 6/4/2 | mover pontos: `empina` de −12 para −30, para a frente descer a 1480 e a nuca subir a 1550 | base do pescoço do ANSUR II (425 no médio); fúrcula em 1474 e C7 em 1556 |  |
| tronco | pescoco | y 1560 | 56/48/60 (2) 346 | 62/52/58 (2) 368 | 6/4/-2 | mover pontos; a largura vem de `pescoco.largura` da cabeça, hoje 100 | circunferência do pescoço do ANSUR II, 387 no médio | o deslocamento de 6 mm para a frente fica |
| braco | ombro | 6 mm da junta | 50/57/59 (2) 340 | 50/57/59 (2) 340 | 0/0/0 | fica | largura nos deltoides já está 27 mm acima do alvo | o raio deste anel é a unidade da cava |
| braco | deltoide | 78 mm | 54/56/58 (2) 349 | 54/55/57 (2) 346 | 0/-1/-1 | mover pontos | o maior contorno do braço fica no deltoide |  |
| braco | boca-da-manga | 136 mm | 48/50/51 (2) 309 | 47/50/50 (2) 305 | -1/0/-1 | mover pontos | a inserção do deltoide é o ponto mais fino entre ele e o bíceps (suposição de forma) |  |
| braco | barra-da-manga | 180 mm | 46/48/48 (2) 295 | 47/54/50 (2) 311 | 1/6/2 | mover pontos | bíceps do ANSUR II: 338 flexionado no médio, 315 solto |  |
| braco | braco-baixo | 232 mm | 39/41/41 (2) 251 | 42/45/44 (2) 272 | 3/4/3 | mover pontos | interpolado entre o bíceps e o cotovelo |  |
| braco | cotovelo-alto | 275 mm | 38/41/41 (2) 248 | 44/40/43 (2) 269 | 6/-1/2 | mover pontos | suposição: o cotovelo é mais largo no eixo da dobra que de frente para trás | mexe na dobra do cotovelo, que já recusa fichas a 130 graus |
| braco | cotovelo-baixo | 14 mm do cotovelo | 38/41/41 (2) 248 | 44/41/42 (2) 269 | 6/0/1 | mover pontos | a mesma suposição |  |
| braco | antebraco | 52 mm | 41/43/42 (2) 262 | 47/45/43 (2) 286 | 6/2/1 | mover pontos | antebraço do ANSUR II: 300 flexionado no médio, 288 solto |  |
| braco | antebraco-meio | 144 mm | 34/38/37 (2) 225 | 39/39/38 (2) 243 | 5/1/1 | mover pontos | interpolado | só existe de perto |
| braco | punho | 236 mm | 24/30/29 (2) 169 | 23/32/31 (2) 172 | -1/2/2 | mover pontos | punho do ANSUR II, 173 no médio |  |
| perna | coxa-alta | y 862 | 75/86/100 (2) 529 | 82/93/102 (2.3) 580 | 7/7/2 | mover pontos, com `desloca` de −5 para −10; é âncora do contorno e unidade da dobra do quadril | coxa do ANSUR II, 593 no médio; as coxas se encostam no alto (suposição) |  |
| perna | coxa | y 794 | 75/85/92 (2) 515 | 80/92/96 (2) 548 | 5/7/4 | mover pontos, com `desloca` de −3 para −8 | interpolado | só existe de perto |
| perna | coxa-meio | y 675 | 68/74/76 (2) 450 | 76/86/80 (2) 500 | 8/12/4 | mover pontos | suposição: meio da coxa a 0,85 da coxa alta | só existe de perto |
| perna | coxa-baixa | y 577 | 57/61/60 (2) 369 | 62/64/62 (2) 393 | 5/3/2 | mover pontos | coxa baixa do ANSUR II, 393 no médio |  |
| perna | joelho-alto | y 535 | 53/59/54 (2) 344 | 55/60/55 (2) 354 | 2/1/1 | mover pontos, 2 mm; os quatro anéis do joelho mudam juntos | suposição | junta consertada |
| perna | abaixo-do-joelho | y 433 | 53/51/62 (2) 344 | 55/52/64 (2) 355 | 2/1/2 | mover pontos | interpolado | só existe de perto |
| perna | panturrilha | y 352 | 57/50/72 (2) 372 | 59/50/76 (2) 384 | 2/0/4 | mover pontos | panturrilha do ANSUR II, 379 no médio |  |
| perna | canela | y 208 | 44/43/52 (2) 288 | 44/43/52 (2) 288 | 0/0/0 | fica | sem medida publicada neste nível | só existe de perto |
| perna | barra-da-calca | y 140 | 33/35/40 (2) 222 | 33/35/40 (2) 222 | 0/0/0 | fica | tornozelo do ANSUR II, 223 no médio; hoje 220 |  |

Dois avisos sobre a tabela. Do anel `costela` até a `coxa-baixa`, a posição final da pele não é a do anel: o contorno da passagem do tronco para a coxa (`contornoDo` em `manequim.mjs`) redesenha a frente, a diagonal, o lado e as costas por uma curva que passa só pelas âncoras. Atrás as âncoras são costela, cintura, virilha e coxa baixa, e por isso o anel `quadril` declara 114 mm e a pele fica em 100. Para a lombar e a nádega saírem como a tabela pede, a curva de trás precisa ganhar âncora no `quadril` e a da frente no `cos`. É mudança de dado, sem triângulo. O segundo aviso é que a circunferência do tórax do ANSUR (1.014 no médio) não fecha com a largura e a profundidade do próprio ANSUR: a elipse das duas dá 819, e a fita real passa por cima do grande dorsal e das escápulas. A malha fechada nas duas medidas chega a cerca de 880, e a conferência do tórax deve usar largura e profundidade, e não a fita.

### O que se resolve só movendo pontos

Todo o perfil de lado, a largura do quadril, a coxa, o antebraço, o cotovelo, o bíceps solto, o pescoço e a base dele, e a `quina` de 2 para 2,3 a 2,6 no tronco, que deixa a seção menos oval. Também sem triângulo: os relevos (`relevos` em `corpo-de-base.js`, hoje só peitoral e glúteo). Cabem relevos para o grande dorsal, o trapézio atrás, a escápula e a panturrilha de dentro, com raio de 90 mm para cima, porque a coluna de pontos do tronco tem 51 mm de passo no peito e nada menor que isso aparece.

A cabeça pede 5% a mais nos parâmetros de `CABECAS` (crânio 146 para 154 de largura, queixo 12 mm mais baixo). A mão pede a palma de 93 para cerca de 115 mm e 14 mm a mais de largura; o pé, 33 mm a mais no comprimento e 11 na largura. Mão e pé são mudança de dado, mas a mão foi aceita pela pessoa na fatia 7 e o pé é a base dos dedos da fatia 8, então os dois ficam como decisão dela.

### O que pede anel ou coluna novos

A conta dos triângulos não fecha antes de qualquer anel. O corpo de perto tem 3.244; com os dedos dos pés na versão melhor (304) vai a 3.548, 48 acima do teto de 3.500. Com a versão econômica dos dedos (140) sobram 116. Um anel no tronco custa 32 triângulos e um anel no membro custa 48, contando os dois lados. Metade da malha está onde a silhueta não se decide: cabeça 800, mãos 504 e pés 336, contra 469 no tronco inteiro e 480 nos dois braços.

Dois anéis valeriam o custo, nesta ordem. O primeiro é um anel no tronco em 1.095 mm, entre `barra-da-camisa` e `cintura`, para a crista do quadril e o flanco terem onde quebrar (32). O segundo é um anel na perna em cerca de 280 mm, onde o ventre da panturrilha acaba, porque entre 352 e 208 mm não há ponto nenhum (48, só de perto). A recomendação é fazer primeiro tudo o que é mover ponto e relevo, mostrar ao crítico, e só então decidir os anéis; se entrarem os dois com os dedos melhores, o teto passa a 3.630, e isso é decisão da pessoa.

Coluna nova no tronco não é recomendada. Passar de 16 para 18 lados custa pelo menos 44 triângulos e refaz as três emendas (a janela do braço nos lados 2 a 6, a divisão das pernas e a costura da cabeça), que são as juntas consertadas.

### O que o gerador não exprime hoje

A seção assimétrica entre frente e costas ele exprime, por `frente` e `tras`. O que falta é o seguinte.

A compleição multiplica largura, frente e trás do anel pelo mesmo fator de região (`tubosDa` em `ficha.js`). Gordura que vai para a frente e músculo que vai para um lado não cabem. O corpo sem roupa contorna isso com `cheia`, que soma milímetros só na frente de cinco âncoras e existe só em `tmp`. A faixa do fator na ficha vai de 0,75 a 1,3 e o degrau entre vizinhas é 0,35, e a profundidade da cintura do pesado pede 1,42. A proposta é a compleição virar dois eixos, gordura e músculo, cada um com uma tabela por anel de quanto soma na largura, na frente e atrás; os fatores de região de hoje continuam valendo para as fichas salvas.

A seção é igual dos dois lados do eixo do membro: há uma `largura` só. A coxa mais cheia por dentro, a panturrilha de dentro mais baixa que a de fora e o deltoide que só cresce para fora saem hoje por `desloca`, que move o anel inteiro. Uma `largura` para dentro e outra para fora resolveria, como já existe para frente e trás.

O anel é plano e perpendicular ao osso, inclinado só por `sobe`, `tomba` e `empina`. Linhas oblíquas do corpo (a borda de baixo do peitoral, o arco das costelas, a crista, a dobra da nádega) só aparecem onde um anel calha de passar, ou por relevo.

O sulco da coluna, o do esterno e o do meio da nádega não cabem em 16 lados com contorno convexo. Ficam para a pintura ou para o mapa de normais, fora desta fatia.

O esqueleto é o dos clipes. A junta do ombro está a 190 mm do meio, cerca de 10 mm além do que a largura biacromial do ANSUR sugere (suposição: a junta fica 32 mm para dentro da ponta do acrômio), e o braço é 29 mm curto nos ossos. Isso não muda sem mexer nos clipes e fica registrado como limite conhecido.

Homem e mulher não existem como escolha, e os quatro corpos têm a mesma cabeça e quase o mesmo pescoço, porque a cabeça é camada à parte e a largura do pescoço vem dela.

## O que quebra as juntas e a ordem segura

A mudança entra na base do corpo, de que todas as fichas salvas saem. As fichas guardam o sha256 da malha, e a prova `igual.mjs` (48 malhas iguais às do repositório) deixa de valer de propósito. A base nova precisa entrar como versão ou opção declarada, para o conteúdo salvo continuar reproduzível, e as fichas aprovadas voltam à pessoa.

O ombro é o mais sensível. A cava é desenhada em raios do primeiro anel do braço e apoiada nos anéis `axila` e `alto-do-ombro` do tronco, entre os lados 2 e 6. Mudar `ombro`, `deltoide`, `axila` ou `peito-alto` muda a cava, a manga medida de 15 a 90 mm do ombro (piso 0,68, três clipes com exceção) e o volume do ombro do pesado, que hoje passa com folga de 0,011. A tabela deixa o anel `ombro` como está por isso.

No pescoço a folga do volume é de 0,004 no magro e no pesado, e o teto do esticão da pele é 1,8. Engrossar o pescoço, inclinar a gola e baixar o queixo mexem nos dois.

No quadril, o peso entre a bacia e a coxa é dado pelo lugar do ponto em raios do anel `coxa-alta` (`DOBRA`), e o contorno passa pelas âncoras que a tabela muda. A `coxa-alta` de 75 para 82 e a nádega 17 mm para trás deslocam a zona de troca de peso; a pose agachada e os golpes são onde aparece.

No joelho, os quatro anéis têm peso por setor e quase não mudam na tabela (2 mm). O que muda é a inclinação da pele que chega a eles da coxa baixa, que pode trazer de volta o friso.

No tornozelo nada muda. Os três anéis do pé estão em milímetro absoluto, e alongar o pé move a ponta, a sola e o apoio dos clipes de andar; por isso o pé fica para a fatia 8.

O cotovelo não foi consertado e já recusa fichas pelo volume a 130 graus. Alargar os dois anéis dele muda a largura da troca de peso, que é proporcional ao raio; o efeito pode ser para melhor ou pior e só a medida diz.

A ordem recomendada vai do que não toca junta para o que toca, com uma coisa por vez e a bateria da pasta depois de cada uma (`node tres.mjs` com zero recusa, os 102 testes, `node roda-mj.mjs` com `node compara.mjs`, `node e-pisos.mjs`) e `node mede.mjs` desta pasta para ver a medida andar:

1. Guardar a linha de base: as tabelas de junta de hoje e `medidas.json`.
2. Meio do tronco, de `cos` a `peito-baixo`, com as duas âncoras novas do contorno: perfil de lado e larguras.
3. Bacia, nádega e coxa (`virilha`, `quadril`, `coxa-alta`, o anel da nádega, `coxa`, `coxa-meio`, `coxa-baixa`), e então reajustar a `DOBRA` se a medida do quadril pedir.
4. Perna abaixo do joelho e os 2 mm do joelho.
5. Braço do cotovelo para baixo, depois `braco-baixo`, `barra-da-manga`, `boca-da-manga` e `deltoide`.
6. Alto do tronco: `axila`, `peito-alto`, `gola` e pescoço, com os testes do ombro e do pescoço.
7. Relevos novos, que mexem em pontos perto do ombro e do quadril.
8. Cabeça 5% maior, e mão e pé se a pessoa decidir.
9. As compleições refeitas sobre o médio novo, e depois a camada da mulher.
10. Anéis novos, só se o crítico ainda apontar crista ou panturrilha.

## As conferências automáticas de forma

Seis, todas medidas no repouso e em razão, para valerem em qualquer porte. A faixa é a do adulto, e o zumbi avisa em vez de recusar, como na fatia 9.

| conferência | hoje (médio) | faixa | de onde vem a faixa |
|---|---|---|---|
| estatura dividida pela cabeça do queixo ao topo | 8,0 | 7,3 a 7,9 | derivada do ANSUR II, 7,6, mais ou menos 4% |
| largura nos deltoides, braço abaixado, dividida pela largura do quadril | 1,65 | 1,42 a 1,56 no homem; 1,20 a 1,34 na mulher | ANSUR II: 1,48 e 1,27 no 50º percentil |
| profundidade do tórax no mamilo dividida pela estatura | 0,121 | 0,125 a 0,155 | ANSUR II, homem: 0,128 no 5º percentil, 0,144 no 50º e 0,159 no 95º, cada um na própria estatura |
| flecha da lombar: costas na cintura à frente do ápice do tórax, em mm por 1,80 m | 22 | 25 a 55 | prumo em L3, 39,9 ± 15,0 mm |
| coxa alta dividida pela panturrilha | 1,41 | 1,48 a 1,66 | ANSUR II, homem: 1,54, 1,59 e 1,63 |
| massa pelo volume, em IMC, por compleição | 15, 19, 23, 28 | magro 18,5 a 20,5; médio 22,5 a 25; forte 25,5 a 28,5; pesado 30 a 36 | faixas de IMC e o peso do ANSUR II |

A largura do antebraço contra o punho (1,55 hoje, faixa 1,58 a 1,78) e a posição da nádega contra o ápice do tórax ficam como medidas do relatório, sem recusar, porque as faixas delas se apoiam em suposição. Nenhuma destas conferências aprova forma: elas recusam proporção fora do corpo humano, e quem aprova continua sendo a pessoa.

## Limites deste estudo

Os percentis foram lidos de uma tabela publicada por terceiro e não do relatório. O médio de IMC 24 e a regra do meio caminho são escolha deste estudo; se a pessoa preferir o médio na mediana dos militares, os alvos sobem pela coluna do soldado mediano da tabela das compleições. A escala por 1,0256 trata as larguras como proporcionais à estatura, o que exagera um pouco. O forte, o joelho e o cotovelo não têm fonte. As medidas de hoje são do corpo sem cabelo e sem roupa, de perto; a versão de longe não foi medida.
