# Gerador de roupa

**Estado:** rascunho

**Núcleo:** não

**Território:** `procedural/familias/roupa/`, `tools/roupa/`, `docs/modelar/banco-de-provas/roupa-2026-12-26/`

**Responsável:** a IA da sessão conduz, com um `implementador` para a ferramenta e um `modelador` para as peças; a pessoa aprova o plano e cada forma.

**Repositório e base:** este repositório, sobre `72bcb6dc9`. Filho D do [motor de pessoas](2026-12-26-motor-de-pessoas.md). Só passa a ativo depois da primeira fatia do plano C, que entrega o corpo sem roupa, e com os limites do painel medidos de novo nesse corpo.

## Problema observado

A roupa de hoje é uma troca de cor sobre larguras fixas de manga e de calça, e não faz saia, casaco aberto, bolso, gola nem peça que se troque. Medidas de 2026-12-26 sobre `874616807`, com a pessoa 1: uma casca de camisa com folga de 8 mm tem 1,03% dos pontos entrando mais de 1 mm no corpo ao longo das poses e dos clipes, e 0,01% quando a pele coberta sai; na calça, de 0,20 a 0,87%. Com malha própria, ela já entra 5,3 mm em repouso. Com a perna recuada 15 mm sob o pano, a pele aparece em 0,9 a 1,2% da imagem do painel na corrida, em 0,4% no trote e em até 0,35% no andar arrastado, com pior vista de 6%. Uma mola simples ficou em 2,1 a 2,4% na corrida. São medidas de uma pessoa, em parte dos clipes.

## Resultado

Uma ficha `modelar.roupa@1` descreve uma peça pelo que ela cobre, e a ferramenta a veste em qualquer corpo publicado, confere em movimento e recusa a que não serve, com o motivo.

## Desenho

Três construções, escolhidas pelo nível e pelo tipo: volume do corpo, para a peça justa no low poly; casca que herda a divisão da superfície do corpo, com a pele coberta retirada; e painel que cai, para saia, casaco aberto e capa, com peso liso tirado do corpo e sem osso a mais. A superfície que a peça recebe chega com a perna já recuada sob o painel; o recuo é um valor da ficha da peça, entre 15 e 25 mm, e o corpo salvo não muda.

O trecho vai de um lugar nomeado a outro e pode seguir o corpo, cair, dar uma volta estreita ou ser rígido. Cada camada nasce da superfície da camada de baixo. A pele que sai fica declarada, para a ferida e a troca no jogo.

A ficha de peça que a ferramenta não faz é recusada com o motivo: roupa enrolada, luva de dedos, salto alto, cauda no chão, transparência e traje inflado.

## Filtro Agent-First

ENVOLVER a superfície publicada e as posturas de prova do plano do contrato. USAR DIRETO as cores e zonas de hoje. REFATORAR nada no corpo: a roupa dos personagens salvos continua como está. ADIAR molde costurado, pano simulado, mola e painel gravado quadro a quadro.

## Incluído

- o conferente de roupa e o provador;
- a ficha, a casca, o painel, as camadas e os detalhes: gola, punho, bolso, barra, zíper e capuz;
- camiseta, moletom, blazer, jaleco, bermuda, calça, saia e vestido em três larguras de corpo;
- a medida que recusa a saia estreita demais para a passada antes de gerar a malha;
- montar, gravar e conferir a pessoa vestida, e o buraco nomeado que a ferida pede à peça.

## Excluído

- acessório, calçado novo, chapéu e armadura, do plano G;
- trama, relevo, dobra pintada, sujeira e desgaste, do plano F;
- uniforme, brasão ou marca real: corte e função servem, a insígnia é inventada.

## Gate de saída

1. O conferente acha 12 de 12 defeitos plantados e acusa no máximo 1 de 12 peças boas, em até 60 s por peça.
2. Casca: pele à mostra em até 0,1% da imagem da peça, nas posturas de prova e nos três corpos; o número é provisório até a primeira medida por imagem.
3. Painel: 0 em repouso, com partida em 0,2% no andar, 0,5% no trote e 1,2% na corrida, e pior vista de até 6%. A fatia 3 mede os 13 clipes nos três corpos, a pessoa vê, e os tetos ficam fixos antes da segunda peça.
4. O painel tem no máximo 1% das arestas esticadas acima de 2,5 vezes. A saia de prova até o joelho tem de 1,2 a 1,6% e já é recusada por ele; a rodada fica dentro.
5. Das 28 duplas de 8 peças, ao menos 15 são permitidas, todas com 0 cruzamento em repouso, e 95% passam em movimento.
6. Os quatro personagens salvos guardam o sha256, e duas gerações dão os mesmos bytes no Windows e no CI.
7. A pessoa aprova a forma das 8 peças.
8. Uma sessão nova, só com o guia, faz uma peça que passa em até 3 rodadas.
9. A segunda peça de cada construção, por volume, casca e painel, sai só com ficha nova, sem arquivo `.js` alterado, e passa nos mesmos tetos nos três corpos.

## Fatias

1. Conferente e provador, provados numa casca de teste com os defeitos plantados.
2. Ficha e casca: camiseta, moletom e bermuda nos três corpos. Revisão adversária no fim, porque nasce um formato salvo.
3. Painel: saia rodada, blazer aberto e jaleco andando e correndo. A pessoa julga o caimento. A pele à mostra é da medida, e o crítico recebe três perguntas, que passam pelo exame descrito no motor de pessoas. Onde a barra, a gola ou o punho parece pintado na pele, sem espessura? Que peças você vê, de fora para dentro, e onde uma some dentro da outra? De onde o pano pende, e em que quadro ele estica com a perna como borracha?
4. Camadas, detalhes, calça e vestido; os pares; guia e fechamento.

## Riscos e parada

- Se o painel não ficar em até 1,2% na corrida em três tentativas, a multidão usa casaco curto ou fechado, e o painel gravado vira plano próprio.
- Se a pessoa achar que o pano parece borracha, o painel gravado sobe de lugar antes de haver mais peças.
- Se a roupa precisar do número do anel ou da face, o trabalho para e o contrato é refeito.

## Fechamento

Preencher ao concluir ou cancelar.
