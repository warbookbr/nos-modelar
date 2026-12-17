# Vistas de revisão e corte de peça por plano

**Estado:** ativo

**Decisão:** "Sim, pode conferir e ativar os três" (por: brigsd, 2026-12-17), sobre ativar, nesta ordem, o plano do material com transparência, o da ferramenta de material e este, que corre ao lado dos dois.

**Núcleo:** sim

**Território:** `procedural/nucleo/operacoes/cortar-por-plano.js`, `procedural/nucleo/operacoes/cortar-por-plano.test.ts`, `procedural/nucleo/registro.js`, `tools/modelar/prancha-de-revisao.mjs`, `tools/modelar/prancha-de-revisao.test.mjs`, `tools/fixtures/corte-por-plano/`, `tools/fixtures/prancha-de-revisao/`, `docs/modelar/banco-de-provas/vistas-e-corte-2026-12-14/`

**Responsável:** sessão que conduz o plano; a pessoa compara a prancha refeita com a aprovada.

**Repositório e base:** este repositório, sobre a main de 2026-12-17. Do ramo `rascunho/jogo` (último commit conferido 94930b61a), que ainda não chegou à main, vêm como referência e não como arquivo: o renderizador `rascunho-jogo/prancha.mjs` (escala comum, vista de topo, modo cena, alfa nas linhas 63 e 64), os arquivos de configuração das pranchas em `rascunho-jogo/pranchas/*.json`, o `rascunho-jogo/montar-cena.mjs` (commit f3b4d4b32) e as tampas baixa e alta da ala, `procedural/pecas/jogo-casa-jogador-tampa-baixa-n1` a `-n3` e `-tampa-alta-n1` a `-n3`, geradas por `rascunho-jogo/ala-base.js` (commit 4653976f7). Na main já existem as capturas da bancada (`tools/modelar/olhar-bancada.mjs`, `capturar-montagem.mjs`, `vista-rapida.mjs`) e nenhuma operação de corte por plano em `procedural/nucleo/`.

## Problema observado

As pranchas que a pessoa aprovou no jogo saíram de um renderizador próprio do ramo, que ganhou o que a bancada não tem: escala comum entre peças, vista de topo, câmera fixa declarada (elevação, azimute, campo de visão e distância), modo cena com peças posicionadas, transparência e o comando gravado para repetir a mesma imagem. Os arquivos de configuração do ramo não guardam a câmera: `caminhos-camera.json` diz a elevação e o azimute só no título, e `hortas-niveis.json` não os diz. Duas vezes o comando de uma prancha se perdeu e outra IA gastou tentativas para refazer o ângulo. Além disso, a vista de dentro da casa exigiu separar peças em parte baixa e alta à mão, e a mesma separação serve para mostrar o interior de qualquer objeto.

## Resultado

O Modelar gera pranchas de revisão repetíveis, com câmera e escala declaradas e gravadas junto da imagem, e o núcleo corta uma peça por um plano em partes nomeadas.

## Filtro Agent-First

- Escala comum, vista de topo e câmera declarada: REFATORAR do `prancha.mjs` para uma ferramenta da main, `tools/modelar/prancha-de-revisao.mjs`, que lê o GLB exportado (o que o destino vê); a captura da bancada (`olhar-bancada.mjs`) é do plano da ferramenta de material e não muda aqui.
- Comando gravado com a imagem: ENVOLVER como arquivo de configuração ao lado de cada prancha, que basta para refazê-la.
- Modo cena: ADIAR, se as vistas de montagem já cobrirem; avaliar na primeira fatia.
- Corte por plano: REFATORAR como operação do núcleo, sem domínio, que devolve as partes acima e abaixo do plano com nomes e mantém âncoras.

## Incluído

- As opções de vista na bancada e o arquivo de configuração por prancha.
- A operação de corte por plano, com teste numa fixture geral e a prova nas tampas da ala.
- A transparência na prancha com a mesma regra que o plano do material com transparência escreve na bancada (opacidade mantida, sem escrita de profundidade, sem sombra), conferida por teste.

## Excluído

- Corte por superfície curva e corte booleano entre peças.
- Animação e vídeo.

## Gate de saída

1. `npx vitest run procedural/nucleo/operacoes/cortar-por-plano.test.ts tools/modelar/prancha-de-revisao.test.mjs` verde, com estes casos: o corte de um cubo de 1 m pelo plano y = 0,3 dá duas partes nomeadas fechadas, de volumes 0,3 e 0,7 m³ com erro abaixo de 1e-9, e a soma dos triângulos de borda igual dos dois lados; o plano que não cruza a peça devolve uma parte só e uma vazia, declarada; as âncoras ficam na parte em que estão; duas execuções dão a mesma malha bit a bit; e a prancha recusa configuração sem câmera, dizendo o campo.
2. Na cópia do ramo, a prancha `hortas-niveis` refeita só pelo arquivo de configuração novo (com elevação, azimute, campo de visão, distância e escala gravados) difere da aprovada em no máximo 2 níveis de cinza em 99,5% dos pixels; o arquivo vai ao banco de provas com a imagem.
3. Na cópia do ramo, as seis tampas refeitas pelo corte da tampa inteira dão, cada uma, a mesma contagem de triângulos, a mesma caixa envolvente em 0,1 mm e o mesmo volume com erro abaixo de 1e-6 que as atuais.
4. A operação entra no registro com schema e exemplo que roda, `npm run catalogo:gerar` refeito, e `npm run arquitetura:check`, `territorio:check`, `planos:check` e `reguas:texto:check` (zero nome de objeto novo no núcleo) verdes.

