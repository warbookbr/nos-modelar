# Outros corpos com ossos: da ossada ao dragão

**Estado:** rascunho

**Núcleo:** não

**Tipo:** raiz

**Território:** nenhum. Este plano não muda código; ele gera planos filhos, um ativo por vez, e cada um declara o próprio território.

**Responsável:** a IA da sessão escreve e conduz os filhos. A pessoa pediu a linha em 2026-12-29 e autorizou criar e gerir os planos; ela analisa as formas quando quiser.

**Repositório e base:** este repositório, sobre `a2725e7cb`. Irmão do [motor de pessoas](2026-12-26-motor-de-pessoas.md), que vem antes.

## Este plano não se ativa

O primeiro filho a deformar pele só começa com o humano de referência no gerador. O [robô humanoide](../2026-12-29-robo-humanoide.md) é a exceção, por decisão da pessoa, e está ativo desde 2026-12-29. A ossada pode andar ao lado do humano mais detalhado, porque não depende da pele.

## Problema observado

Pedido da pessoa em 2026-12-29: refinar o humano no nível atual, subir de nível, e depois robô humanoide, esqueleto, bípedes e quadrúpedes, reais e de fantasia, em níveis de detalhe diferentes, de maneira organizada e escalável. Um estudo do mesmo dia leu o código com nove agentes, dois propondo sem se ver e dois tentando derrubar. O gerador de tubos já recebe cadeias e seções como dados e não cita osso; o que prende ao humano é a conferência com o esqueleto fixo de 1,80 m, a cabeça, a mão, o molde da imagem e a emenda de tubos, que mede pelos eixos do mundo.

## Resultado

Um corpo novo entra trazendo uma dificuldade só, em pelo menos dois níveis gráficos, pelo mesmo caminho e com as mesmas conferências do humano.

## Invariantes para todos os filhos

- Duas construções: pele por tubos, para o que deforma, e peças presas a ossos, para ossada e robô.
- O robô que a pessoa quer primeiro é o humanoide de laboratório e de fábrica que existe hoje: cerca de 1,30 m, peças duras, um motor por eixo de giro, o ombro e o quadril em motores em sequência, cabos e carcaça à vista, visor no lugar do rosto. O desenho é próprio, sem copiar modelo nem usar marca. O robô pesado de placa grossa vem depois dele. O robô que mede radiação, dos clientes simulados, anda sobre esteiras; para este corpo a primeira entrega de teste é uma versão dele que anda sobre duas pernas, a escrever ao abrir o filho. Dito em 2026-12-29.
- O robô vem completo antes do inimigo cartoon, por decisão da pessoa em 2026-12-29: forma, juntas, movimento, níveis de detalhe e exportação. Ele começa sem esperar o corpo humano entrar no gerador, porque não depende da pele, e por isso passa à frente da ossada e do goblin. O ensaio de peças presas a ossos, da etapa 2, é feito nele. Os números das etapas na tabela ficam como nomes.
- Nível gráfico, estilo de forma, pintura, distância de uso e construção são cinco escolhas separadas. Saber fazer o lobo e saber o estilo caricato não prova o lobo caricato: a combinação nunca testada aparece como não testada.
- Cada corpo com lista de ossos própria é uma família própria, e só ela cita osso ou espécie pelo nome. O goblin tem os ossos da pessoa e entra como ficha dela.
- Uma capacidade só vira ferramenta comum quando dois corpos reais a usam. O código comum só sai da pasta do humano na etapa da ave.
- Palitos parados e andando vêm antes da malha.
- Ficha, esqueleto e clipe aprovados mantêm o sha256. Nada pronto de terceiros entra; fonte publicada entra lida inteira e com a licença conferida.

## Quando um tipo foi aprendido

Cada tipo está em uma de três situações: não existe, primeiro feito ou aprendido. Ele passa a aprendido quando o segundo exemplar sai por uma sessão nova, em até 3 rodadas, sem mudar arquivo `.js` da família e com o primeiro no mesmo sha256. O segundo não pode ser o primeiro esticado: num par lado a lado, o crítico diz o que faz deles dois indivíduos, e uma cópia plantada, o primeiro esticado em 15%, é apontada em 2 de 3 julgamentos. A aceitação da forma é coluna à parte e só muda com as palavras da pessoa. O quadro com as situações é a página gerada que nasce na etapa 2.

## A ordem

