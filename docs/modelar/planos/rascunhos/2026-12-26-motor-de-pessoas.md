# Motor de pessoas: plano-raiz do corpo, esqueleto, roupa e pacote

**Estado:** rascunho

**Núcleo:** não

**Tipo:** raiz

**Território:** nenhum. Este plano não muda código; ele gera os planos filhos, e cada um declara o próprio território ao ser ativado.

**Responsável:** a pessoa aprova este plano, a ordem e cada forma; a IA da sessão escreve os filhos, conduz e decide o técnico de forma reversível.

**Repositório e base:** este repositório, sobre `72bcb6dc9`. O consumidor é o Jogo02, em Unity, por glTF.

## Este plano não se ativa

Ele fecha quando os filhos fecharem, ou é cancelado se a pessoa desistir da linha. A aprovação dele autoriza escrever os filhos e ativar os que ela aprovar pelo nome.

## Problema observado

Pedido da pessoa em 2026-12-26: um motor que gere esqueleto e pessoa de qualquer estatura e nível de detalhe, começando pelo low poly, com o rig proporcional ao detalhe; em paralelo um gerador de roupa, depois acessórios e armadura; e um módulo de exportação que adeque o pacote inteiro.

As medidas abaixo são de 2026-12-26 sobre `874616807`, das [cinco análises](../../banco-de-provas/motor-de-pessoas-2026-12-26/README.md) guardadas no banco de provas.

- O porte é um só, 1,80 m. A 95% da altura, 6 dos 13 clipes são recusados, porque o passo está descrito em metros. Com o passo proporcional à perna, um protótipo em palitos passou nos 13 clipes em uma adulta de 1,55 m, em crianças e num gigante de 3 m. As quedas falham fora da proporção adulta.
- A compleição chega a um índice de massa estimado de 25, e a média dos homens adultos nos EUA é 29. Faltam barriga, busto e glúteo como formas.
- De 48 zumbis de largura sorteada, 27 passam nas poses e nos 13 clipes. `corpo -- guardar` não confere clipes e aceita os outros.
- A malha de hoje, subdividida uma vez, dá 11.032 triângulos sem cruzamento em repouso, e no golpe o ombro cai para 0,56 do volume, abaixo do piso de 0,70. Serve de ponto de partida do nível médio, com o ombro por corrigir, e alisar não acrescenta anatomia.
- Os clipes são 510 dos 712 KB do Zumbi B e se repetem em cada personagem. Com um material no lugar de 16, as chamadas de desenho de 40 cópias caem de 3.172 para 202; o corpo com imagem, de `04b7316ca`, já sai assim.
- A roupa é troca de cor sobre larguras fixas de manga e de calça, e não existe corpo sem roupa para vestir. Num protótipo com uma pessoa, uma casca de camisa com a pele coberta retirada deixa 0,01% dos pontos entrando no corpo, e a de calça, de 0,20 a 0,87%. O casaco aberto na corrida mostra pele em cerca de 1% da imagem do pano, com a perna recuada 15 mm sob ele.

## Resultado

Uma pessoa sai de uma ficha com medidas, nível, estilo, estado e roupa. Ela recebe o esqueleto e os clipes da classe dela, passa pelas mesmas medidas em todas as posturas de prova e chega ao jogo num pacote conferido.

## Invariantes para todos os filhos

- O núcleo não conhece pessoa, roupa nem osso. Ganha só operação geral.
- Roupa, acessório e pacote leem a superfície publicada do corpo e nunca citam tubo, anel ou número de face. Um gate recusa a importação de arquivo interno de `familias/corpo/`.
- Personagem salvo e aprovado não muda. A forma do Zumbi B, o esqueleto de 1,80 m e os clipes aprovados ao fim da fatia 5 do plano de humanoides guardam o sha256 com os valores de base.
- Nível de detalhe, estilo de forma e pintura são escolhas separadas. O nível muda malha, ossos e tamanho da imagem; o estilo muda medidas, e a tabela dele está na fatia 12 do [corpo por nível](../2026-12-26-corpo-por-nivel.md); a pintura muda cor e desgaste, e nunca a malha.
- Nada pronto de terceiros no produto. De fonte pública entram só médias, desvios e correlações, com a licença conferida e citada.
- Não há parâmetro nem rótulo de etnia, nem entrada de foto ou nome de pessoa real.
- Corpo infantil só existe vestido, sem detalhe anatômico e sem ferida.
- Forma e movimento novos são da pessoa. A aprovação é por lote e por assunto, e individual para quem vai ao jogo.
- B, C, D e G não ampliam faixa nem opção enquanto menos de 90% do sorteio passar em corpo e movimento; quando há roupa, a conta a inclui. Hoje passam 56%, e por isso a primeira fatia do C é essa correção.

