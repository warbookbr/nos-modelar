# Os gates e o que não é requisito

Apoio da skill `auditar-peca`. Abra ao rodar `npm run gates` ou `npm run malha:conferir`.

`npm run gates` roda todos e relata todos numa execução. Esta seção listava doze deles à mão, e a lista já tinha ficado para trás — a fonte é `tools/gates.mjs`, conferida contra o `ci.yml` nos dois sentidos.

O fluxo atual é semântico e visual; não depende do jogo antigo nem de uma paleta fixa. A paleta não é gate atual: Resurrect64, `distancia-paleta`, seam, banding, contador de pixels órfãos e benchmark não fazem parte dos gates atuais. Os recursos `meta.colisao` e `colisaoDe` permanecem disponíveis apenas para compatibilidade com peças e ferramentas v3.

## História do laço visual nesta skill

As quatro regras estão em [`LACO-VISUAL.md`](../../../../docs/modelar/usar/LACO-VISUAL.md), e estavam copiadas palavra por palavra aqui e na outra skill — regra duplicada envelhece em lugares diferentes. O contrato de [`CRITICA-VISUAL-CONTRATO-E-CASOS.md`](../../../../docs/modelar/usar/CRITICA-VISUAL-CONTRATO-E-CASOS.md) serve para emitir um achado em formato reexecutável ou consultar o caso aplicado da roda dianteira. É consulta: o esquema JSON de um achado não é coisa que se leia para decidir uma proporção.

`porteiro` ajuda a diagnosticar a bancada, mas não é publicação nem o gate visual oficial do Modelar, e não faz parte da auditoria. Receita privada não é peça homologada: a ausência no catálogo é um estado válido e deve ser relatada separadamente da falha geométrica.

Olhar o PNG, sobrepor ao alvo, despachar o crítico sem contexto e reconhecer o limite do método diagnóstico valem em toda tarefa que produz forma.
