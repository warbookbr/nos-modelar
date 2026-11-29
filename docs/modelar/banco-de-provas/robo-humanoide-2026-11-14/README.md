# Robô humanoide: as provas

Evidência do plano [modelagem de robô humanoide](../../planos/2026-11-14-modelagem-de-robo.md).

## Fatia 1 do método dos encaixes: a conta de pose única (2026-11-29)

A conta de girar a montagem em torno de um eixo por um ponto existia em quatro lugares (a conferência de articulação, a família do cabo, a perna de prova e o esqueleto de bolas) e agora é uma só, `src/autoria/pose-de-montagem.js`: `posarMontagem(resolvida, juntas, valores)` recebe as juntas da raiz para a ponta, cada uma com eixo, centro e as instâncias que move, e os valores por id de junta, e devolve a montagem na pose, com as juntas em cadeia compostas. O esqueleto de bolas compartilha a rotação (`rotacaoEmTorno`).

`perna-estreita-contra-esqueleto.png` mostra, da esquerda para a direita, a perna estreita na pose zero, as bolas e bastões da perna direita do esqueleto na pose zero, a perna estreita na pose sentado (quadril e joelho a 90°) e as bolas e bastões na mesma pose. As quatro vistas são de fora (de +x), no mesmo quadro e na mesma escala, com o quadril no mesmo lugar; o esqueleto sai sem o deslocamento da raiz da pose sentado. Gerada por `node tools/fixtures/elo-entre-juntas/perna-estreita-contra-esqueleto-vistas.mjs`, sem navegador.

A medida que acompanha a imagem é o teste `tools/fixtures/elo-entre-juntas/perna-estreita-pose.test.mjs`: o centro do eixo de cada junta da perna fica onde `posarEsqueleto` põe a junta, em y e z e relativo ao quadril, a menos de 0,01 mm, nas poses zero, sentado, no fim do curso e com o quadril para trás (a diferença medida é menor que 0,0001 mm); e com o joelho a 80° em vez de 90° o tornozelo sai mais de dez vezes a tolerância, o defeito plantado que a medida acusa. Em x o joelho da perna fica 57 mm fora do esqueleto, porque a junta desliza ao longo do eixo para as faces de apoio ficarem no mesmo plano.

### Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| as quatro contas de pose dão a mesma pose | os testes que já existiam da perna de prova, da perna estreita, do cabo e da articulação, rodados sobre o módulo novo: `npx vitest run tools/fixtures/elo-entre-juntas procedural/familias/cabo src/autoria/conferir-articulacao.test.mjs` | 212 testes passam sem mudar o esperado, e `npm run familias:check` confere os hashes aprovados de atuador-de-junta, elo-entre-juntas e cabo sem diferença | ficou |
| a perna na pose sentado bate com as bolas do esqueleto | `npx vitest run tools/fixtures/elo-entre-juntas/perna-estreita-pose.test.mjs` | seis testes passam; diferença menor que 0,0001 mm em y e z nas quatro poses; joelho a 80° passa de 10 vezes a tolerância | ficou |
| a composição não supõe um eixo por ponto | `npx vitest run src/autoria/pose-de-montagem.test.js`, com duas juntas de centro coincidente (eixos x e z) | a ordem declarada decide o resultado e as duas ordens diferem em mais de 0,3 m no ponto medido | ficou |
| o esqueleto aceita junta de comprimento zero | leitura de `tools/modelar/esqueleto.mjs` (`numeroDe(..., { positivo: true })` no comprimento da junta) | recusa: o comprimento tem de ser maior que zero, então um ombro de dois eixos no mesmo ponto não se declara hoje como duas juntas | ficou (relatado, o esqueleto não foi mudado) |
