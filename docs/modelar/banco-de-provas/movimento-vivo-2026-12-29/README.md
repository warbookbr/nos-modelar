# Movimento de pessoa viva

Provas do plano de movimento de pessoa viva e limites da anatomia, aberto em 2026-12-29.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| cada osso dentro do próprio limite basta para a pose ser humana | conferência contra a anatomia medida, com controle em 9 poses comuns e 44 defeitos plantados | acusa a `queda-a` (25 graus de falta na clavícula, folga de 6), nenhuma pose comum e os 44 defeitos | descartada: os ossos ligados se conferem juntos |
| o ritmo de 2 para 1 entre braço e escápula vale para a nossa clavícula | conversão pela literatura | a clavícula real sobe perto de 10 graus, e a nossa precisa de 15 a 18, porque a ponta dela é o centro da junta do braço | descartada: usa-se a curva própria, marcada como suposição |
| o teto do tornozelo do CDC serve para o pé no chão | os 19 clipes contra 26 graus | 17 acusados, porque o CDC mede sem peso | descartada: falta fonte do pé apoiado lida inteira |
| a `queda-a` se corrige trocando giros nas poses-chave, sem mexer no esqueleto | candidata em `ajustes.json`, com o ombro direito subindo de 0,68 s a 1,38 s e o braço refeito nas mesmas poses, contra a aprovada | a aprovada falta 25 graus na clavícula, a candidata não tem acusação, as medidas de movimento não recusam e o sha256 aprovado não muda | candidata, à espera da pessoa |
| os apoios e as poses das marchas do zumbi servem a uma pessoa viva só trocando os números | `parado-vivo`, `andar-vivo` e `correr-vivo` em `procedural/movimentos/vivos.js`, medidos em palitos e nos quatro corpos salvos | 0 recusas de movimento e 0 acusações de anatomia; andar com 3,1 mm de desvio e 61% de apoio, corrida com 28% de voo; nenhuma junta abaixo do piso | candidatos, à espera da pessoa |
| duas ondas na altura da bacia bastam para o joelho do andar | busca por coordenada contra os ângulos de joelho | o joelho ficava em 26 a 32 graus na resposta à carga e 13 a 23 no meio do apoio; com uma onda de 4 vezes por ciclo, 12 no toque, 24 na carga, 10 no meio e 66 no balanço | adotada a onda a mais; a carga segue acima dos 15 a 20 da literatura porque o esqueleto não tem o osso da ponta do pé |
| os três vivos, só dentro das medidas, são lidos como vivos por quem não os construiu | crítico sem saber qual folha é qual, nota de 0 a 10 | andar lido como vivo com nota 5, corrida com 6 e parado como mecânico com 3; os três passavam em todas as medidas | descartada: as medidas não medem a leitura |
| amplitudes maiores, peso assimétrico e cabeça que olha melhoram a leitura | segunda versão dos três, com as mesmas medidas e nos quatro corpos salvos | 0 recusas e 0 acusações de anatomia; folhas novas ainda sem julgamento | descartada: outro crítico deu 4 ao parado, 6 ao andar e 6 à corrida, lidos como vivos, abaixo do 8 pedido |
| joelhos, braços e peso corrigidos pelos defeitos que o crítico apontou sobem a leitura | terceira versão: no parado a bacia desce em cada pose só o que a perna do peso pede; no andar, busca por coordenada contra os ângulos de joelho; na corrida, braço mais para trás e mais voo | parado com joelho de 6 a 21 graus (antes 15 a 25); andar com 9 a 12 graus na passagem (antes 22 a 25) e 59 no balanço (antes 65); corrida com 32% de voo (antes 28%); 0 recusas e 0 acusações; folhas sem julgamento | candidatos, à espera de outro crítico e da pessoa |
| a leitura do braço erguido no ângulo de frente e trás serve também perto do plano de lado | braço em V com 15 graus atrás do plano lateral, e varredura de grau em grau das direções acima da horizontal | a leitura saltava de cerca de 135 para 196 e recusava o gesto; com a passagem gradual entre 10 e 30 graus fora do plano, nenhuma recusa até 30 graus atrás e nenhum salto de 5 ou mais | descartada: o ângulo no plano só vale perto dele |
| o alvo no ar pode sempre encurtar acima de 98,5% da perna | posição do pé logo antes e logo depois do toque | os dois vivos tocam com a perna acima disso, e o pé saltava 3,1 mm no andar e 4,6 na corrida; com a opção `chegaExata`, 0,00 mm, e o desvio do andar cai de 2,30 para 0,54 mm; a `correr-a` aprovada tem salto de 2,7 mm e fica como está | adotada como opção, para não mudar clipe aprovado |
| o andar vivo e a corrida viva se misturam sem escorregar | o par em `VIZINHAS`, nos nove pesos | 0,94 m/s com o salto e 0,30 sem ele, contra o limite de 0,2; com a corrida saindo do chão a 45 graus (antes 60), 35% de apoio (antes 34) e 7,0 cm de sobe e desce (antes 8,8), 0,18 m/s; o andar não mudou | candidato, à espera da pessoa |

