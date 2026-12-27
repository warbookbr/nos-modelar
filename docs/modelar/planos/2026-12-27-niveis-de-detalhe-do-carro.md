# O gerador de carro faz o mesmo carro em mais de um nível de detalhe

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `.claude/skills/modelar-carro-low-poly/`, `docs/modelar/banco-de-provas/niveis-de-detalhe-do-carro-2026-12-27/`

**Responsável:** a IA da sessão conduz; a pessoa escolhe o nível por imagem e aprova a forma. Ela pediu: "eu gostaria de um plano para ensinar o motor a variar para carros mais detalhados" (por: brigsd, 2026-12-27), e aprovou a abertura: "sim, pode abrir o plano e começar pelos desenhos do sedã" (por: brigsd, 2026-12-27).

**Repositório e base:** este repositório, no commit `b8afd74d3`, de 2026-12-27.

## Problema observado

A família `carro-lowpoly`, na versão 0.14.0, faz 19 perfis em três estilos, e todos param no mesmo ponto de detalhe, até 2.000 triângulos, ou 2.700 no conversível. O carro não tem retrovisor, maçaneta, limpador, placa nem escapamento; a grade e as luzes são chapas lisas; a roda tem um só desenho; e só o conversível tem interior. Os carros detalhados do acervo, como o `furgao-realista`, foram feitos um a um, com receita própria e centenas de milhares de triângulos, e deles não sai outro carro mudando medidas.

## Resultado

O pedido do carro ganha o nível de detalhe, ao lado do perfil e do estilo, e o gerador entrega o mesmo carro, com as mesmas medidas, no nível simples de hoje ou num nível mais detalhado.

## Filtro Agent-First

**REFATORAR** a família: o nível é uma camada de escolhas sobre o perfil e o estilo, como o estilo já é sobre o perfil. **USAR DIRETO** as quinas arredondadas do núcleo, que já aceitam mais faces por canto, e o interior do conversível. **ADIAR** a lataria de curvas contínuas, que pede outra técnica e outro plano.

## Incluído

- as peças pequenas que faltam: retrovisores, maçanetas, limpadores, placas e escapamento, ancoradas nas linhas que o carro já tem;
- a frente e a traseira com profundidade: grade com barras, farol e lanterna com moldura e fundo, e para-choque com tomada de ar;
- as linhas de painel do capô e do porta-malas, no mesmo sulco das portas;
- a roda com raios e o arco com mais lados;
- se a pessoa escolher o nível que o mostra, o interior dos carros fechados, com o vidro transparente;
- as conferências de faixa, pouso e ponta estendidas às peças novas, com defeito plantado.

## Excluído

- a lataria de curvas contínuas e o carro realista, que ficam para um plano seguinte;
- carro que copie modelo ou marca real;
- mudança de forma nos 57 carros já aprovados.

## Gate de saída

1. a pessoa escolhe o nível entre os desenhos, aceita 4 carros e depois os 19;
2. os 57 carros de hoje saem com o mesmo hash;
3. os carros do nível novo saem fechados, com 0 face fina na lataria, 0 recusa, 0 achado das conferências, 0 peça solta no ar e dentro do teto de triângulos que a pessoa fixar com o desenho;
4. nos tamanhos vizinhos, no máximo 5 de 190 com face fina;
5. um agente novo, só com a skill, faz um carro detalhado nas medidas pedidas, com nota 8 ou mais do crítico;
6. `familias:check` verde, com a decisão Agent-First registrada.

## Fatias

1. O desenho: o mesmo sedã no nível de hoje e em dois níveis mais detalhados, lado a lado, com os triângulos de cada um; a pessoa escolhe o nível e o teto.
   - Andamento, 2026-12-27: o sedã está desenhado nos três níveis, com 1.818, 3.922 e 5.360 triângulos, sem peça solta e sem mudança na silhueta acima das rodas além de 1,5 mm no nível 3. As imagens, as medidas e o que cada nível pede do gerador estão em [TENTATIVAS.md](../banco-de-provas/niveis-de-detalhe-do-carro-2026-12-27/TENTATIVAS.md). Feita: a pessoa escolheu o nível 2, com teto de 4.000 triângulos no sedã, "sim, aprovo o nível 2 e pode construir os quatro" (por: brigsd, 2026-12-27); o nível 3 fica para depois.
2. O nível escolhido no gerador, em sedã, picape, van e conversível, com o aceite.
   - Andamento, 2026-12-27: o gerador faz os quatro com `detalhe` em `detalhado`, com 3.670, 3.378, 3.696 e 4.280 triângulos, fechados, sem face fina na lataria e sem peça solta, e os 57 carros de hoje saem com o mesmo hash. As imagens, as medidas e o que falta nos outros 15 perfis estão em [TENTATIVAS.md](../banco-de-provas/niveis-de-detalhe-do-carro-2026-12-27/TENTATIVAS.md). Falta o aceite da pessoa e o teto dos outros três.
   - Feita, 2026-12-27: a pessoa aprovou os quatro carros e os tetos de 4.000 triângulos nos fechados e 4.500 nos conversíveis, "sim, aprovo os quatro e pode levar aos outros 15" (por: brigsd, 2026-12-27).
