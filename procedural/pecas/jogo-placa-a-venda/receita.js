/* jogo-placa-a-venda — placa "À VENDA" cravada no chão por uma estaca (rascunho fora dos gates): placa clara de 600 por 400 mm e 30 mm, inclinada 15 graus para trás para o texto
 * ler de cima na câmera do jogo (45° de elevação), sobre uma estaca de madeira-clara; 1,0 m de altura total. O texto são faixas planas azul-escuro, uma por traço, 3 mm à frente da placa
 * (sem textura, sem número nem marca). Origem no centro da base da estaca, no chão; frente +z. O jogo usa a placa como ponto de toque da compra da expansão. */
const m = (mm) => mm / 1000;
const rad = Math.PI / 180;

export const TABELA = {
  placa: { larg: 1000, alt: 700, esp: 40 }, inclina: 15, alturaTotal: 1400,
  estaca: { larg: 80, prof: 45 },
  texto: { alt: 233, traco: 28, vc: 17, folga: 23, espaco: 53, relevo: 3, larguras: { A: 113, V: 113, E: 90, N: 107, D: 107 }, acento: { comp: 73, graus: 55, sobe: 43 } },
};

export function derivar(T) {
  const c = Math.cos(T.inclina * rad); const s = Math.sin(T.inclina * rad);
  const topo = (T.placa.alt / 2) * c + (T.placa.esp / 2) * s; /* ponto mais alto da placa inclinada, acima do centro dela */
  const yc = T.alturaTotal - topo;
  const yEstaca = yc; /* a estaca sobe, atrás da placa, até o centro dela */
  const zc = 0; /* o centro da placa fica em z = 0, sobre a estaca: a caixa da peça fica simétrica em z em torno da estaca e a origem da exportação cai no centro da base dela */
  /* traços do texto no plano da placa: [u, v, comprimento, graus]; u para a direita, v para cima, graus giram a barra vertical em torno de z */
  const X = T.texto; const H = X.alt; const S = X.traco; const L = X.larguras; const vc = X.vc;
  const palavra = [['A', true], [' '], ['V'], ['E'], ['N'], ['D'], ['A']];
  const larg = (g) => (g === ' ' ? X.espaco : L[g]);
  const total = palavra.reduce((a, [g]) => a + larg(g), 0) + (palavra.length - 1) * X.folga;
  let x = -total / 2; const tr = [];
  const diag = (cx, cy, dx, h) => { const len = Math.hypot(dx, h); return [cx, cy, len, Math.atan2(dx, h) / rad]; };
  for (const [g, acento] of palavra) {
    const w = larg(g); const x0 = x; const x1 = x + w; const xm = x + w / 2;
    if (g === 'A') {
      tr.push(diag((x0 + xm) / 2, vc, -(w / 2), H)); /* esquerda: topo no centro */
      tr.push(diag((xm + x1) / 2, vc, w / 2, H));
      tr.push([xm, vc - H * 0.2, w * 0.56, 90]);
      if (acento) tr.push([xm - w * 0.05, vc + H / 2 + X.acento.sobe, X.acento.comp, X.acento.graus]);
    } else if (g === 'V') {
      tr.push(diag((x0 + xm) / 2, vc, w / 2, H));
      tr.push(diag((xm + x1) / 2, vc, -(w / 2), H));
    } else if (g === 'E') {
      tr.push([x0 + S / 2, vc, H, 0]);
      tr.push([(x0 + x1) / 2 + S / 4, vc + H / 2 - S / 2, w - S / 2, 90]);
      tr.push([(x0 + x1) / 2, vc, w - S, 90]);
      tr.push([(x0 + x1) / 2 + S / 4, vc - H / 2 + S / 2, w - S / 2, 90]);
    } else if (g === 'N') {
      tr.push([x0 + S / 2, vc, H, 0]); tr.push([x1 - S / 2, vc, H, 0]);
      tr.push(diag((x0 + x1) / 2, vc, w - S, H));
    } else if (g === 'D') {
      const c = S * 0.9; /* cantos cortados no lado de fora */
      tr.push([x0 + S / 2, vc, H, 0]);
      tr.push([(x0 + x1 - c) / 2, vc + H / 2 - S / 2, w - c, 90]);
      tr.push([(x0 + x1 - c) / 2, vc - H / 2 + S / 2, w - c, 90]);
      tr.push([x1 - S / 2, vc, H - 2 * c, 0]);
    }
    x += w + X.folga;
  }
  return { yc, zc, yEstaca, tracos: tr, textoLarg: total };
}

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  const D = derivar(T);
  return [
    P('estaca', `estaca de madeira-clara de ${T.estaca.larg} por ${T.estaca.prof} mm, do chão até ${Math.round(D.yEstaca)} mm, o centro da placa, atrás dela`, 'cubo'),
    P('placa', `placa clara de ${T.placa.larg} por ${T.placa.alt} por ${T.placa.esp} mm inclinada ${T.inclina} graus para trás, topo a ${T.alturaTotal} mm`, 'cubo'),
    P('texto', `"À VENDA" em ${D.tracos.length} faixas planas azul-escuro, ${T.texto.alt} mm de altura e ${Math.round(D.textoLarg)} mm de largura, ${T.texto.relevo} mm à frente da placa`, 'plano'),
  ];
}

