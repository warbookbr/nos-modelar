/* juri.mjs — `npm run corpo -- juri <corpo> <corpo> ...`: o julgamento cego. As mesmas figuras de cada corpo, uma linha por corpo com só uma letra, na luz de estúdio e nas
 * posturas do exame, em `ordem1` e `ordem2`, sem nenhum corpo com a mesma letra nas duas. A chave fica ao lado, fora das pastas, e diz o corpo de cada letra, o sha256 do
 * que o desenho usa (malha, pesos, normais de repouso e esqueleto) e as notas do que já foi julgado (`corpos-julgados.json`), que serve de âncora. O sorteio sai do
 * conteúdo e da semente, e não da ordem do comando; o nome da pasta sai dos bytes das figuras, e nada se apaga. */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cinematicaDireta } from '../../modulos/movimento/src/cinematica.js';
import { pngInteiro } from '../../modulos/textura/src/png.js';
import { normaisDoRepouso, normaisPostas } from '../../procedural/familias/corpo/desenho.js';
import { embaralhar, sorteio } from '../../procedural/familias/corpo/folha.js';
import { desenharNoEstudio } from '../../procedural/familias/corpo/luz-de-estudio.js';
import { deformar, lerClipeDoCorpo, prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { POSES_DO_EXAME, exigirOssos, posturaDaPose } from '../../procedural/familias/corpo/poses-do-exame.js';
import { Quadro } from '../modelar/imagem-de-medida.mjs';
import { clipesDoCorpo } from './biblioteca.mjs';
import { lerVersao } from './comparacao.mjs';

export const JULGADOS = new URL('../../procedural/familias/corpo/corpos-julgados.json', import.meta.url);
const sha = (x) => createHash('sha256').update(x).digest('hex');

/* v(largura, postura ou clipe@instante, osso em que mirar, quanto somar em mm, meia altura em mm, rumos): rumo 0 é de frente, 90 o lado esquerdo; [rumo, cima] olha de cima */
const v = (w, q, osso, mais, meia, rumos) => rumos.map((r) => ({ w, q, osso, mais, meia, rumo: [r].flat()[0], cima: [r].flat()[1] ?? 0 }));
const BRACO = [-10, -80, 0], JOELHO = [0, 0, -110];
/** Cada figura: a altura da linha e as células dela. */
export const FIGURAS_DO_JURI = {
  '01': [500, v(340, 'em-pe', null, [0, 900, 0], 950, [0, 45, 90, 180, -135])],
  '02': [500, [...v(460, 'em-pe', null, [0, 1240, 0], 330, [0, 40]), ...v(460, 'em-pe', 'braco.E', BRACO, 150, [0, 45])]],
  '03': [500, [...v(460, 'em-pe', null, [0, 1240, 0], 330, [180, -140]), ...v(460, 'em-pe', 'braco.E', BRACO, 150, [180, 140])]],
  '04': [500, v(460, 'em-pe', null, [0, 900, 0], 240, [0, 40, 90, 180])],
  '05': [500, [...v(350, 'em-pe', null, [0, 480, 0], 530, [0, 90, 180]), ...v(460, 'em-pe', 'pe.E', [0, 5, 75], 185, [[40, 20], 90])]],
  '06': [500, [...v(460, 'braco-a-frente-90', 'braco.E', [-90, 0, 100], 380, [40, 140]), ...v(460, 'braco-ao-lado-90', 'braco.E', [0, 0, 0], 380, [0, 180])]],
  '07': [500, v(420, 'braco-erguido-150', 'braco.E', [-60, 40, 0], 380, [0, 55, 90, 180])],
  '08': [500, [...v(400, 'agachado', 'lombar', [0, -10, 430], 860, [90, 40, 180]), ...v(400, 'sentado', 'lombar', [0, 50, 130], 740, [90, 35])]],
  '09': [440, [...v(390, 'joelho-90', 'canela.E', JOELHO, 290, [90]), ...v(390, 'joelho-130', 'canela.E', JOELHO, 290, [90, 35]), ...v(390, 'cotovelo-90', 'antebraco.E', [0, 20, 100], 275, [90]), ...v(390, 'cotovelo-130', 'antebraco.E', [0, 80, 60], 275, [90, 145])]],
  '10': [500, [...v(400, 'curvado', 'lombar', [0, -380, 240], 690, [90, 40, 180]), ...v(400, 'tronco-torcido', null, [0, 1270, 0], 560, [0, 180])]],
  '11': [500, [0.1, 0.34].flatMap((t) => v(460, `correr-vivo@${t}`, 'lombar', [0, -90, 0], 1000, [50, -145]))],
  '12': [440, [0.42, 0.5, 0.7].flatMap((t) => v(400, `golpe-a@${t}`, 'lombar', [0, 20, 0], 1160, [-40, -145]))],
  '13': [560, v(540, 'em-pe', null, [0, 1665, 10], 175, [0, 45, 90])],
};

/** O corpo de um julgamento: a malha de perto que `qual` nomeia, o sha256 dela e o que as figuras pedem. */
export function corpoDoJuri(qual) {
  const { esqueleto, malhas } = lerVersao(qual), nomes = Object.keys(malhas), pertos = nomes.filter((n) => /(^|-)perto$/.test(n));
  const malha = malhas.perto ?? (pertos.length === 1 ? malhas[pertos[0]] : nomes.length === 1 ? malhas[nomes[0]] : undefined);
  if (!malha) throw new Error(`corpo: '${qual}' não diz que malha julgar; o arquivo tem ${nomes.join(', ')}; use arquivo#prefixo`);
  try { exigirOssos(esqueleto); } catch (e) { throw new Error(`corpo: '${qual}' não se julga: ${e.message}`); }
  const prep = prepararEsqueleto(esqueleto), normais = normaisDoRepouso(malha);
  /* a marca é de tudo o que o desenho usa; a normal vai com 6 casas para o último dígito da conta não mudar o sha256 */
  const marca = sha(JSON.stringify([malha.vertices, malha.faces, malha.pesos.map((w) => [...w]), normais.map((c) => c.map((n) => n.map((x) => Math.round(x * 1e6) / 1e6))), esqueleto]));
  return { qual, sha256: marca, malha, prep, normais, escala: esqueleto.ossos.find((o) => o.nome === 'cabeca').pivo[1] / 1.6, postas: new Map(), avisos: [] };
}

let biblioteca;
function posta(corpo, nome) {
  if (!corpo.postas.has(nome)) {
    const [id, t] = nome.split('@'), { malha, prep } = corpo;
    const postura = t === undefined ? posturaDaPose(prep, POSES_DO_EXAME[id]) : lerClipeDoCorpo(prep, (biblioteca ??= clipesDoCorpo()).find((r) => r.clipe.id === id).clipe).postura(Number(t));
    for (const f of postura.falta ?? []) corpo.avisos.push(`${corpo.qual}, postura '${id}': o punho ${f.lado} não alcança, faltam ${f.mm.toFixed(0)} mm, e ficou no ponto mais próximo`);
    corpo.postas.set(nome, { V: deformar(malha, prep, postura), faces: malha.faces, N: normaisPostas(malha, corpo.normais, prep, postura), lugar: cinematicaDireta(prep, postura).posicoes });
  }
  return corpo.postas.get(nome);
}
const VAO = 3, PONTA = 70;
const nova = (largura, altura) => ({ largura, altura, rgba: new Uint8ClampedArray(largura * altura * 4).fill(255) });
/** A linha de um corpo numa figura, sem a letra. */
export function linhaDoJuri(corpo, [h, celulas]) {
  const img = nova(celulas.reduce((s, c) => s + c.w + VAO, 0), h); let x = 0;
  for (const c of celulas) {
    const p = posta(corpo, c.q), base = c.osso ? p.lugar[corpo.prep.indice.get(c.osso)].map((e) => e * 1000) : [0, 0, 0];
    desenharNoEstudio(img, x, 0, c.w, h, { ...p, alvo: base.map((b, e) => b + c.mais[e] * corpo.escala), rumo: (c.rumo * Math.PI) / 180, cima: (c.cima * Math.PI) / 180, meiaAltura: c.meia * corpo.escala });
    x += c.w + VAO;
  }
  return img;
}

const LETRAS = [...'ABCDEFGH'];
/** As duas ordens dos corpos, `{ ordem1, ordem2 }` de letra para corpo, sem nenhum com a mesma letra nas duas. */
export function ordens(corpos, semente) {
  const fixos = [...corpos].sort((a, b) => a.sha256.localeCompare(b.sha256)), r = sorteio(parseInt(sha(fixos.map((c) => c.sha256).join()).slice(0, 8), 16) ^ semente);
  const a = embaralhar(fixos, r); let b; do b = embaralhar(fixos, r); while (b.some((c, i) => c === a[i]));
  return { ordem1: a, ordem2: b };
}

/** Grava o julgamento em `<pasta>/juri-<8 das figuras>/` e a chave ao lado. `figuras` e `julgados` trocam os do júri, para o teste. Devolve `{ destino, chave, ancoras, avisos }`. */
export function gravarJuri(quais, { pasta, semente = 1, figuras = FIGURAS_DO_JURI, julgados = JULGADOS } = {}) {
  if (quais.length < 2 || quais.length > LETRAS.length) throw new Error(`corpo: juri pede de 2 a ${LETRAS.length} corpos, e vieram ${quais.length}`);
  const corpos = quais.map(corpoDoJuri); if (new Set(corpos.map((c) => c.sha256)).size !== corpos.length) throw new Error('corpo: dois corpos do julgamento desenham igual (malha, pesos, normais e esqueleto)');
  const antes = JSON.parse(readFileSync(julgados, 'utf8')), ancoras = corpos.flatMap((c) => antes.filter((j) => j.sha256 === c.sha256).map((j) => ({ ...j, qual: c.qual })));
  /* tudo em memória antes do disco: o desenho que falha não mexe no que já está gravado */
  const sorteadas = ordens(corpos, semente), feitas = [];
  for (const [nome, figura] of Object.entries(figuras)) {
    const linhas = new Map(corpos.map((c) => [c, linhaDoJuri(c, figura)])), [{ largura, altura: h }] = linhas.values();
    for (const [o, ordem] of Object.entries(sorteadas)) {
      const q = new Quadro(PONTA + largura, (h + VAO) * ordem.length, [255, 255, 255]);
      ordem.forEach((c, i) => {
        const y = i * (h + VAO), de = linhas.get(c).rgba; for (let k = 0; k < h; k += 1) q.d.set(de.subarray(k * largura * 4, (k + 1) * largura * 4), ((y + k) * (PONTA + largura) + PONTA) * 4);
        q.texto(15, y + ((h - 56) >> 1), LETRAS[i], { escala: 8 });
      });
      feitas.push({ arquivo: join(o, `fig-${nome}.png`), bytes: pngInteiro({ largura: PONTA + largura, altura: q.H, rgba: q.d }) });
    }
  }
  const marca = createHash('sha256').update(`${semente} ${corpos.map((c) => c.sha256).sort().join()}`); for (const f of feitas) marca.update(f.bytes);
  const destino = join(pasta, `juri-${marca.digest('hex').slice(0, 8)}`); for (const o of Object.keys(sorteadas)) mkdirSync(join(destino, o), { recursive: true });
  for (const f of feitas) writeFileSync(join(destino, f.arquivo), f.bytes);
  const deLetra = (ordem) => Object.fromEntries(ordem.map((c, i) => [LETRAS[i], c.qual])), chave = `${destino}.chave.json`;
  writeFileSync(chave, `${JSON.stringify({ semente, sha256: Object.fromEntries(corpos.map((c) => [c.qual, c.sha256])), ancoras, ordem1: deLetra(sorteadas.ordem1), ordem2: deLetra(sorteadas.ordem2) }, null, 2)}\n`);
  const avisos = corpos.flatMap((c) => c.avisos); if (!ancoras.length) avisos.push('nenhum corpo já julgado entrou de âncora, e a nota desta rodada não se compara com as de antes');
  return { destino, chave, ancoras, avisos };
}
