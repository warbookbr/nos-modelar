# Estudo: joelho e ombro com mistura linear

Estudo sem implementação; nada do repositório mudou. Os ensaios são roteiros de leitura na pasta temporária da sessão (`kn2.mjs`, `om.mjs`, `om2.mjs`, `d2.mjs`), que não foram guardados,, que importam `juncao4/final.mjs` e `mj.mjs`, mexem na base pelo `mexe` e, onde o gerador não tem a opção, trocam os pesos depois de a malha sair.

## O que calculei

### 1. O bico do joelho e o anel que afinou

Na mistura linear, um vértice com peso w no osso que gira θ fica na corda entre as duas posições rígidas dele, e a distância ao eixo da junta encolhe por s = raiz de (1 − 2·w·(1 − w)·(1 − cos θ)); meio a meio dá cos(θ/2). O joelho chega a 143 graus no `perseguir-a/b` (mediana 41, 90% dos quadros até 96).

O joelho atual tem dois anéis rígidos (pesos 0,99 e 0,01) a 20 mm acima e abaixo do pivô, e a frente está a 54 mm do eixo. Com dois vértices rígidos a virada se divide em θ/2 em cada um, mais os 11 graus do repouso: 143/2 + 11 = 82, o canto medido. A face entre eles é uma corda de 115 mm que passa a 1 mm do eixo, então a frente inteira do joelho some e a coxa termina num plano, o que dá o volume 0,75.

O anel do ensaio tinha pesos 0,18 e 0,82, e s = 0,69 a 143 graus, a seção 0,68 medida; meio a meio dá 0,32, o 0,33 medido. A transição de 1,2 raio (66 mm de meia largura) também misturou os vizinhos: a frente do anel de cima ficou com 0,32 da canela e encolhe a 0,47. O anel mistura inteiro, então frente, lados e trás encolhem juntos e a cintura entre anéis cai (0,61). O peso 0,82 ainda deixou o vértice colado à canela, e a quina do lado da coxa ficou (canto 72). Misturando só os dois anéis existentes, inclinados, o canto cai a 62 e o volume a 0,65: misturar anel que era rígido sempre tira volume, e só vértice novo entre os rígidos o devolve.

### 2. Joelho recomendado

Dois anéis rígidos a 30 mm acima e abaixo do pivô (`em` 0,929 e 0,071) e, entre eles, dois anéis novos a 4 mm acima e abaixo, com a seção do `joelho-alto` e a frente 5 mm mais saliente. Nos anéis novos só a frente mistura: os três vértices da frente com 0,70 no osso do próprio lado e 0,30 no outro, o seguinte de cada lado com 0,85 e 0,15, e os sete restantes rígidos. O mesmo de perto e de longe. São 96 triângulos a mais: 3148 de perto e 1992 de longe. Pior caso a 143 graus nos quatro corpos:

| | volume | seção | largura | canto perto | canto longe |
|---|---|---|---|---|---|
| atual | 0,75 a 0,80 | 0,93 a 0,98 | 0,82 a 0,96 | 73 a 82 | 73 a 76 |
| recomendado | 0,93 a 0,98 | 0,75 | 0,73 | 43 a 47 | 40 a 41 |
| um anel no pivô, frente meio a meio | 0,86 a 0,90 | 0,59 | 0,78 | 57 a 63 | 56 a 57 |

A 90 graus o recomendado dá volume 0,98 e canto 31 (atual 0,87 e 47 a 56). Sem a saliência o canto fica em 50. O anel único fura o piso de seção (0,60). Não rodei as 100 fichas, `tres.mjs` nem a bancada. O gerador só dá peso ao anel inteiro ou pela posição no eixo; falta a opção geral de peso por setor do anel, e a região `joelho` da compleição precisa incluir os anéis novos.

### 3. Ombro

No `golpe-b` 0,4 do pesado de perto o braço gira 37 graus e a clavícula 21, e o bico é 96. A causa são pesos em degrau: 34 das 172 arestas em volta do ombro ligam vértices com mais de 0,8 de diferença de peso, e nenhum vértice usa mais de dois ossos. O pior vértice (189, 1449, −61) é 0,76 tórax e 0,24 pescoço, na altura do pivô do braço, com vizinhos 1,00 no osso auxiliar; a aresta de 44 mm entre eles vai a 75. De perto os quatro laços entre o tronco e o anel `ombro` já existem, e o peso do auxiliar pula de 0,09 para 0,90 de um laço ao outro. De longe há uma só aresta, de 88 a 130 mm, entre tronco e braço.

Suavizar os pesos da região por igual (média com os vizinhos, até 4 ossos), sem triângulo novo, deu nos golpes e corridas bico 96, 56 e 45 com zero, uma e duas passadas no pesado (85, 49 e 36 no magro), com volume 0,91, 0,90 e 0,88, seção 0,74, 0,68 e 0,65 e largura 0,75, 0,70 e 0,66, acima dos pisos. Na `queda-a` e no `braco-190` o mesmo ajuste leva o volume de 0,77 a 0,68 e 0,62 e a seção de 0,69 a 0,51 e 0,42. Na `queda-a` o braço direito gira 170 graus com a clavícula em 18; o auxiliar leva metade, sobram 85 por passo, e um vértice meio a meio guarda cos(42,5) = 0,74 do raio. Com a clavícula levando um terço o passo seria de 57 e ele guardaria 0,88.

