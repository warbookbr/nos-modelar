/* superficie.js — `modelar.superficie-do-corpo@1`: a superfície de um corpo, ou de uma peça já vestida, que a roupa, o acessório e o pacote leem sem saber como
 * ela foi gerada. A peça de cima nasce desta mesma forma, por isso a superfície aberta declara cada boca como um buraco com nome.
 *
 * Milímetro, chão em y = 0, frente em +z, pose de repouso do esqueleto. `faces` são triângulos virados para fora. `pesos[v]` é uma lista de [osso, peso] com até
 * 4 ossos. `zonas[i]` é a zona da face i. `cantos` são três [u, v] por face, ou nulo na superfície sem imagem. `folga[v]` é a distância, para fora, até a parte
 * vizinha, ou nula. `buracos` são as bocas abertas, cada uma com os vértices dela na ordem. */
import { ErroDoContrato, conferirCampos, ehObjeto } from './contrato.js';
import { sha256DoEsqueleto } from './esqueleto.js';
import { validarLugar } from './lugar.js';

export const FORMATO_DA_SUPERFICIE = 'modelar.superficie-do-corpo@1';
export const CAMPOS_DA_SUPERFICIE = Object.freeze(['formato', 'id', 'esqueletoSha256', 'vertices', 'faces', 'normais', 'pesos', 'zonas', 'cantos', 'lugares', 'buracos', 'folga']);
const C = 'superficie';
const nao = (campo, valor, motivo) => { throw new ErroDoContrato(C, campo, valor, motivo); };
const trio = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
const lista = (campo, v, n) => { if (!Array.isArray(v)) nao(campo, v, 'não é uma lista'); if (n !== undefined && v.length !== n) nao(campo, v.length, `tem ${v.length} itens; são ${n}`); return v; };

/** Confere a superfície contra o esqueleto e a devolve; a primeira falha é recusada com o campo e o valor. */
export function validarSuperficie(s, esqueleto) {
  conferirCampos(C, s, CAMPOS_DA_SUPERFICIE);
  if (s.formato !== FORMATO_DA_SUPERFICIE) nao('formato', s.formato, `use ${FORMATO_DA_SUPERFICIE}`);
  if (typeof s.id !== 'string' || !s.id) nao('id', s.id, 'use um nome');
  if (s.esqueletoSha256 !== sha256DoEsqueleto(esqueleto)) nao('esqueletoSha256', s.esqueletoSha256, 'a superfície foi publicada para outro esqueleto; publique de novo');
  const V = lista('vertices', s.vertices); const n = V.length;
  V.forEach((p, v) => { if (!trio(p)) nao(`vertices[${v}]`, p, 'são três números em milímetro'); });
  const F = lista('faces', s.faces); const arestas = new Map();
  F.forEach((f, i) => {
    if (!Array.isArray(f) || f.length !== 3 || !f.every((v) => Number.isInteger(v) && v >= 0 && v < n) || new Set(f).size !== 3) nao(`faces[${i}]`, f, `são três vértices diferentes, de 0 a ${n - 1}`);
    for (let k = 0; k < 3; k += 1) { const a = `${f[k]}>${f[(k + 1) % 3]}`; if (arestas.has(a)) nao(`faces[${i}]`, f, `a aresta ${a} já é da face ${arestas.get(a)}: a face está do avesso ou sobra`); arestas.set(a, i); }
  });
  lista('normais', s.normais, n).forEach((p, v) => { if (!trio(p) || Math.abs(Math.hypot(...p) - 1) > 0.01) nao(`normais[${v}]`, p, 'é um vetor de comprimento 1'); });
  const ossos = new Set(esqueleto.ossos.map((o) => o.nome));
  lista('pesos', s.pesos, n).forEach((l, v) => {
    if (!Array.isArray(l) || !l.length || l.length > 4) nao(`pesos[${v}]`, l, 'são de 1 a 4 pares [osso, peso]');
    for (const par of l) {
      if (!Array.isArray(par) || !ossos.has(par[0])) nao(`pesos[${v}]`, par, 'o esqueleto não tem esse osso');
      if (!(Number.isFinite(par[1]) && par[1] > 0)) nao(`pesos[${v}]`, par, 'o peso é um número maior que zero');
    }
    const total = l.reduce((a, [, w]) => a + w, 0); if (Math.abs(total - 1) > 1e-6) nao(`pesos[${v}]`, total, 'os pesos somam 1');
  });
  lista('zonas', s.zonas, F.length).forEach((z, i) => { if (typeof z !== 'string' || !z) nao(`zonas[${i}]`, z, 'é o nome da zona'); });
  if (s.cantos !== null) lista('cantos', s.cantos, F.length).forEach((c, i) => {
    if (!Array.isArray(c) || c.length !== 3 || !c.every((p) => Array.isArray(p) && p.length === 2 && p.every((x) => Number.isFinite(x) && x >= 0 && x <= 1))) nao(`cantos[${i}]`, c, 'são três [u, v] de 0 a 1');
  });
  const nomes = new Set();
  lista('lugares', s.lugares).forEach((q, i) => { validarLugar(q, esqueleto, `lugares[${i}].`); if (nomes.has(q.nome)) nao(`lugares[${i}].nome`, q.nome, 'o nome aparece duas vezes'); nomes.add(q.nome); });
  /* a beira é a aresta sem a oposta; cada uma é de um buraco, e o buraco só tem arestas de beira */
  const beira = new Set([...arestas.keys()].filter((a) => !arestas.has(a.split('>').reverse().join('>'))));
  const bocas = new Set(); const nomesDeBuraco = new Set();
  lista('buracos', s.buracos).forEach((b, i) => {
    if (!ehObjeto(b)) nao(`buracos[${i}]`, b, 'é { nome, vertices }');
    conferirCampos(C, b, ['nome', 'vertices'], `buracos[${i}].`);
    if (typeof b.nome !== 'string' || !b.nome || nomesDeBuraco.has(b.nome)) nao(`buracos[${i}].nome`, b.nome, 'é um nome que não se repete'); nomesDeBuraco.add(b.nome);
    lista(`buracos[${i}].vertices`, b.vertices).forEach((a, k) => {
      const prox = b.vertices[(k + 1) % b.vertices.length]; const chave = beira.has(`${a}>${prox}`) ? `${a}>${prox}` : `${prox}>${a}`;
      if (!beira.has(chave) || bocas.has(chave)) nao(`buracos[${i}].vertices[${k}]`, a, `a aresta ${a}-${prox} não é uma beira aberta, ou é de outro buraco`);
      bocas.add(chave);
    });
  });
  const solta = [...beira].find((a) => !bocas.has(a)); if (solta) nao('buracos', solta, `${beira.size - bocas.size} arestas abertas sem buraco com nome; a primeira é a ${solta}`);
  lista('folga', s.folga, n).forEach((d, v) => { if (d !== null && !(Number.isFinite(d) && d >= 0)) nao(`folga[${v}]`, d, 'é nula ou um número de milímetros'); });
  return s;
}

/** O texto estável da superfície: os campos na ordem do formato, um por linha. */
export const serializarSuperficie = (s) => `{\n${CAMPOS_DA_SUPERFICIE.map((c) => `${JSON.stringify(c)}: ${JSON.stringify(s[c])}`).join(',\n')}\n}\n`;