| Etapa | Corpo | A novidade | Gate próprio |
|---|---|---|---|
| 1 | goblin, depois ogro, e por último a pessoa cabeçuda de 3 a 4 cabeças de altura | proporção e cabeça, com os mesmos ossos | nenhuma condição com nome de espécie no código; os dois heróis adultos do RPG de celular, um de 3 e outro de 4 cabeças medidas na malha, saem só por ficha e andam e correm com o pé deslizando até 5 mm; se a cabeça não couber nas faixas da ficha, passa para depois da 5 |
| 2 | ossada, low poly e médio | peças presas a ossos | antes, três ossos, duas vértebras e um clipe saem em `.glb` sem mudar núcleo nem esqueleto; depois, a ossada inteira, com todos os ossos da lista e com vão e entrada entre peças medidos em todos os clipes; o robô mantém o sha256 |
| 3 | robô humanoide, dois níveis | placas, folgas e acabamento por lista | os do [plano próprio](../2026-12-29-robo-humanoide.md), feito antes da ossada |
| 4 | ave corredora, low poly e médio | perna de animal | antes, um ensaio descartável de quadrúpede lista o que ainda supõe humano; a separação do código comum vai num envio só dela, com sha256 igual |
| 5 | réptil em pé | cauda | número de dedos e de ossos da cauda é só dado; a cauda não entra na perna nem no chão |
| 6 | lobo, depois cavalo | quatro apoios, escápula e marchas | o cavalo sai mudando dados e casco; um terceiro quadrúpede sai só por ficha |
| 7 | combinações de fantasia | muitas pernas e, por último, asa com membrana | cada criatura declara a novidade e a conta de ossos; a membrana passa antes por ensaio próprio |

A etapa 1 vem depois da proporção variável e dos estilos, fatias 11 e 12 do [corpo por nível](../2026-12-26-corpo-por-nivel.md), porque goblin e ogro precisam de outra altura, outra cabeça e do estilo caricato. O caricato vai de 5,9 a 6,6 cabeças de altura, e por isso a pessoa cabeçuda que o RPG de celular dos clientes simulados pede é desta etapa, e não da fatia 12. A criança de 2,5 cabeças do mesmo pedido espera, porque a pessoa decidiu começar pelos adultos. O humano no nível médio, fatia 6 do mesmo plano, e a ossada andam lado a lado. O nível alto entra por tipo de corpo, depois de a pessoa preferir o médio às cegas.

O que cada etapa ainda tem de escrever, na abertura do filho dela:

| Etapa | Segundo exemplar | O que se escreve ao abrir |
|---|---|---|
| 1 | ogro de 2,40 m, depois do goblin de 1,20 m | faixas de cabeça e orelha, combinadas com o contrato da pessoa, cuja ficha aceita cabeça de até 22% da altura, e 3 cabeças de altura pedem 33%; a classe de movimento de perna curta, com os clipes recalculados; altura e largura contra a porta e o corredor do jogo |
| 2 | a ossada de uma pessoa mais baixa e larga; tirar costelas ou um braço não conta | onde se salva um corpo que não é gente, no menor formato possível, já que a ficha de hoje exige idade e vivo ou zumbi; vão por junta; quanto tempo de CI o corpo pode somar; perguntas sobre ponta sem encaixe, coluna em fila e osso solto |
| 3 | robô pesado, de ombro largo e placa grossa | folga por junta; perguntas sobre placa que flutua e dobra que mostra o interior vazio; colisão e eixo são medida |
| 4 | outra ave, de perna e pescoço diferentes | comparação de 8 com 16 quadros por tira; perguntas sobre dobra para o lado errado, peso fora dos apoios e que animal parece |
| 5 | outro réptil, com outro número de dedos e de ossos da cauda | limite entre cauda, perna e chão |
| 6 | cavalo, e um terceiro só por ficha | fonte da ordem das patas em cada marcha; conta de ossos: o palito tem 20 e, com duas escápulas e mais dois ossos de cauda, chega aos 24 do celular |
| 7 | a mesma combinação com outro animal de base | perguntas sobre a passagem entre os bichos e sobre a membrana da asa |

## Como entra uma criatura

O pedido chega em seis perguntas curtas, e só a primeira é obrigatória. O que ficar em branco usa o padrão entre parênteses.

1. O que é, em uma frase?
2. Que altura tem ao lado de uma pessoa de 1,80 m? (a comum da espécie)
3. Aparece sozinho e de perto, em grupo ou em multidão? (em grupo)
4. A forma é natural, heroica ou caricata? (natural)
5. A pintura é lisa ou pintada, limpa ou suja? (lisa e limpa)
6. O que veste e o que segura? (roupa simples, mãos vazias)

