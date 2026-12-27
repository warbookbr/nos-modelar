# 5. O que o motor de carros ensina, e o processo para fazer pessoas com agentes
Marcas: [m] medido por mim em 2026-12-26 sobre o commit `874616807`; [l] lido, com a fonte; [s] suposição. Scripts: `5-amostra.mjs`, `5-analisar.mjs`, `5-busca.mjs`, `5-cruza.mjs`, `5-custo.mjs`; rodam depois de `git archive HEAD procedural modulos src tools package.json docs/modelar/ferramentas-por-objeto.json | tar -x -C tmp/motor-humanoide/base5` (criar a pasta antes).
## Recomendação
Fixar primeiro um contrato pequeno entre corpo, roupa, movimento e pacote, e só depois abrir as frentes. Um plano-raiz em rascunho gera planos filhos curtos, com no máximo três construindo ao mesmo tempo. O plano humanoides ativo encolhe: termina as fatias 3, 4 e 5 (imagem, pintura e o primeiro zumbi no jogo) e entrega as fatias 6 e 7 aos filhos. Alternativas descartadas: um plano só para tudo, porque quase todas as fatias caem em `ficha.js` e `camadas.js` e ficariam em fila; e abrir roupa e corpo já, cada um com o seu formato, porque hoje a roupa cita tubo e anel do gerador (`ficha.js`, campo `trechos`) e quebraria na primeira troca do modo de fazer o corpo. Há um achado que muda o plano atual. Dos 48 zumbis de compleição sorteada (0,85 a 1,20), 1 é recusado nas 17 poses e 21 são recusados nos 13 clipes; só 27 (56%) passam nos dois [m]. Os 95% anotados na fatia 2 olham repouso e poses. As recusas são de volume no ombro direito no `golpe-a` (13), na canela direita em `perseguir-b` (10) e no ombro esquerdo no `golpe-b` (2). Entre 48 pessoas vivas, 31 (65%) passam em tudo, e o pescoço em `perseguir-b` é a causa mais comum. `npm run corpo -- guardar` chama `conferirFicha`, que não roda clipe, então grava um personagem que falha no golpe.
## 1. Anatomia do motor de carros
A família tem 4.033 linhas de código e 4.603 de teste em 25 arquivos, 46 parâmetros (18 são escolhas, com 51 opções), 75 restrições, 19 perfis e 2 estilos [m]. Cresceu em 13 planos concluídos entre 18 e 26 de dezembro [l, `PLANOS-ENCERRADOS.md`].

| Mecanismo | O que faz | Para pessoas |
|---|---|---|
| Camada com dono | esqueleto, corpo, estufa, ombro, vidros, detalhes e rodas; cada uma lê as de baixo e só escreve no próprio volume (`REVISAO-DO-MOTOR.md`) | copiar a regra de dependência; a prova por hash de camada intacta só vale para o que não se funde na malha contínua |
| Contrato com faixa e recusa | `familia.json`: faixa, restrição com motivo e o valor que serve | copiar; a recusa que dá o valor fez um agente novo acertar o SUV na segunda chamada |
| Perfil | modelo inteiro com nome e motivo, aprovado e preso por hash | copiar como pessoa de referência por porte e nível, poucas |
| Estilo | fatores e ajustes sobre o perfil, com faixas e cores próprias; deu 38 carros sem 38 perfis | copiar para estilo; nível de detalhe é outro eixo, porque muda malha, ossos e imagem |
| Sorteio | 1.140 pedidos a até 7% da medida; 1.011 construídos e 129 recusados | copiar desde a primeira fatia, com pose e clipe dentro |
| Aprovação | mecânica (hash), crítico uma vez, pessoa por perfil | copiar por assunto: forma, roupa, pintura e movimento separados |
| Ficha e skill | ficha de até 4.000 bytes, skill de até 500 palavras | copiar, com uma ficha por camada, porque as sete não cabem numa |