## Números da marcha e fontes

Lidos em 2026-12-29, quase todos pelo resumo que a busca devolve, porque o PMC, o CORE e o Physiopedia recusaram a leitura direta. O que não tem fonte é suposição e está marcado.

| O quê | Adotado | Base |
| --- | --- | --- |
| andar: velocidade | 1,4 m/s | velocidade preferida de 1,1 a 1,65, média citada 1,4 (https://en.wikipedia.org/wiki/Preferred_walking_speed, página lida) |
| andar: cadência e passo | 112 por minuto, 0,75 m | 1,32 m/s, 118 por minuto e passo de 0,67 m em adultos (https://pmc.ncbi.nlm.nih.gov/articles/PMC11194914/table/Tab2, resumo); o passo maior é suposição pela estatura de 1,80 m |
| andar: apoio | 61% do ciclo, 22% em dois pés | 62,7, 60,7 e 58,5% para lento, confortável e rápido (mesma fonte) |
| andar: bacia | sobe e desce 4,7 cm, vai 5,6 cm de lado | cerca de 5 cm e 6 cm (https://ouhsc.edu/bserdac/dthompso/web/gait/knmatics/gait.htm, página lida); os valores são a busca contra o joelho e a leitura |
| andar: bacia e tórax | bacia 7 graus para cada lado, tórax 6 ao contrário, queda de 5,5 para o lado no ar | a oposição quase completa a 1,5 m/s vem de revisão (https://pmc.ncbi.nlm.nih.gov/articles/PMC7877281, resumo); as amplitudes são suposição, aumentadas depois do crítico |
| andar: braços | braço 55 graus de ida e volta no mundo, cotovelo de 10 a 46 | a literatura dá ombro 20 a 25 e cotovelo 15 a 30 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6935151, resumo de busca, atribuição não conferida); o valor acima dela é escolha de leitura, porque o crítico viu os braços parados |
| andar: joelho e pé | ver a tabela de tentativas; toque pelo calcanhar a 23 graus, saída pela ponta a 59; medido: joelho 13 no toque, 23 na carga, 9 a 12 na passagem, 59 no balanço | suposição, de memória de livro de marcha (joelho perto de 0 no toque, 15 a 20 na carga, 60 no balanço) |
| correr: velocidade, cadência, voo | 3,0 m/s, 164 por minuto, 35% de apoio e 30% do ciclo em voo | média de 164 em 860 corredores amadores (https://doi.org/10.1177/23259671231204629, resumo); voo menor que o apoio entre 7 e 20 km/h (https://www.tandfonline.com/doi/pdf/10.1080/14763141.2021.1873411, resumo); 3 m/s e 35% são suposição, o segundo acertado pela mistura com o andar |
| correr: tronco | bacia 8 graus e tórax mais 4 à frente, torção do tórax de 15 graus | 5 a 7,5 graus entre 12 e 20 km/h (Preece 2016, citado em resumo de busca); o excesso e a torção são suposição |
| correr: joelho e braço | joelho 47 no apoio e 112 no ar, cotovelo de 78 a 102, braço de 61 atrás a 15 à frente | até 125 no ar (https://www.physio-pedia.com/Running_Biomechanics, resumo); o apoio e o cotovelo são suposição |
| correr: toque | pelo calcanhar, leve, a 6 graus, saída a 45, com a bacia subindo e descendo 7,0 cm | suposição |
| parado | ciclo de 8 s: duas respirações, o peso vai 6 cm para cada lado, a bacia cai até 5,5 graus, a perna do peso fica quase estendida, o pé direito fica à frente e mais aberto e a cabeça olha para os dois lados | suposição |

## O que espera a pessoa

`parado-vivo`, `andar-vivo` e `correr-vivo`, sem aprovação. Ver com `npm run movimento -- pagina parado-vivo andar-vivo correr-vivo`, que grava `tmp/movimento/palitos.html`. A `queda-a` candidata se vê com `npm run movimento -- pagina queda-a --candidatos`.

Nos corpos salvos, a corrida viva faz a canela entrar até 29 mm na coxa, como a `correr-a` aprovada, e na `pessoa-1` o braço entra 13 mm no peito parado e 6 mm no andar, o que impede juntar mais os braços ao corpo. O esqueleto não tem ossos de dedo, e a mão fica sempre aberta. A passagem do andar vivo para a corrida viva passa, com 0,18 m/s; no meio dela a ponta do pé entra 23 mm no chão, o que a medida só informa. A passagem do parado para o andar não tem medida, porque o parado não é ciclo.
