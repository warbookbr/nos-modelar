# Movimento e física sem captura de movimento

Marcas de origem: [L] página ou texto lido; [R] só o resumo da busca, página não lida; [repo] arquivo daqui; [ensaio] medido agora; [op] opinião minha.

Termos: clipe é um movimento salvo; pose-chave é uma pose declarada num instante; cinemática inversa (IK) calcula os ângulos a partir de onde o
pé deve ficar; apoio é o trecho do ciclo com o pé no chão; passada é a distância entre dois toques do mesmo pé; boneco solto (ragdoll) é o corpo
entregue à simulação.

## O que já existe no repositório

O núcleo já tem esqueleto, peso por vértice (`pesar`), deformação por ossos e trilhas com chaves por canal (rotação, posição, escala), em
`procedural/nucleo/animacao.js` e `nucleo.js:422-443` [repo]. A interpolação é suave por trecho: a velocidade zera em toda chave (`animacao.js:41`).
O exportador glTF não grava esqueleto nem animação (`modulos/exportador-gltf/src/gerar-gltf.js`) [repo]. Não há biblioteca de física instalada.

## 1. Métodos para criar ciclos

| Método | Qualidade | Determinismo | Esforço | IA opera | Leigo corrige |
|---|---|---|---|---|---|
| Poses-chave com curvas | boa se as poses forem boas; pé escorrega | total | baixo | sim | ruim: pede poses novas |
| Parâmetros de marcha com IK | boa e regular; pode ficar mecânica | total | médio | sim | bom: cada pedido vira parâmetro |
| Osciladores acoplados | ritmo e transições; forma fraca | total com passo fixo | médio | difícil | ruim |
| Otimização de trajetória | fisicamente coerente | depende do resolvedor e do ponto inicial | alto | só via custos | ruim |
| Controlador treinado | pode ser alta; sem captura exige ajuste | a treinar não garantido; a rodar, sim | muito alto | mal | muito ruim |

As notas da tabela são [op], salvo o que segue.

Parâmetros com IK: o artista define passada, fase de cada pé, altura do pé e movimento da bacia, e o programa resolve os ângulos. Há precedente de
jogo com poucas poses e interpolação procedural (Rosen, GDC 2014, https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach) [R].

Osciladores acoplados (CPG) geram ritmos coordenados a partir de sinais simples; revisão em https://pubmed.ncbi.nlm.nih.gov/18555958/ [R].

