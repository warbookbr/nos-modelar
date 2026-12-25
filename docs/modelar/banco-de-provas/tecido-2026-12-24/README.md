# Tecido: a linha de base dos panos feitos à mão

Provas do plano [tecido](../../decisoes/PLANOS-ENCERRADOS.md). As tentativas estão em [`TENTATIVAS.md`](TENTATIVAS.md).

## Decisão Agent-First

O pedido do pano é ENVOLVER, como família; a malha sai pela operação `subdivisao` e pelo exportador glTF, os dois USAR DIRETO; o dado de movimento e a coordenada de textura que acompanha o pano são ADIAR, porque o jogo não lê nenhum dos dois.

## Fatia 1: os panos de hoje

A medida é `medir.mjs`, desta pasta, sobre os `.glb` que o jogo tem na árvore de trabalho dele em 2026-12-24 (sha256 começando por `390a7d9878d7ede4`, `adcae8a5924d10a4` e `2eaca9b8576fa154`). Ela reparte cada triângulo do pano em 64, porque a quina do apoio pode entrar no meio de uma face sem que nenhum vértice entre. `--controle` mede uma forma certa e duas erradas.

| Pano | Triângulos | Contra | Mais fundo dentro | O mesmo só nos vértices |
| --- | ---: | --- | ---: | ---: |
| cobertor do leito | 204 | colchão | 3,0 mm | 0 mm |
| dobra do lençol | 100 | colchão | 15,0 mm | 2,0 mm |
| dobra do lençol | 100 | cobertor | 12,1 mm | 5,1 mm |
| cortina do leito | 536 | argola | 5,2 mm | 0 mm |
| toalha e fralda dobradas | 20 cada | a de baixo e a prateleira | 0 mm | 0 mm |
| toalha enrolada | 24 cada | a prateleira | 4,4 mm | 4,4 mm |
| toalha enrolada de cima | 24 | a de baixo | 8,6 mm | 0 mm |

O ponto encostado na face do apoio pode contar como dentro com fundo de 0 mm, e por isso vale a coluna do fundo, e não a contagem de pontos. A argola prende a cortina, e o encaixe dela é de propósito.

Três fatos orientam as fatias seguintes. Medir só os vértices esconde o defeito, então a colisão e a régua valem na face inteira. O cobertor e a dobra só cobrem a parte plana da cama (z de 862 a 1.916 mm, e a dobra do colchão está em 770 mm), então a prova das costas erguidas pede um pano que suba por elas. Os dois panos do leito somam 304 triângulos, e a cortina já usa 536 dos 600 do teto.
