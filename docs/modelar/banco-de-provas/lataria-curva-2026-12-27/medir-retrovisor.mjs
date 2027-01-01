/* medir-retrovisor.mjs — o retrovisor da versão realista, no triângulo da janela da frente: quem toca quem, a folga do triângulo na moldura, o
   pé dentro da linha da porta, o tamanho da casca, os dois lados iguais e a largura do carro.
   `node medir-retrovisor.mjs <perfil>` mede um carro, e com `controles` no fim passa cada medida por uma forma errada; `node
   medir-retrovisor.mjs regra` diz o que a regra dá na janela de cada perfil, sem gerar carro. */
import { CONTRATO_LIDO, parametrosDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { solidoDoCarro } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { trianguloDoRetrovisor } from './carro-curvo.mjs';
import { abertas, contatos, medidasFinais } from './medir.mjs';
import { espelhar } from './solidos.mjs';
import { versao } from './versoes.mjs';

const [TRI, PE, CASCA, ESPELHO] = ['triangulo do retrovisor ', 'pe do retrovisor', 'retrovisor', 'espelho'];
const PECAS = [TRI, PE, CASCA, ESPELHO];
const N1 = (x) => Math.round(x * 10) / 10;
const vertices = (m) => { const g = m.getMesh(); return Array.from({ length: g.vertProperties.length / g.numProp }, (_, k) => [0, 1, 2].map((c) => g.vertProperties[k * g.numProp + c])); };
const aoSegmento = ([x, y], [a, b], [c, d]) => { const [u, v] = [c - a, d - b]; const t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v))); return Math.hypot(x - a - u * t, y - b - v * t); };
const voltas = (l) => l.map((p, i) => [p, l[(i + 1) % l.length]]);
/* a distância de um ponto, visto de lado, a um contorno fechado: positiva dentro dele */
function dentroDe(p, l) {
  let dentro = false;
  for (const [a, b] of voltas(l)) if (a[1] > p[1] !== b[1] > p[1] && p[0] < a[0] + ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1])) dentro = !dentro;
  return Math.min(...voltas(l).map(([a, b]) => aoSegmento(p, a, b))) * (dentro ? 1 : -1);
}
export function medirRetrovisor(c, pecas = c.pecas) {
  const m = (nome) => pecas.find((p) => p.nome === `${nome}Esq`).m;
  const lataria = pecas.find((p) => p.nome === 'lataria').m;
  const janela = c.janelas.dianteira;
  const porta = c.linhasDasPortas.dianteira.map((p) => [p[2], p[1]]);
  const deLado = (nome) => vertices(m(nome)).map((p) => [p[2], p[1]]);
  /* os dois lados da moldura que o triângulo acompanha: a base e a borda mais comprida das que sobem para trás */
  const lados = voltas(janela).map(([a, b]) => (a[0] > b[0] ? [a, b] : [b, a]));
  const base = lados.find(([a, b]) => Math.abs(a[1] - b[1]) < 1 && a[1] < c.triangulo.yBase + 1);
  const inclinada = lados.filter(([a, b]) => b[1] - a[1] > 20 && a[0] - b[0] > 20).sort((p, q) => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) - Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]))[0];
  const folga = (nome, [a, b]) => N1(Math.min(...deLado(nome).map((p) => aoSegmento(p, a, b))));
  const caixaDe = m(CASCA).boundingBox();
  const comuns = [[PE, TRI], [PE, CASCA], [CASCA, ESPELHO]].map(([a, b]) => m(a).minGap(m(b), 60));
  const largo = (l) => Math.max(...l.flatMap((p) => vertices(p.m).map((v) => v[0]))) * 2;
  return {
    distancias: { 'pé ao triângulo': N1(comuns[0]), 'pé à casca': N1(comuns[1]), 'espelho à casca': N1(comuns[2]), 'triângulo à lataria': N1(m(TRI).minGap(lataria, 60)), 'pé à lataria': N1(m(PE).minGap(lataria, 60)), 'casca ao vidro e à lataria': N1(Math.min(m(CASCA).minGap(lataria, 90), m(CASCA).minGap(m('janelaDianteira'), 90), m(CASCA).minGap(m(TRI), 90))) },
    folgaNaMoldura: { 'triângulo na base': folga(TRI, base), 'triângulo na borda': folga(TRI, inclinada), 'vidro na base': folga('janelaDianteira', base), 'vidro na borda': folga('janelaDianteira', inclinada), 'triângulo ao vidro': N1(m(TRI).minGap(m('janelaDianteira'), 60)) },
    peDentroDaPorta: N1(Math.min(...deLado(PE).map((p) => dentroDe(p, porta))) - 2.25),
    casca: { largura: Math.round(caixaDe.max[0] - caixaDe.min[0]), altura: Math.round(caixaDe.max[1] - caixaDe.min[1]), fundo: Math.round(caixaDe.max[2] - caixaDe.min[2]), 'acima da base da janela': N1(caixaDe.min[1] - c.triangulo.yBase) },
    ladosDiferem: N1(PECAS.reduce((s, n) => { const outro = espelhar(pecas.find((p) => p.nome === `${n}Dir`).m); return s + m(n).subtract(outro).volume() + outro.subtract(m(n)).volume(); }, 0)),
    larguras: { carro: N1(medidasFinais(pecas)[1]), pedida: 2 * c.E.A.meiaLargura, 'com os retrovisores': Math.round(largo(pecas.filter((p) => p.nome === `${CASCA}Esq`))) },
  };
}
const fechado = (pecas) => { const { soltas, pares } = contatos(pecas); return `abertas ${pecas.reduce((s, p) => s + abertas(p.malha), 0)}; soltas ${soltas.join(', ') || 0}; cruzadas ${pares.join(', ') || 0}`; };

