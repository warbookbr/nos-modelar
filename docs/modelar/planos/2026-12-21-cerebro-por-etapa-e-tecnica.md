# Cérebro por etapa e técnica: a ficha do lugar entregue à IA

**Estado:** concluído

**Núcleo:** não

**Território:** `docs/modelar/cerebro/`, `tools/cerebro/`, `docs/modelar/banco-de-provas/cerebro-por-etapa-2026-12-21/`. As ferramentas que passam a devolver a ficha seguinte entram no território na fatia 4, nomeadas então.

**Responsável:** a IA da sessão conduz e escreve o mapa com a pessoa; a pessoa aprova o mapa das etapas, a lista de técnicas e cada ficha antes de ela valer. Rumo aprovado pela pessoa em 2026-12-21: "Sim, aprovo" (por: brigsd, 2026-12-21), sobre o documento "Cérebro por revelação progressiva", com a virada por etapa. Ativado pela pessoa em 2026-12-21: "sim, pode ativar e começar pelo mapa" (por: brigsd, 2026-12-21).

**Repositório e base:** este repositório. Substitui os quatro rascunhos do Cérebro de 2026-12-15 (o Roteador servindo a Situação, os roteiros por eixos, o piloto do Conhecimento e a bateria de tarefas), cancelados no mesmo dia por decisão da pessoa.

## Problema observado

A revelação progressiva de hoje existe só nas skills, e a IA decide o que abrir pela descrição que leu. Instruções, ferramentas, estado da peça e decisões ficam em lugares separados, e quem junta o pedaço certo de cada um, a cada passo, é a IA. Uma sessão nova ou um agente despachado não recebe o mesmo que a sessão anterior tinha, e o crítico só fica sem a história da construção se quem o despacha lembrar de omiti-la.

## Resultado

Em qualquer peça, a IA pergunta onde está e recebe a ficha do lugar, que traz junto a instrução, as ferramentas, o estado da parte em foco e as decisões em vigor daquele lugar; a mesma pasta de objeto dá sempre a mesma ficha.

## O desenho

O lugar tem quatro chaves. A etapa (alinhar, escolher forma, modelar uma parte, criticar, decidir, exportar e as outras do mapa) é a mesma em toda modelagem. A técnica da parte em foco (revolução, perfil varrido, interseção pelas vistas, chapa de lataria, peça de família, montagem, e as que o mapa listar) é escolhida no alinhamento com a pessoa e fica gravada no `PLANO` da receita. O foco é a parte, tirada da anatomia que o `PLANO` declara. O papel é quem está servido: quem conduz, o modelador, o crítico, o desenhista.

A etapa se lê dos fatos gravados na pasta do objeto, por regras ordenadas escritas à mão, valendo a primeira que casa; a conversa não entra. Na etapa de modelar, a ficha junta o texto da etapa com a folha da técnica da parte. Cada ficha é um texto inteiro escrito à mão, com duas janelas preenchidas do objeto por regra fixa: o estado do foco e as decisões em vigor para ele, nas palavras da pessoa, sem as substituídas. A ficha diz também o que o lugar pode gravar, o fato que leva ao lugar seguinte e, pelo nome, o que existe e não veio, com uma porta única para pedir.

As ferramentas viram o canal. Chamada no lugar, a ferramenta que grava o produto de saída termina a resposta com a ficha do lugar seguinte. Chamada fora do lugar, ela não executa e responde a que lugar pertence e o fato que falta. Trabalho que o mapa não cobre cai no lugar "fora do mapa", e fatos sem regra no lugar "situação irregular", cada um com a sua ficha. O mapa é por etapa e técnica, nunca por objeto, e o núcleo segue sem conhecer domínio.

## A reflexão de cada nó

Cada nó do mapa (uma ficha de etapa, uma folha de técnica, uma regra de leitura do lugar) só conta como pronto depois de uma reflexão crítica feita por quem não o escreveu. O crítico pega uma peça de exemplo e percorre o nó de verdade, com as ferramentas e os passos que ele cita, e responde se aquilo é prático: ferramenta com resposta longa demais para o lugar, ferramenta que pediria um parâmetro, passo manual sem ferramenta, instrução ambígua, decisão que deveria estar na ficha e não está, arquivo gravável a mais ou a menos, folha de técnica que não diz como começar. Cada achado é corrigido antes de o nó valer, na ferramenta, na instrução ou no próprio nó, e o que fica como está fica por decisão escrita. A reflexão acontece na construção, uma vez por nó, e de novo só quando o nó muda.

