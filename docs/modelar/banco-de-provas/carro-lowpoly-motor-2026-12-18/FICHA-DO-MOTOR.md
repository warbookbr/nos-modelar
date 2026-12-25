# Ficha do motor de carro low poly

Fatia 1 do [plano 2](../../decisoes/PLANOS-ENCERRADOS.md), aprovada pela pessoa em 2026-12-19: "sim, aprovo a ficha com o ombro e a traseira" (por: brigsd, 2026-12-19). Parte da [revisão do motor](../carro-lowpoly-base-2026-12-18/REVISAO-DO-MOTOR.md) e do que a prancha aprovada do plano 1 ensinou ([tentativas](../carro-lowpoly-base-2026-12-18/TENTATIVAS.md)). O padrão de cada parâmetro é o valor do carro de base aprovado, lido de `parametrosDoMotor()` em `procedural/pecas/carro-lowpoly-base/referencias/esqueleto.mjs`.

## Parâmetros numéricos

São 27, todos com nome do esqueleto da prancha. Razão quer dizer fração de outra medida, para o carro não quebrar quando o tamanho muda.

| Camada | Parâmetro | Unidade | Faixa | Carro de base |
| --- | --- | --- | --- | --- |
| esqueleto | comprimento | mm | 2.720 a 5.600 | 4.120 |
| esqueleto | largura, nas portas e sem ombro | mm | 1.300 a 2.100 | 1.650 |
| esqueleto | altura | mm | 1.100 a 2.100 | 1.420 |
| esqueleto | entreEixos | razão do comprimento | 0,50 a 0,72 | 0,617 |
| esqueleto | balancoDianteiro | razão do comprimento | 0,12 a 0,26 | 0,177 |
| esqueleto | diametroPneu | razão da altura | 0,34 a 0,55 | 0,437 |
| esqueleto | larguraPneu | razão do diâmetro | 0,25 a 0,50 | 0,331 |
| esqueleto | recuoDaRoda | mm | 0 a 80 | 20 |
| esqueleto | alturaDaSoleira | razão do raio do pneu | 0,5 a 1,2 | 0,726 |
| esqueleto | alturaDaCintura | razão da altura | 0,50 a 0,72 | 0,641 |
| esqueleto | folgaDoArco | razão do raio do pneu | 0,06 a 0,25 | 0,161 |
| esqueleto | ladosDoArco | contagem | 6 a 16 | 12 |
| esqueleto | ladosDoPneu | contagem | 8 a 24 | 12 |
| corpo | alturaDoNariz | razão da cintura | 0,75 a 1,00 | 0,907 |
| corpo | alturaDaCauda | razão da cintura | 0,80 a 1,05 | 0,995 |
| corpo | afunilamentoDaFrente, na planta | razão da largura | 0 a 0,20 | 0,08 |
| corpo | afunilamentoDaTraseira, na planta | razão da largura | 0 a 0,15 | 0,05 |
| estufa | baseDoParaBrisa, atrás do eixo dianteiro | razão do entre-eixos | −0,12 a 0,35 | 0,138 |
| estufa | inclinacaoDoParaBrisa, da vertical | graus | 15 a 65 | 52 |
| estufa | comprimentoDoTeto | razão do comprimento | 0,13 a 0,72 | 0,297 |
| estufa | faceCentralDoTeto | razão do teto | 0 a 0,8 | 0,491 |
| estufa | picoDoTeto, acima das bordas | mm | 5 a 60 | 30 |
| estufa | fimDaEstufa, em relação ao eixo traseiro | razão do entre-eixos | −0,296 a 0,24 | −0,031 |
| estufa | afunilamentoDaEstufa, por lado | mm | 69 a 200 | 175 |
| estufa | moldura da janela | mm | 30 a 120 | 40 |
| ombro | salienciaDoOmbro | mm | 0 a 140 | 60 |
| ombro | alturaDoOmbro, do topo do arco à cintura | razão | 0 a 1 | 0,333 |

