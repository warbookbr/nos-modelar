# O gerador de carro low poly faz hatch

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `docs/modelar/banco-de-provas/hatch-lowpoly-2026-12-23/`, `.claude/skills/modelar-carro-low-poly/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, aprovo e pode abrir o plano do hatch" (por: brigsd, 2026-12-23).

**Repositório e base:** este repositório, na main de 2026-12-23, com a família `carro-lowpoly` na versão 0.2.0.

## Problema observado

A família só faz três volumes (`perfilDaTraseira` tem uma opção). Levada ao limite dos parâmetros, o vidro de trás chega à ponta do carro e quase lê como hatch, mas a estufa passa da face de trás e deixa uma aba solta no ar ([esboços](../banco-de-provas/hatch-lowpoly-2026-12-23/TENTATIVAS.md)), sem recusa. A família também aceita sem aviso a linha da porta da frente em cima do arco dianteiro, defeito em que nasceram 2 de 2 carros novos em 2026-12-23.

## Resultado

Chamada com `perfilDaTraseira` de hatch, a família devolve um carro de dois volumes com a forma que a pessoa escolheu, e recusa, com o parâmetro e o valor que serve, a porta sobre o arco e a estufa além da traseira.

## Filtro Agent-First

A escolha `perfilDaTraseira`: **USAR DIRETO**. Uma opção nova na escolha que já existe e um perfil novo, sem operação nova no núcleo.

## Incluído

- a forma escolhida pela pessoa entre três esboços por imagem;
- a opção nova, o perfil `hatch`, os vidros, as portas, as lanternas e o para-choque de trás nela;
- as duas recusas, também no sedã;
- a skill `modelar-carro-low-poly` com o hatch no que o gerador cobre;
- a tabela de tentativas no banco de provas.

## Excluído

- perua, picape, SUV e van;
- a linha da tampa traseira como peça que abre;
- mudança na forma do sedã, no núcleo e nas outras famílias.

## Gate de saída

1. a forma aprovada pela pessoa por imagem, com as palavras dela, na camada da pessoa do `aprovacao.json`;
2. o hatch com malha fechada, até 2.000 triângulos e 0 face da estufa além da face de trás, provado por teste com defeito plantado;
3. os 5 perfis do sedã e o carro de base com 0 mudança de geometria;
4. a porta sobre o arco e a estufa além da traseira recusadas com o parâmetro e o valor que serve, com 0 dos 5 perfis do sedã recusado;
5. `familias:check` verde, com 0 extremo de faixa que nenhum perfil constrói;
6. um hatch de outro tamanho feito por 1 agente novo só com a skill, com as medidas a até 5 mm do pedido.

## Fatias

1. A escolha da forma pela pessoa.
2. A opção no gerador, as recusas e a imagem para a pessoa aprovar.
3. A skill, a prova e o fechamento.

## Riscos e parada

A recusa da porta sobre o arco pode recusar um dos perfis aprovados ou estreitar uma faixa: o plano para e relata. Para também se a forma escolhida pedir operação nova no núcleo.

## Fechamento

Concluído em 2026-12-23, com cinco dos seis itens do gate como escritos. O item 3 mudou no caminho: base, grande e alto saíram com 0 mudança, e compacto e baixo mudaram no canto da ponta, até 21,3 mm, porque a pessoa viu um resto de chanfro no hatch que os dois também tinham, e ela aceitou a forma nova. O hatch tem 1.642 triângulos, malha fechada e o pé do vidro 28,9 mm à frente da face de trás. As recusas da porta sobre o arco e da estufa além da traseira valem nas duas formas, com três mínimos encurtados com o sim da pessoa. A prova da skill saiu com as medidas exatas, num caso perto do perfil.

O que o objeto revelou e virou ferramenta: o teste do canto reto e o gate que reprova forma mudada depois da assinatura da pessoa.

Devolução ao Cérebro: `.claude/skills/modelar-carro-low-poly/SKILL.md`, `docs/modelar/contratos/CONTRATO-DA-FAMILIA.md`, `docs/modelar/banco-de-provas/hatch-lowpoly-2026-12-23/TENTATIVAS.md`.
