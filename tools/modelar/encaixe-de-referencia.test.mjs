/* encaixe-de-referencia.test.mjs — o encaixe pela porta de referência (o plano de pose fora da forma) sai com a pose identidade contra a
   porta oposta, e a guarda das etapas reprova o que não sai: numa montagem de ensaio de duas caixas, o plano da de cima repetindo o da
   de baixo passa, e o plano deslocado 5 mm, com a mesma porta de referência, reprova. */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { medirAgora } from './etapas-da-montagem.mjs';
import { conferirEtapasDoAcervo } from './guardas/etapas-do-acervo.mjs';

const pastas = [];
afterAll(() => { for (const p of pastas) rmSync(p, { recursive: true, force: true }); });

/* a caixa de 100 mm com y de 0 a 0,1; `plano` é a porta do encaixe, de referência com `motivo` */
const caixa = (nome, plano, motivo) => ({
  meta: { nome, desc: 'caixa de ensaio' },
  PARAMS: {},
  PASSOS: [
    ['cubo', { origemId: 1, lado: 0.1, em: [0, 0.05, 0] }],
    ['parte', { nome: 'corpo', sel: { origem: { op: 'cubo', id: 1 } } }],
    ['publicarPorta', { nome: 'pose', de: { op: 'cubo', id: 1 }, interface: { forma: 'plano', papel: plano.papel, ponto: plano.ponto, normal: plano.normal, extensao: [0.1, 0.1] },
      ...(motivo ? { deReferencia: { motivo } } : {}) }],
  ],
});

function montagem({ yDeCima = 0.3, referencia = true } = {}) {
  const pasta = mkdtempSync(join(tmpdir(), 'encaixe-de-referencia-'));
  pastas.push(pasta);
  const arquivo = join(pasta, 'montagem.json');
  writeFileSync(arquivo, JSON.stringify({
    formato: 'mecanifica.montagem', versao: 5, id: 'duas-caixas',
    instancias: [{ id: 'baixo', alvo: { tipo: 'peca', ref: 'baixo' } }, { id: 'cima', alvo: { tipo: 'peca', ref: 'cima' } }],
    relacoes: [], etapas: ['baixo', 'cima'], vinculos: [],
    posicoes: [{ id: 'cimaNoBaixo', instancia: 'cima', porta: 'pose', em: { instancia: 'baixo', porta: 'pose' }, unidade: 'mm', afastamento: 0 }],
  }));
  writeFileSync(join(pasta, 'montagem.etapas.json'), JSON.stringify({ formato: 'mecanifica.registro-de-etapas', versao: 3, montagem: 'duas-caixas', eventos: [] }));
  /* o plano de pose a 300 mm, acima das duas caixas, publicado nos dois lados com a normal oposta */
  const receitas = {
    baixo: caixa('baixo', { papel: 'recebe', ponto: [0, 0.3, 0], normal: [0, 1, 0] }, referencia ? 'plano de pose do encaixe' : null),
    cima: caixa('cima', { papel: 'apoia', ponto: [0, yDeCima, 0], normal: [0, -1, 0] }, referencia ? 'plano de pose do encaixe' : null),
  };
  return { arquivo, receitas };
}

describe('o encaixe pela porta de referência', () => {
  it('o plano repetido nos dois lados sai com a pose identidade e passa na guarda das etapas', async () => {
    const { arquivo, receitas } = montagem();
    expect((await medirAgora(arquivo, { receitas })).referencias).toEqual([{ posicao: 'cimaNoBaixo', portas: ['cima.pose', 'baixo.pose'], desvio: 0, identidade: true }]);
    expect((await conferirEtapasDoAcervo(arquivo, { receitas })).referenciasSemIdentidade).toEqual([]);
  });

  it('o plano deslocado 5 mm num dos lados move a caixa de cima, e a guarda das etapas reprova o encaixe', async () => {
    const { arquivo, receitas } = montagem({ yDeCima: 0.305 });
    const [r] = (await conferirEtapasDoAcervo(arquivo, { receitas })).referenciasSemIdentidade;
    expect(r).toMatchObject({ posicao: 'cimaNoBaixo', identidade: false });
    expect(r.desvio).toBeCloseTo(0.005, 9);
  });

  it('o encaixe sem porta de referência não é cobrado pela pose', async () => {
    const { arquivo, receitas } = montagem({ yDeCima: 0.305, referencia: false });
    expect((await medirAgora(arquivo, { receitas })).referencias).toEqual([]);
  });
});
