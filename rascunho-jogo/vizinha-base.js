/* Gerador comum das vizinhas (rascunho fora dos gates). Medidas em mm, convertidas para metro num lugar só. Peças: caixa (cubo, com topo arredondado opcional),
 * telhado de águas (extrusão, cumeeira ao longo de x) e esfera baixa para arbusto. Nome do material = nome da cor da paleta v2. */
export const m = (mm) => mm / 1000;

export const caixa = (nome, mat, x, y, z, o = {}) => ({ tipo: 'caixa', nome, mat, x, y, z, ...o });
export const aguas = (nome, mat, x, z, yBase, yBeiral, yCume) => ({ tipo: 'aguas', nome, mat, x, z, yBase, yBeiral, yCume });
/* prisma de perfil qualquer no plano z-y, extrudado ao longo de x: pts = [[z, y], ...] em mm, em sentido horário visto de +x (como as águas) */
export const perfilX = (nome, mat, x, pts, furos) => ({ tipo: 'perfilX', nome, mat, x, pts, furos });
/* cilindro de eixo y (lathe): centro (cx, cz), raio r, de y0 a y1, em mm */
export const cilindro = (nome, mat, cx, cz, r, y0, y1, lados = 10) => ({ tipo: 'cilindro', nome, mat, cx, cz, r, y0, y1, lados });
export const arbusto = (nome, mat, cx, cz, raio, alt) => ({ tipo: 'arbusto', nome, mat, cx, cz, raio, alt });

function ondeDaAresta(dir) {
  const eixos = ['x', 'y', 'z']; const k = dir.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i >= 0);
  const [a, b] = k; const normal = [0, 0, 0]; normal[a] = dir[a];
  return { alvo: 'aresta', normal: { dir: normal, ate: 5 }, extremo: { eixo: eixos[b], lado: dir[b] > 0 ? 'max' : 'min' } };
}

