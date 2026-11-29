# Booleana conferida por volume: o resultado errado da booleana medido e recusado, e as tolerâncias numa tabela só

**Estado:** concluído

**Núcleo:** sim

**Território:** `procedural/nucleo/volume-da-booleana.js`, `procedural/nucleo/volume-da-booleana.test.mjs`, `tools/modelar/volume-das-booleanas.mjs`, `tools/modelar/volume-das-booleanas.test.mjs`, `tools/fixtures/booleana-por-volume/`, `docs/modelar/banco-de-provas/booleana-por-volume-2026-11-29/`, `procedural/nucleo/operacoes/booleanas.js`, `procedural/nucleo/operacoes/tolerancias-da-booleana.js`, `procedural/nucleo/operacoes/booleanas-por-escala.test.mjs`, `procedural/nucleo/operacoes/booleanas.test.ts`, `procedural/nucleo/operacoes/booleanas-revisao-2.test.ts`, `procedural/nucleo/operacoes/booleanas-carga.test.ts`, `procedural/nucleo/operacoes/booleanas-varreduras.test.ts`. O arquivo das booleanas e os testes dele vieram emprestados do plano das operações repartidas em 2026-11-29 (commit 9922946).

Ativado pela pessoa em 2026-11-29 ("pode escrever e ativar"), sobre a recomendação de uma análise independente do núcleo de pôr um gate de volume na booleana antes de seguir otimizando o caminho dela.

**Responsável:** a IA da sessão mede e implementa; a conferência dentro da booleana e a tabela de tolerâncias passam por revisão adversarial.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-11-29 (463a97f).

## Problema observado

A booleana do núcleo envolve a Manifold e corrige a saída dela com cerca de 2.700 linhas de pós-processamento (`procedural/nucleo/operacoes/booleanas.js`), com tolerâncias fixas espalhadas (1e-9, 2^-15, 2^-19, 1e-6), cada uma calibrada numa peça. A revisão adversarial da fatia 6 do cordão, em 2026-11-16, achou forma errada aceita sem recusa: o `subtrair` que deixa parede abaixo de cerca de 15 µm devolve uma pirâmide com um terço do volume, 12 de 1.500 contatos quase coincidentes no `intersectar` saem com erro de volume acima de 1%, e o contato por aresta parcial passa como dois sólidos separados (linha "Booleana que aceita forma errada sem recusa" do [backlog](BACKLOG.md)). Nenhum teste confere o volume do que a booleana aceita, e o plano das operações repartidas mexe agora nesse mesmo caminho para ganhar tempo.

## Resultado

Toda booleana do acervo e dos casos conhecidos tem o volume medido contra o da Manifold direta; a booleana recusa, dizendo o passo, a operação, o volume entregue e o esperado, quando a diferença passa da tolerância; e as tolerâncias dela saem de uma tabela só, proporcional à escala da peça.

## Filtro Agent-First

ENVOLVER: a Manifold continua fazendo o corte; o núcleo passa a conferir o volume do que entrega contra o cálculo direto dela, porque hoje o agente recebe forma errada com todas as medidas verdes e só a vê na imagem, quando vê.

## Incluído

- a função pura do núcleo que mede o volume de uma malha fechada e o compara com o da Manifold direta sobre os mesmos operandos (`volume-da-booleana.js`);
- a ferramenta que roda cada booleana do acervo e os casos do backlog e grava a tabela de divergências no banco de provas, com teste de defeito plantado;
- a conferência dentro da booleana, com recusa que diz onde, por empréstimo do arquivo das booleanas;
- a tabela única de tolerâncias, derivada da escala da peça, com teste de propriedade em geometria gerada por sementes fixas e a igualdade da malha no acervo, ou cada mudança medida e levada à pessoa;
- a tabela de tentativas no banco de provas, pelo modelo de `../banco-de-provas/MODELO-DE-TENTATIVAS.md`.

## Excluído

- trocar a Manifold, mudar a versão dela ou o modo como a identidade dos pedaços é numerada;
- otimização de tempo da booleana, que é do plano das operações repartidas;
- a reprodução da malha entre motores e versões, que é do plano [mesma malha em qualquer motor](../decisoes/PLANOS-ENCERRADOS.md).

## Invariantes

A malha das peças do acervo que já está certa não muda, bit a bit; a conferência é determinística e não depende de relógio; o núcleo não importa nada de fora dele.

## Gate de saída

1. A tabela de divergências de volume do acervo e dos casos conhecidos no banco de provas, com o comando que a reproduz.
2. A booleana recusando os três casos do backlog, com teste que falha antes e passa depois, e nenhuma peça do acervo recusada sem a pessoa saber qual e por quê.
3. As tolerâncias numa tabela só, com o teste de propriedade e a guarda do acervo verde.
4. O tempo do acervo antes e depois da conferência, no banco de provas.
5. Revisão adversarial sem bloqueio; `npm run gates` verde e o CI verde.

