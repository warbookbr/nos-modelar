/* guarda-tempo-do-descrever.test.mjs — o veredito da guarda de tempo reprova com o número medido e o orçamento, do descrever e da lataria, e a medida
   só vale para uma peça do tamanho que o orçamento supõe. A medição de verdade roda no CI (`npm run guarda:tempo`). */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import {
  FACES_MINIMAS, FACES_MINIMAS_DA_LATARIA, ORCAMENTO_DA_LATARIA, ORCAMENTO_EM_SEGUNDOS, PECA_DA_LATARIA, PECA_DA_MEDIDA,
  conferirTempo, conferirTempoDaLataria, contarLeituras, lerMedidas,
} from './guarda-tempo-do-descrever.mjs';
import { esquecerPassosEmDisco } from '../importar-receita.mjs';

describe('guarda de tempo do descrever', () => {
  it('passa dentro do orçamento e diz o tempo', () => {
    const v = conferirTempo({ segundos: ORCAMENTO_EM_SEGUNDOS / 2, faces: FACES_MINIMAS + 1 });
    expect(v.ok).toBe(true);
    expect(v.mensagem).toContain(PECA_DA_MEDIDA);
  });

  it('reprova acima do orçamento com o tempo medido e o orçamento', () => {
    const v = conferirTempo({ segundos: ORCAMENTO_EM_SEGUNDOS + 12.34, faces: FACES_MINIMAS + 1 });
    expect(v.ok).toBe(false);
    expect(v.mensagem).toContain(`${(ORCAMENTO_EM_SEGUNDOS + 12.34).toFixed(1)} s`);
    expect(v.mensagem).toContain(`orçamento é ${ORCAMENTO_EM_SEGUNDOS} s`);
  });

  it('reprova a peça que encolheu, em vez de passar com o tempo de uma peça pequena', () => {
    const v = conferirTempo({ segundos: 1, faces: FACES_MINIMAS - 1 });
    expect(v.ok).toBe(false);
    expect(v.mensagem).toContain('encolheu');
  });

  it('reprova a medida que não saiu', () => {
    expect(conferirTempo({ segundos: Number.NaN, faces: FACES_MINIMAS }).ok).toBe(false);
    expect(conferirTempo({ segundos: 5, faces: undefined }).ok).toBe(false);
  });

  it('o orçamento é positivo e finito', () => {
    expect(ORCAMENTO_EM_SEGUNDOS).toBeGreaterThan(0);
    expect(Number.isFinite(ORCAMENTO_EM_SEGUNDOS)).toBe(true);
  });
});

describe('orçamento de tempo da lataria do carro', () => {
  const dentro = {
    carga: 1.6, execucao: 21.4, faces: FACES_MINIMAS_DA_LATARIA + 1,
    guarda: { leituras: 1, segundos: 31.8 }, imagem: { leituras: 1, segundos: 17.8, doCache: true },
  };

  it('passa com uma leitura dos passos em cada processo e os tempos dentro dos tetos, e diz tudo o que mediu', () => {
    const v = conferirTempoDaLataria(dentro);
    expect(v.ok).toBe(true);
    expect(v.mensagem).toContain(PECA_DA_LATARIA);
    expect(v.mensagem).toContain('as leituras dos passos na guarda do acervo 1 (teto 1)');
    expect(v.mensagem).toContain(`teto ${ORCAMENTO_DA_LATARIA.imagem} s`);
  });

  it('reprova a segunda leitura dos passos em qualquer tamanho de lataria, e cada tempo acima do teto, com o número e por onde começar', () => {
    const guarda = conferirTempoDaLataria({ ...dentro, guarda: { leituras: 2, segundos: 31.8 } });
    expect(guarda.ok).toBe(false);
    expect(guarda.mensagem).toContain('as leituras dos passos na guarda do acervo: 2, e o teto é 1');
    expect(guarda.mensagem).toContain('receitaLida');
    expect(conferirTempoDaLataria({ ...dentro, imagem: { ...dentro.imagem, leituras: 5 } }).mensagem).toContain('na abertura da bancada: 5');
    const acima = (k) => conferirTempoDaLataria({ ...dentro, [k]: ORCAMENTO_DA_LATARIA[k] + 0.5 });
    expect(acima('carga').mensagem).toContain(`${(ORCAMENTO_DA_LATARIA.carga + 0.5).toFixed(1)} s, e o teto é ${ORCAMENTO_DA_LATARIA.carga} s`);
    expect(acima('execucao').mensagem).toContain('perfil-da-execucao');
    expect(conferirTempoDaLataria({ ...dentro, imagem: { ...dentro.imagem, segundos: ORCAMENTO_DA_LATARIA.imagem + 1 } }).mensagem).toContain('ativação:');
  });

  it('reprova a segunda captura que não leu o cache, a lataria que encolheu e a medida que não saiu', () => {
    expect(conferirTempoDaLataria({ ...dentro, imagem: { ...dentro.imagem, doCache: false } }).mensagem).toMatch(/não leu a execução do cache/);
    expect(conferirTempoDaLataria({ ...dentro, faces: FACES_MINIMAS_DA_LATARIA - 1 }).mensagem).toMatch(/deixou de ser uma lataria inteira/);
    expect(conferirTempoDaLataria({ ...dentro, guarda: {} }).ok).toBe(false);
    const parou = conferirTempoDaLataria({ ...dentro, guarda: { leituras: 0, segundos: 0.9 }, imagem: { ...dentro.imagem, leituras: 0, segundos: 0.8 } });
    expect(parou.ok).toBe(false);
    expect(parou.mensagem).toMatch(/a guarda do acervo e a abertura da bancada não gerou os passos/);
  });

  it('a linha de comando aceita só as medidas que conhece', () => {
    expect(lerMedidas([]).medidas).toEqual(['descrever', 'lataria']);
    expect(lerMedidas(['--medida=lataria']).medidas).toEqual(['lataria']);
    expect(() => lerMedidas(['--medida=furgao'])).toThrow(/argumento desconhecido/);
  });
});

