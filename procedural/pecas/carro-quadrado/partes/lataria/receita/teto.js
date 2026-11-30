/* carro-quadrado/lataria/receita/teto.js — calha preta e bagageiro do teto, conformados na chapa (peças a mais, sem mudar a forma da chapa). */
import { m, projetarVista } from './chapa.js';
import { conformarNaChapa } from '../../../../../nucleo/conformar-na-chapa.js';
import { gaiolaVarrida } from '../../../../../nucleo/gaiola-varrida.js';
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

  /* bagageiro: em cada lado uma moldura de tubo, com o trilho de cima `trilho.alturaMm` acima do teto e as pontas descendo em diagonal até os pés no teto, um poste no meio, e entre os dois lados as travessas e as ripas longitudinais, mais baixas; tudo é a parte bagageiroTeto, em tubos de seção retangular chanfrada varridos (`gaiolaVarrida`) e postos sem subdivisão. A altura do teto sai da pele, olhando de cima */
  const b = T.bagageiroTeto;
  const yTeto = (x, z) => {
    const hit = pele.raios.primeiro([x / 1000, 3, z / 1000], [0, -1, 0]);
    if (!hit) throw new Error(`o bagageiro não acha o teto em x ${x} z ${z}`);
    return hit.ponto[1] * 1000;
  };
  const secao = (largura, altura, chanfro) => {
    const a = largura / 2; const h = altura / 2; const c = chanfro;
    return [[a, h - c], [a - c, h], [-a + c, h], [-a, h - c], [-a, -h + c], [-a + c, -h], [a - c, -h], [a, -h + c]];
  };
  const tubo = (nome, trilho, quadro, sec) => {
    const g = gaiolaVarrida({ nome, trilho, quadro, secao: sec, fechada: true, tampas: true, estacoes: { passo: 60, graus: 10, flecha: 0.5 } });
    const indice = new Map(g.vertices.map((v, k) => [v, k]));
    const id = proxId();
    passos.push(['subdivisao', { origemId: id, niveis: 0, vertices: g.vertices.map((v) => g.pontos[v]), faces: g.faces.map((f) => f.map((v) => indice.get(v))) }]);
    passos.push(['parte', { nome: 'bagageiroTeto', material: 'plasticoPreto', sel: { origem: { op: 'subdivisao', id } } }]);
  };
  const tr = b.trilho;
  const yTrilho = (x, z) => yTeto(x, z) + tr.alturaMm - tr.altura / 2;
  for (const x of [b.x, -b.x]) {
    /* a moldura do lado: pé da frente, canto de cima da frente, canto de cima de trás, pé de trás; os pés com o centro do tubo `pes.embutirMm` abaixo do teto */
    const pe = (z) => [x, yTeto(x, z) - b.pes.embutirMm, z];
    tubo(`bagMoldura${x > 0 ? 'D' : 'E'}`, { pontos: [pe(b.pes.zFrente), [x, yTrilho(x, tr.zFrente), tr.zFrente], [x, yTrilho(x, tr.zTras), tr.zTras], pe(b.pes.zTras)], raios: tr.raioCanto }, { u: [1, 0, 0] }, secao(tr.largura, tr.altura, tr.chanfro));
    /* o poste do meio, do teto ao trilho */
    const zm = b.pes.zMeio;
    tubo(`bagPoste${x > 0 ? 'D' : 'E'}`, [{ reta: { de: [x, yTeto(x, zm) - b.pes.embutirMm, zm], ate: [x, yTrilho(x, zm), zm] } }], { u: [1, 0, 0] }, secao(tr.largura, b.pes.comp, tr.chanfro));
  }
  /* as travessas, de um lado ao outro, `travessas.abaixoMm` abaixo do topo do trilho, e as ripas longitudinais por cima delas, da primeira à última */
  const tv = b.travessas;
  const yTravessa = (z) => yTeto(0, z) + tr.alturaMm - tv.abaixoMm - tv.altura / 2;
  for (const z of tv.z) tubo(`bagTravessa${Math.abs(z)}`, [{ reta: { de: [-b.x, yTravessa(z), z], ate: [b.x, yTravessa(z), z] } }], { u: [0, 0, 1] }, secao(tv.largura, tv.altura, 2));
  const rp = b.ripas;
  const [zR0, zR1] = [Math.max(...tv.z) + tv.largura / 2, Math.min(...tv.z) - tv.largura / 2];
  for (const x of rp.x) {
    const y = (z) => yTravessa(z) + tv.altura / 2 + rp.altura / 2 - 1;
    tubo(`bagRipa${x < 0 ? 'm' : ''}${Math.abs(x)}`, [{ reta: { de: [x, y(zR0), zR0], ate: [x, y(zR1), zR1] } }], { u: [1, 0, 0] }, secao(rp.largura, rp.altura, 2));
  }
  return passos;
}
