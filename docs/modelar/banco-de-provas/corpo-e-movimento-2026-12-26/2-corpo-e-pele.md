# Corpo, esqueleto e pele em níveis de detalhe

Termos: osso é um nó da árvore que move a malha; peso diz quanto cada osso move cada vértice; influências é o número de ossos por vértice; a mistura
linear (LBS) faz a média ponderada das matrizes dos ossos; pose de repouso é a pose em que a malha é presa aos ossos.

## 0. O que o repositório já tem

- Pesos e esqueleto: a operação `pesar` (`procedural/nucleo/operacoes/atributos.js:155`), 4 influências e teto de 32 ossos
  (`procedural/nucleo/nucleo.js:431-432`), atributos de osso na malha (`adaptador.js:180-201`) e LBS (`animacao.js:82`).
- Árvore de juntas com poses e avisos: `npm run esqueleto` (`tools/modelar/esqueleto.mjs`), humanoide de 1.750 mm aprovado.
- Forma: `corpoDeSecaoVariavel`, `loft`, `subdivisao`, booleanas com `manifold-3d`. A dependência tem `Manifold.levelSet` (malha a partir de campo
  implícito, `node_modules/manifold-3d/manifold.d.ts:645`); não achei uso dela.
- Lacunas vistas por busca: `tools/modelar/exportar-gltf.mjs` não menciona skin nem JOINTS; em `subdivisao.js` a única leitura de `st.pesos` (linha
  554) protege vértices, e não vi interpolação de peso para vértice novo; vértice sem peso sai com tudo zero (`adaptador.js:200`), e o glTF pede
  soma próxima de 1. O teto de 32 ossos não comporta um humanoide com dedos.
- Pesquisa anterior já indicou o sólido por esqueleto ao modo do Skin do Blender (`docs/modelar/pesquisas/ANALISES-DE-2026-10.md:46`).

## 1. Como gerar o corpo

| Método | Topologia na junta | Triângulos | IA por parâmetros |
|---|---|---|---|
| Partes rígidas | não há junta deformável; há interpenetração ou fresta | os menores | muito fácil |
| Seções ao longo do osso | total nos membros; a ramificação (ombro, quadril) precisa de regra própria | exatos: 2 x lados x (anéis - 1) por tubo | fácil |
| B-Mesh / Skin | quadriláteros, com triângulos perto das ramificações | controlados por nós e subdivisão | média: nós e raios |
| Implícito e extração | nenhum controle dos laços | definidos pelo tamanho da célula | fácil de escrever, difícil de corrigir |
| Malha-base deformada | ótima, porque é desenhada à mão | fixos | fácil dentro da família, nula fora |

- B-Mesh: o usuário dá esqueleto e esferas; a junta é costurada por casco convexo, triangulado e fundido em quadriláteros. Os autores dizem que não
  serve a arestas vivas nem a mecânica. https://diglib.eg.org/handle/10.2312/CGF.v29i7pp2169-2177
- Skin do Blender: raio por vértice, saída quase toda em quadriláteros, triângulos nas interseções.
  https://docs.blender.org/manual/en/dev/modeling/modifiers/generate/skin.html
- A contagem de triângulos do tubo é aritmética. As colunas "topologia" e "facilidade" são opinião minha, salvo o que está nas duas linhas acima.
- Implícito: não achei garantia documentada de que o `levelSet` dá a mesma saída bit a bit; precisa de ensaio. https://github.com/elalish/manifold

Opinião: o gerador deve ser "tubo por cadeia de ossos", com seções declaradas, número de lados e laços de junta como parâmetros, e uma costura de
ramificação (a ideia do B-Mesh, escrita aqui). O nível 0 usa o mesmo gerador sem costura: cada tubo fica fechado e preso a um osso. Assim o núcleo
conhece cadeia, ramificação e raio, e não conhece humanoide.

## 2. Pesos

| Método | O que é | Custo em JS sem dependência (estimativa minha) | Limite |
|---|---|---|---|
| Por construção | o gerador sabe a que osso cada anel pertence e faz a transição perto da junta | muito baixo | só vale para malha gerada por ele; ramificação precisa de suavização |
| Distância ao osso | peso pelo osso mais próximo | muito baixo | pega o membro vizinho |
| Calor | difusão na superfície a partir do osso visível | médio: Laplaciano esparso e solver iterativo | superfície conectada e teste de visibilidade |
| Geodésico em voxels | distância por dentro do volume | médio | resolução da grade |
| Biarmônico limitado (BBW) | otimização no volume, pesos entre 0 e 1 | alto | exige malha de tetraedros e programação quadrática |