Deu certo, com número. O gerador com alinhamento e uma crítica foi o escolhido às cegas contra a receita à mão (362.686 contra 439.379 tokens). O caminho sem crítica custou 122.144 e deixou dois defeitos que nenhuma medida acusou. Depois do motor pronto, agentes novos fizeram hatch, SUV, van, conversível e os dois estilos só com ficha e skill, com até duas chamadas nos três últimos tipos de carro; o hatch levou 299 s e 134.395 tokens. Custou caro. As rodadas do começo do motor gastaram de 191 a 359 mil tokens cada uma, e as finais, de 64 a 112 mil. A comparação com a prancha só compensou no carro de base. As restrições são contas com frações copiadas da geometria, e o comentário de `contrato.js` já não se lê de uma vez. Aprovar a família leva quase 9 minutos, mesmo quando muda só um estilo (`BACKLOG.md:461`). Falhou, e por quê. Na primeira semana a aprovação testou perfis e extremos de um parâmetro por vez; quando se sortearam tamanhos vizinhos, 612 de 1.011 carros tinham face fina. A causa era de desenho, dois cantos a milímetros um do outro, e corrigir no desenho deixou 6. O padrão da família ficou diferente do que a pessoa tinha aprovado e pediu um plano para igualar. O crítico apontou como defeito a coluna grossa que a pessoa preferiu. Não serve para pessoas: a interseção de três vistas, a restrição escrita à mão para cada encontro e a aprovação só da forma parada. O corpo dobra e veste, então o defeito depende de corpo, roupa e pose juntos, e a recusa sai da medida na malha. A restrição escrita fica para o que se sabe antes de gerar, como o degrau entre regiões vizinhas.
## 2. Arquitetura proposta
O núcleo recebe só operação sem domínio: assentar uma casca sobre uma superfície com folga, passar pesos de uma malha a outra, medir penetração entre duas malhas, coordenada de imagem e redução de malha. A palavra camisa não entra nele. Cada peça depende só das que estão acima:

| Peça | Onde mora | Lê | Publica |
|---|---|---|---|
| Contratos e lugares | `procedural/humanoide/` (novo, só dados e validação) | nada | os formatos abaixo |
| Esqueleto e movimento | `procedural/movimentos/`, `modulos/movimento/` | contratos | `modelar.esqueleto@1`, clipes por porte |
| Corpo, rosto, cabelo | `procedural/familias/corpo/` | esqueleto | superfície do corpo |
| Roupa | `procedural/familias/roupa/` (novo) | só a superfície publicada | peças vestidas |
| Acessório, depois armadura | `procedural/familias/acessorio-de-corpo/` (novo) | superfície e soquetes | peças rígidas presas a osso |
| Pintura e tecido | `modulos/textura/` | zonas, lugares e coordenada de imagem | imagens |
| Pacote | `modulos/pacote-humanoide/` (novo), sobre `exportador-gltf` | tudo acima | `.glb` e manifesto |

Rosto e cabelo ficam na família do corpo, como camadas, porque a costura do pescoço e a linha do cabelo dependem dela. Armadura é um conjunto de acessórios com folga de junta e só vira família se isso não bastar. O contrato a fixar cedo tem um princípio: ninguém cita tubo, anel nem número de face. Um lugar é um ponto do esqueleto com direção, e o corpo responde onde está a pele ali. Assim o corpo muda de técnica sem a roupa saber. Exemplo, com valores ilustrativos:

