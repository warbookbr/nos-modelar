/* proporcao.test.mjs — o medidor de proporção repete, no corpo sem roupa de 2026-12-29, as medidas do estudo a até 1 mm; recusa a cabeça dobrada e o braço longo, também
 * no corpo com cabelo; não recusa ficha salva nem perfil; e só recusa o limite lido no original.
 * ---
 * defeito: medida de proporção que sai do lugar, corpo de proporção impossível que passa, ficha salva recusada, ou número de fonte secundária que recusa
 * escopo: [tools/corpo/, procedural/familias/corpo/]
 * camada: rapido
 * teto: 60
 * origem: corpo reprovado em 2026-12-29, com cabeça, mão e pé fora da anatomia e nenhuma medida que comparasse o repouso com ela; fatia 10 do plano de corpo por nível, ferramenta 4
 * prova: tools/corpo/proporcao.test.mjs, caso "recusa a cabeça dobrada e o braço longo, com e sem cabelo"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMPLEICOES_COM_ALVO, CONTAS, MARCOS, TABELA, medirProporcao } from '../../procedural/familias/corpo/proporcao.js';
import { esqueleto, corpo } from '../../docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado/ler.mjs';
import { lerArgumentos } from './corpo.mjs';
import { lerVersao } from './comparacao.mjs';
import { nomesSalvos } from './fichas.mjs';
import { proporcaoDe, resumoDaProporcao } from './proporcao.mjs';

const ESTUDO = JSON.parse(readFileSync('docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/alvo-do-humano/alvo.json', 'utf8'));
const LARGURA = 'cabeça, largura do crânio acima da orelha', COMPRIMENTO = 'cabeça, comprimento da testa à nuca', ENVERGADURA = 'envergadura, braços na horizontal';
const pivo = (e, n) => e.ossos.find((o) => o.nome === n).pivo.map((x) => x * 1000);
const dono = (p) => [...p].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
/* os dois defeitos: a cabeça vezes `f` em volta do pivô dela, e o braço esticado `f` vezes ao longo do próprio eixo a partir do ombro */
const cabecaVezes = (m, e, f) => { const c = pivo(e, 'cabeca'); return { ...m, vertices: m.vertices.map((p, i) => (dono(m.pesos[i]) === 'cabeca' ? p.map((x, k) => c[k] + (x - c[k]) * f) : p)) }; };
function bracoVezes(m, e, f, lados = ['E', 'D']) {
  let vertices = m.vertices;
  for (const l of lados) {
    const a = pivo(e, `braco.${l}`), d = pivo(e, `mao.${l}`).map((x, k) => x - a[k]), t = Math.hypot(...d), u = d.map((x) => x / t), doBraco = new RegExp(`^(braco|meio-braco|antebraco|mao)\\.${l}$`);
    vertices = vertices.map((p, i) => { if (!doBraco.test(dono(m.pesos[i]))) return p; const s = Math.max(0, p.reduce((q, x, k) => q + (x - a[k]) * u[k], 0)); return p.map((x, k) => x + u[k] * s * (f - 1)); });
  }
  return { ...m, vertices };
}
const valor = (r, nome) => [...r.medidas, ...r.marcos, ...r.perfil].find((x) => x.nome === nome).valor;

