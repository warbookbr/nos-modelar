# Inventário: o que há para personagem com ossos e animação

Termos. Pele (skinning): cada vértice segue um ou mais ossos com um peso. LBS (linear blend skinning): a posição do vértice é a média ponderada do que cada osso faria com ele. Pose de ligação (bind pose): a pose em que os pesos foram definidos. Clipe: animação com quadros ao longo do tempo.

## Resposta curta

Existe um caminho de pele incompleto e sem uso: o núcleo grava ossos e pesos, o adaptador os põe nos vértices e há a conta das matrizes. Nada desenha a deformação, nada a exporta, nenhuma peça a usa, nenhuma ferramenta a mede. Só os testes a exercitam (`tools/oficina/oficina.test.ts:877-900`).

Há também um segundo "esqueleto", sem ligação com o primeiro: a árvore de proporção para robô de peças rígidas (`tools/modelar/esqueleto.mjs`, `src/autoria/esqueleto-de-bolas.js`).

## Ensaios feitos (scripts em `ensaios/`)

`ensaio-pele.mjs`: um braço (loft de 7 anéis, 12 lados, 2 ossos, `pesar` por caixa de seleção, cotovelo a 90 graus, pele calculada no próprio script).

- Passa: receita, núcleo, adaptador (16 números por vértice, 2 ossos) e `montarAnimar`. Os anéis do antebraço giram certo em torno do cotovelo.
- O anel do cotovelo, com peso meio a meio, fica com raio mínimo de 35,4 mm contra 50 mm. É a perda de volume conhecida do LBS a 90 graus.
- O glTF sai com `POSITION` e `NORMAL`, sem `skins`, sem `animations`, sem `JOINTS_0`/`WEIGHTS_0`. O exportador não avisa que descartou ossos.
- Os pesos entram na forma canônica do neutro (determinismo coberto).

`ensaio-ops.mjs` e `ensaio-uniao-e-doc.mjs`:

- `espelha` depois do `pesar`: 36 de 72 vértices sem peso. `extruda`: os 4 novos sem peso. `unir` (união booleana de dois sólidos): 24 de 68 sem peso. Nenhum dá aviso.
- `transladar` a malha não move o pivô dos ossos.
- `npm run descrever` de uma receita com ossos passa e não diz nada sobre ossos nem pesos.
- `adaptarThree`, o adaptador da bancada, não devolve nada de pele. Não há `skinIndex`, `SkinnedMesh` nem `uOssos` implementado no repositório; `uOssos` só aparece em comentário (`procedural/nucleo/animacao.js:175`).

Dois defeitos de documento, na skill `criar-peca` (`references/operacoes-procedurais.md:1570-1578`):

- Ela mostra `ESQUELETO = {ossos:{b0:{...}}}`. O código exige lista; o objeto quebra com `map is not a function` (`procedural/nucleo/nucleo.js:434`).
- Ela mostra trilha com `parte|osso`. O código só lê `parte` (`animacao.js`, `montarAnimar`, a partir da linha 126); com a chave `osso` o osso não se mexe e não há erro.

## Tabela

Esforço é estimativa minha (opinião): P pequeno (uma função e teste), M médio (um módulo), G grande (vários módulos ou formato salvo).