3. Os 19 perfis no estilo atual, com o aceite e a assinatura.
   - Andamento, 2026-12-27: o gerador faz os 19, de 3.326 a 3.728 triângulos nos fechados e de 4.078 a 4.310 nos conversíveis, sem face fina em peça nenhuma, sem recusa e sem achado; 3 dos 174 vizinhos construídos têm face fina na lataria. Os quatro aprovados têm a mesma superfície, e os 57 carros de antes, o mesmo hash. As folhas, a tabela e o que ainda não está bom estão em [TENTATIVAS.md](../banco-de-provas/niveis-de-detalhe-do-carro-2026-12-27/TENTATIVAS.md). Faltam o aceite e a assinatura da pessoa.
   - Feita, 2026-12-27: a pessoa aceitou os 19 carros detalhados, "sim, aceito os 19 e pode enviar" (por: brigsd, 2026-12-27), e a assinatura está em `aprovacao.json`.
4. O nível nos estilos `brinquedo` e `minimo`, só onde a pessoa quiser.
   - Encerrada sem construção, 2026-12-27: os dois estilos ficam sem o nível detalhado, porque o que os define é ter poucas peças; a recomendação foi levada à pessoa, que respondeu "Sim, pode prosseguir" (por: brigsd, 2026-12-27).
5. A skill, a prova com o agente novo e o fechamento.
   - Andamento, 2026-12-27: a receita do carro de base faz o carro detalhado trocando só `detalhe` na TABELA, e sem a troca sai com a mesma malha e as mesmas cores; a família passou a dar as partes, os contatos, a ilha e as formas que a receita declara (`montagemDoCarro`), conferidos pela malha nos 19 perfis e nos quatro estilos; e a skill diz quando e como pedir o detalhado, os tetos e o que olhar. Um hatch detalhado de 4.050 por 1.720 por 1.480 mm, feito pela skill fora do repositório, passou na medida com 3.648 triângulos. Faltam a prova com o agente novo e o fechamento.
   - Andamento, 2026-12-27: a prova com o agente novo fez um SUV detalhado que passou na medida de primeira e teve nota 7 do crítico, abaixo dos 8 do gate. O escapamento, a entrada de ar de baixo, os limpadores e a linha da tampa no pé do vidro de trás foram corrigidos nos 19 perfis, de 3.396 a 3.798 triângulos nos fechados e de 4.142 a 4.382 nos conversíveis, e a conferência ganhou as medidas que faltavam. A skill e a ficha mudaram nos pontos em que o agente travou. Os defeitos, as folhas e o que ainda não está bom estão em [TENTATIVAS.md](../banco-de-provas/niveis-de-detalhe-do-carro-2026-12-27/TENTATIVAS.md). Como a forma mudou, os 19 pedem de novo o aceite e a assinatura da pessoa. Faltam também uma nota nova do crítico e o fechamento.
   - Feita, 2026-12-27: outro agente novo refez o SUV só com a skill, com a medida aprovada de primeira, 3.692 triângulos e nota 8 do crítico. A pessoa viu o antes e o depois, soube da nota e do que o crítico ainda apontou, e aceitou os 19 corrigidos e o fechamento: "Sim, pode prosseguir" (por: brigsd, 2026-12-27). A assinatura em `aprovacao.json` é a da forma corrigida.

## Riscos e parada

A peça pequena pode deixar o carro poluído e não detalhado; por isso o desenho vem antes da construção. Se a peça nova só couber mudando a forma já aprovada, a fatia para e a pessoa decide. Se o carro escolhido pedir superfície curva contínua, o plano para depois da fatia 1 e outro se propõe.

## Fechamento

Concluído em 2026-12-27. O gerador faz os 19 perfis também no nível detalhado, com `detalhe: 'detalhado'`, em até 3.798 triângulos nos carros fechados e 4.382 nos conversíveis, e os 57 carros simples saíram iguais. O nível 3, com interior nos carros fechados e vidro transparente, fica para outro plano.

Devolução ao Cérebro: a conferência `procedural/familias/carro-lowpoly/conferencia-do-detalhado.js`, que ganhou as medidas da ponta à vista, da moldura que falta e da borda do vidro descoberta, porque a primeira prova mostrou defeitos que ela não acusava; e `procedural/familias/carro-lowpoly/montagem.js`, que dá à receita as partes, os contatos e os critérios do carro.
