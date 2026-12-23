# Tentativas: o hatch no gerador de carro low poly

Plano: [o gerador faz hatch](../../planos/2026-12-23-hatch-no-gerador-de-carro.md). Os três esboços para a pessoa escolher saíram do sedã com o fim da estufa levado à ponta do carro, todos com 3.750 por 1.650 por 1.450 mm: [de lado](esbocos-lateral.png) e [em três quartos](esbocos-isometrica.png). São esboços de caráter, e não medida.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O sedã com `fimDaEstufa` no limite já faz um hatch | `npm run variantes` com `fimDaEstufa` -0,21 e `comprimentoDoTeto` 0,44 e 0,34 | a silhueta lê como hatch, mas a estufa passa da face de trás e deixa uma aba no ar, e nada recusa | descartada como forma final; serve de esboço |
| Um perfil próprio, sem cauda, em que a lataria desce do pé do vidro direto à face de trás, tira a aba | perfil `hatch` com `fimDaEstufa` -0,194 | o pé do vidro fica 28,9 mm à frente da face de trás; 0 face da estufa além dela; carroceria fechada; 1.694 triângulos; os 5 perfis do sedã com o mesmo hash | adotada; a pessoa aprovou a forma |
| O ponto mais de trás do corpo inteiro serve de régua para a aba | a aba plantada (`fimDaEstufa` -0,21) medida contra ele | 0 face acusada no hatch, porque o pé do vidro é ponto do corpo também | descartada; a régua mede o corpo abaixo do pé da estufa e acusa a aba |
| A recusa da porta sobre o arco vale também no sedã sem mexer nas faixas | a restrição sobre o padrão e os 6 perfis, com cada extremo de faixa | 0 perfil recusado, mas `baseDoParaBrisa` -0,15 e `comprimento` 2.490 ficam sem perfil que os construa; o menor valor que constrói é 0,082 e 2.710 mm | adotada, com os mínimos em 0,09 e 2.720 mm |
| A recusa da estufa além da cauda vale também no sedã sem mexer nas faixas | a restrição sobre o padrão e os 6 perfis, com cada extremo de faixa | 0 perfil recusado, mas `fimDaEstufa` -0,3 fica sem perfil que o construa; o menor valor que constrói é -0,230 | adotada com 20 mm de folga e o mínimo em -0,225: em -0,23 o `grande` ficava com 1,2 mm de tampa e um triângulo de razão 0,0003 |
| A tampa com a quebra ou sem ela também deixa a estufa passar da cauda | as três opções de `portaMalas` com `fimDaEstufa` no limite que o contrato aceita | com `com-quebra` e `sem-quebra`, `vidro-traseiro-antes-da-cauda` já para o pé do vidro 0,3 a 1,2 mm à frente da cauda, e 0 face faz aba; só `tampa-no-pe` passava, em até 343 mm | a recusa nova cobre só `tampa-no-pe` |
| `perfilDaTraseira: 'hatch'` sozinho sobre o carro de base dá um hatch | a rampa do pé do vidro à face de trás, por distância | o pé fica a 608,7 mm da face; a rampa tem 72,8 graus a 28,9 mm (o perfil), 31,9 a 150 mm e 19,0 a 271 mm | recusado acima de 150 mm, com o `fimDaEstufa` que serve na mensagem |
| O chanfro da planta fica escondido no canto reto | quanto ele passa da face da luz, na frente e atrás | compacto 3,9 e 19,1 mm; baixo 2,5 na frente; hatch 0,6 e 14,8; base, grande e alto não passam | corrigido: o chanfro acaba na face da luz a 45 graus, 0,00 mm nos três, e os outros três seguem com o mesmo hash |

## A escolha da pessoa

Depois das imagens, a pessoa aprovou a forma e os três mínimos novos: "sim, aprovo a forma do hatch e pode encurtar os limites" (por: brigsd, 2026-12-23). Ela viu então o corte ao lado da lanterna: "na verdade tem esse cantinho estranho ali que marquei, parece um chanfro" (por: brigsd, 2026-12-23).

A forma é a do esboço 1, a traseira em pé: "a traseira em pé, pode seguir com ela, só cuide porque a traseira superior do caso passou a traseira inferior como mostra a imagem" (por: brigsd, 2026-12-23). A pessoa circulou na vista lateral a ponta em que o pé do vidro de trás passa da face de trás da lataria. Vira condição da forma: na lateral, a parte de cima não passa da parte de baixo.

## O canto da lanterna

A pessoa circulou o canto de trás do hatch: "na verdade tem esse cantinho estranho ali que marquei, parece um chanfro" (por: brigsd, 2026-12-23). Era o chanfro da planta passando da face da luz, 14,8 mm no hatch e 19,1 no compacto, apesar de `cantos: 'reto'`. A correção e o teste ficaram na família. O [antes e depois do canto](canto-antes-depois.png) e os [três carros inteiros](tres-quartos-antes-depois.png) foram à pessoa: "sim, aceito o canto corrigido nos três e pode enviar" (por: brigsd, 2026-12-23).

## A prova da skill

Um agente novo fez um hatch de 4.050 por 1.740 por 1.540 mm só com a skill ([imagem](prova-da-skill.png)): medidas exatas, 1.662 triângulos, malha fechada, nenhuma recusa nem correção de forma, em 299 s e 134.395 tokens. Não foi cega, porque o contexto da sessão levou a ele falas da pessoa, e foi um caso fácil, perto do perfil, que não exercitou as recusas. O texto de origem do carro de base ("chão sob o centro do carro") não confere: a origem fica no meio entre os eixos.

O crítico deu 8 ao hatch da prova, sem defeito estrutural; apontou o vidro de trás a 31 graus da vertical como deitado para "em pé", e ele fica, porque o perfil aprovado tem 30.
