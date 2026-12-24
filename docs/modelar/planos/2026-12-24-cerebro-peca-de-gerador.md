# A entrada do Cérebro para peça que sai de gerador

**Estado:** concluído

**Núcleo:** não

**Território:** `tools/cerebro/`, `docs/modelar/cerebro/`, `.claude/skills/modelar-carro-low-poly/`, `docs/modelar/banco-de-provas/cerebro-peca-de-gerador-2026-12-24/`

**Responsável:** a IA da sessão conduz; a pessoa aprovou: "sim, aprovo e pode abrir o plano curto do cérebro." (por: brigsd, 2026-12-24).

**Repositório e base:** este repositório, no commit do fechamento do plano da perua, de 2026-12-24.

## Problema observado

`npm run lugar -- <peça> --nova` entrega a mesma ficha a toda peça nova: 10.540 bytes e 1.720 palavras, medidos em 2026-12-24 com um nome inventado, e onze passos sobre prancha, espessura e partes. A peça que sai de um gerador pronto já tem isso respondido, e cinco agentes que fizeram carros low poly entre 2026-12-23 e 2026-12-24 relataram a sobra ou o segundo atrito: a ficha pede o aceite da pessoa antes de haver imagem, e o que faz o agente sem ela só se acha em `npm run abrir -- sem-a-pessoa`, que a ficha não põe à vista.

## Resultado

A entrada pergunta, ou recebe na linha de comando, se um gerador faz a peça. Quando faz, a ficha é curta, traz o gerador, as formas e as medidas que ele aceita, e põe o aceite da pessoa depois da imagem. Quando não faz, a ficha de hoje continua, e as duas dizem o que faz o agente sem a pessoa.

## Filtro Agent-First

A ficha curta: **CONSTRUIR O MÍNIMO**. Um caminho a mais no `lugar` que já existe, lido do registro das famílias, sem ferramenta nem entrada nova.

## Incluído

- a ficha de alinhar para peça de gerador e a ordem dela: pedido, medidas, geração, imagem, aceite;
- a lista de geradores que podem servir, com o que cada um faz, no `lugar --nova`;
- a frase de quem trabalha sem a pessoa, nas duas fichas;
- o crítico dos nós mudados, como o Cérebro pede, e a skill do carro sem o que a ficha passou a dizer.

## Excluído

- mudança nas famílias, no núcleo e nas etapas de modelar, medir e julgar além da ordem do aceite e da passagem única pelo crítico, que a ficha aprovada traz e as regras 8 a 10 do `lugar` contrariavam: só na peça de gerador, a rodada com a medida aprovada e já julgada vai à pessoa com os defeitos à vista;
- peça que já existe;
- as outras propostas do Cérebro no backlog.

## Gate de saída

1. a ficha de peça de gerador com até 4.000 bytes, contra os 10.540 da ficha geral;
2. a peça sem gerador recebe a ficha de hoje, com no máximo 300 bytes a mais, provado por teste;
3. com peça de gerador, o `lugar` deixa gerar e medir sem aceite, e a etapa final segue recusada até a pessoa aceitar a forma vendo a imagem, com defeito plantado para os dois lados;
4. 2 agentes novos: um faz um carro e para na imagem sem perguntar o que o gerador já responde, e um recebe um objeto sem gerador e segue a ficha geral;
5. a ficha nova aprovada pela pessoa.

## Fatias

1. A ficha nova escrita e levada à pessoa.
2. O caminho no `lugar`, os testes e o crítico dos nós.
3. A prova com os dois agentes e o fechamento.

## Riscos e parada

O aceite depois da imagem só vale para peça de gerador: se a mudança soltar o aceite de uma peça feita do zero, o plano para. Para também se a ficha curta deixar o agente aproximar um objeto com um gerador que não o faz.

## Fechamento

Concluído em 2026-12-24. A ficha de peça de gerador sai com até 3.647 bytes nas 26 famílias, e a geral com 10.783, 243 a mais que antes. A peça de gerador gera, mede e passa uma vez pelo crítico sem aceite, e não fecha sem a pessoa aceitar a forma; a peça feita do zero continua parada em alinhar até o aceite, com teste e defeito plantado para os dois lados. As 82 peças do acervo ficaram no mesmo lugar. A pessoa aprovou a ficha: "sim, aprovo a ficha curta e pode seguir".

A prova levou três agentes, e não dois: o da picape parou certo, porque o gerador não a faz, mas não percorreu a ficha geral, e a prova se repetiu com um regador. A última rodada de texto, feita sobre o que eles acharam confuso, não foi relida por agente novo.

Devolução ao Cérebro: `docs/modelar/cerebro/README.md`, `docs/modelar/cerebro/etapas/alinhar-gerador.md`, `docs/modelar/cerebro/etapas/criticar-gerador.md`, `docs/modelar/cerebro/etapas/decidir-gerador.md`, `.claude/skills/modelar-carro-low-poly/SKILL.md`.
