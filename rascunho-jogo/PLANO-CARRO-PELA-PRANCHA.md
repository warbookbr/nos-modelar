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

## Saída

`conferir-lateral` passando no n1, a pessoa aprovando a forma, e o registro em PENDENCIAS.md.
