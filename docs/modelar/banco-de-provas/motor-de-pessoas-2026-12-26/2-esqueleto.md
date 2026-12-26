# Frente 2: esqueleto, rig e movimento em qualquer estatura

Marcas: [M] medido aqui; [L] lido; [S] suposição minha. Tudo foi medido sobre uma cópia do commit `874616807`, nunca sobre os arquivos em mudança. Os scripts estão em `tmp/motor-humanoide/2-esqueleto/` e pedem `RAIZ=<cópia do repositório>`; as saídas estão ao lado deles.

## Recomendação
O esqueleto passa a sair das medidas da pessoa, e a proporção da perna decide a classe de movimento. Corpos com a mesma proporção de coxa, canela, pé e largura de bacia usam os mesmos 13 clipes em qualquer tamanho, com a raiz escalada. Braço, ombro, tronco e cabeça podem mudar sem recalcular. Quando a perna muda de proporção, a ferramenta recalcula o conjunto a partir da mesma descrição.

Descartei um conjunto por personagem, pela memória. Descartei também usar o retarget da Unity como caminho principal: ele acerta o pé durante o jogo, sem passar pelas nossas medidas, e não leva o osso auxiliar do ombro.

## 1. Esqueleto por medidas
O protótipo (`base.mjs`) gera os 19 ossos do movimento com 13 fatores: coxa, canela, altura e comprimento do pé, tronco, pescoço, cabeça, braço, antebraço, mão, ombro, bacia e tamanho geral. Nomes, eixos e limites são os de hoje, e fatores 1 dão o esqueleto aprovado. Falta postura: curvatura e ombro caído devem ser giro sobre o repouso, em camada somada ao clipe, porque mudar o repouso muda todos os clipes.

Pivôs [M]: no corpo atual, joelho, cotovelo, coluna, pescoço e punho ficam a até 0,10 raio do centro do anel. Ombro, quadril e tornozelo ficam de 0,36 a 0,40, o que é esperado onde o membro sai de lado.

Níveis: a hierarquia de 19 ossos, os que os clipes movem, existe sempre no arquivo, e o nível só diz quais recebem pele e quais ramos entram na ponta. Assim nenhum clipe é refeito.

| Nível | Ossos com pele | Medido ou lido |
| --- | --- | --- |
| rígido | 15, os obrigatórios do Humanoid | 1 osso por vértice, partes separadas |
| simples | 17: os 15 e um auxiliar por ombro | 2 recusas nas 17 poses e 13 clipes; as piores medidas são da cabeça, que perdeu o pescoço [M] |
| atual | 21: os 19 e os dois auxiliares do ombro | 0 recusas [M] |
| médio | 27: mais auxiliares de coxa, joelho e cotovelo | 0 recusas, juntas melhores (seção 2) [M] |
| detalhado | mais 30 de dedos, mandíbula, 2 olhos, ponta do pé e torção do antebraço | não medido |

Tirar o auxiliar do ombro da malha atual dá 32 recusas com os 19 ossos e 31 com 15 [M]. O corpo contínuo de 15 ossos puro não serve; ele fica para o rígido. Refazer os clipes numa hierarquia de 15 também não serve: a mão sai até 129 mm do lugar, e a cabeça, 92 mm [M].

## 2. Pesos
Corpo neutro, 1.373 vértices, 17 poses e 13 clipes a 15 quadros por segundo, com o auxiliar do ombro em todos [M]:

| Método | Recusas | Tempo | Pior volume: joelho / cotovelo / ombro |
| --- | --- | --- | --- |
| por anel, o de hoje | 0 | na geração | 0,74 / 0,77 / 0,67 (na exceção `braco-190`) |
| voxel de 12 mm e troca por junta | 13, todas no ombro | cerca de 1 s | 0,72 / 0,76 / 0,44 |
| geodésico em voxel puro | 45 | 1 s | 0,49 / 0,58 / 0,49 |
| proximidade | 50 | 0,03 s | 0,35 / 0,47 / 0,57 |
| calor | 80 (85 com 4 ossos por vértice) | 3 a 4 s | 0,42 / 0,51 / 0,44 |

