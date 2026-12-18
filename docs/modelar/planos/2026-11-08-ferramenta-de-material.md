# Ferramenta de material para o agente: criar, ver, comparar e aplicar materiais sem rodar a peça inteira

**Estado:** concluído

**Decisão:** "Sim, pode conferir e ativar os três" (por: brigsd, 2026-12-17), sobre ativar, nesta ordem, o plano do material com transparência, este e o das vistas de revisão e corte, com a transparência antes deste.

**Núcleo:** não

**Território:** `modulos/exportador-gltf/src/gerar-gltf.js`, `modulos/exportador-gltf/src/conferencia.js`, `modulos/exportador-gltf/tests/`, `tools/modelagem/revisao-modelagem.mjs`, `tools/modelagem/revisao-relevo-composto.test.mjs`, `src/autoria/adaptar-three.js`, `src/autoria/adaptar-three.test.js`, `src/autoria/coordenada-de-textura.js`, `src/autoria/coordenada-de-textura.test.js`, `src/autoria/material-da-receita.js`, `src/autoria/material-da-receita.test.js`, `src/autoria/material-da-receita.acervo.test.js`, `src/autoria/material-fisico.test.js`, `src/autoria/material-da-peca.js`, `src/autoria/descrever-partes.js`, `src/autoria/descrever-partes.test.mjs`, `tools/modelar/descrever-peca.mjs`, `tools/modelar/descrever-materiais.test.mjs`, `src/autoria/biblioteca-de-materiais.js`, `src/autoria/biblioteca-de-materiais.test.js`, `modulos/textura/`, `src/bancada/cache-da-execucao.js`, `src/bancada/cache-da-execucao.test.js`, `src/bancada/sessao/trocar-materiais.js`, `src/bancada/sessao/trocar-materiais.test.js`, `src/bancada/sessao/carregar-sessao.js`, `src/bancada/componentes/ponte-da-captura.js`, `src/bancada/controlar-partes.js`, `tools/modelar/olhar-bancada.mjs`, `tools/modelar/olhar-bancada-materiais.test.mjs`, `tools/modelar/material-amostra.mjs`, `tools/modelar/material-amostra.test.mjs`, `tools/modelar/material-opcoes.mjs`, `tools/modelar/material-opcoes.test.mjs`, `tools/modelar/material-aplicar.mjs`, `tools/modelar/material-aplicar.test.mjs`, `tools/modelar/campos-de-material.mjs`, `tools/modelar/campos-de-material.test.mjs`, `tools/modelar/contar-registro-de-estudo.mjs`, `tools/modelar/contar-registro-de-estudo.test.mjs`, `tools/fixtures/acervo/materiais-de-prova/`, `docs/modelar/banco-de-provas/ferramenta-de-material-2026-12-17/`

**Responsável:** Tiago (aprovação por imagem) e a IA da sessão (implementação)

**Repositório e base:** `warbookbr/nos-modelar`, sobre a main de 2026-12-17. Nada deste plano vem do ramo `rascunho/jogo`. A linha de base de tempo é a medida de 2026-12-03, guardada no commit f06c4e69f; a fatia 2 a remede na mesma máquina antes de mudar o cache, e o gate usa a remedida.

## Problema observado

Nas fatias 2 e 3 dos materiais realistas (2026-11-08), cada ajuste de material custou uma volta inteira: editar a receita da
peça de prova, rodar a captura da bancada (de 5 a 10 minutos por imagem nesta máquina) e abrir a imagem. Os atritos, nos
relatórios dos agentes:

- A captura não aceita o ambiente pela linha de comando; os agentes usaram um script avulso que injeta `?ambiente=` na URL.
- O nome do arquivo estoura com mais de cinco partes selecionadas, e não há câmera livre nem isométrica de trás.
- Os mapas de relevo só foram vistos por teste ou por uma imagem gerada à mão; não há uma vista do mapa sozinho.
- O material aceita um único `relevo`, e o pneu precisou de dois materiais (banda e letras) e da escolha das faixas do lathe.
- Cada receita repete os números de cada material (verniz, aspereza, transmissão); a mesma tinta em duas peças são duas
  declarações que podem divergir.
- O ambiente saiu de cabeça para baixo na primeira versão e só a imagem mostrou: nada dizia ao agente o material efetivo
  que a bancada montou.

