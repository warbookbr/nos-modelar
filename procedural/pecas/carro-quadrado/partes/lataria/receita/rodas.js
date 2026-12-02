/* carro-quadrado/lataria/receita/rodas.js — a roda com pneu, aro e calota nas quatro posições do andaime e o forro preto de cada arco. */
import { m } from './chapa.js';
import { gaiolaVarrida } from '../../../../../nucleo/gaiola-varrida.js';

/* as quatro posições: o centro em x ±T.rodas.x e, em z e y, o centro do arco dianteiro ou traseiro (o mesmo do `andaime.json`) */
const posicoes = (T) => [
  { nome: 'dianteiraDireita', sinal: 1, arco: T.arcos.dianteiro },
  { nome: 'dianteiraEsquerda', sinal: -1, arco: T.arcos.dianteiro },
  { nome: 'traseiraDireita', sinal: 1, arco: T.arcos.traseiro },
  { nome: 'traseiraEsquerda', sinal: -1, arco: T.arcos.traseiro },
];

/* o forro: uma casca de revolução em volta do eixo da roda, só na metade de cima do arco (do chão de um lado ao chão do outro), de x `xDentro` a `xFora` e de
   `raioMedio` ± `espessura` / 2; fica dentro do furo do arco, entre o pneu e a aba da chapa */
export function derivarForros(T) {
  const f = T.rodas.forro;
  const varridos = {};
  for (const { nome, sinal, arco } of posicoes(T)) {
    const R = f.raioMedio;
    /* as pontas descem até `yDoChao`, salvo do lado em que o para-choque encosta no arco, onde param na altura da ponta do contorno do arco (`arco.yBase`), acima da base do para-choque */
    const [yF, yT] = (arco.yBase ?? [f.yDoChao, f.yDoChao]).map((y) => Math.max(y, f.yDoChao));
    const angMin = Math.asin((yF - arco.y) / R);
    const angMax = Math.PI - Math.asin((yT - arco.y) / R);
    const largura = f.xFora - f.xDentro;
    const x0 = sinal * f.xDentro;
    varridos[nome] = gaiolaVarrida({
      nome: `forro_${nome}`,
      trilho: [{ arco: { centro: [x0, arco.y, arco.z], eixo: [1, 0, 0], de: [x0, arco.y + R * Math.sin(angMin), arco.z + R * Math.cos(angMin)], graus: (-(angMax - angMin) * 180) / Math.PI } }],
      quadro: { u: [1, 0, 0] },
      secao: sinal > 0
        ? [{ u: 0, v: -f.espessura / 2 }, { u: largura, v: -f.espessura / 2 }, { u: largura, v: f.espessura / 2 }, { u: 0, v: f.espessura / 2 }]
        : [{ u: 0, v: -f.espessura / 2 }, { u: 0, v: f.espessura / 2 }, { u: -largura, v: f.espessura / 2 }, { u: -largura, v: -f.espessura / 2 }],
      fechada: true,
      tampas: true,
      estacoes: { passo: 100, graus: 7.5, flecha: 0.5 },
    });
  }
  return varridos;
}

export function passosRodas(T, varridosForro, proxId) {
  const passos = [];
  const r = T.rodas;
  const perfil = (lista, sinal) => (sinal > 0 ? lista : [...lista].reverse()).map(([raio, axial]) => [m(raio), m(sinal * axial)]);
  /* o pneu: o contorno do corte, com o ombro redondo e a banda reta, fechado voltando ao primeiro ponto; o aro com o prato rebaixado; a calota no miolo.
     Os perfis são [raio, posição no eixo] com o lado de fora em +axial, e o da roda esquerda sai espelhado em x */
  const pneu = [[r.assento, -r.largura * 0.38], [r.raio - 44, -r.largura / 2], [r.raio - 14, -r.largura * 0.49], [r.raio, -r.largura * 0.4], [r.raio, r.largura * 0.4], [r.raio - 14, r.largura * 0.49], [r.raio - 44, r.largura / 2], [r.assento, r.largura * 0.38], [r.assento, -r.largura * 0.38]];
  const aro = [[0, 64], [r.assento * 0.58, 64], [r.assento * 0.92, 84], [r.assento, r.largura * 0.44], [r.assento, 60], [0, 60]];
  const calota = [[0, 64], [r.calota, 64], [r.calota + 6, 76], [r.calota * 0.7, 84], [0, 84]];
  for (const { nome, sinal, arco } of posicoes(T)) {
    const em = [m(sinal * r.x), m(arco.y), m(arco.z)];
    for (const [lista, material] of [[pneu, 'plasticoFosco'], [aro, 'escapamento'], [calota, 'frisoClaro']]) {
      const id = proxId();
      passos.push(['lathe', { origemId: id, eixo: 'x', lados: 32, perfil: perfil(lista, sinal), em }]);
      passos.push(['parte', { nome: 'rodas', sel: { origem: { op: 'lathe', id } }, material }]);
    }
    const idF = proxId();
    const g = varridosForro[nome];
    passos.push(['subdivisao', { origemId: idF, vertices: g.vertices, faces: g.faces, vincos: g.vincos, cantos: g.cantos, borda: 'cantos', niveis: 0 }]);
    passos.push(['parte', { nome: 'forroDosArcos', sel: { origem: { op: 'subdivisao', id: idF } }, material: 'plasticoFosco' }]);
  }
  return passos;
}
