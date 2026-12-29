# Humanoides com variações: rosto, corpo, roupa, estado e pintura

**Estado:** concluído

**Núcleo:** sim

**Território:** `procedural/familias/corpo/`, `procedural/movimentos/`, `modulos/movimento/`, `modulos/textura/`, `modulos/exportador-gltf/`, `tools/corpo/`, `tools/movimento/`, `tools/cerebro/lugar.mjs`, `procedural/nucleo/nucleo.js`, `procedural/nucleo/adaptador.js`, `procedural/nucleo/animacao.js`, `src/autoria/coordenada-de-textura.js`, `src/autoria/material-da-receita.js`, `src/autoria/adaptar-three.js`, `src/bancada/sessao/trocar-materiais.js`, `.claude/skills/criar-humanoide/`, `.claude/skills/criar-peca/`, `.claude/agents/modelador.md`, `docs/modelar/banco-de-provas/humanoides-2026-12-26/`, `docs/modelar/guias/modelar-corpo-com-ossos.md`

**Responsável:** a IA da sessão conduz, mede e decide o técnico de forma reversível; a pessoa aprova o plano e cada forma. Aprovado e ativado pela pessoa em 2026-12-26: "Aprovo os dois", em resposta à pergunta sobre as juntas do corpo e o plano de humanoides com a passagem do zumbi para ele.

**Repositório e base:** este repositório; a base é `074c8a1b3`. O consumidor é o Jogo02, em Unity, por glTF.

## Problema observado

O corpo contínuo existe em dois perfis escritos à mão, `neutro` e `zumbi` (commit `453b0c561`, 2026-12-26). O zumbi troca larguras pelo número da seção, então uma mudança no corpo de base desloca as trocas, e fazer um terceiro personagem é copiar e editar. A cabeça tem cerca de 270 dos 2.236 triângulos, e na altura dos olhos cada lado do anel mede perto de 30 mm, então um olho é um quadrado só. Aumentar os lados aumenta o corpo inteiro: 32 lados levam o total a 3.884 triângulos. A coordenada de textura nasce só da posição, para o tile repetido, e o glTF não leva imagem de cor.

As medidas deste plano são de 2026-12-26, sobre a cópia de trabalho posterior ao commit `453b0c561`, na revisão adversária do rascunho.

## Resultado

Um personagem é uma ficha curta de escolhas em camadas. A ferramenta sorteia variações dentro de faixas declaradas, recusa as defeituosas e as parecidas demais, mostra o lote numa página e exporta cada escolhido com ossos, movimentos e pintura. O primeiro zumbi e o lote dele saem por esse caminho.

## Decisões da pessoa

Pedido de 2026-12-26: "pra isso eu gostaria oficilizar um plano para humanoide então, para ensinar o projeto a criar variações também, com ferramentas robustas e organizadas". Vem depois da pergunta sobre melhorar o rosto do zumbi e da recomendação de modelar o rosto antes de pintá-lo.

O estilo é o do jogo, decisão D-035 da pessoa, informada pela sessão de lá em 2026-12-26: visual cartoon limpo, massas grandes de cor, três a quatro tons por material, sem detalhe miúdo. A mesma sessão informou que imagem pintada por código é aceita, que o zumbi chega a cerca de 1 m da câmera e é visto até 25 m, e que estão em aberto a parte do 1,5 ms que cabe à animação, o tamanho da imagem, as 8 aparências e a troca de malha por distância. O golpe dura 1,55 s e o zumbi ataca a cada 1,2 s: a fatia 5 encurta a volta ou deixa o jogo misturar, e a pessoa vê. Nela também se afastam os braços nos seis clipes em que a mão entra na coxa, na perna ou na outra mão, com antes e depois, porque mudam clipes aprovados.

Continuam valendo as do plano de corpo e movimento: corpo contínuo, mão em bloco com polegar e nada pronto de terceiros no produto.

Em 2026-12-26 a pessoa aprovou o [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md): "Aprovo o plano". Este plano termina na fatia 5, com o primeiro zumbi nos treze clipes. As fatias 6 e 7 e os itens 2, 4, 6, 7 e 10 do gate, com a parte do lote do item 9, passam aos planos que ele lista. A fatia 5 ganha a conferência dos treze clipes em `corpo -- guardar`, que hoje aceita personagem que falha no golpe.