## Filtro Agent-First

A ferramenta que diz o lugar é ENVOLVER: ela lê os fatos que o objeto já grava (alinhamento, `PLANO`, rodadas, decisões) e não cria registro paralelo. As fichas e as folhas são USAR DIRETO pela IA: texto inteiro, sem mandar abrir outra coisa. As ferramentas existentes são REFATORAR só no retorno, para devolver a ficha seguinte e recusar fora do lugar.

## Incluído

- o mapa das etapas e as regras de leitura do lugar, escritos com a pessoa;
- a lista de técnicas e uma folha por técnica, começando pelas que o acervo já usa;
- as fichas por etapa e papel, com as duas janelas;
- a gravação das decisões por parte, com a decisão que cada uma substitui;
- a ferramenta do lugar, a porta do que não veio, o retorno das ferramentas e a recusa fora do lugar;
- a reflexão crítica de cada nó, com os achados corrigidos.

## Excluído

- medição contínua, coleta de informação, bateria agendada e contagem de uso: o sistema é calibrado à mão e não se ajusta sozinho;
- inferir o lugar pela conversa ou pelo que a IA está fazendo;
- mapa por objeto ou por família.

## Gate de saída

1. todas as etapas do mapa e todas as técnicas da lista escritas, cada nó com a reflexão crítica registrada e os achados corrigidos ou decididos (0 nós sem reflexão);
2. a mesma pasta de objeto dá a mesma ficha, byte a byte, em duas sessões e num agente despachado, nas 3 peças de exemplo (o carro de base e duas de técnicas diferentes);
3. toda ferramenta do mapa recusa fora do lugar dizendo o lugar e o fato que falta, provado por teste em 100% das ferramentas citadas nas fichas;
4. a ficha do crítico não traz nenhuma linha de histórico de construção, provado por teste;
5. a pessoa aprova o mapa, a lista de técnicas e cada ficha de etapa, por leitura; a folha de técnica vale pela reflexão crítica corrigida, sem a leitura da pessoa, por decisão dela sobre essa proposta: "sim, aprovo e pode seguir assim" (por: brigsd, 2026-12-21);
6. a etapa de modelar uma parte percorrida também num objeto de várias peças montadas e num com imagem de referência.

## Fatias

1. O mapa: as etapas, as regras de leitura do lugar e a lista de técnicas, escritos com a pessoa e aprovados por ela.
2. A primeira etapa inteira (alinhar), com a ferramenta do lugar, a porta e a reflexão, numa peça nova de exemplo.
3. As folhas das técnicas do acervo e a etapa de modelar uma parte, com a reflexão de cada folha.
4. As etapas de escolher forma, criticar, decidir e exportar, o retorno das ferramentas com a ficha seguinte e a recusa fora do lugar.
5. A troca do `comecar` e dos roteiros pela ferramenta do lugar, e o fechamento.

## Riscos e parada

Parar e levar à pessoa se uma etapa não puder ser lida só dos fatos gravados no objeto, porque a ficha passaria a depender de palpite, ou se uma técnica do acervo não couber numa folha sem virar uma ficha por objeto.

## Andamento

Fatia 1, 2026-12-21: o [mapa](../cerebro/README.md), com as dez etapas e as técnicas, aprovado pela pessoa ("Aprovado", por: brigsd, 2026-12-21), passou pela reflexão crítica nas quatro peças de exemplo e foi corrigido: a regra do lugar ganhou a peça sem rodada, as paradas, a peça feita de partes e os fatos nomeados de cada regra. Os achados estão no [banco de provas](../banco-de-provas/cerebro-por-etapa-2026-12-21/README.md). A reflexão trouxe três técnicas à lista, `embutido-rente`, `arranjo` e `subdivisao`, aprovadas pela pessoa: "sim, pode acrescentar as três e prosseguir" (por: brigsd, 2026-12-21).

Fatia 2, 2026-12-21: `npm run lugar`, a porta `npm run abrir`, a ficha de `alinhar` nas duas versões e `npm run alinhamento`, que grava o aceite. Quem não escreveu a ficha a percorreu com dois objetos simulados, e as treze regras do mapa foram reescritas pelos achados. A pessoa aprovou as duas versões por leitura: "sim, aprovo as duas fichas e pode seguir" (por: brigsd, 2026-12-21).