- Calor (Pinocchio): resolve -Δwᵢ + H wᵢ = H pᵢ, com H = c/d² se o segmento até o osso fica dentro do corpo e zero se não fica, c = 1. O mesmo
  artigo diz que usar só proximidade dá artefato sério e que a transição deve ter largura proporcional à distância entre a junta e a superfície.
  https://people.csail.mit.edu/ibaran/papers/2007-SIGGRAPH-Pinocchio.pdf
- Voxels: aceita malha aberta, não manifold, com interseções e várias partes (li só o resumo). https://diglib.eg.org/handle/10.2312/15001
  Há patente da Autodesk sobre o método: https://patents.google.com/patent/US9836879. Não a analisei.
- BBW: tetraedros e programa quadrático; a demonstração usa tetgen e MOSEK. https://www.cs.toronto.edu/~jacobson/weblog/2937.html
  https://www.cs.toronto.edu/~jacobson/weblog/1996.html

Opinião: pesos por construção, com a meia largura da transição igual a um fator vezes o raio do membro na junta (parâmetro declarado), mais uma
passada de suavização de número fixo nas ramificações. Calor fica como segunda opção se o ombro ou o quadril reprovarem. Para ser determinístico:
ordem por índice, número fixo de iterações e arredondamento final antes de normalizar.

## 3. Defeitos da mistura linear e correções

- Dobra: a junta perde volume, e a 180 graus a geometria vizinha encolhe até quase zero.
  https://docs.blender.org/manual/nb/dev/modeling/modifiers/deform/armature.html