Medido de novo em 2026-12-03, no registro do agente que fez as opções de cor do `furgao-realista` (três brancos, três
plásticos e três aços de roda, contados por script sobre as chamadas de ferramenta, sem a opinião do agente): a tarefa levou
81 minutos e 25 capturas, e 74 desses minutos foram espera de captura, porque cada troca de material reexecuta a receita
inteira do furgão (de 160 a 280 s por imagem; o cache inclui o material). Das 87 chamadas, 5 falharam, todas de preparo
(a pasta de dependências da worktree, uma espera recusada, um monitor e um caminho). O agente escreveu 7 arquivos avulsos
para fazer o que nenhuma ferramenta faz: dois geradores de peça-invólucro, porque a bancada só abre peça dentro do
repositório; três montadores de folha lado a lado; uma conferência de quais campos o adaptador traduz; e uma comparação
de pixels. A captura padrão saiu sem ambiente de reflexo, ao contrário da página da bancada, e quatro capturas foram
repetidas com `--ambiente=estudio` depois de o agente ler o código. A comparação de pixels mostrou que `flocos` não chega à
imagem (de 0,8 a 0, no máximo 5 níveis de cinza, inteiro e a 40 cm), embora o branco escolhido pela pessoa declare 0,8:
hoje o campo vira só um mapa de aspereza, sem cor nem cintilância, e o comentário de `src/autoria/adaptar-three.js` ainda
diz que flocos e relevo estão guardados. A escolha da pessoa foi aplicada trocando linhas da receita à mão, e nada confere a
linha contra a opção aprovada. As nove opções, as folhas e o efeito medido de cada campo estão no [banco de provas das opções de material do furgão](../banco-de-provas/opcoes-de-material-furgao-2026-12-03/README.md).

## Resultado

O agente cria um material por parâmetros, vê em segundos uma folha de opções de material sobre a peça real ou sobre a forma
de prova, com o ambiente de reflexo, e aplica a opção que a pessoa escolheu por nome, conferida contra a folha; declara um
material como uma base nomeada da biblioteca com poucos ajustes; e a bancada diz o material efetivo de cada parte, de onde
veio cada valor e quais campos não chegam à imagem.

## Filtro Agent-First

- Material efetivo com origem: REFATORAR o normalizador de `material-da-receita.js` para devolver a origem de cada campo.
- Troca sobre a malha em cache: REFATORAR o cache da bancada para não depender do material.
- Folha de opções, amostra e aplicação: ENVOLVER a captura da bancada em comandos de uma linha, com a ficha da capacidade.
- Biblioteca: ENVOLVER como `base` nomeada que a receita estende, sem paleta nova.
- Flocos visíveis: ADIAR, com o item no backlog.

## Incluído

- **Amostra rápida:** `npm run material:amostra -- <peça>:<material>` (ou um material avulso em JSON) grava uma folha com a
  forma de prova adequada (placa, esfera, cilindro), no estúdio e no céu aberto, e os mapas de cor, relevo e aspereza ao
  lado, em uma imagem, sem montar a peça.
- **Relevo composto:** `relevo` aceita uma lista, cada item com a região (faixa de u ou v da projeção, ou o lado da parte),
  para a banda e as letras do pneu caberem num só material.
- **Biblioteca de materiais:** materiais nomeados por caráter (tinta sólida com verniz, vidro claro, vidro escurecido, metal
  espelhado, aço pintado, borracha, plástico acetinado), sem objeto nem marca, e a receita declara `base` mais o que muda.
- **Material efetivo:** o normalizador devolve, para cada campo, o valor final e a origem (padrão, base ou receita), e a
  bancada e o `descrever` o mostram.
- **Troca de material sem reexecutar a receita:** a captura da bancada aceita `--materiais=<arquivo.json>`, aplicado sobre a
  malha em cache, por nome de material; o cache da malha deixa de depender do material. Acaba com a peça-invólucro.
- **Folha de opções de material:** `npm run material:opcoes -- <peça> <opcoes.json>` captura N variantes na mesma sessão,
  câmera e luz, com o ambiente de reflexo por padrão, recortes por parte selecionada, e monta a folha rotulada com os
  valores de cada opção.
- **Criar material por parâmetros:** cada campo do schema traz a faixa, o padrão e o efeito na imagem numa ficha que o agente
  lê sem abrir o código, e a folha de opções aceita a varredura de um campo (`--varrer=aspereza:0.3..0.9:4`) a partir de uma
  base. A ferramenta serve a material novo; a aplicação numa peça aprovada continua sendo escolha da pessoa por imagem.
