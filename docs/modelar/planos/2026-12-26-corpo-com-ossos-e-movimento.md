# Corpo com ossos e movimento: do boneco simples ao primeiro zumbi

**Estado:** concluído

**Núcleo:** sim

**Território:** `modulos/movimento/`, `modulos/exportador-gltf/`, `procedural/familias/corpo/`, `procedural/movimentos/`, `procedural/nucleo/nucleo.js`, `procedural/nucleo/adaptador.js`, `procedural/nucleo/animacao.js`, `procedural/nucleo/operacoes/atributos.js`, `procedural/nucleo/operacoes/transformacoes.js`, `procedural/nucleo/operacoes/booleanas.js`, `tools/movimento/`, `docs/modelar/banco-de-provas/corpo-e-movimento-2026-12-26/`

**Responsável:** a IA da sessão conduz, mede e decide o técnico de forma reversível; a pessoa aprova o plano, cada movimento e cada forma. O script de importação mora no repositório do jogo e quem o faz e mantém é a sessão de lá; aqui fica o contrato que ele lê. Aprovado e ativado pela pessoa em 2026-12-26: "Aprovo o plano", em resposta à pergunta sobre o plano e o início das fatias 1 e 2.

**Repositório e base:** este repositório, com `ae0fed94d` como base. O consumidor é o Jogo02, em Unity, por glTF.

## Problema observado

O jogo precisa de um inimigo humanoide de 1,8 m, com até 40 em cena, e o repositório só entrega peça parada. O núcleo aceita ossos e pesos, mas a bancada não mostra a malha dobrando, e o glTF sai sem ossos nem animação, sem avisar. Espelhar uma malha com pesos deixa 36 de 72 vértices sem peso, e unir deixa 24 de 68, também sem aviso (medidas de 2026-12-26, commit `39251e609`). As pesquisas, os ensaios e a revisão adversária estão no [banco de provas](../banco-de-provas/corpo-e-movimento-2026-12-26/README.md).

## Resultado

Uma receita descreve um corpo com ossos e os movimentos dele, a ferramenta mede os defeitos e mostra o movimento numa página, e o arquivo exportado toca na Unity. O primeiro zumbi sai por esse caminho, com parado, 1,0, 2,5 e 5,5 m/s e golpe, os quatro últimos com três variações cada.

## Decisões da pessoa

Aceitas em 2026-12-26, ao pedir o plano com as recomendações: corpo contínuo; mão em bloco com polegar, sem dedos; o zumbi para antes de bater; movimento contínuo, e não em saltos; nada pronto de terceiros entra no produto. A pose de repouso é a de braços abertos a cerca de 45 graus, por decisão técnica.

"Criaturas e personagens" está na fase posterior de `FAMILIAS-DE-OBJETOS.md`. Aprovar este plano antecipa essa fase só para o que ele inclui.

## Desenho

O núcleo guarda só árvore de ossos, pesos e deformação. Contato, marcha, cinemática e medida ficam em `modulos/movimento/`, que conhece cadeia, apoio, curva e evento. Humanoide, quadrúpede e arrastado são dados em `procedural/familias/corpo/` e `procedural/movimentos/`.

- **Movimento.** Um formato só, com versão. O andar declara fase, contatos, velocidade e altura do pé. A pose-chave declara, por cadeia, alvo, orientação e direção do joelho ou cotovelo; tronco e cabeça aceitam giro nos eixos da junta. Cada clipe declara se repete, a fase, a velocidade, os eventos, as cadeias que comanda, a pose de onde sai e a pose a que volta, e o deslocamento que o jogo pode aplicar. A raiz fica parada.
- **Níveis.** O nível 0 tem partes rígidas presas a ossos e aceita poucos ossos; o nível 1 é o corpo contínuo simples. O movimento é recalculado para cada corpo por um mapa que diz que ossos se fundem. A árvore só é idêntica entre as malhas de distância do mesmo personagem.
- **Corpo.** Tubos por cadeia de ossos, com anéis nas juntas e pesos dados pelo próprio gerador, no máximo 2 ossos por vértice no nível 1, porque é o que o jogo usa nas qualidades baixa, média e alta.
- **Saída.** Um `.glb` com pele e clipes, e um arquivo ao lado com ciclo, velocidade, fase, eventos e deslocamento de cada clipe, que o script do jogo aplica.
- **Aprovação.** Guarda o hash do clipe gravado. Quando ele muda, a ferramenta diz o maior deslocamento, e o clipe volta à pessoa.

