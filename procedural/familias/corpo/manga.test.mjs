/* A manga cortada de través do braço nos clipes, nas fichas salvas: o golpe de braço erguido de antes reprova, e o de hoje passa.
 * ---
 * defeito: pose de braço erguido que achata a manga abaixo do ombro sem mudar o volume de junta nenhuma, e exceção de manga que já não é usada
 * escopo: [procedural/familias/corpo/, procedural/movimentos/]
 * camada: rapido
 * teto: 30
 * origem: a manga do golpe-a afinando na axila, vista pela pessoa, 2026-12-27
 * prova: procedural/familias/corpo/manga.test.mjs, caso "acusa o golpe-a de antes"
 * --- */
import { describe, expect, it } from 'vitest';
import { lerSalva, nomesSalvos } from '../../../tools/corpo/fichas.mjs';
import { golpeErguido } from '../../../tools/corpo/golpe-erguido.mjs';
import { escolher, resolver } from '../../../tools/movimento/biblioteca.mjs';
import { conferirFicha, medirNoClipe } from './conferencia.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { VERSOES, malhaDaFicha } from './ficha.js';
import { EXCECOES_DA_MANGA, PISO_DA_MANGA, abaixoDaManga } from './limites.js';
import { juntasDaMalha, prepararEsqueleto } from './medidas.js';

const prep = prepararEsqueleto(E);
const malhas = nomesSalvos().flatMap((nome) => ['perto', 'longe'].map((versao) => { const m = malhaDaFicha(lerSalva(nome), VERSOES[versao]); return { nome: `${nome} ${versao}`, m, juntas: juntasDaMalha(m, E) }; }));
const nasFichas = (clipe) => malhas.map(({ nome, m, juntas }) => ({ nome, manga: medirNoClipe(m, prep, clipe, juntas, { manga: true }).manga }));
const clipe = (id) => resolver(escolher([id]))[0].clipe;

describe('a manga nos clipes', () => {
  it('o golpe-a passa em todas as fichas salvas, sem exceção', () => {
    for (const { nome, manga } of nasFichas(clipe('golpe-a'))) expect(abaixoDaManga('golpe-a', manga, { excecoes: [] }), nome).toEqual([]);
  });
  it('acusa o golpe-a de antes, em todas, pelo braço que sobe', () => {
    for (const { nome, manga } of nasFichas(golpeErguido())) expect(abaixoDaManga('golpe-a', manga), nome).toEqual([expect.stringMatching(/^golpe-a, braco\.D: manga 0\.\d\d, abaixo de 0\.68/)]);
  });
  it('a conferência da ficha só cobra a manga quando pedida', () => {
    const [ficha, clipes] = [lerSalva('zumbi-b'), [golpeErguido()]];
    expect(conferirFicha(ficha, { clipes })).toEqual([]);
    expect(conferirFicha(ficha, { clipes, manga: true })).toEqual(expect.arrayContaining([expect.stringMatching(/^perto: golpe-a, braco\.D: manga/)]));
  });
  it('cada exceção ainda é usada, e nenhum clipe passa do que ela aceita', () => {
    const porClipe = Object.fromEntries([...new Set(EXCECOES_DA_MANGA.map((x) => x.onde))].map((id) => [id, nasFichas(clipe(id))]));
    for (const [id, l] of Object.entries(porClipe)) for (const { nome, manga } of l) expect(abaixoDaManga(id, manga), nome).toEqual([]);
    for (const x of EXCECOES_DA_MANGA) for (const osso of x.ossos) expect(Math.min(...porClipe[x.onde].map((f) => f.manga.find((j) => j.osso === osso).largura)), `${x.onde} ${osso}`).toBeLessThan(PISO_DA_MANGA);
  });
});
