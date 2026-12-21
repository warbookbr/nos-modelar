# Cérebro, plano 5: a bateria permanente de tarefas padrão

**Estado:** cancelado

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: `docs/modelar/banco-de-provas/bateria/` (as demandas, o histórico e as faixas), um comando `npm run bateria` em `tools/modelar/` com testes, `tools/modelar/medir-transcricao.mjs` só para ler o formato de demanda, `tools/gates.mjs` e `.github/workflows/ci.yml` para a camada determinística.

**Responsável:** a definir

**Repositório e base:** este repositório, logo depois dos planos 1 e 6 do Cérebro, para que os planos 2, 3 e 4 já sejam medidos por ela. Reaproveita o método dos ensaios pareados de [instruções curtas](../../decisoes/PLANOS-ENCERRADOS.md) e as três tarefas com gabarito que eles já gravaram.

## Problema observado

Hoje se sabe se uma mudança nas Instruções, nos roteiros ou no Conhecimento melhorou ou piorou o trabalho da IA só por ensaio pareado montado dentro de cada plano. Esses ensaios são caros e lentos: no ensaio do contorno, cada execução somou de 0,97 a 3,02 milhões de tokens de entrada, as sete somaram cerca de 10,7 milhões, e o contexto até o primeiro passo variou de 71 mil a 78 mil tokens. O tempo de relógio de cada execução não foi registrado. Fora dos planos, nada confere se o Cérebro regrediu, e o Cérebro só pode crescer com segurança se a regressão aparecer logo.

## Resultado

Uma bateria de tarefas padrão em três camadas, do mais barato e frequente ao mais caro e raro. Cada camada só roda quando a anterior não basta.

A camada 1 é determinística e não usa modelo. Para cada demanda da bateria, o Roteador é chamado com os parâmetros dela, e a resposta é comparada com a gravada: o roteiro resolvido, os arquivos entregues, os bytes de cada camada contra o teto, os agentes e a ordem, e as conferências citadas existindo. Roda no CI a cada envio, em segundos, e pega a regressão de roteamento.

A camada 2 é amostral e usa modelo. Ela só é cobrada quando o envio muda algo de que uma demanda depende pelo índice único (uma skill, um agente, um roteiro, um nó de Conhecimento citado). O CI não roda modelo: ele marca a bateria como pendente e lista as demandas afetadas, e a sessão que conduz roda `npm run bateria -- preparar`, que cria as cópias e os pedidos, despacha uma execução por demanda afetada e roda `npm run bateria -- medir`. A medida compara cada número com a faixa histórica da demanda. Fora da faixa, rodam mais duas execuções antes de concluir regressão.

A camada 3 é o ensaio pareado completo, como hoje, e fica só para o gate de saída de um plano.

Cada rodada grava uma linha no histórico versionado, com o commit, a demanda, o contexto até o primeiro passo, a entrada somada, os passos cumpridos, as proibições quebradas, o resultado contra o gabarito e o tempo de relógio. O histórico dá a faixa de cada demanda e é a medida corrente que o plano 2 usa.

## Tempo e custo

A camada 1 tem teto de 60 segundos no CI para todas as demandas juntas. A camada 2, com seis demandas afetadas e uma execução cada, fica pelos números do contorno em torno de 6 a 18 milhões de tokens de entrada por rodada; o tempo de relógio não tem medida hoje e é o primeiro número que o plano mede. A proposta, a confirmar na fatia 1, é o teto de 2 horas de relógio e 15 milhões de tokens de entrada por rodada da camada 2, com as execuções em paralelo. Se a medida passar do teto, o plano reduz o número de demandas ou troca a tarefa por uma mais curta antes de seguir, e para se nem assim couber.

A camada 2 não roda a cada envio. Pela frequência dos envios que tocaram skills, agentes ou roteiros no último mês, contada na fatia 1, estima-se quantas rodadas por semana ela pediria. Se passar de duas, as mudanças se juntam e a bateria roda uma vez por lote, antes do envio do lote à main.

## Manutenção

