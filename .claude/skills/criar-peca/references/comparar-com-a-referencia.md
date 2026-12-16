# Comparar com a referência por comando

Consulta da skill [criar-peca](../SKILL.md): os comandos que substituem os scripts de prancha, de saída e de conferência do motor
que cada rodada reescrevia, e o que continua por script. Origem: as sete rodadas de modelador da bicicleta, em 2026-11-16, em que
42 dos 83 comandos de shell eram essas tarefas; a medida está na
[pasta do plano](../../../../docs/modelar/banco-de-provas/comparar-com-a-referencia-2026-11-16/README.md). As opções de cada
comando estão no `--ajuda` dele.

## A receita gera sem recusa

`npm run descrever -- <peça> --recusas` executa a receita como o `descrever` e lista os órfãos do núcleo, com passo, operação e
motivo, sem medir; sai com 1 quando há órfão e com `SEM RECUSA` e 0 quando não há. Não confira com um script de uma linha
`nucleo(gerarPassos(TABELA)).orfaos`: sem o que a receita exporta além dos passos (`PARAMS`, `TOPO`, `MATERIAIS`, `ESQUELETO`,
`ALIASES`) ele inventa órfãos de ponto e de alias que a peça não tem, 4 na carenagem de prova e 42 na lava-louças.

## A saída da bancada

`npm run bancada -- <peça> ... --saida=<pasta> --sobrescrever` apaga e refaz a pasta que a bancada criou (ela leva o marcador
`.saida-da-bancada`) e recusa, dizendo o caminho, a que ela não criou. Não apague a saída com `rm -rf` antes da captura.

## A prancha modelo e foto

```bash
node tools/modelar/prancha-de-referencia.mjs <peça> --foto=<arquivo> --regua=<x0,y0,x1,y1=mm> \
  [--regiao=<x0,y0,x1,y1|auto>] [--vistas=direita,frontal] [--parte=<parte>] [--copia=x-] [--espelhar=direita] [--disposicao=lado|sobreposto]
```

O comando põe a vista ortográfica da peça, ou da parte isolada e enquadrada, ao lado da foto, as duas na mesma escala em mm: a do
modelo vem da câmera da bancada, e a da foto da régua, uma medida conhecida dela em px e em mm. Grava o PNG e um JSON com as escalas
e as extensões em mm. A foto de terceiro fica fora do repositório (`tmp/`). Cada linha diz para onde os eixos do modelo caem na
vista (na `direita`, +z fica à esquerda); quando a foto mostra a frente do outro lado, use `--espelhar` nessa vista, que é a
inversão que a sessão da bicicleta cometeu à mão no contorno do selim. Com mais de uma vista, foto, régua e região levam um valor
por vista separado por `;`.

## A referência em cima e o modelo embaixo, pela régua de dois pontos

```bash
node tools/modelar/comparar-lado.mjs <peça> --config=procedural/pecas/<objeto>/referencias/comparar-lado.json \
  --foto=<imagem fora do repositório> --saida=<png fora do repositório> [--sobreposto=<png>]
```

Serve quando a referência não tem medida em mm e o que se quer ver é onde a linha do modelo cai em relação à da imagem. A configuração
(`npm run comparar:lado -- --ajuda` mostra o formato) guarda a vista ortográfica, o espelho, a janela da imagem, a régua e os pontos, e
nunca a imagem. A régua são dois pontos na imagem, em px, e os mesmos dois no modelo, em mm do referencial da peça (por exemplo os
centros das duas rodas); o modelo é capturado enquadrado, espelhado se pedido, escalado até a mesma distância entre os dois pontos e
deslocado para que o primeiro caia sobre o primeiro da imagem. Cada par de `pontos` ganha o mesmo número nas duas metades, e um ponto
pode ter só um lado. A rotação não se corrige: a diferença de ângulo entre as réguas sai no relato. A saída leva pixels da imagem, e
por isso o comando recusa gravá-la dentro do repositório, salvo em caminho que o git ignora; a imagem só é lida, nunca copiada. Escolha
os pontos da régua longe um do outro e sobre feições que a referência mostra com nitidez, porque o erro de um pixel nela vira erro
proporcional em toda a comparação.

### As medidas nomeadas, sem foto e sem bancada

```bash
node tools/modelar/comparar-lado.mjs --so-medidas --config=procedural/pecas/<objeto>/referencias/comparar-lado.json [--json] [--foto=<imagem>]
```

A mesma configuração pode declarar `medidas`, uma por item do mapa de diferenças, com `item`, `nome`, `tipo` (`distancia`, `desnivel` ou `angulo`),
dois pontos na referência em px e dois no modelo em mm do referencial da peça. `--so-medidas` faz só essa conta, em milissegundos, sem abrir a
imagem e sem capturar a bancada: a régua leva px a mm e a projeção ortográfica da vista descarta uma coordenada. A saída é uma linha por medida
com o valor da referência, o do modelo, a diferença modelo menos referência com sinal e a palavra do crítico (maior, menor, alta, baixa, mais em pé,
mais deitada); com `--json` sai o mesmo com a calibração, o resíduo de cada âncora e a faixa de perspectiva. Sem `--so-medidas`, a comparação de
imagem imprime a mesma tabela no fim. O `desnivel` é a altura do segundo ponto menos a do primeiro, e o `angulo` declara `desde`: a partir da
horizontal é positivo quando a reta sobe para a direita da vista, e a partir da vertical é positivo quando o alto da reta pende para a direita.