```json
{ "formato": "modelar.humanoide@2", "id": "guarda-01", "semente": 7, "estilo": "cartoon", "nivel": "simples",
  "camadas": {
    "porte":      { "versao": 1, "altura": 1720, "proporcao": { "perna": 0.51, "ombro": 1.04, "cabeca": 1.10 } }, "compleicao": { "versao": 1, "regioes": { "barriga": 1.10 } },
    "rosto": { "versao": 1 }, "cabelo": { "versao": 1 }, "estado": { "versao": 1, "nome": "vivo" }, "pintura": { "versao": 1 }, "veste": [ { "ref": "camiseta-01", "sha256": "..." } ], "leva": [ { "ref": "mochila-01", "sha256": "...", "soquete": "costas" } ] } }
{ "formato": "modelar.lugar@1", "nome": "barra-da-manga.E", "osso": "braco.E", "em": 0.5, "volta": 90 }
{ "formato": "modelar.superficie-do-corpo@1", "esqueletoSha": "...", "nivel": "simples", "vertices": [], "faces": [], "pesos": [], "cantos": [], "zonas": [], "lugares": {}, "folgaMinima": {}, "poseDeRepouso": "bracos-45" }
{ "formato": "modelar.roupa@1", "id": "camiseta-01", "modo": "casca", "ordem": 1, "cobre": [ { "de": "gola", "ate": "barra-da-camisa" } ], "folga": { "peito": 12 }, "espessura": 3, "barras": [], "pesos": "do-corpo", "escondePele": true, "tecido": "malha" }
{ "formato": "modelar.pacote-humanoide@1", "ficha": "sha", "esqueleto": "sha", "clipes": [ "sha" ], "soquetes": [], "malhas": [ { "nivel": "perto", "sha256": "...", "triangulos": 0, "ossosPorVertice": 2 } ], "imagens": [], "aprovacoes": {} }
```

A diferença para `modelar.humanoide@1`: altura e proporção deixam de ser a lista com só `"1.80"`; cada camada ganha versão própria, para a roupa mudar sem migrar rosto; roupa e acessório saem da ficha e entram por referência com sha; nível e estilo aparecem. `modo` da roupa é `pintada`, `casca` ou `solta`, e a de hoje migra como `pintada`. A superfície é calculada e não se salva, salvo três corpos gravados em `tools/fixtures/` (magro, médio e largo), que deixam a roupa trabalhar antes de o corpo novo existir. A migração de 1 para 2 precisa dar o mesmo sha256 nas quatro fichas salvas.
## 3. Regras do repositório e os planos
O limite é de 6 planos ativos e mais 3 de núcleo, com 2 em uso; cada um tem até 300 linhas e território sem sobreposição (`tools/mapa/planos.mjs`). O plano-raiz já existe, com `**Tipo:** raiz`, fica em rascunho e não se ativa. O limite real é o território: o plano ativo segura `corpo/`, `movimento/`, `textura/`, `exportador-gltf/` e três arquivos do núcleo.

| Ordem | Plano filho | Território | Quando corre |
|---|---|---|---|
| A | Contrato, lugares, três corpos gravados e amostragem | `procedural/humanoide/`, `tools/humanoide/`, `tools/fixtures/humanoide/` | já, ao lado das fatias 3 a 5 do atual |
| B | Estatura, proporção e clipes recalculados | `procedural/movimentos/`, `modulos/movimento/`, `tools/movimento/` | depois da fatia 5 |
| C | Corpo e rosto por nível, começando pelo simples | `procedural/familias/corpo/`, `tools/corpo/` | depois da fatia 5 |
| D | Roupa (núcleo sim) | `procedural/familias/roupa/`, `procedural/nucleo/operacoes/assentar.js` | depois de A, sobre os corpos gravados |
| E | Pacote | `modulos/pacote-humanoide/`, `modulos/exportador-gltf/` | depois da fatia 5 e de A |
| F | Tecido detalhado | `modulos/textura/` | depois da fatia 5 |
| G | Acessórios, e depois armadura | `procedural/familias/acessorio-de-corpo/` | depois de D |

