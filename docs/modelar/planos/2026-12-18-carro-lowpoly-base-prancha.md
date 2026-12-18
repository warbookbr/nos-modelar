# Carro low poly de base, plano 1: descrição, imagens e prancha

**Estado:** ativo

**Núcleo:** não

**Território:** `procedural/pecas/carro-lowpoly-base/`, `docs/modelar/banco-de-provas/carro-lowpoly-base-2026-12-18/`, `.claude/skills/objeto-de-estudo/`, `README.md`

**Responsável:** a IA da sessão conduz e mede, e a pessoa decide a descrição, escolhe a imagem, fixa as medidas e aprova a prancha. Ativado pela pessoa em 2026-12-18: "Podemos dividir em planos e ativar eles porque vai ser um fluxo, um atras do outro, por exemplo o estudo pra ver se a prancha esta boa, começando pela fase de planejamento do carro para a IA gerar as imagens" (por: brigsd, 2026-12-18).

**Repositório e base:** este repositório, main de 2026-12-18.

## Problema observado

O carro low poly é objeto de estudo (skill `objeto-de-estudo`): o carro serve para o projeto aprender a modelar carro low poly de forma prática, e a entrega são as ferramentas, skills e instruções que saem dele. Este é o primeiro de três planos em sequência. O segundo faz o motor de carro low poly, uma família paramétrica com um armário de variações, e o terceiro modela o carro por ele, compara caminhos e fecha a skill. Tudo começa pela prancha, e hoje não se sabe se desenhar a prancha de um carro é prático para a IA: quantas rodadas leva, onde ela erra e quanto a pessoa precisa corrigir.

## Resultado

O carro de base tem descrição combinada com a pessoa, imagens geradas por IA a partir dela (caráter da forma, nunca medida), medidas fixadas pela pessoa e a prancha das quatro vistas aprovada por ela. O banco de provas diz, com números, o quanto a prancha foi prática de desenhar e o que precisa mudar na ferramenta ou na skill de prancha.

## Hipóteses e medidas

A hipótese é que uma descrição combinada antes e medidas fixadas pela pessoa tornam a prancha prática: aprovada em até 3 rodadas, com até 2 intervenções da pessoa por vista. Mede-se, por rodada: o tempo de relógio, os tokens, as intervenções da pessoa e o motivo de cada uma, e os defeitos por tipo (proporção, silhueta, cota, coerência entre vistas).

O carro é a base dos outros carros low poly, então a descrição já prevê o que o motor do plano 2 vai variar: entre-eixos, balanços, altura, inclinação do para-brisa e da traseira e, como primeira variação, o ombro do arco da roda.

## Filtro Agent-First

- Prancha: USAR DIRETO a skill `desenhar-prancha` e `npm run prancha:coerencia`, e medir o atrito delas.
- Imagens: a pessoa as gera numa IA de imagem fora do projeto, pela descrição combinada; sem marca, logotipo ou nome de fabricante.

## Incluído

- A descrição do carro de base, combinada com a pessoa, e o texto para a IA de imagem.
- A leitura conjunta das imagens e a escolha, com a pasta `procedural/pecas/carro-lowpoly-base/` e o `PLANO` do alinhamento.
- As medidas da prancha, fixadas pela pessoa.
- A prancha das quatro vistas, desenhada pela IA e aprovada pela pessoa, com as medidas do estudo.
- A skill `objeto-de-estudo` e o parágrafo do contrato de modelagem no README raiz.

## Excluído

- A geometria 3D do carro e o motor paramétrico, que são do plano 2.
- Material além da escolha por parte.

## Gate de saída

1. A prancha das quatro vistas aprovada pela pessoa, com `npm run prancha:coerencia` limpo (0 incoerências entre vistas).
2. O banco de provas com a tabela de tentativas e os números de cada rodada: rodadas até a aprovação, intervenções da pessoa por vista, defeitos por tipo, tempo e tokens.
3. Cada atrito da prancha com o comando que o reproduz, e a correção levada à ferramenta, à skill ou ao backlog.
4. `territorio:check`, `planos:check` e `cerebro:check` verdes.

## Fatias

1. Descrição do carro de base, combinada com a pessoa, e o texto para a IA de imagem.
2. Leitura conjunta das imagens, escolha e alinhamento (`PLANO` com objeto, referências, escala, partes e critérios de reprovação).
3. Medidas da prancha, fixadas pela pessoa.
4. Prancha das quatro vistas, rodada a rodada, com as medidas do estudo, e fechamento.

## Riscos e parada

Parar e levar à pessoa se a prancha não for aprovada em 5 rodadas: o estudo então registra o porquê e a correção vai para a ferramenta antes de seguir.

## Andamento

Ativado em 2026-12-18.

## Fechamento

A preencher.
