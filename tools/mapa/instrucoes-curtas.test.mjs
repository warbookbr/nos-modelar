/* instrucoes-curtas.test.mjs — o gate das instruções curtas acusa cada um dos seis defeitos plantados e passa na árvore de hoje. */
import { describe, expect, it } from 'vitest';
import { APONTAMENTOS_PENDENTES, TETOS, TETO_MIGRADO, conferirApontamentos, conferirArvore, conferirMapa, conferirTetos, contarPalavras, frases } from './instrucoes-curtas.mjs';

const ANTIGO = [
  '---', 'name: x', '---', '# Skill', '',
  'Rode o comando antes de tudo. Nunca edite o plano.', '',
  '- um item de lista', '  que continua', '',
  '| a | b |', '| --- | --- |', '| 1 | 2 |', '',
  '```bash', 'npm run x', '```', '',
  'Em 2026-09-24 o ombro mostrou o caso.',
].join('\n');

const CORPO = 'Rode o comando antes de tudo. Nunca edite o plano. Ao conferir, leia `casos.md` quando houver dúvida.\n\n- um item de lista que continua\n\n| a | b |\n\n```bash\nnpm run x\n```\n';
const APOIO = 'Em 2026-09-24 o ombro mostrou o caso.';

const arquivos = { 'skill/SKILL.md': CORPO, 'skill/casos.md': APOIO };
const ler = (c) => arquivos[c] ?? null;

const entradas = () => [
  { texto: 'Rode o comando antes de tudo.', tipo: 'passo', destino: 'corpo', trecho: 'Rode o comando antes de tudo.' },
  { texto: 'Nunca edite o plano.', tipo: 'proibicao', destino: 'corpo', trecho: 'Nunca edite o plano.' },
  { texto: '- um item de lista que continua', tipo: 'passo', destino: 'corpo', trecho: 'um item de lista que continua' },
  { texto: '| 1 | 2 |', tipo: 'exemplo', destino: 'cortada', decisao: '2026-12-04, a pessoa: "pode cortar a tabela de exemplo"' },
  { texto: '| a | b |', tipo: 'formato', destino: 'corpo', trecho: '| a | b |' },
  { texto: '```bash npm run x ```', tipo: 'passo', destino: 'corpo', trecho: 'npm run x' },
  { texto: 'Em 2026-09-24 o ombro mostrou o caso.', tipo: 'caso', destino: 'skill/casos.md', trecho: 'o ombro mostrou o caso' },
];
const mapa = (e = entradas()) => ({ origem: 'skill/SKILL.md', commit: 'abc', entradas: e });

describe('as frases do texto antigo', () => {
  it('separa sentença, item, linha de tabela e bloco de código, sem título nem cabeçalho', () => {
    expect(frases(ANTIGO)).toEqual(entradas().map((e) => e.texto).sort((a, b) => ANTIGO.indexOf(a.slice(0, 6)) - ANTIGO.indexOf(b.slice(0, 6))));
  });
});

describe('o mapa', () => {
  it('o mapa completo passa', () => {
    expect(conferirMapa(mapa(), ANTIGO, ler)).toEqual([]);
  });
  it('1. a frase sem entrada reprova', () => {
    const f = conferirMapa(mapa(entradas().filter((e) => e.tipo !== 'proibicao')), ANTIGO, ler);
    expect(f.join('\n')).toMatch(/não tem entrada no mapa: "Nunca edite o plano\."/);
  });
  it('o trecho com negrito vale no destino sem negrito, e a palavra trocada continua reprovando', () => {
    const e = entradas().map((x) => (x.tipo === 'caso' ? { ...x, trecho: 'o **ombro** mostrou o caso' } : x));
    expect(conferirMapa(mapa(e), ANTIGO, ler)).toEqual([]);
    const trocada = entradas().map((x) => (x.tipo === 'caso' ? { ...x, trecho: 'o **cotovelo** mostrou o caso' } : x));
    expect(conferirMapa(mapa(trocada), ANTIGO, ler).join('\n')).toMatch(/o trecho não está em skill\/casos\.md/);
  });
  it('2. o trecho ausente do destino reprova', () => {
    const e = entradas(); e[6].trecho = 'o cotovelo mostrou o caso';
    expect(conferirMapa(mapa(e), ANTIGO, ler).join('\n')).toMatch(/o trecho não está em skill\/casos\.md/);
  });
  it('3. a proibição mandada para o apoio reprova', () => {
    const e = entradas(); Object.assign(e[1], { destino: 'skill/casos.md', trecho: 'o caso' });
    expect(conferirMapa(mapa(e), ANTIGO, ler).join('\n')).toMatch(/é proibicao e foi para skill\/casos\.md/);
  });
  it('4. a frase cortada sem decisão da pessoa reprova', () => {
    const e = entradas(); delete e[3].decisao;
    expect(conferirMapa(mapa(e), ANTIGO, ler).join('\n')).toMatch(/cortada sem o campo decisao/);
  });
});