## Filtro Agent-First

ENVOLVER a deformação e as trilhas do núcleo, que já funcionam em teste. REFATORAR o formato de esqueleto e o `ANIMACOES` que a receita não lê, para restar um formato; a fatia 1 decide se o antigo migra ou sai, e o andaime de `npm run esqueleto` segue como ferramenta de robô rígido. USAR DIRETO o validador oficial do glTF, já instalado. ADIAR controlador treinado e otimização de trajetória.

## Incluído

- o formato, o módulo de movimento, a cinemática e as medidas, cada medida provada num caso certo e num com defeito plantado;
- a recusa de vértice sem peso em malha com ossos, e os pesos mantidos ao espelhar e ao unir;
- pele e clipes no exportador glTF, e o contrato do arquivo ao lado;
- a página que toca o arquivo exportado: velocidade normal e lenta, quadro a quadro, chão que anda, ossos e contatos ligáveis, duas versões lado a lado e o botão "é aqui";
- o corpo nos níveis 0 e 1, e os cinco movimentos do primeiro zumbi, com as variações aprovadas;
- as fichas de corpo e de movimento para o `modelador`, a ficha em `npm run lugar`, os ataques novos no `revisor-adversarial` e o ensaio do crítico de movimento;
- a correção dos dois erros da skill `criar-peca` sobre ossos e animação.

## Excluído

- escalada, bater em porta, reação e morte, que são o plano seguinte; a queda entra só como ensaio em palitos;
- cabelo, tiras e pano em movimento, e o arquivo de massas para o corpo que desaba;
- dedos, rosto e formas corretivas; quadrúpede com corpo;
- roupa como camada separada: no primeiro zumbi ela é cor e volume do próprio corpo;
- tudo que é do jogo: pé no terreno, corpo solto, mistura entre clipes em tempo real e comportamento.

## Gate de saída

Os limites abaixo são ponto de partida nosso, porque a pesquisa não achou norma; a pessoa pode mudá-los ao julgar os casos da fatia 2.

1. A posição de cada osso na Unity difere no máximo 1 mm da calculada aqui, em 5 instantes de cada clipe, e o validador do glTF dá 0 erro.
2. Nos clipes de andar e correr, o pé apoiado desvia no máximo 5 mm da posição esperada e entra no máximo 5 mm no chão; a emenda do ciclo tem diferença 0 entre o primeiro e o último quadro.
3. Na mistura meio a meio de velocidades vizinhas, o pé apoiado desvia no máximo 0,2 m/s.
4. A velocidade de cada clipe fica a no máximo 5% da ficha do jogo.
5. 100% dos vértices têm pesos que somam 1, e a peça com ossos e vértice sem peso é recusada.
6. Duas gerações dão o mesmo sha256 no Windows e no CI.
7. O custo de 40 zumbis é medido na Unity e cabe na parte do 1,5 ms por quadro que o jogo reservar à animação.
8. A pessoa aprova na página os movimentos em palitos, o corpo e os treze clipes, e vê o zumbi uma vez dentro do jogo.
9. A decisão Agent-First e a tabela de tentativas estão no banco de provas.

## Fatias

1. Formato e teste técnico na Unity: corpo sintético de 22 ossos com 1.500 e 5.000 triângulos, um clipe que repete e um que não repete, num projeto de teste fora do jogo; ossos comparados e 40 cópias medidas.
2. Movimento em palitos: módulo, medidas e página; andar, perseguir, golpe, queda e um corpo de quatro apoios com os mesmos parâmetros; duas ou três variantes de cada para a pessoa escolher. O ensaio do crítico de movimento, com defeitos plantados, é aqui.
3. Corpo contínuo: tubos com costura no ombro e no quadril, em poses extremas, com 2 e com 4 ossos por vértice. Depois de 3 rodadas reprovadas, tenta-se a superfície implícita.
4. Primeiro zumbi: a forma do corpo primeiro, e depois os treze clipes sobre ele, com a transição entre velocidades.
5. Fechamento: instruções, guia da técnica e o que segue para o plano seguinte.

As fatias 1 e 2 correm em paralelo depois de o formato estar escrito, com um `implementador` cada e arquivos separados. O `revisor-adversarial` entra no fim das fatias 1, 2 e 3.

## Agentes

Quem conduz despacha e integra. O `implementador` faz as ferramentas, o `modelador` faz corpo e movimento em despachos separados, com a ficha de cada um, e o `critico-visual` julga a forma parada. O `critico-de-movimento` só passa a existir se, em clipes com defeito plantado e clipes limpos julgados 3 vezes cada, achar ao menos 80% dos defeitos e acusar no máximo 20% dos limpos. Sem isso, o laço fica com medida e pessoa. O laço nunca para por nota.

