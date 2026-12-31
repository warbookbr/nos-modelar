/* defeitos.js — planta em qualquer corpo um defeito descrito como dado (`defeitos-plantados.json`), para o teste ver se alguma medida o acusa. Não mexe na malha que recebe.
 *
 * O `lugar` de um defeito é `{ de, ate, u, desvio }`: a fração `u` do caminho do pivô do osso `de` ao do osso `ate`, mais `desvio` [x, y, z] em frações desse
 * caminho; assim o mesmo dado serve a um corpo de outra altura. O ponto escolhido é o vértice mais perto, e o anel, o de centro mais perto. As operações em `OPERACOES`
 * são o vocabulário: roupa e ossada acrescentam os defeitos delas no dado, e operação nova só quando nenhuma destas os descreve.
 *
 * `escapaDeLonge` declara o defeito que a conferência não vê na versão de longe de todo corpo, e diz o que se observou; `defeitos-de-longe.test.mjs` cobra a declaração. */
const distancia = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

function ferramentas(malha, esqueleto, defeito) {
  const falha = (diz) => { throw new Error(`defeito '${defeito.id}': ${diz}`); };
  const osso = (nome) => esqueleto.ossos.find((o) => o.nome === nome) ?? falha(`o esqueleto não tem o osso '${nome}'`);
  const pivo = (nome) => osso(nome).pivo.map((x) => x * 1000);
  const trecho = (de, ate) => { const a = pivo(de), d = pivo(ate).map((x, e) => x - a[e]); return { a, d, comprimento: Math.hypot(...d) }; };
  const lugar = ({ de, ate, u, desvio = [0, 0, 0] }) => { const { a, d, comprimento } = trecho(de, ate); return a.map((x, e) => x + d[e] * u + desvio[e] * comprimento); };
  const perto = (p, n = 1) => malha.vertices.map((v, i) => [distancia(v, p), i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, n).map(([, i]) => i);
  const centro = (a) => [0, 1, 2].map((e) => a.vs.reduce((s, v) => s + malha.vertices[v][e], 0) / a.vs.length);
  const anel = (p) => {
    const l = (malha.aneis ?? []).filter((a) => a.vs.length >= 8); if (!l.length) falha('a malha não tem anel de 8 pontos ou mais');
    return l.reduce((b, a) => (distancia(centro(a), p) < distancia(centro(b), p) ? a : b));
  };
  /* troca os pesos dos pontos em que `novo` devolve um mapa; se nenhum muda, o defeito não foi plantado */
  const pesar = (novo) => {
    let mudou = 0; const pesos = malha.pesos.map((w, i) => { const n = novo(w, i); if (!n) return w; mudou += 1; return n; });
    return mudou ? { ...malha, pesos } : falha('nenhum ponto do corpo serve a ele');
  };
  const escalar = (m, a, fator) => { const c = centro(a), s = new Set(a.vs); return { ...m, vertices: m.vertices.map((p, i) => (s.has(i) ? p.map((x, e) => c[e] + (x - c[e]) * fator) : p)) }; };
  /* onde o ponto cai no caminho, em fração dele */
  const naAltura = (de, ate) => { const { a, d, comprimento } = trecho(de, ate); return (i) => malha.vertices[i].reduce((s, x, e) => s + (x - a[e]) * d[e], 0) / comprimento ** 2; };
  return { falha, osso, pivo, trecho, lugar, perto, anel, pesar, escalar, naAltura };
}

export const OPERACOES = Object.freeze({
  /* os `pontos` mais perto de cada lugar passam a ter estes pesos */
  prender: ({ lugar: l, pontos = 1, pesos }, f) => { Object.keys(pesos).forEach(f.osso); const vs = new Set(f.perto(f.lugar(l), pontos)); return f.pesar((_, i) => (vs.has(i) ? new Map(Object.entries(pesos)) : null)); },
  'prender-anel': ({ lugar: l, pesos }, f) => { Object.keys(pesos).forEach(f.osso); const vs = new Set(f.anel(f.lugar(l)).vs); return f.pesar((_, i) => (vs.has(i) ? new Map(Object.entries(pesos)) : null)); },
  /* os pontos dos ossos `com` que estão entre as frações `acima` e `abaixo` do caminho vão inteiros a outro osso */
  'trocar-trecho': ({ de, ate, com, acima = -Infinity, abaixo = Infinity, para }, f) => { f.osso(para); const t = f.naAltura(de, ate); return f.pesar((w, i) => (com.some((o) => w.has(o)) && t(i) > acima && t(i) < abaixo ? new Map([[para, 1]]) : null)); },
  /* o peso dividido entre um osso e o pai dele vira um lado só, pelo lado do pivô em que o ponto está */
  'dobra-dura': ({ osso, ate }, f) => { const pai = f.osso(osso).pai, t = f.naAltura(osso, ate); return f.pesar((w, i) => (w.has(osso) && w.has(pai) ? new Map([[t(i) < 0 ? pai : osso, 1]]) : null)); },
  /* os pontos do osso atrás de `ate_z`, em frações do caminho do pivô do pai ao dele, vão inteiros ao pai */
  'prender-no-pai': ({ osso, ate_z: limite }, f) => { const pai = f.osso(osso).pai, { comprimento } = f.trecho(pai, osso), z = f.pivo(osso)[2] + limite * comprimento; return f.pesar((w, i) => (w.has(osso) && f.vertices[i][2] < z ? new Map([[pai, 1]]) : null)); },
  /* o osso perde o peso que tem, que vai ao pai */
  'tirar-osso': ({ osso }, f) => { const pai = f.osso(osso).pai; return f.pesar((w) => { if (!w.has(osso)) return null; const n = new Map(w); n.set(pai, (n.get(pai) ?? 0) + n.get(osso)); n.delete(osso); return n; }); },
  /* quem pesa inteiro no osso passa a ter estes pesos */
  repartir: ({ osso, pesos }, f) => { f.osso(osso); Object.keys(pesos).forEach(f.osso); return f.pesar((w) => (w.size === 1 && w.has(osso) ? new Map(Object.entries(pesos)) : null)); },
  /* o ponto mais perto do lugar salta `vetor`, em frações do caminho do lugar */
  mover: ({ lugar: l, vetor }, f, malha) => { const [v] = f.perto(f.lugar(l)), { comprimento } = f.trecho(l.de, l.ate); return { ...malha, vertices: malha.vertices.map((p, i) => (i === v ? p.map((x, e) => x + vetor[e] * comprimento) : p)) }; },
  /* o anel mais perto de cada lugar tem o raio multiplicado por `fator` */
  'escalar-anel': ({ lugares, fator }, f, malha) => lugares.reduce((m, l) => f.escalar(m, f.anel(f.lugar(l)), fator), malha),
});

/** A malha com o defeito plantado. */
export function plantar(malha, esqueleto, defeito) {
  const operacao = OPERACOES[defeito.operacao]; if (!operacao) throw new Error(`defeito '${defeito.id}': a operação '${defeito.operacao}' não existe (${Object.keys(OPERACOES).join(', ')})`);
  return operacao(defeito, { ...ferramentas(malha, esqueleto, defeito), vertices: malha.vertices }, malha);
}