if (process.argv[1]?.endsWith('medir-retrovisor.mjs')) {
  const [perfil = 'base', controles] = process.argv.slice(2);
  if (perfil === 'regra') {
    for (const p of Object.keys(CONTRATO_LIDO.perfis)) {
      const E = solidoDoCarro(parametrosDoCarro({ perfil: p, detalhe: 'detalhado' })).esqueleto;
      if (!E.janelas?.dianteira) { console.log(`${p}: sem janela da frente, sem triângulo`); continue; }
      const t = trianguloDoRetrovisor(E.janelas.dianteira.map(([z, y]) => [z, Math.max(y, E.A.yCintura + 10)]), E.A.meiaLargura / 825);
      console.log(`${p}: ${t.faixa ? 'faixa' : 'triângulo'} de ${Math.round(t.comprido)} mm`);
    }
    const reta = trianguloDoRetrovisor([[0, 0], [1000, 0], [980, 600], [0, 600]], 1);
    console.log(`janela quase reta, de prova: ${reta.faixa ? 'faixa' : 'triângulo'} de ${Math.round(reta.comprido)} mm`);
    process.exit(0);
  }
  const c = versao('realista', { perfil }, { luzes: 'A' });
  console.log(`\n${perfil}: ${c.triangulos} triângulos, ${(c.ms / 1000).toFixed(1)} s; ${fechado(c.pecas)}`);
  const certo = medirRetrovisor(c);
  for (const [k, v] of Object.entries(certo)) console.log(`  ${k}: ${JSON.stringify(v)}`);
  if (!controles) process.exit(0);
  const anda = (nomes, d) => c.pecas.map((p) => (nomes.some((n) => p.nome === `${n}Esq`) ? { ...p, m: p.m.translate(d) } : p));
  console.log('CONTROLES');
  const [frente, fora, longe, tri] = [anda([PE], [0, 0, 90]), anda([PE], [25, 0, 0]), anda([CASCA, ESPELHO], [70, 0, 0]), anda([TRI], [0, 4, 0])];
  console.log(`  pé 90 mm para a frente: dentro da porta ${medirRetrovisor(c, frente).peDentroDaPorta} mm`);
  console.log(`  pé 25 mm para fora: pé ao triângulo ${medirRetrovisor(c, fora).distancias['pé ao triângulo']} mm; ${fechado(fora)}`);
  console.log(`  casca e espelho 70 mm para fora: pé à casca ${medirRetrovisor(c, longe).distancias['pé à casca']} mm; ${fechado(longe)}`);
  console.log(`  pé 60 mm para baixo e 30 para dentro: ${fechado(anda([PE], [-30, -60, 0]))}`);
  console.log(`  triângulo 4 mm para cima: ${JSON.stringify(medirRetrovisor(c, tri).folgaNaMoldura)}, os dois lados diferem ${medirRetrovisor(c, tri).ladosDiferem} mm³`);
  const { malha } = c.pecas.find((p) => p.nome === `${CASCA}Esq`);
  console.log(`  um triângulo a menos na casca: ${abertas({ triangulos: malha.triangulos.slice(1) })} arestas abertas`);
  console.log(`  retrovisor contado na largura: ${N1(medidasFinais(c.pecas.map((p) => (p.grupo === 'retrovisores' ? { ...p, grupo: 'lataria' } : p)))[1])} mm`);
}
