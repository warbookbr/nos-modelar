/* realista-niveis-conferencia.js — o que cada nível leve tem de cumprir contra o robô de que saiu: os tetos, as peças fechadas e nos ossos certos, os motores no lugar, a luz do lado de fora, nada solto, as
 * emendas sem vão e nenhuma peça dentro de outra. O contorno entre os dois níveis do pacote se mede em `tools/corpo-robo/niveis.mjs`. Milímetro. */
import { cruz, escalar, menos, unitario } from '../../../modulos/movimento/src/vetor.js';
import { ENCOSTO, pecasSoltas, vaosNasEmendas, golaPelasCostas, mioloPelaGola } from './realista-conferencia.js';
import { LIMITE, perto, voltas } from './realista-contato.js';
import { NIVEIS_LEVES, TETOS_DOS_NIVEIS, dobradas } from './realista-niveis.js';
import { contatoDoRealista, verticesDoExportado } from './realista.js';

/** Quanto uma peça pode entrar noutra. No principal vale a regra do realista; no de perto, a soma das flechas das peças que se encostam passa disso em até meio milímetro; o de celular entra em cena quando um ponto da tela tem 10 mm, e aceita metade dele. */
export const ENTRADA = Object.freeze({ principal: LIMITE, perto: 0.8, longe: 5 });
/** Quantos raios, de 1,5 mm em 1,5 mm, podem passar por uma emenda. Não se mede no de celular, que se vê de longe e tem o contorno como medida. */
export const VAZADOS = Object.freeze({ principal: 0, perto: 1, longe: Infinity });
/* a luz de um canto não pode vir de trás da face */
const LUZ = -0.2;

const abertas = (q) => {
  const n = new Map();
  for (const f of q.faces) f.forEach((a, k) => { const id = `${a}:${f[(k + 1) % 3]}`; n.set(id, (n.get(id) ?? 0) + 1); });
  return [...n].some(([id, v]) => v !== 1 || n.get(id.split(':').reverse().join(':')) !== 1);
};
const normalDa = (q, [a, b, c]) => cruz(menos(q.vertices[b], q.vertices[a]), menos(q.vertices[c], q.vertices[a]));
/* a soma das faces contra a luz dos cantos delas: negativa na peça do avesso. O volume não serve, porque numa tampa fina de poucos triângulos o fundo cruza o topo sem nada aparecer */
const avesso = (q) => q.faces.reduce((s, f, i) => s + escalar(normalDa(q, f), q.normais[i].reduce((m, n) => m.map((v, e) => v + n[e]), [0, 0, 0])), 0) <= 0;
/* as peças com alguma face à vista, de mais de meio milímetro quadrado, acesa por trás; a que está dentro de outra peça do osso, ou encostada nela, não se vê */
const ARVORES = new WeakMap(), arvoreDa = (q) => ARVORES.get(q) ?? ARVORES.set(q, dobradas(q)).get(q);
const escuras = (pecas, encosto = ENCOSTO) => pecas.filter((q) => q.faces.some((f, i) => {
  const n = normalDa(q, f), u = unitario(n);
  if (Math.hypot(...n) < 1 || q.normais[i].every((l) => escalar(l, u) >= LUZ)) return false;
  const p = [0, 1, 2].map((e) => (q.vertices[f[0]][e] + q.vertices[f[1]][e] + q.vertices[f[2]][e]) / 3 + u[e] * 0.2);
  return !pecas.some((o) => o !== q && (q.motor || o.osso === q.osso) && (voltas(arvoreDa(o), p) !== 0 || perto(arvoreDa(o), p, encosto ** 2 * 1.001) <= encosto ** 2));
}));
/* o disco tem as duas faces na espessura, o raio do motor e o meio no centro dele */
const foraDoLugar = ({ vertices, motor: { eixo, centro, diametro, espessura } }, escala = 1) => {
  const d = vertices.map((v) => menos(v, centro)), ao = d.map((v) => v[eixo]), raio = d.map((v) => Math.hypot(...v.filter((_, e) => e !== eixo)));
  return Math.max(Math.abs(Math.max(...ao) - espessura / 2), Math.abs(Math.min(...ao) + espessura / 2), Math.abs(Math.max(...raio) - diametro / 2), Math.abs(Math.min(...raio.filter((r) => r > diametro / 4)) - diametro / 2) - 3.1 * escala) > 1e-6;
};