- **Aplicar a escolha:** `npm run material:aplicar -- <peça> <opcoes.json> <opção>` grava na receita os valores da opção
  escolhida, com o nome dela, e o dossiê registra de qual folha a escolha veio.
- **Conferência dos campos:** um gate cobra que cada campo do schema esteja declarado como traduzido, guardado ou sem
  efeito, igual ao que `adaptar-three.js` faz, e a captura avisa quando um material declara campo que não chega à imagem
  ou quando roda sem ambiente de reflexo uma peça com metal ou verniz.

## Excluído

- `src/autoria/adaptar-three.js` enquanto o plano do material com transparência estiver ativo (ver Coordenação).
- Mudança de aparência de peça do acervo pela biblioteca: ela nasce com os valores já aprovados.
- Flocos visíveis, com cor, brilho e normal por floco: é tradução nova de material e pede plano próprio, que este deixa
  anotado no backlog com a medida de 2026-12-03.
- O pacote do crítico, que segue neutro.

## Gate de saída

1. `npm run material:amostra -- materiais-de-prova:<material>` sai em menos de 30 s, medido três vezes, e duas execuções dão o mesmo PNG byte a byte. A folha de três opções de material do `furgao-realista` sai em no máximo um quinto do tempo de três capturas da linha de base remedida (em 2026-12-03 eram de 160 a 280 s por captura, então o teto ali seria 96 s), sem arquivo avulso.
2. O pneu da peça de prova `materiais-de-prova` volta a um material só, com relevo composto, e a captura dele difere da de antes em no máximo 2 níveis de cinza em 99,5% dos pixels da parte.
3. Cada peça que adotar a biblioteca sai com o estado canônico da cena igual byte a byte ao de antes; a que diferir para a adoção.
4. O `descrever` mostra o material efetivo de cada parte com a origem de cada campo (padrão, base ou receita), com teste que planta uma receita sobre uma base e confere as três origens.
5. Um agente de estudo, com só a ficha da capacidade, cria um material novo, mostra a folha de opções e aplica a escolha com 0 arquivos avulsos e 0 leituras de `src/` ou `modulos/`, contados por script no registro dele.
6. Nenhum campo do schema fica sem declaração de efeito (traduzido, guardado ou sem efeito), conferido por gate nos dois sentidos, e o comentário do adaptador bate com o código.
7. `npx vitest run` nos arquivos tocados, `territorio:check`, `planos:check` e `ferramentas:registro:check` verdes.

## Fatias

1. Material efetivo com origem. Arquivos: `material-da-receita.js`, `descrever-partes.js` e os testes deles. Prova: o item 4 do gate.
2. Troca de material sobre a malha em cache. Arquivos: `cache-da-execucao.js`, `olhar-bancada.mjs` e os testes. Prova: a linha de base remedida e o tempo de uma captura com `--materiais=` contra ela, no banco de provas; a mesma captura com o material da receita dá o mesmo PNG que sem a opção.
3. Folha de opções, varredura de campo e aplicação da escolha. Arquivos: `material-opcoes.mjs`, `material-aplicar.mjs` e os testes. Prova: o tempo do item 1 do gate e um teste em que `material:aplicar` recusa opção que não está na folha.
4. Amostra rápida na forma de prova. Arquivos: `material-amostra.mjs` e o teste. Prova: o primeiro tempo do item 1 do gate.
5. Relevo composto. Arquivos: `material-da-receita.js`, `adaptar-three.js` e `coordenada-de-textura.js` com os testes deles, `modulos/textura/`, `tools/fixtures/acervo/materiais-de-prova/`. Prova: o item 2 do gate.
6. Biblioteca de materiais e a adoção. Arquivos: `biblioteca-de-materiais.js` e o teste; cada peça que adotar entra no território por edição deste plano, uma por vez, só se nenhum plano ativo a tiver. Prova: o item 3 do gate, por peça.
7. Conferência dos campos e comentário do adaptador, depois do fechamento do plano da transparência. Cobre também a receita cujo passo lê um valor de material para gerar geometria, que a troca da fatia 2 sobre a malha em cache deixaria velha sem aviso. Arquivos: `campos-de-material.mjs` e o teste, e `src/autoria/adaptar-three.js`, que entra no território nessa hora. Prova: o item 6 do gate com um campo plantado sem declaração, que reprova.
8. Agente de estudo e fechamento. Prova: o item 5 do gate.

