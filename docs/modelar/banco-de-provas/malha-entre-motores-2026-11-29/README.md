# Mesma malha em qualquer motor: a medida (fatia 1)

Plano: [mesma malha em qualquer motor](../../planos/2026-11-29-mesma-malha-em-qualquer-motor.md). Esta pasta guarda a medida da fatia 1: a impressão sha256 da malha neutra canônica de cada peça do acervo, gerada em motores diferentes e comparada com a gerada no Node atual. Nada no núcleo, nas receitas ou nas dependências mudou.

## Como reproduzir

A ferramenta é `tools/modelar/malha-entre-motores.mjs` (`--ajuda`). A impressão é o sha256 do JSON de `neutroCanonico` (vértices e faces em ordem de id, órfãos e fusões), com o zero negativo distinto; cada parte tem a sua, sobre as faces dela com as coordenadas dos vértices. O sha256 é escrito em JavaScript puro, igual no Node e no navegador. O acervo medido tem 147 receitas (as de `procedural/pecas/`, com as partes das montagens em pasta). Ele cobre as peças com booleana, subdivisão e `lathe`, e por isso não foi preciso usar amostra.

```
node tools/modelar/malha-entre-motores.mjs gerar --posicoes --saida=node-a.json                       # Node 22.23.5, V8 12.4
node tools/modelar/malha-entre-motores.mjs gerar --posicoes --saida=node-b.json                       # controle
npx -y node@20 tools/modelar/malha-entre-motores.mjs gerar --posicoes --saida=node20.json             # Node 20.20.2
npx -y node@24 tools/modelar/malha-entre-motores.mjs gerar --posicoes --saida=node24.json             # Node 24.22.3, V8 13.6
node tools/modelar/malha-entre-motores.mjs gerar --motor=chromium --posicoes --saida=chromium.json    # Chromium 158 headless, página servida pelo vite do projeto
# Manifold 3.5.5 numa pasta fora do repositório (npm init -y && npm install manifold-3d@3.5.5):
node tools/modelar/malha-entre-motores.mjs gerar --posicoes --manifold=<pasta> --saida=m355.json
node tools/modelar/malha-entre-motores.mjs comparar node-a.json <outro>.json
```

`--manifold=<pasta>` registra, só dentro do processo da ferramenta, um gancho de resolução que manda `import('manifold-3d')` para `<pasta>/node_modules`; o `package.json` e o `node_modules` do projeto não mudam. O arquivo gerado grava a versão da Manifold que carregou (3.5.4 nos ensaios do projeto, 3.5.5 no último). O desvio de posição é o maior módulo da diferença de uma coordenada entre os dois arquivos, vértice a vértice pelo mesmo id, e só se mede quando os dois têm as posições (`--posicoes`) e os ids coincidem.

## Resultado

Todos os ensaios comparam com o primeiro Node 22.23.5 (`node-a.json`), sobre as 147 peças.

| Ensaio | Peças comparadas | Iguais | Divergem | Partes divergentes | Maior desvio de posição | Tempo da geração |
|---|---|---|---|---|---|---|
| Node 22 contra ele mesmo (controle) | 147 | 147 | 0 | 0 | 0 | 392 s (a base levou 440 s) |
| Node 22 contra Node 20.20.2 | 147 | 147 | 0 | 0 | 0 | 414 s |
| Node 22 contra Node 24.22.3 | 147 | 138 | 9 | 19 | 5,7e-11 m | 352 s |
| Node 22 contra Chromium 158 | 142 | 54 | 88 | 338 | 5,0e-5 m | 224 s |
| Manifold 3.5.4 contra 3.5.5, no Node 22 | 147 | 147 | 0 | 0 | 0 | 383 s |

O ensaio do Chromium tem 142 peças e não 147: as 5 partes de `sedan-chassi-e-lataria` (`acessorios`, `carroceria`, `frente-e-traseira`, `rodas`, `vidros`) não carregaram no navegador, porque a receita importa `node:url` e o vite o deixa de fora da página. Elas ficam sem medida no navegador. Nada disso prova que a bancada as abre ou não abre; a medida só diz que a página do ensaio não as carregou.

