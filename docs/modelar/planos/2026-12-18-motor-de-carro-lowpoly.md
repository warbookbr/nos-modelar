# Carro low poly de base, plano 2: o motor de carro low poly

**Estado:** concluído

**Núcleo:** sim

**Território:** `procedural/nucleo/lacos-pelas-vistas.js`, `procedural/nucleo/lacos-pelas-vistas.test.mjs`, `src/autoria/familia.js`, `src/autoria/familia.test.js`, `src/autoria/chamar-familia.js`, `src/autoria/chamar-familia.test.js`, `src/autoria/familia-esboco.js`, `src/autoria/executar-receita.js`, `src/autoria/executar-receita.test.mjs`, `tools/modelar/aprovacao-da-familia.mjs`, `tools/modelar/aprovacao-da-familia.test.mjs`, `src/autoria/familia-esboco.test.js`, `docs/modelar/contratos/CONTRATO-DA-FAMILIA.md`, `procedural/familias/carro-lowpoly/`, `procedural/familias/index.js`, `procedural/pecas/carro-lowpoly-base/`, `tools/modelar/prancha/`, `tools/modelar/variantes.mjs`, `tools/modelar/importar-receita.mjs`, `tools/modelar/importar-receita-passos-em-disco.test.mjs`, `docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/`

**Responsável:** a IA da sessão conduz, mede e decide o técnico de forma reversível, e a pessoa aprova a ficha, cada opção do armário e o carro de base. Ativado pela pessoa em 2026-12-19: "sim, pode ativar o plano 2" e, sobre a ficha, "sim, aprovo a ficha com o ombro e a traseira" (por: brigsd, 2026-12-19).

**Repositório e base:** este repositório, depois do plano 1 ([descrição, imagens e prancha](../decisoes/PLANOS-ENCERRADOS.md)), cuja prancha aprovada é a entrada deste.

## Problema observado

O carro low poly é objeto de estudo (skill `objeto-de-estudo`). A pessoa quer um carro de base que sirva às outras modelagens de carro low poly, e um motor que gere carros por parâmetros com nome, de modo que a IA varie números em vez de escrever geometria. Carros feitos por lataria suavizada erram porque a subdivisão arrasta a malha para longe das linhas do desenho. A técnica que evita isso faz cada volume como a interseção do perfil lateral, da seção frontal e da planta, e as faces de encontro coincidem com o desenho por construção. Este plano refaz o [rascunho cancelado do carro low poly pela interseção](../decisoes/PLANOS-ENCERRADOS.md). Um gerador antigo com essa técnica existe fora do acervo homologado; ele serve de ponto de partida e se mede de novo, sem herdar resultado antigo.

## Resultado

A interseção de três vistas fica no núcleo como ajudante sem domínio, e a família `carro-lowpoly` gera o carro de base pela prancha aprovada, com um armário de variações por parâmetro. A primeira variação é o ombro do arco da roda, escolhida pela pessoa por ser a que menos mexe na lataria; formato da porta e da traseira vêm depois, cada uma decidida antes de entrar.

## Planejamento antes de ativar

A pessoa pediu que o motor seja bem pensado antes. Antes de ativar, o plano fecha com ela: a lista de parâmetros e as faixas de cada um, quais variações entram no armário e em que ordem, o que é parâmetro numérico e o que é escolha entre formas prontas, e como cada variação se mostra lado a lado para a pessoa escolher. A proposta está na [ficha do motor](../banco-de-provas/carro-lowpoly-motor-2026-12-18/FICHA-DO-MOTOR.md), de 2026-12-19, com os parâmetros, as escolhas, a ordem do armário, a folha lado a lado e o gate.

## Revisão de 2026-12-18

A [revisão do motor](../banco-de-provas/carro-lowpoly-base-2026-12-18/REVISAO-DO-MOTOR.md) propõe o mecanismo que este plano adota como ponto de partida do planejamento com a pessoa: o carro em camadas com dono (esqueleto, corpo, estufa, ombro do arco, vidros, detalhes, rodas), cada variação escrevendo só na sua camada e provada por um teste de invariância por hash; um vocabulário só entre prancha, família e sólido; a prova 2D dos contornos da família contra a prancha antes da malha; e o armário que cresce colhendo formas de carros aprovados. Antes de ativar, resolvem-se três pendências que a revisão confirmou: o tipo `escolha` no contrato de família, a roda low poly (a `roda-pneu` tem no mínimo 96 lados) e o conferidor contra a prancha, que este plano citava e não existe no repositório.

## Filtro Agent-First

- Interseção de três vistas: REFATORAR para o núcleo como ajudante sem domínio, porque serve a carroceria, gabinete, móvel ou casco.
- Gerador de carro: ENVOLVER como família sobre o ajudante, com validação que diz o parâmetro e o valor que servem.
- Conferidor da lateral contra a prancha: USAR DIRETO como ferramenta registrada para qualquer peça com prancha.

