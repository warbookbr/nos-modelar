# Motor de carro low poly: tentativas

Tabela do [plano 2](../../planos/2026-12-18-motor-de-carro-lowpoly.md), no [modelo de tentativas](../MODELO-DE-TENTATIVAS.md), preenchida ao fim de cada ensaio.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A escolha entre formas prontas cabe no contrato de família sem mudar as famílias existentes | tipo `escolha` e `quando` em `src/autoria/familia.js`, com `npx vitest run src/autoria/familia.test.js src/autoria/chamar-familia.test.js procedural/familias/familias.test.js` | 51, 16 e 20 testes passam; o hash das leituras das 25 famílias é o mesmo antes e depois; sem a dispensa do `quando`, 3 testes falham | ficou |
| A igualdade com o nome da opção dentro da expressão serve às restrições | `ombroDoArco == 'caixa'` na conta da restrição | descartada antes de escrever: a restrição condicional vira indicador 0/1 dentro da conta, a forma ilegível que a revisão apontou | descartada, trocada por `quando` |
| A folga entre camadas e a largura de faixa, declaradas na prancha, pegam os defeitos que só a pessoa viu no plano 1 | `folgas` e `faixas` em `tools/modelar/prancha/prancha-distancias.mjs`, plantando numa cópia o ombro de raio 480, a moldura desigual e o vão da coluna em cunha | as três plantas recusadas: folga de 0 mm contra 20, faixa de 39,99 a 59,14 contra 40 ± 2, faixa de 37,93 a 47,14 contra 47,2 ± 2; a moldura com 3 mm a mais também; a prancha aprovada passa, com o ombro traseiro a 19,99 mm (tolerância declarada de 0,1, do arredondamento de `regiaoDoOmbro`) | ficou |
