# Humanoides com variações: rosto, corpo, roupa, estado e pintura

**Estado:** rascunho

**Núcleo:** sim

**Território:** a declarar ao ativar o plano. Previsto: `procedural/familias/corpo/`, `modulos/textura/`, `modulos/exportador-gltf/`, `tools/corpo/`, `procedural/nucleo/nucleo.js`, `procedural/nucleo/adaptador.js`, `src/autoria/coordenada-de-textura.js` e o banco de provas próprio.

**Responsável:** a IA da sessão conduz, mede e decide o técnico de forma reversível; a pessoa aprova o plano e cada forma.

**Repositório e base:** este repositório; a base é o commit em que o plano for ativado. O consumidor é o Jogo02, em Unity, por glTF.

## Problema observado

O corpo contínuo existe em dois perfis escritos à mão, `neutro` e `zumbi` (commit `453b0c561`, 2026-12-26). O zumbi troca larguras pelo número da seção, então uma mudança no corpo de base desloca as trocas, e fazer um terceiro personagem é copiar e editar. O rosto tem três relevos e faces de cor lisa, e a boca e as órbitas saem como retângulos. A coordenada de textura nasce só da posição, para o tile repetido, e não há como pintar um lugar certo do corpo.

## Resultado

Um personagem é uma ficha curta de escolhas em camadas. A ferramenta sorteia variações dentro de faixas declaradas, recusa as defeituosas e as parecidas demais, mostra o lote numa página e exporta cada escolhido com ossos, movimentos e pintura. O primeiro zumbi e o lote dele saem por esse caminho.

## Decisões da pessoa

Pedido de 2026-12-26: "pra isso eu gostaria oficilizar um plano para humanoide então, para ensinar o projeto a criar variações também, com ferramentas robustas e organizadas". Vem depois da pergunta sobre melhorar o rosto do zumbi e da recomendação de modelar o rosto antes de pintá-lo.

Continuam valendo as do plano de corpo e movimento: corpo contínuo, mão em bloco com polegar e nada pronto de terceiros no produto.

## Relação com o plano de corpo e movimento

Dois planos ativos não dividem território. A proposta é o plano de corpo e movimento fechar na fatia 3, com a junta aprovada, e a fatia 4 dele, o primeiro zumbi com os treze clipes, passar para cá, junto com o item 7 (custo dentro da parte do jogo), a parte do item 8 que trata do zumbi e a visita dele ao jogo. Este plano fica ativo no mesmo envio em que o outro encerra. O movimento novo, como a morte e a escalada, continua num plano próprio.

## Desenho

**Camadas.** A ficha `modelar.humanoide@1` tem uma camada por assunto, e nenhuma lê o interior da outra:

| Camada | O que decide |
|---|---|
| proporção | altura, comprimento de perna, braço e tronco, largura de ombro e quadril; dá o esqueleto |
| compleição | magro, forte, pesado, idade aparente e postura; dá as larguras por região do corpo |
| cabeça | formato do crânio, testa, órbita, nariz, maçã, boca, mandíbula, queixo e orelha |
| cabelo | volume preso à cabeça, barba e calvície |
| roupa | peça por região, com comprimento, folga e barra, como volume do próprio corpo |
| estado | o que aconteceu com a pessoa: vivo, ferido, zumbi; muda as outras camadas e acrescenta ferida e assimetria |
| pintura | tom de pele, olheira, veia, sujeira, sangue e a borda das feridas |

O zumbi deixa de ser um corpo e passa a ser um estado, aplicável a qualquer pessoa da ferramenta. As camadas falam por pontos nomeados do corpo, como `orbita.E` ou `barra-da-camisa`, e nunca pelo número da seção.

**Variação.** A semente sorteia dentro das faixas de um elenco, que é o arquivo com as faixas e as combinações proibidas. O resultado se grava como ficha resolvida, com todos os valores. Mudar o sorteio depois não muda personagem salvo.

**Movimento.** Personagens de mesma proporção usam o mesmo esqueleto e os mesmos clipes. O elenco declara poucos portes, no máximo três no primeiro lote, e o módulo de movimento recalcula os clipes para cada porte. O clipe recalculado passa pelas mesmas medidas, e a pessoa vê um exemplo por porte.

**Pintura.** O gerador do corpo conhece anéis e lados, então dá a cada canto uma coordenada estável na imagem do personagem, com as emendas na nuca, por dentro do braço e por dentro da perna. O pintor trabalha por pontos nomeados e no espaço do corpo, para a mancha atravessar a emenda sem corte. A imagem sai do código, sem arquivo de terceiros. A cor lisa continua disponível para o jogo que não quer imagem.

**Ferramenta.** Um comando, `npm run corpo`, com as ações `ficha`, `sortear`, `medir`, `pagina`, `guardar` e `exportar`. A página mostra o lote lado a lado, parado e em movimento, com o rosto de perto e a marca de gostei e não gostei por camada.

## Filtro Agent-First

ENVOLVER o gerador de tubos, as medidas de deformação e o exportador, que já funcionam. REFATORAR os perfis em camadas e o módulo de textura, que só faz tile repetido. USAR DIRETO o módulo de movimento, a página e o validador do glTF. ADIAR foto como fonte de rosto e roupa em malha separada.