/* A CONTAGEM DE VERDADE, num processo novo com a pré-carga, sobre uma receita de ensaio que gera os passos por getter: a abertura da
   bancada lê uma vez e passa, e a ferramenta plantada que lê duas vezes (como a guarda lia) faz a guarda de tempo reprovar. */
describe('a contagem das leituras dos passos num processo novo', () => {
  const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
  mkdirSync(join(REPO, 'tmp'), { recursive: true });
  const AREA = mkdtempSync(join(REPO, 'tmp', 'teste-contar-leituras-'));
  afterAll(() => { esquecerPassosEmDisco(receita); rmSync(AREA, { recursive: true, force: true }); });
  const receita = join(AREA, 'receita.js');
  writeFileSync(receita, `const PARAMS = { lado: 0.1 };
export default {
  meta: { nome: 'Fixture Contada', versao: '1.0.0' },
  MATERIAIS: { aco: { cor: '#2b2f33', metalicidade: 0.72, aspereza: 0.44 } },
  PARAMS,
  get PASSOS() {
    const l = this.PARAMS.lado;
    return [
      ['cubo', { origemId: 1, larg: l, alt: l, prof: l }],
      ['parte', { nome: 'bloco', sel: { origem: { op: 'cubo', id: 1 } } }],
      ['material', { usa: 'aco', sel: { grupo: 'bloco' } }],
    ];
  },
};
`, 'utf8');
  const plantada = join(AREA, 'le-duas-vezes.mjs');
  writeFileSync(plantada, `import { importarReceita } from ${JSON.stringify(pathToFileURL(join(REPO, 'tools/modelar/importar-receita.mjs')).href)};
const r = (await importarReceita(${JSON.stringify(receita)})).default;
if (!(Array.isArray(r.PASSOS) && r.PASSOS.length)) process.exit(3);
`, 'utf8');

  it('conta uma leitura na abertura da bancada, e duas na ferramenta plantada, que reprova', () => {
    const sessao = join(AREA, 'sessao');
    const bancada = contarLeituras(receita, [join(REPO, 'tools/modelar/ativar-bancada.mjs'), `--peca=${relative(REPO, receita)}`, `--raiz-sessao=${sessao}`, `--pasta-do-cache-por-prefixo=${join(sessao, 'prefixo')}`]);
    expect(bancada.leituras).toBe(1);
    const plantadas = contarLeituras(receita, [plantada]);
    expect(plantadas.leituras).toBe(2);
    const medida = {
      carga: 0.1, execucao: 0.1, faces: FACES_MINIMAS_DA_LATARIA,
      guarda: { leituras: plantadas.leituras, segundos: plantadas.segundos }, imagem: { leituras: bancada.leituras, segundos: bancada.segundos, doCache: true },
    };
    const v = conferirTempoDaLataria(medida);
    expect(v.ok).toBe(false);
    expect(v.mensagem).toContain('as leituras dos passos na guarda do acervo: 2, e o teto é 1');
    expect(conferirTempoDaLataria({ ...medida, guarda: { ...medida.guarda, leituras: 1 } }).ok).toBe(true);
  }, 60_000);

  it('a abertura com os passos em disco gera zero vezes, e a guarda os apaga antes de medir: uma leitura de novo', () => {
    const sessao = join(AREA, 'sessao-disco');
    const abrir = () => contarLeituras(receita, [join(REPO, 'tools/modelar/ativar-bancada.mjs'), `--peca=${relative(REPO, receita)}`, `--raiz-sessao=${sessao}`, `--pasta-do-cache-por-prefixo=${join(sessao, 'prefixo')}`]);
    try {
      esquecerPassosEmDisco(receita);
      expect(abrir().leituras).toBe(1);
      /* o defeito do CI de 2026-12-03: a segunda abertura lê os passos que a primeira gravou, e a guarda não mede nada */
      expect(abrir().leituras).toBe(0);
      expect(esquecerPassosEmDisco(receita)).toBeGreaterThan(0);
      expect(abrir().leituras).toBe(1);
    } finally {
      esquecerPassosEmDisco(receita);
    }
  }, 60_000);
});