## Coordenação

Este plano espera o do [material com transparência](../decisoes/PLANOS-ENCERRADOS.md): os dois tratam de material, e `src/autoria/adaptar-three.js` é daquele plano até ele fechar, por isso a conferência dos campos e o comentário do adaptador ficaram na fatia 7, e as fatias 1 a 6 não tocam o adaptador. Os ativos na main em 2026-12-17 (processo e CI, robô humanoide) e o plano 1 do Cérebro, ativo na cópia local, não declaram caminho deste território; o robô declara arquivos próprios em `src/autoria/` que este plano não toca, e a biblioteca não é adotada no robô enquanto aquele plano estiver ativo. O plano das [vistas de revisão e corte](../decisoes/PLANOS-ENCERRADOS.md) não toca a bancada nem o material.

## Riscos e parada

O plano do laço de modelagem mais rápido, que também mexia no cache e na captura, fechou em 2026-12-03. Se a amostra não ficar rápida sem a bancada inteira (o navegador por software leva perto de 1 s por quadro), parar e trazer
à pessoa a troca entre resolução menor e tempo. A biblioteca não pode virar paleta nova: se um valor da biblioteca mudar a
aparência de uma peça já aprovada, a adoção para naquela peça.

## Andamento

A fatia 1 entrou em 2026-12-17. O normalizador ganhou `materialEfetivo(nome, declaração, { base })`, que devolve os valores de `normalizarMaterial` sobre a junção da base com a receita e, para cada campo, a origem `padrao`, `base` ou `receita`; a base ainda não vem da biblioteca, que é a fatia 6, e por ora é só o parâmetro. O `descreverPeca` devolve `materiaisEfetivos`, um por material usado pelas partes escolhidas, fora de `aparencia` para as revisões gravadas não mudarem, e o `formatarDescricao` mostra a tabela com a opção `materiais`, desligada por padrão para a saída de hoje não mudar. Os testes plantam uma receita sobre uma base e conferem as três origens, conferem que a mesma declaração nas duas camadas conta como receita e que a recusa de campo da base diz que veio da base. O `tools/modelar/descrever-peca.mjs`, que nenhum outro plano ativo declarava, entrou no território por edição deste plano, e o `descrever` ganhou a bandeira `--materiais`, desligada por padrão e citada na ajuda; `tools/modelar/descrever-materiais.test.mjs` confere que a tabela sai com a bandeira e não sai sem ela. Falta a bancada mostrar o material efetivo, que fica para quando os arquivos dela entrarem no território.

A fatia 2 entrou em 2026-12-17. A captura da bancada aceita `--materiais=<arquivo.json>`, um dicionário de nome para declaração que substitui, por nome, a declaração inteira de materiais que a receita já tem; nome fora de `MATERIAIS` e campo fora do normalizador são recusados. A troca é feita por `aplicarMateriaisNaSessao` em `olhar-bancada.mjs`, depois da ativação: a receita da sessão recebe os materiais novos e a impressão gravada no neutro da ativação (no texto ou na cabeça por partes, onde aparece uma vez e com o mesmo tamanho) passa a ser a da receita nova, então a página aceita o neutro e não executa a receita. O cache do IndexedDB em `cache-da-execucao.js` não precisou mudar, porque a captura passa pelo neutro da sessão e a receita em disco não muda. `tools/modelar/olhar-bancada-materiais.test.mjs` entrou no território por edição deste plano e confere a troca nos dois formatos do neutro, que o material da própria receita não muda byte nenhum, o controle em que a troca sem ajustar a impressão faz a página executar, e as recusas. As medidas estão no [banco de provas](../banco-de-provas/ferramenta-de-material-2026-12-17/README.md): a linha de base remedida com `--sem-cache` levou 236 s, a captura com `--materiais` levou de 89 a 99 s, quase tudo carga e desenho da página, e a captura com o material da receita deu o mesmo PNG que sem a opção.