## Riscos e parada

- Se a pessoa reprovar o golpe ou a perseguição em palitos depois de 3 rodadas, o plano para: o modo de criar movimento precisa ser refeito antes de existir corpo.
- Se o corpo de 22 ossos não chegar certo à Unity pelo glTF, a saída é um script do jogo montar o clipe a partir de um arquivo nosso; a pessoa é avisada.
- Se 40 cópias estourarem a parte do 1,5 ms, reduzem-se ossos e triângulos; se ainda assim não couber, a pessoa escolhe entre partes rígidas e menos zumbis animados ao mesmo tempo.
- Se a costura e a superfície implícita reprovarem, a pessoa decide entre partes separadas e uma malha-base escrita aqui.

## Andamento

Formato escrito em 2026-12-26, em `modulos/movimento/FORMATO.md`. 

Fatia 1, 2026-12-26: o corpo de prova de 22 ossos chega à Unity com avatar Generic, dois clipes e diferença máxima de 0,04 mm na posição dos ossos, contra o limite de 1 mm; o validador do glTF dá 0 erro. O giro grande entre duas chaves ganha chaves no mesmo arco na exportação, porque a Unity o interpolava de outro jeito (3,90 mm na mão). Com 40 cópias de 22 ossos, num jogo de teste, a animação custa 0,16 ms e a pele 0,12 ms por quadro no processador (mediana, computador de mesa); a sessão do jogo ainda diz que parte do 1,5 ms cabe a elas. A placa de vídeo levou de 1,1 a 2,0 ms com 1.500 triângulos e de 6,0 a 6,4 ms com 5.000, na cena de teste e sem a taxa de quadros forçada, então o corpo fica perto de 1.500 a 2.500 triângulos até medir no jogo.

Fatia 2, 2026-12-26: 17 clipes em palitos passam nos limites do gate. A pessoa aprovou todos na página: "todos os movimentos me parecem bons" e "os golpes todos parecem bons, entram até como variação. Perseguir correndo também estão bons, entram como variação, é, na verdade todos ficaram bons". As variantes de andar arrastado, trote, perseguição e golpe entram todas no primeiro zumbi, como variação, e os hashes aprovados estão em `procedural/movimentos/aprovacao.json`. A queda e o andar de quatro apoios ficam na biblioteca. Nas quedas, o contato que arrasta não tem o desvio medido. O crítico de movimento não passou no ensaio: 16 de 30 defeitos achados (53%, contra 80% pedidos) e 1 de 15 clipes limpos acusado; o agente não é criado, e ficam as medidas, que recusam 7 dos 10 defeitos, e a pessoa ([resultado](../banco-de-provas/corpo-e-movimento-2026-12-26/critico/RESULTADO.md)).

Fatia 3, 2026-12-26: corpo contínuo de 2.236 triângulos, até 2 ossos por vértice, nos perfis neutro e zumbi, e as versões em partes. Nos treze clipes, o pior volume junto de uma junta é 0,71, com um osso auxiliar em cada ombro. A pessoa aprovou as juntas na página, vendo os vincos do braço erguido e as mãos que entram na coxa: "Aprovo os dois".

## Fechamento

Concluído em 2026-12-26, na fatia 3, por decisão da pessoa, que aprovou junto o plano [humanoides com variações](2026-12-26-humanoides-com-variacoes.md) e a mudança deste gate. Cumpridos: os itens 1 a 6 e 9, e do 8 os movimentos em palitos e o corpo. A mistura entre velocidades informa que o pé entra até 53 mm no chão durante a troca, o que o item 3 não limitava.

Passaram para o plano de humanoides, e não foram feitos aqui: a fatia 4, o primeiro zumbi com os treze clipes; o item 7, cujo custo foi medido só num projeto vazio; os treze clipes no corpo final e a visita do zumbi ao jogo, do item 8; e, da fatia 5, as fichas do `modelador`, a ficha em `npm run lugar` e a correção da skill `criar-peca` sobre ossos.

Seguem para um plano de movimento, no backlog: escalada, bater em porta, reação e morte; o corpo de menor altura; e as quedas, cujo contato que arrasta não tem limite.

Devolução ao Cérebro: `docs/modelar/guias/modelar-corpo-com-ossos.md`, com o que as tentativas ensinaram.
