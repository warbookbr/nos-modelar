# Como se corrige a entrega a um cliente simulado

O cliente é um agente novo, que não construiu nada e não vê o repositório. Ele recebe o pedido, a lista do que o cliente não disse (`so-para-o-cliente.json`) e, no fim, a entrega. Quem constrói recebe só o pedido, os limites do destino e os guias, e nunca essa lista. O crítico visual olha as imagens sem saber o que foi pedido, o revisor procura atalho no código e critério afrouxado, e a pessoa é a única que aprova forma e movimento.

## Antes de construir

Quem constrói faz perguntas ao cliente, e anota-se quantas da lista escondida ele descobriu, o que mede o levantamento de requisitos e não entra na nota. O cliente e o revisor marcam cada critério como combinado para esta entrega, deixado para uma etapa citada ou fora, com o motivo. As marcas vão a um commit antes do código e não mudam depois. O critério que se mostrar errado conta como reprovado, e a correção dele vale para a entrega seguinte.

## Na entrega

O cliente recebe o arquivo aberto no programa de destino, vistas que ele mesmo escolhe, com o pior instante de cada movimento, a tabela das medidas tiradas do arquivo exportado e a lista do que não foi feito. Ele não recebe o plano, o número de rodadas nem a explicação de quem construiu.

Cada critério combinado vale 2 quando atende com prova, 1 quando atende com ressalva escrita e 0 quando não atende ou não foi verificado. Saem dois números, sempre juntos: a nota, sobre os critérios combinados, e a cobertura, sobre todos os critérios do pedido original. Dois clientes pontuam sem se ver, e a discordância entre 0 e 2 vai a um terceiro ou à pessoa. O teste que pede gente de verdade, como criança, médico ou pessoa surda fluente, fica como não verificado, porque agente não faz o papel deles.

A entrega é aceita com 80% da nota ou mais, desde que nada desta lista aconteça:

- um critério combinado com 0;
- arquivo que não abre no destino ou abre com tamanho, eixo ou osso errado;
- junta rasgada, parte atravessada ou pé deslizando acima do limite que já existe;
- defeito que o crítico viu sem ajuda, no corpo inteiro ou na distância de uso;
- limite do cliente ultrapassado sem aviso anterior, ou promessa sem prova;
- código, opção ou condição que só serve a este pedido;
- personagem, marca ou obra existente que se reconheça;
- sha256 de personagem ou movimento aprovado alterado.

São no máximo três rodadas. Depois da terceira recusa o trabalho para, e a falta é registrada como capacidade, instrução ou dado que faltou.

## Depois de aceita

O cliente troca três detalhes do pedido, e uma sessão nova refaz a entrega só por ficha. Se precisar de código, a entrega vale e a capacidade ainda não é dada por pronta. A aceitação se escreve "aceita pelo cliente simulado", e nunca "aprovada".

Antes do primeiro uso, o cliente passa pelo exame dos críticos: acha ao menos 8 de 10 defeitos plantados e acusa no máximo 2 de 10 casos bons. Às vezes uma entrega antiga já reprovada entra no meio, e o cliente que a aceitar tem a rodada refeita por outro. O defeito que só o olho achou vira medida ou pergunta no [guia de qualidade](../../guias/qualidade-de-corpo-com-ossos.md) antes de o conserto fechar.

Os dois guardados passam pela mesma correção, com uma rodada só para a nota. Aberto, o pedido deixa de ser guardado, e um agente isolado escreve o substituto.