A fatia 3 entrou em parte em 2026-12-17. O `material:opcoes` lê um arquivo `{ material, opcoes }` ou gera as opções com `--varrer=<campo>:<de>..<até>:<n>` sobre a declaração da receita ou uma `--base`, abre a bancada uma vez e captura cada opção com `--materiais` na mesma página, câmera e ambiente (estudio por padrão), e grava a folha rotulada com os valores e o registro `folha.json` com o sha256 da imagem. Para a página aberta servir às opções seguintes, a captura da bancada na abertura compartilhada passou a trocar o material também na sessão já ativada, partindo sempre dos materiais da receita gravados na ativação, e a subir a versão da sessão, que a página recebe pela ponte. O `material:aplicar` grava em `MATERIAIS` da receita a declaração da opção escolhida, com um comentário que cita a opção, a folha e o sha256, só se a peça, a opção e a imagem da folha batem com o registro, e relê a receita para conferir; o teste aplica numa cópia da receita de prova e recusa opção fora da folha, folha de outra peça e folha cuja imagem mudou. Na primeira medida a folha levou 185 s, porque cada opção seguinte fazia a página refazer o modelo e repetir as ordens de enquadramento, cada uma esperando um quadro do navegador por software.

Decisão: "Sim, pode incluir a página da bancada no plano" (por: brigsd, 2026-12-17). Entraram no território `src/bancada/sessao/trocar-materiais.js` e o teste dele, `src/bancada/sessao/carregar-sessao.js` (a memória do adaptador da página), `src/bancada/componentes/ponte-da-captura.js` e `src/bancada/controlar-partes.js`, que nenhum plano ativo declarava. A ponte ganhou `trocarMateriais`, que monta de novo a peça pelo adaptador com os materiais pedidos, com a triangulação da memória da página, e põe em cada malha desenhada o material e as coordenadas de textura da malha correspondente, sem mexer na geometria, na câmera nem na seleção; o controlador reconhece os materiais novos como base da seleção. Se a divisão das malhas mudaria, nada é trocado e a folha volta à captura de sempre, com aviso. Da segunda opção em diante, o `material:opcoes` usa essa troca (`fotografarTrocaDeMaterial` em `olhar-bancada.mjs`), desenha um quadro e fotografa. O teto do item 1 é um quinto de três capturas de 236 s, 141,6 s, a mesma conta que o plano faz com a medida de 2026-12-03; a folha de três opções levou 126,5 s, com a troca na página em 1,4 s e cada opção seguinte em 16 s, quase todo na foto. As três imagens são iguais, byte a byte, às da captura de sempre, inclusive a da opção igual ao material da receita. Também ficou corrigido o defeito que o CI acusou em `olhar-bancada.test.mjs`: a captura compartilhada lia a sessão gravada para guardar os materiais da receita e falhava quando a ativação não a gravava; agora a leitura só acontece com o arquivo presente.

A fatia 4 entrou em 2026-12-17. O `material:amostra` recebe `<peça>:<material>` ou um material avulso em JSON, escolhe a forma de prova pela projeção do relevo (a cilíndrica vai ao cilindro, a plana e a de caixa à placa, e sem relevo é a esfera, com `--forma=` para trocar), e a desenha numa página vazia do servidor da bancada, pelo mesmo núcleo, adaptador e estúdio da página, no estúdio e no céu aberto, com a cor e os mapas de relevo e de aspereza ao lado numa imagem só, sem montar a peça. Medida três vezes com `materiais-de-prova:borrachaComRelevo`, a amostra levou 7,3, 6,7 e 6,9 s, abaixo dos 30 s do item 1, e as três deram o mesmo PNG; o teste confere que a mesma declaração dá o mesmo PNG byte a byte e que outra declaração dá outro, e leva 17 s, por isso precisa entrar em `TESTES_LENTOS`, que fica fora deste território. Os números estão no banco de provas.

A fatia 5, do relevo composto, foi adiada em 2026-12-17 para depois do fechamento do plano do material com transparência, junto da fatia 7. O relevo composto precisa que o adaptador separe os triângulos de um mesmo material por região e dê a cada grupo o seu mapa e a sua projeção, e isso mora em `src/autoria/adaptar-three.js`, que é do plano da transparência, e em `src/autoria/coordenada-de-textura.js`, que não está em território nenhum; com a mudança só no normalizador o pneu sairia liso. Quando a fatia for retomada, os dois arquivos entram no território dela por edição deste plano. Com a transparência encerrada em 2026-12-17, os dois arquivos e os testes deles entraram no território.

