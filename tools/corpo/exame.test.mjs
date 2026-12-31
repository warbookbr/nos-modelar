/* exame.test.mjs — o exame do corpo: o degrau plantado no peito muda mais a metade da sombra na luz de estúdio que na luz de lado; as posturas do exame cabem nos limites de
 * junta; as normais posadas batem com a conta por matriz; a chave do júri diz o corpo de cada linha,
 * nas duas ordens, a marca muda com o vinco e o esqueleto, a âncora é reconhecida e nada se apaga; e o campo `normais` se grava, se lê e é conferido.
 * ---
 * defeito: luz que esconde o degrau na sombra, postura que ninguém faz, chave do júri que troca os corpos, ou normal salva que se perde
 * escopo: [tools/corpo/, procedural/familias/corpo/]
 * camada: lento
 * teto: 60
 * origem: dois júris cegos de 2026-12-29, em que a linha da sombra foi lida como sulco e o agachado era de coxas paralelas
 * prova: tools/corpo/exame.test.mjs, caso "o degrau no peito muda mais a metade da sombra na luz de estúdio"
 * --- */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { cinematicaDireta } from '../../modulos/movimento/src/cinematica.js';
import { angulosDaPostura } from '../../modulos/movimento/src/anatomia.js';
import { plantar } from '../../procedural/familias/corpo/defeitos.js';
import { desenhar, normaisDoRepouso, normaisPostas } from '../../procedural/familias/corpo/desenho.js';
import { folhasDoCorpo } from '../../procedural/familias/corpo/folha.js';
import { desenharNoEstudio } from '../../procedural/familias/corpo/luz-de-estudio.js';
import { deformar, prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { POSES_DO_EXAME, posturaDaPose } from '../../procedural/familias/corpo/poses-do-exame.js';
import { ANATOMIA_HUMANOIDE as A } from '../../procedural/movimentos/anatomia.js';
import { lerPng } from '../modelar/prancha/prancha-referencia.mjs';
import { gravarVersao, lerVersao } from './comparacao.mjs';
import { lerArgumentos } from './corpo.mjs';
import { corpoDoJuri, gravarJuri, linhaDoJuri, ordens } from './juri.mjs';

const pasta = mkdtempSync(join(tmpdir(), 'exame-do-corpo-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));
/* o registro vazio, para o teste não depender do que já foi julgado no projeto */
const ninguem = () => { const f = join(pasta, 'ninguem.json'); writeFileSync(f, '[]'); return f; };
const neutro = lerVersao('neutro'), prep = prepararEsqueleto(neutro.esqueleto);

describe('a luz', () => {
  it('o degrau no peito muda mais a metade da sombra na luz de estúdio', () => {
    const limpo = neutro.malhas.perto, ruim = plantar(limpo, neutro.esqueleto, { id: 'degrau no peito', operacao: 'escalar-anel', lugares: [{ de: 'lombar', ate: 'torax', u: 0.9 }], fator: 1.05 });
    const W = 320, H = 320, rumos = [0, Math.PI], postura = posturaDaPose(prep, POSES_DO_EXAME['em-pe']);
    const imagem = (m, desenha) => { const img = { largura: W * rumos.length, altura: H, rgba: new Uint8ClampedArray(W * rumos.length * H * 4) }, c = { V: deformar(m, prep, postura), faces: m.faces, N: normaisPostas(m, normaisDoRepouso(m), prep, postura), alvo: [0, 1180, 0], meiaAltura: 260 }; rumos.forEach((rumo, i) => desenha(img, i * W, 0, W, H, { ...c, rumo })); return img; };
    const claridade = (img, o) => 116 * Math.cbrt((img.rgba[o + 1] / 255) ** 2.2) - 16, fundo = (img, x, y) => { const o = (y * img.largura + x) * 4; return img.rgba[o + 2] >= img.rgba[o]; };
    /* só dentro do corpo, longe da beira; a metade da sombra é a metade mais escura do corpo limpo nesta luz */
    const naSombra = (desenha) => {
      const a = imagem(limpo, desenha), b = imagem(ruim, desenha), dentro = [];
      for (let y = 4; y < H - 4; y += 1) for (let x = 4; x < a.largura - 4; x += 1) { if ([[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].some(([i, j]) => fundo(a, x + i, y + j) || fundo(b, x + i, y + j))) continue; const o = (y * a.largura + x) * 4; dentro.push([claridade(a, o), Math.abs(claridade(a, o) - claridade(b, o))]); }
      const metade = dentro.sort((p, q) => p[0] - q[0]).slice(0, dentro.length >> 1).map((p) => p[1]).sort((p, q) => q - p).slice(0, 1000); return metade.reduce((s, x) => s + x, 0) / metade.length;
    };
    const antiga = naSombra(desenhar), estudio = naSombra(desenharNoEstudio);
    expect(antiga).toBeGreaterThan(0); expect(estudio).toBeGreaterThan(1.5 * antiga);
  });
});

describe('as posturas do exame', () => {
  it('o agachado abre as coxas e tem o peso sobre os pés, e o de coxas paralelas é acusado', () => {
    const medir = (pose) => { const P = cinematicaDireta(prep, posturaDaPose(prep, pose)).posicoes, em = (n) => P[prep.indice.get(n)], coxa = (l) => { const d = em(`canela.${l}`).map((x, e) => x - em(`coxa.${l}`)[e]); return d.map((x) => x / Math.hypot(...d)); }, b = coxa('D');
      return { abertura: (Math.acos(coxa('E').reduce((s, x, e) => s + x * b[e], 0)) * 180) / Math.PI, peito: em('torax')[2] - em('pe.E')[2] }; };
    const agachado = POSES_DO_EXAME.agachado, certo = medir(agachado);
    expect(certo.abertura).toBeGreaterThan(20); expect(certo.peito).toBeGreaterThan(-0.08); expect(certo.peito).toBeLessThan(0.15);
    expect(medir({ ...agachado, pernas: { ...agachado.pernas, abre: 0, vira: 0 } }).abertura).toBeLessThan(20);
  });

  it('nenhuma passa do limite de junta, e a que passa é acusada', () => {
    const alem = (pose) => Object.entries(angulosDaPostura(prep, A, posturaDaPose(prep, pose), () => true).angulos).filter(([k, a]) => a > A.tetos[k.split('|')[0]].graus + 2).map(([k]) => k);
    for (const [id, pose] of Object.entries(POSES_DO_EXAME)) expect(alem(pose), id).toEqual([]);
    expect(alem({ ...POSES_DO_EXAME['cotovelo-130'], bracos: { ...POSES_DO_EXAME['cotovelo-130'].bracos, cotovelo: 170 } }).join()).toMatch(/cotovelo/);
  });
});

describe('as normais posadas', () => {
  it('são a de repouso girada pelos ossos com o peso, com 2 e com 4 ossos por ponto, como a conta por matriz', () => {
    const m = neutro.malhas.perto, repouso = normaisDoRepouso(m), postura = posturaDaPose(prep, POSES_DO_EXAME['tronco-torcido']), { orientacoes } = cinematicaDireta(prep, postura);
    const matriz = ([x, y, z, w]) => [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]];
    const quatro = m.pesos.map(() => new Map([['torax', 0.4], ['cabeca', 0.3], ['braco.E', 0.2], ['lombar', 0.1]]));
    for (const pesos of [m.pesos, quatro]) {
      let maior = 0;
      normaisPostas({ ...m, pesos }, repouso, prep, postura).forEach((cantos, i) => cantos.forEach((n, c) => {
        const s = [0, 0, 0]; for (const [osso, peso] of pesos[m.faces[i][c]]) matriz(orientacoes[prep.indice.get(osso)]).forEach((l, e) => { s[e] += peso * (l[0] * repouso[i][c][0] + l[1] * repouso[i][c][1] + l[2] * repouso[i][c][2]); });
        maior = Math.max(maior, ...n.map((v, e) => Math.abs(v - s[e] / Math.hypot(...s))));
      }));
      expect(maior).toBeLessThan(1e-9);
    }
  });
});

/* antebraço e mão a 85% do comprimento */
const bracoCurto = () => { const e = structuredClone(neutro.esqueleto), p = (n) => e.ossos.find((o) => o.nome === n).pivo; for (const l of ['E', 'D']) { const o = p(`braco.${l}`), a = [...p(`antebraco.${l}`)], m = [...p(`mao.${l}`)], novo = o.map((x, k) => x + 0.85 * (a[k] - x)); p(`antebraco.${l}`).splice(0, 3, ...novo); p(`mao.${l}`).splice(0, 3, ...novo.map((x, k) => x + 0.85 * (m[k] - a[k]))); } return e; };
const PEQUENA = (w, q) => ({ '01': [120, [{ w, q, osso: null, mais: [0, 900, 0], meia: 950, rumo: 0, cima: 0 }]] });

describe('o júri', () => {
  it('a marca muda com o vinco e com o esqueleto, e o esqueleto sem osso das posturas é recusado', () => {
    const m = neutro.malhas.perto, grava = (nome, v) => gravarVersao(v, join(pasta, `${nome}.json`)), sha = (q) => corpoDoJuri(q).sha256;
    const com = (g) => grava(`vinco-${g}`, { ...neutro, malhas: { perto: { ...m, vincos: m.faces.map(() => g) } } });
    expect(sha(com(0))).not.toBe(sha(com(180))); expect(sha(grava('curto', { ...neutro, esqueleto: bracoCurto() }))).not.toBe(sha('neutro'));
    const sem = { ...neutro.esqueleto, ossos: neutro.esqueleto.ossos.filter((o) => o.nome !== 'cabeca') }, semPeso = m.pesos.map(() => new Map([['torax', 1]]));
    expect(() => corpoDoJuri(grava('sem-cabeca', { nome: 'x', esqueleto: sem, malhas: { perto: { ...m, pesos: semPeso } } }))).toThrow(/não tem cabeca/);
  });

  it('o braço curto que não alcança o lugar sai desenhado, com o aviso da postura e do corpo', () => {
    const curto = gravarVersao({ ...neutro, esqueleto: bracoCurto() }, join(pasta, 'braco-curto.json'));
    const r = gravarJuri([curto, 'zumbi'], { pasta: join(pasta, 'curto'), figuras: PEQUENA(60, 'sentado') });
    expect(r.avisos.join('\n')).toMatch(/braco-curto\.json, postura 'sentado': o punho [ED] não alcança, faltam \d+ mm/);
    const esqueleto = bracoCurto(), folhas = folhasDoCorpo({ versoes: [{ nome: 'curto', perto: neutro.malhas.perto }], esqueleto, prep: prepararEsqueleto(esqueleto), instantes: [], clipes: [], semente: 1 });
    const avisadas = folhas.find((x) => x.id === 'poses').linhas.flat().filter((c) => c.legenda.length > 1); expect(avisadas.length).toBeGreaterThan(0);
    for (const c of avisadas) expect(c.legenda[1]).toMatch(/^o punho [ED] nao alcanca, faltam \d+ mm$/);
  });

  it('nenhum corpo repete a letra nas duas ordens nem some, de 2 a 8 corpos', () => {
    for (let n = 2; n <= 8; n += 1) for (let semente = 0; semente < 40; semente += 1) {
      const corpos = Array.from({ length: n }, (_, i) => ({ sha256: `${i}`.repeat(64) })), { ordem1, ordem2 } = ordens(corpos, semente);
      expect(ordem1.filter((c, i) => c === ordem2[i]), `${n} corpos, semente ${semente}`).toEqual([]);
      expect(new Set(ordem1).size).toBe(n); expect(new Set(ordem2).size).toBe(n);
    }
    expect(() => gravarJuri(['neutro'], { pasta })).toThrow(/de 2 a 8/);
  });

  it('reconhece a âncora, e repetir o comando não apaga o que está na pasta nem mexe nela quando o desenho falha', () => {
    const julgados = join(pasta, 'julgados.json'), j = { corpo: 'o neutro', data: '2026-01-01', notas: [5, 5], sha256: corpoDoJuri('neutro').sha256 };
    writeFileSync(julgados, JSON.stringify([j]));
    const opcoes = { pasta: join(pasta, 'ancora'), julgados }, a = gravarJuri(['neutro', 'zumbi'], { ...opcoes, figuras: PEQUENA(60, 'em-pe') });
    expect(a.ancoras).toEqual([{ ...j, qual: 'neutro' }]); expect(a.avisos).toEqual([]);
    const parecer = join(a.destino, 'ordem1', 'parecer.md'); writeFileSync(parecer, 'x');
    const b = gravarJuri(['neutro', 'zumbi'], { ...opcoes, figuras: PEQUENA(90, 'em-pe') }); expect(b.destino).not.toBe(a.destino);
    expect(() => gravarJuri(['neutro', 'zumbi'], { ...opcoes, figuras: { ...PEQUENA(60, 'em-pe'), '02': [120, [null]] } })).toThrow();
    expect(gravarJuri(['neutro', 'zumbi'], { ...opcoes, figuras: PEQUENA(60, 'em-pe') }).destino).toBe(a.destino); expect(existsSync(parecer)).toBe(true);
    expect(gravarJuri(['neutro', 'zumbi'], { pasta: join(pasta, 'sem'), julgados: ninguem(), figuras: PEQUENA(60, 'em-pe') }).avisos.join()).toMatch(/nenhum corpo já julgado/);
  });

  it('as âncoras guardadas no banco de provas têm o sha256 do registro', () => {
    const guardadas = JSON.parse(readFileSync('procedural/familias/corpo/corpos-julgados.json', 'utf8')).filter((x) => x.arquivo);
    expect(guardadas.length).toBeGreaterThanOrEqual(2);
    for (const x of guardadas) expect(corpoDoJuri(x.arquivo).sha256, x.corpo).toBe(x.sha256);
  });

  it('a chave diz o corpo de cada linha nas duas ordens, e sai igual na ordem contrária do comando', () => {
    const figura = [200, [0, 90].map((rumo) => ({ w: 150, q: 'em-pe', osso: null, mais: [0, 900, 0], meia: 950, rumo, cima: 0 }))], figuras = { '01': figura };
    const julgados = ninguem(), a = gravarJuri(['neutro', 'zumbi'], { pasta: join(pasta, 'a'), julgados, figuras }), b = gravarJuri(['zumbi', 'neutro'], { pasta: join(pasta, 'b'), julgados, figuras });
    const chave = JSON.parse(readFileSync(a.chave, 'utf8')); expect(a.ancoras).toEqual([]); expect(a.destino).toMatch(/juri-[0-9a-f]{8}$/);
    const linhas = Object.fromEntries(['neutro', 'zumbi'].map((q) => [q, linhaDoJuri(corpoDoJuri(q), figura)]));
    for (const ordem of ['ordem1', 'ordem2']) {
      const img = lerPng(join(a.destino, ordem, 'fig-01.png'));
      expect(readFileSync(join(a.destino, ordem, 'fig-01.png')).equals(readFileSync(join(b.destino, ordem, 'fig-01.png')))).toBe(true);
      Object.values(chave[ordem]).forEach((qual, i) => {
        const l = linhas[qual], passo = l.altura + 3, ponta = img.largura - l.largura; let fora = 0;
        for (let y = 0; y < l.altura; y += 7) for (let x = 0; x < l.largura; x += 5) { const o = (y * l.largura + x) * 4; if (img.lum[(i * passo + y) * img.largura + ponta + x] !== Math.round(0.299 * l.rgba[o] + 0.587 * l.rgba[o + 1] + 0.114 * l.rgba[o + 2])) fora += 1; }
        expect(fora, `${ordem} linha ${i} ${qual}`).toBe(0);
      });
    }
    expect(chave.ordem1.A).not.toBe(chave.ordem2.A); expect(Object.values(chave.ordem1).sort()).toEqual(['neutro', 'zumbi']);
    expect([...linhas.neutro.rgba]).not.toEqual([...linhas.zumbi.rgba]);
  });
  it('o comando pede de 2 a 8 corpos', () => {
    expect(lerArgumentos(['juri', 'neutro', 'tmp/a.json.gz#medio', '--semente=3'])).toMatchObject({ comando: 'juri', quais: ['neutro', 'tmp/a.json.gz#medio'], semente: 3 });
    expect(() => lerArgumentos(['juri', 'neutro'])).toThrow(/de 2 a 8/); expect(() => lerArgumentos(['juri', 'neutro', 'gato'])).toThrow(/gato/);
  });
});

describe('as normais salvas', () => {
  it('o campo se grava, se lê e é o que o desenho usa, e o malformado e o virado para dentro são recusados', () => {
    const m = neutro.malhas.perto, normais = normaisDoRepouso({ ...m, vincos: m.faces.map(() => 0) });
    const lida = (n) => lerVersao(gravarVersao({ ...neutro, malhas: { perto: { ...m, normais: n } } }, join(pasta, 'n.json.gz'))).malhas.perto;
    expect(normais).not.toEqual(normaisDoRepouso(m)); expect(normaisDoRepouso(lida(normais))).toEqual(normais);
    expect(() => lida(normais.slice(1))).toThrow(/'normais' tem/); expect(() => lida(null)).toThrow(/não é uma lista/); expect(() => lida({})).toThrow(/não é uma lista/);
    for (const ruim of [(c) => [c[0], c[1], [0, 0, 2]], () => ({ length: 3 }), (c) => ['001', c[1], c[2]]]) expect(() => lida(normais.map(ruim))).toThrow(/comprimento 1/);
    expect(() => lida(normais.map((c) => c.map((n) => n.map((x) => -x))))).toThrow(/contra a face/);
  });
});
