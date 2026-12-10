# Guia de estilo v2 das peças do jogo (fazendinha 2.5D)

Rascunho de trabalho no ramo `rascunho/jogo`, combinado com a sessão do jogo. Vale para as peças novas da cena da casa do jogador; as nove peças da primeira entrega continuam como estão até alguém pedir a troca.

## Câmera e leitura

A câmera fica alta, inclinada a cerca de 45° e girada a 45° em torno do eixo vertical, perto do isométrico. Por isso o topo das peças é a face que mais aparece: telhado, tampo de móvel, copa de árvore e chão precisam dizer o que a peça é sem depender da vista de frente. A silhueta de cada peça vista de cima deve ser reconhecível sozinha, em uma só cor.

## Proporção

As proporções são gordinhas e exageradas. Portas e janelas ficam maiores que o real (porta de 1,1 por 2,2 m, janela de 1,4 por 1,2 m), móveis ficam mais largos e mais baixos, e nenhuma peça é caixa fina e reta: toda aresta visível tem chanfro de 30 a 80 mm conforme o tamanho da peça. Arestas que encostam em outra parte ou no chão ficam sem chanfro.

## Escala e espessuras

A escala é real em metros, com y para cima, a frente da peça para +z e a origem no chão. A referência humana é um personagem de 1,6 m de altura e 0,6 m de largura de ombros; o pé-direito da casa é de 2,6 m. A parede tem 250 mm de espessura, o menor detalhe visível tem 100 mm em qualquer direção e nenhum perfil (ripa, perna de móvel, puxador) fica abaixo de 60 mm, porque some de longe.

## Contorno

O GLB sai sem contorno geométrico. A recomendação é o contorno em tempo de execução pela técnica da casca invertida no Three.js: uma cópia da malha com as faces invertidas, inflada de 15 a 25 mm ao longo da normal suavizada, na cor #2F2A2B (carvão da paleta). Isso custa zero no arquivo e permite ligar, desligar ou mudar a espessura no jogo. Como o GLB vem sem normais, o jogo calcula as normais suavizadas na carga (`computeVertexNormals`) só para a casca.

## Paleta v2

São 30 cores em `tools/fixtures/jogo/paleta-v2.json`, agrupadas por família, cada uma com tom claro e escuro para variar sem sair da paleta.

| Família | Cores |
|---|---|
| Neutros de parede | branco-quente #FFF8EC, creme #F6E3C3, bege #E2C394 |
| Madeira | madeira-clara #D99A5B, madeira #B06B3A, madeira-escura #7A4527, terra #8A5634 |
| Telhado | telha #D9563F, telha-escura #A63A2B |
| Vegetação | grama-clara #A8D86A, grama #72BF4A, folha #3E9142, folha-escura #2C6B34 |
| Água | agua-clara #9FE3F2, agua #3FB6E0 |
| Destaques | azul #3E78D6, azul-escuro #2B4F9A, amarelo #FFC83D, laranja #F58A3A, vermelho #E44B4B, rosa #F497B8, lilas #A98BDB |
| Eletrodoméstico novo | eletro-novo #F4F8FB, eletro-novo-sombra #C5D3DE |
| Eletrodoméstico velho | eletro-velho #E6D8A8, eletro-velho-sombra #B9A77A |
| Pedra e rua | pedra-clara #D8D2C6, pedra #A59E92, asfalto #55575E |
| Escuro | carvao #2F2A2B |

## Variação de tom por material

Cada material usa no máximo duas cores da sua família: a clara no corpo e a escura no que fica embaixo, atrás ou em recuo (rodapé, base, porta de armário, beiral). Não há textura nem gradiente; a variação vem só da troca de cor por parte.

## Velho e novo

As versões velha e nova de um móvel ou eletrodoméstico têm a mesma pegada no chão, a mesma origem e a mesma frente, e saem como GLBs separados (`geladeira-velha.glb`, `geladeira-nova.glb`), para o jogo trocar um pelo outro na mesma âncora. O velho é amarelado e dessaturado, com cantos mais redondos, formas mais baixas e um detalhe de desgaste (porta torta, pé calçado, mancha escura). O novo é branco frio, com linhas mais retas, um detalhe de destaque em azul e um elemento a mais que mostre a melhora (dispenser, duas portas, painel).

## Orçamento por tipo de peça

O GLB sem normais custa cerca de 27 bytes por triângulo mais uns 400 bytes por parte, então menos partes também é arquivo menor. Os números abaixo são tetos, não metas.

| Tipo | Triângulos | KB |
|---|---|---|
| Casa do jogador (sem telhado) | 2.500 | 80 |
| Telhado da casa | 400 | 15 |
| Vizinha simples | 800 | 30 |
| Vizinha chique | 1.500 | 50 |
| Móvel ou eletrodoméstico | 400 | 15 |
| Carro | 800 | 30 |
| Árvore | 300 | 12 |
| Arbusto | 120 | 6 |
| Módulo de cerca ou portão | 80 | 5 |
| Módulo de rua ou calçada | 100 | 6 |
| Canteiro | 300 | 12 |

A cena de referência inteira deve ficar perto de 15 mil triângulos e 500 KB.

## Convenções de exportação

Cada peça sai com `--sem-normais`, `--frente=+z`, `--origem=chao` e a paleta v2, e entra em `entregas/jogo/manifesto.json`. As âncoras são nós vazios `ancora-<uso>[-<n>]` em metros. Os módulos de cerca, rua e calçada têm âncoras `ancora-encaixe-a` e `ancora-encaixe-b` nas pontas, para o jogo encadear um módulo no outro sem conta. A casa tem as âncoras dos móveis no piso e o telhado sai como peça separada (`casa-jogador-telhado.glb`) com a mesma origem da casa, para o jogo esconder o telhado quando a câmera olha para dentro.
