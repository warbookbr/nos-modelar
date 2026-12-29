/* anatomia.test.mjs — a tabela do humano acusa o defeito plantado em cada junta, cala nas poses comuns e não mexe no que foi aprovado.
 * ---
 * defeito: junta além da anatomia que passa calada ou acusa o lado errado, pose comum acusada, pico entre duas chaves sem medida, esqueleto ou clipe aprovado mudado pela conferência
 * escopo: [tools/movimento/, procedural/movimentos/, modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: plano de movimento de pessoa viva, fatia 1, 2026-12-29
 * prova: tools/movimento/anatomia.test.mjs, caso "um defeito plantado em cada junta é acusado na junta e no lado certos"
 * --- */
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { angulosDaPostura, conferirAnatomia, lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/index.js';
import { giroDosEixos } from '../../modulos/movimento/src/cinematica.js';
import { hashDoClipe } from '../../modulos/movimento/src/hash.js';
import { compor, cruz, escalar, giroNoEixo, GRAU, menos, unitario } from '../../modulos/movimento/src/vetor.js';
import { ANATOMIA_HUMANOIDE as TABELA, TETOS } from '../../procedural/movimentos/anatomia.js';
import { HUMANOIDE } from '../../procedural/movimentos/esqueletos.js';
import { conferir, hashDoEsqueleto, lerAprovacao } from './aprovacao.mjs';
import { conferirCorpo, escolher, resolver } from './biblioteca.mjs';

const prep = prepararEsqueleto(HUMANOIDE);
const canal = (osso, ...valores) => ({ osso, caminho: 'rotacao', interpolacao: 'linear', tempos: valores.length > 1 ? [0, 1] : [0], valores });
const clipeDe = (canais, contatos = []) => ({ duracao: canais.some((c) => c.valores.length > 1) ? 1 : 0, repete: false, canais, contatos });
const giros = (g) => Object.entries(g).map(([osso, graus]) => canal(osso, giroDosEixos(HUMANOIDE.ossos.find((o) => o.nome === osso), graus)));
const ver = (g, opcoes, contatos) => conferirAnatomia(HUMANOIDE, TABELA, clipeDe(giros(g), contatos), opcoes);
const noLado = (g, L) => Object.fromEntries(Object.entries(g).map(([o, v]) => [`${o}.${L}`, v]));
const acusadas = (r) => [...r.recusas, ...r.avisos];

const pende = { abertura: -42 };
const COMUNS = {
  repouso: {},
  'braços pendurados': { 'braco.E': pende, 'braco.D': pende },
  sentado: { 'coxa.E': { flexao: -90 }, 'coxa.D': { flexao: -90 }, 'canela.E': { flexao: 90 }, 'canela.D': { flexao: 90 }, 'braco.E': pende, 'braco.D': pende },
  'mão na boca': { 'braco.E': { flexao: 45, abertura: -45 }, 'antebraco.E': { flexao: 140 } },
  'braço aberto na horizontal': { 'ombro.E': { elevacao: 6 }, 'braco.E': { abertura: 39 } },
  'braço para cima': { 'ombro.E': { elevacao: 17 }, 'braco.E': { abertura: 100 } },
  agachado: { 'coxa.E': { flexao: -120 }, 'canela.E': { flexao: 140 } },
  'ponta do pé': { 'pe.E': { flexao: 45 } },
  'braços em V um pouco atrás': { 'ombro.E': { elevacao: 15, avanco: -15 }, 'braco.E': { abertura: 75 } },
};
/* por junta: o começo da acusação, sem o lado, e os giros, também sem o lado */
const DOS_LADOS = [
  ['clavícula', { ombro: { elevacao: -10 }, braco: { abertura: 125 } }],
  ['ombro: braço para trás', { braco: { flexao: -110, abertura: -45 } }],
  ['ombro: braço à frente e acima', { ombro: { elevacao: 17 }, braco: { flexao: 200, abertura: -45 } }],
  ['braço: torção para dentro', { braco: { abertura: -45, torcao: 145 } }],
  ['braço: torção para fora', { braco: { abertura: -45, torcao: -115 } }],
  ['cotovelo: dobra', { antebraco: { flexao: 168 } }],
  ['cotovelo: passa do reto', { antebraco: { flexao: -25 } }],
  ['punho: para a palma', { mao: { lado: -105 } }],
  ['punho: para as costas', { mao: { lado: 90 } }],
  ['punho: para o polegar', { mao: { flexao: 50 } }],
  ['punho: para o mindinho', { mao: { flexao: -60 } }],
  ['quadril: coxa à frente', { coxa: { flexao: -160 } }],
  ['quadril: coxa para trás', { coxa: { flexao: 45 } }],
  ['quadril: coxa aberta', { coxa: { abertura: 70 } }],
  ['joelho: dobra', { canela: { flexao: 165 } }],
  ['joelho: passa do reto', { canela: { flexao: -20 } }],
  ['tornozelo: ponta para cima', { pe: { flexao: -40 } }],
  ['tornozelo: ponta para baixo', { pe: { flexao: 88 } }],
];
const DO_MEIO = [
  ['pescoço e cabeça: para a frente', { pescoco: { flexao: 50 }, cabeca: { flexao: 45 } }],
  ['pescoço e cabeça: para trás', { pescoco: { flexao: -60 }, cabeca: { flexao: -50 } }],
  ['pescoço e cabeça: de lado', { pescoco: { lado: 45 }, cabeca: { lado: 45 } }],
  ['pescoço e cabeça: virar', { pescoco: { torcao: 60 }, cabeca: { torcao: 60 } }],
];
const DO_TRONCO = [
  ['tronco: para a frente', { lombar: { flexao: 60 }, torax: { flexao: 45 } }],
  ['tronco: para trás', { lombar: { flexao: -30 }, torax: { flexao: -25 } }],
  ['tronco: de lado', { lombar: { lado: 35 }, torax: { lado: 30 } }],
  ['tronco: virar', { lombar: { torcao: 25 }, torax: { torcao: 35 } }],
];

describe('anatomia do humanoide', () => {
  it('as 9 poses comuns não têm acusação', () => {
    expect(Object.keys(COMUNS)).toHaveLength(9);
    for (const [nome, g] of Object.entries(COMUNS)) expect(acusadas(ver(g)), nome).toEqual([]);
  });

  it('o braço erguido em V para trás não é acusado em direção nenhuma, e a leitura não salta', () => {
    const osso = (n) => HUMANOIDE.ossos.find((o) => o.nome === n), repouso = unitario(menos(osso('antebraco.E').pivo, osso('braco.E').pivo));
    /* o braço apontado direto no espaço do tórax: `atras` graus para trás do plano lateral */
    const ler = (elevacao, atras) => {
      const h = Math.sin(elevacao * GRAU), d = [h * Math.cos(atras * GRAU), -Math.cos(elevacao * GRAU), -h * Math.sin(atras * GRAU)];
      const clipe = clipeDe([canal('braco.E', giroNoEixo(unitario(cruz(repouso, d)), Math.acos(escalar(repouso, d))))]);
      return angulosDaPostura(prep, TABELA, lerClipe(prep, clipe).postura(0)).angulos['ombro: braço à frente e acima|E'];
    };
    const teto = TETOS['ombro: braço à frente e acima'].graus + TABELA.folga;
    for (let elevacao = 90; elevacao <= 179; elevacao += 1) for (let atras = -90; atras <= 30; atras += 1) {
      const aqui = ler(elevacao, atras), onde = `elevação ${elevacao}, atrás ${atras}`;
      if (atras >= 0) expect(aqui, onde).toBeLessThan(teto);
      expect(Math.abs(ler(elevacao + 1, atras) - aqui), onde).toBeLessThan(5);
      expect(Math.abs(ler(elevacao, atras + 1) - aqui), onde).toBeLessThan(5);
    }
    /* no plano de frente e trás, passar da vertical segue acusado */
    expect(ler(160, 90)).toBeGreaterThan(teto);
  });

  it('um defeito plantado em cada junta é acusado na junta e no lado certos', () => {
    const casos = [...DOS_LADOS.flatMap(([junta, g]) => ['E', 'D'].map((L) => [`${junta} ${L}:`, noLado(g, L)])), ...DO_MEIO.map(([junta, g]) => [`${junta}:`, g])];
    for (const [junta, g] of casos) {
      const viva = ver(g);
      expect(viva.recusas.length, junta).toBeGreaterThan(0);
      expect(acusadas(viva).filter((x) => !x.startsWith(junta)), junta).toEqual([]);
      expect(ver(g, { viva: false }), junta).toMatchObject({ recusas: [], avisos: viva.recusas });
    }
  });

  it('o tronco e o tornozelo com o pé apoiado só avisam, mesmo em pessoa viva', () => {
    for (const [junta, g] of DO_TRONCO) expect(ver(g), junta).toMatchObject({ recusas: [], avisos: [expect.stringContaining(`${junta}:`)] });
    const chao = [{ apoio: 'pe.E', ponto: 'calcanhar', de: 0, ate: 0 }];
    expect(acusadas(ver({ 'pe.E': { flexao: -40 } }, {}, chao))).toEqual([]);
    expect(ver({ 'pe.E': { flexao: -57 } }, {}, chao)).toMatchObject({ recusas: [], avisos: [expect.stringMatching(/^tornozelo: ponta para cima, pé apoiado E:.*teto fraco$/)] });
  });

  it('o teto separa meio grau acima e abaixo da folga, também com a bacia e o tórax girados', () => {
    const corpo = { quadril: { flexao: 30, lado: 20, torcao: 50 }, lombar: { lado: 10 }, torax: { torcao: 15, flexao: 10 } };
    for (const [osso, eixo, teto] of [['antebraco.E', 'flexao', TETOS['cotovelo: dobra']], ['canela.D', 'flexao', TETOS['joelho: dobra']]]) {
      const limite = teto.graus + TABELA.folga - (osso.startsWith('canela') ? 1 : 0), em = (x, base) => acusadas(ver({ ...base, [osso]: { [eixo]: x } }));
      /* o joelho do repouso já tem cerca de 1 grau de dobra */
      const [abaixo, acima] = [limite - 0.7, limite + 0.7];
      for (const base of [{}, corpo]) { expect(em(abaixo, base), osso).toEqual([]); expect(em(acima, base), osso).toHaveLength(1); }
    }
    expect(TETOS['cotovelo: dobra'].graus).toBe(160.6);
  });

  it('o pico entre duas chaves, que nenhuma das duas tem, é medido', () => {
    /* a coxa vai de uma chave à outra pelo arco de círculo máximo, que abre mais no meio que nas pontas, as duas com 55 graus */
    const repouso = unitario(menos(HUMANOIDE.ossos.find((o) => o.nome === 'canela.E').pivo, HUMANOIDE.ossos.find((o) => o.nome === 'coxa.E').pivo));
    const direcao = (frente) => [Math.sin(55 * GRAU), -Math.cos(55 * GRAU) * Math.cos(frente * GRAU), Math.cos(55 * GRAU) * Math.sin(frente * GRAU)];
    const arco = (a, b) => giroNoEixo(unitario(cruz(a, b)), Math.acos(escalar(a, b)));
    const um = arco(repouso, direcao(-20)), dois = compor(arco(direcao(-20), direcao(70)), um);
    for (const q of [um, dois]) expect(acusadas(conferirAnatomia(HUMANOIDE, TABELA, clipeDe([canal('coxa.E', q)])))).toEqual([]);
    const r = conferirAnatomia(HUMANOIDE, TABELA, clipeDe([canal('coxa.E', um, dois)]));
    expect(r.recusas).toEqual([expect.stringMatching(/^quadril: coxa aberta E: 64 em 0\.50 s/)]);
  });

  it('a queda-a aprovada é acusada, como aviso de zumbi e como recusa de pessoa viva', () => {
    const [r] = resolver(escolher(['queda-a']));
    expect(conferirCorpo(r)).toMatchObject({ viva: false, recusas: [], avisos: [expect.stringMatching(/^clavícula D: braço a 155 em 1\.53 s, esperada 15, real -10/)] });
    expect(conferirCorpo({ ...r, grupo: { ...r.grupo, carater: undefined } })).toMatchObject({ viva: true, avisos: [], recusas: [expect.stringContaining('clavícula D')] });
  });

  it('a queda-a candidata não é acusada, move só o braço direito e deixa a aprovada como está', () => {
    const [aprovada] = resolver(escolher(['queda-a'])), [candidata] = resolver(escolher(['queda-a']), { candidatos: true });
    expect(acusadas(conferirCorpo({ ...candidata, grupo: { ...candidata.grupo, carater: undefined } }))).toEqual([]);
    /* mm de cada pivô entre as duas, 60 vezes por segundo; fora do braço direito sobra o arredondamento das chaves reamostradas */
    const [a, c] = [aprovada, candidata].map((r) => lerClipe(prep, r.clipe)), mm = prep.nomes.map(() => 0);
    for (let k = 0; k <= 126; k += 1) a.corpo(k / 60).posicoes.forEach((p, i) => { mm[i] = Math.max(mm[i], 1000 * Math.hypot(...menos(p, c.corpo(k / 60).posicoes[i]))); });
    for (const [i, n] of prep.nomes.entries()) if (/^(braco|antebraco|mao)\.D$/.test(n)) expect(mm[i], n).toBeGreaterThan(50); else expect(mm[i], n).toBeLessThan(1);
    expect(aprovada.sha256).toBe(lerAprovacao(process.cwd()).clipes['queda-a'].sha256);
  });

  it('o esqueleto e os clipes têm o mesmo sha256 aprovado depois de conferidos', () => {
    const aprovacao = lerAprovacao(process.cwd()), todas = resolver(escolher());
    const antes = todas.map((r) => hashDoClipe(r.clipe));
    for (const r of todas) conferirCorpo(r);
    expect(todas.map((r) => hashDoClipe(r.clipe))).toEqual(antes);
    expect(hashDoEsqueleto(HUMANOIDE)).toBe('9a2cee36521e7b7af3f9d1281c437bf9e5ed35a1a2b6f9af61c37ec9ecd0c2d8');
    expect(conferir(todas, aprovacao)).toEqual([]);
  });

  it('pela linha de comando: o zumbi avisa e sai com 0', () => {
    const r = spawnSync(process.execPath, ['tools/movimento/movimento.mjs', 'anatomia', 'queda-a'], { encoding: 'utf8' });
    expect(r.stdout).toContain('queda-a (zumbi):\n  aviso clavícula D');
    expect(r.status).toBe(0);
  });
});