Ao mesmo tempo: A com o atual; depois B, D e E; depois C, F e G. B vem antes de C porque o corpo de outra altura precisa de esqueleto e clipe: a 95% da altura, 6 dos 13 clipes são recusados (`TENTATIVAS.md`). Da fatia 6 atual, porte vai a B, compleição e sorteio a C, roupa a D e a página do lote a A. A aprovação do plano-raiz precisa ampliar `FAMILIAS-DE-OBJETOS.md`, que põe personagens na fase posterior e só abre exceção aos dois planos atuais. O CI levou 16,4 minutos no último envio verde, e o passo dos testes rápidos sozinho 13,6 [m, execução 52008810503]. Cada envio usa 15 das 20 máquinas, então dois envios juntos entram em fila, e o segundo roda de novo quando a main anda. Gates e arquivos a mudar: (1) `.github/workflows/ci.yml`: dividir os testes rápidos em três máquinas. O envio cairia para perto de 12 minutos, que é a máquina do acervo, usando 17 das 20 [s]. (2) `arquitetura:check`: recusar roupa, acessório ou pacote que importe arquivo interno de `familias/corpo/`. Sem isso o contrato vira combinado. (3) `corpo -- guardar` e `ficha.test.mjs`: incluir os quadros da seção 6 e os clipes. (4) `familias:check`: aprovar de novo só a camada que mudou. (5) `calibracao:check`: hoje só prende o `critico-visual`; aceitar mais de um crítico. (6) `territorio:check`: conferir também a lista de arquivos do pedido de cada agente, que `npm run pedido` ainda não escreve. (7) `npm run lugar`: ficha por camada de pessoa. O teto de 4.000 bytes e o de 500 palavras não mudam.
## 4. Agentes
Existem seis: `modelador`, `implementador`, `critico-visual`, `revisor-adversarial`, `desenhador-de-contorno` e `desenhista-de-prancha`; os dois últimos não entram aqui. O registro do crítico de movimento está em `corpo-e-movimento-2026-12-26/critico/RESULTADO.md`: 16 de 30 defeitos (53%) e 1 de 15 limpos acusado. O mesmo registro mostra que as medidas acharam 7 dos 10 defeitos e que os três julgamentos viram 2 dos 3 restantes. Medida e crítico juntos cobrem 9 de 10, então vale um segundo ensaio com a pergunta restrita ao que a medida não vê.

| Papel | Decisão | Ensaio antes de existir |
|---|---|---|
| Crítico de pessoa (rosto e corpo parados) | criar se passar | 20 imagens: 10 defeitos distintos (olho desnivelado, orelha alta, pescoço fora do eixo, mão trocada, ombro sem volume, joelho para trás, boca fora da mandíbula, cabeça grande para o estilo, braço curto, pé virado) e 10 boas, 3 julgamentos |
| Conferente de roupa em movimento | ferramenta, sem agente | 10 defeitos plantados: pele que fura, barra que entra na perna, manga que estrangula, camada trocada, peso errado; acha 10 de 10 e acusa 0 de 10 limpas |
| Crítico de roupa parada | adiar | só se a pessoa reprovar algo que a medida e o crítico de pessoa não viram em 2 lotes |
| Crítico de movimento restrito | um ensaio a mais | tiras de 16 quadros com rastro, só tranco, salto e pernas em fase |
| Pesquisador | agente genérico com pedido fechado | não precisa de definição |

