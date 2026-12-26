/* superficie.js — `modelar.superficie-do-corpo@1`: a superfície de um corpo, ou de uma peça já vestida, que a roupa, o acessório e o pacote leem sem saber como
 * ela foi gerada. Milímetro, chão em y = 0, frente em +z, pose de repouso do esqueleto.
 *
 *   tipo      'corpo' (uma superfície externa só, ligada) ou 'peca' (o que se veste; pode ter espessura e várias partes). A regra do raio de cada um está em lugar.js.
 *   trechos   por osso não auxiliar, `{ de, ate, frente }`: o eixo declarado em que os lugares se apoiam (esqueleto.js). `de` é o pivô do osso.
 *   faces     triângulos virados para fora; `vincos[i]` é o ângulo, em graus, até onde a face i se suaviza com a vizinha (ou a lista inteira nula)
 *   pesos     por vértice, de 1 a 4 pares [osso, peso], sem osso repetido
 *   zonas     por face
 *   imagem    nula, ou `{ referencia, repete }`; `cantos` são três [u, v] por face, de 0 a 1, ou qualquer número quando a imagem repete
 *   lugares   os que a superfície responde; todos são perguntados ao publicar, e há pelo menos um
 *   buracos   `{ nome, tipo, lugares, vertices }`: a volta da beira no sentido das arestas das faces. `abertura` é a boca de construção da peça; `rasgo`, pano ou
 *             pele que falta por dano; `coberta`, pele retirada porque outra peça cobre. `lugares` (pode ser vazia) diz que nomes caíram ali.
 *   extras    o que o publicador quiser levar junto; o contrato aceita e não interpreta
 *
 * Fora do formato por enquanto: o corpo em partes rígidas, que só entra quando publicar uma superfície externa única, e a folga até a parte vizinha, que se mede
 * (vao.js) em vez de se guardar.
 *
 * Como o formato evolui: campo novo, campo que muda de sentido ou regra de leitura diferente é outro número (`@2`); o leitor recusa versão e campo que não
 * conhece; o que ainda não é contrato vai em `extras`. */
import { escalar, menos, soma, cruz, tamanho, vezes } from '../../modulos/movimento/src/vetor.js';
import { normalDaFace, normaisDosVertices } from './contas.js';
import { ErroDoContrato, conferirCampos, ehObjeto } from './contrato.js';
import { sha256DoEsqueleto } from './esqueleto.js';
import { NOME_DE_LUGAR, perguntarLugar, validarLugar } from './lugar.js';

export const FORMATO_DA_SUPERFICIE = 'modelar.superficie-do-corpo@1';
export const TIPOS_DE_SUPERFICIE = Object.freeze(['corpo', 'peca']);
export const TIPOS_DE_BURACO = Object.freeze(['abertura', 'rasgo', 'coberta']);
export const CAMPOS_DA_SUPERFICIE = Object.freeze(['formato', 'id', 'tipo', 'esqueletoSha256', 'trechos', 'vertices', 'faces', 'normais', 'vincos', 'pesos', 'zonas', 'imagem', 'cantos', 'lugares', 'buracos', 'extras']);
const C = 'superficie';
const nao = (campo, valor, motivo) => { throw new ErroDoContrato(C, campo, valor, motivo); };
const trio = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
const lista = (campo, v, n) => {
  if (!Array.isArray(v)) nao(campo, v, 'não é uma lista');
  if (n !== undefined && v.length !== n) nao(campo, v.length, `tem ${v.length} itens; são ${n}`);
  if (Object.keys(v).length !== v.length) nao(campo, v.length, 'a lista tem posições vazias');
  return v;
};
const ROTULO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/* os trechos declarados: um por osso, começando no pivô dele, com a frente perpendicular */
function conferirTrechos(trechos, esqueleto) {
  if (!ehObjeto(trechos)) nao('trechos', trechos, 'é um objeto, um trecho por osso');
  const ossos = esqueleto.ossos.filter((o) => !o.auxiliar);
  for (const k of Object.keys(trechos)) if (!ossos.some((o) => o.nome === k)) nao(`trechos.${k}`, trechos[k], 'o esqueleto não tem esse osso, ou ele é auxiliar');
  for (const o of ossos) {
    const t = trechos[o.nome]; if (!ehObjeto(t)) nao(`trechos.${o.nome}`, t, 'falta o trecho do osso');
    conferirCampos(C, t, ['de', 'ate', 'frente'], `trechos.${o.nome}.`);
    for (const k of ['de', 'ate', 'frente']) if (!trio(t[k])) nao(`trechos.${o.nome}.${k}`, t[k], 'são três números');
    if (tamanho(menos(t.de, o.pivo.map((x) => x * 1000))) > 0.5) nao(`trechos.${o.nome}.de`, t.de, 'é o pivô do osso, em milímetro');
    const eixo = menos(t.ate, t.de); if (tamanho(eixo) < 1) nao(`trechos.${o.nome}.ate`, t.ate, 'o trecho não tem comprimento');
    if (Math.abs(tamanho(t.frente) - 1) > 0.01 || Math.abs(escalar(t.frente, eixo)) > 0.01 * tamanho(eixo)) nao(`trechos.${o.nome}.frente`, t.frente, 'é um vetor de comprimento 1, perpendicular ao eixo');
  }
}