## Incluído

- a ficha, as camadas, os pontos nomeados e a migração dos dois perfis atuais;
- rosto modelado, com órbita, nariz, boca aberta com dentes e mandíbula, em até três níveis de detalhe da cabeça;
- compleição, proporção, cabelo e as roupas camiseta, manga longa, casaco, calça, bermuda, sapato, bota e pé descalço;
- os estados vivo, ferido e zumbi;
- a coordenada de textura declarada pelo gerador, o pintor do corpo e a imagem no glTF;
- sorteio, medida de diferença, elenco e página do lote;
- o primeiro zumbi com os treze clipes aprovados e um lote de variações dele;
- skill de humanoide, ficha em `npm run lugar` e guia da técnica, para outra sessão criar um personagem sem ler o código.

## Excluído

- expressão facial, fala, olho que se move, mandíbula com osso e dedos;
- roupa como malha separada ou pano em movimento, e cabelo em fios;
- criança, quadrúpede e criatura que não anda em duas pernas;
- semelhança com pessoa real, e foto de pessoa real como fonte;
- troca de roupa e desmembramento dentro do jogo;
- movimento novo.

## Gate de saída

Os números são ponto de partida nosso, e a pessoa pode mudá-los ao julgar a fatia 2.

1. Os perfis atuais, reescritos em ficha, dão a mesma malha, com o mesmo sha256.
2. De 200 fichas sorteadas com semente fixa, ao menos 95% passam nas medidas de malha fechada, peso que soma 1, cruzamento 0 em repouso e piso de volume e de seção nos treze clipes; cada recusa diz a camada e o valor.
3. As medidas recusam 10 de 10 defeitos plantados de rosto e corpo, como olho abaixo do nariz, boca fora da mandíbula, roupa que atravessa a pele e personagem repetido.
4. Dois personagens do mesmo lote diferem no mínimo no valor que a fatia 5 fixar, com 20 pares julgados pela pessoa como iguais ou diferentes; a medida concorda com ela em ao menos 80%.
5. O corpo tem de 1.500 a 2.500 triângulos e no máximo 2 ossos por vértice, e a imagem tem no máximo 512 por 512 por personagem.
6. O clipe recalculado para cada porte passa nos limites do plano de movimento: 5 mm de desvio e de entrada do pé.
7. O custo de 40 zumbis com ao menos 8 aparências é medido na Unity e cabe na parte do 1,5 ms por quadro que o jogo reservar.
8. Duas gerações dão o mesmo sha256 no Windows e no CI, inclusive na imagem, e o validador do glTF dá 0 erro.
9. A pessoa aprova o rosto, a pintura, o zumbi e o lote na página, e vê o lote uma vez dentro do jogo.
10. Uma sessão nova, só com a skill, faz um personagem vivo que passa nas medidas, em até 3 rodadas.
11. A decisão Agent-First e a tabela de tentativas estão no banco de provas.

## Fatias

1. **Camadas.** Ficha, pontos nomeados e migração dos dois perfis sem mudar a malha. Estudo curto de como os geradores de personagem conhecidos separam os parâmetros, só para o método.
2. **Rosto.** Três rostos de zumbi e dois de pessoa viva, lado a lado, em forma e cor lisa. A pessoa escolhe a direção.
3. **Pintura.** O rosto e o corpo escolhidos com imagem, comparados à cor lisa, de perto e à distância do jogo. A pessoa escolhe.
4. **Primeiro zumbi.** O personagem escolhido com os treze clipes, na página e no jogo.
5. **Variações.** Proporção, compleição, cabelo, roupa e estado; sorteio, medidas e página; um lote de 12 para a pessoa escolher ao menos 8.
6. **Fechamento.** Custo do lote na Unity, skill, guia, ensaio com a sessão nova e o que volta ao backlog.

A fatia 2 espera a 1. Depois da 2, a coordenada e o pintor da 3 e as camadas da 5 podem correr em paralelo, com arquivos separados. O `revisor-adversarial` entra no fim das fatias 1, 3 e 5.

## Agentes

Quem conduz despacha e integra. O `implementador` faz camadas, pintor e sorteio. O `modelador` faz rosto e roupa por ficha, sem mexer na ferramenta. O `critico-visual` julga rosto e lote parados. Não se cria agente novo antes de um ensaio com defeito plantado mostrar que ele acha ao menos 80% dos defeitos e acusa no máximo 20% dos bons, como no de movimento.

## Riscos e parada

- Se o rosto reprovar em 3 rodadas com os anéis atuais, a cabeça passa a ter malha própria, costurada no pescoço, e a pessoa é avisada do custo.
- Se o jogo não quiser imagem no corpo, a pintura vira cor por vértice, e a fatia 3 mede se ela basta. A sessão do jogo é consultada antes da fatia 3.
- Se 8 aparências custarem mais que a parte do jogo, o lote divide uma imagem só, e depois reduz as malhas distintas.
- Se o sorteio der personagens que a pessoa não distingue, param-se as faixas novas até a medida de diferença concordar com ela.

## Fechamento

Preencher ao concluir ou cancelar.
