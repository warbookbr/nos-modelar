/* As folhas de técnica: o trecho de cada uma roda e fecha, e o que ela cita existe. A folha nova entra sozinha neste teste.
 * ---
 * defeito: trecho de folha que deixou de rodar ou não fecha, técnica sem folha nem guia, e folha ou guia que cita comando, técnica ou nome da porta que não existe
 * escopo: [docs/modelar/cerebro/tecnicas/, tools/cerebro/tecnicas.mjs, src/autoria/tecnicas-de-parte.js]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, fatia 3, 2026-12-21
 * prova: tools/cerebro/tecnicas.test.mjs, caso "o trecho que deixa a malha aberta é pego"
 * --- */
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { TECNICAS_DE_PARTE } from '../../src/autoria/tecnicas-de-parte.js';
import { executar as fichaDaOperacao } from '../modelar/capacidade.mjs';
import { abrir, PORTA } from './abrir.mjs';
import { FOLHAS, GUIA_DE_HOJE, PASTA_DAS_FOLHAS } from './tecnicas.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const ler = (nome) => readFileSync(join(REPO, FOLHAS[nome]), 'utf8');
const PASTA = mkdtempSync(join(tmpdir(), 'folhas-'));
afterAll(() => rmSync(PASTA, { recursive: true, force: true }));

const trechosDe = (nome) => [...ler(nome).matchAll(/```js\n([\s\S]*?)```/g)].map((b) => b[1]);
/* O trecho supõe `m` e a exportação do esqueleto da receita; aqui os dois são postos em volta dele. */
async function rodarTrecho(nome, codigo) {
  const arquivo = join(PASTA, `${nome}.mjs`);
  writeFileSync(arquivo, `const m = (mm) => mm / 1000;\n${codigo.replaceAll("'../../", `'${pathToFileURL(join(REPO, 'procedural')).href}/`)}`);
  const trecho = await import(/* @vite-ignore */ pathToFileURL(arquivo).href);
  const pontos = trecho.derivar?.().pontos; // os pontos nomeados de uma gaiola, que a receita põe no TOPO
  const { neutro } = executarReceita({ meta: { nome }, PARAMS: trecho.TABELA, ...(pontos ? { TOPO: pontos } : {}), ...(trecho.ALIASES ? { ALIASES: trecho.ALIASES } : {}), PASSOS: trecho.gerarPassos() });
  const usos = new Map();
  for (const { vs } of neutro.F.values()) vs.forEach((canto, i) => {
    const par = [canto.v ?? canto, vs[(i + 1) % vs.length].v ?? vs[(i + 1) % vs.length]].sort((a, b) => a - b).join('_');
    usos.set(par, (usos.get(par) ?? 0) + 1);
  });
  return { faces: neutro.F.size, semParte: [...neutro.F.values()].filter((f) => !f.parte).length, orfaos: neutro.orfaos ?? [], abertas: [...usos.values()].filter((n) => n !== 2).length };
}

describe('as folhas de técnica', () => {
  it('toda técnica tem folha ou guia de hoje, nunca os dois, e todo arquivo da pasta é de uma técnica', () => {
    expect(readdirSync(join(REPO, PASTA_DAS_FOLHAS)).sort()).toEqual(Object.keys(FOLHAS).map((n) => `${n}.md`).sort());
    expect([...Object.keys(FOLHAS), ...Object.keys(GUIA_DE_HOJE)].sort()).toEqual([...TECNICAS_DE_PARTE].sort());
  });

  it('o guia de hoje só cita operação e nome da porta que existem', () => {
    for (const comando of Object.values(GUIA_DE_HOJE).flat()) {
      const [, qual, nome] = /^npm run (capacidade|abrir) -- (\S+)$/.exec(comando);
      if (qual === 'abrir') expect(Object.keys(PORTA), comando).toContain(nome);
      else expect(fichaDaOperacao([nome]).codigo, comando).toBe(0);
    }
  });

  it.each(Object.keys(FOLHAS))('%s: o formato, o tamanho e o trecho, que roda sem órfão, com toda face numa parte e a malha fechada', async (nome) => {
    const texto = ler(nome);
    expect(texto.startsWith(`# Técnica: \`${nome}\`\n`)).toBe(true);
    expect([...texto.matchAll(/^## (.+)$/gm)].map((t) => t[1])).toEqual(['As operações', 'O trecho que roda', 'A relação com as partes prontas', 'Os erros conhecidos', 'Como conferir']);
    expect(texto).toMatch(/^Não serve /m);
    expect(Buffer.byteLength(texto)).toBeLessThan(4600);
    expect(abrir(nome)).toContain(`# Técnica: \`${nome}\``);
    const trechos = trechosDe(nome);
    expect(trechos).toHaveLength(1);
    const r = await rodarTrecho(nome, trechos[0]);
    expect(r).toMatchObject({ semParte: 0, orfaos: [], abertas: 0 });
    expect(r.faces).toBeGreaterThan(0);
  });

  it('o trecho que deixa a malha aberta é pego', async () => {
    const aberto = trechosDe('revolucao')[0].replace('[D.raioDeDentro, T.parede, T.raioDoPe], [0, T.parede],', '[D.raioDeDentro, T.parede],').replace("['lathe', { ", "['lathe', { superficie: true, ");
    expect((await rodarTrecho('aberto', aberto)).abertas).toBeGreaterThan(0);
  });
});
