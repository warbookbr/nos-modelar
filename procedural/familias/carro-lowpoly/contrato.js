/* contrato.js — o contrato `mecanifica.familia@1` da família carro-lowpoly, que mora em `familia.json` e é lido por `lerFamilia`
   (src/autoria/familia.js); este módulo só o reexporta para quem o importava daqui.

   Os 27 parâmetros numéricos e as faixas são os da ficha do motor
   (docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/FICHA-DO-MOTOR.md), com o padrão e o ponto médio no carro de
   base aprovado. O padrão das escolhas é, desde 2026-12-22, o do carro de base que a pessoa aceitou (a `TABELA` da receita dele), de
   modo que a chamada só com o perfil dá o carro que ela viu; as opções que eram o padrão antes seguem por nome. As duas escolhas deste plano, o ombro do arco e o perfil da traseira, listam só as opções que já têm forma
   construída ('nenhum' e 'tres-volumes'); cada opção da ficha entra no contrato quando tiver forma, e as duas restrições que só
   valem para a forma atual (`pneu-dentro-da-lataria` e `vidro-traseiro-antes-da-cauda`) voltam a ter `quando` nesse dia. A terceira escolha, `ombro`, é o ombro da cintura na seção de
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

   A aprovação é por perfis (`"aprovacao": "por-perfis"`): o canto com todos os parâmetros no mínimo e o com todos no máximo não são
   carros que se constroem, e os perfis declarados, cada um com o motivo, tomam o lugar deles. */
import contrato from './familia.json' with { type: 'json' };

export const CONTRATO = contrato;
