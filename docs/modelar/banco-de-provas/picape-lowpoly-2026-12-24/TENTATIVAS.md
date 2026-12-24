# Tentativas: a picape low poly

Plano: [o gerador de carro low poly faz picape](../../planos/2026-12-24-picape-no-gerador-de-carro.md).

## Os desenhos de lado

Três cabines sobre a mesma frente, de 4.900 por 1.800 por 1.600 mm: simples, estendida e dupla. A pessoa respondeu: "os tres ficaram interessante, só a inclinação da coluna frontal que não ta acompanhando a linha da porta" (por: brigsd, 2026-12-24). A coluna, a linha da porta e a borda do vidro passaram à [mesma inclinação](esbocos-lateral.png).

Sobre a simples: "boa, agora só a A que a coluna traseira agora não ta boa, aque fica ao lado direito da porta, ela precisa ser reta nesse caso aonde ela só tem a porta" (por: brigsd, 2026-12-24). A coluna de trás da A passou a vertical, com largura constante, e a caçamba foi [desenhada de trás](esboco-a-cacamba.png): aberta, com piso, um volume sobre cada roda, tampa fixa e vidro na parede da cabine. Perguntada se aprovava a roda nova em desenho e, depois dela, a construção da A, seguida da B e da C, respondeu: "sim, desenha a roda nova e depois constrói a picape" (por: brigsd, 2026-12-24).

## As rodas

A pessoa perguntou: "essas rodas é só uma face frontal? Isola as rodas para ver como tão atualmente" (por: brigsd, 2026-12-24). [Isoladas](rodas-de-hoje.png), são cilindros fechados, com o lado de fora plano e a calota quase no plano do pneu. Foi proposta a ela uma roda com profundidade, em conserto à parte.

As [opções de roda](roda-opcoes.png): a de hoje, a calota afundada uns 34 mm com a quina de fora do pneu chanfrada, e a mesma com um miolo no centro. A pessoa escolheu a terceira.

## As medidas dos desenhos

Em mm, z contado da ponta da frente da lataria, sem o para-choque, e altura do chão. Comuns às três: lataria de 4.900 no desenho, entre-eixos 2.960, eixo dianteiro em 860, pneu de 680, cintura 1.010, base do para-brisa em 1.420, começo do teto em 2.060, porta da frente a partir de 1.590, borda da caçamba na cintura. Cabine: A com a porta até 2.640 e a parede de trás vertical em 2.750; B com a porta até 2.640, a janela de trás de 2.690 a 2.985 no alto e 3.055 embaixo, e a parede de 3.030 no alto a 3.160 na cintura; C com as portas divididas em 2.560 e a parede de 3.330 no alto a 3.470. A caçamba começa 40 mm atrás da parede. Por dentro dela: piso a 600, parede de 70, volume da roda a 770 de altura com 230 de largura. As medidas pedidas ao gerador são as da caixa inteira, para-choques inclusos, como nos outros carros.

## A cabine simples no gerador

Os comprimentos do desenho foram comprimidos na proporção da caixa inteira, de 5.061 mm com os para-choques para 4.900; as alturas e a roda, de 680 mm, ficaram.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A caçamba cabe nas operações que o núcleo tem | dois recortes por três vistas, subtraídos do corpo de baixo cheio: o vão entre os volumes das rodas e o vão na largura inteira, com o lado que contorna os volumes | malha fechada de 1.516 triângulos com o sulco e 1.708 com a linha das portas, 0 face fina, e as 400 verticais de uma grade de 20 por 20 abertas por cima, com piso | mantido, em `cacamba.js` |
| O arco da roda fura o piso | volume de chapa de 40 mm sobre o arco e a parede da caixa de roda; o mesmo carro sem o volume | com ele, ao menos 34 mm de chapa em todo ponto fora do para-choque; sem ele, a grade acusa o furo | mantido |
| O para-choque de trás aparece dentro da caçamba | o piso na fração do desenho, a 595 mm, contra o alto do para-choque, a 581 mm | sobravam 14 mm, e a cauda alta punha o para-choque acima do piso | o piso fica ao menos 20 mm acima dele, a 601 mm |
| O bolsão da roda se acha só pela distância ao eixo | a picape com a receita do carro de base | o piso entre os volumes saiu pintado do escuro do bolsão | corrigido: na picape a seleção também pede o pedaço ligado ao fundo da caixa de roda |
| A roda do desenho dá faces finas na soleira | `folgaDoArco` 0,161 e `alturaDaSoleira` 0,726, os padrões, e variações dos dois | 2 faces finas com os padrões, 0 com 0,15 e 0,7 | 0,15, que dá a altura do arco do desenho, e 0,7 no perfil |
| O sulco da linha da cabine segue a dobra da soleira e a da cintura | a fresta sobre a seção inteira do corpo | o fundo saía com faces de 1,6 e 3,6 mm nas duas pontas | corrigido: a linha corre só no trecho dela, estendido reto além das pontas |

As vistas do perfil: [lateral](simples-lateral.png), [frente](simples-frente.png), [de trás](simples-tras.png), [traseira](simples-traseira.png) e [de cima](simples-cima.png). A linha da tampa encosta no alto do para-choque de trás, com volume comum zero, e a medida de contatos acusa esse par.

