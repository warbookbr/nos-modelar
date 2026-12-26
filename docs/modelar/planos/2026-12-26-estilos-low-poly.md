# O motor muda o estilo do low poly sem mudar o modelo

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `src/autoria/familia.js`, `src/autoria/chamar-familia.js`, `src/autoria/familia.test.js`, `src/autoria/chamar-familia.test.js`, `docs/modelar/contratos/CONTRATO-DA-FAMILIA.md`, `docs/modelar/banco-de-provas/estilos-low-poly-2026-12-26/`

**Responsável:** a IA da sessão conduz; a pessoa pediu "eu gostaria de testar variações de estilo de lowpoly, ensinar o motor a mudar o estilo também" e aprovou: "sim, pode abrir o plano com Brinquedo e Mínimo" (por: brigsd, 2026-12-26).

**Repositório e base:** este repositório, no commit ae0fed94d, de 2026-12-26.

## Problema observado

O gerador do carro low poly faz 19 modelos, todos no mesmo estilo. Outro estilo pede trocar à mão de 6 a 11 parâmetros e as cores, carro por carro, e quem troca só descobre na recusa que a combinação não cabe: em 2026-12-26, no commit ae0fed94d, o rascunho do sedã de brinquedo foi recusado duas vezes antes de sair, e com menos exagero do que se queria.

## Resultado

A família declara estilos, e quem pede o carro escolhe o modelo e o estilo em separado; a proporção, o nível de detalhe e as cores mudam juntos.

## Filtro Agent-First

O estilo como campo do contrato da família: **REFATORAR** a chamada, no mesmo lugar em que o perfil já preenche parâmetros, para que outra família possa declarar os dela. Uma cópia de cada perfil por estilo daria 38 perfis a mais e fica **recusada**.

## Incluído

- os desenhos do sedã, do SUV e da van em `brinquedo` e `minimo`, para a pessoa aprovar antes da construção;
- o campo de estilos no contrato, aplicado sobre o perfil, com a recusa que nomeia o estilo e o que não coube;
- os dois estilos no `carro-lowpoly`, com as cores de cada um, que são paleta nova autorizada por este plano;
- a skill do carro dizendo como pedir o estilo.

## Excluído

- cantos arredondados, que pedem operação nova no núcleo e vão a outro plano;
- mudança nos 19 perfis no estilo atual;
- estilos em outras famílias.

## Gate de saída

1. a pessoa aprova os 6 desenhos e, depois, os 6 carros construídos;
2. os 19 perfis sem estilo, ou no estilo `atual`, saem com o mesmo hash: 0 mudança;
3. os 19 perfis nos 2 estilos, 38 carros, saem fechados, com 0 face fina, 0 recusa e as rodas dentro da lataria; o que a forma não permitir se leva à pessoa com o motivo;
4. o `minimo` sai com no máximo 900 triângulos no sedã, contra 1.818 hoje, e o `brinquedo` com no máximo 2.000, ou 2.700 no conversível;
5. defeito plantado para cada conferência nova, e `familias:check` verde;
6. um agente novo, só com a ficha e a skill, faz um carro de cada estilo com as medidas pedidas e nota 8 ou mais.

## Fatias

1. Os desenhos e a escolha da pessoa. Feita em 2026-12-26: "sim, aprovo os desenhos dos dois estilos e pode construir" (por: brigsd, 2026-12-26).
2. O estilo no contrato e na chamada, com o `minimo`. Feita em 2026-12-26: o contrato tem o campo `estilos`, com fatores, valores, ajustes por escolha ou perfil, faixas, restrições e cores, e a chamada aceita `estilo` ao lado do `perfil`. Os 19 perfis sem estilo e com `atual` saem com o hash aprovado antes, e as 19 assinaturas da pessoa valem. O `minimo` faz os 19 perfis com 672 a 800 triângulos, 768 no sedã, e 1.524 a 1.752 nos conversíveis.
3. O `brinquedo`, com as faixas que ele pede, e os 38 carros medidos. Feita em 2026-12-26: os 38 carros saem fechados, com 0 face fina, 0 recusa e as rodas 20 mm dentro da lataria; o `brinquedo` tem de 1.328 a 1.456 triângulos, e de 2.204 a 2.420 nos conversíveis. Ele pediu um parâmetro novo na família, `escalaDaCabine`, que encolhe os bancos do conversível e em 1 não muda nada, e nenhuma mudança no núcleo. Em 190 pedidos sorteados a até 7% das medidas, o `brinquedo` teve 0 recusa e 8 com face fina, e o `minimo`, 16 recusas e 0 com face fina. O `familias:check` confere os 38 pelo hash, em 9 s a mais, e a assinatura da pessoa para eles entra em `pessoa.estilos`, vazia até o aceite. As imagens estão no [banco de provas](../banco-de-provas/estilos-low-poly-2026-12-26/TENTATIVAS.md).
4. O aceite, a skill, a prova com um agente novo e o fechamento. Aceite em 2026-12-26: "sim, aceito os dois estilos e pode fechar e enviar" (por: brigsd, 2026-12-26).

## Riscos e parada

O exagero do brinquedo pode pedir faixas que abrem formas ruins no estilo atual: a faixa nova vale só com o estilo, ou o plano para. Se o estilo exigir mudança no núcleo, o plano para e leva o caso à pessoa.

## Fechamento

Concluído em 2026-12-26, nos commits 25db4d043 e 2a4b877e4. Os seis itens do gate:

1. a pessoa aprovou os desenhos e aceitou os carros: "sim, aceito os dois estilos e pode fechar e enviar" (por: brigsd, 2026-12-26);
2. os 19 perfis, sem estilo e com `atual`, saem com o hash de antes, e as 19 assinaturas valem;
3. os 38 carros saem fechados, com 0 face fina, 0 recusa e as rodas 20 mm dentro da lataria; as três picapes do `brinquedo` foram mostradas à parte, com o que a forma não permitiu;
4. o sedã `minimo` tem 768 triângulos, e o `brinquedo`, no máximo 1.456, e 2.420 nos conversíveis;
5. cada conferência nova tem defeito plantado, e o `familias:check` passa com os 38 assinados;
6. um agente novo fez um SUV `brinquedo` e um hatch `minimo` nas medidas exatas, na primeira chamada, com notas 9 e 8.

A família ganhou o parâmetro `escalaDaCabine`, e o núcleo não mudou.

Devolução ao Cérebro: a skill `.claude/skills/modelar-carro-low-poly/SKILL.md` ensina a pedir o estilo; o contrato, `docs/modelar/contratos/CONTRATO-DA-FAMILIA.md`, diz como uma família o declara; a ficha do gerador, `tools/cerebro/gerador.mjs`, lista os estilos com as faixas; e `tools/modelar/familia.mjs` mostra os valores de cada um. O que sobrou está em `docs/modelar/planos/BACKLOG.md`.
