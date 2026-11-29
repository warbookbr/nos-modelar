/* carro-quadrado/lataria/receita/teto.js — calha preta do teto, conformados na chapa (peças a mais, sem mudar a forma da chapa). */
import { m, projetarVista } from './chapa.js';
import { nucleo } from '../../../../../nucleo/nucleo.js';
import { conformarNaChapa } from '../../../../../nucleo/conformar-na-chapa.js';

export function passosTeto(T, passosChapa, pontosChapa, proxId) {
  const passos = [];
  const stChapa = nucleo([passosChapa[0]], {}, pontosChapa, {}, null, []);
  const base = { malha: { st: stChapa }, unidade: 'm', simetria: 'x', sentido: '+' };

  /* calha: a linha preta sobe pela coluna do para-brisa e corre na beira do teto, vista de cima e de fora a 45 graus (a coluna e a quina do teto são inclinadas) */
  const c = T.calhaTeto;
  passos.push(...conformarNaChapa({
    ...base,
    vista: c.vista,
    secao: { largura: c.largura, altura: c.altura, chanfro: c.chanfro },
    deslocamentoMm: c.deslocamentoMm,
    trilho: projetarVista(c.vista, c.pontos).map(([u, v]) => [m(u), m(v)]),
    suavizarNormal: c.suavizarNormal,
    nome: 'calhaTeto',
    parte: 'calhaTeto',
    material: 'plasticoPreto',
    origemId: proxId(),
  }).passos);

  return passos;
}