| Capacidade | Estado medido | Arquivo e linha | Esforço |
|---|---|---|---|
| Declarar ossos (nome, pai, pivô em metro), recusa de ciclo e pai inexistente | existe sem uso; só pivô, sem orientação de repouso nem limite de giro | `procedural/nucleo/nucleo.js:431-455` | M |
| Teto de 32 ossos | funciona; o número vem de um limite de shader que não existe aqui. Basta para humanoide sem dedos (opinião) | `nucleo.js:431` | P |
| `pesar`: peso por vértice, acumulado, com seleção | funciona, sem uso em peça. Seleção por `v`, `f`, `grupo`, `regiao`, `origem`, `porta`, `alias`, `onde` (`nucleo.js:2123`). Nenhum peso automático por distância ao osso, nem suavização | `operacoes/atributos.js:146-170` | G (peso automático) |
| Peso preservado por operação que cria vértice | falta em `espelha`, `extruda` e booleanas (ensaio); a booleana diz isso no comentário | `operacoes/booleanas.js:62-65`, `transformacoes.js:233` | M |
| Espelhar pesos trocando direito por esquerdo | falta | `transformacoes.js:233` | M |
| Vértice sem peso | falta aviso; o adaptador grava índice e peso zero | `adaptador.js:189-201` | P |
| Malha com ossos no adaptador (4 influências, normalizadas) | funciona, sem consumidor | `adaptador.js:180-248` | - |
| Matrizes de osso por quadro (LBS), trilhas por canal, smoothstep | funciona na CPU, só em teste. Giro em ângulos de Euler, sem quaternion | `animacao.js:59-105`, `126-180` | M |
| Deformação desenhada na tela | falta (nem GPU nem CPU) | `src/autoria/adaptar-three.js`, `src/bancada/` | M |
| `ANIMACOES` vindo da receita | falta: `executarReceita` não lê; só `executar()`, que nenhum produto chama | `src/autoria/executar-receita.js:86-93`, `procedural/nucleo/executor.js:16` | M |
| Loft com seção livre por estação | funciona; é o gerador mais direto para membro e tronco (opinião) | `operacoes/geradores-avancados.js:375` | P |
| `subdivisao` (superfície suave a partir de gaiola) | funciona; peso só pode ser posto depois, sobre os vértices finais; não há herança da gaiola para a pele (não ensaiado) | `operacoes/subdivisao.js:392`, `554` | M |
| `gomo` (estofado) | funciona, mas parte de uma caixa alinhada aos eixos; não serve a corpo orgânico | `procedural/familias/estofado/formas.js:16-28` | - |
| Queda do pano (XPBD, restrições de posição) | funciona; é a única simulação no tempo que achei. O apoio é um perfil extrudado em x, não um corpo; o cabo e a curva são equilíbrio estático | `procedural/familias/tecido/queda.js:1-20`, `cabo/curva.js:1-18` | G (roupa sobre corpo) |
| Árvore de proporção com espelho e poses | funciona em robô. Cada junta tem um eixo só e um curso; ombro e quadril pedem três | `tools/modelar/esqueleto.mjs:14-39`, `esqueleto-de-bolas.js:59` | M |
| Aviso de membro atravessando outro e de pé abaixo do chão, por pose | funciona, analítico, sobre bola e cápsula, não sobre a malha | `esqueleto-de-bolas.js:116` | P a M |
| Ligação da árvore de proporção com o `ESQUELETO` do núcleo | falta (ids, unidade mm e m, formatos diferentes) | `esqueleto.mjs`, `nucleo.js:431` | M |
| Articulação (`mecanifica.articulacao@1`): curso e colisão | funciona para peça rígida: revolução ou prismática, um grau de liberdade, curso amostrado | `procedural/extensoes/articulacao/declaracao.js`, `src/autoria/conferir-articulacao.js:117` | não serve à pele |
| glTF: nós em hierarquia pelas juntas | funciona só em montagem rígida: nó vazio por junta, sem animação | `modulos/exportador-gltf/src/montagem.js:7-20`, `tools/modelar/exportar-gltf.mjs:156` | M (robô rígido animado) |
| glTF: pele (`skins`, `JOINTS_0`, `WEIGHTS_0`, matrizes inversas de ligação) | falta | `modulos/exportador-gltf/src/gerar-gltf.js:248` | M |
| glTF: clipes (`animations`) | falta | idem | M |
| glTF: toda face precisa de `parte` | funciona; a recusa vale também para personagem | `gerar-gltf.js:253` | - |
| Conferências de deformação (volume na dobra, autointerseção na pose, pé que escorrega, ciclo que fecha) | falta | não há arquivo | G |
| Ver pose ou movimento (imagem por pose, filme) | só as vistas por pose do esqueleto de bolas (`--vistas`); para malha e clipe, falta | `tools/modelar/esqueleto.mjs:26-29` | M |

## O que mudaria no exportador glTF

Pela estrutura do glTF 2.0 (conhecimento meu, a confirmar pelo tema de formato): ossos viram nós em árvore, a primitiva ganha `JOINTS_0` e `WEIGHTS_0`, o arquivo ganha `skins` com uma matriz inversa de ligação por osso, e cada clipe vira uma entrada em `animations`. Duas coisas do código atual pesam: o exportador separa vértices por normal e uv (`gerar-gltf.js`, chave na linha 436), e os pesos precisam acompanhar essa separação; e o vértice sem peso, que o adaptador deixa em zero, precisaria de um osso raiz, porque o formato espera pesos que somam 1.

## Ferramentas de olhar e comparar

- `olhar-bancada`, `olhar-montagem`, `olhar.mjs`, `luz-rasante`: malha parada. Servem para a forma na pose de ligação.
- `antes-e-depois`: serve para forma entre dois commits; não compara poses nem tempo (cabeçalho de `tools/modelar/antes-e-depois.mjs`).
- `vestir`: só pano sobre móvel.
- `conferir:cena`: lê `.glb` e confere caixas, apoios e sobreposição (cabeçalho de `conferir-cena.mjs`); serviria a 40 inimigos parados, não a pose.
- `conferir:juntas`: mede vão e coplanaridade entre faces (marcenaria e mecânica). Apesar do nome, não trata junta de corpo.