Fica o peso por anel no corpo que geramos. Para malha sem anel, o caminho é o misto: o voxel diz a que osso o vértice pertence, e a troca é medida ao longo da junta, com meia largura de 0,7 raio. Falta nele a regra do ombro. A distância em voxel é inteira e a ordem é fixa, então o resultado se repete; não rodei em duas máquinas. O calor que escrevi deixou 107 vértices sem osso à vista, e uma versão melhor pode subir. O biarmônico exige tetraedros e um resolvedor quadrático [L `2-corpo-e-pele.md`], e não o medi. Há patente da Autodesk sobre o geodésico em voxel [L, no mesmo estudo]: o termo precisa ser conferido antes de o método entrar no produto.

Roupa [M]: pontos a 10 mm da pele, com o peso tirado da pele embaixo, entram nela em 0,6% dos casos, contra 6,2% com peso calculado à parte. O pior caso ainda entra 22 mm (14 com 4 ossos por ponto), nas dobras. O peso da roupa vem sempre do corpo, e a pele coberta deve ser retirada.

Ossos por vértice: 1 no rígido, 2 até o médio, 4 só no detalhado, com dedos e rosto.

Auxiliar de meio giro em mais juntas, sem mexer nos anéis [M]: a coxa sobe de 0,84/0,70/0,64 para 0,91/0,85/0,77 em volume, seção e cintura; o joelho, de 0,74/0,79/0,78 para 0,77/0,87/0,86; o cotovelo, de 0,77/0,84/0,84 para 0,80/0,90/0,90. Cada auxiliar custa cerca de 22 KB no conjunto de clipes, e serve a todos os corpos. Uma forma corretiva custa cerca de 33 KB por forma e por malha neste corpo [conta: posição e normal], e cada personagem precisa das suas. O glTF aceita formas; na Unity elas pedem trilha própria ou script. Ficam para o rosto e para o nível detalhado.

## 3. Outras estaturas
Reproduzi os números: 6 de 13 recusados a 95% e 10 de 13 a 90%; com as quedas, 9 e 13 de 16 [M]. O corpo 10% maior também tem 4 de 13 recusados. A causa é a descrição estar em metros: a bacia desce os mesmos centímetros, o passo tem o mesmo comprimento e o alvo do tornozelo fica a 80 mm do chão, seja qual for a perna. Na perna menor o pé não alcança ou o tornozelo passa do limite; o alvo a 80 mm deixa o pé 8 mm no ar a 90% e 8 mm dentro do chão a 110%.

A adaptação tem três partes: passo, altura da bacia, altura do pé e desvios multiplicados pela razão da perna (λ); alvo do tornozelo recalculado para a ponta do pé tocar o chão; e, só no clipe que ainda falha, uma busca em ordem fixa de altura da bacia (até 6% de λ), passada (até 22% menor) e altura do pé (até 30% menor). O limite em milímetro também anda com λ. A tolerância de junta é a já aprovada, com meio grau de folga, e a exceção de um pé vale para o outro.

| Corpo | λ | 13 clipes: recusados | 3 quedas: recusadas |
| --- | --- | --- | --- |
| mesma proporção, de 0,30 a 4,00 vezes (0,54 a 7,2 m) | 0,30 a 4 | 0 | 0 |
| adulta de 1,55 m | 0,86 | 0 | 0 |
| criança de 10, 5 e 2 anos | 0,76, 0,56, 0,41 | 0 | 2 |
| gigante robusto de 3 m | 1,57 | 0 | 3 |
| perna 15% mais curta ou mais longa; canela curta; pé de 0,75 a 1,3 | 0,85 a 1,15 | 0 | 2 a 3 |
| boneco cabeçudo, perna muito curta e pé 1,9 vez maior em relação a ela | 0,42 | 1 (`perseguir-b`, coxa 18 graus além) | 3 |

As proporções das crianças são [S], só orientadas pela altura sentada em 57,5% da estatura aos 2 anos [L, NHANES III em resumo de busca]. O recálculo dos 16 clipes levou de 5 a 25 s por corpo.

A queda é o que quebra. Peito, joelho, mão e rosto tocam o chão conforme o comprimento do tronco e do braço, e a adaptação automática deixou de 9 a 91 mm de entrada. Fora do corpo adulto, recomendo boneco solto no jogo, ou uma queda escrita por classe. Fora da faixa medida, o que limita é a proporção, e não a estatura: pé muito maior que a perna e coxa muito curta não cabem na corrida.

