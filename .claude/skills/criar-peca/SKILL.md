---
name: criar-peca
description: Criar ou refinar uma peça 3D procedural do Modelar como IA, escrevendo PASSOS e provando o resultado na bancada neutra com medidas, vistas e crítica objetiva.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: []
abertura: ficha
---

# Criar peça

Vale a ficha de `npm run lugar -- <peça>`.

Esta skill diz como escrever UMA receita. Um objeto de várias partes é construído parte por parte pelo laço, em [`../laco-de-modelagem/SKILL.md`](../laco-de-modelagem/SKILL.md). Se uma regra parecer arbitrária, leia [`references/por-que.md`](references/por-que.md) antes de mudá-la.

## Antes do primeiro passo

1. A peça nova passa pela rodada de alinhamento, [`../alinhar-modelagem/SKILL.md`](../alinhar-modelagem/SKILL.md), e só então tem `PLANO`.
2. A peça é uma pasta: `procedural/pecas/<peça>/receita.js`, com `referencias/` e `rodadas/` ao lado; a imagem com marca fica em `referencias/locais/`, ignorada pelo git, e só os derivados entram versionados. A parte de um objeto mora em `procedural/pecas/<objeto>/partes/<parte>/` e se chama `<objeto>/<parte>`.
3. A receita segue a cadeia de [`AUTORIA-DE-PECA.md`](../../../docs/modelar/usar/AUTORIA-DE-PECA.md): `TABELA` em milímetros exportada como `PARAMS`, `derivar()`, `gerarPassos()` com `m()` e `get PASSOS() { return gerarPassos(this.PARAMS); }`. Nenhuma posição é digitada no passo; `npm run parametros -- <peça>` diz quais parâmetros estão ligados.
4. Toda operação vem do [catálogo gerado](../../../docs/modelar/gerado/CATALOGO-CAPACIDADES.md), por `descrever_capacidade`. Receita do acervo não é molde de forma; a forma vem da referência e do plano.
5. Antes de modelar uma parte de conjunto, e depois de três rodadas sem acerto, leia [`references/referencia-e-rodadas.md`](references/referencia-e-rodadas.md).

## Escrever

Nomes semânticos sempre: `origemId`, `ALIASES`, `parte`, `publicarPorta`. Identidade persistida nunca é índice nem posição de passo. `sel:{alias:...}` é nome de seleção, não nome de parte.

<!-- operacoes-com-origem: aberturaPorContorno, aparar, arranja, arredondarAresta, arredondarCostura, casca, chamferBox, chapaDobrada, cilindro, cone, cubo, esfera, espelha, extrusao, filete, friso, furo, gruposDaExtensao, inflate, intersectar, lathe, loft, plano, subdivisao, subtrair, unir -->

Nenhuma operação de edição exige id numérico: use `sel`. Antes da primeira seleção, rotação, `loft` ou cópia da receita para testar outro `PARAMS`, leia [`references/selecao-e-orientacao.md`](references/selecao-e-orientacao.md), com a cardinalidade de cada operação e a tabela do sentido da rotação. Ao endereçar a `origem` de uma operação, consulte [`references/operacoes-procedurais.md`](references/operacoes-procedurais.md). Para uma placa com componentes, leia antes [`references/eletronica.md`](references/eletronica.md).

No `loft`, confira frente, lateral e superior.

`meta.colisao`, `colisaoDe` e `solido` são compatibilidade opcionais para consumidores v3.

## Ver e medir

A bancada é o laço oficial de inspeção, e sai sem interface por padrão:

```bash
npm run descrever -- <peça>
npm run bancada -- <peça> --vistas=isometrica,frontal,direita,superior --cores
```

Depois de mudar silhueta, encontro, corte, união ou arredondamento, rode `npm run bancada -- <peça> --analise` e abra as imagens. Declare em `contatos` os pares que se tocam e em `separados` os que não podem, com `folgaMinima` e motivo. O pacote do crítico sai de `npm run vistas:critica`. `porteiro` permanece diagnóstico da bancada e não substitui a descrição nem as vistas.

Antes de escolher `--modo`, `--par`, `--mirar` ou de conferir malha, leia [`references/ver-e-medir.md`](references/ver-e-medir.md). Antes de comparar com prancha ou foto, leia [`references/comparar-com-a-referencia.md`](references/comparar-com-a-referencia.md).

## Entrega

A peça nova tem cabeçalho no primeiro comentário, porque `mapa:check` o exige. Antes de publicar, `npm run gates`; enquanto conserta um gate, `npm run gates -- --parar-no-primeiro`.