## Incluído

- O ajudante de interseção no núcleo, com teste numa fixture geral que não seja carro.
- A família `carro-lowpoly`, com o carro de base como predefinição e o armário de variações começando pelo ombro do arco.
- A conferência do carro contra a prancha aprovada, antes do crítico.
- A folga e a largura declaradas entre camadas, conferidas na família e na prancha, pedidas pela pessoa ao ver o fechamento do plano 1: "sim, inclui e traz a proposta" (por: brigsd, 2026-12-19).
- Um agente novo por rodada, com pedido curto, e o custo por rodada medido contra o plano 1.
- As medidas do estudo em cada rodada, como no plano 1, com cada intervenção da pessoa marcada como correção (o desenho errou contra a referência ou contra o objeto real) ou escolha (a pessoa mudou a forma por gosto), porque só a correção mede o processo; no plano 1 as duas vieram somadas.

## Excluído

- Lataria suavizada.
- Material além da escolha por parte.

## Gate de saída

Proposto na ficha do motor, a fechar com a pessoa: contornos e pontos até 5 mm da prancha, silhueta de pelo menos 0,98 com pior desvio até 15 mm, nenhuma folga ou largura declarada furada, a matriz inteira construída ou recusada com mensagem, a invariância por camada, até 1.500 triângulos no carro de base e 2.000 no pior canto, o determinismo, o custo da rodada pequena abaixo de 100 mil tokens e cada opção dos dois eixos aprovada pela pessoa.

## Fatias

1. Planejamento do motor com a pessoa: parâmetros, faixas e armário.
2. O ajudante de interseção no núcleo, com a fixture geral.
3. A família e o carro de base pela prancha, com a conferência contra a prancha.
4. O armário de variações, começando pelo ombro do arco, e fechamento.

## Riscos e parada

Parar e redesenhar se o ajudante precisar saber de roda, vidro ou qualquer conceito de veículo para funcionar.

## Andamento

Fatia 1, 2026-12-19: a [ficha do motor](../banco-de-provas/carro-lowpoly-motor-2026-12-18/FICHA-DO-MOTOR.md) foi aprovada pela pessoa com os dois eixos deste plano, o ombro do arco e a traseira. A fatia 2 começa pela prova 2D dos contornos da família contra a prancha, antes do ajudante no núcleo, como pede a revisão.

Fatia 2, 2026-12-19: o contrato de família ganhou o tipo `escolha` e a restrição condicionada por `quando`, e o território passou a incluir a chamada da família, o contrato de uso e a aprovação da família, que a escolha alcança. A aprovação e a varredura passaram a gerar uma sonda por opção da escolha. A prancha ganhou a folga entre camadas e a largura de faixa declaradas, que recusam os três defeitos que só a pessoa tinha visto no plano 1. Atrito sem gate: rodar as folhas de outras peças regrava `relatorio.json` desatualizados do fastback e do furgão realista, e `npx vitest run tools/modelar/prancha` também pega o teste lento `prancha-de-revisao.test.mjs` pelo prefixo. Os ensaios estão em [TENTATIVAS.md](../banco-de-provas/carro-lowpoly-motor-2026-12-18/TENTATIVAS.md).

Fatia 2, prova 2D, 2026-12-19: os contornos da família, tirados dos parâmetros e das formas colhidas da prancha, passam contra as folhas lateral, frontal e superior pelo conferidor geral `tools/modelar/prancha/prancha-contra-contornos.mjs`, com pior trecho de 4,71 mm e silhueta de pelo menos 0,9974; as mutações reprovam o trecho certo pelo nome. A rodada, de ferramenta nova, custou 225 mil tokens num agente novo. Oito parâmetros não aparecem em nenhum contorno, e a folha passa a declarar os cantos da face central do teto como pontos. O ajudante `solidoPelasVistas` entrou no núcleo, ao lado de `lacosPelasVistas`, com a fixture de um gabinete de máquina: sólido fechado, faces com o nome do trecho, relato de fidelidade a 0 mm e determinismo; no carro de base o corpo sai com 256 triângulos, mas a estufa afunilada e o ombro não saem da interseção pura, e a fatia 3 faz o carro em camadas, cada uma com a sua interseção. A rodada custou 211 mil tokens. Atrito sem gate: os agentes abriram a cópia 14 e 18 commits atrás do master, e a ferramenta `comecar` disse que não havia plano ativo sem acusar a defasagem.