## Relação com o plano de corpo e movimento

Dois planos ativos não dividem território. O plano de corpo e movimento fechou na fatia 3, com a junta aprovada, e este ficou ativo no mesmo envio. Passaram para cá, e o Fechamento de lá os lista: a fatia 4, o primeiro zumbi com os treze clipes; o item 7, o custo dentro da parte do jogo; a parte do item 8 que trata do zumbi e da visita ao jogo; e, da fatia 5, o guia, as fichas do `modelador`, a ficha em `npm run lugar` e a correção da skill `criar-peca`.

"Criaturas e personagens" está na fase posterior de `FAMILIAS-DE-OBJETOS.md`. A aprovação deste plano a antecipa também para o que ele inclui.

## Desenho

**Camadas.** A ficha `modelar.humanoide@1` tem uma camada por assunto, aplicadas na ordem da tabela:

| Camada | O que decide |
|---|---|
| porte | escolhe um esqueleto da lista de portes; não sorteia comprimento |
| compleição | magro, forte ou pesado; dá as larguras por região do corpo |
| cabeça | formato do crânio, testa, órbita, nariz, maçã, boca, mandíbula, queixo e orelha |
| cabelo | volume preso à cabeça |
| roupa | peça por região, com comprimento, folga e barra, como volume do próprio corpo |
| estado | vivo ou zumbi; soma ou multiplica só os campos que declara, e acrescenta ferida e assimetria |
| pintura | tom de pele, olheira, veia, sujeira, sangue e a borda das feridas |

O zumbi deixa de ser um corpo e passa a ser um estado, aplicável a qualquer pessoa da ferramenta. As camadas se referem ao corpo por pontos nomeados do corpo, como `orbita.E` ou `barra-da-camisa`, e nunca pelo número da seção.

**Variação.** A semente sorteia dentro das faixas de um elenco, que é o arquivo com as faixas e as combinações proibidas. O resultado se grava como ficha resolvida, com todos os valores. Mudar o sorteio depois não muda personagem salvo. As fichas salvas moram em `procedural/familias/corpo/personagens/`, com o sha256 da malha e da imagem, e a conferência acusa quando uma mudança no gerador altera um personagem aprovado. Campo desconhecido é recusado, e a versão do formato tem migração.

**Cabeça.** Malha própria, costurada no pescoço, com mais lados que o corpo e laços em volta do olho e da boca. O corpo guarda os anéis dele, e a versão de longe usa a cabeça simples.

**Movimento.** Personagens do mesmo porte usam o mesmo esqueleto e os mesmos clipes, exportados uma vez por porte, porque os treze clipes são cerca de 465 dos 613 KB do arquivo. O primeiro plano tem o porte de 1,80 m e um maior, até 5%, que recalcula os treze clipes sem recusa. O corpo 5% menor tem 6 dos 13 clipes recusados, e 10% menor, 10; corrigir isso é reajustar passo e altura da bacia, trabalho do plano de movimento seguinte.

**Pintura.** O canto da face passa a aceitar uma coordenada de imagem, do núcleo à bancada e ao glTF, e o material aceita imagem de cor. O gerador do corpo dá essa coordenada pelos anéis e lados, com emendas na nuca, no ombro, na virilha, por dentro do braço e da perna, no polegar, na ponta da mão e na sola. Ao menos um terço da imagem é da cabeça. O pintor trabalha por pontos nomeados e no espaço do corpo, para a mancha atravessar a emenda sem corte. A imagem sai do código, sem arquivo de terceiros, e a cor lisa continua disponível.

**Ferramenta.** O comando `npm run corpo`, que já tem `medir`, `exportar`, `imagens` e `pagina`, ganha `ficha`, `sortear`, `guardar` e `conferir`. A página mostra o lote lado a lado, parado e em movimento, com o rosto de perto e a marca de gostei e não gostei por camada.

## Filtro Agent-First

ENVOLVER o gerador de tubos, as medidas de deformação e o exportador, que já funcionam. REFATORAR os perfis em camadas e o módulo de textura, que só faz tile repetido. USAR DIRETO o módulo de movimento, a página e o validador do glTF. ADIAR foto como fonte de rosto e roupa em malha separada.