A fatia 5 entrou em parte em 2026-12-17. O normalizador aceita `relevo` em lista, até oito itens, cada um com a `regiao` da parte que cobre (`lado` 'tampa' ou 'lateral' em relação ao eixo do item, com o mesmo limite de |n·eixo| > 0,8 da projeção cilíndrica, e `faixa` [de, até] da extensão da parte ao longo do eixo); só o último item pode vir sem região, e então pega o resto. `itensDaRegiao`, em `coordenada-de-textura.js`, decide o item por face, e o adaptador parte o lote do material composto em um lote por item, cada um com o seu mapa e a sua projeção, na ordem da menor face. O `descrever` persiste a lista e a amostra escolhe a forma pelo primeiro item. Prova do item 2, medida com `npm run bancada -- materiais-de-prova --vistas=isometrica --ambiente=estudio --selecionadas=pneuDeBorracha --modo=isolar --focar`, antes e com o material composto posto nos dois nomes do pneu por `--materiais`, e a máscara da parte tirada da captura com `--cores`: dos 93.896 pixels da parte, 99,998 % diferem no máximo 2 níveis de cinza (o maior, 2,9), e o controle com a região trocada (as marcações na lateral) deixa 36,5 % dentro dos 2 níveis. O teste da peça de prova confere que o composto dá ao pneu as mesmas faces, posições, uv e mapas que os dois materiais, e o mesmo controle reprova; a única diferença é a aspereza do flanco, 0,9 antes e 0,92 da base com um material só. O `furgao-realista` (isométrica, estúdio, 1280x720) saiu igual byte a byte antes e depois da mudança do adaptador, 0 pixels mudados. Falta a receita da peça de prova declarar o pneu com um material só: o exportador glTF (`modulos/exportador-gltf/src/gerar-gltf.js` e `conferencia.js`) e a revisão gravada (`tools/modelagem/revisao-modelagem.mjs`) leem o relevo como objeto, e com a lista na receita três testes do exportador e dois da biblioteca quebram; os dois arquivos estão fora do território.

A fatia 6 entrou em 2026-12-17. `src/autoria/biblioteca-de-materiais.js` guarda seis bases por caráter (tinta sólida com verniz, vidro claro, metal espelhado, aço pintado, borracha e plástico acetinado), com os valores já aprovados na peça de prova e sem cor, tom do vidro nem relevo, que ficam com a peça. A receita declara `comBase(nome, ajustes)`, que devolve a declaração completa num objeto simples, lido por todo consumidor de `MATERIAIS` sem mudança, e lembra a base e os ajustes, de onde o `descrever` tira as três origens de cada campo. O vidro escurecido do plano ficou de fora, porque nenhuma peça tem um valor aprovado para ele e escolher um seria decisão de forma. A adoção foi feita só na peça de prova `materiais-de-prova`, que nenhum outro plano declara, e o estado canônico da cena saiu igual byte a byte ao de antes, com o controle de um valor mudado que reprova; nenhuma peça do acervo adotou. O `material:aplicar` passou a reconhecer a declaração em `comBase(...)` e a trocá-la inteira pelo literal da opção, e o teste dele reescreve o import da biblioteca na cópia da receita. Os números estão no banco de provas.

Em 2026-12-18 a pessoa pôs o exportador glTF e a revisão de modelagem no território, para a receita do pneu de prova passar ao relevo em lista: "Sim, pode incluir" (por: brigsd, 2026-12-18).

A fatia 5 terminou em 2026-12-18. O exportador glTF parte o lote do material composto como o adaptador (um lote por item, pela região de `itensDaRegiao` medida na parte inteira, na ordem da menor face), a conferência da paleta diz os tipos da lista, e a revisão gravada aceita o relevo em lista, com a região em cada item, e segue gravando o relevo simples como objeto. A peça de prova declara o pneu com um material só, `borrachaComRelevo` em `comBase('borracha')` com o flanco na região 'tampa' e a banda no resto, sem o `borrachaDoFlanco` nem a escolha das faixas do lathe; a fotografia de `biblioteca-de-materiais.test.js` passou ao composto antes da troca. Peça sem relevo em lista exporta os mesmos bytes: a peça de prova com os dois materiais de antes deu o mesmo sha256 com o `gerar-gltf.js` de antes e o de agora (1.746.492 bytes com normais, 1.676.468 sem), o teste fixa os dois hashes e o controle de um centésimo a mais na aspereza do flanco os muda; o pneu composto sai no glTF com as mesmas duas primitivas, posições, índices, uv e texturas que os dois materiais. Item 2 refeito com a receita nova, pelo mesmo comando da bancada, antes com a receita de dois materiais e depois com a de um, e a máscara de `--cores`: dos 94.328 pixels da parte, 99,72 % diferem no máximo 2 níveis de cinza (o maior, 2,9, vindo da aspereza do flanco, 0,9 antes e 0,92 agora), e o controle com as marcações na lateral deixa 35,1 % dentro dos 2 níveis.

