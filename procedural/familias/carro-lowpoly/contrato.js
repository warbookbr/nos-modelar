/* contrato.js — o contrato `mecanifica.familia@1` da família carro-lowpoly, que mora em `familia.json` e é lido por `lerFamilia`
   (src/autoria/familia.js); este módulo só o reexporta para quem o importava daqui.

   Os 27 parâmetros numéricos e as faixas são os da ficha do motor
   (docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/FICHA-DO-MOTOR.md), com o padrão e o ponto médio no carro de
   base aprovado. O padrão das escolhas é, desde 2026-12-22, o do carro de base que a pessoa aceitou (a `TABELA` da receita dele), de
   modo que a chamada só com o perfil dá o carro que ela viu; as opções que eram o padrão antes seguem por nome. O ombro do arco e o perfil da traseira listam só as opções que já têm forma
   construída ('nenhum', e 'tres-volumes', 'hatch', 'perua', 'picape', 'suv', 'van' e 'conversivel'); cada opção da ficha entra no contrato quando tiver forma, e a restrição
   `pneu-dentro-da-lataria`, que só vale para o arco atual, volta a ter `quando` nesse dia. Quatro restrições são de 2026-12-23.
   As da estufa medem o pé do vidro traseiro onde o esqueleto o põe, na altura do pé da estufa (0,166667 da cintura à borda do
   teto, mais a queda de 0,007299 da soleira à cintura), contra o alto da
   face de trás (0,924706) no hatch e na perua, de que ele fica de 20 a 150 mm à frente, e contra a cauda, com 20 mm de folga, no três volumes com `tampa-no-pe`; com as
   outras duas tampas, `vidro-traseiro-antes-da-cauda` já o segura. A da porta, em qualquer carro com fresta, mede a linha vertical da
   porta dianteira, o joelho do vão das portas: 0,061798 e 0,034039 saem das frações do joelho e da coluna B, e o segundo termo do `min`
   é a trava de três molduras. A do farol e a do para-choque (2026-12-24) descontam a tira de lataria antes do arco, 0,145 do raio do pneu
   (`TIRA_ANTES_DO_ARCO`, `contornos.js`), e por isso o arco entra nelas com 1,145 + `folgaDoArco`. A perua (2026-12-23) tem a dela, com a coluna do meio em 0,445424 no lugar de 0,489074 e o joelho a 0,07633 do caminho até ela, no lugar de 0,069598, outra para a linha de
   trás da porta contra o arco traseiro e a da coluna de trás, que mede a janela onde o esqueleto a põe: 0,111221 do caminho do vidro à
   coluna do meio, no alto da janela. No hatch e na perua, a do vidro deitado é a tangente de 42 graus vezes a altura do pé do vidro à
   borda do teto (0,900404 × 0,833333 = 0,750337): os perfis têm 30 e 37,8 graus, e a 49 a perua parecia de traseira caída. A picape (2026-12-24)
   tem cinco, que leem a parede da cabine no fim do teto (0,958333 da altura do pé do para-brisa à borda do teto) e as medidas da caçamba (`CACAMBA`, `contornos.js`):
   o piso a 0,462647 da soleira à cintura, ou 20 mm acima do para-choque de trás (0,618785 da cauda), a capa de 40 mm sobre o arco, a
   borda de dentro da tampa a 0,8845 do balanço de trás mais a parede de 70, e a porta com o fim a 0,918531 da cabine e o joelho a 0,1141
   do caminho até ele (0,0588423 e 0,104804). As da borda e do piso valem nas três cabines, e as outras três, na
   `simples`. Na `estendida` e na `dupla`, a parede é a reta do fim do teto ao pé do `fimDaEstufa`, lida como o vidro do hatch, e cada uma tem as
   frações dela: a porta acaba a 0,710244 e a 0,562795 da cabine, com o joelho a 0,110837 e a 0,118882 do caminho. A janela fixa deixa atrás dela
   0,171894 do caminho da parede à porta; a porta de trás da dupla vai a 0,061358 dele no alto e, embaixo, a 1,4118 raio do arco à frente do
   eixo. O teto plano curto demais e o canto do teto de três faces não têm versão na picape: as recusas da caçamba e da janela da porta chegam
   antes, numa busca pelas faixas inteiras. O SUV (2026-12-25) tem dez: a da porta
   contra o arco da frente e a da traseira, do pé na face de trás ao fim do teto, valem nas três opções de `portas`, e as da janela da
   frente, da porta de trás e da janela fixa, uma por opção, com as frações de `PORTAS_DO_SUV`. Nas contas, 0,924706 é a face de trás, 0,86454
   é 0,906207 menos 0,041667, 130 é a coluna da frente (75 mais 55 mm) e 1,15 é o círculo da porta de trás. As do teto curto e do canto do teto
   não têm versão nele, pelo mesmo motivo da picape. A van (2026-12-25) usa a da traseira do SUV e tem dez: o capô de ao menos 350 mm, a linha da
   porta por cima da roda a 60 mm da cintura e, por opção de `portas`, com as frações de `PORTAS_DA_VAN`, a porta da frente (a janela no alto e a
   chapa embaixo, atrás do círculo do arco), a de trás e a janela fixa, esta só com `janelasDoLado` em `todas`. O pé do para-brisa antes de
   0,09 do entre-eixos é só dela: `capo-de-antes-fora-da-van` guarda o mínimo dos outros. O conversível (2026-12-25) tem
   treze, que leem as medidas de `cabine-aberta.js` e `interior.js`. Nas contas, 0,992701 da soleira à cintura é a borda do vão, 0,469697 da largura menos
   60 a meia largura dele, `alturaDaSoleira` mais 300 mm o assento, 1,030776 a tangente da parede inclinada (0,25) ao arco de trás com a capa de 35, e as
   frações por opção são as de `LUGARES` (`contornos.js`): o fim da porta e o do vão, do pé do para-brisa ao eixo de trás. A do espaço atrás dos bancos
   de dois lugares e a do para-brisa baixo saíram: a busca pelas faixas inteiras não acha pedido em que elas recusem sozinhas. A terceira escolha, `ombro`, é o ombro da cintura na seção de
   frente (os vincos no pé das janelas e nas bordas do capô e do porta-malas), com três formas construídas ('duplo', o da
   prancha, 'simples' e 'reto'), pedida pela pessoa em 2026-12-20 para escolher olhando as três. `teto` e `portaMalas` (a tampa com a
   quebra, sem ela ou no pé da estufa, da rodada 4 do carro de base) são escolhas do mesmo modo, e
   `topoDoParaBrisa` e `topoDoVidroTraseiro` (o alto do vidro no teto, na altura do alto das janelas laterais, pedido pela pessoa em
   2026-12-20, ou na do corte das portas, em 2026-12-21) também. As
   restrições são as de construção que a revisão do motor lista
   (docs/modelar/banco-de-provas/carro-lowpoly-base-2026-12-18/REVISAO-DO-MOTOR.md, "Restrições e mensagens"), e cada uma diz em
   `ajustar` os parâmetros cujo valor que serve a recusa calcula. As que leem uma forma colhida usam a fração dela: 0,041667
   (altura do pé do para-brisa entre a cintura e a borda do teto) e 0,908219 (o nariz entre o eixo dianteiro e a ponta), da
   frente, e 0,876471 (a cauda entre o eixo traseiro e a ponta), da traseira de três volumes.

   Fora da ficha entrou, em 2026-12-26, a `escalaDaCabine`, que encolhe juntas as medidas de gente da cabine aberta: o conversível do estilo
   `brinquedo` tem cerca de 0,7 do tamanho, e com bancos de gente ele não passava de 3,9 m para baixo. As restrições `conversivel-*` a
   multiplicam em cada milímetro delas; em 1, o valor de todo perfil, a conta é a de antes.

   Os estilos (`estilos`) são de 2026-12-26 (docs/modelar/banco-de-provas/estilos-low-poly-2026-12-26). O `brinquedo` troca oito restrições
   que guardam uma medida do estilo de hoje: as três da caçamba curta pedem 650 mm no lugar de 1.000, e as cinco da porta estreita do
   SUV e da van perdem o termo de baixo, o da linha da porta atrás do arco, que ele não desenha; a versão `-com-fresta` de cada uma traz a
   conta inteira de volta quando o pedido quer a fresta.

   A escolha `detalhe` é de 2026-12-27 (docs/modelar/banco-de-provas/niveis-de-detalhe-do-carro-2026-12-27): em `detalhado`, o mesmo carro
   ganha as peças de `detalhado.js`, e o estilo `detalhado` é o nome curto dela, com os 19 perfis assinados à parte. Os outros estilos ainda
   não têm esse carro, e quem os recusa é `conferirDetalhado`, em código.

   A terceira opção de `detalhe`, `realista`, é de 2026-12-28 (docs/modelar/banco-de-provas/lataria-curva-2026-12-27): o carro inteiro sai de
   `realista.js`, com a chapa curva, e traz escolhas só dele: `construcao`, `farol` e, com as construções `portas` e `interior`, a abertura de cada porta.
   Nas duas os para-choques também são peças, sem escolha própria.
   A abertura é escolha de três posições, e não número, porque a aprovação por perfis sonda o extremo de todo número no carro simples, onde ela
   não existe; o ângulo livre está em `carroRealistaDe`. Quem recusa o que não sai é `conferirPedido` (`realista-pedido.js`), em código, e
   as escolhas ficam fora da identidade dos outros carros. Não há estilo com o nome dela, porque um
   estilo pede a assinatura dos 19 perfis, e por ora só o sedã, o hatch e o SUV saem.

   A aprovação é por perfis (`"aprovacao": "por-perfis"`): o canto com todos os parâmetros no mínimo e o com todos no máximo não são
   carros que se constroem, e os perfis declarados, cada um com o motivo, tomam o lugar deles. */
import contrato from './familia.json' with { type: 'json' };

export const CONTRATO = contrato;
