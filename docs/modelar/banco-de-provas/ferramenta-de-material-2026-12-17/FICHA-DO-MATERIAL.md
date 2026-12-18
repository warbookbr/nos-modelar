# Ficha da capacidade de material

Ficha do plano [ferramenta de material](../../planos/2026-11-08-ferramenta-de-material.md), item 5 do gate: com ela basta criar um material por parâmetros, ver a amostra, mostrar a folha de opções e aplicar a escolha, sem abrir código. Os comandos rodam na raiz do repositório. Cada comando responde a `--ajuda`. Não leia `src/` nem `modulos/`, e não escreva script próprio: os únicos arquivos que você grava são o material avulso e o arquivo de opções, em JSON, que os comandos recebem.

## O material

Um material é um objeto JSON de campos. Campo fora desta lista é recusado com o nome dele e a lista dos aceitos; valor fora da faixa é recusado com a faixa. O campo omitido fica no padrão.

| campo | faixa | padrão | efeito na imagem |
|---|---|---|---|
| `tipo` | `liso`, `metal`, `madeira`, `tecido` | nenhum | guardado para o exportador OBJ e a textura; não muda a bancada |
| `cor` | `#rgb` ou `#rrggbb` | a da face | a cor de base |
| `mistura` | `opaco`, `recorte`, `transparente` | `opaco` | `transparente` deixa ver através, na medida de `opacidade` |
| `opacidade` | 0 a 1 | 1, ou 0,25 com `transparente` | só vale com `mistura: "transparente"`; 0 some, 1 cobre |
| `aspereza` | 0 a 1 | 0,68 | 0 espelha o ambiente com reflexo nítido; 1 é fosco, reflexo espalhado |
| `metalicidade` | 0 a 1 | 0,12 | 1 é metal: o reflexo toma a cor de base e a cor difusa some; 0 é tinta, plástico, borracha |
| `emissivo` | 0 a 8 | 0 | brilho próprio na cor de base, visível sem luz |
| `verniz` | 0 a 1 | 0 | camada lisa por cima da base, com reflexo próprio (tinta automotiva, cerâmica, lente) |
| `asperezaDoVerniz` | 0 a 1 | 0,05 | só vale com `verniz` acima de 0; a nitidez do reflexo do verniz |
| `transmissao` | 0 a 1 | 0 | vidro: a luz passa e o fundo aparece refratado; 1 é vidro claro |
| `indiceDeRefracao` | 1 a 2,5 | 1,5 | o quanto o vidro entorta o fundo (1,5 vidro comum) |
| `tomDoVidro` | `#rgb` ou `#rrggbb` | nenhum | a cor que a luz pega ao atravessar o vidro |
| `flocos` | 0 a 1 | 0 | só varia o mapa de aspereza; sem cor nem cintilância, quase não aparece na imagem |
| `relevo` | objeto ou lista (abaixo) | nenhum | sulcos e saliências pelo mapa de normal, sem mudar a malha |
| `semLuz`, `contorno` (0 a 8) | | false, 0 | guardados para outro adaptador; não mudam a bancada |
| `acabamento` (`pintado`, `escovado`), `brilho`, `desgaste`, `borda`, `ferrugem`, `manchas`, `rasgos` (0 a 1), `veio` (0 a 10), `tabuas` (inteiro 0 a 32) | | | guardados para o exportador OBJ e a textura; não mudam a bancada |

O relevo é `{ "tipo", "escala", "intensidade", "projecao", "eixo", "desenho" }`. A escala é o período do desenho em mm, a intensidade a profundidade de 0 (liso) a 1. A `projecao` é `plana`, `cilindrica` ou `caixa`, e o `eixo` (`x`, `y` ou `z`, padrão `y`) vale para plana e cilíndrica. Tipos, com faixa da escala, padrão da escala, padrão da intensidade e projeção padrão: `prismas` 0,5 a 100 mm, 6, 0,5, caixa; `bandaDeRodagem` 2 a 200 mm, 15, 0,6, cilíndrica, com `desenho` `costelas` (padrão) ou `v`; `letras` 2 a 100 mm, 12, 0,5, cilíndrica; `granulado` 0,05 a 5 mm, 0,4, 0,35, caixa; `flanco` 3 a 30 mm, 6,5, 0,7, cilíndrica. O relevo composto é uma lista de até oito itens, cada um com `"regiao": { "lado": "tampa" | "lateral", "faixa": [de, até] }` (faixa de 0 a 1 ao longo do eixo); só o último pode vir sem região e pega o resto da parte.