Seis faixas foram estreitadas em 2026-12-19, depois da revisão adversarial, porque a aprovação por perfis passou a reprovar o extremo que nenhuma sonda constrói e esses extremos eram recusados a partir do padrão e de todos os cinco perfis: o recuoDaRoda começa em 0 porque a restrição `pneu-dentro-da-lataria` (recuoDaRoda ≥ 0) recusava toda a metade negativa; o comprimento começa em 2.490, o menor que o padrão constrói sem o arco dianteiro chegar a 80 mm da frente; o diametroPneu acaba em 0,55, o maior que o perfil grande constrói sem o arco passar da cintura; o comprimentoDoTeto acaba em 0,44 e o fimDaEstufa em 0,21, os maiores que o perfil alto constrói com o teto antes do vidro traseiro; e o picoDoTeto começa em 5 mm, o menor que o perfil baixo constrói sem o plano do canto do teto comer o chanfro (`canto-do-teto-nao-come-o-chanfro`). Em 2026-12-20 o afunilamentoDaEstufa passou a começar em 69 mm: com o para-brisa e o vidro traseiro rentes, de coluna a coluna, a restrição `para-brisa-dentro-da-estufa` pede o pé deles a ao menos 5 mm da face lateral da estufa, e 69 é o menor afunilamento que o perfil compacto, o mais estreito, constrói. Em 2026-12-23 três mínimos subiram, com as recusas da porta da frente sobre o arco e da estufa além da cauda, que deixaram os de antes sem perfil que os construísse: o comprimento, de 2.490 a 2.720 mm; o baseDoParaBrisa, de −0,15 a 0,09; e o fimDaEstufa, de −0,30 a −0,225 ("sim, aprovo a forma do hatch e pode encurtar os limites", por: brigsd, 2026-12-23; [tentativas](../hatch-lowpoly-2026-12-23/TENTATIVAS.md)). No mesmo dia o mínimo do fimDaEstufa desceu a −0,283, o que o perfil da perua pede; no três volumes e no hatch, as recusas da estufa além da traseira valem na faixa nova ([tentativas](../perua-lowpoly-2026-12-23/TENTATIVAS.md)). Em 2026-12-24 ele foi a −0,296, porque o perfil da perua encurtou o entre-eixos em 130 mm e a mesma traseira passou a ser fração maior dele. O máximo do comprimentoDoTeto subiu, em 2026-12-23, de 0,44 a 0,5, porque a perua longa pede teto maior para o vidro não deitar: a de 5.600 mm, com o vidro a 38 graus, pede 0,4975, e o perfil da perua de então construía até 0,5195. O mínimo dele desceu, em 2026-12-24, de 0,15 a 0,13, porque o teto da picape de cabine simples é 0,143 do comprimento ([tentativas](../picape-lowpoly-2026-12-24/TENTATIVAS.md)). Estreitar foi preferido a declarar perfil novo, porque perfil é forma que a pessoa assina. Em 2026-12-24 o máximo do fimDaEstufa subiu a 0,24, para a picape de cabine estendida, que o constrói. Em 2026-12-25 o máximo do comprimentoDoTeto subiu a 0,58, porque o teto do SUV longo é 0,569 do comprimento e o do curto, 0,561; o perfil longo constrói o extremo ([tentativas](../suv-lowpoly-2026-12-25/TENTATIVAS.md)). No mesmo dia, com a van, o máximo do comprimentoDoTeto subiu a 0,72, porque o teto dela é 0,712 do comprimento, e o mínimo do baseDoParaBrisa desceu a −0,12, porque o pé do para-brisa dela fica 0,09 do entre-eixos antes do eixo; nas outras formas a recusa `capo-de-antes-fora-da-van` mantém o mínimo de 0,09 ([tentativas](../van-lowpoly-2026-12-25/TENTATIVAS.md)).

Derivados, nunca digitados: o balanço traseiro, a bitola, o raio do arco, a inclinação do vidro traseiro, a extensão do ombro, o recorte da porta em volta do ombro (raio do ombro mais a folga) e o fim do retorno do para-choque, que desde 2026-12-24 guarda até o arco uma tira de ao menos 0,145 do raio do pneu ([tentativas](../para-choque-perto-do-arco-2026-12-24/TENTATIVAS.md)). As folgas de 20 mm do ombro à porta e ao para-choque e a largura da moldura são regras, conferidas como folga e largura declaradas (abaixo).

## Escolhas entre formas prontas

Cada eixo tem até quatro opções, e o carro de base é a primeira.

Em 2026-12-22 o padrão das escolhas da família passou ao do carro de base que a pessoa aceitou (a `TABELA` da receita dele), e não mais à primeira opção de cada uma; as faixas e os padrões numéricos acima não mudaram ([tentativas](../padrao-do-gerador-de-carro-2026-12-22/TENTATIVAS.md)).