Todos usam a regra de 80% dos defeitos e 20% dos bons, com um item a mais: achar ao menos 2 defeitos que nenhuma medida acha. Um crítico que acerta de verdade 65% passaria por sorte em 6% das vezes com 30 julgamentos, contando-os como independentes [m]. A sinalização de violência do zumbi (ferida, boca torta) entra no pedido como caráter aprovado. Para dois agentes não escreverem no mesmo arquivo: cada um em cópia própria, um território por agente e uma lista de arquivos no pedido; só quem conduz mexe no contrato, nos índices, em `package.json` e nos gates. O primeiro passo de C divide `ficha.js` (405 linhas) e `camadas.js` em um arquivo por camada. Hoje cinco análises toleram um agente mudando a mesma árvore, o que já obriga a medir no commit. Valem a pena três agentes construindo, um revisor adversarial ao fim de cada fatia de contrato, núcleo ou formato, e até cinco pesquisas só de leitura. Acima disso o gargalo é a fila do CI, a junção e a pessoa, que julga tudo. Quem conduz junta os três ramos e faz um envio só.
## 5. Ferramentas, por ganho e custo
| Ordem | Ferramenta | Ganho | Custo |
|---|---|---|---|
| 1 | Quadros que bastam: escolher e guardar as posturas de prova, com o sha dos clipes | permite variar tudo; achou o defeito dos 44% | baixo, protótipo pronto |
| 2 | Folha de lote com gostei e não gostei por assunto | uma resposta da pessoa para 12 personagens | baixo; a página do corpo já guarda escolhas no navegador, falta gravar em arquivo |
| 3 | Régua de estatura e giro de 360 graus na mesma página | vê proporção e costas, onde o cabelo falhou | baixo |
| 4 | Antes e depois sincronizado, com o mesmo ângulo e instante | toda mudança de forma aprovada pede isso | baixo |
| 5 | Provador: cada roupa nos três corpos e nas posturas de prova, em tabela com a pior foto | trava da frente de roupa | médio |
| 6 | Criador com controles, mostrando a recusa ao lado do controle | a pessoa mostra o que quer sem descrever | médio; gerar a malha leva 45 ms [m], o que dá resposta na hora |
| 7 | Memória do gosto: registro de cada escolha com ficha, sha e palavras dela | ordena os lotes; nunca aprova nem recusa sozinha | baixo, mas só útil depois de uns 50 pares |
| 8 | Busca automática do pior caso | hoje nenhum: em 6 tentativas o sorteio achou a primeira falha em 7,7 avaliações e a busca em 11,0 [m] | adiar até a recusa cair abaixo de 2% |
## 6. Tempo de teste
Medido nesta máquina: malha de perto 45 ms e de longe 20 ms; uma postura 1,7 ms sem cruzamento e cerca de 69 ms com a profundidade dele (`5-custo.mjs`, 78 posturas de um zumbi). Os 13 clipes têm 514 quadros a 30 por segundo. Um personagem inteiro, com o cruzamento a 15 por segundo, custa perto de 19 s [calculado]. Com 11 assuntos (4 portes, 4 compleições, 5 rostos, 5 cabelos, 8 torsos, 6 pernas, 4 calçados, 5 sobreposições, 6 acessórios, 2 estados e 4 níveis) há 18,4 milhões de combinações, ou 11 anos de um processo. Dois cortes resolvem. O primeiro é nos quadros: 5 dos 514, escolhidos sobre a pessoa 1, acharam as 25 fichas recusadas em clipe sobre a pessoa 2, com erro máximo de 0,0012 na folga; e 14 dos 257 quadros de cruzamento acharam 133 dos 134 pares de partes que se atravessam 5 mm ou mais, com pelo menos 80% da profundidade [m]. Com as 3 poses de cabeça são 22 posturas, 14 delas com cruzamento, perto de 1,1 s por personagem. O segundo é nas combinações: 67 personagens cobrem todos os 1.265 pares de opções [m], cerca de 75 s. A roupa em casca e a imagem ainda não existem e vão somar tempo.

| Quando | O que roda | Um processo / quatro (estimado) |
|---|---|---|
| a cada mudança | 12 personagens nas 22 posturas | 13 s / 4 s |
| no CI | os 67 dos pares e 200 sorteados com semente fixa nas 22 posturas | 5 min / 1,3 min |
| ao fechar fatia | 300 sorteados com semente nova e 12 em todos os quadros | 9 min / 2,5 min |