describe('o apontamento dos apoios', () => {
  it('o apoio apontado pelo corpo com a situação passa', () => {
    expect(conferirApontamentos({ 'skill/SKILL.md': CORPO }, { 'skill/casos.md': APOIO })).toEqual([]);
  });
  it('5a. o apoio sem apontamento reprova', () => {
    const f = conferirApontamentos({ 'skill/SKILL.md': 'Rode o comando.' }, { 'skill/casos.md': APOIO });
    expect(f).toEqual(['skill/casos.md não é apontado por nenhum corpo']);
  });
  it('5b. o apoio apontado só por outro apoio reprova', () => {
    const f = conferirApontamentos({ 'skill/SKILL.md': 'Rode o comando.' }, { 'skill/casos.md': APOIO, 'skill/outro.md': 'Leia `casos.md` quando precisar.' });
    expect(f.join('\n')).toMatch(/skill\/casos\.md é apontado só por outro arquivo de apoio/);
  });
  it('5c. o apoio apontado sem a frase de quando abri-lo reprova, e a pendência que já não falha também', () => {
    const corpos = { 'skill/SKILL.md': 'Os casos estão em `casos.md`.' };
    expect(conferirApontamentos(corpos, { 'skill/casos.md': APOIO }).join('\n')).toMatch(/sem uma frase que diga quando abri-lo/);
    expect(conferirApontamentos(corpos, { 'skill/casos.md': APOIO }, ['skill/casos.md'])).toEqual([]);
    expect(conferirApontamentos({ 'skill/SKILL.md': CORPO }, { 'skill/casos.md': APOIO }, ['skill/casos.md']).join('\n')).toMatch(/tire-o de APONTAMENTOS_PENDENTES/);
  });
});

describe('o teto', () => {
  it('6. o corpo uma palavra acima de 500 reprova, mesmo com a partida maior na tabela', () => {
    const tetos = { 'a.md': 600 };
    expect(conferirTetos({ 'a.md': TETO_MIGRADO }, tetos)).toEqual([]);
    expect(conferirTetos({ 'a.md': TETO_MIGRADO + 1 }, tetos)).toEqual([`a.md tem ${TETO_MIGRADO + 1} palavras e o teto é ${TETO_MIGRADO}`]);
    expect(contarPalavras(' um  dois\ntrês ')).toBe(3);
  });

  it('6b. a skill ou o agente novo fora da tabela reprova, e o excluído pelo plano não', () => {
    const tetos = { 'a.md': 600 };
    expect(conferirTetos({ 'a.md': 10 }, tetos, ['a.md', '.claude/agents/critico-visual.md'])).toEqual([]);
    expect(conferirTetos({ 'a.md': 10 }, tetos, ['.claude/skills/nova/SKILL.md']).join('\n')).toMatch(/nova\/SKILL\.md é skill ou agente fora da tabela/);
  });
});

describe('a árvore de hoje', () => {
  it('passa, com os dezessete arquivos do escopo e nenhuma pendência de apontamento', () => {
    const r = conferirArvore();
    expect(r.falhas).toEqual([]);
    expect(Object.keys(TETOS)).toHaveLength(17);
    expect(Object.keys(TETOS)).not.toContain('.claude/agents/critico-visual.md');
    expect(APONTAMENTOS_PENDENTES).toHaveLength(0);
  });
});
