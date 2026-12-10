# Carro pela prancha

Estado: ativo na rota leve (ramo rascunho/jogo). Na homologação vira plano formal, com gates.

## Problema

O modelador do jogo traduzia à mão os contornos da prancha lateral do carro quadrado (arcos, vidros, perfil) para seções e placas, e cada rodada saía aproximada: o arco virou um anel preto por fora da lataria, que ficou tapando o recorte, e o vidro ficou desencontrado da coluna. O núcleo já tem as operações certas (`aberturaPorContorno`, com `lente` para o vidro na borda do vão, e `rebaixoPorContorno`), mas nada levava o contorno da prancha até elas, e nada conferia a peça contra a prancha. O processo não pegaria isso sozinho: quem conferia era o próprio modelador, olhando a imagem.

## O que entra

0. `rascunho-jogo/lataria-pela-prancha.mjs`, o gerador: recebe as pranchas lateral, superior e frontal de um carro e um orçamento de triângulos, e devolve os passos da lataria inteira. As estações em z saem do perfil lateral (topo e base por fatia, com estação extra onde o perfil dobra), a meia largura de cada nível sai da vista superior e o formato da seção sai da frontal; a gaiola é `gaiolaPorEstacoes` com simetria em x e subdivisão 1, e o número de estações e níveis é ajustado ao orçamento. Em seguida ele abre os vidros pelas camadas `vidro*` com `aberturaPorContorno` e `lente`, recorta os arcos pelas camadas `arco*` com o forro escuro dentro, e põe rodas, para-choques e luzes nas posições da prancha. A receita do carro passa a ser as pranchas, as cores e o orçamento. Um carro novo (n2, n3) é uma prancha nova, desenhada pela skill desenhar-prancha.

1. `rascunho-jogo/contornos-da-prancha.mjs`: lê o `ESPEC` de uma prancha (`*.prancha.mjs`) e devolve cada camada como polilinha em milímetro no plano da vista (lateral: [z, y]), com os filetes resolvidos, a escala opcional para outro comprimento e o deslocamento. A receita importa o contorno pelo nome da camada (`arcoDianteiro`, `vidroDaPorta`, `paraBrisaETeto` e as demais) em vez de copiar números.
2. `rascunho-jogo/conferir-lateral.mjs <receita> <prancha> [--escala]`: executa a receita, mede a silhueta lateral (a altura máxima e mínima por fatia em z, pela superfície) e a compara com o perfil da prancha; mede também a borda de cada arco e de cada vidro contra a camada de mesmo nome (a distância de cada ponto da camada à borda achada na malha). Imprime o desvio máximo e médio por região, gera a imagem lateral com a prancha sobreposta e sai com código 1 se algum desvio passar da tolerância (padrão 25 mm para silhueta, 15 mm para arcos e vidros).
3. A `INSTRUCAO-CARROS.md` passa a exigir: o arco é o recorte da lataria pelo contorno `arco*` da prancha, com o forro escuro por dentro e sem anel por fora; o vidro é o vão aberto pelo contorno `vidro*` com `lente`, ou a placa recortada pelo mesmo contorno; a peça só volta para revisão com `conferir-lateral` passando.
4. O carro n1 refeito por essas regras; o n2 e o n3 depois da aprovação da pessoa.

## Fora

Mudança no núcleo. Se uma operação recusar o contorno (por exemplo, o arco que sai pela borda de baixo da chapa), o caso é registrado aqui com a recusa exata e vira pedido de plano formal.

Recusas encontradas ao fazer o n1 (todas contornadas na receita ou no gerador, sem mexer no núcleo):