Exemplo: "goblin ladrão; bate no peito; em grupo; caricato; colete e faca". A plataforma é computador, e os movimentos são parado, andar, correr, um golpe, uma reação e uma queda, se o pedido não disser outra coisa. A resposta devolve o que foi entendido, o que foi suposto e o que o gerador ainda não faz, com a etapa que o trará, e não troca pelo parecido em silêncio. Referência de personagem conhecido vira descrição em palavras. A ficha de estilo guarda traços medidos e nunca nome de obra, e o crítico responde com que personagem conhecido a criatura se confundiria.

A prova do gerador são os pedidos de [clientes simulados](../../banco-de-provas/clientes-simulados-2026-12-29/README.md), que a pessoa pediu em 2026-12-29: cenários inventados de jogo, filme e vídeo, para usar em Unity, Unreal ou Blender. A etapa que cada um guia e o modo de corrigir a entrega estão lá. Antes de construir, duas sessões que não se veem traduzem o pedido e chegam às mesmas escolhas, e o que o gerador ainda não faz sai na lista do que falta.

O pedido entendido vira corpo nestes passos:

1. Escrever em uma linha a novidade em relação a um corpo pronto; se forem duas, fazer antes a que traz só uma.
2. Escolher a construção e conferir se a lista de ossos já existe. Osso novo traz a conta contra os tetos: 32 no núcleo, 60 no computador, 30 na web e 24 no celular.
3. Parado e andar em palitos.
4. Família com perfis, faixas, exceções com motivo e perguntas ao crítico, que `npm run lugar` imprime.
5. Conferências gerais em todas as posturas e clipes, com um defeito plantado por medida nova.
6. Crítico que não construiu; cada achado vira medida, opção ou instrução.
7. Low poly, depois o segundo nível, e as tentativas no banco de provas.

## Documentação que cada etapa entrega

A etapa fecha com as tentativas registradas, o dado ou guia atualizado e uma frase dizendo que ferramenta, medida ou instrução mudou. O que um tipo faz mora no `familia.json` dele. A partir da ossada, uma página gerada lista tipos, níveis e o que foi aprovado. O guia de corpo se divide em geral e humano na etapa 4, e uma skill só serve a todas as criaturas a partir da 6. Não se escreve guia, skill nem crítico por espécie.

## Filtro Agent-First

USAR DIRETO o gerador de tubos, o peso por osso do núcleo, o exportador e as medidas de deformação. ENVOLVER a medida de contato entre sólidos para ossada e robô. ADIAR um formato de partes combináveis, até corpos reais o pedirem.

## Incluído

- escrever os filhos, um por vez, e manter esta ordem;
- pedir em `FAMILIAS-DE-OBJETOS.md` a exceção de cada tipo quando o gerador dele existir.

## Excluído

- código de criatura antes do humano de referência, menos o robô;
- pelo em fios, tentáculo, voo, nado, escada e rosto animado;
- subir o teto de 32 ossos antes de um corpo aprovado passar dele; a mão completa da pessoa, que também passa, espera o plano de núcleo citado na fatia 7 do [corpo por nível](../2026-12-26-corpo-por-nivel.md);
- descongelar o robô de montagem mecânica: o robô daqui é personagem de jogo.

## Gate de saída

1. As etapas 1 a 6 fecharam com o próprio gate, ou a pessoa cancelou o que sobrou.
2. Um corpo novo de tipo existente sai só por dados em até 3 rodadas, por uma sessão nova com a skill.
3. A ossada e o primeiro quadrúpede montam na Unity pelo mesmo comando do pacote, sem passo manual. Quem conduz a etapa roda a prova `modulos/pacote-gltf/prova-unity`, que o CI não roda, antes de fechá-la.

## Fatias

1. Este plano escrito, com a ordem.
2. Filho da ossada escrito quando o humano de referência entrar no gerador; os demais, um a um.

## Riscos e parada

- O humano não fecha e tudo espera: com a mesma junta reprovada em três rodadas, as duas melhores versões vão à pessoa, e a ossada anda ao lado.
- São suposições por ensaiar: a ossada sair só com peso por osso, a vértebra dividida entre dois ossos vizinhos e a emenda falhar em membro vertical. Cada uma tem prova na etapa em que decide algo.
- Generalidade antes da hora: se uma opção geral só tiver um uso ao fim da etapa, ela volta para a família.
- Um tipo de corpo que não anda: com a técnica reprovada em três rodadas, a tentativa é registrada, o tipo volta para o fim da fila e o próximo começa.

## Fechamento

Preencher ao concluir ou cancelar.
