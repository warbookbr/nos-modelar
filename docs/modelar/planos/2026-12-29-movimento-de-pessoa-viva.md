# Movimento de pessoa viva e limites da anatomia

**Estado:** ativo

**Núcleo:** não

**Território:** `procedural/movimentos/`, `modulos/movimento/`, `tools/movimento/`, `docs/modelar/banco-de-provas/movimento-vivo-2026-12-29/`

**Responsável:** a IA da sessão conduz, com um agente por tarefa. A pessoa autorizou em 2026-12-29 criar e gerir os planos do motor e seguir sem revisão item a item; movimento que ela não viu fica à espera da análise dela, e nunca como aprovado.

**Repositório e base:** este repositório, sobre `a2725e7cb`. Filho B do [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md), na parte de que o humano de referência e as outras alturas de adulto precisam. O consumidor é o Jogo02, em Unity, por glTF.

## Problema observado

Todos os clipes humanoides têm caráter de corpo morto, como diz `procedural/movimentos/marchas.js`, e por isso uma pessoa viva, um robô ou uma ossada andariam mancando. O esqueleto limita cada osso sozinho, com faixas sem fonte. O protótipo de 2026-12-29, nos 19 clipes, acusou quatro contra a anatomia medida: a `queda-a`, com a clavícula parada 19 graus além da folga, é clara, e outros três são duvidosos por 2 ou 3 graus. No punho, os limites aceitam 80 graus para o lado do polegar, onde a pessoa chega a 37, e só 35 para a palma, onde ela chega a 98.

## Resultado

Uma pessoa viva fica parada, anda e corre sem parecer morta, e todo clipe humanoide é conferido contra a anatomia medida. Os mesmos clipes servem, em palitos, a adultos de 1,50 a 1,95 m.

## Filtro Agent-First

USAR DIRETO o cálculo de contatos e poses e as medidas de movimento. ENVOLVER o esqueleto com uma tabela de anatomia ao lado, sem tocar nele, porque o sha256 aprovado dos clipes inclui os limites. ADIAR o osso da ponta do pé, a torção do antebraço e o clipe recalculado para perna de outra proporção.

## Incluído

- tabela de anatomia por junta, com a fonte de cada número e o que é suposição, e a conferência que a lê: recusa em pessoa viva, avisa em zumbi;
- a `queda-a` com a clavícula acompanhando o braço, como candidata ao lado da aprovada;
- parado, andar e correr de pessoa viva, em 1,80 m;
- aviso para o tranco: `saltoDeVelocidade` só informa hoje, e o tronco que dá tranco não foi achado por medida nem por crítico em 2026-12-26. Começa como aviso e só vira recusa se separar com folga o tranco plantado dos golpes e do `trote-c` aprovado, que anda aos trancos de propósito;
- a conta que põe a bacia e a velocidade dos clipes na escala da altura, em palitos de 1,50 e 1,95 m com a proporção de perna do adulto, sem recalcular clipe;
- tentativas no banco de provas.

## Excluído

- mudar esqueleto ou limite gravado, ou clipe aprovado;
- a pele nas outras alturas, que é da fatia 11 do [corpo por nível](2026-12-26-corpo-por-nivel.md), e a classe de perna curta, que é da etapa 1 de [outros corpos com ossos](rascunhos/2026-12-29-outros-corpos-com-ossos.md);
- reação a golpe, alcance, passagens entre clipes e morte fora das proporções do adulto, que são do plano de combate do motor de pessoas;
- quadrúpede e criatura.

## Gate de saída

1. A conferência acusa a `queda-a` aprovada, um defeito plantado em cada uma das 8 juntas com fonte, e não acusa 8 poses comuns.
2. Os clipes aprovados e o esqueleto mantêm o sha256, com 0 diferença.
3. Os três movimentos vivos passam nos limites de movimento de hoje, com até 5 mm de desvio e de entrada do pé, sem acusação de anatomia, nos quatro corpos de referência.
4. Um crítico que não os construiu separa o andar vivo do andar de zumbi em 5 de 5 folhas sem rótulo.
5. A lista do que espera a pessoa traz cada movimento novo com a página para vê-lo.
6. Em palitos de 1,50 e de 1,95 m, 0 recusas nos 13 clipes aprovados e nos três vivos, com os limites em milímetro na mesma escala, e as quedas medidas e listadas. Em 1,80 m a conta devolve os mesmos bytes, e o corpo de pé 5% maior, plantado como defeito, é recusado.

## Fatias

1. Tabela e conferência, a partir do protótipo.
2. `queda-a` candidata.
3. Parado e andar vivos em palitos; correr em seguida; depois sobre o corpo de referência.
4. Bacia e velocidade na escala da altura, em palitos, antes da fatia 11 do corpo por nível. Parte do [estudo do esqueleto](../banco-de-provas/motor-de-pessoas-2026-12-26/2-esqueleto.md), que mediu 0 recusas nos 13 clipes em corpos de mesma proporção a 0,50 e a 0,95 da altura.
5. Fechamento, com o guia de corpo atualizado.

## Riscos e parada

- O andar vivo passa nas medidas e parece errado: em três rodadas reprovadas pelo crítico, as duas melhores versões vão à pessoa.
- O teto do tornozelo com o pé apoiado e o do tronco vieram de estudos lidos só em resumo: ficam como aviso até haver fonte lida inteira.
- A tabela e os limites do esqueleto dizem coisas diferentes sobre o punho. Vale a tabela; o esqueleto só se corrige quando outra mudança aprovada obrigar a regravá-lo.

## Andamento

Em 2026-12-29 as fatias 1 e 2 ficaram prontas. A conferência acusa cinco clipes aprovados do zumbi, só como aviso: a `queda-a`, com 19 graus além da folga, e, por até 3 graus, `golpe-a`, `golpe-b`, `correr-a` e `perseguir-a`. Na fatia 3, os três movimentos vivos passam nas medidas sobre os quatro corpos salvos. Críticos diferentes os leram como pessoa viva e separaram os dois do zumbi nas duas últimas rodadas, com notas de 6 a 7 na terceira, e a corrida mudou depois dela. O que mais apontaram foram as mãos abertas, que pedem a mão com posições, e os braços afastados, que dependem do corpo. A leitura se repete sobre o corpo de referência com a mão relaxada, e até lá as cinco folhas do gate 4 ficam em aberto.

## Fechamento

Preencher ao concluir ou cancelar.
