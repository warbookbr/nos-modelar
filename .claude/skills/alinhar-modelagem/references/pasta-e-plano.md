# A pasta da peça e o PLANO

Apoio da skill [`alinhar-modelagem`](../SKILL.md). Abra-o depois de rodar `npm run receita:esqueleto`, antes de escrever o `PLANO`.

O produto desta rodada é um arquivo, e não um acordo de conversa: o `PLANO` exportado pela receita, validado por [`src/autoria/plano-de-modelagem.js`](../../../../src/autoria/plano-de-modelagem.js) e cobrado por `npm run guarda:acervo`. Uma rodada inteira respondida está em [`RODADA-DE-ALINHAMENTO-EXEMPLO.md`](../../../../docs/modelar/usar/RODADA-DE-ALINHAMENTO-EXEMPLO.md).

Ela cria `procedural/pecas/<peça>/receita.js` com o `PLANO` vazio (o normalizador o recusa até estar preenchido), `contatos` vazio, `TABELA` vazia e nenhum passo, e se recusa a sobrescrever uma receita que já existe.

A árvore da peça:

```
procedural/pecas/<peça>/
  receita.js
  referencias/
    sobreposicao.jpg     ← a que a bancada põe sobre o modelo
    locais/              ← imagem de estudo que não se versiona (ignorada pelo git)
```

Imagem de estudo (foto, catálogo, a que tem marca) vai em `referencias/locais/` e é declarada no `PLANO` como `referencias/locais/<arquivo>`; só os derivados dela entram versionados, como as coordenadas tiradas ou uma prancha própria. As ferramentas usam a imagem local quando o arquivo está na máquina e, quando falta (outra máquina, CI), avisam uma vez "referência local ausente nesta máquina: <caminho>" e seguem. A referência declarada fora de `locais/` que faltar continua reprovando.

As referências do `PLANO` são relativas à pasta da peça.

## As partes e a ordem de montagem

No `ALINHAMENTO.md` cada item da lista de partes é uma peça, e o nome dele é o da pasta `partes/<peça>/`, em letras minúsculas, dígitos e hífen (`laterais-traseiras`). As partes nomeadas de dentro da peça, em camelCase e iguais às do passo `parte` da receita (`paraLamaDir`), vêm depois, na descrição do item. O que várias peças dividem, como a superfície e as linhas de vão de uma lataria, é definição comum e não peça: mora em `partes/_comum/`, e o alinhamento o diz numa frase fora da lista.

Essa ordem é a ordem das etapas de construção. Cada parte nasce encostada nas que já estão prontas, e tira delas o tamanho e a posição: o furo tem o raio do eixo que passa por ele, e fica no eixo dele. A superfície de contato é furo, pino, assento ou face. Isso vale mesmo sem imagem nenhuma: a função dá as proporções que a foto não dá.

Num objeto de várias partes, a ordem do passo 1 vai para `etapas` da montagem v5, e cada encaixe anotado vira um vínculo de medida ou uma posição por porta, conforme [`MONTAGENS-SEMANTICAS.md`](../../../../docs/modelar/usar/MONTAGENS-SEMANTICAS.md). O `npm run receita:esqueleto -- <objeto> --pecas=a,b,c` já escreve as `etapas`, e os vínculos e as posições são da etapa de montar: no alinhamento não é preciso abrir esse guia. Aqui, a ordem é a do passo 2 da skill. O alinhamento parte da forma de referência ou da medida.

## Medidas ligadas à TABELA

O campo opcional `medidas` do `PLANO` liga cada medida escrita ao número da TABELA que a produz, para que a TABELA errada não passe calada: `medidas: [{ nome: 'largura da cabeça', milimetros: 160, tabela: 'cabeca.meiaLargura', fator: 2 }]`. O `tabela` é o caminho do número na TABELA, com ponto entre os nomes, e o `fator` leva esse número à medida (2 para uma meia largura, 1 para a medida inteira). A `npm run guarda:acervo` reprova quando a TABELA vezes o fator difere dos milímetros em mais de 0,5 mm, ou quando o caminho não é número na TABELA. Liste só as poucas medidas que a referência ou a pessoa fixam; a receita sem o campo não é conferida.
