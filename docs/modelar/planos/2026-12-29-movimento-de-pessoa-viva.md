# Movimento de pessoa viva e limites da anatomia

**Estado:** ativo

**Núcleo:** não

**Território:** `procedural/movimentos/`, `modulos/movimento/`, `tools/movimento/`, `docs/modelar/banco-de-provas/movimento-vivo-2026-12-29/`

**Responsável:** a IA da sessão conduz, com um agente por tarefa. A pessoa autorizou em 2026-12-29 criar e gerir os planos do motor e seguir sem revisão item a item; movimento que ela não viu fica à espera da análise dela, e nunca como aprovado.

**Repositório e base:** este repositório, sobre `a2725e7cb`. Filho B do [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md), na parte que o humano de referência precisa. O consumidor é o Jogo02, em Unity, por glTF.

## Problema observado

Todos os clipes humanoides têm caráter de corpo morto, como diz `procedural/movimentos/marchas.js`, e por isso uma pessoa viva, um robô ou uma ossada andariam mancando. O esqueleto limita cada osso sozinho, com faixas sem fonte. O protótipo de 2026-12-29, nos 19 clipes, acusou quatro contra a anatomia medida: a `queda-a`, com a clavícula parada 19 graus além da folga, é clara, e outros três são duvidosos por 2 ou 3 graus. No punho, os limites aceitam 80 graus para o lado do polegar, onde a pessoa chega a 37, e só 35 para a palma, onde ela chega a 98.

## Resultado

Uma pessoa viva fica parada, anda e corre sem parecer morta, e todo clipe humanoide é conferido contra a anatomia medida.

## Filtro Agent-First

USAR DIRETO o cálculo de contatos e poses e as medidas de movimento. ENVOLVER o esqueleto com uma tabela de anatomia ao lado, sem tocar nele, porque o sha256 aprovado dos clipes inclui os limites. ADIAR o osso da ponta do pé, a torção do antebraço e o passo na proporção da perna.

## Incluído

- tabela de anatomia por junta, com a fonte de cada número e o que é suposição, e a conferência que a lê: recusa em pessoa viva, avisa em zumbi;
- a `queda-a` com a clavícula acompanhando o braço, como candidata ao lado da aprovada;
- parado, andar e correr de pessoa viva, em 1,80 m;
- tentativas no banco de provas.

## Excluído

- mudar esqueleto ou limite gravado, ou clipe aprovado;
- outras alturas, que vêm com as alturas do plano de corpo por nível;
- quadrúpede e criatura.

## Gate de saída

1. A conferência acusa a `queda-a` aprovada, um defeito plantado em cada uma das 8 juntas com fonte, e não acusa 8 poses comuns.
2. Os clipes aprovados e o esqueleto mantêm o sha256, com 0 diferença.
3. Os três movimentos vivos passam nos limites de movimento de hoje, com até 5 mm de desvio e de entrada do pé, sem acusação de anatomia, nos quatro corpos de referência.
4. Um crítico que não os construiu separa o andar vivo do andar de zumbi em 5 de 5 folhas sem rótulo.
5. A lista do que espera a pessoa traz cada movimento novo com a página para vê-lo.

## Fatias

1. Tabela e conferência, a partir do protótipo.
2. `queda-a` candidata.
3. Parado e andar vivos em palitos; correr em seguida; depois sobre o corpo de referência.
4. Fechamento, com o guia de corpo atualizado.

## Riscos e parada

- O andar vivo passa nas medidas e parece errado: em três rodadas reprovadas pelo crítico, as duas melhores versões vão à pessoa.
- O teto do tornozelo com o pé apoiado e o do tronco vieram de estudos lidos só em resumo: ficam como aviso até haver fonte lida inteira.
- A tabela e os limites do esqueleto dizem coisas diferentes sobre o punho. Vale a tabela; o esqueleto só se corrige quando outra mudança aprovada obrigar a regravá-lo.

## Fechamento

Preencher ao concluir ou cancelar.