- `aberturaPorContorno` no vidro de topo (camadas `paraBrisa` e `vidroTraseiro` da planta, vista y), sem `sentido`: "no ponto [3.793, 375.747] mm do contorno a reta do eixo y atravessa a chapa 2 vezes: a chapa se dobra sobre si nesta vista e o corte abriria mais de uma camada; ... declare sentido ('+' ou '-')". Com `sentido: '+'` depois das janelas laterais: "com sentido '+' a primeira camada da chapa e a seguinte se sobrepõem em profundidade: a face de dentro da primeira chega a 255 mm na vista do eixo y no ponto [0, 820] mm, e a de fora da seguinte a 955.014 mm no ponto [-0.327, 560.417] mm...". Contorno: placa recortada por `conformarNaChapa`.
- `aberturaPorContorno` de um segundo vão numa chapa já cortada: "o lado do contorno de [585.58, 980.397] mm a [245.082, 1334.515] mm cruza a borda da chapa vista do eixo x ... dois vãos vistos do mesmo eixo precisam de folga entre os contornos".
- `aberturaPorContorno` com `lente` na chapa maciça (sem espessura) sem `recuoDaLente`: "o recuo de 3209.61 mm fecha o vão inteiro"; com `espessura: 0.002`: "o corte deixou uma borda que não fecha em vez das duas de uma chapa...". Contorno: `recuoDaLente` explícito de 2 mm na chapa maciça.
- `aberturaPorContorno` com o contorno do vidro acima do topo da chapa medida: "o ponto [245.082, 1334.515] mm do contorno fica fora da chapa vista do eixo x". Contorno: o gerador limita o contorno a 4 mm abaixo do topo medido.
- `aberturaPorContorno` com lados paralelos na lente: "a lente não cabe no vão: ... dois lados paralelos ... [535.43, 955]". Contorno: `reduzirAnel` tira os pontos colineares.
- O arco que abre pela borda de baixo: `aberturaPorContorno` não foi nem tentada (o contorno sai da chapa); `rebaixoPorContorno` aceitou o contorno aberto embaixo, mas custa cerca de 250 triângulos por arco; `intersectar` da chapa com a ferramenta do rebaixo recusou: "o volume do resultado difere do da Manifold direta ... 2.87% ... acima do limite 0.5%" e "o resultado sairia aberto ou não-manifold: ... vértice(s) com vínculo que não é um laço só, o primeiro em (30, 930, -1886) mm". Contorno: `subtrair` de prismas extrudados pelo contorno `arco*` fechado embaixo (um passo, quatro prismas).
- `subtrair` reaproveitando a chapa já consumida: "a face 354 da origem subdivisao:1 foi consumida pelo subtrair do passo 4 — a face virou a borda do corte". Contorno: um único `subtrair` com todos os prismas.
- `aberturaPorContorno` com `lente`, vista `z`, no vidro traseiro (camada `vidroTraseiro` da prancha traseira), `sentido` '-' ou '+': a operação aceita o contorno e não recusa nada, mas o corte é um túnel em z que atravessa a lataria inteira: contando as faces dentro da janela x ±465, y 975 a 1270, a chapa tem 0 antes do corte e 24 na frente e 21 atrás depois dele, nos dois sentidos, e o resultado é o mesmo com '-' e com '+'. Contorno: placa de `conformarNaChapa` na vista z (sentido '-' para a traseira, '+' para a frontal), com o contorno encolhido em passos de 2% até caber na pele (a pele arredondada recusa os cantos com "o ponto ... não atingiu a malha-alvo" e "a superfície fica rasante à vista no ponto [-449,577, 1247,941]").
- `aberturaPorContorno` com `lente` nos vidros laterais, na chapa maciça: o prisma atravessa a largura, e onde o teto é mais baixo que o contorno (a ponta de trás do vidro lateral traseiro, na quina que desce) a lente aparece por cima do teto como mancha escura. Contorno: placa de `conformarNaChapa` na vista x, uma por lado (opção `vidroLateral: 'placa'`).
- `parte` numa seleção de faces que já pertencem a outra parte: "face já pertence à parte 'carroceria' (nomeada no passo 6) e viraria 'vidroDaPorta': seleções sobrepostas roubam faces em silêncio — separe as seleções ou escreva substituir: true". Contorno: `substituir: true` nas faixas de vidro. E `parte` com a caixa vazia: "seleção vazia para faces: nenhum alvo de face válido foi encontrado" quando a subdivisão arrasta os vértices para fora da caixa da faixa; a caixa passa dos dois lados da estação por uma fração do vão vizinho.
- Seletor de material: `origem`, `regiao` e `onde` se unem (não se cruzam); a pintura do para-lama usa só `regiao`.

## Saída

`conferir-lateral` passando no n1, a pessoa aprovando a forma, e o registro em PENDENCIAS.md.