## O contrato entre as partes

| Formato | Dono | O que diz |
|---|---|---|
| `modelar.humanoide@2` | A | a ficha: porte e compleição em medidas, nível, estilo, camadas com versão própria, roupa e acessório por referência com sha256 |
| `modelar.lugar@1` | A | um ponto do esqueleto com direção; o corpo responde onde está a pele ali |
| `modelar.superficie-do-corpo@1` | A | a superfície de um corpo ou de uma peça já vestida: pesos, zonas, lugares, coordenada de imagem por canto e buracos nomeados; não se salva, salvo os corpos de prova |
| `modelar.roupa@1` | D | a peça, o que cobre, as folgas, as barras e a ordem de vestir |
| `modelar.pacote@1` | E | o manifesto dos arquivos entregues |

A ficha antiga continua aceita, com migração que dá o mesmo sha256 nas quatro fichas salvas; a roupa de hoje vira o modo `pintada`. A ficha nova só é escrita depois da pintura do plano de humanoides, que ainda muda a antiga.

## Os planos que este gera

| Plano | O que entrega para ver | Território provável | Quando |
|---|---|---|---|
| A. Contrato e lote de prova | três corpos com os lugares marcados; página em que a pessoa responde um lote de 12 de uma vez | `procedural/humanoide/`, `tools/humanoide/`, `tools/fixtures/humanoide/` | agora, ao lado do plano de humanoides |
| E. Pacote | Zumbi B e pessoa numa pasta, com movimentos comuns, montados na Unity por script | `modulos/pacote-gltf/`, `tools/pacote/` | agora |
| C. Corpo e rosto por nível | corpo sem roupa e golpe sem ombro amassado em 90% do sorteio; depois o humano de referência, outras alturas, estilos, magro, médio, pesado e forte, 24 pessoas sorteadas, nível mínimo e médio | `procedural/familias/corpo/`, `tools/corpo/` | quando o plano de humanoides fechar |
| B. Estatura e movimento | pessoa viva parada, andando e correndo; palitos de 1,50 a 1,95 m andando e golpeando | `procedural/movimentos/`, `modulos/movimento/`, `tools/movimento/` | junto com o C, que põe a pele nas alturas |
| D. Roupa | oito peças, de camiseta a jaleco aberto e saia, vestidas em três corpos, andando e correndo | `procedural/familias/roupa/`, `tools/roupa/` | depois da primeira fatia do C |
| F. Tecido | os tecidos vistos de perto, com trama e dobra, e a roupa suja, gasta e molhada | `modulos/textura/` | depois da primeira peça do D |
| G. Acessórios, armadura e troca no jogo | mochila, cinto, capacete e colete presos ao corpo; peça trocada na Unity; armadura em seguida | `procedural/familias/acessorio-de-corpo/` | depois do D |
| H. Nível alto | um rosto, uma mão com dedos e um torso com músculo | o do C | só quando a pessoa preferir o nível médio ao low poly em comparação às cegas |
| I. Combate | inimigo que acerta, apanha e cai: áreas de acerto por osso, reação leve e forte de frente, alcance e fim do perigo de cada golpe, passagens de correr para golpe e de golpe para queda, ponto de encaixe na mão, boneco solto, morte fora das proporções do adulto | `procedural/movimentos/`, `modulos/movimento/`, `tools/movimento/` | escrito quando o plano de movimento de pessoa viva fechar e o jogo tiver respondido às perguntas do plano do pacote |

O plano de humanoides termina no primeiro zumbi com os 13 clipes, a fatia 5. Antes disso a conferência de `guardar` passa a incluir os clipes, na própria fatia 5, que já mexe no golpe.

