# Tentativas: o hatch no gerador de carro low poly

Plano: [o gerador faz hatch](../../planos/2026-12-23-hatch-no-gerador-de-carro.md). Os três esboços para a pessoa escolher saíram do sedã com o fim da estufa levado à ponta do carro, todos com 3.750 por 1.650 por 1.450 mm: [de lado](esbocos-lateral.png) e [em três quartos](esbocos-isometrica.png). São esboços de caráter, e não medida.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O sedã com `fimDaEstufa` no limite já faz um hatch | `npm run variantes` com `fimDaEstufa` -0,21 e `comprimentoDoTeto` 0,44 e 0,34 | a silhueta lê como hatch, mas a estufa passa da face de trás e deixa uma aba no ar, e nada recusa | descartada como forma final; serve de esboço |
| Um perfil próprio, sem cauda, em que a lataria desce do pé do vidro direto à face de trás, tira a aba | perfil `hatch` com `fimDaEstufa` -0,194 | o pé do vidro fica 28,9 mm à frente da face de trás; 0 face da estufa além dela; carroceria fechada; 1.694 triângulos; os 5 perfis do sedã com o mesmo hash | adotada; espera a aprovação da pessoa |
| O ponto mais de trás do corpo inteiro serve de régua para a aba | a aba plantada (`fimDaEstufa` -0,21) medida contra ele | 0 face acusada no hatch, porque o pé do vidro é ponto do corpo também | descartada; a régua mede o corpo abaixo do pé da estufa e acusa a aba |
| A recusa da porta sobre o arco vale também no sedã sem mexer nas faixas | a restrição sobre o padrão e os 6 perfis, com cada extremo de faixa | 0 perfil recusado, mas `baseDoParaBrisa` -0,15 e `comprimento` 2.490 ficam sem perfil que os construa; o menor valor que constrói é 0,082 e 2.710 mm | parada, à espera de decisão; no hatch, adotada |
| A recusa da estufa além da cauda vale também no sedã sem mexer nas faixas | a restrição sobre o padrão e os 6 perfis, com cada extremo de faixa | 0 perfil recusado, mas `fimDaEstufa` -0,3 fica sem perfil que o construa; o menor valor que constrói é -0,230 | parada, à espera de decisão; no hatch, adotada |

## A escolha da pessoa

A forma é a do esboço 1, a traseira em pé: "a traseira em pé, pode seguir com ela, só cuide porque a traseira superior do caso passou a traseira inferior como mostra a imagem" (por: brigsd, 2026-12-23). A pessoa circulou na vista lateral a ponta em que o pé do vidro de trás passa da face de trás da lataria. Vira condição da forma: na lateral, a parte de cima não passa da parte de baixo.