## Incluído

- a cabeça com malha própria: órbita, nariz, boca aberta com dentes, mandíbula e orelha;
- a ficha, as camadas, os pontos nomeados e a passagem dos dois perfis atuais para elas;
- três compleições, um cabelo e três roupas: camiseta, manga longa e casaco, sobre calça e sapato;
- os estados vivo e zumbi;
- a coordenada por canto, a imagem de cor no glTF e o pintor do corpo;
- sorteio, elenco, medida de diferença e página do lote;
- o primeiro zumbi com os treze clipes aprovados e um lote de variações dele;
- skill de humanoide, ficha em `npm run lugar` e guia da técnica, para outra sessão criar um personagem sem ler o código.

## Excluído

- expressão facial, fala, olho que se move, mandíbula com osso e dedos;
- roupa como malha separada ou pano em movimento, e cabelo em fios;
- pessoa mais baixa que o porte de base, criança, quadrúpede e criatura que não anda em duas pernas;
- semelhança com pessoa real, e foto de pessoa real como fonte;
- troca de roupa e desmembramento dentro do jogo;
- barba, calvície, outras roupas, estado ferido e movimento novo, que entram depois como dados ou plano próprio.

## Gate de saída

Os números são ponto de partida nosso, e a pessoa pode mudá-los ao julgar a fatia 2.

1. O corpo neutro reescrito em ficha dá a mesma malha: mesmo sha256 de vértices, faces e pesos. A malha do corpo do zumbi, sem a cabeça, difere no máximo 5 mm da aprovada, e a pessoa a vê de novo.
2. 200 fichas sorteadas com semente fixa são medidas em repouso e nos 3 piores clipes, e 12 delas nos 13 clipes: ao menos 95% passam em malha fechada, peso que soma 1, cruzamento 0 em repouso e piso de volume e de seção. As faixas cobrem no mínimo de 0,85 a 1,20 da largura de cada região, e cada recusa diz a camada e o valor.
3. As medidas recusam 10 de 10 defeitos plantados de rosto e corpo, como olho abaixo do nariz, boca fora da mandíbula, roupa que atravessa a pele e personagem repetido.
4. A pessoa julga 20 pares, 10 iguais e 10 diferentes, e a medida de diferença concorda com ela em ao menos 80% de cada grupo.
5. O corpo tem até 3.500 triângulos de perto, com até 1.300 na cabeça, e até 2.000 de longe, com no máximo 2 ossos por vértice, e a imagem tem no máximo 512 por 512 por personagem.
6. O clipe recalculado para o porte maior passa nos limites do plano de movimento, 5 mm de desvio e de entrada do pé, e nenhuma ficha afunda parte do corpo em outra mais de 10 mm além do corpo de base.
7. O custo de 40 zumbis com 8 malhas e 8 imagens, 1 material por personagem, é medido na Unity no processador e na placa de vídeo, e cabe na parte que o jogo reservar. Esse número é pedido à sessão do jogo antes da fatia 1.
8. Duas gerações dão o mesmo sha256 no Windows e no CI, inclusive nos pontos da imagem, e o validador do glTF dá 0 erro.
9. A pessoa aprova o rosto, a pintura, o zumbi e o lote na página, e vê o lote uma vez dentro do jogo.
10. Uma sessão nova, só com a skill, faz um personagem vivo que passa nas medidas em até 3 rodadas, e a pessoa aprova a forma.
11. A decisão Agent-First e a tabela de tentativas estão no banco de provas.

## Fatias

1. **Rosto.** A cabeça com malha própria no zumbi de hoje, em cor lisa: três rostos de zumbi e dois de pessoa viva, lado a lado. A pessoa escolhe a direção.
2. **Ficha e camadas.** Só as que o rosto e o zumbi usam, com pontos nomeados e a passagem dos dois perfis. Estudo curto de como os geradores de personagem conhecidos separam os parâmetros, só para o método.
3. **Imagem no corpo.** A coordenada por canto e a imagem de cor, provadas com um xadrez no corpo, na bancada e na Unity.
4. **Pintura.** O rosto e o corpo escolhidos com imagem, comparados à cor lisa, de perto e à distância do jogo. A pessoa escolhe.
5. **Primeiro zumbi.** O personagem escolhido com os treze clipes, na página e no jogo.
6. **Variações.** Porte, compleição e roupa; sorteio, medidas e página; um lote de 12 para a pessoa escolher ao menos 8.
7. **Fechamento.** Custo do lote na Unity, skill, guia, ensaio com a sessão nova e o que volta ao backlog.