A ordem tem três tempos. Agora: o plano de humanoides termina, com A e E ao lado. Depois: C e B juntos, com a primeira fatia do C antes de tudo o que veste ou alarga o corpo. Em seguida: D, ao lado do resto do C, e depois F, G e H. O I anda ao lado, no território que o B desocupar. No máximo três planos constroem ao mesmo tempo, cada um com um agente no próprio território, e quem conduz junta e faz um envio só.

## O que muda no plano de humanoides

A aprovação deste plano encerra aquele na fatia 5. Os itens do gate dele que ficam por cumprir têm dono novo:

| Item | Dono novo |
|---|---|
| 200 fichas sorteadas com 95% de aprovação, e compleição | C |
| medida de semelhança julgada em 20 pares | C |
| porte maior e clipe recalculado | B, na faixa de 1,50 a 1,95 m; a perna de outra proporção, com clipe recalculado, é da etapa 1 de [outros corpos com ossos](2026-12-29-outros-corpos-com-ossos.md) |
| roupas novas | D |
| lote julgado pela pessoa e visto no jogo | A dá a página; C, o lote |
| custo de 40 personagens distintos na Unity | E mede com os que houver; C repete com o lote |
| skill, guia e ensaio com sessão nova | C |

Partes do pedido que cruzam planos também têm dono: ossos proporcionais ao detalhe, C; colisores, boneco solto e morte fora das proporções do adulto, I; ferida que rasga a roupa, com o buraco declarado pelo D e pedido pela ferida no C; troca de roupa no jogo, G.

Reação de costas e de lado, levantar, arma de duas mãos e desmembramento ficam fora do I até um inimigo pronto os pedir. O gate do I inclui o golpe reconhecido até 0,30 s em 4 de 5 folhas misturadas com parado e andar, vistas da câmera do jogo, e uma área de acerto trocada que é recusada.

## O que se promete por nível

| Nível | Triângulos | Situação |
|---|---|---|
| mínimo | 300 a 800 | novo, para multidão e celular |
| low poly | 1.400 a 3.500 | o de hoje |
| médio | 7.000 a 14.000 | o protótipo falha no ombro durante o golpe; precisa de correção e de ossos auxiliares |
| alto | 25.000 a 50.000 | possível como pessoa estilizada; pede dedos, olho e boca próprios e muitas rodadas de olhar |
| realista | acima de 80.000 | sem promessa; pessoa que passe por foto de perto não sai só de código com o que sabemos hoje |

## Ferramentas novas

| Ferramenta | Serve para | Plano |
|---|---|---|
| Posturas de prova | escolher os poucos quadros que acham os defeitos: 5 de 514 acharam as 25 recusas numa amostra | A |
| Página do lote | gostei e não gostei por assunto, gravado em arquivo, com régua de altura, giro completo e antes e depois | A |
| Provador | cada roupa em cada corpo de prova e postura, com a pior foto | D |
| Comparar pacotes | dizer o que mudou entre versões e se quebra o jogo | E |
| Medida de semelhança | recusar pessoas parecidas demais no sorteio | C |
| Criador com controles | a pessoa mexe e vê na hora, com a recusa ao lado do controle | C, no fim |

## Agentes

O `implementador` constrói, o `modelador` faz pessoas e roupas só por ficha, e o `revisor-adversarial` tenta quebrar cada fatia de contrato, núcleo ou formato. O que a medida acusa não vai ao crítico; ele diz o que a imagem mostra, e a pessoa aprova a forma.

Há um crítico de corpo só, sem agente por espécie, e as perguntas de cada tipo moram no `familia.json` dele. Ele passa por exame antes de existir: 10 imagens com um defeito e 10 boas, em três julgamentos separados. Tem de achar ao menos 80% dos defeitos, acusar no máximo 20% das boas e achar ao menos 2 defeitos que nenhuma medida acha, e um crítico de controle que sempre responde que há defeito tem de ser reprovado pela mesma conta. As perguntas são ajustadas com outros casos, que não entram nela. A imagem boa só entra depois de passar em todas as medidas e por um olhar independente, porque a `queda-a` entrou como limpa no [ensaio de 2026-12-26](../../banco-de-provas/corpo-e-movimento-2026-12-26/critico/RESULTADO.md) e depois foi acusada. Cada tipo novo de corpo examina de 4 a 6 defeitos próprios, e a troca do modelo repete só o exame do corpo parado.