### Node 24

As 9 peças que divergem são `aviao/partes/empenagem-horizontal` (4,4e-16 m), `braco-robotico/partes/ombro-tambor` (2,8e-17 m), `carrinho-de-mao/partes/roda` (6,9e-18 m), `carro-fastback/partes/lataria` (5,7e-11 m, a parte `chapa`), `empilhadeira/partes/roda-dianteira` (5,6e-17 m), `empilhadeira/partes/roda-traseira` (1,4e-17 m), `furgao-realista` (1,1e-15 m), `kukri` (6,9e-18 m) e `sedan-chassi-e-lataria/partes/carroceria` (3,3e-16 m). A contagem de faces é a mesma em todas. Quase todas são peças com pneu, hélice ou outra superfície de revolução, que usam `Math.sin` e `Math.cos` em quantidade. O Node 20 (V8 11.3) e o Node 22 (V8 12.4) coincidem em tudo; o Node 24 (V8 13.6) é o que se afasta.

### Chromium

88 das 142 peças divergem, com 338 partes divergentes. Em 11 delas o desvio passa de 1e-15 m, em 3 passa de 1e-12 m e em 1 passa de 1e-9 m. Os maiores são `roda-esportiva` (4,98e-5 m, 0,05 mm, na parte `pneu`), `carro-fastback/partes/lataria` (5,7e-11 m), `disco-de-embreagem` (5,1e-12 m, na parte `revestimento`), `carro-quadrado/partes/lataria` (7,9e-14 m) e `furgao-realista` (9,6e-14 m). Uma peça muda de topologia: `bicicleta-urbana` passa de 59261 para 59259 faces, e o desvio dela não se mede por id. Todas as outras mantêm a mesma contagem de faces. As diferenças típicas são de 1e-16 m, o último bit de uma coordenada de ordem um, em peças pequenas como `abajur-de-mesa` (1,1e-16 m).

### Manifold 3.5.5

Nenhuma peça mudou de impressão, nem a total nem a de parte: 147 de 147 iguais, bit a bit, inclusive nas peças com booleana. A identidade dos pedaços novos das booleanas, que o comentário de `booleanas.js` diz depender da ordem dos triângulos que a Manifold devolve, não mudou entre 3.5.4 e 3.5.5.

## O que não foi medido

Firefox e Safari, que não estão instalados (o plano os exclui). Outros sistemas operacionais e processadores: todos os ensaios rodaram em Linux x86-64, e a diferença entre processadores (instruções fundidas, bibliotecas matemáticas do sistema) pode dar outra. O Node 24 e o Chromium foram comparados com o Node 22, e não entre si. O desvio da `bicicleta-urbana` no Chromium não se mede, porque os ids dos vértices mudam junto com a topologia.

## Recomendação

A promessa "mesma receita, mesma malha bit a bit" vale entre Node 20 e Node 22 e entre as duas versões da Manifold medidas, e não vale entre o Node 22 e o navegador nem entre ele e o Node 24. Os desvios são minúsculos em quase tudo (menos de 1e-15 m em 77 das 88 peças que divergem no Chromium), mas qualquer impressão, cache ou aprovação por hash da malha dá divergência entre bancada e gates. Recomendo abrir plano de correção em duas partes. A primeira é decidir o que é igual: comparar malha por hash só no mesmo motor (a bancada compara com o que ela mesma gerou) ou comparar por tolerância de posição, em vez de bit a bit. A segunda é investigar a `roda-esportiva` no Chromium: 0,05 mm de desvio na parte `pneu` é a ordem de grandeza de uma decisão de aresta diferente, e não de um último bit, e a `bicicleta-urbana` perde duas faces. As duas são o ponto de partida mais barato para achar a função que diverge. Trocar `Math.sin` e `Math.cos` por versões próprias só se justifica se a pessoa quiser a igualdade bit a bit; a Manifold não precisa de ação (3.5.5 é equivalente a 3.5.4 neste acervo).
