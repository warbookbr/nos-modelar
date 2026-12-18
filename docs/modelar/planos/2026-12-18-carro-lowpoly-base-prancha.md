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

Cada rodada grava uma linha em `registro.jsonl` no banco de provas, no formato que a bateria de tarefas e o Roteador vão aproveitar: a etapa, o modelo, os arquivos servidos e lidos, as buscas, o resultado, cada intervenção da pessoa com a causa (descrição, imagem, ferramenta ou skill), cada defeito com o tipo e a atribuição (a informação não existia, existia e não foi servida, ou foi servida e não foi usada), o tempo e os tokens.

O carro é a base dos outros carros low poly, então a descrição já prevê o que o motor do plano 2 vai variar: entre-eixos, balanços, altura, inclinação do para-brisa e da traseira e, como primeira variação, o ombro do arco da roda.

## Ajustes da revisão de 2026-12-18

A [revisão do motor](../banco-de-provas/carro-lowpoly-base-2026-12-18/REVISAO-DO-MOTOR.md) pediu quatro coisas a este plano, aplicadas aqui. A prancha usa desde já os nomes do esqueleto do motor (comprimento, entreEixos, balancoDianteiro, diametroPneu, alturaDaCintura e os outros da tabela), com 10 a 20 pontos nomeados, para o plano 2 tirar os parâmetros dela por conta direta. Além das quatro vistas, a prancha traz a seção frontal pelo eixo da roda dianteira e a vista de cima com o ombro do arco, que é onde o ombro aparece, e marca como camadas nomeadas os trechos que serão escolha no motor (frente, traseira, ombro). A procedência das medidas é a pessoa: a imagem gerada dá o caráter, a lateral manda em comprimento e altura, a frontal em largura, e a incoerência entre as imagens se mede à parte, sem contar como defeito da ferramenta de prancha.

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
2. A prancha com 10 a 20 pontos nomeados pelo vocabulário do motor, a seção frontal pelo eixo da roda e a vista de cima com o ombro.
3. O banco de provas com a tabela de tentativas e os números de cada rodada: rodadas até a aprovação, intervenções da pessoa por vista, defeitos por tipo, tempo e tokens.
4. `registro.jsonl` com uma linha por rodada, no formato descrito em Hipóteses e medidas.
5. Cada atrito da prancha com o comando que o reproduz, e a correção levada à ferramenta, à skill ou ao backlog.
6. `territorio:check`, `planos:check` e `cerebro:check` verdes.

## Fatias

1. Descrição do carro de base, combinada com a pessoa, e o texto para a IA de imagem.
2. Leitura conjunta das imagens, escolha e alinhamento (`PLANO` com objeto, referências, escala, partes e critérios de reprovação).
3. Medidas da prancha, fixadas pela pessoa.
4. Prancha das quatro vistas, rodada a rodada, com as medidas do estudo, e fechamento.

## Riscos e parada

Parar e levar à pessoa se a prancha não for aprovada em 5 rodadas: o estudo então registra o porquê e a correção vai para a ferramenta antes de seguir.

## Andamento

Ativado em 2026-12-18.

Fatia 1, 2026-12-18: a proposta da descrição e dos dois textos para a IA de imagem está em [DESCRICAO.md](../banco-de-provas/carro-lowpoly-base-2026-12-18/DESCRICAO.md). A pessoa aprovou sem correção: "Aprovo o sedã de três volumes, vou gerar as imagens" (por: brigsd, 2026-12-18). A fatia 2 começa quando as duas imagens chegarem.

Fatia 2, 2026-12-18: a pessoa gerou as duas imagens (lateral e três quartos), sem marca, e aprovou a leitura conjunta, o arco redondo sem lábio, o teto com pico de 30 mm e o escapamento de fora. A pasta da peça tem as imagens, os papéis e o [alinhamento](../../../procedural/pecas/carro-lowpoly-base/ALINHAMENTO.md); o `PLANO` vai para a receita quando ela nascer, no plano 2, porque este plano não tem geometria. A lateral medida bate com a descrição a menos de 0,02 em cada razão. Uma rodada, uma pergunta da pessoa (o pico do teto, causa: imagem), nenhuma correção da leitura.

Fatia 3, 2026-12-18: a IA mediu a lateral e propôs as medidas arredondadas, e a pessoa as fixou sem mudança: "Vamos com suas medidas" (por: brigsd, 2026-12-18). A tabela está no alinhamento. Uma rodada, nenhuma intervenção além da aprovação.

Fatia 4, rodada 1, 2026-12-18: um agente desenhou pela skill as quatro vistas e a seção pelo eixo dianteiro em `procedural/pecas/carro-lowpoly-base/referencias/`, com o esqueleto comum em `esqueleto.mjs` e 15 pontos nomeados; `prancha:coerencia` deu 43 verificações e 0 divergências, e `prancha:sobrepor` na lateral, razão 2,817 contra 2,817. Os atritos e os números estão em [ATRITOS.md](../banco-de-provas/carro-lowpoly-base-2026-12-18/ATRITOS.md). Fica para o plano 2: com a extensão padrão do ombro, a ponta do ombro dianteiro (z 730) passa da borda da porta dianteira (z 745) e o raio do ombro traseiro (480) invade a borda da porta traseira (raio 400), e o motor precisa aparar o ombro ou mover a linha de porta.

## Fechamento

A preencher.