Trezentos sem falha garantem, com 95% de confiança, defeito abaixo de 1%. O gate de 95% em 200 fichas é fraco na borda: um gerador de 95% reais passa 58% das vezes, então a meta interna deve ser 97%, que passa 96%. A lista de quadros vale para um esqueleto, um conjunto de clipes e um conjunto de medidas; mudou um deles, escolhe-se de novo com os quadros todos. Roupa solta dobra as faces e pede nova escolha. Par não pega defeito de três assuntos juntos; o sorteio com semente nova existe para isso.
## 7. Cinco modos de fracassar
| Modo | Sinal precoce | Parada |
|---|---|---|
| A pessoa vira a fila: tudo pede aprovação e o que ela aprovou muda de hash | mais de 3 itens esperando, ou a mesma forma mostrada 3 vezes | juntar em lote; congelar o gerador antes de pedir aprovação |
| O contrato não segura: roupa lê o interior do corpo | segunda mudança de versão no mesmo plano, ou exceção no gate de import | parar as frentes e refazer o contrato |
| Cada camada passa sozinha e o conjunto falha | taxa de recusa subindo ao juntar; já ocorre, 1 contra 21 em 48 | nenhuma opção nova enquanto a taxa conjunta estiver abaixo de 90% |
| Realismo vira mais triângulos com a mesma forma pobre | em par às cegas ela não prefere o nível maior, ou o rosto reprova 3 vezes | ficar no nível anterior e trocar a técnica do rosto antes de subir |
| Muita ferramenta e nenhum personagem no jogo | duas fatias seguidas sem personagem novo na página, ou custo na Unity sem número | a fatia seguinte só pode ser personagem no jogo |
## Fatias em ordem
1. Clipes na conferência de `guardar` e a correção do ombro no golpe. Entrega: 12 zumbis variados golpeando, antes e depois. Gate: 90% de 200 em pose e clipe. Toca `corpo/conferencia.js`, `limites.js`, `corpo-de-base.js`; entra no plano atual, porque o primeiro zumbi depende do golpe.
2. Contrato, lugares e três corpos gravados (plano A). Entrega: uma página com os três corpos e os lugares marcados. Gate: as quatro fichas migradas com o mesmo sha256, 10 de 10 contratos defeituosos recusados e o gate de import com defeito plantado. Toca só pastas novas.
3. Posturas de prova, matriz de pares e folha de lote. Entrega: um lote de 12 com gostei e não gostei gravado em arquivo. Gate: 95% dos defeitos que a varredura inteira acha. Só `tools/humanoide/`.
4. Uma camiseta em casca nos três corpos, com o provador (plano D). Gate: 0 mm de pele à vista fora das barras nas posturas de prova, 10 de 10 plantados.
5. Três estaturas em palitos e no corpo simples (planos B e C). Gate: 13 clipes sem recusa em cada uma, e a régua na página.
6. Pacote de um personagem vestido na Unity (plano E). Gate: validador com 0 erro e posição de osso até 1 mm. As fatias 1 e 2 correm juntas; 3 e 4, depois da 2; 5 e 6, depois de o plano atual soltar o território.
## O que a pessoa não citou
Ordem das camadas de roupa e o que fazer com a pele escondida; soquetes para o que se segura; limite de custo por lote na Unity, ainda sem número do jogo; o que acontece com o personagem salvo quando o gerador melhora (fica preso na versão até ela aceitar a nova); diversidade de pessoas nas faixas, para o sorteio não dar sempre o mesmo tipo; criança, que está fora do plano atual e volta com a estatura.
## Decisões só dela, com recomendação
1. O plano humanoides termina no primeiro zumbi e passa variação e roupa aos novos? Recomendo sim.
2. Começar pelo nível simples e só subir quando ela preferir o seguinte em comparação às cegas? Recomendo sim.
3. Aprovar por lote e por assunto, em vez de personagem a personagem? Recomendo sim, com aprovação individual só dos que vão ao jogo.
4. Incluir pessoa abaixo de 1,80 m já no plano de estatura? Recomendo de 1,55 a 1,95 m, e criança depois.
5. Usar mais duas máquinas do CI? Recomendo sim; o repositório é público e não há custo.
