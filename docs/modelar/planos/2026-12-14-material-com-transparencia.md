# Material com transparência

**Estado:** concluído

**Decisão:** "Sim, pode conferir e ativar os três" (por: brigsd, 2026-12-17), sobre ativar, nesta ordem, este plano, o da ferramenta de material e o das vistas de revisão e corte, com a transparência antes da ferramenta de material.

**Núcleo:** não

**Território:** `modulos/exportador-gltf/src/conferencia.js`, `modulos/exportador-gltf/tests/exportador-gltf.test.js`, `tools/modelar/exportar-gltf.mjs`, `tools/modelar/exportar-gltf.test.mjs`, `tools/fixtures/paleta/`, `modulos/exportador-gltf/README.md`, `tools/fixtures/material-transparente/`, `src/autoria/adaptar-three.js`, `src/autoria/adaptar-three.test.js`, `docs/modelar/guias/modelar-pecas-low-poly.md`, `docs/modelar/banco-de-provas/material-transparencia-2026-12-14/`

**Responsável:** sessão que conduz os planos de material; a pessoa aprova a prancha da fatia 3.

**Repositório e base:** este repositório, sobre a main de 2026-12-17. O material de partida está no ramo `rascunho/jogo` (último commit conferido 94930b61a) e ainda não chegou à main: a paleta `tools/fixtures/paleta/paleta-com-transparencia.json` (commit 03c08aa79, com `tela-sombreamento`, `plastico-estufa` e `parede-translucida`), a exceção escrita em `rascunho-jogo/GUIA-DE-ESTILO-V2.md` (seção "Exceção de transparência"), as receitas que usam os três materiais (`rascunho-jogo/horta-base.js` para as hortas n2 e n3 e `procedural/pecas/jogo-casa-jogador/receita.js` para as divisórias) e a correção do alfa no renderizador de pranchas (`rascunho-jogo/prancha.mjs`, linhas 63 e 64). O que já está na main e não precisa vir do ramo: o schema de material aceita `mistura: 'transparente'` e `opacidade` (`src/autoria/material-da-receita.js`), e o exportador grava `alphaMode` BLEND, o alfa no `baseColorFactor` e `doubleSided` (`modulos/exportador-gltf/src/gerar-gltf.js`, linhas 296 a 308).

## Problema observado

O projeto só admite material novo com plano, e transparência não tinha plano. No jogo, três materiais entraram como exceção aprovada pela pessoa: a tela da horta (alfa 0,55), o plástico da estufa (0,6) e as divisórias do banheiro (0,3), todos com alphaMode BLEND e face dupla. Conferido na main em 2026-12-17: `lerPaleta` (`modulos/exportador-gltf/src/conferencia.js`, linha 27) guarda só nome e cor de cada entrada, de modo que a `mistura` e a `opacidade` que a `paleta-v2.json` do ramo já declara são descartadas e nada confere a receita contra elas; a receita repete o valor (a casa declara `parede-translucida` inteira dentro dela). A bancada aplica `transparent` e `opacity` (`src/autoria/adaptar-three.js`, linhas 190 e 191), mas mantém a escrita de profundidade e a sombra (linha 622), ao contrário da correção feita no `prancha.mjs` do ramo. Não há regra escrita de quando a transparência é permitida fora do guia do jogo.

## Resultado

Uma receita declara um material transparente pela paleta, o exportador recusa a divergência entre receita e paleta e grava o material de forma conferida, a bancada o mostra como o destino vai ver, e a regra de uso diz quando ele é permitido, com uma conferência numérica.

## Filtro Agent-First

- Campo de opacidade na paleta: REFATORAR `lerPaleta` e `conferirPaleta` para a paleta carregar `mistura` e `opacidade`, com faixa validada e recusa quando a receita diverge.
- Gravação no GLB: USAR DIRETO o que o exportador já faz, com teste de alphaMode, alfa e face dupla nos três materiais.
- Renderização de revisão na bancada: REFATORAR `adaptar-three.js` com a correção do `prancha.mjs` (opacidade mantida, sem escrita de profundidade, sem lançar sombra).
- Regra de uso: ENVOLVER como conferência no exportador, com o teto de camadas transparentes sobrepostas medido.

## Incluído

- O campo de opacidade e a mistura na paleta, com validação de faixa (opacidade maior que 0 e menor que 1 quando a mistura é transparente).
- A `paleta-v2.json` do ramo trazida para `tools/fixtures/jogo/` como fixture oficial dos três materiais.
- Uma fixture geral em `tools/fixtures/material-transparente/` (três placas paralelas, uma por material, sobre um bloco opaco), sem objeto do jogo.
- A regra de uso e a sua conferência, escrita em `docs/modelar/guias/modelar-pecas-low-poly.md`.
- A medida das três peças do jogo exportadas pelo formato oficial, feita numa cópia do ramo `rascunho/jogo`; a mudança das receitas do jogo para a paleta fica no ramo, que a traz junto quando for à main.

## Excluído