O pedido ao crítico sai de ferramenta, com nomes neutros e ordem sorteada. Ele diz o que foi decidido como caráter, por exemplo que os ossos da ossada não se tocam. Não diz o nome do clipe, o que mudou, qual versão é a nova, o que a medida acusou nem que há defeito plantado. A resposta é gravada ao lado do que a pessoa disser no lote, por assunto, e três discordâncias num assunto tiram o crítico dele até novo exame. O laço para por falta de defeito ou em três rodadas, nunca pela nota. Roupa atravessando o corpo é conferida por medida.

## Filtro Agent-First

ENVOLVER o gerador de corpo, o módulo de movimento, a geração de casca e o exportador, que funcionam. REFATORAR a ficha, para que nível, estilo e medidas sejam campos e a roupa entre por referência. USAR DIRETO a subdivisão com vinco, o validador do glTF e as medidas de deformação. ADIAR peso automático para malha qualquer, até a patente do método em voxel ser conferida, e FBX, que o consumidor não pede.

## Incluído

- escrever os filhos, cada um com território, gate, fatias e parada;
- manter este painel: ordem, dependências e decisões da pessoa;
- ampliar em `FAMILIAS-DE-OBJETOS.md` a exceção de personagens para os filhos aprovados.

## Excluído

- implementação neste plano;
- expressão facial, fala e cabelo em fios;
- robô, ossada, criatura e animal, que têm raiz própria em [outros corpos com ossos](2026-12-29-outros-corpos-com-ossos.md);
- simulação de pano ao vivo dentro do jogo, que é do consumidor.

## Decisões da pessoa

Aprovadas em 2026-12-26: "Aprovo o plano", em resposta ao resumo que trazia as recomendações abaixo. O item 7 volta a ela com as duas versões do casaco à vista.

1. Terminar o plano atual no primeiro zumbi e seguir com variações e roupa nos planos novos.
2. Subir de nível de detalhe só quando ela preferir o seguinte às cegas.
3. Adultos de 1,50 a 1,95 m primeiro; criança depois, viva e vestida, e criança zumbi só com decisão expressa dela.
4. Aprovar por lote e por assunto, com aprovação individual para quem vai ao jogo.
5. Computador como primeira plataforma, com o celular medido desde já e sem promessa.
6. Roupa fundida ao corpo na multidão e trocável só no jogador e nos principais.
7. Na multidão, aceitar que o casaco aberto acompanhe a perna um pouco como borracha, com caimento melhor só em personagem de perto. Decide vendo as duas versões na fatia 3 do D.
8. Começar por moletom, blazer aberto, jaleco, bermuda e saia, que mudam mais a silhueta.

Ficam para o filho que as usa: velocidade em outras estaturas (B), morte fora das proporções do adulto (I), licença gravada no pacote (E) e máquinas a mais no CI.

## Gate de saída

1. Os planos A a G e o I fecharam com o próprio gate, ou a pessoa cancelou o que sobrou.
2. Um lote de 24 pessoas vestidas, de estaturas e compleições diferentes, passa em 95% das fichas sorteadas e tem ao menos 20 aprovadas por ela.
3. Uma sessão nova, só com a skill, faz uma pessoa vestida e exportada em até 3 rodadas.
4. 40 personagens distintos rodam no jogo dentro do tempo que ele reservar.

## Fatias

1. Aprovação deste plano e das decisões.
2. Planos A e E ativados, ao lado do fim do plano de humanoides.
3. Planos C e B escritos, e o D recalibrado, com o que A ensinou.
4. Planos F, G, I e, se for o caso, H.

## Riscos e parada

- O contrato não segura: na segunda mudança de versão dentro do mesmo plano, as frentes param e o contrato é refeito.
- A pessoa vira a fila: com mais de três itens esperando por ela, nada novo é mostrado antes de juntar em lote.
- Muita ferramenta e nenhum personagem: depois de duas fatias seguidas sem personagem novo na página, a fatia seguinte é personagem no jogo.
- Mais triângulo com a mesma forma pobre: se ela não preferir o nível maior às cegas, o trabalho fica no nível anterior.
- O movimento adaptado passa na medida e parece errado: a classe reprovada em três rodadas ganha descrição própria.

## Fechamento

Preencher ao concluir ou cancelar.
