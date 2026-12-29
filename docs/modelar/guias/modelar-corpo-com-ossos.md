# Modelar corpo com ossos e movimento

O que o plano de [corpo com ossos e movimento](../decisoes/PLANOS-ENCERRADOS.md) provou, para quem faz um corpo ou um clipe. As tentativas, com antes e depois, estão no [banco de provas](../banco-de-provas/corpo-e-movimento-2026-12-26/TENTATIVAS.md), e o formato em `modulos/movimento/FORMATO.md`.

O que se confere antes de aceitar um corpo, quem responde e o que ainda ninguém confere está em [qualidade-de-corpo-com-ossos.md](qualidade-de-corpo-com-ossos.md).

## Movimento

1. Descreva contatos e poses-chave, e deixe a ferramenta calcular os ângulos: `npm run movimento -- medir`, `tira` e `pagina`.
2. Prove o movimento em palitos antes de existir corpo. A pessoa julga na página que toca o clipe, porque a tira de 8 quadros esconde o que cai entre dois quadros: o crítico por imagem achou 16 de 30 defeitos plantados.
3. O clipe aprovado fica preso pelo sha256, dele e do esqueleto. `npm run movimento -- conferir` acusa a mudança, e só a pessoa a aceita.
4. Palito não mostra a mão entrar na coxa. Meça os treze clipes também com a malha, por `npm run corpo -- medir`.
5. Um clipe não serve a um corpo menor sem ajuste: a 95% da altura, 6 dos 13 foram recusados.
6. Clipe aprovado não se reescreve para corrigir a mão que entra no corpo ou o fim comprido demais. Ponha o candidato em `procedural/movimentos/ajustes.json` (formato em `FORMATO.md`), meça com a malha do corpo magro e do largo, mostre o antes e depois por `npm run corpo -- primeiro`, e só depois do sim rode `npm run movimento -- trocar`. O afastamento constante muda menos o caráter; quando o contato é curto num ciclo e o ângulo é grande, use chaves, para o braço só sair na hora.

## Corpo

1. Ponha dois anéis em volta de cada junta, a cerca de um terço do raio. Com um só, a seção cai a 0,42 com a junta a 130 graus.
2. Meça a deformação em todos os clipes, e não só em poses extremas escolhidas. As dez poses davam 0,64 de volume no ombro, e o golpe chegava a 0,30. `guardar` e `conferir` rodam os treze clipes do zumbi, cerca de 5 s por ficha, e a recusa diz o clipe, a junta, o valor e o instante.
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

## Pintura do personagem

`malha` e `cores` da ficha seguem como estão, e a imagem pintada é uma escolha a mais: o material `{ gerador: 'personagem', ficha }`, ou `npm run corpo -- exportar zumbi --pintado`. O quanto de sujeira, sangue, veia e olheira entra é declarado em `camadas.pintura.detalhes`, e `guardar` grava o sha256 da imagem ao lado dos outros.

1. Pinte pela posição no corpo em repouso e pelos pontos nomeados, nunca pela coordenada da imagem. Assim a mancha atravessa a emenda e serve a todos os personagens.
2. No rosto, ponha luz e sombra só nos lugares dele. Mancha grande de ruído no rosto vira máscara.
3. O escorrido de sangue do rosto é curto, um só por ferida e para antes da sobrancelha.
4. A beira da roupa e do lábio cai na aresta da malha: os cantos dos dois lados recuam um pixel na imagem (`beiras-da-imagem.js`). Mistura de amostras não resolve, porque a 2,3 pixels por centímetro a beira sai borrada e em escada. Nas outras zonas, a cor do pixel dividido é a média de quatro amostras.
5. Do queixo para baixo a beira tem a largura da do corpo, para a nitidez não mudar no meio do pescoço.
6. Meça a emenda pela cor dos dois lados de cada aresta aberta na imagem, e os tons pela área que as cores grandes cobrem (`pintor.test.mjs`).

## Entrega para a Unity

Giro grande entre duas chaves precisa de chaves no mesmo arco, que a exportação já põe, porque a Unity mistura as componentes. O custo da placa de vídeo segue os triângulos: 40 corpos levaram até 2 ms com 1.500 e cerca de 6 ms com 5.000.