Otimização: Witkin e Kass declaram objetivos como restrições e escolhem o movimento por um custo (https://history.siggraph.org/?p=119573) [R].
Winkler e outros (2018) têm código BSD-3 em C++ (https://github.com/ethz-adrl/towr) [R].

Controlador treinado sem captura: Yu, Turk e Liu (2018) obtêm marchas simétricas e de baixa energia com 10 a 30 milhões de amostras e 4 a 15 horas
em máquina de 16 núcleos virtuais, por personagem (https://arxiv.org/pdf/1801.08093) [L].

## 2. O que faz a caminhada parecer certa

Escala: usar velocidade relativa à perna. O número de Froude é v²/(g·L), com L do quadril ao chão. Hof adimensiona comprimento por L, tempo por
raiz(L/g) e velocidade por raiz(g·L), e a passada preferida de um passo é s' = 1,1·v'^0,5 (https://clinicalgaitanalysis.com/faq/normalisation.html) [L].

Donelan e Kram (1997), em gravidade normal: com Froude 0,1 / 0,2 / 0,3 / 0,4, a fração de apoio é 0,66 / 0,64 / 0,63 / 0,62 e a passada é
1,26 / 1,54 / 1,74 / 1,89 vezes L (https://www.sfu.ca/locomotionlab/assets/dynsimwalk1997.pdf) [L].

Correndo, Malisoux e outros (2023, 860 corredores, média 9,9 km/h): contato 289 ms, apoio 39%, 164 passos por minuto, oscilação vertical do centro
de massa 77 mm; há equações por velocidade, altura, massa, idade e sexo
(https://www.sfu.ca/content/dam/sfu/run-lab/Publications/malisoux-et-al-2023-reference-values-and-determinants-of-spatiotemporal-and-kinetic-variables-in-recreational-runners.pdf) [L].

Aplicação a um corpo com L = 0,93 m (as contas são minhas):

| Velocidade | Regime | Passada | Apoio de cada pé | Passos/min | Origem |
|---|---|---|---|---|---|
| 1,0 m/s | andar | 1,17 a 1,18 m | cerca de 65% | cerca de 102 | Hof e Donelan concordam |
| 2,5 m/s | correr | cerca de 1,9 m | cerca de 40% (0,31 s) | cerca de 157 | Malisoux (homem, 75 kg, 1,8 m, 30 anos) |
| 5,5 m/s | correr rápido | cerca de 3,7 m | 20 a 25% | cerca de 190 | mesmas equações, fora da faixa medida (até 4,2 m/s) |

A linha de 5,5 m/s é extrapolação e precisa de fonte melhor. A passagem de andar para correr no adulto fica perto de velocidade adimensional 0,75,
ou cerca de 2,3 m/s neste corpo (https://pmc.ncbi.nlm.nih.gov/articles/PMC6224478) [L]. Um inimigo que anda arrastado a 2,5 m/s é escolha de estilo.

Bacia, andando: sobe e desce cerca de 5 cm duas vezes por ciclo, com o ponto baixo no apoio duplo, e vai de um lado ao outro cerca de 6 cm uma vez
por ciclo, na direção do pé apoiado (https://ouhsc.edu/bserdac/dthompso/web/gait/knmatics/gait.htm, material de ensino) [L].

Tronco: tórax e bacia giram quase juntos em velocidade baixa e ficam mais opostos em velocidade alta
(https://pmc.ncbi.nlm.nih.gov/articles/PMC7877281) [R]. Não obtive amplitudes em graus. Braço oposto à perna é prática comum [op].

Arrastado e assimétrico: os parâmetros passam a ser por lado (fração de apoio, comprimento do passo, altura do pé, limite de flexão do joelho,
inclinação da bacia e do tronco, atraso de fase). Na literatura clínica a assimetria se mede pela razão entre os lados de tempo de apoio, tempo de
balanço e comprimento do passo (https://experts.mcmaster.ca/display/publication1644239) [R]. Não obtive valores típicos.

Duas condições técnicas [op]: com a raiz parada, todo pé em apoio precisa recuar à mesma velocidade, mesmo num andar assimétrico; e um pé que
arrasta deve ser declarado como arrasto, para a medida de escorregão não o acusar.

Tradução de pedidos leigos, a validar com a pessoa [op]: "mais arrastado" reduz cadência e altura do pé e aumenta a fração de apoio; "mais pesado"
aumenta a descida da bacia depois do toque, atrasa o tronco e os braços e encurta o balanço vertical para cima.

## 3. Golpes, reações e quedas

Golpe em três fases declaradas: antecipação, trecho ativo e recuperação. Numa análise de Dark Souls 3 o trecho ativo pode durar só 2 a 4 quadros
(https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3) [R]. Os instantes de cada fase devem ser dados do
movimento, para o jogo ligar o dano. Não obtive fonte com duração mínima de antecipação para o jogador reagir; isso é ajuste da pessoa.

Reação a golpe: clipe curto por direção (frente, trás, lados), começando na pose de impacto sem transição longa [op].

Queda: clipe calculado aqui quando o chão é plano e o resultado deve ser sempre igual; boneco solto no jogo quando direção do impacto, parede ou
desnível mudam o resultado. Uma combinação usual é começar pelo clipe e passar ao boneco solto [op].

## 4. Física

### O que calcular aqui e gravar

Cabelo, tiras, cauda e outras partes que seguem o corpo num ciclo: simular como cadeias de ossos, repetir o ciclo até o começo e o fim
coincidirem, e gravar as rotações. Queda planejada: gravar nos ossos. Pano solto: só em poucos ossos ou alvos de forma (vértices deslocados); com 40
inimigos o custo precisa ser medido [op]. O que depende de como o jogador move o inimigo não se grava.

### O que fica no jogo

Boneco solto ao morrer, pé no terreno, olhar para o jogador e pano reagindo a vento ou colisão. O assistente de boneco solto do Unity cria corpos
rígidos, juntas e colisores; o preenchimento automático exige avatar Humanoid, e com Generic os ossos são indicados à mão
(https://docs.unity.com/en-us/engine/current/manual/physics-section/physics-overview/ragdoll/wizard-ragdoll-wizard) [L]. O módulo pode exportar um
arquivo ao lado com nomes, comprimentos, massas e limites de junta para um script montar isso [op].

### O que o glTF leva, e um risco no Unity

glTF 2.0 leva ossos, pesos, alvos de forma e animação de translação, rotação, escala e pesos de forma, com interpolação STEP (degrau), LINEAR ou
CUBICSPLINE (https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html;
https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_007_Animations.html) [R]. Não leva física no formato base; a extensão de corpos
rígidos ainda está em desenvolvimento (https://github.com/KhronosGroup/glTF/pull/2257) [R].

O Unity não importa glTF sozinho. No pacote glTFast, pele aceita 4 ossos por vértice, alvos de forma são aceitos e o suporte a Mecanim (o sistema
de animação do Animator) é parcial: os clipes "won't be assigned" sem trabalho adicional
(https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@6.19/manual/features.html) [L]. Com avatar Generic, será preciso um script que crie o
avatar (`AvatarBuilder.BuildGenericAvatar`, https://docs.unity3d.com/ScriptReference/AvatarBuilder.BuildGenericAvatar.html [R]) e ligue os
clipes, ou outro importador. Este é o primeiro ensaio a fazer.

### Bibliotecas com resultado determinístico

Rapier: Apache 2.0; a versão WASM/JavaScript declara resultado idêntico entre plataformas com mesma versão, mesma ordem de montagem e mesmo número
de passos, e avisa que `Math.sin` e `Math.cos` nos dados iniciais quebram isso (https://rapier.rs/docs/user_guides/javascript/determinism) [L]. No
npm a garantia é dos pacotes `-deterministic` (https://npmjs.com/package/@dimforge/rapier3d) [R].

Jolt (jolt-physics): MIT; o determinismo entre plataformas é opção de compilação, e não confirmei que o pacote do npm a usa
(https://unpkg.com/jolt-physics@1.1.0/README.md) [R].

Solucionador próprio de partículas e restrições: Jakobsen (https://edelkas.github.io/n/files/bib/jakobsen.pdf) e Müller e outros
(https://alecjacobson.com/seminar/mueller-et-al-2007.pdf) [R]. Basta para cadeias e pano simples e não traz dependência [op].

As funções trigonométricas do JavaScript são aproximadas e podem variar entre motores (https://tc39.es/archives/bugzilla/285/;
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sin) [R]. `animacao.js` as usa. O arquivo gravado deve
arredondar os valores, e a igualdade deve ser prometida para a mesma versão do Node, salvo prova em outra [op].

## Ensaio: perna de dois ossos

`ensaios/perna.mjs` (`node ensaios/perna.mjs 0.82`, menos de 1 s). Coxa e canela de 431 mm, 1,0 m/s, passada
1,18 m, apoio 65%, quadril a 0,82 m com oscilação de 5 cm. Erro máximo do tornozelo no apoio, horizontal/vertical em mm:

| Chaves por ciclo | Degrau | Linear | Suave do núcleo | Cúbica | Linear com chave no toque e na saída |
|---|---|---|---|---|---|
| 8 | 148/0 | 47/8 | 38/7 | 26/10 | 1,1/8 |
| 12 | 98/0 | 6/4 | 10/4 | 13/6 | 0,5/4 |
| 16 | 74/0 | 15/3 | 17/3 | 8/4 | 0,4/3 |
| 32 | 37/0 | 0,7/1 | 3,6/1 | 2,1/1 | 0,2/1 |

Chaves colocadas nos eventos de contato valem mais que muitas chaves uniformes. Em degrau com raiz movida continuamente o escorregão é v·T/N e
nenhuma IK o remove. A suavização atual do núcleo piora um movimento contínuo e precisa ser uma opção, ao lado de linear, degrau e cúbica.

Com o tornozelo como único ponto de contato, a perna não alcança o chão com o quadril na altura de pé (0,93 m): foi preciso baixá-lo 11 cm, e a
0,86 m ainda faltam 12,5 mm. Um pé que rola do calcanhar aos dedos é necessário para a caminhada não ficar agachada.

Limites do ensaio: só o plano lateral, sem pele, sem osso de pé e só o tornozelo medido.

## 5. Escala de níveis

Uma descrição única guarda curvas contínuas e eventos (toque, saída, dano). O nível escolhe na exportação [op]:

| Nível | Ossos | Chaves | Interpolação | Camadas |
|---|---|---|---|---|
| Simples | quadril e um ou dois por membro | 4 a 8 nos eventos | degrau ou linear | só pernas e braços |
| Médio | com pé, coluna e cabeça | 12 a 16 | linear | bacia, tronco, IK |
| Detalhado | com dedos e cadeias soltas | 30 por segundo | linear ou cúbica | atraso, secundário, simulação gravada |

No nível simples o IK se resolve antes e grava-se só ângulo. Sem osso de pé, o módulo precisa avisar o erro de contato. Degrau é estilo visual e
traz escorregão, a menos que o jogo também mova o inimigo em saltos.

## 6. Corpos diferentes

A descrição não deve guardar ângulos. Ela guarda, por apoio (cada ponta que toca o chão): fase no ciclo, fração de apoio, trajetória relativa ao
comprimento do membro e, para o corpo, velocidade em número de Froude. Ângulos saem da IK sobre o esqueleto dado. Bípede e quadrúpede diferem na
lista de apoios e nas fases; máquina usa limites de junta. Hecker e outros (Spore) mostram animação autorada que se adapta por IK a corpos
desconhecidos (https://chrishecker.com/Real-time_Motion_Retargeting_to_Highly_Varied_User-Created_Morphologies) [R].

Isso serve ao núcleo sem domínio: ele conhece cadeias, apoios, curvas e eventos, e "humanoide" e "arrastado" ficam em dados de fora.

A semelhança por Froude é aproximação: em gravidade alterada a fração de apoio se manteve e a passada relativa não (Donelan e Kram) [L]. Corpos
muito diferentes vão pedir ajuste à mão.

## Recomendação

Poses e parâmetros de marcha com contatos declarados e IK resolvida aqui, curvas com interpolação escolhida por nível, e resultado gravado nos
ossos. Simulação própria pequena para cadeias secundárias; boneco solto e pé no terreno no Unity. Nada de controlador treinado nem otimização agora.
Antes de desenhar o módulo, provar o caminho glTF até o Animator.

Argumento contrário: parâmetros tendem a produzir movimento regular e sem caráter, e golpes e quedas quase não se descrevem por parâmetros de
marcha; para eles sobram poses-chave, e a qualidade passa a depender de quem faz as poses, que hoje é uma IA sem referência de movimento.

O que derrubaria: a pessoa reprovar a caminhada depois de poucas rodadas de ajuste por palavras; ou o Unity não aceitar o clipe de glTF como
necessário, o que mudaria o formato de saída.

## Decisões que cabem à pessoa

1. O andar do inimigo é arrastado, correndo, ou os dois, e a que velocidade. Recomendo começar por arrastado a 1,0 m/s e corrida a 2,5 m/s.
2. O estilo com degraus é desejado ou só o movimento contínuo. Recomendo contínuo no primeiro inimigo.
3. A morte é sempre um clipe ou usa boneco solto. Recomendo clipe primeiro.
4. Aceita um script de importação no projeto do Unity. Recomendo aceitar.
5. Como aprovar: recomendo vídeo ou tira de quadros, duas ou três variantes lado a lado, com o chão marcado.

## Ensaios baratos

1. Um cilindro com dois ossos e dois clipes em glTF, importado no Unity com glTFast: clipe toca, avatar Generic, laço, degrau preservado.
2. Estender `perna.mjs` para duas pernas com osso de pé e gerar uma tira de quadros para a pessoa julgar andar normal, arrastado e pesado.
3. O mesmo arquivo de parâmetros num corpo com pernas 30% mais curtas e num de quatro apoios.
4. Uma cadeia solta de 4 ossos simulada até fechar o ciclo, medindo a diferença entre o primeiro e o último quadro.
5. Quarenta cópias animadas no Unity, medindo o custo por número de ossos.

## Sem resposta

- Amplitudes de rotação de bacia e tórax em graus, e balanço dos braços.
- Valores de passada e apoio a 5,5 m/s medidos nessa velocidade.
- Valores típicos de assimetria num mancar, e tempos de antecipação legíveis num jogo.
- Se o Unity preserva a interpolação em degrau e a cúbica na importação.
- Custo de 40 inimigos com alvos de forma ou cadeias extras.
- Algumas páginas (PMC, PeerJ, JEB) recusaram a leitura automática; o que veio delas está marcado [R] ou ficou de fora.