- PBR completo, transmissão, refração e vidro físico.
- A ferramenta de material por parâmetros, que é o plano seguinte e espera este fechar.
- Trazer para a main as peças, as entregas ou o `prancha.mjs` do jogo; as pranchas repetíveis são do plano das vistas de revisão e corte.
- Ordenação de desenho no destino.

## Gate de saída

1. `npx vitest run modulos/exportador-gltf/tests/exportador-gltf.test.js tools/modelar/exportar-gltf.test.mjs src/autoria/adaptar-three.test.js` verde, com estes casos: os três materiais saem com `alphaMode` BLEND, `baseColorFactor[3]` igual a 0,55, 0,6 e 0,3 e `doubleSided` verdadeiro; a paleta com opacidade 1,2 ou 0 numa entrada transparente é recusada com o código `paleta-invalida`; a receita com `opacidade` 0,5 contra a entrada 0,55 de mesma cor é recusada dizendo parte, material e valor esperado; e um material opaco sai sem `alphaMode`, byte a byte igual ao de antes.
2. A conferência da regra de uso conta camadas transparentes atravessadas por raios verticais e pela direção da câmera do jogo (elevação 45°, azimute 45°), numa grade de 50 mm sobre a pegada: a fixture de três placas empilhadas reprova com o teto de 2 camadas e passa com duas placas; a contagem sai no diagnóstico do exportador.
3. A fixture geral `tools/fixtures/material-transparente/`, exportada com `--paleta=tools/fixtures/paleta/paleta-com-transparencia.json` pela main nova, sai com os três materiais transparentes do item 1, a malha com a mesma contagem de triângulos e de bytes do buffer da exportação opaca, e duas exportações iguais byte a byte; os números vão ao banco de provas.
4. A bancada com a fixture mostra o bloco atrás das placas: o material transparente sai com `depthWrite` falso e a malha com `castShadow` falso, conferidos por teste; a captura da fixture com `--ambiente=estudio` fica no banco de provas.
5. A prancha de revisão com os três materiais, aprovada pela pessoa por imagem.
6. `territorio:check`, `planos:check` e `docs:links:check` verdes.

## Fatias

1. Paleta e exportador. Arquivos: `conferencia.js`, os dois testes do exportador, `tools/fixtures/paleta/paleta-com-transparencia.json`, `tools/fixtures/material-transparente/`. Prova: o item 1 do gate, com o teste de defeito plantado (opacidade fora da faixa e receita divergente).
2. Revisão na bancada. Arquivos: `adaptar-three.js` e o teste dele. Prova: o item 4 do gate e a captura da fixture antes e depois, com a diferença de pixels medida na região do bloco atrás das placas.
3. Regra de uso. Arquivos: `conferencia.js`, `exportar-gltf.mjs` e o teste dele, o guia low poly. Prova: o item 2 do gate, medindo também fora da pegada (raio que não cruza placa conta zero).
4. Medida numa peça geral e fechamento. Arquivos: o banco de provas e o teste do exportador. Prova: o item 3 do gate e a prancha do item 5.

## Coordenação

Os ativos na main em 2026-12-17 são o processo e CI, o robô humanoide e, na cópia local que ainda não chegou à main, o plano 1 do Cérebro. Nenhum dos três declara caminho deste território. O plano da [ferramenta de material](2026-11-08-ferramenta-de-material.md) espera este fechar para mudar `src/autoria/adaptar-three.js`, que é deste plano, e começa pelas fatias que não o tocam. O plano das [vistas de revisão e corte](../decisoes/PLANOS-ENCERRADOS.md) corre ao lado: a prancha de revisão dele usa a mesma regra de profundidade e sombra que a fatia 2 escreve na bancada. O rascunho da [entrega por guia](2026-12-14-entrega-por-guia.md) prevê `modulos/exportador-gltf/` e `tools/modelar/exportar-gltf.mjs`; ao ser ativado, ele espera este fechar ou pede à pessoa a divisão dos arquivos.

## Riscos e parada

Parar se a transparência exigir ordenação de desenho que dependa do destino, porque isso é do motor, não da peça. Parar e trazer à pessoa se a medida do item 3 mostrar diferença na malha (não só no material), porque aí a exportação do ramo diverge da main por outro motivo.

## Andamento

A fatia 1 está feita. A `lerPaleta` agora guarda de cada entrada a mistura, que vale `opaco` quando não dita, e a opacidade, e recusa com `paleta-invalida` a entrada transparente cuja opacidade não fica entre 0 e 1 exclusivos, a opaca com opacidade menor que 1 e a mistura desconhecida. A `conferirPaleta` exige que o material da receita repita a mistura e a opacidade de uma entrada de mesma cor e, quando diverge, recusa com `paleta-recusada` dizendo a parte, o material, o valor recebido e o esperado; a cor que a paleta tem opaca e transparente, como o creme e a parede translúcida, passa nas duas formas. A paleta do commit 03c08aa79 entrou como `tools/fixtures/paleta/paleta-com-transparencia.json`, e a fixture geral em `tools/fixtures/material-transparente/` põe três placas paralelas, uma por material transparente, sobre um bloco opaco. O gerador do GLB não mudou: os testes provam BLEND, o alfa 0,55, 0,6 e 0,3 e a face dupla, e o material opaco sai com o mesmo hash de antes. O defeito plantado (conferência sem a opacidade e faixa aberta) derruba cinco casos. Depois, a pessoa decidiu "o ideal é o projeto não conhecer o jogo" (por: brigsd, 2026-12-17), e por isso a paleta saiu da pasta do jogo para a pasta neutra `tools/fixtures/paleta/`, e os testes, a ajuda do comando e o README do exportador deixaram de dizer jogo; a caixa de prova e as peças do jogo que já existiam ficam onde estão, para um item à parte.