- Torção: o antebraço ou o ombro fecha, porque se faz a média de matrizes. https://users.cs.utah.edu/~ladislav/kavan08geometric/kavan08geometric.pdf
- Quatérnio dual (DQS, mistura que preserva a rotação): elimina o fechamento, pode virar pelo caminho curto (https://users.cs.utah.edu/~ladislav/dq/)
  e incha na dobra (https://la.disneyresearch.com/wp-content/uploads/Real-time-Skeletal-Skinning-with-Optimized-Centers-of-Rotation-Paper.pdf).

| Correção | glTF | Unity |
|---|---|---|
| LBS | é o único esquema da especificação | nativo |
| Quatérnio dual | não há | não achei suporte nativo; há código de terceiros, e o produto não pode usá-lo |
| Ossos de torção | são juntas comuns | funcionam como ossos; em Generic o valor tem de vir assado no clipe ou de script |
| Forma corretiva (morph: deslocamento de vértices ligado a um peso) | sim; o canal de animação `weights` existe | blend shape; glTFast importa só parte dos casos |
| Laços de aresta na junta e raio de transição | é só malha e peso | igual |

Fontes: glTF https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html (LBS; 4 influências por conjunto; o leitor pode suportar um só conjunto);
canais https://raw.githubusercontent.com/KhronosGroup/glTF/main/specification/2.0/schema/animation.channel.target.schema.json;
DQS na Unity, relato da comunidade e não documentação: https://discussions.unity.com/t/unity-and-dual-quaternion-skinning/431001;
Humanoid distribui torção por ajuste do Avatar, o que não se aplica a Generic:
https://docs.unity3d.com/ScriptReference/HumanDescription-lowerArmTwist.html

Três laços no cotovelo e no joelho é prática repetida por fóruns e blogs de fornecedor, sem norma. Deve ser parâmetro, e o valor sai de ensaio.

Ponto de entrada na Unity: o glTF é lido pelo pacote glTFast, que suporta skins com até 4 influências e importa clipes para Mecanim sem atribuí-los;
a tabela não fala em Avatar. https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@6.8/manual/features.html
O Avatar Generic pode ser criado por script: https://docs.unity3d.com/ScriptReference/AvatarBuilder.BuildGenericAvatar.html

## 4. Escala de níveis

Referências citáveis:

- Unity, guia antigo: 300 a 1.500 triângulos por malha no celular, 1.500 a 4.000 no desktop, cerca de 30 ossos.
  https://docs.unity3d.com/2018.2/Documentation/Manual/ModelingOptimizedCharacters.html
- Demonstração móvel com centenas de soldados vistos de longe: 360 triângulos cada, 210.000 por quadro na cena a cerca de 30 quadros por segundo.
  https://developer.android.com/games/optimize/geometry
- Humanoide mínimo: 15 ossos (quadril, coluna, cabeça, 6 das pernas, 6 dos braços).
  https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/humanoid.md
- MetaHuman, teto muito detalhado: corpo de 30.500 a 1.507 vértices com 8 a 4 influências; cabeça de 713 a 26 juntas. Um só conjunto de juntas, e
  cada nível menos detalhado exclui parte delas.
  https://dev.epicgames.com/documentation/en-us/metahuman/platform-support-and-lod-specifications-for-metahumans
- Mão: o OpenXR define 26 juntas por mão, contadas palma e punho. https://registry.khronos.org/OpenXR/specs/1.1/man/html/XR_HAND_JOINT_COUNT_EXT.html
- Rosto: o ARKit define 52 formas. https://docs.unity3d.com/Packages/com.unity.live-capture@1.1/api/Unity.LiveCapture.ARKitFaceCapture.FaceBlendShape.html
- Unity importa até 4 influências por padrão e até 32 em modo próprio. https://docs.unity3d.com/Manual/FBXImporter-Rig.html

Escala proposta (opinião; as faixas de ossos e triângulos são ponto de partida para medir):

| Nível | Ossos | Triângulos | Influências | Mãos e rosto | Deformação |
|---|---|---|---|---|---|
| 0, rígido | 19 a 22 | 300 a 1.500 | 1 | mão em bloco, sem rosto | nenhuma |
| 1, simples contínuo | 19 a 22 | 1.000 a 4.000 | 2 | polegar e bloco, sem rosto | laços e pesos |
| 2, médio | 30 a 55 | 4.000 a 10.000 | 4 | dedos; mandíbula e olhos | mais torção e poucas corretivas |
| 3, detalhado | 55 a 75 ou mais | acima de 10.000 | 4 | dedos completos; formas faciais | corretivas |

O limite de 4.000 e o de 10.000 entre os níveis 1, 2 e 3 são escolha minha, sem fonte que os fixe. Com 40 inimigos, 1.500 triângulos cada somam
60.000 e 5.000 somam 200.000, perto do total da cena móvel citada. Para o primeiro uso eu partiria do nível 1.

Os 19 são os 15 obrigatórios mais peito, pescoço e dois ombros, pela regra de caminhos abaixo.

Os níveis de distância (LOD) devem sair do próprio gerador, com menos lados e anéis. O Mesh LOD da Unity simplifica sem considerar pesos e não reduz
o custo de deformar: https://docs.unity3d.com/Manual/lod/mesh-lod-introduction.html

O que os níveis têm de comum para um clipe servir a vários:

- Em Generic, a curva aponta o objeto por caminho de nomes (https://docs.unity3d.com/ScriptReference/AnimationClip.SetCurve.html). Logo o tronco da
  árvore precisa ser idêntico: inserir `chest` ou `shoulder` no meio muda o caminho de tudo abaixo.
- Regra proposta: os ossos do tronco da árvore existem em todos os níveis, mesmo sem vértice; o que varia entra como folha ou ramo novo (dedos,
  mandíbula, torção).
- Mesma pose de repouso, mesmos eixos, e translação animada só no quadril, para o clipe aceitar proporções diferentes. Rotação igual em corpos de
  proporção diferente ainda pode fazer o pé atravessar o chão; isso é correção de animação, fora deste tema.

## 5. Convenções

- Eixos e unidade: glTF é destro, +Y para cima, frente em +Z, direita em -X, distâncias em metro (seção 3.4 da especificação).
- Malha e juntas: a transformação do nó da malha com skin é ignorada; as juntas têm uma raiz comum; peso não é negativo e soma 1 (mesma fonte).
- Pose de repouso: o Humanoid da Unity e o VRM 1.0 pedem T (https://docs.unity3d.com/Manual/ConfiguringtheAvatar.html,
  https://vrm.dev/en/vrm/vrm_features/). Generic não pede. Opinião: A (braços a uns 45 graus) deforma melhor o ombro em quem passa o tempo com os
  braços baixos; o custo é não coincidir com o Humanoid sem uma pose de conversão. Recomendo A, com a pose gerada por parâmetro.
- Rotação de repouso: o núcleo usa identidade no pivô (`animacao.js:82-104`), com a matriz inversa sendo só translação. Recomendo manter, e declarar
  em cada junta os eixos de flexão, abertura e torção e o curso, como o `esqueleto.mjs` já faz com um eixo.
- Nomes: estáveis, sem espaço nem barra, com lado no nome e par espelhado declarado. O perfil humanoide usa uma lista com os papéis do VRM; os nomes
  são dado do perfil, fora do núcleo.
- Não humanoides: o núcleo conhece árvore, cadeia, papel livre e par. Quadrúpede, cauda e máquina são outros perfis. Clipe só é compartilhado dentro
  do mesmo perfil; entre perfis seria retargeting (transferir animação entre esqueletos), que não recomendo agora.
- Hierarquia: `raiz` parada acima do `quadril`, para a escolha de raiz no lugar; depois coluna, pescoço e cabeça; membros saem do tronco.

## 6. Dados de proporção

- ANSUR II: 93 medidas de 4.082 homens e 1.986 mulheres do Exército dos EUA, em CSV público; a amostra não representa a população geral, e a coluna de
  massa está em hectogramas. A página não declara licença. https://www.openlab.psu.edu/ansur2/ Não baixei os arquivos.
- Drillis e Contini (1966), fração da estatura: braço 0,186, antebraço 0,146, mão 0,108, coxa 0,245, canela 0,246. Vi em fontes secundárias
  (https://riderheight.com/methodology, https://github.com/roccopaoloni/ulti/issues/217); não conferi no original. A razão varia muito entre pessoas
  (https://www.openlab.psu.edu/2018/02/05/proportionality-constants, lido só pelo resumo de busca).
- O `proporcoes.json` atual usa 330/1750 = 0,189 no braço, 0,131 no antebraço e 0,246 na coxa e na canela. É um robô, e não precisa seguir a tabela.
- Zumbi e criatura são exagero de propósito: a tabela serve de ponto de partida, e a pessoa aprova a silhueta.

## Recomendação

Um gerador de corpo por cadeias de ossos com seções, laços de junta e pesos por construção, em JavaScript, sobre a árvore de juntas e as peças de LBS
que já existem. LBS com 4 influências como alvo único; torção por ossos de torção e, só onde a imagem reprovar, forma corretiva. Entregar primeiro o
nível 0 e o nível 1. Antes disso o exportador precisa gravar skin no glTF.

Argumento contrário: a costura de ombro e quadril é a parte difícil, e o implícito a resolve sozinho, sem código de topologia. Cairia a recomendação
se a costura não passar no ensaio 2 em algumas rodadas e a malha do `levelSet` deformar sem reprovação no mesmo ensaio. Uma malha-base humanoide
escrita uma vez também venceria se o único corpo do projeto fosse humanoide, o que não é o caso declarado.

## Decisões que cabem à pessoa

1. Visual do inimigo: partes separadas visíveis (nível 0) ou corpo contínuo (nível 1). Recomendo contínuo, com o nível 0 como primeira prova.
2. Pose de repouso A ou T. Recomendo A.
3. Dedos no primeiro inimigo. Recomendo não: polegar e bloco.
4. Níveis 2 e 3 (rosto, corretivas) agora ou só quando um objeto pedir. Recomendo quando pedir, reservando os nomes.
5. Aparelho alvo do jogo (celular ou computador), que define o teto de triângulos com 40 em cena.

## Ensaios baratos

1. Um braço de dois ossos, exportado com skin e aberto na Unity com Avatar Generic: confirma glTFast, caminhos, eixos e clipe.
2. Ombro com os três métodos (costura, `levelSet`, partes rígidas), mesmas poses extremas, vistas lado a lado para a pessoa.
3. Cotovelo com 1, 2 e 3 laços e antebraço torcido 90 e 150 graus, com e sem osso de torção.
4. Pesos por construção contra calor no quadril.
5. Rodar o `levelSet` duas vezes, em processos separados, e comparar os bytes.
6. Cena na Unity com 40 cópias a 1.500 e a 5.000 triângulos no aparelho alvo.

## Sem resposta

- Orçamento atual e oficial de triângulos e ossos para o aparelho alvo: os guias achados são antigos ou de outro contexto.
- Determinismo do `levelSet` e se ele preserva alguma marca de qual osso gerou cada ponto.
- Como a `subdivisao` deve interpolar pesos, e se o teto de 32 ossos pode subir sem afetar o render da bancada.
- Se o Generic da Unity recebe blend shapes e ossos de torção por este caminho de importação sem script próprio.
- Texto integral dos artigos de voxels e BBW; o manual do Blender sobre pesos automáticos recusou a leitura (403).