**Velocidade.** Proporcional quer dizer velocidade e cadência ajustadas pela raiz de λ, e o movimento fica com o mesmo peso. A criança de 5 anos persegue a 4,1 m/s, e o gigante, a 6,9. Mantida a velocidade do jogo, a cadência cresce com 1/λ: de 192 passos por minuto vai a 213 com λ 0,90, 252 com 0,76 e 342 com 0,56 [M]. Sem a busca, recusa os mesmos clipes que a proporcional nos corpos de λ 0,50 a 1,15; com λ 0,30, recusa 7. Acima de uns 240 passos por minuto, suponho que pareça acelerado [S]. Recomendo manter a do jogo com λ de 0,80 a 1,25 e usar a proporcional fora disso. O golpe mantém os tempos, porque o dano do jogo depende deles.

**Classes e memória.** Toquei os clipes aprovados em outros corpos sem recalcular, só com a bacia e a velocidade em λ [M]. Recusados de 13: 0 com a mesma proporção a 0,50 e 0,95; 0 com tronco 1,15, braço 0,9, ombro 1,2 e cabeça 1,3; 5 com bacia 1,2 mais larga; 6 com pé 5% maior; 11 com coxa 1,03 e canela 0,97. A classe é a proporção da perna, e a estatura dentro dela é livre.

O conjunto de 13 clipes tem 445 KB de dados com os auxiliares e 234 KB com o giro em 16 bits [M]; na Unity ocupou 2.264 KB [L frente 4]. Cinco classes somam 2,2 MB de dados e cerca de 11 MB na Unity. Um conjunto para cada um de 40 personagens somaria 17 MB e cerca de 90 MB [conta]. Começaria com três classes: adulto, criança e robusto de perna curta. A pessoa sorteada tem a perna levada à classe mais próxima; por isso a proporção da perna não pode ser sorteada solta.

A troca entre marchas passa a 0,12 e 0,15 m/s no corpo de metade do tamanho e a 0,14 e 0,16 na criança de 5 anos, contra o limite de 0,20; o gigante dá 0,27 e 0,29, acima até do limite escalado, 0,25 [M, dois clipes por grupo e três pesos].