Recomendo, de perto, graduar os pesos na metade de cima e nos lados da cava com no máximo 0,5 de diferença por aresta (auxiliar em cerca de 0,15, 0,35, 0,65 e 1,00 do contorno ao anel `ombro`), manter a axila no tronco, tirar o pescoço dos vértices além do pivô do braço e liberar 4 ossos por vértice só ali. De longe, um laço a mais em volta da cava com peso intermediário (24 triângulos por lado, 2040 no total). Isso trata o golpe. A queda pede que a clavícula divida a subida acima de 120 graus, o que muda um clipe aprovado. Ensaiei só a suavização por igual, e não os pesos por setor nem o laço de longe.

### 4. Pesos por ajuste a poses-alvo

A posição é linear nos pesos, então o ajuste por vértice é um mínimo quadrado pequeno com pesos não negativos de soma 1. Com dois ossos tem fórmula fechada: w = soma de (alvo − a)·(b − a) sobre a soma de |b − a|², limitado a 0 e 1, com a e b as posições rígidas em cada pose. Com até quatro ossos resolvem-se os quinze subconjuntos em ordem fixa e fica o de menor resíduo, com empate pela ordem do esqueleto e arredondamento a quatro casas como em `limitarPesos`. Sem sorteio nem critério de parada, a saída se repete. O alvo é o vértice girado em torno do pivô por uma fração do ângulo, em poses fixas. No joelho não compensa: uma varredura de 117 combinações em 27 segundos achou os pesos. No ombro compensa: são quatro ossos, cerca de 66 vértices, dois níveis e quatro corpos, e a busca por parâmetros de `cava.json` terminou em degraus porque o objetivo eram volume e seção, que premiam o rígido.

### 5. Osso auxiliar e forma corretiva

No joelho o auxiliar não compensa: um anel rígido a meio ângulo no raio cheio faz ponta de 92 graus a 143, pior que os 45 do recomendado. No ombro o auxiliar já existe, e um segundo só se justifica se a queda tiver de melhorar sem mexer no clipe. Um osso a mais com 40 zumbis custa 40 matrizes por quadro e uma trilha por clipe, sem mudar o custo de pele por vértice. A forma corretiva pede alvos exportados por corpo e por nível, um acionador por personagem a cada quadro e uma passada sobre os 1528 vértices por forma ativa em cada personagem. Recomendo não usar.

### 6. Medidas

O `canto` pega o bico do joelho (82 contra 45). Falta a distância mínima do contorno da frente ao eixo do pivô em fração do raio do repouso, que mostra a frente cortada (0,02 no atual a 143 graus, pela conta em perfil). No ombro o `bico` pega as covas, e uma medida sem pose as anuncia: a maior diferença de peso entre os vértices de uma aresta, com teto de 0,5 fora da axila (hoje 34 arestas acima de 0,8). Para a queda, uma recusa de clipe: braço acima de 150 graus com a clavícula abaixo de um quarto disso. A exceção de `braco-190` em `limites.js` diz que nenhum clipe chega lá, e a `queda-a` chega a 170 graus, a 20 da pose.

## O que li

Pesos esparsos e convexos ajustados a poses de exemplo com ossos rígidos, que é o ajuste do item 4: https://graphics.cs.uh.edu/ble/papers/2012sa-ssdr/index.html, e a biblioteca que o implementa, só como método: https://github.com/sergeymakeev/dem-bones. Ossos auxiliares ajustados a exemplos contra o encolhimento da mistura linear: https://history.siggraph.org/?p=102759 e https://ipsj.ixsq.nii.ac.jp/record/145948/files/IPSJ-JNL5611009.pdf. Limite de um, dois ou quatro ossos por vértice no motor: https://docs.unity3d.com/Manual/class-SkinnedMeshRenderer.html e https://docs.unity3d.com/ScriptReference/QualitySettings-skinWeights.html. Três laços por junta como base em low poly, em relato de fórum: https://polycount.com/discussion/comment/2642414/ (http://wiki.polycount.com/wiki/Limb_Topology só tem imagens). Ombro pintado com o personagem posado e clavícula entrando quando o braço passa do ombro: https://blenderartists.org/t/i-need-help-with-weight-painting-the-shoulder-clavicle-area/1657891 e https://blenderartists.org/t/shoulder-rig-question-challenge-wip/469087. Cerca de um grau de escápula para três de úmero, num estudo só: https://digital.wpi.edu/downloads/2r36v1759.

## O que suponho

Que as faces estreitas do joelho não criam vinco de sombra nem recusa nas fichas sorteadas. Que os pesos por setor no ombro ficam entre a primeira e a segunda passada do ensaio por igual sem perder a axila. Que o custo da forma corretiva no motor é o descrito. Que a roupa sobre o joelho e a cava aceita os anéis e pesos novos sem ajuste próprio.
