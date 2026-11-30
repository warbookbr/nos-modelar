/* carro-quadrado/lataria/receita/teto.js — calha preta e bagageiro do teto, conformados na chapa (peças a mais, sem mudar a forma da chapa). */
import { m, projetarVista } from './chapa.js';
import { conformarNaChapa } from '../../../../../nucleo/conformar-na-chapa.js';
import { peleDaChapa, contornosDaPorta, pontosDaCalha } from './coluna.js';

export function passosTeto(T, passosChapa, pontosChapa, proxId) {
  const passos = [];
  const pele = peleDaChapa(T, passosChapa[0], pontosChapa);
  const stChapa = pele.st;
  const base = { malha: { st: stChapa }, unidade: 'm', simetria: 'x', sentido: '+' };

  /* calha: a linha preta sobe pela coluna do para-brisa, da altura do retrovisor, faz o canto paralela ao vão da porta e corre na beira do teto, vista de cima e de fora a 45 graus (a coluna e a quina do teto são inclinadas) */
  const c = T.calhaTeto;
  passos.push(...conformarNaChapa({
    ...base,
    vista: c.vista,
    secao: { largura: c.largura, altura: c.altura, chanfro: c.chanfro },
    deslocamentoMm: c.deslocamentoMm,
    trilho: projetarVista(c.vista, pontosDaCalha(T, pele, contornosDaPorta(T, pele))).map(([u, v]) => [m(u), m(v)]),
    suavizarNormal: c.suavizarNormal,
    nome: 'calhaTeto',
    parte: 'calhaTeto',
    material: 'plasticoPreto',
    origemId: proxId(),
  }).passos);

  /* bagageiro: duas barras longitudinais erguidas sobre o teto, presas em pés, com travessas entre elas; tudo é a parte bagageiroTeto */
  const b = T.bagageiroTeto;
  const peca = (nome, trilho, secao, deslocamentoMm, extra = {}) => conformarNaChapa({
    ...base,
    vista: 'y',
    secao,
    deslocamentoMm,
    trilho: trilho.map(([x, z]) => [m(x), m(z)]),
    nome,
    parte: 'bagageiroTeto',
    material: 'plasticoPreto',
    origemId: proxId(),
    ...extra,
  }).passos;
  passos.push(...peca('barraBagageiro', [[b.x, b.z0], [b.x, b.z1]], b.barra, b.barra.deslocamentoMm, { suavizarNormal: b.suavizarNormal }));
  for (const z of b.pes.z) passos.push(...peca(`peBagageiro${Math.abs(z)}`, [[b.x, z + b.pes.comp / 2], [b.x, z - b.pes.comp / 2]], b.pes, b.pes.deslocamentoMm, { suavizarNormal: 0 }));
  for (const z of b.travessas.z) passos.push(...peca(`travessaBagageiro${Math.abs(z)}`, [[-b.x, z], [0, z], [b.x, z]], b.travessas, b.travessas.deslocamentoMm, { suavizarNormal: 0, simetria: undefined }));
  return passos;
}
