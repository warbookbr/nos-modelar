/* ida-e-volta.js — lê o arquivo que saiu e o que entrou e compara o que o jogo veria: os triângulos de cada nó, com posição, normal,
   imagem, ossos, pesos e cor, e os canais de cada clipe. A ordem dos triângulos e dos vértices não conta. */
import { ordemDeTexto, recusar } from './base.js';
import { abrir, lerAcessor, valorDe } from './documento.js';
import { corDoMaterial, classeDoMaterial } from './fundir.js';

const srgb = (x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

/* nome do nó -> triângulos, cada um { chave: geometria, cor: 12 números } */
function triangulosDe(doc) {
  const { json } = doc;
  const saida = new Map();
  for (const no of json.nodes) {
    if (no.mesh === undefined) continue;
    const juntas = no.skin === undefined ? null : json.skins[no.skin].joints.map((i) => json.nodes[i].name);
    const lista = [];
    for (const p of json.meshes[no.mesh].primitives) {
      const atributos = Object.fromEntries(Object.entries(p.attributes).map(([k, i]) => [k, lerAcessor(doc, i)]));
      const m = json.materials[p.material], fator = corDoMaterial(m), cor = atributos.COLOR_0;
      const indices = p.indices === undefined ? Array.from({ length: atributos.POSITION.quantos }, (_, i) => i) : lerAcessor(doc, p.indices).dados;
      const canto = (i) => {
        const chave = [classeDoMaterial(m)];
        for (const k of ['POSITION', 'NORMAL', 'TANGENT', 'TEXCOORD_0', 'TEXCOORD_1']) if (atributos[k]) { const a = atributos[k]; for (let c = 0; c < a.n; c += 1) chave.push(valorDe(a, i * a.n + c)); }
        if (juntas && atributos.JOINTS_0) for (let c = 0; c < 4; c += 1) { const w = valorDe(atributos.WEIGHTS_0, 4 * i + c); if (w) chave.push(juntas[atributos.JOINTS_0.dados[4 * i + c]], w); }
        return { chave: chave.join(), cor: [0, 1, 2, 3].map((c) => fator[c] * (cor && c < cor.n ? valorDe(cor, i * cor.n + c) : 1)) };
      };
      for (let t = 0; t < indices.length; t += 3) {
        const cantos = [canto(indices[t]), canto(indices[t + 1]), canto(indices[t + 2])];
        lista.push({ chave: cantos.map((x) => x.chave).join('|'), cor: cantos.flatMap((x) => x.cor) });
      }
    }
    lista.sort((a, b) => ordemDeTexto(a.chave, b.chave) || a.cor.reduce((r, x, i) => r || (Math.abs(x - b.cor[i]) > 1e-3 ? x - b.cor[i] : 0), 0));
    saida.set(no.name, lista);
  }
  return saida;
}

const canaisDe = (doc) => new Map((doc.json.animations ?? []).flatMap((a) => a.channels.map((c) => {
  const s = a.samplers[c.sampler];
  return [`${a.name} ${doc.json.nodes[c.target.node].name} ${c.target.path}`, `${s.interpolation ?? 'LINEAR'} ${lerAcessor(doc, s.input).dados.join()} ${lerAcessor(doc, s.output).dados.join()}`];
})));

/** A maior diferença de cor, em passos de 255 na tela, e quantos triângulos conferidos. Geometria, peso ou movimento diferente é recusado. */
export function idaEVolta(entrada, nivel, clipes = null) {
  const a = abrir(entrada), b = abrir(nivel);
  const antes = triangulosDe(a), depois = triangulosDe(b);
  let triangulos = 0, desvio = 0;
  if ([...antes.keys()].sort().join() !== [...depois.keys()].sort().join()) recusar('ida-e-volta', 'Os nós com malha mudaram.');
  for (const [no, l] of antes) {
    const m = depois.get(no);
    if (m.length !== l.length) recusar('ida-e-volta', `O nó '${no}' tinha ${l.length} triângulos e saiu com ${m.length}.`, { no });
    l.forEach((t, i) => {
      if (t.chave !== m[i].chave) recusar('ida-e-volta', `O nó '${no}' mudou de forma, de normal, de imagem ou de peso.`, { no });
      t.cor.forEach((x, k) => { desvio = Math.max(desvio, k % 4 === 3 ? 255 * Math.abs(x - m[i].cor[k]) : Math.abs(srgb(x) - srgb(m[i].cor[k]))); });
    });
    triangulos += l.length;
  }
  let canais = 0;
  if (a.json.animations) {
    if (!clipes) recusar('ida-e-volta', 'A entrada tem clipes e o pacote não.');
    const x = canaisDe(a), y = canaisDe(abrir(clipes));
    if (x.size !== y.size || [...x].some(([k, v]) => y.get(k) !== v)) recusar('ida-e-volta', 'Os clipes mudaram.');
    canais = x.size;
  }
  return { triangulos, canais, desvioDeCorEm255: Math.round(desvio * 1000) / 1000 };
}