## Fatias

1. Prancha de revisão com configuração gravada. Arquivos: `prancha-de-revisao.mjs`, o teste e `tools/fixtures/prancha-de-revisao/`. Prova: a recusa sem câmera, a mesma imagem byte a byte em duas execuções da fixture, e o item 2 do gate. Na primeira medida decide-se o modo cena: se a fixture de montagem de `capturar-montagem.mjs` já cobre peças posicionadas, o modo cena fica fora e isso se registra aqui.
2. Corte por plano no núcleo. Arquivos: `cortar-por-plano.js`, o teste, `registro.js` e `tools/fixtures/corte-por-plano/`. Prova: o item 1 do gate na fixture geral, medindo também uma face inclinada que o plano corta fora dos vértices.
3. Provas com o jogo e fechamento. Arquivos: só o banco de provas na main; as tampas e as configurações novas do jogo ficam no ramo. Prova: os itens 2 e 3 do gate.

## Coordenação

É plano de núcleo e ocupa uma das três vagas a mais; com ele a main fica com 4 planos ativos comuns (5 com o plano 1 do Cérebro, ativo na cópia local) e 1 de núcleo, dentro de 6 e 3. Nenhum ativo declara `procedural/nucleo/`. Os planos do [material com transparência](2026-12-14-material-com-transparencia.md) e da [ferramenta de material](2026-11-08-ferramenta-de-material.md) correm ao lado sem caminho em comum: a prancha usa a regra de transparência daquele plano sem mudar o adaptador da bancada. O rascunho do [carro low poly](2026-12-10-carro-lowpoly-pela-interseccao.md) também prevê arquivo novo em `procedural/nucleo/`; ao ser ativado, declara arquivo diferente de `registro.js` ou espera este fechar.

## Riscos e parada

Parar se o corte precisar conhecer parede, telhado ou qualquer conceito do objeto cortado.

## Andamento

Em 2026-12-17 a pessoa escolheu a prancha de revisão como ferramenta nova, `tools/modelar/prancha-de-revisao.mjs`, que lê o GLB exportado, em vez de pô-la na bancada, que fica com o plano da ferramenta de material: "pode seguir com a ferramenta nova" (por: brigsd, 2026-12-17).

A fatia 1 fechou em 2026-12-17 com `tools/modelar/prancha-de-revisao.mjs`, o comando `npm run prancha:revisao` e a fixture `tools/fixtures/prancha-de-revisao/`: a prancha recusa a configuração sem câmera dizendo o campo, duas execuções da fixture dão o mesmo PNG byte a byte, a configuração gravada ao lado da imagem refaz a mesma imagem, e a prancha aprovada de três níveis do ramo, refeita só pela configuração nova, ficou idêntica à aprovada (100% dos pixels dentro de 2 níveis, maior diferença 0). O modo cena ficou fora, porque as vistas de montagem de `capturar-montagem.mjs` já desenham peças posicionadas. Os números estão no [banco de provas](../banco-de-provas/vistas-e-corte-2026-12-14/README.md).

A fatia 2 avançou em 2026-12-17 com `procedural/nucleo/operacoes/cortar-por-plano.js`, o teste e a fixture geral `tools/fixtures/corte-por-plano/`: o cubo de 1 m cortado por y = 0,3 dá duas partes nomeadas fechadas de 0,3 e 0,7 m³ dentro de 1e-9, com a mesma contagem de triângulos de tampa dos dois lados; o plano que não cruza devolve uma parte vazia declarada; as âncoras ficam na parte em que estão; duas execuções dão a mesma malha bit a bit; e a cunha cortada fora dos vértices da face inclinada deixa os pontos novos a menos de 1e-12 dessa face, com volumes 0,245 e 0,255 m³. A entrada no registro ficou pendente, porque as operações nativas se registram em `procedural/nucleo/nucleo.js` e o contrato de uso em `procedural/nucleo/uso-operacoes.js`, fora do território, e porque um passo de receita opera sobre uma malha só, enquanto o corte devolve duas partes; o território e a forma da entrada esperam a decisão de quem conduz. Os números estão no [banco de provas](../banco-de-provas/vistas-e-corte-2026-12-14/README.md).

## Fechamento

A preencher.
