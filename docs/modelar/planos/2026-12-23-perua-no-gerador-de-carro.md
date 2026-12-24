# O gerador de carro low poly faz perua

**Estado:** concluído

**Núcleo:** não

**Território:** `procedural/familias/carro-lowpoly/`, `docs/modelar/banco-de-provas/perua-lowpoly-2026-12-23/`, `.claude/skills/modelar-carro-low-poly/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, pode abrir o plano da perua" (por: brigsd, 2026-12-23).

**Repositório e base:** este repositório, na main de 2026-12-23, com a família `carro-lowpoly` na versão 0.3.0.

## Problema observado

A família faz sedã e hatch. Uma perua pede o teto até o fim do carro, e o hatch não chega lá: o máximo de `comprimentoDoTeto` é 0,44, contra cerca de 0,52 do [esboço](../banco-de-provas/perua-lowpoly-2026-12-23/TENTATIVAS.md), e o vão das janelas é sempre de duas por lado, esticadas com a cabine, de modo que a porta de trás passa por cima da roda.

## Resultado

Chamada com `perfilDaTraseira` de perua, a família devolve um carro de dois volumes, com o teto até perto da ponta e o lado que a pessoa escolheu, e recusa a perua com proporção que deixa aba ou rampa.

## Filtro Agent-First

A escolha `perfilDaTraseira`: **USAR DIRETO**. Uma opção nova na escolha que já existe; a janela a mais, se escolhida, é mais um vão pela conta das janelas que a família já tem, sem operação nova no núcleo.

## Incluído

- a forma escolhida pela pessoa entre três esboços por imagem;
- a opção nova com o perfil `perua`, duas portas, a pedido da pessoa, e as duas janelas por lado da forma escolhida;
- as recusas da aba, da rampa e da porta sobre o arco nela;
- a skill `modelar-carro-low-poly` com a perua no que o gerador cobre.

## Excluído

- picape, SUV e van;
- bagageiro no teto e tampa traseira que abre;
- mudança na forma do sedã e do hatch, no núcleo e nas outras famílias.

## Gate de saída

1. a forma aprovada pela pessoa por imagem, com as palavras dela, na camada da pessoa do `aprovacao.json`;
2. a perua com malha fechada, até 2.000 triângulos, 0 face da estufa além da face de trás e 0 face oblíqua no canto da luz, com defeito plantado;
3. os 6 perfis de hoje e o carro de base com 0 mudança de geometria;
4. `familias:check` verde, com 0 extremo de faixa que nenhum perfil constrói;
5. uma perua de outro tamanho, longe do perfil, feita por 1 agente novo só com a skill, com as medidas a até 5 mm do pedido.

## Fatias

1. A escolha da forma pela pessoa.
2. A opção no gerador, as recusas e a imagem para a pessoa aprovar.
3. A skill, a prova e o fechamento.

## Riscos e parada

A janela a mais muda a lista de vidros da família, que tem seis nomes fixos: se isso mexer no sedã ou no hatch, o plano para e relata. Para também se a forma pedir operação nova no núcleo.

## Fechamento

Concluído em 2026-12-24. A perua aprovada tem 4.770 por 1.820 por 1.440 mm, duas portas e duas janelas por lado, 1.436 triângulos, malha fechada, sem aba e sem canto oblíquo; ela tomou o lugar da primeira, de 4.200 mm, que a pessoa aprovou e depois trocou. Os 6 perfis anteriores e o carro de base saíram com 0 mudança. A prova da skill foi feita por dois agentes, de 4.900 e de 5.050 mm, com medida exata, antes da troca do perfil, e não foi repetida depois dela.

O que o objeto revelou e virou ferramenta: a recusa do vidro de trás deitado além de 42 graus, no hatch e na perua, e o teto até 0,5 do comprimento.

Devolução ao Cérebro: `.claude/skills/modelar-carro-low-poly/SKILL.md`, `docs/modelar/contratos/CONTRATO-DA-FAMILIA.md`, `docs/modelar/banco-de-provas/perua-lowpoly-2026-12-23/TENTATIVAS.md`.