Pontos de partida de caráter, para copiar e mudar: tinta com verniz `{"tipo":"liso","aspereza":0.5,"metalicidade":0.05,"verniz":1,"asperezaDoVerniz":0.04}`; vidro claro `{"tipo":"liso","mistura":"transparente","opacidade":0.25,"aspereza":0.03,"metalicidade":0,"transmissao":1,"indiceDeRefracao":1.5}`; metal espelhado `{"tipo":"metal","acabamento":"pintado","aspereza":0.02,"metalicidade":1}`; aço pintado `{"tipo":"metal","acabamento":"pintado","aspereza":0.32,"metalicidade":0.85,"verniz":0.5,"asperezaDoVerniz":0.35}`; borracha `{"tipo":"liso","aspereza":0.92,"metalicidade":0}`; plástico acetinado `{"tipo":"liso","aspereza":0.5,"metalicidade":0,"verniz":0.6,"asperezaDoVerniz":0.35}`. Junte a `cor`.

## Os comandos

Os comandos rodam na raiz do repositório com as dependências instaladas; numa cópia nova sem `node_modules`, rode `npm ci` antes. O nome de cada opção é em minúsculas, com letras, dígitos e hífens (`azul-satinado`), e o comando recusa outro formato.

A peça de prova é `materiais-de-prova`. Os materiais dela são `tintaComVerniz`, `vidro`, `anteparoDoVidro`, `metalEspelhado`, `acoPintado`, `borrachaComRelevo`, `lenteDePrismas` e `plasticoGranulado`, e as partes são `placaDeTinta`, `placaDeVidro`, `anteparoDoVidro`, `calotaEspelhada`, `discoDeAcoPintado`, `pneuDeBorracha`, `placaDeLente` e `blocoDePlastico`. O nome de material ou parte errado é recusado com a lista certa. Para ver a declaração atual de cada material, com a origem de cada campo: `npm run -s descrever -- materiais-de-prova --materiais`.

Amostra de um material sozinho numa forma de prova, no estúdio e no céu aberto, com os mapas ao lado, em uns 5 s. Um material avulso vai num JSON `{ "nome": "<nome>", "material": { ... } }`:

```
npm run -s material:amostra -- /caminho/ceramica.json
npm run -s material:amostra -- materiais-de-prova:tintaComVerniz
```

Sai `tmp/material-amostra/<nome>.png` e o sha256. `--forma=esfera|cilindro|placa` troca a forma, `--lado=<px>` (128 a 1024) o tamanho, `--saida=<arquivo.png>` o destino.

Folha de opções sobre a peça: as opções substituem, uma por vez, a declaração inteira de um material da receita, na mesma câmera e luz. O arquivo de opções é `{ "material": "<nome na receita>", "opcoes": { "<nome da opção>": { <declaração inteira> }, ... } }`:

```
npm run -s material:opcoes -- materiais-de-prova /caminho/opcoes.json --selecionadas=placaDeTinta --modo=isolar --focar
npm run -s material:opcoes -- materiais-de-prova --material=tintaComVerniz --varrer=aspereza:0.2..0.8:3 --saida=tmp/material-opcoes/varredura --selecionadas=placaDeTinta --modo=isolar --focar
```

Sai `tmp/material-opcoes/materiais-de-prova/folha.png`, a folha rotulada que você mostra à pessoa (abra a imagem), e `folha.json`, o registro que a aplicação confere. A varredura gera as opções `<campo>-<valor>` (por exemplo `aspereza-0p2`) a partir da declaração da receita, ou de `--base=<arquivo.json>`. O `--saida` precisa ser pasta relativa dentro do repositório; caminho absoluto é recusado. `--ambiente=<id>` troca o estúdio, `--vistas=<vista>` a vista (padrão `isometrica`). Duas opções levam uns 10 s na peça de prova.

Aplicar a opção que a pessoa escolheu, conferida contra a folha (a peça, a opção e o sha256 da imagem precisam bater):

```
npm run -s material:aplicar -- materiais-de-prova tmp/material-opcoes/materiais-de-prova/folha.json <opção>
```

O comando troca a declaração inteira do material em `MATERIAIS` da receita por a da opção, com um comentário que cita a opção, a folha e o sha256, e relê a receita. Confira com `npm run -s descrever -- materiais-de-prova --materiais`: os campos da opção aparecem com origem `receita`. A escolha é da pessoa, pela imagem; não aplique sem ela.