## Agentes, skills e mapa

Servem como estão: `implementador`, `revisor-adversarial` (núcleo e formato salvo), `desenhador-de-contorno` e `desenhista-de-prancha` (referência do corpo parado).

Servem em parte: `critico-visual` só lê imagens (`tools: Read`), então julga pose em quadros, não movimento; e as cinco entradas descritas nele são de forma. `modelador`, `alinhar-modelagem`, `criar-peca` e `laco-de-modelagem` servem para a malha na pose de ligação, mas pedem peça em partes nomeadas com contatos declarados e nada dizem de peso, pose ou clipe.

Supõem outro assunto: `auditar-montagem` (conjunto rígido), `modelar-carro-low-poly`.

`npm run lugar` não tem ficha de personagem nem de animação: só peça, plano, defeito, documentar e pesquisar. O único plano ativo é o da exportação de receita, então este módulo exige plano novo aprovado antes de código. O backlog cita uma tabela de proporções de humanoide, condicionada a um segundo robô (`docs/modelar/planos/BACKLOG.md:395`).

## `importar_modelar.py` (jogo): o que supõe peça sem ossos

Arquivos em `(repositório do jogo) ferramentas/`.

- `exportar_peca` (linha 156) chama `exportar:gltf` sem opção de ossos ou clipes; hoje o personagem chegaria como estátua, sem erro. O formato `obj` não tem pele.
- `conferir_peca` (126) usa só `npm run descrever`, que não olha pesos.
- `comparar` (225) mede caixa, triângulos, cores e normais invertidas, só da geometria parada.
- O leitor `ler_peca` de `cidade_gen/construcao.py` (102-194) lê posição, normal, índice e cor; recusa nó com giro ou escala (162), e um nó de osso costuma ter giro; ignora `skins` e `animations`. Ele aplica a transformação do nó à malha, o que o glTF manda ignorar em malha com pele (de memória, a confirmar).
- `copiar_receita` (54) leva só os `.js`, `.json` e `referencias/*.md` da pasta da peça; um clipe ou corpo compartilhado fora dela não seria guardado.
- Não li os pacotes do projeto Unity: se há importador de glTF e como ele cria o avatar Generic ficou sem verificar.

## Recomendação

Tratar o que existe como protótipo de formato, e não como base pronta. Aproveitar: `ESQUELETO`, `pesar`, a conta de matrizes e a ideia de árvore com espelho. Começar por fechar uma fatia fina de ponta a ponta (braço de dois ossos, um clipe, glTF com pele, aberto na Unity) antes de modelar corpo, porque o risco maior está no destino, que hoje não recebe nada.

Argumento contrário: para o primeiro inimigo, um boneco de peças rígidas, uma parte por osso, reaproveitaria a montagem com articulação e a hierarquia que o glTF já grava, sem peso nenhum; faltariam só os clipes. O que derrubaria a minha recomendação: a pessoa aceitar o visual de juntas separadas no primeiro jogo, ou o ensaio de 40 inimigos com pele reprovar em desempenho. O que a reforça: pele com peso 1 por parte faz o mesmo visual numa malha só, e não fecha o caminho para corpo contínuo depois.

## Decisões da pessoa

1. Corpo do primeiro inimigo: peças rígidas separadas ou superfície contínua que dobra?
2. Dedos, rosto e roupa solta entram no primeiro inimigo? Isso define o número de ossos e se há pano em movimento.
3. A deformação precisa ser vista aqui, na bancada, ou basta um filme ou folha de quadros gerada por comando?
4. O módulo ganha plano próprio agora, ou espera o plano da exportação de receita encerrar?

## Ensaios baratos

- Escrever à mão um `.glb` com pele a partir do braço do ensaio e importar na Unity como Generic. Responde o importador, os eixos e a raiz parada.
- O mesmo braço com peso em rampa em 3 e 5 anéis, a 45, 90 e 135 graus, em folha de imagens, para a pessoa dizer a partir de que quantos anéis a dobra é aceitável.
- Um corpo de um loft por membro unido por booleana, para medir quantos vértices ficam sem peso e se a costura aguenta a dobra.
- Na Unity, 40 cópias com pele e o número de ossos escolhido, medindo o quadro.

## Sem resposta

- Como a Unity do jogo importa glTF e monta o avatar.
- Se a herança de peso pela `subdivisao` e pelas booleanas cabe sem quebrar a identidade dos vértices.
- Se `pose-de-montagem.js` e a conta de `animacao.js` podem virar uma só.
- Não ensaiei a bancada no navegador; a ausência de pele nela vem da leitura do código e do retorno de `adaptarThree`.
- Não rodei a suíte nem os gates, conforme o brief.