A fatia 7 entrou em 2026-12-18. `src/autoria/adaptar-three.js` declara o efeito de cada um dos 25 campos do schema em `EFEITO_DOS_CAMPOS` (13 traduzidos, 12 guardados com quem os lê, nenhum sem efeito), e o comentário dele lista os campos por categoria, sem a frase velha de flocos e relevo guardados. `tools/modelar/campos-de-material.mjs` confere os dois sentidos (campo sem declaração e declaração sem campo), mede o efeito mudando cada campo do padrão num quadrado e comparando material, mapas e uv que o adaptador devolve (com `com` para o efeito que depende de outro campo, a opacidade da mistura transparente e a aspereza do verniz), e cobra que o comentário bata com a tabela. O teste planta seis defeitos e cada um reprova: campo novo sem declaração, declaração sem campo, `semLuz` como traduzido, `aspereza` como guardada, `asperezaDoVerniz` sem o verniz e o comentário velho. A mesma ferramenta acha, no texto da receita e dos módulos locais que ela importa, a leitura de valor do objeto exportado como `MATERIAIS`, e `--materiais` da bancada avisa quando a receita a tem, porque a troca sobre a malha já executada deixaria o valor velho; das 250 receitas versionadas, 3 leem (as rodas da empilhadeira e a do carrinho de mão, que põem a cor do material num pincel), e o furgão e a peça de prova não. O `furgao-realista` (isométrica, estúdio, 1280x720) saiu igual byte a byte antes e depois, 0 pixels mudando mais de 2 níveis. O flocos segue declarado traduzido porque muda o mapa de aspereza, e o comentário diz que não tem cor nem cintilância.

A fatia 8 foi preparada em 2026-12-18, sem rodar o agente de estudo, que fica com quem conduz. A ficha da capacidade é [FICHA-DO-MATERIAL.md](../banco-de-provas/ferramenta-de-material-2026-12-17/FICHA-DO-MATERIAL.md), no banco de provas: cada campo com faixa, padrão e efeito na imagem, os pontos de partida da biblioteca em JSON e a sintaxe de `material:amostra`, `material:opcoes` (arquivo e varredura) e `material:aplicar`, cada comando rodado na peça de prova (a amostra de um material avulso levou 4,5 s, a folha de duas opções 10 s, a varredura de três 11,6 s, e a aplicação, feita e desfeita, saiu com origem `receita` no `descrever --materiais`). `tools/modelar/contar-registro-de-estudo.mjs`, que entrou no território por edição deste plano, conta no registro JSONL do agente os arquivos avulsos (Write, Edit e escrita por shell, fora o JSON de entrada que um comando `material:*` recebe depois) e as leituras de `src/` ou `modulos/` (Read, Grep, Glob e os leitores de shell), e sai com 1 quando alguma passa de 0; o teste planta sete defeitos e cada um é acusado, e o registro do próprio agente que preparou a fatia acusou 2 avulsos e 5 leituras de `src/`.

## Fechamento

Concluído em 2026-12-18. O item 1 fechou com a amostra em cerca de 7 s, igual byte a byte, e a folha de três opções em 126,5 s contra o teto de 141,6 s. O item 2 fechou com o pneu num material só de relevo composto, 99,72% dos pixels dentro de 2 níveis. O item 3 fechou com a peça de prova adotando a biblioteca sem mudar o estado canônico. O item 4 fechou com o `descrever` mostrando a origem de cada campo. O item 5 fechou com o agente de estudo, que usou só a ficha, com 0 arquivos avulsos e 0 leituras de código. O item 6 fechou com os 25 campos declarados e seis defeitos plantados reprovando, e o item 7 com as conferências verdes. O furgão realista ficou igual byte a byte nas fatias 5 e 7.

Devolução ao Cérebro: `docs/modelar/banco-de-provas/ferramenta-de-material-2026-12-17/FICHA-DO-MATERIAL.md`, a ficha que um agente usa sem ler código, e `tools/modelar/campos-de-material.mjs`, que cobra a declaração de cada campo.