/** As recusas do nível `nome`, em frases; `cheio` é o robô de que ele saiu. */
export function conferirNivel(robo, nome, cheio, pecas = robo.blocos) {
  const { ossos, flecha } = NIVEIS_LEVES[nome], teto = TETOS_DOS_NIVEIS[nome], nomes = new Set(robo.motores.ossos.map((o) => o.nome)), recusas = [];
  const medida = { triangulos: pecas.reduce((s, q) => s + q.faces.length, 0), vertices: verticesDoExportado(pecas), materiais: new Set(pecas.map((q) => q.material)).size };
  for (const [k, v] of Object.entries(medida)) if (v > teto[k]) recusas.push(`${k} ${v} acima de ${teto[k]}`);
  if (robo.motores.ossos.length !== ossos) recusas.push(`${robo.motores.ossos.length} ossos, e não ${ossos}`);
  if (new Set(pecas.map((q) => q.nome)).size !== pecas.length) recusas.push('nome repetido');
  const achar = (titulo, lista) => { if (lista.length) recusas.push(`${titulo}: ${lista.join(', ')}`); };
  achar('sem osso', pecas.filter((q) => !nomes.has(q.osso)).map((q) => q.nome));
  achar('aberta ou do avesso', pecas.filter((q) => abertas(q) || avesso(q)).map((q) => q.nome));
  achar('gola fura as costas', [golaPelasCostas(pecas)].filter((mm) => mm > 0).map((mm) => `${mm.toFixed(2)} mm`));
  achar('miolo passa da gola', [mioloPelaGola(pecas)].filter((mm) => mm > 0).map((mm) => `${mm.toFixed(2)} mm`));
  achar('luz de trás', escuras(pecas, ENCOSTO * (robo.escala ?? 1)).map((q) => q.nome));
  const motores = new Map(pecas.filter((q) => q.motor).map((q) => [q.nome, q]));
  achar('motor fora do lugar', cheio.blocos.filter((q) => q.motor).filter((q) => { const m = motores.get(q.nome); return !m || m.osso !== q.osso || JSON.stringify(m.motor) !== JSON.stringify(q.motor) || foraDoLugar(m, robo.escala); }).map((q) => q.nome));
  achar('solta', pecasSoltas(pecas, { encosto: (ENCOSTO + flecha) * (robo.escala ?? 1) }).map((x) => x.peca));
  if (VAZADOS[nome] !== Infinity) achar('vão', vaosNasEmendas(robo, { pecas, largura: ENCOSTO }).filter((v) => v.vazados > VAZADOS[nome]).map((v) => `${v.nome} ${v.vazados}`));
  return recusas;
}

const DE_DEDO = /^(indicador|medio|anelar|minimo|polegar)/;
/** `contatoDoRealista` na medida do nível. Nos de 24 ossos os dedos não dobram: a mesma pose anda com o braço caído e segura o medidor, e o dedo que entra no cabo dele não conta. */
export function contatoDoNivel(robo, nome, opcoes) {
  const fixos = NIVEIS_LEVES[nome].ossos === 24, noMedidor = (x) => [[x.a, x.b], [x.b, x.a]].some(([a, b]) => b === 'medidor' && DE_DEDO.test(a));
  return contatoDoRealista(robo, opcoes).filter((x) => x.mm > ENTRADA[nome] * (robo.escala ?? 1) && !(fixos && noMedidor(x)));
}