| Eixo | Opções | Quem decide |
| --- | --- | --- |
| ombroDoArco | nenhum, lábio, bolha, caixa | a pessoa, por folha lado a lado |
| perfilDaTraseira | três volumes, dois volumes, fastback, perua, picape, SUV, van, conversível | a pessoa, por folha lado a lado |
| aro | liso (só o pneu), calota (a roda com aro, calota afundada e miolo) | a pessoa, por desenho |
| cabine | simples, estendida, dupla (construídas: as três) | a pessoa, por desenho; só muda a picape |
| portas | quatro, quatro-longo, duas (construídas: as três) | a pessoa, por desenho; só muda o SUV e a van |
| janelasDoLado | todas, so-na-frente (construídas: as duas) | a pessoa, por desenho; só muda a van |
| lugares | quatro, dois, quatro-com-barra (construídas: as três) | a pessoa, por desenho; só muda o conversível |
| perfilDaFrente | capô longo, cunha, frente curta | a pessoa, num plano seguinte |
| formaDoArco | redondo, achatado, quadrado | a pessoa, num plano seguinte |
| teto | meio plano, cumeeira | a pessoa, num plano seguinte |
| vidro | placa, rebaixado | quem conduz, por medida e crítico |

Cada perfil tem também a opção `livre`, com os pontos tirados direto de uma prancha aprovada. O armário cresce por colheita: uma forma pronta nova nasce de uma prancha aprovada, e não de invenção.

## Armário e ordem

Este plano entrega dois eixos. O primeiro é o ombro do arco, que a pessoa escolheu e que nenhuma outra camada lê. O segundo é a traseira, porque muda a silhueta inteira e prova que duas variações se combinam sem quebra. Frente, forma do arco, teto e porta ficam para um plano seguinte, decididos um a um.

## Como cada variação se mostra

Uma folha por eixo, com até quatro células lado a lado. Cada célula tem a lateral, a frontal, a de cima e uma vista em três quartos, com a silhueta do carro de base em linha fina por baixo, o nome da opção, os valores que mudaram e o número de triângulos. A pessoa aprova ou recusa cada opção, e a escolha fica gravada com as palavras dela.

## O que o plano 1 acrescenta

Folga e largura declaradas: a família e a prancha declaram a folga mínima entre duas camadas (ombro e porta, ombro e para-choque) e a largura constante de uma faixa (moldura da janela, vão da porta à coluna), e a conferência recusa quando ela é furada. Quatro das nove correções do plano 1 teriam sido pegas assim.

Agente novo por rodada: cada rodada despacha um agente novo, com um pedido curto e os arquivos de que precisa, em vez de retomar o mesmo agente. Mede-se o custo por rodada contra o plano 1, em que uma mudança pequena custou cerca de 260 mil tokens.

Intervenções separadas: cada intervenção da pessoa fica marcada como correção ou escolha.

## Pendências técnicas, decididas por quem conduz

O contrato de família ganha o tipo `escolha`, com opções nomeadas, em `src/autoria/familia.js`, servindo a qualquer família. A roda low poly sai de `ladosDoPneu` de 8 a 24 numa roda própria da família, porque a `roda-pneu` pede no mínimo 96 lados. O conferidor contra a prancha é ferramenta nova e geral, que compara os contornos 2D da família com as camadas da prancha trecho a trecho, antes de existir malha.

## Gate de saída proposto

| Medida | Limite |
| --- | --- |
| contornos da família contra a prancha, por trecho | até 5 mm |
| pontos nomeados contra a prancha | até 5 mm |
| silhueta nas três vistas | sobreposição de pelo menos 0,98 e pior desvio até 15 mm |
| folgas e larguras declaradas | nenhuma furada |
| matriz de escolhas e faixas | 100% construída ou recusada com mensagem que diz o parâmetro e o valor que serve |
| invariância por camada | mudar o ombro deixa idêntico o hash do corpo e da estufa |
| triângulos | até 1.500 no carro de base e 2.000 no pior canto da matriz |
| determinismo | duas execuções, a mesma malha |
| custo por rodada de mudança pequena | abaixo de 100 mil tokens |
| aprovação | cada opção dos dois eixos aprovada pela pessoa |