Cada demanda é uma pasta com o enunciado, o commit da cópia de ensaio, o mapa de passos e proibições no formato que `medir:transcricao` já lê, o gabarito e a faixa. A demanda refaz sempre um trabalho que a pessoa já aceitou, para nunca exigir modelagem nova nem aprovação nova. As três primeiras são as dos ensaios das instruções curtas, que já têm gabarito e mapa (a prancha do furgão realista, o contorno da carcaça da empilhadeira e o alinhamento com o laço), e as seguintes vêm das demandas alvo que a pessoa escrever.

O risco principal é a demanda envelhecer. A cópia fica presa a um commit, e quando um comando muda de contrato a execução pode quebrar por um motivo que não é regressão. A regra é que o envio que muda o contrato de um comando renova as demandas que o citam, e a camada 1 acusa isso, porque a resposta gravada do Roteador cita a ajuda do comando. A demanda que ninguém renova em 60 dias aparece na vigia do `comecar` como a renovar.

A bateria tem no máximo oito demandas. Uma nova entra só se outra sair ou se a pessoa decidir, e cada uma precisa cobrir um valor de eixo que nenhuma outra cobre. A faixa se recalcula das últimas cinco rodadas, sem mão.

## Revisão de 2026-12-18

A [revisão de 2026-12-18](../../banco-de-provas/cerebro-revisao-2026-12-18/README.md) mostrou que, como escrita, a bateria pode não enxergar regressão e pode passar do teto de custo. Antes de ativar, o plano incorpora: a linha da tarefa e a colheita pela transcrição como fatia 0 (o carro low poly já grava nesse formato), a sonda de preparo como camada intermediária, uma âncora congelada por demanda ao lado da faixa móvel, o modelo gravado em cada linha, a cópia de ensaio sem o gabarito, e três defeitos plantados de tipos diferentes no lugar do gate 3.

## Filtro Agent-First

- Mapa de passos, cópias e medida: USAR DIRETO `medir:transcricao`, os mapas e o roteiro dos ensaios das instruções curtas.
- Camada 1: ENVOLVER o `comecar` com uma resposta gravada por demanda, como o teste dos roteiros.
- Dependência entre demanda e instrução: USAR DIRETO o índice único do plano 1.

## Incluído

- O formato da demanda, as três demandas iniciais e o histórico.
- As camadas 1 e 2, o `npm run bateria` com `preparar` e `medir`, e a marcação de pendência no CI.
- A medida de tempo e custo de uma rodada e os tetos confirmados.
- A regra de renovação e a vigia.

## Excluído

- Rodar modelo no CI, que pediria chave de API fora do Claude Code.
- Demandas que exigem modelagem nova ou aprovação nova da pessoa.

## Gate de saída

1. A camada 1 roda no CI em até 60 segundos e reprova um roteiro alterado de propósito.
2. Uma rodada completa da camada 2 medida, com tempo de relógio e tokens abaixo dos tetos confirmados na fatia 1.
3. Uma regressão plantada (um passo retirado de uma skill, como o controle dos ensaios) sai da faixa na camada 2 em pelo menos duas das três execuções.
4. Três rodadas de cada demanda no histórico, dando a primeira faixa.
5. CI verde até a main.

## Fatias

1. Medida de tempo e custo de uma execução de cada demanda inicial, contagem da frequência de envios e confirmação dos tetos.
2. Formato da demanda, histórico e camada 1.
3. Camada 2, pendência no CI e regressão plantada.
4. Renovação, vigia e fechamento.

## Riscos e parada

Parar se a rodada da camada 2 não couber nos tetos mesmo com menos demandas, se a variação entre execuções da mesma demanda for maior que as regressões que se quer pegar, ou se renovar as demandas custar mais de uma hora por mês.

## Fechamento

Cancelado em 21 de dezembro de 2026 por decisão da pessoa, que aprovou outro rumo para o Cérebro: "Sim, aprovo" (por: brigsd, 2026-12-21), sobre o documento "Cérebro por revelação progressiva". O rumo novo é o plano [Cérebro por etapa e técnica](2026-12-21-cerebro-por-etapa-e-tecnica.md), sem medição contínua nem bateria agendada.
