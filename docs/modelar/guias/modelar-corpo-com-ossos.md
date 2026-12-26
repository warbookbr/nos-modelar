# Modelar corpo com ossos e movimento

O que o plano de [corpo com ossos e movimento](../decisoes/PLANOS-ENCERRADOS.md) provou, para quem faz um corpo ou um clipe. As tentativas, com antes e depois, estão no [banco de provas](../banco-de-provas/corpo-e-movimento-2026-12-26/TENTATIVAS.md), e o formato em `modulos/movimento/FORMATO.md`.

## Movimento

1. Descreva contatos e poses-chave, e deixe a ferramenta calcular os ângulos: `npm run movimento -- medir`, `tira` e `pagina`.
2. Prove o movimento em palitos antes de existir corpo. A pessoa julga na página que toca o clipe, porque a tira de 8 quadros esconde o que cai entre dois quadros: o crítico por imagem achou 16 de 30 defeitos plantados.
3. O clipe aprovado fica preso pelo sha256, dele e do esqueleto. `npm run movimento -- conferir` acusa a mudança, e só a pessoa a aceita.
4. Palito não mostra a mão entrar na coxa. Meça os treze clipes também com a malha, por `npm run corpo -- medir`.
5. Um clipe não serve a um corpo menor sem ajuste: a 95% da altura, 6 dos 13 foram recusados.

## Corpo

1. Ponha dois anéis em volta de cada junta, a cerca de um terço do raio. Com um só, a seção cai a 0,42 com a junta a 130 graus.
2. Meça a deformação em todos os clipes, e não só em poses extremas escolhidas. As dez poses davam 0,64 de volume no ombro, e o golpe chegava a 0,30.
3. Meça a cintura, que é o meio do trecho entre dois anéis. O anel de um osso só mantém a seção em 1,00 mesmo quando o trecho afina.
4. O braço que dobra e torce cerca de 100 graus pede um osso auxiliar com metade do giro, e nenhuma distribuição de peso o substitui. A trilha dele nasce na exportação, e o clipe aprovado não muda.
5. Dois ossos por vértice bastam. Com quatro, o ombro ficou igual ou pior.
6. Olhe o ombro de frente, de lado e de costas, no pior instante de cada clipe.

## Imagem no corpo

O corpo contínuo de perto pode levar uma imagem de cor de 512 por 512 no lugar das cores lisas: `receitaDoCorpo({ perfil, imagem: { gerador: 'xadrez' } })`, ou `malhaDaFicha(ficha, { imagem: true })` para a malha com `cantos` e `ilhas`. O corpo passa a um material só. O de longe e o em partes ficam com a cor lisa.

1. O lugar de cada face vem do corpo de base, aberto em ilhas, e é o mesmo pixel em todos os personagens. Uma pintura feita por ponto nomeado serve a todos.
2. Quem muda o corpo de base, as placas da cabeça ou `lugares-da-imagem.js` muda o lugar das pinturas já feitas. `medidas-da-imagem.js` confere sobreposição, folga, espelhamento, esticão e pixels por centímetro.
3. A ferida que passa da emenda (nuca, meio das costas, lado de dentro do braço e da perna) é recusada, e a imagem tem lugar para 8 feridas, 8 ossos e 28 dentes.
4. A face que tem coordenada não aceita operação que troque os cantos dela, como `extruda`, `furo` e as booleanas. Rode-as antes do passo que dá a coordenada.
5. Olhe o lugar das partes com `npm run corpo -- exportar zumbi --xadrez`. Os números têm de se ler sem espelho.

## Entrega para a Unity

Giro grande entre duas chaves precisa de chaves no mesmo arco, que a exportação já põe, porque a Unity mistura as componentes. O custo da placa de vídeo segue os triângulos: 40 corpos levaram até 2 ms com 1.500 e cerca de 6 ms com 5.000.