As fatias vão uma de cada vez, porque quase todas mudam o gerador do corpo. O `revisor-adversarial` entra no fim das fatias 2, 3 e 6.

## Agentes

Quem conduz despacha e integra. O `implementador` faz camadas, pintor e sorteio. O `modelador` faz rosto e roupa por ficha, sem mexer na ferramenta. O `critico-visual` julga rosto e lote parados. Não se cria agente novo antes de um ensaio com defeito plantado mostrar que ele acha ao menos 80% dos defeitos e acusa no máximo 20% dos bons, como no de movimento.

## Riscos e parada

- Se o rosto reprovar em 3 rodadas, o trabalho para e a pessoa decide entre um estilo mais simples de rosto e um desenho de referência dela.
- Se o jogo não quiser imagem no corpo, a pintura vira cor por vértice, e a fatia 4 mede se ela basta. A sessão do jogo é consultada antes da fatia 3.
- Se 8 aparências custarem mais que a parte do jogo, o lote divide uma imagem só, e depois reduz as malhas distintas. Os 40 corpos de teste com 5.000 triângulos custaram cerca de 6 ms de placa de vídeo, e com 1.500, até 2 ms.
- Se o sorteio der personagens que a pessoa não distingue, param-se as faixas novas até a medida de diferença concordar com ela.

## Andamento

Fatia 1, 2026-12-26: três rostos de zumbi e dois de pessoa viva, com cabeça de malha própria de 744 a 944 triângulos, mostrados lado a lado. A pessoa escolheu a direção: "Quero o Zumbi B", o de mandíbula caída e torta, olho quase fechado e osso à mostra na testa. Antes de a fatia fechar, a cabeça entra na família com o cabelo, a orelha, o pescoço e as feridas do corpo corrigidos. Os rostos A, 1 e 2 seguem como dados para as variações, sem aprovação de forma.

Fatia 2, 2026-12-26: a ficha `modelar.humanoide@1` com as sete camadas, os quatro personagens salvos e os comandos `ficha`, `guardar` e `conferir`. Os seis perfis dão a mesma malha de antes, com diferença de 0 mm. O estado zumbi, aplicado às pessoas 1 e 2 sem editá-las, fica acima dos pisos nas 17 poses e nos 13 clipes. A revisão adversária achou onze pontos, corrigidos: a ficha ruim é recusada, a cor entra na conferência e a edição e a aprovação não se perdem. As larguras sorteadas de 0,85 a 1,20 passam em 74% dos vivos, por causa da pele do pescoço, e em 95% dos zumbis, depois que a ferida passou a acompanhar a largura do corpo. O cabelo, a camiseta e a calça rasgadas e as costelas foram refeitos, e a pessoa aprovou a forma vendo o antes e depois: "Aprovo o Zumbi B". As outras três fichas seguem sem aprovação.

Fatia 3, 2026-12-26: o território ganhou a bancada (`adaptar-three.js` e `trocar-materiais.js`), que precisa mostrar a imagem de cor e ficou de fora do plano aprovado por engano. A coordenada por canto vai do núcleo à bancada e ao glTF, e o corpo de perto leva o xadrez numerado, com um material no lugar de 16 e 3% de vértices a mais no Zumbi B. Na Unity 6000.6.11f1, o Zumbi B importado mostra o xadrez no mesmo lugar, sem espelho nem deslocamento.

Fatia 4, 2026-12-26: o pintor gera a imagem de 512 por 512 do rosto, do cabelo, da roupa, da sujeira e do sangue em cerca de 1 s, com a troca de cor na aresta da malha. A pessoa viu a cor lisa ao lado da pintada e ainda não escolheu; a cor lisa segue como padrão.