Fatia 3, primeira metade, 2026-12-21: a ficha de `modelar-parte` para o modelador e para quem conduz, a junção com a folha da técnica e as folhas de `revolucao`, `intersecao-pelas-vistas` e `acabamento`. A reflexão de quem não escreveu estes nós foi feita, e os achados corrigidos estão no [banco de provas](../banco-de-provas/cerebro-por-etapa-2026-12-21/README.md). A pessoa aprovou a ficha nas duas versões, as três folhas e a nova saída da etapa no mapa: "sim, aprovo e pode seguir assim" (por: brigsd, 2026-12-21).

Fatia 3, segunda metade, 2026-12-22: as outras oito folhas, percorridas por agentes que não as escreveram. Os dois percursos do item 6 do gate foram feitos: um objeto de três peças montadas, que mostrou que o aceite do encaixe passava com uma peça enterrada na outra, e um regador com imagem, que mostrou a etapa `referencia` pulada sem aviso. Os dois achados e os outros foram corrigidos. Depois, três modeladores que só receberam a ficha fizeram uma jarra a partir de imagem, com o preparo da imagem simulado, e o resultado ficou a menos de 1 mm do gabarito nas medidas conferidas. O registro está no [banco de provas](../banco-de-provas/cerebro-por-etapa-2026-12-21/README.md). A fatia 4 começa pela ficha de `referencia`, com o contorno também na vista de apoio.

Fatia 4, 2026-12-22: todos os lugares do mapa têm ficha, cada uma percorrida por quem não a escreveu, e um objeto simulado de duas peças andou do nome novo até `fechada` só pelas fichas. Um crítico de verdade, só com o pedido, apontou o defeito plantado e respeitou a diferença combinada. A redação das regras do mapa que mudaram e as fichas esperam o aceite da pessoa. A fatia 5 vem depois dele.

Aceite da fatia 4 e autorização da fatia 5, por: brigsd, 2026-12-22, nas palavras da pessoa: "sim, aprovo e pode trocar a entrada antiga pelo mapa".

Fatia 5, 2026-12-22: `npm run lugar` é a única entrada, e o `comecar` e os treze roteiros saíram, com o conteúdo comparado e levado às fichas. Mudar pelo plano, corrigir defeito, documentar e pesquisar ganharam ficha em `docs/modelar/cerebro/trabalhos/`. Quem não fez a troca a percorreu como sessão nova e corrigiu o que achou. O item 2 do gate se confirmou também entre a sessão que conduz e um agente despachado, com a mesma ficha nas três peças.

Aceite das quatro fichas de `trabalhos/`, do que mudou em `fechada` e da diferença do item 3 (treze ferramentas avisam em vez de recusar, com o motivo em [o que grava](../cerebro/o-que-grava.md)), e autorização do fechamento, por: brigsd, 2026-12-22, nas palavras da pessoa: "sim, aprovo os dois e pode fechar o plano". A pessoa decidiu pelo resumo de cada ficha na conversa.

## Fechamento

**Concluído em 22 de dezembro de 2026.**

`npm run lugar` lê os fatos gravados na pasta do objeto e devolve a ficha da etapa com a folha da técnica, e é a única entrada do projeto. O gate de saída: (1) nenhum nó sem reflexão de quem não o escreveu, com o registro no [banco de provas](../banco-de-provas/cerebro-por-etapa-2026-12-21/README.md); (2) a mesma ficha, byte a byte, na sessão que conduz, num agente despachado e numa cópia do repositório, nas três peças, por `tools/cerebro/outra-copia.test.mjs`; (3) cumprido com a diferença que a pessoa aceitou: onze ferramentas recusam fora do lugar e treze avisam, e o mesmo teste cobre todas as citadas; (4) o pedido do crítico é o mesmo com e sem rodadas, por `tools/modelar/vistas-para-critica.test.mjs`; (5) aprovado pela pessoa em 2026-12-22; (6) percorrido num objeto de várias peças e num com imagem.

Commit do fechamento: o deste arquivo, na main depois de `80bd00039`. Gates: a bateria antes do envio e o CI.

Devolvido ao backlog: as 14 peças com faces invertidas e as propostas das reflexões que pedem obra.

Devolução ao Cérebro: as fichas em `docs/modelar/cerebro/`, as ferramentas em `tools/cerebro/` e a entrada em `CLAUDE.md`.
