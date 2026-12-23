# Tentativas: três caminhos para um carro low poly novo

Plano: [caminhos comparados e a skill](../../planos/2026-12-18-carro-lowpoly-estudo-de-caminhos.md). A pessoa escolheu o carro entre três opções por imagem (esportivo, urbano e executivo): "O urbano" (por: brigsd, 2026-12-23). O [pedido](PEDIDO.md) é igual para os três caminhos.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O roteiro inteiro, com prancha e receita à mão, dá o melhor carro | carro C, agente novo, sem a família; 2 rodadas de crítica | medidas exatas, 1.810 triângulos, malha fechada; nota 8 e 8; 8 defeitos corrigidos (5 dele, 3 do crítico); 5 perguntas sem resposta; 1.030 s, 439.379 tokens, 115 chamadas; 1 correção apontada pela pessoa (simetria) | descartada |
| O gerador no lugar da prancha e da receita mantém a qualidade | carro B, agente novo; alinhamento, medida e 2 rodadas de crítica | medidas exatas, 1.708 triângulos, malha fechada; nota 8 e 8; 6 defeitos corrigidos (3 dele, 3 do crítico, um só no texto); 6 perguntas; 1.100 s, 362.686 tokens, 89 chamadas; 0 correção da pessoa | ficou: é o escolhido |
| O caminho curto (gerador uma vez, conferência automática e uma olhada) basta para um sedã que o gerador cobre | carro A, agente novo, só com o pedido e o contrato da família | medidas exatas, 1.728 triângulos, malha fechada; sem nota; 1 defeito de forma corrigido; 5 perguntas; 135 s, 122.144 tokens, 17 chamadas; 1 correção apontada pela pessoa (cabine para a frente) e a linha da porta sobre o arco, que nada acusou | descartada |

O tempo, os tokens e as chamadas somam quem modelou e o crítico, como o harness os relatou ao fim de cada execução. É uma execução por caminho, e a diferença de tempo entre B e C não quer dizer nada; a de A para os outros, sim.

## A escolha da pessoa

A pessoa viu os três na [folha](folha-cega.png), com as letras sorteadas e sem saber qual caminho fez cada carro, e escreveu: "Carro B eu escolho. Porque o carro C tem tudo bem no meio dele e cimetrico deixando uma aparecencia estranha, oque ele tem de diferente do B pelo que notei é a grossura da colunas laterais traseira das janelas; E o A empurra tudo pra frente se entendi certo deixando ele meio deformado, posso ter entendido errado" (por: brigsd, 2026-12-23).

As medidas confirmam a leitura dela. No C o para-brisa está a 68 graus do chão e o vidro traseiro a 65, com as janelas quase espelhadas. No A o pé do para-brisa fica a 114 mm do eixo dianteiro, contra 254 no B, e o vidro traseiro é bem mais deitado que o para-brisa. A coluna de trás do B tem 376 mm no pé, e o crítico a apontou duas vezes como defeito: nesse ponto a pessoa e o crítico discordam, e vale a pessoa.

## O carro escolhido

A `TABELA` do B, sobre os padrões da família na versão 0.2.0 (a receita inteira estava no commit `83902fd4e`, de uma cópia de trabalho):

```js
{ comprimento: 3450, largura: 1560, altura: 1620, entreEixos: 0.67, balancoDianteiro: 0.16, diametroPneu: 0.34, folgaDoArco: 0.14,
  alturaDaCintura: 0.575, baseDoParaBrisa: 0.11, inclinacaoDoParaBrisa: 32, comprimentoDoTeto: 0.4, fimDaEstufa: 0,
  afunilamentoDaEstufa: 150, alturaDoOmbro: 0.07 }
```

## A lição

O gerador substitui a prancha e a receita à mão sem perda. A crítica e o olho da pessoa não saem: foi a crítica que tirou a linha da porta de cima do arco e alongou o capô do B, as duas coisas que faltaram ao A. A segunda rodada de crítica não mudou a nota de nenhum dos dois. A skill [modelar-carro-low-poly](../../../../.claude/skills/modelar-carro-low-poly/SKILL.md) leva isso.