A fatia 2 está feita. Na bancada, o material transparente deixou de escrever profundidade e a malha dele deixou de lançar sombra, e o opaco e o vidro com transmissão seguem como antes; o teste da fixture confere os dois sentidos e reprova com o adaptador anterior. As capturas antes e depois, com `--ambiente=estudio`, estão no [banco de provas](../banco-de-provas/material-transparencia-2026-12-14/README.md): na faixa do bloco atrás das placas, 247 de 57.000 pixels mudam mais de 2 níveis, com maior diferença 8, porque o bloco já aparecia antes e o que muda é a sombra das placas sobre ele.

A fatia 3 está feita. O exportador ganhou `--camadas=<teto>`, com `--vista-obliqua=<elevacao>,<azimute>` opcional (padrão 45,45), que conta as partes transparentes distintas atravessadas por retas verticais e pela vista oblíqua, uma por ponto de uma grade de 50 mm centrada na pegada, recusa com `camadas-excedidas` antes de gravar e põe a contagem em `diagnostico.camadasTransparentes`; sem a opção a saída não muda. A fixture ganhou o parâmetro `placas`, que vale 3 e não muda a peça. Medido em `tools/modelar/exportar-gltf.test.mjs`: com três placas, 25 retas, máximo 3 na vertical (no ponto x = -100 mm, z = -100 mm) e 3 na vista oblíqua, recusado com o teto 2; com duas placas, 2 e 2, aceito; com uma, 1 e 1; as retas fora da pegada (x = 300 mm, o canto a 125 mm e uma oblíqua a 600 mm) contam 0, e a peça sem material transparente conta 0. Três defeitos plantados, um por vez (contar triângulos em vez de partes, contar também o material opaco e usar semirreta em vez de reta), derrubam 4 dos 43 casos cada um.

Em 2026-12-17 a pessoa trocou a medida nas peças do ramo pela prova numa peça geral, porque aquele trabalho foi concluído: "Sim, pode trocar pela peça geral" (por: brigsd, 2026-12-17). O item 3 do gate e a fatia 4 passaram a usar a fixture geral.

A fatia 4 está medida. Em `tools/modelar/exportar-gltf.test.mjs`, a fixture geral exportada com `--paleta=tools/fixtures/paleta/paleta-com-transparencia.json` sai com `tela`, `plastico` e `divisoria` em BLEND, alfa 0,55, 0,6 e 0,3 e face dupla, 176 triângulos e buffer de 11.328 bytes, iguais aos da exportação sem a paleta, e as duas exportações com ela são iguais byte a byte (GLB de 14.996 bytes, o mesmo sha256 da exportação sem paleta, porque a receita já declara a transparência e a paleta só confere). A prancha de revisão do item 5, lida do GLB exportado, está no [banco de provas](../banco-de-provas/material-transparencia-2026-12-14/README.md) com a configuração e a tabela de tentativas das quatro fatias, e espera a aprovação da pessoa.

Em 2026-12-17 a pessoa aprovou a prancha de revisão do item 5, `prancha-revisao.png` no banco de provas: "Sim, pode aprovar e encerrar o plano" (por: brigsd, 2026-12-17).

## Fechamento

Concluído em 2026-12-17. O item 1 fechou com os três materiais em BLEND, alfa 0,55, 0,6 e 0,3 e face dupla, e a paleta e a receita divergentes recusadas. O item 2 fechou com a conferência de camadas, que recusa três placas com teto 2, aceita duas e conta 0 fora da pegada. O item 3 fechou na fixture geral, com 176 triângulos e 11.328 bytes de buffer com e sem a paleta e duas exportações iguais byte a byte. O item 4 fechou com o transparente sem escrever profundidade nem lançar sombra, 247 de 57.000 pixels mudados na região do bloco, e o furgão realista com 60 de 921.600 pixels mudados, aceito pela pessoa. O item 5 fechou com a prancha aprovada pela pessoa, e o item 6 com as conferências verdes.

Devolução ao Cérebro: `docs/modelar/guias/modelar-pecas-low-poly.md`, com a regra de uso das camadas transparentes, e `docs/modelar/planos/BACKLOG.md`, com a prancha de revisão que ignora câmera por quadro e o teste de exportação sem defeito plantado.