export function passosDe(itens, T) {
  const p = [];
  itens.forEach((it, i) => {
    const id = i + 1;
    if (it.tipo === 'caixa') {
      const [x0, x1] = it.x; const [y0, y1] = it.y; const [z0, z1] = it.z;
      p.push(['cubo', { origemId: id, larg: m(x1 - x0), alt: m(y1 - y0), prof: m(z1 - z0), em: [m((x0 + x1) / 2), m(y0), m((z0 + z1) / 2)] }]);
      let base = { op: 'cubo', id };
      if (it.furos) { /* vãos de lado a lado, cubos subtraídos da caixa; cada furo {x, y, z} em mm */
        it.furos.forEach((f, k) => p.push(['cubo', { origemId: 10000 + id * 10 + k, larg: m(f.x[1] - f.x[0]), alt: m(f.y[1] - f.y[0]), prof: m(f.z[1] - f.z[0]), em: [m((f.x[0] + f.x[1]) / 2), m(f.y[0]), m((f.z[0] + f.z[1]) / 2)] }]));
        p.push(['subtrair', { origemId: id * 100 + 90, solidos: [{ origem: { op: 'cubo', id } }, ...it.furos.map((f, k) => ({ origem: { op: 'cubo', id: 10000 + id * 10 + k } }))] }]);
        base = { op: 'subtrair', id: id * 100 + 90 };
      }
      const origens = [base];
      if (it.arr) {
        it.arr.forEach((dir, k) => {
          const oid = id * 100 + k + 1;
          p.push(['arredondarAresta', { origemId: oid, sel: { origem: base, onde: ondeDaAresta(dir) }, raio: m(it.r || T.raio), paineis: 2 }]);
          origens.push({ op: 'arredondarAresta', id: oid });
        });
      }
      origens.forEach((origem, k) => {
        p.push(['parte', { nome: it.nome, sel: { origem } }]);
        p.push(['material', { sel: { origem }, usa: it.mat }]);
        if (k > 0) p.push(['liso', { sel: { origem } }]);
      });
    } else if (it.tipo === 'aguas') {
      const hz = (it.z[1] - it.z[0]) / 2; const zc = (it.z[0] + it.z[1]) / 2;
      const perfil = [[-hz, it.yBase], [hz, it.yBase], [hz, it.yBeiral], [0, it.yCume], [-hz, it.yBeiral]].map(([z, y]) => [-m(y), m(z + zc)]);
      p.push(['extrusao', { origemId: id, eixo: 'x', perfil, altura: m(it.x[1] - it.x[0]), em: [m(it.x[0]), 0, 0] }]);
      p.push(['parte', { nome: it.nome, sel: { origem: { op: 'extrusao', id } } }]);
      p.push(['material', { sel: { origem: { op: 'extrusao', id } }, usa: it.mat }]);
    } else if (it.tipo === 'perfilX') {
      const perfil = it.pts.map(([z, y]) => [-m(y), m(z)]);
      p.push(['extrusao', { origemId: id, eixo: 'x', perfil, altura: m(it.x[1] - it.x[0]), em: [m(it.x[0]), 0, 0] }]);
      let fim = { op: 'extrusao', id };
      if (it.furos) { /* vãos de lado a lado, como na casa: cubos subtraídos da parede contínua; cada furo {x, y, z} em mm */
        it.furos.forEach((f, k) => p.push(['cubo', { origemId: 10000 + id * 10 + k, larg: m(f.x[1] - f.x[0]), alt: m(f.y[1] - f.y[0]), prof: m(f.z[1] - f.z[0]), em: [m((f.x[0] + f.x[1]) / 2), m(f.y[0]), m((f.z[0] + f.z[1]) / 2)] }]));
        p.push(['subtrair', { origemId: id * 100 + 90, solidos: [{ origem: { op: 'extrusao', id } }, ...it.furos.map((f, k) => ({ origem: { op: 'cubo', id: 10000 + id * 10 + k } }))] }]);
        fim = { op: 'subtrair', id: id * 100 + 90 };
      }
      p.push(['parte', { nome: it.nome, sel: { origem: fim } }]);
      p.push(['material', { sel: { origem: fim }, usa: it.mat }]);
    } else if (it.tipo === 'cilindro') {
      const h = m(it.y1 - it.y0); const r = m(it.r);
      p.push(['lathe', { origemId: id, perfil: [[0, 0], [r, 0], [r, h], [0, h]], lados: it.lados, segmentosArco: 1, em: [m(it.cx), m(it.y0), m(it.cz)] }]);
      p.push(['parte', { nome: it.nome, sel: { origem: { op: 'lathe', id } } }]);
      p.push(['material', { sel: { origem: { op: 'lathe', id } }, usa: it.mat }]);
    } else if (it.tipo === 'arbusto') {
      p.push(['esfera', { origemId: id, raio: m(it.raio), aneis: 3, lados: 6, em: [m(it.cx), m(it.alt / 2), m(it.cz)] }]);
      p.push(['parte', { nome: it.nome, sel: { origem: { op: 'esfera', id } } }]);
      p.push(['material', { sel: { origem: { op: 'esfera', id } }, usa: it.mat }]);
      p.push(['liso', { sel: { origem: { op: 'esfera', id } } }]);
    }
  });
  return p;
}

export function paraReceita({ nome, desc, TABELA, itens, objeto, escala, criterios, materiais }) {
  return {
    meta: { nome, desc },
    PARAMS: TABELA,
    MATERIAIS: materiais,
    TOPO: { origem: 'centro do lote no chão, y para cima', frenteDaPeca: '+z' },
    PLANO: {
      objeto, referencias: ['referencias/alvo.md'], escala,
      partes: itens.map((it) => ({ nome: it.nome, forma: it.forma || it.nome, tecnica: it.tipo === 'cilindro' ? 'lathe' : it.tipo === 'aguas' ? 'extrusao' : it.arr ? 'arredondarAresta' : it.tipo === 'arbusto' ? 'esfera' : 'cubo' })),
      criteriosDeReprovacao: criterios,
    },
    contatos: [],
    get PASSOS() { return passosDe(itens, this.PARAMS); },
  };
}