export function gerarPassos(T) {
  const D = derivar(T); const p = [];
  const sE = { origem: { op: 'cubo', id: 1 } }; const sP = { origem: { op: 'cubo', id: 2 } };
  p.push(['cubo', { origemId: 1, larg: m(T.estaca.larg), alt: m(D.yEstaca), prof: m(T.estaca.prof), em: [0, 0, 0] }]);
  p.push(['parte', { nome: 'estaca', sel: sE }], ['material', { sel: sE, usa: 'madeira-clara' }]);
  p.push(['cubo', { origemId: 2, larg: m(T.placa.larg), alt: m(T.placa.alt), prof: m(T.placa.esp), em: [0, m(-T.placa.alt / 2), 0] }]);
  p.push(['rotaciona', { eixo: 'x', graus: -T.inclina, pivo: [0, 0, 0], sel: sP }], ['transladar', { d: [0, m(D.yc), m(D.zc)], sel: sP }]);
  p.push(['parte', { nome: 'placa', sel: sP }], ['material', { sel: sP, usa: 'branco-quente' }]);
  D.tracos.forEach(([u, v, len, graus], i) => {
    const id = 10 + i; const sel = { origem: { op: 'plano', id } };
    p.push(['plano', { origemId: id, largura: m(T.texto.traco), profundidade: m(len), em: [0, 0, 0] }]);
    p.push(['rotaciona', { eixo: 'x', graus: 90, pivo: [0, 0, 0], sel }]);
    if (graus) p.push(['rotaciona', { eixo: 'z', graus, pivo: [0, 0, 0], sel }]);
    p.push(['transladar', { d: [m(u), m(v), m(T.placa.esp / 2 + T.texto.relevo)], sel }]);
    p.push(['rotaciona', { eixo: 'x', graus: -T.inclina, pivo: [0, 0, 0], sel }], ['transladar', { d: [0, m(D.yc), m(D.zc)], sel }]);
    p.push(['parte', { nome: 'texto', sel }], ['material', { sel, usa: 'azul-escuro' }]);
  });
  return p;
}

export const MATERIAIS = { 'madeira-clara': { tipo: 'liso', cor: '#C49A72' }, 'branco-quente': { tipo: 'liso', cor: '#F5F2EB' }, 'azul-escuro': { tipo: 'liso', cor: '#2E4C80' } };

const receita = {
  meta: { nome: 'jogo-placa-a-venda', desc: 'placa clara "À VENDA" numa estaca, inclinada para trás para o texto ler de cima; ponto de toque da compra da expansão do terreno' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão, no centro da base da estaca; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'placa de venda de 0,6 por 0,4 m, clara, numa estaca de madeira, 1,0 m de altura total, com o texto "À VENDA" em faixas escuras',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura total', milimetros: 1400 },
    partes: partes(TABELA),
    criteriosDeReprovacao: ['altura total diferente de 1,0 m', 'texto ilegível na câmera do jogo', 'telefone, nome ou marca no texto', 'cor fora da paleta v2', 'abaixo de y = 0'],
  },
  contatos: [
    { par: ['estaca', 'placa'], motivo: 'a estaca sobe atrás da placa e termina no centro dela, dentro da espessura da placa inclinada (as duas se sobrepõem por uns 110 mm de altura)' },
    { par: ['placa', 'texto'], motivo: 'as faixas do texto ficam 3 mm à frente da face da placa' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