/* a malha está em milímetro, de pé e no lugar do esqueleto: o que pesa num osso fica perto dele */
function conferirPosicao(s) {
  const pontas = Object.values(s.trechos).flatMap((t) => [t.de, t.ate]);
  const altura = Math.max(...pontas.map((p) => p[1])) - Math.min(...pontas.map((p) => p[1]));
  const somas = new Map();
  s.vertices.forEach((p, v) => {
    const [osso] = s.pesos[v].reduce((a, b) => (b[1] > a[1] ? b : a)); const t = s.trechos[osso]; if (!t) return;
    const d = menos(t.ate, t.de); const k = Math.min(1, Math.max(0, escalar(menos(p, t.de), d) / escalar(d, d)));
    const [soma0, n] = somas.get(osso) ?? [0, 0]; somas.set(osso, [soma0 + tamanho(menos(p, soma(t.de, vezes(d, k)))), n + 1]);
  });
  for (const [osso, [total, n]] of somas) if (total / n > 0.3 * altura) nao('vertices', Math.round(total / n), `o que pesa em '${osso}' está em média a ${Math.round(total / n)} mm dele: a malha está de cabeça para baixo, fora do lugar ou em outra unidade`);
  const caixa = [0, 1, 2].map((e) => s.vertices.reduce((a, p) => [Math.min(a[0], p[e]), Math.max(a[1], p[e])], [Infinity, -Infinity]));
  const diagonal = Math.hypot(...caixa.map(([a, b]) => b - a));
  if (diagonal < 20) nao('vertices', diagonal, 'a malha inteira tem menos de 20 mm: a unidade é o milímetro');
}

/* uma só parte ligada, e o volume para fora */
function conferirCorpo(V, F) {
  const pai = V.map((_, i) => i); const raiz = (i) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  for (const [a, b, c] of F) { pai[raiz(a)] = raiz(b); pai[raiz(b)] = raiz(c); }
  const partes = new Set(F.map((f) => raiz(f[0]))).size;
  if (partes !== 1) nao('tipo', 'corpo', `a malha tem ${partes} partes soltas; o corpo é uma superfície externa única, e o de partes rígidas fica fora até publicar uma`);
  const meio = vezes(V.reduce(soma), 1 / V.length);
  const volume = F.reduce((s, [a, b, c]) => s + escalar(menos(V[a], meio), cruz(menos(V[b], meio), menos(V[c], meio))) / 6, 0);
  if (!(volume > 0)) nao('faces', Math.round(volume), 'o volume é negativo: a malha está do avesso');
}

