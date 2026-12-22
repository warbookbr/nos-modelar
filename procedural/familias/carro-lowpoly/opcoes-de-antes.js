/* opcoes-de-antes.js — as opções que eram o padrão da família até 2026-12-22, quando ele passou às escolhas do carro de base. Elas
   continuam no contrato e se pedem por nome; os testes que provam a forma delas partem daqui, e não do padrão. */
import { carroLowpoly, parametrosDoCarro } from './index.js';

export const OPCOES_DE_ANTES = Object.freeze({
  ombro: 'duplo', teto: 'tres-faces', portaMalas: 'com-quebra', topoDoParaBrisa: 'no-teto', topoDoVidroTraseiro: 'no-teto',
  fresta: 'nenhuma', paraChoque: 'na-lataria', farois: 'nenhum', lanternas: 'nenhuma', aro: 'liso', cantos: 'chanfro-inteiro',
});

/** O carro com as opções de antes ditas por nome; o que a chamada disser vence. */
export const carroDeAntes = (parametros = {}) => carroLowpoly({ ...OPCOES_DE_ANTES, ...parametros });
export const parametrosDeAntes = (parametros = {}) => parametrosDoCarro({ ...OPCOES_DE_ANTES, ...parametros });