Fatia 3, 2026-12-19: a família faz o carro de base em duas camadas, corpo de baixo e estufa, cada uma uma interseção própria, unidas, com a roda de `ladosDoPneu` lados, e as folhas lateral e superior ganharam os cantos da face central como pontos e a ponta dianteira na linha de centro. A sombra passa nas três folhas (pior trecho 4,71 mm, silhueta de pelo menos 0,9974), com 460 triângulos no carro de base com rodas e 684 no pior canto. A rodada custou 348 mil tokens. Ficam duas decisões de quem conduz: a estufa se parte num miolo com para-brisa, teto e vidro traseiro, de seção própria, e numa placa com o vidro lateral e o chanfro, porque a coluna e o canto do teto de quatro águas não são perpendiculares a nenhuma vista e ficam a 75 mm na estufa inteira; e a aprovação da família lista só as opções já construídas e aprova por perfis declarados no contrato, como opção da ferramenta geral, porque o canto com todos os parâmetros no mínimo e o com todos no máximo não são carros que se constroem.

Fatia 3, continuação, 2026-12-19: a estufa saiu em miolo e placa, e o núcleo ganhou o corte por plano de três pontos nomeados, que leva o canto do teto de quatro águas de 25 mm a 0,92 mm; todas as linhas de dentro ficam até 3,05 mm, com 512 triângulos no carro de base com rodas. A família entrou no registro como a 26ª, com uma operação própria trazida pela família ao executor e aprovada por cinco perfis declarados (base, compacto, grande, baixo, alto) levados aos extremos de cada faixa: 326 sondas, 56 recusas com mensagem que diz o valor que serve, pior sonda com 670 triângulos. Quatro restrições não são alcançadas dentro das faixas e ficam como guarda para quando as faixas mudarem, decisão de quem conduz. As três rodadas custaram 198, 191 e 359 mil tokens.

Fatia 4, 2026-12-20 e 2026-12-21: o armário cresceu pelas escolhas que a pessoa fez vendo as opções lado a lado: o ombro da cintura (`simples`), o teto (`plano-sem-chanfro`), o porta-malas (`tampa-no-pe`), os altos do para-brisa e do vidro traseiro no corte das portas, a fresta por vinco, o para-choque como peça, os faróis, a grade, as lanternas, a calota, os cantos (`reto`) e o chanfro do ombro no capô (`afinando`), cada uma no contrato com as outras opções construídas. As rodadas 4 a 8 do carro de base tiveram as notas 6, 8, 8, 9 e 9, e a 8 fechou sem defeito. A pessoa subiu o alvo do carro de base para 1.700 triângulos com as calotas e o limite de rodadas para 10 (ALINHAMENTO.md, 2026-12-21). As folhas ganharam duas recusas gerais: o texto fora da tela e a coerência das folhas com a TABELA da receita.

## Fechamento

**Concluído em 21 de dezembro de 2026.**

A interseção das vistas está no núcleo sem domínio (`solidoPelasVistas` e o corte por plano de três pontos), e a família `carro-lowpoly` gera o carro de base pela prancha aprovada, com o armário de escolhas da fatia 4. O gate de saída, medido em 2026-12-21: os contornos e pontos ficam até 5 mm da prancha e a silhueta em pelo menos 0,98, nos testes da família (15 arquivos, 138 testes, todos verdes); nenhuma folga ou largura declarada furada (`prancha:coerencia`); a matriz inteira construída ou recusada com mensagem, pela aprovação por perfis (`familias:check`); o carro de base com 1.666 triângulos, dentro do alvo de 1.700 que a pessoa fixou no lugar do de 1.500, e o pior canto abaixo de 2.000 no teste da receita; o determinismo pelo hash da aprovação; cada opção dos dois eixos e das escolhas seguintes aprovada pela pessoa por imagem. O custo da rodada pequena ficou perto do teto de 100 mil tokens e não sempre abaixo: os agentes das rodadas 6 a 8 gastaram de 64 mil a 112 mil tokens cada, contra 191 mil a 359 mil das rodadas da fatia 3.

Commit do fechamento: o deste arquivo, na main depois de `29345b832`. Gates: a bateria inteira verde antes do envio.

Devolvido ao backlog: a camada da pessoa no `aprovacao.json` da família, que segue vazia porque a pessoa aprovou o carro de base e as opções, e não os cinco perfis; a lista de pendências do exportador de receita (plano `2026-12-21-exportar-receita-para-o-nos.md`), que mostra que a família inteira devolve malha pronta e terá de ser escrita com as operações do contrato do `nos`; e os dois atritos sem gate da fatia 2.

Devolução ao Cérebro: a lição da técnica em `docs/modelar/guias/modelar-pecas-low-poly.md`, a aprovação por perfis em `docs/modelar/contratos/CONTRATO-DA-FAMILIA.md`, e as recusas do texto fora da tela e da coerência com a TABELA em `tools/modelar/prancha/prancha.mjs`.