/** Confere a superfície contra o esqueleto e a devolve; a primeira falha é recusada com o campo e o valor. */
export function validarSuperficie(s, esqueleto) {
  conferirCampos(C, s, CAMPOS_DA_SUPERFICIE);
  if (s.formato !== FORMATO_DA_SUPERFICIE) nao('formato', s.formato, `use ${FORMATO_DA_SUPERFICIE}`);
  if (typeof s.id !== 'string' || !ROTULO.test(s.id) || s.id.length > 64) nao('id', s.id, 'use até 64 minúsculas, números e hífen');
  if (!TIPOS_DE_SUPERFICIE.includes(s.tipo)) nao('tipo', s.tipo, `use ${TIPOS_DE_SUPERFICIE.join(' ou ')}`);
  if (s.esqueletoSha256 !== sha256DoEsqueleto(esqueleto)) nao('esqueletoSha256', s.esqueletoSha256, 'a superfície foi publicada para outro esqueleto; publique de novo');
  conferirTrechos(s.trechos, esqueleto);
  const V = lista('vertices', s.vertices); const n = V.length;
  V.forEach((p, v) => { if (!trio(p)) nao(`vertices[${v}]`, p, 'são três números em milímetro'); });
  const F = lista('faces', s.faces); const arestas = new Map(); const usados = new Set();
  if (!F.length) nao('faces', F, 'a superfície está vazia');
  F.forEach((f, i) => {
    if (!Array.isArray(f) || f.length !== 3 || !f.every((v) => Number.isInteger(v) && v >= 0 && v < n) || new Set(f).size !== 3) nao(`faces[${i}]`, f, `são três vértices diferentes, de 0 a ${n - 1}`);
    if (!(tamanho(normalDaFace(V, f)) > 1e-6)) nao(`faces[${i}]`, f, 'a face não tem área');
    for (let k = 0; k < 3; k += 1) { const a = `${f[k]}>${f[(k + 1) % 3]}`; if (arestas.has(a)) nao(`faces[${i}]`, f, `a aresta ${a} já é da face ${arestas.get(a)}: a face está do avesso ou sobra`); arestas.set(a, i); usados.add(f[k]); }
  });
  if (usados.size !== n) { const solto = V.findIndex((_, v) => !usados.has(v)); nao(`vertices[${solto}]`, V[solto], 'o vértice não está em face nenhuma'); }
  const daMalha = normaisDosVertices(V, F);
  lista('normais', s.normais, n).forEach((p, v) => {
    if (!trio(p) || Math.abs(Math.hypot(...p) - 1) > 0.01) nao(`normais[${v}]`, p, 'é um vetor de comprimento 1');
    if (escalar(p, daMalha[v]) <= 0) nao(`normais[${v}]`, p, 'aponta para dentro, contra as faces do vértice');
  });
  if (s.vincos !== null) lista('vincos', s.vincos, F.length).forEach((a, i) => { if (!(Number.isFinite(a) && a >= 0 && a <= 180)) nao(`vincos[${i}]`, a, 'é um ângulo de 0 a 180 graus'); });
  const ossos = new Set(esqueleto.ossos.map((o) => o.nome));
  lista('pesos', s.pesos, n).forEach((l, v) => {
    if (!Array.isArray(l) || !l.length || l.length > 4) nao(`pesos[${v}]`, l, 'são de 1 a 4 pares [osso, peso]');
    for (const par of l) {
      if (!Array.isArray(par) || par.length !== 2 || !ossos.has(par[0])) nao(`pesos[${v}]`, par, 'é o par [osso, peso], com osso do esqueleto');
      if (!(Number.isFinite(par[1]) && par[1] > 0)) nao(`pesos[${v}]`, par, 'o peso é um número maior que zero');
    }
    if (new Set(l.map(([o]) => o)).size !== l.length) nao(`pesos[${v}]`, l, 'o mesmo osso aparece duas vezes');
    const total = l.reduce((a, [, w]) => a + w, 0); if (Math.abs(total - 1) > 1e-6) nao(`pesos[${v}]`, total, 'os pesos somam 1');
  });
  lista('zonas', s.zonas, F.length).forEach((z, i) => { if (typeof z !== 'string' || !ROTULO.test(z)) nao(`zonas[${i}]`, z, 'é o nome da zona, em minúsculas, números e hífen'); });
  if (s.imagem !== null) {
    conferirCampos(C, s.imagem, ['referencia', 'repete'], 'imagem.');
    if (typeof s.imagem.referencia !== 'string' || !s.imagem.referencia) nao('imagem.referencia', s.imagem.referencia, 'é o nome da imagem');
    if (typeof s.imagem.repete !== 'boolean') nao('imagem.repete', s.imagem.repete, 'é verdadeiro ou falso');
  }
  if ((s.cantos === null) !== (s.imagem === null)) nao('cantos', s.cantos === null ? null : 'lista', 'os cantos e a imagem existem juntos ou são os dois nulos');
  if (s.cantos !== null) lista('cantos', s.cantos, F.length).forEach((c, i) => {
    const vale = (x) => Number.isFinite(x) && (s.imagem.repete || (x >= 0 && x <= 1));
    if (!Array.isArray(c) || c.length !== 3 || !c.every((p) => Array.isArray(p) && p.length === 2 && p.every(vale))) nao(`cantos[${i}]`, c, s.imagem.repete ? 'são três [u, v]' : 'são três [u, v] de 0 a 1; fora disso, só com imagem que repete');
  });
  if (!ehObjeto(s.extras)) nao('extras', s.extras, 'é um objeto, que pode estar vazio');
  /* a beira é a aresta sem a oposta; cada uma é de um buraco, e o buraco só tem arestas de beira, no sentido das faces */
  const beira = new Set([...arestas.keys()].filter((a) => !arestas.has(a.split('>').reverse().join('>'))));
  const bocas = new Set(); const nomesDeBuraco = new Set();
  lista('buracos', s.buracos).forEach((b, i) => {
    if (!ehObjeto(b)) nao(`buracos[${i}]`, b, 'é { nome, tipo, lugares, vertices }');
    conferirCampos(C, b, ['nome', 'tipo', 'lugares', 'vertices'], `buracos[${i}].`);
    if (typeof b.nome !== 'string' || !ROTULO.test(b.nome) || nomesDeBuraco.has(b.nome)) nao(`buracos[${i}].nome`, b.nome, 'é um nome que não se repete'); nomesDeBuraco.add(b.nome);
    if (!TIPOS_DE_BURACO.includes(b.tipo)) nao(`buracos[${i}].tipo`, b.tipo, `use ${TIPOS_DE_BURACO.join(', ')}`);
    lista(`buracos[${i}].lugares`, b.lugares).forEach((x, k) => { if (typeof x !== 'string' || !NOME_DE_LUGAR.test(x)) nao(`buracos[${i}].lugares[${k}]`, x, 'é o nome de um lugar'); });
    lista(`buracos[${i}].vertices`, b.vertices).forEach((a, k) => {
      const prox = b.vertices[(k + 1) % b.vertices.length]; const chave = `${a}>${prox}`;
      if (!beira.has(chave) || bocas.has(chave)) nao(`buracos[${i}].vertices[${k}]`, a, beira.has(`${prox}>${a}`) ? `a volta está ao contrário: a aresta da face é ${prox}-${a}` : `a aresta ${a}-${prox} não é uma beira aberta, ou é de outro buraco`);
      bocas.add(chave);
    });
  });
  const solta = [...beira].find((a) => !bocas.has(a)); if (solta) nao('buracos', solta, `${beira.size - bocas.size} arestas abertas sem buraco com nome; a primeira é a ${solta}`);
  conferirPosicao(s);
  if (s.tipo === 'corpo') conferirCorpo(V, F);
  const nomes = new Set();
  if (!lista('lugares', s.lugares).length) nao('lugares', s.lugares, 'a superfície publica pelo menos um lugar');
  s.lugares.forEach((q, i) => { validarLugar(q, esqueleto, `lugares[${i}].`); if (nomes.has(q.nome)) nao(`lugares[${i}].nome`, q.nome, 'o nome aparece duas vezes'); nomes.add(q.nome); });
  s.lugares.forEach((q, i) => {
    try { perguntarLugar(s, esqueleto, q); } catch (e) {
      if (!(e instanceof ErroDoContrato)) throw e;
      throw Object.assign(new ErroDoContrato(C, `lugares[${i}]`, q.nome, `o lugar publicado não responde (${e.message})`), { razao: e.razao });
    }
  });
  return s;
}

/** O texto estável da superfície: os campos na ordem do formato, um por linha. */
export const serializarSuperficie = (s) => `{\n${CAMPOS_DA_SUPERFICIE.map((c) => `${JSON.stringify(c)}: ${JSON.stringify(s[c])}`).join(',\n')}\n}\n`;