## A escolha da roda e a forma da simples

Diante das três rodas e das imagens da simples feita pelo gerador, a pessoa respondeu: "a roda pode ser a 3. E aprovo a forma da picape A" (por: brigsd, 2026-12-24). A pergunta trazia também o piso da caçamba mais escuro, que ela ainda não viu. A assinatura do perfil espera a roda nova e o piso, que mudam a malha.

## A roda na família inteira e o piso

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| O aro continua peça à parte, encaixada no pneu | a conta dos triângulos do pneu com o encaixe e do aro com o fundo | 232 por roda, e o carro de base iria a 2.114 | descartado |
| Pneu e aro num sólido só, com o aro pintado por seleção de faces | os oito perfis, com a fresta do padrão | 164 por roda, contra 120 de antes; o maior carro tem 1.842 triângulos | mantido, em `roda.js` |
| As faces do aro se escolhem pela direção para fora e pela distância ao eixo | a roda isolada na bancada | o lado de dentro da roda oposta, no mesmo eixo, saiu com a cor do aro | corrigido: a seleção pede também o pedaço que um raio de fora toca |
| A borda inclinada e o miolo precisam de um tom a mais | a roda de perto | a luz os separa da calota, como no desenho | um tom só |

Fora da roda, os sete perfis, com o sulco e com a linha das portas, e a receita do carro de base têm a mesma malha de antes. Com a linha das portas, que não é o padrão, os cinco sedãs vão de 2.096 a 2.106 triângulos e o hatch a 2.064; com 24 lados no pneu, a picape vai a 2.364 com a linha. O piso da caçamba, só ele, tem o cinza escuro que a receita usa nos vidros: com o do pneu ou o do para-choque, a luz de cima o deixava num cinza médio, mais claro que as laterais.

As imagens: [os sete carros antes e depois](roda-antes-e-depois.png), na mesma escala, e [a roda de perto](roda-nova.png). As vistas da simples acima já têm a roda e o piso.

## As cabines estendida e dupla no gerador

Os comprimentos dos desenhos B e C foram comprimidos na mesma proporção da simples. Toda posição de lado, com as janelas e a porta de trás, fica a até 12 mm deles.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A parede inclinada sai do `fimDaEstufa`, como nos outros carros | o pé da parede nos desenhos, a 3.139 e 3.439 mm da ponta | a estendida pede 0,231, acima do máximo de 0,21; a parede fica a 11,9 graus nela e a 12,8 na dupla | o máximo subiu a 0,24, e o perfil novo o constrói |
| O recorte da porta de trás do sedã serve à dupla | quatro lados num raio só, e um lado em raios de 1,4 a 1,55 vezes o do arco | a quina saía até 121 mm fora do desenho, ou o fundo até 53 | trocado: três pontos em raios do arco, que não chegam a menos de 1,1 raio do centro da roda |
| O volume da roda com 40 mm de folga da parede da frente | a dupla, cuja roda fica embaixo da parede | o volume passa da parede | na dupla ele vai até ela; um vão de menos de 40 mm é recusado |
| Os dois vãos da caçamba sobem até o alto | a dupla | 1 face fina na emenda deles na parede da frente | na dupla o vão do meio para 30 mm acima dos volumes, e as faces finas vão a 0 |
| O sulco da linha da cabine para no arco | a dupla nos extremos das faixas | em quatro extremos a lataria não fechava: o sulco e o arco se tocavam numa aresta | corrigido: o sulco segue pelo vão do arco até a altura do eixo |

Com o sulco, a estendida tem 1.748 triângulos e a dupla, 1.892. Com a linha das portas, que não é o padrão, vão a 1.940 e 2.184. Os oito perfis de antes e a receita do carro de base têm a mesma malha.

As vistas: a estendida [de lado](estendida-lateral.png) e [de trás](estendida-tras.png), e a dupla [de lado](dupla-lateral.png) e [de trás](dupla-tras.png).

## O aceite

Diante das três picapes com o piso escuro, dos sete carros antes e depois da roda e do limite de 2.000 triângulos no carro de base, a pessoa respondeu: "sim, aceito as três picapes, a roda nova e o limite" (por: brigsd, 2026-12-24).

## A prova com um agente novo

Pedida uma picape de cabine dupla de 5.250 por 1.900 por 1.720 mm, um agente novo, só com a ficha e a skill, [fez a peça](prova-dupla-grande.png) com as três medidas exatas, 1.892 triângulos e nenhuma recusa do gerador. O crítico deu nota 8 numa rodada. Os dois defeitos que ele aponta são escolhas já aceitas no carro de base: o sulco fino das portas, que some de lado sem as linhas de aresta, e o corte vertical no canto de baixo da janela da frente. A peça é prova e fica fora do acervo, no commit 887a3a782.

O agente mostrou que duas perguntas da família ao crítico só serviam ao sedã com prancha, e que a skill não citava os aros. As três foram corrigidas aqui. O resto do que ele relatou foi ao backlog.