## 4. Humanoid da Unity
Vale como saída opcional. Os 15 ossos obrigatórios têm par direto (`quadril` Hips, `lombar` Spine, `torax` Chest, `braco` UpperArm, `coxa` UpperLeg). Pescoço e ombros são opcionais. A documentação pede pose T [L], e a frente 4 montou o avatar válido também com os braços a 45 graus [L]. O arquivo mantém o repouso de hoje e leva uma tabela de nomes e a pose T como dado. O retarget guarda só giro normalizado, sem translação além da do corpo, e troca ossos de torção por uma fração fixa [L [blog da Unity](https://unity.com/blog/engine-platform/mecanim-humanoids), 2014]; o auxiliar do ombro não vem no clipe e precisaria de script. Generic segue como padrão. Falta tocar um clipe nosso no avatar Humanoid e medir pé e ombro.

## 5. Física
Boneco solto: 15 cápsulas saem do esqueleto e da pele. No neutro, os raios medianos vão de 38 mm no antebraço a 129 mm na bacia, e a soma dá 74 litros, coerente com cerca de 74 kg [M]. A massa de cada parte vem do volume; os limites são os do esqueleto, em cone com torção, com folga de 5 graus [S]. Vai como dado ao lado do `.glb`, porque o glTF base não leva física, e um script da Unity o monta. Entra depois das classes, já que substitui a queda. Cabelo e pano soltos usam correntes de 2 a 4 ossos com rigidez, arrasto e gravidade, como o padrão VRM [L, por busca]. Primeiro gravadas no clipe para ciclos; ao vivo no jogo só para os corpos próximos, com custo medido. Entram com a primeira roupa solta.

## 6. Medidas novas
| Medida | Regra de partida | Situação |
| --- | --- | --- |
| pivô no volume | dentro da malha; até 0,15 raio do centro nas juntas de dobra e 0,45 em ombro, quadril e tornozelo | hoje: 0,10 e 0,40 [M] |
| limite impossível | mínimo menor que máximo, repouso dentro da faixa, os dois lados espelhados, e o limite sem afundar uma cápsula em outra | falta |
| esticão em toda junta | teto por junta, partindo do corpo aprovado | pior nos clipes: coxa 3,20; ombro 2,72; joelho 2,46; cotovelo 2,37; pé 1,89 [M] |
| pé em outra estatura | 5 mm vezes λ para desvio, entrada e flutuação; 0,20 m/s vezes raiz de λ na mistura | no protótipo |
| autocolisão | até 10 mm além do corpo de base, por par de ossos, em todos os clipes | hoje só informa; não medida nos corpos adaptados |
| classe | clipe aprovado passa no corpo sem recalcular | no protótipo |

O teto de 1,8 do pescoço não serve às outras juntas: recusaria o corpo que a pessoa aprovou. Cada junta começa no número de hoje e só pode baixar.

## 7. Ordem
O esqueleto de 1,80 m, os 17 clipes (16 de pessoa e 1 de quatro apoios) e as aprovações por sha256 não mudam. O gerador precisa devolver o mesmo sha256 do esqueleto com fatores 1, e o adaptador, os mesmos clipes com λ 1. O clipe adaptado é produto da descrição aprovada: guarda o sha256 da origem, da classe e do adaptador, e não herda a aprovação. A ficha salva sem proporção segue no porte de 1,80 m.

| Fatia | Entrega visível | Gate | Arquivos |
| --- | --- | --- | --- |
| 1. Esqueleto por medidas | cinco palitos de estaturas diferentes lado a lado | sha256 igual com fatores 1; pivôs e limites conferidos; 8 de 8 defeitos plantados recusados | novo `procedural/movimentos/gerar-esqueleto.js`, `modulos/movimento/src/validar.js` |
| 2. Adaptação das marchas e golpes | os palitos andando e golpeando em três classes, para ela aprovar | 13 de 13 por classe; 17 sha256 intactos; mistura dentro do limite | novo `modulos/movimento/src/adaptar.js`, `medidas.js`, `marcha.js` (a folga fixa de 12 mm passa a seguir λ), `tools/movimento/` |
| 3. Classe no corpo | o mesmo zumbi em três estaturas na página | 0 recusas de pele; autocolisão até 10 mm além da base; clipe exportado uma vez por classe | `esqueleto.js` e `ficha.js` do corpo, `tools/corpo/` |
| 4. Níveis de rig e auxiliares | antes e depois de coxa e joelho dobrados | corpo atual com o mesmo sha256; os três auxiliares sem baixar nenhuma junta | `esqueleto.js`, `tubos.js`, `medidas.js` do corpo |
| 5. Peso para malha qualquer e roupa | camiseta solta acompanhando os 13 clipes | 0 recusas no ombro pelo misto; roupa entra até 0,6% e 5 mm fora das dobras | novo módulo de pesos; contrato com a frente de roupa |
| 6. Boneco solto e Humanoid | morte por física na Unity, em três estaturas | sem tremer nem atravessar o chão em 20 quedas; cápsula cobre 90% do volume | dado novo no pacote, `tools/` da Unity |
| 7. Dedos, mandíbula, correntes | mão que fecha, cabelo que balança | clipes antigos com o mesmo sha256 | `corpo/`, com a frente do corpo |

As fatias 1 e 2 não tocam `familias/corpo` e podem correr já, desde que tenham plano, porque `modulos/movimento/` e `procedural/movimentos/` estão no território do plano ativo. As 3 e 4 esperam a imagem no corpo. O protótipo da 5 pode correr em paralelo.

## Riscos e parada
- A medida passa e o movimento adaptado parece errado. Na fatia 2 a pessoa vê as três classes; se ela reprovar uma classe em 3 rodadas, essa classe ganha descrição própria.
- Se a classe pedir mais de cinco conjuntos para cobrir o sorteio, estreitar a proporção da perna.
- Se o misto não zerar as recusas do ombro em duas tentativas, o peso automático fica só para roupa e acessório, tirado do corpo.
- Mão que entra na coxa muda com braço e bacia, e não a medi nos corpos adaptados. É o primeiro ensaio da fatia 3.

## O que ela não citou
Alcance do golpe e altura da mão mudam com a estatura, e o jogo precisa receber os dois números. A escala na raiz afeta colisor, velocidade e gravidade do script. Olhar para o jogador e pé em desnível pedem ajuste ao vivo. Clipe novo precisa nascer testado nas classes. Mancar e pose curvada são estado, e não esqueleto.

## Decisões dela
1. Velocidade fora do adulto: recomendo a do jogo entre 80 e 125% da perna adulta, e a proporcional fora disso, com criança mais lenta e gigante mais rápido.
2. Morte: recomendo clipe no adulto e boneco solto nos outros corpos.
3. Criança zumbi: a técnica permite, mas é escolha de conteúdo e afeta a classificação do jogo. Recomendo testar só com pessoas vivas em palito até ela decidir.
4. Primeiras classes: recomendo adulto, criança e robusto de perna curta.
