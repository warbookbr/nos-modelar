# Modelar corpo com ossos e movimento

O que o plano de [corpo com ossos e movimento](../decisoes/PLANOS-ENCERRADOS.md) provou, para quem faz um corpo ou um clipe. As tentativas, com antes e depois, estão no [banco de provas](../banco-de-provas/corpo-e-movimento-2026-12-26/TENTATIVAS.md), e o formato em `modulos/movimento/FORMATO.md`.

O que se confere antes de aceitar um corpo, quem responde e o que ainda ninguém confere está em [qualidade-de-corpo-com-ossos.md](qualidade-de-corpo-com-ossos.md).

## Movimento

1. Descreva contatos e poses-chave, e deixe a ferramenta calcular os ângulos: `npm run movimento -- medir`, `tira` e `pagina`.
2. Prove o movimento em palitos antes de existir corpo. A pessoa julga na página que toca o clipe, porque a tira de 8 quadros esconde o que cai entre dois quadros: o crítico por imagem achou 16 de 30 defeitos plantados.
3. O clipe aprovado fica preso pelo sha256, dele e do esqueleto. `npm run movimento -- conferir` acusa a mudança, e só a pessoa a aceita.
4. Palito não mostra a mão entrar na coxa. Meça os clipes também com a malha, por `npm run corpo -- medir`.
5. Um clipe não serve a um corpo menor sem ajuste: a 95% da altura, 6 dos 13 foram recusados.
6. Clipe aprovado não se reescreve para corrigir a mão que entra no corpo ou o fim comprido demais. Ponha o candidato em `procedural/movimentos/ajustes.json` (formato em `FORMATO.md`), meça com a malha do corpo magro e do largo, mostre o antes e depois por `npm run corpo -- primeiro`, e só depois do sim rode `npm run movimento -- trocar`. O afastamento constante muda menos o caráter; quando o contato é curto num ciclo e o ângulo é grande, use chaves, para o braço só sair na hora.

## Corpo

1. Ponha dois anéis em volta de cada junta, a cerca de um terço do raio. Com um só, a seção cai a 0,42 com a junta a 130 graus.
2. Meça a deformação em todos os clipes, e não só em poses extremas escolhidas. As dez poses davam 0,64 de volume no ombro, e o golpe chegava a 0,30. `guardar` e `conferir` rodam todos os movimentos do corpo que estão na biblioteca, e a recusa diz o clipe, a junta, o valor e o instante.
3. Meça a cintura, que é o meio do trecho entre dois anéis. O anel de um osso só mantém a seção em 1,00 mesmo quando o trecho afina.
4. O braço que dobra e torce cerca de 100 graus pede um osso auxiliar com metade do giro, e nenhuma distribuição de peso o substitui. A trilha dele nasce na exportação, e o clipe aprovado não muda.
5. Dois ossos por vértice bastam. Com quatro, o ombro ficou igual ou pior.
6. Olhe o ombro de frente, de lado e de costas, no pior instante de cada clipe.

## Medir e olhar um corpo

1. Antes de mexer no gerador, guarde o antes com `npm run corpo -- medir <corpo> --gravar=<arquivo.json.gz>`; depois, `npm run corpo -- medir <depois> --contra=<arquivo.json.gz>` mostra o que se deslocou parado e o que melhorou e piorou em movimento.
2. `npm run corpo -- medir <corpo>` faz a conferência completa (todas as versões, movimentos, triângulos, ossos por ponto, quedas à parte e o que ficou sem medir) e compara a proporção com os alvos; `--compleicao` escolhe o alvo.
3. `npm run corpo -- imagens <corpo>` grava a folha de imagens, e com `--critico` a pasta e o pedido do crítico. O corpo pode ser ficha salva, perfil ou corpo em ensaio.
4. O defeito que escapou entra como dado em `procedural/familias/corpo/defeitos-plantados.json`, com a recusa que o acusa, e `defeitos.test.mjs` o cobra.
5. As imagens saem na luz de estúdio (`luz-de-estudio.js`) e nas posturas do exame (`poses-do-exame.js`), dentro dos limites de junta. Na luz de lado de antes a metade da sombra fica quase preta, e o crítico lê a linha da sombra como sulco. As poses extremas seguem na medida, e a pasta do `--critico` não as leva.
6. Para comparar corpos às cegas, `npm run corpo -- juri <corpo> <corpo> ...` grava uma linha por corpo, só com uma letra, em duas ordens, e a chave fora das pastas. Ponha pelo menos um corpo já julgado de âncora; `corpos-julgados.json` diz em `arquivo` onde estão as duas guardadas no banco de provas. Depois, `npm run corpo -- veredito <pasta do júri> <notas.json> --anterior=<corpo>` junta as notas e, com `--registrar --data=AAAA-MM-DD`, grava o julgamento. A forma parada passa pelo júri antes de seguir para dobras, redução e exportação, e o que fica abaixo do anterior não segue. A conta de ondulação do contorno só avisa. Nenhuma nota aprova forma, e quem aprova é a pessoa.
7. O corpo em ensaio pode trazer `normais`, três vetores por face no repouso, que o desenho usa posados com a pele. O gerador do produto e a exportação ainda não os levam.
8. A base 2 (`procedural/familias/corpo/base-2/`) é a segunda base da família, em três formas: `base2-alto`, `base2-medio` e `base2-leve`, que `medir`, `imagens`, `juri` e `exportar` recebem pelo nome. A forma dela é dado, e os pesos das juntas da alta são código em `base-2/pesos/`. Para trazer uma construção nova, `node tools/corpo/base-2-dados.mjs <pasta>` grava os dados só quando os três corpos saem byte a byte iguais aos da pasta. Para uma forma parada nova da alta, `node tools/corpo/base-2-forma.mjs <forma.json.gz>` grava as três versões num comando: a forma é um corpo em ensaio com a malha da alta, ou a mesma malha com pontos acrescentados no meio de arestas, e a intermediária e a leve acompanham a pele sem refazer a redução. A leve gravada é a da terceira forma, porque a que acompanhou a quarta caiu no júri; julgue cada versão, e não só a alta. A forma não foi aprovada pela pessoa.
9. As compleições da base 2 são o mesmo corpo com dois números depois de dois pontos: `base2-alto:pesado`, `base2-leve:gordura=0.5,musculo=0.3`. Gordura vai de -1 (magro) a 1 (pesado), músculo de 0 a 1 (forte), e 0 e 0 é o médio. `node tools/corpo/base-2-compleicoes.mjs <magro> <forte> <pesado>` grava o dado a partir das três formas paradas na malha da alta; a conta está em `base-2/compleicoes.js`. Depois de uma forma nova da alta, confira o médio e regrave as três formas. A forma das compleições não foi julgada nem aprovada pela pessoa.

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
