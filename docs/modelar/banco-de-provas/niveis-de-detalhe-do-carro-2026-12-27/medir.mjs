/* medir.mjs — o que a imagem não prova nos três níveis: os triângulos por grupo, a casca fechada, as faces finas, o contato de cada peça
   nova com a peça em que ela diz encostar, o volume comum entre cada par de peças, a simetria e quanto a silhueta anda.
   O contato é a área da peça que entra na outra quando anda `PASSO` mm para o lado dela, volume sobre passo. `node medir.mjs`; no fim, o
   controle: um retrovisor solto e um enterrado, que as duas medidas têm de acusar. */
import { facesFinas } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { carroNoNivel } from './carro.mjs';
import { espelhar, malha, unir, wasm } from './solidos.mjs';

const PASSO = 0.1;
/* abaixo disto, em mm³, o volume comum é arredondamento de float32 da Manifold */
const RUIDO = 20;
const comum = (a, b) => a.intersect(b).volume();
const tocam = (a, b) => { const [p, q] = [a.boundingBox(), b.boundingBox()]; return [0, 1, 2].every((e) => p.min[e] <= q.max[e] + 1 && q.min[e] <= p.max[e] + 1); };
/** A área de contato de `m` com o apoio, em mm², para o lado `para`. */
export const contato = (m, apoio, para) => (comum(m.translate(para.map((v) => v * PASSO)), apoio) - comum(m, apoio)) / PASSO;

/** Os apoios que não encostam e os pares com volume comum de um carro. */
export function conferir({ corpos }) {
  const de = Object.fromEntries(corpos.map((c) => [c.nome, c.m]));
  const apoios = corpos.flatMap((c) => c.apoios.map(({ em, para }) => ({ peca: c.nome, em, area: contato(c.m, de[em], para), folga: c.m.minGap(de[em], 100) })));
  const pares = [];
  corpos.forEach((a, i) => corpos.slice(i + 1).forEach((b) => { if (tocam(a.m, b.m)) { const v = comum(a.m, b.m); if (v > RUIDO) pares.push([a.nome, b.nome, Math.round(v)]); } }));
  return { apoios, soltas: apoios.filter((a) => a.area < 50 || a.folga > 0.02), pares };
}

/* a projeção é ao longo de z: de lado, x vai para z; de frente, z já é o eixo; de cima, y vai para z */
const EIXO = { lado: [0, 90, 0], frente: [0, 0, 0], cima: [90, 0, 0] };
const silhueta = (corpos, vista) => unir(corpos.map((c) => c.m)).rotate(EIXO[vista]).project();

if (process.argv[1]?.endsWith('medir.mjs')) {
  const carros = [1, 2, 3].map(carroNoNivel);
  const doPrimeiro = Object.fromEntries(Object.keys(EIXO).map((v) => [v, silhueta(carros[0].corpos, v)]));
  for (const [k, carro] of carros.entries()) {
    const grupos = {};
    const finas = [];
    let abertas = 0;
    for (const c of carro.corpos) {
      const m = malha(c.m, c.grupo === 'lataria' ? 0.6 : 0);
      grupos[c.grupo] = (grupos[c.grupo] ?? 0) + m.triangulos.length;
      abertas += m.abertas;
      const f = facesFinas(m);
      if (f) finas.push(`${c.nome} ${f}`);
    }
    console.log(`\nNÍVEL ${k + 1}: ${Object.values(grupos).reduce((a, b) => a + b, 0)} triângulos, ${carro.corpos.length} peças, ${abertas} arestas abertas`);
    console.log(' ', Object.entries(grupos).map(([g, n]) => `${g} ${n}`).join(', '));
    console.log('  faces finas:', finas.join(', ') || 'nenhuma');
    const { apoios, soltas, pares } = conferir(carro);
    if (apoios.length) console.log(`  apoios: ${apoios.length}, soltos ${soltas.length}; em mm²: ${apoios.filter((a) => !a.peca.endsWith('Dir')).map((a) => `${a.peca} em ${a.em} ${Math.round(a.area)}`).join('; ')}`);
    for (const s of soltas) console.log('  SOLTA', s);
    console.log('  volume comum, em mm³:', pares.map((p) => p.join(' ')).join('; ') || 'nenhum');
    const lataria = carro.corpos[0].m;
    const outro = espelhar(lataria);
    console.log(`  lataria contra o espelho dela: ${Math.round(lataria.subtract(outro).volume() + outro.subtract(lataria).volume())} mm³ de diferença`);
    if (k) for (const [nome, corpos] of [['sem os retrovisores, os limpadores e o escapamento', carro.corpos.filter((c) => !['retrovisores', 'limpadores', 'escapamento'].includes(c.grupo))], ['com tudo', carro.corpos]]) {
      if (corpos !== carro.corpos) console.log(`  de lado, só acima das rodas (700 mm): ${acimaDasRodas(silhueta(corpos, 'lado'), doPrimeiro.lado)}`);
      console.log(`  silhueta ${nome}: ${Object.keys(EIXO).map((v) => { const s = silhueta(corpos, v); const d = doPrimeiro[v]; const [a, b] = [s.subtract(d), d.subtract(s)]; const cx = s.bounds(); return `${v} +${Math.round(a.area() / 100)} −${Math.round(b.area() / 100)} cm², andou para dentro até ${ateOnde(s, d)} mm, ${Math.round(cx.max[0] - cx.min[0])} x ${Math.round(cx.max[1] - cx.min[1])}`; }).join('; ')}`);
    }
  }
  const nivel2 = carros[1];
  for (const [nome, anda] of [['solto 5 mm', [3, 4, 0]], ['enterrado 5 mm', [-3, -4, 0]]]) {
    const r = conferir({ corpos: nivel2.corpos.map((c) => (/(retrovisor|espelho)Esq$/.test(c.nome) ? { ...c, m: c.m.translate(anda) } : c)) });
    console.log(`\nCONTROLE, retrovisor ${nome}: soltas ${r.soltas.map((s) => `${s.peca} a ${s.folga.toFixed(1)} mm`).join(', ') || 'nenhuma'}; volume comum ${r.pares.map((p) => p.join(' ')).join('; ') || 'nenhum'}`);
  }
}
/* quanto a silhueta de antes tem de encolher para caber na nova, em mm, de meio em meio */
function ateOnde(nova, antes) { for (let d = 0; d <= 40; d += 0.5) if (antes.offset(-d, 'Miter').subtract(nova).area() < 1) return d; return 'mais de 40'; }
/* a diferença das duas silhuetas de lado acima de 700 mm, sem os arcos e as rodas, que têm mais lados */
function acimaDasRodas(nova, antes) {
  const faixa = wasm.CrossSection.square([10000, 5000]).translate([-5000, 700]);
  const [n, a] = [nova.intersect(faixa), antes.intersect(faixa)];
  return `+${(n.subtract(a).area() / 100).toFixed(1)} −${(a.subtract(n).area() / 100).toFixed(1)} cm², andou para dentro até ${ateOnde(n, a)} mm`;
}