A escala e a origem vêm de `ancoras`, três ou mais pares (px, mm) ajustados por mínimos quadrados, com o resíduo de cada uma em mm e em fração do vão;
acima de 1% do vão a saída avisa, e acima de 5% recusa. A `regua` de dois pontos continua aceita e, sozinha, vira a calibração com o aviso de que não
prende a escala na direção perpendicular a ela; com `ancoras`, a régua da montagem de imagem passa a ser as duas primeiras. Ponha pelo menos um ponto alto
(o topo do teto sobre um eixo) fora da reta das rodas. Numa imagem gerada por IA, que não guarda proporção, declare `escalaPorEixo: true` e a conta ajusta uma
escala para x e outra para y; ela exige âncoras espalhadas nos dois eixos. Use o centro do cubo na face de fora da roda, porque a profundidade de cada ponto
conta na perspectiva.

A foto é em perspectiva, e `distanciaDaCamera: [min, max]`, em metros, declara a faixa em que a câmera pode estar (8 a 25 m para uma foto de produto). Cada ponto
do modelo tem a profundidade em relação ao plano médio das âncoras, e a conta o refaz como uma câmera a cada distância da faixa o veria, recalibra e
imprime a faixa da diferença. Quando o zero cabe nela, a medida diz "não dá para distinguir da perspectiva", e a diferença não vale como defeito do modelo.
É uma aproximação de ponto de fuga único com o eixo óptico no centro das âncoras (`centroDaImagem` o muda), e o resíduo das âncoras com a câmera no ortográfico é
o primeiro sinal de que ela pesa. Escolha a `vista` que já olha como a referência, sem espelho: a saída avisa quando há `espelhar` e a vista oposta mostra o
mesmo desenho sem inverter o lado das peças (na `direita` a frente fica à esquerda). A configuração guarda `imagem.sha256`, o hash do arquivo da referência, e
nenhum pixel; com `--foto`, o hash tem de bater. `conferidoPelaPessoa` fica falso até a pessoa conferir uma vez a folha com os pontos marcados e o assinar.

## A cópia de uma parte repetida

A parte que tem várias cópias (os dois pedais) isola-se inteira. `--copia=<eixo><+|->`, com `--selecionadas` na bancada ou com
`--parte` na prancha, desenha só a cópia do lado pedido do centro da seleção e enquadra a câmera nela (`x+,z-` separa uma de
quatro). O recorte por `--zoom` não serve para isso, porque amplia os pixels da captura e o pedal continua com os 2 px/mm dela.

## Várias miras numa chamada

`--mirar=x,y,z[,d]/x,y,z[,d]/...` tira cada vista de `--vistas` em cada mira, numa chamada só, com a distância de cada mira no
quarto número; a prancha de 12 miras da família de componentes saiu em uma chamada de uns 65 s no lugar de 36 de uns 15 s cada.

## O que continua por script

A medição livre na foto continua por script: a máscara (por cor, por luminância, pelo primeiro trecho escuro), o sentido da
varredura e o trecho escolhido mudam com a peça, e é essa liberdade que faz a medida servir a cada uma. O script lê a régua e a
região do JSON da prancha em vez de medi-las de novo. O caso de prancha, de saída ou de conferência que os comandos acima não
cobrem também vai por script, e vira atrito no relatório, com o comando que faltou, e não regra nova.

## O pacote do crítico

O pacote sai de `npm run vistas:critica -- <peça>`, nunca de captura avulsa. Quando a peça tem contorno medido, ele leva
`contorno-sobreposto.png`, com o trecho que é encontro com outra parte tracejado e fora da medida. Além do `pedido.md`, ele grava o
pedido por perguntas fechadas nas duas ordens (`pedido-fechado-a.md` e `pedido-fechado-b.md`): quem conduz despacha um crítico para
cada ordem, sem a história, e junta as duas respostas com `node tools/modelar/vistas-para-critica.mjs --juntar=<pasta da rodada>
<resposta A> <resposta B>`, que dá a nota pela regra escrita no pedido, com a pergunta que muda entre as ordens como não
verificável. A regra do laço está em
[O laço do crítico](../../../../docs/modelar/usar/REFERENCIA-E-CRITICA-VISUAL.md#o-laço-do-crítico).

## Os comandos de comparação, pela definição do modelador

`node tools/modelar/prancha-de-referencia.mjs <peça> --foto=... --regua=...`, com `--regiao`, `--vistas`, `--parte`, `--copia` e `--espelhar` conforme o caso;

`npm run descrever -- <peça> --recusas`;

`--saida=<pasta> --sobrescrever` na bancada; e `--selecionadas=<parte> --copia=x-`.

A medição livre na foto continua por script (a máscara, o sentido da varredura e o trecho mudam com a peça), lendo a régua e a região do JSON da prancha.

O caso de prancha, saída ou conferência que o comando não cobre também vai por script e entra no `atrito` da rodada, com o que o comando não fez.