describe('o medidor de proporção do corpo', () => {
  it('a tabela traz, por compleição, alvo, faixa, fonte e como foi lido em cada número, e cada um tem conta', () => {
    expect(COMPLEICOES_COM_ALVO).toEqual(['magro', 'medio', 'forte', 'pesado']);
    for (const c of COMPLEICOES_COM_ALVO) {
      const t = TABELA.compleicoes[c]; expect(Object.keys(t.medidas).sort()).toEqual(Object.keys(CONTAS).sort());
      for (const n of Object.keys(t.marcos)) expect(MARCOS[n], n).toBeTypeOf('function');
      for (const [n, a] of [...Object.entries(t.medidas), ...Object.entries(t.marcos), ...Object.entries(t.perfil).flatMap(([y, p]) => [[`${y} tras`, p.tras], [`${y} frente`, p.frente]])]) {
        expect(a.faixa[0] <= a.alvo && a.alvo <= a.faixa[1], `${c} ${n}`).toBe(true); expect(a.fonte, `${c} ${n}`).toBeTruthy(); expect(a.lido, `${c} ${n}`).toBeTruthy();
      }
      /* o limite que recusa abraça o alvo de todas as compleições */
      for (const [n, l] of Object.entries(TABELA.limites)) { expect(l.minimo ?? 0, `${c} ${n}`).toBeLessThan(t.medidas[n].alvo); expect(l.maximo ?? Infinity, `${c} ${n}`).toBeGreaterThan(t.medidas[n].alvo); }
    }
  });

  it('repete as medidas do estudo a até 1 mm nas quatro compleições', () => {
    let numeros = 0; const fora = [];
    const ve = (onde, meu, dele, tolera) => { numeros += 1; if (!(Math.abs(meu - dele) <= tolera + 1e-9)) fora.push(`${onde}: ${meu}, o estudo diz ${dele}`); };
    for (const c of COMPLEICOES_COM_ALVO) {
      const r = medirProporcao(corpo(c), esqueleto, { compleicao: c });
      for (const m of ESTUDO.medidas) ve(`${c}, ${m.nome}`, valor(r, m.nome), m.hoje[c], /razão|cabeças/.test(m.nome) ? 0.01 : 1);
      if (c !== 'medio') continue;
      for (const m of ESTUDO.marcos) if (m.hoje !== null && MARCOS[m.nome]) ve(`marco ${m.nome}`, valor(r, m.nome), m.hoje, 1);
      for (const p of ESTUDO.perfil) { ve(`perfil ${p.y} atrás`, valor(r, `perfil de lado em ${p.y} mm, atrás`), p.hojeTras, 1); ve(`perfil ${p.y} frente`, valor(r, `perfil de lado em ${p.y} mm, na frente`), p.hojeFrente, 1); }
    }
    expect(fora).toEqual([]); expect(numeros).toBe(174);
  });

  it('recusa a cabeça dobrada e o braço longo, com e sem cabelo', () => {
    const pessoa = lerVersao('pessoa-1'), corpos = [['sem roupa', corpo('medio'), esqueleto], ['pessoa-1, com cabelo', pessoa.malhas.perto, pessoa.esqueleto]];
    for (const [nome, m, e] of corpos) {
      expect(medirProporcao(m, e).recusas, nome).toEqual([]);
      const dobrada = medirProporcao(cabecaVezes(m, e, 2), e).recusas.join('\n');
      expect(dobrada, nome).toContain(`${LARGURA}: `); expect(dobrada, nome).toContain(`${COMPRIMENTO}: `);
      /* sem cabelo na malha, o crânio 30% maior já passa do limite; com ele, o máximo só vê a pele de fora */
      if (nome === 'sem roupa') expect(medirProporcao(cabecaVezes(m, e, 1.3), e).recusas.join('\n'), nome).toContain(`${LARGURA}: `);
      for (const lados of [['E', 'D'], ['E']]) expect(medirProporcao(bracoVezes(m, e, lados.length > 1 ? 1.25 : 1.45, lados), e).recusas.join('\n'), nome).toContain(`${ENVERGADURA}: `);
      /* o controle: o braço 5% maior e a cabeça 3% maior são gente */
      expect(medirProporcao(bracoVezes(cabecaVezes(m, e, 1.03), e, 1.05), e).recusas, nome).toEqual([]);
    }
  });

  it('não recusa ficha salva nem perfil, e o corpo sem roupa de cada compleição vai contra o alvo dela', () => {
    for (const q of [...nomesSalvos(), 'neutro', 'zumbi']) for (const p of proporcaoDe(q)) expect(p.recusas, q).toEqual([]);
    const l = proporcaoDe('docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado/malhas.json.gz');
    expect(l.map((p) => `${p.malha} ${p.compleicao}`)).toEqual(COMPLEICOES_COM_ALVO.map((c) => `${c}-perto ${c}`));
    expect(resumoDaProporcao(l.slice(0, 1))).toMatch(/proporção de magro-perto, parado, contra o alvo magro: \d+ números, \d+ fora da faixa \(só avisam\), 0 recusas/);
  });

  it('só recusa o limite lido no original: o de outra fonte avisa', () => {
    const limite = (lido) => ({ ...TABELA, limites: { 'mão, comprimento do punho à ponta': { maximo: 100, lido, fonte: 'plantada' } } });
    const original = medirProporcao(corpo('medio'), esqueleto, { tabela: limite('original') }), outra = medirProporcao(corpo('medio'), esqueleto, { tabela: limite('fonte secundária') });
    expect(original.recusas).toEqual(['mão, comprimento do punho à ponta: 162, acima de 100 (plantada)']); expect(outra.recusas).toEqual([]); expect(outra.avisos).toContain('mão, comprimento do punho à ponta: 162, acima de 100 (plantada)');
    expect(Object.values(TABELA.limites).every((l) => l.lido === 'original')).toBe(true);
  });

  it('a linha de comando aceita a compleição e recusa a que não existe', () => {
    expect(lerArgumentos(['medir', 'pessoa-1', '--compleicao=forte']).compleicao).toBe('forte');
    expect(() => lerArgumentos(['medir', 'pessoa-1', '--compleicao=atleta'])).toThrow(/use magro, medio, forte, pesado/);
    expect(() => lerArgumentos(['medir', 'pessoa-1', '--compleicao=forte', '--gravar=x.json'])).toThrow(/proporção/);
  });
});