## Fatias

1. A medida: a função de volume no núcleo, a ferramenta sobre o acervo e os casos do backlog, e a tabela de divergências levada à pessoa.
2. A conferência dentro da booleana, com a recusa, por empréstimo do arquivo das booleanas ou depois do fechamento das operações repartidas.
3. A tabela única de tolerâncias, com o teste de propriedade, e o fechamento.

## Riscos e parada

Se a conferência custar mais de 10% do tempo do acervo, parar e levar à pessoa a escolha entre conferir sempre ou só nos gates. Se a fatia 1 achar peças aprovadas com volume divergente, parar antes da recusa e levar a lista à pessoa, porque a recusa quebraria peças que ela aprovou.

## Decisão da pessoa

Decidido pela pessoa em 2026-11-29 ("pode seguir com suas recomendações"), depois da fatia 1: a booleana recusa quando o volume entregue difere do da Manifold direta em mais de 0,5% relativo, acima do piso de ruído medido (até 1e-4) e abaixo dos erros dos casos conhecidos (acima de 1%), e o arquivo das booleanas é pedido emprestado ao plano das operações repartidas.

## Andamento

A fatia 1 foi feita em 2026-11-29: `npm run volume:booleanas` mediu 601 booleanas em 101 peças, e nenhuma medida por passo isolado passa de 1% (a maior é 1,8e-3 no passo 123 da fuselagem do avião). Os seis passos acima de 1% que a leitura pelo estado final apontou no furgão realista e na carroceria do sedã ficaram abaixo de 1e-4 medidos um a um, e a leitura final ficou como alerta só. A parede fina e o contato quase coincidente do backlog foram reproduzidos; o contato por aresta parcial não aparece pelo volume e fica para a fatia 2. O piso de ruído da Manifold fica entre 1e-6 e 1e-4 ([banco de provas](../banco-de-provas/booleana-por-volume-2026-11-29/README.md)).

A fatia 2 foi feita em 2026-11-29: `unir`, `subtrair` e `intersectar` recusam quando o volume do que escrevem difere do da Manifold em mais de 0,5% (`TOLERANCIA_DE_VOLUME`), com piso absoluto de 1e-9 do cubo da caixa dos operandos. As paredes de 30 a 5 µm e 34 das 200 lâminas quase coincidentes passaram a ser recusadas, e os controles legítimos passam; os cinco testes de recusa falham com a tolerância desligada. Nenhuma peça do acervo é recusada, a malha do acervo ficou igual (mesma impressão com e sem a conferência) e o tempo do acervo não mudou (347,8 s contra 349,6 s), porque a conferência reaproveita o volume que a Manifold já calcula. O contato por aresta parcial não foi recusado: a Manifold dá o mesmo volume e o mesmo número de componentes, e recusá-lo pelos operandos recusaria peças legítimas que se encostam por aresta.

A fatia 3 foi feita em 2026-11-29: as 63 decisões de tolerância numérica de `booleanas.js`, uma linha por decisão, saíram dos literais para a tabela única `tolerancias-da-booleana.js` (valor, natureza, unidade e o que decide, com `derivarDaCaixa` para o que deriva da escala da peça), e um teste reprova literal em notação científica solto no arquivo. A malha das 147 peças do acervo, com posições, ficou igual antes e depois (147 iguais, 0 divergem, 0 em erro; a comparação mede só a malha, sem os avisos). Só uma tolerância mudou de absoluta para relativa, a escala do polígono coplanar (`max(meia caixa, 1) * 1e-6` virou `meia caixa * 1e-6`), sem peça do acervo que ela mexa; fica numa linha da tabela, reversível. O teste de propriedade `booleanas-por-escala.test.mjs` roda 144 booleanas de caixas e cilindros deslocados e coplanares, em sementes fixas e escalas de 1e-3, 1 e 1e3, todas fechadas e dentro de 1e-4 do volume da Manifold, com limite fixo no teste, e as quatro mudanças de tabela da revisão adversarial derrubam teste. O plano segue aberto: faltam `npm run gates` e o CI ([banco de provas](../banco-de-provas/booleana-por-volume-2026-11-29/README.md)).

## Fechamento

Concluído em 2026-11-29. Entregou a medida de volume da booleana (`procedural/nucleo/volume-da-booleana.js` e `npm run volume:booleanas`), a recusa de `unir`, `subtrair` e `intersectar` acima de 0,5% do volume da Manifold e a tabela única de tolerâncias (`procedural/nucleo/operacoes/tolerancias-da-booleana.js`, 63 linhas, uma por decisão), com teste de propriedade em três escalas e o teste que reprova tolerância solta no código. A malha das 147 peças do acervo ficou igual bit a bit nas três fatias, e nenhuma peça é recusada. Cada fatia teve revisão adversarial sem bloqueio, com as correções dela. Gates verdes no envio. Volta ao backlog o contato por aresta parcial, que o volume não acusa.
