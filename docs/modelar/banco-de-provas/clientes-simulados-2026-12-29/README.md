# Clientes simulados, 2026-12-29

A pessoa pediu cenários de clientes inventados, de jogos, filmes, vídeos e outros usos, para o gerador evoluir com demandas variadas e ser conferido por elas, sem se limitar ao jogo dela. Foram escritos 17 pedidos. Seis guiam etapas dos planos, em [PEDIDOS.md](PEDIDOS.md); dois ficam guardados; nove esperam em `reserva.json`. Nenhum dos seis sai inteiro hoje, e nenhuma entrega foi feita ainda.

| Ordem | Pedido | Etapa | Destino |
| --- | --- | --- | --- |
| 1 | Treino de massagem cardíaca | humano de referência | Unity, óculos de realidade virtual |
| 2 | Atendente em Libras | mão completa, que espera um plano de núcleo | página da internet |
| 3 | A cidade pendurada por fios | ossada, com peças presas a ossos | Blender |
| 4 | RPG de celular | pessoa cabeçuda, na etapa 1 dos outros corpos, e roupa | Unity, celular |
| 5 | O robô que mede o ar | robô | Unreal |
| 6 | A fada | asa com membrana | Blender |

## Os dois guardados

O texto deles fica fora do repositório, no computador da pessoa. O guardado 1 abre uma vez, quando os planos do motor de pessoas estiverem prontos e antes de ele ser encerrado; o guardado 2, quando as etapas 1 a 6 dos outros corpos estiverem prontas. O sha256 do 1 é `8fa8c3f77ad54f0b48e107fbfde368789582af8e6c54993327401dc3ed967db8` e o do 2 é `7bd68aba64ac53e1be9c17c0af882d8465c534bb55852330e8a8fc113698ee1e`. Quem conduziu o levantamento viu os nomes deles, e por isso não constrói essas entregas, e o agente que faz o cliente muda ao menos três detalhes no dia da abertura.

## O que falta e nenhum plano prevê

A conta é de pedidos que precisam da capacidade, sem contar os guardados. Uma capacidade só vira plano quando aparece em dois pedidos ou mais.

| Capacidade | Pedidos | Recomendação |
| --- | --- | --- |
| Contato da mão ou do pé com algo que não é o chão: objeto, parede, o próprio corpo ou outro corpo. Hoje a conferência do movimento só aceita a superfície 'chao'. | 6 | Escrever plano próprio, o primeiro da fila. Ordem: ponto fixo ou bloco que se move, depois o próprio corpo, depois objeto na mão e só então dois corpos. A entrega mínima da massagem usa o alvo de mão que já existe e serve de ensaio para esse plano. |
| Mais de 32 ossos num corpo. O teto está em procedural/nucleo/nucleo.js, e a mão completa leva o corpo de 21 para 51 ossos. | 4 | Resolver antes da mão completa, que a fatia 7 do corpo por nível deixou à espera de um plano de núcleo, aberto depois de a mão simples ser aceita. Escrever então um plano pequeno, marcado como de núcleo, que diga onde o limite vale de verdade (a prévia ou todo arquivo) e mantenha os tetos por destino. |
| Rosto que se move e malha que muda de forma: pálpebra, boca, sobrancelha e músculo. O pacote recusa formas de transformação. | 6 | Tem demanda para plano, mas o motor de pessoas, aprovado pela dona, exclui expressão facial. Levar a decisão a ela com um ensaio curto que compare rosto por ossos e rosto por formas de transformação. Não começar antes do rosto parado aprovado. |
| Movimentos de pessoa viva além de parado, andar e correr: ajoelhar, sentar, agachar, cair, levantar e segurar. | 5 | Escrever plano depois que o plano de movimento de pessoa viva fechar. Começar por ajoelhar, sentar e levantar, que também servem de prova para o corpo e para a roupa. |
| Proporção de cabeça e membros por estilo. A ficha aceita cabeça de até 22% da altura, e os pedidos passam disso. | 3 | Não abrir plano novo. O exagero leve é a fatia 12 do corpo por nível, com faixa declarada por estilo, a faixa natural sem mudança e o caricato de 5,9 a 6,6 cabeças de altura. A pessoa cabeçuda, de 3 a 4 cabeças, é da etapa 1 de outros corpos, que também recalcula os clipes para a perna curta. |
| Cabelo comprido, trança ou mecha com ossos, que balança e não atravessa o corpo. | 4 | Escrever plano depois da cauda, etapa 5 de outros corpos, e aproveitar dela a cadeia de ossos e a conferência contra o corpo. Cabelo em fios continua fora. |
| Movimento exportado em montagem de peças rígidas, e fio ou cabo que acompanha os ossos durante o clipe. | 2 | As peças presas a ossos já cabem na etapa 2 de outros corpos. O cabo ligado a dois ossos vira item da etapa 3, usando a família de cabo e o addon que já existem. Só vira plano próprio se o ensaio com a boneca de nove fios falhar. |
| Desgaste que conhece a quina e o lado de baixo da peça, com estados que só aumentam e ficam no mesmo lugar. | 2 | Juntar ao plano F (tecido, sujeira e desgaste), ainda por escrever, como operação geral de textura. Começar depois que o robô da etapa 3 tiver a forma aprovada. |
| Chegada ao destino fora da Unity: conferência na Unreal e passagem para FBX. | 5 | Fazer primeiro um ensaio: abrir o .glb com ossos e clipe na Unreal e converter para FBX pelo Blender, medindo a posição dos ossos. Só escrever plano de leitor ou de FBX se o ensaio falhar. |
| Limites de pacote lidos do pedido do cliente. Hoje há três perfis fixos: computador, web e celular. | 4 | Não abrir plano novo. O rascunho de entrega por guia já prevê limites lidos do destino. Acrescentar a ele ossos, ossos por ponto, imagem e materiais, e ativá-lo antes da entrega do RPG. |
| Esticar e achatar guardando o volume, com escala de osso no clipe. | 2 | Tem dois pedidos, e nenhum está entre os seis. Registrar no backlog como candidato e só escrever o plano depois dos dois primeiros desta lista. |
| Saída para impressão 3D: arquivo STL ou 3MF, espessura mínima, peça oca com furo e apoio em pé. | 2 | Tem dois pedidos, e nenhum está entre os seis. Registrar no backlog. A conferência de malha fechada do exportador OBJ é o ponto de partida. |

A forma de corrigir uma entrega está em [CORRECAO.md](CORRECAO.md).