Fatia 5, 2026-12-26: a página do primeiro zumbi, com os 13 movimentos aprovados e sete versões novas à espera da escolha da pessoa: seis afastam a mão que entrava de 19 a 65 mm no corpo, para até 9, e os três golpes passam a 1,2 s sem mudar a batida. `corpo -- guardar` e `conferir` passam a rodar os 13 clipes. De 48 zumbis de largura sorteada, 22 passam em tudo nas quatro versões da malha; a correção do ombro é do plano de corpo do motor. Falta a visita ao jogo.

Decisão da pessoa, 2026-12-26: aprovou as sete versões novas dos movimentos ("estão aprovados sim"), adotadas por `movimento -- trocar`. A fatia 5 fica só com a visita ao jogo.

Fatia 6, acrescentada em 2026-12-26 com a autorização da pessoa ("Pode começar"): a correção de peso do ombro, do joelho e do pescoço, descrita nas fatias 1 e 2 do rascunho [corpo e rosto por nível](rascunhos/2026-12-26-corpo-por-nivel.md). No protótipo, de 96 pessoas de largura sorteada passam 92, contra 42 hoje, sem mover a forma parada. As fichas salvas só são regravadas na main depois de a pessoa ver o Zumbi B antes e depois.

Fatia 6, feita em 2026-12-26 e aceita pela pessoa também no Zumbi B ("pode aplicar"): num sorteio novo de 96 passam 94, contra 42 antes, com 0 mm de diferença na forma parada. A dobra que ela apontou no ombro, com o braço erguido, virou caso de teste. A torção que sobra na axila foi ensaiada com diagonais trocadas e com um anel a mais, e nenhuma melhora à vista; segue em aberto.

Entrega da fatia 5, 2026-12-27: a pessoa viu o Zumbi B na Unity de prova, com a pintura como está, e autorizou oferecê-lo ao jogo ("Pode oferecer"). O pacote 1.1.0 foi oferecido à sessão do Jogo02, com instruções e perguntas sobre URP, distância da câmera, quantidade, quedas e colisores. A fatia fecha quando ele for visto dentro do jogo.

Forma nova do Zumbi B, 2026-12-27: a pessoa viu as imagens pintadas com o ombro novo e respondeu "Aprovo a forma"; vale para a malha de perto 24663a4a093f. No mesmo dia aprovou as três corridas a 3,8 m/s ("Pode colocar"), que entram no lugar das de 5,5 no zumbi normal. O pacote do jogo é refeito com as duas coisas.

Mãos com dedos e golpes, 2026-12-27: a pessoa notou que os corpos não tinham dedos ("Pode pôr os dedos") e que a manga torcia na axila com o braço erguido. O corpo de perto ganhou quatro dedos e polegar, sem osso novo, com a mão viva e a garra. A torção saiu pela pose: Golpe A com o braço mais aberto ("Pode trocar") e Golpe C ajustado. Um osso a mais por braço e pesos novos foram medidos e descartados. Ela aprovou o conjunto ("aprovo sim"); vale para a malha de perto 18c4bc19144f. O Zumbi B está a 12 triângulos do teto da web. A manga é cobrada só nas quatro fichas salvas, com piso de 0,68 e exceções nomeadas; cobrar de toda ficha pede antes corrigir a junção do braço.

## Fechamento

Concluído em 2026-12-29, por quem conduz, com a autorização da pessoa para gerir os planos do motor ("Veja como criar os planos pode gerenciar eles"). As fatias 1 a 6 estão na main: a ficha em camadas, a cabeça de malha própria, a imagem de cor e o pintor, o Zumbi B com a forma aprovada (malha de perto 18c4bc19144f), os treze movimentos e o ombro, o joelho e o pescoço corrigidos. O pacote 2.1.0 está instalado no Jogo02, com 13 de 13 cenários e 40 zumbis no mesmo custo, medidos pela sessão de lá.

Não foi cumprido aqui e tem dono novo: a visita da pessoa ao Zumbi B dentro do jogo passa ao plano do pacote; porte, compleição, sorteio de 200 fichas, medida de semelhança, lote, skill e ensaio com sessão nova passam ao plano de corpo por nível; roupa nova, ao gerador de roupa. As fichas do Zumbi A e das pessoas 1 e 2 seguem sem aprovação de forma.

Devolução ao Cérebro: `docs/modelar/guias/modelar-corpo-com-ossos.md`, `docs/modelar/banco-de-provas/humanoides-2026-12-26/TENTATIVAS.md`
