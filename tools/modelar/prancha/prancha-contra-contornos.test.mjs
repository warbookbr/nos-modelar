/* Testes do conferidor de contornos contra a prancha, numa fixture geral: uma caixa de 1.000 por 600 mm vista de frente,
   com tampa, laterais e fundo, sem objeto por trás. Cada medida tem o controle certo e o defeito plantado, inclusive
   entre os vértices, onde a medida só nos pontos dados não enxergaria.
 * ---
 * defeito: trecho, ponto ou silhueta fora da prancha que o conferidor deixa passar, inclusive entre vértices
 * escopo: [tools/modelar/prancha/prancha-contra-contornos.mjs]
 * camada: rapido
 * teto: 3
 * origem: prova 2D do plano 2 do carro low poly, 2026-12-19
 * prova: tools/modelar/prancha/prancha-contra-contornos.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { areasDaSobreposicao, conferirContornos, desvioEntreLinhas, encadear, fidelidadeDasVistas, imprimirConferencia } from './prancha-contra-contornos.mjs';

const FERRAMENTA = fileURLToPath(new URL('./prancha-contra-contornos.mjs', import.meta.url));

const TRECHOS = {
  fundo: [[0, 0], [1000, 0]],
  ladoDir: [[1000, 0], [1000, 600]],
  tampa: [[1000, 600], [500, 650], [0, 600]],
  ladoEsq: [[0, 600], [0, 0]],
};
const ESPEC = {
  vistas: { frente: {} },
  camadas: [
    ...Object.entries(TRECHOS).map(([nome, pts]) => ({ vista: 'frente', contorno: true, nome, tipo: 'poli', pts })),
    { vista: 'frente', classe: 'painel', nome: 'porta', tipo: 'poli', fechado: true, pts: [[100, 100], [400, 100], [400, 500], [100, 500]] },
  ],
  landmarks: [{ id: 'cumeeira', vista: 'frente', em: [500, 650] }, { id: 'cantoDoFundo', vista: 'frente', em: [0, 0] }],
};
const copia = (v) => JSON.parse(JSON.stringify(v));
const certos = () => ({ frente: { trechos: copia(TRECHOS), pontos: { cumeeira: [500, 650], cantoDoFundo: [0, 0] } } });
const deslocar = (pts, dx) => pts.map(([a, b]) => [a + dx, b]);

describe('desvio entre linhas', () => {
  it('é zero na mesma linha, e no sentido contrário também', () => {
    expect(desvioEntreLinhas(TRECHOS.tampa, TRECHOS.tampa).desvio).toBe(0);
    expect(desvioEntreLinhas(TRECHOS.tampa, TRECHOS.tampa.slice().reverse()).desvio).toBe(0);
  });
  it('acha a corcova plantada entre os vértices da outra linha, dos dois lados', () => {
    const reta = [[0, 0], [1000, 0]];
    const corcova = [[0, 0], [480, 0], [500, 7], [520, 0], [1000, 0]];
    const r = desvioEntreLinhas(reta, corcova, { nomes: ['prancha', 'contornos'] });
    expect(r.desvio).toBe(7);
    expect(r.linha).toBe('contornos');
    expect(r.em).toEqual([500, 7]);
    expect(desvioEntreLinhas(corcova, reta, { nomes: ['prancha', 'contornos'] }).linha).toBe('prancha');
  });
  it('mede a ponta que sobra: a linha mais curta não esconde o resto da outra', () => {
    expect(desvioEntreLinhas([[0, 0], [1000, 0]], [[0, 0], [990, 0]]).desvio).toBe(10);
  });
});

describe('silhueta', () => {
  it('encadeia trechos fora de ordem e virados, e mede a folga', () => {
    const { anel, folga } = encadear([{ nome: 'a', pts: TRECHOS.fundo }, { nome: 'b', pts: TRECHOS.tampa }, { nome: 'c', pts: TRECHOS.ladoEsq.slice().reverse() }, { nome: 'd', pts: TRECHOS.ladoDir }]);
    expect(folga.valor).toBe(0);
    expect(anel.at(-1)).toEqual(anel[0]);
    expect(anel).toHaveLength(6);
  });
  it('calcula a área por faixas: o quadrado deslocado de 10 mm dá 990 sobre 1.010', () => {
    const q = [[0, 0], [1000, 0], [1000, 1000], [0, 1000], [0, 0]];
    const a = areasDaSobreposicao(q, deslocar(q, 10));
    expect(a.areaA).toBeCloseTo(1e6, 3);
    expect(a.interseccao / a.uniao).toBeCloseTo(990 / 1010, 6);
  });
  it('a área do triângulo sai exata a menos da faixa', () => {
    const t = [[0, 0], [1000, 0], [0, 1000], [0, 0]];
    expect(areasDaSobreposicao(t, t).areaA).toBeCloseTo(5e5, 0);
  });
});

describe('conferirContornos', () => {
  it('passa no controle, com desvio zero e sobreposição 1', () => {
    const r = conferirContornos(ESPEC, certos());
    expect(r.ok).toBe(true);
    expect(r.falhas).toEqual([]);
    const v = r.vistas[0];
    expect(v.trechos.map((t) => [t.nome, t.desvio])).toEqual([['fundo', 0], ['ladoDir', 0], ['tampa', 0], ['ladoEsq', 0]]);
    expect(v.silhueta.sobreposicao).toBe(1);
    expect(v.silhueta.desvio).toBe(0);
    expect(v.pontos.every((p) => p.desvio === 0)).toBe(true);
  });

  it('reprova o trecho com a corcova entre os vértices, pelo nome, e só ele', () => {
    const c = certos();
    c.frente.trechos.fundo = [[0, 0], [490, 0], [500, -6], [510, 0], [1000, 0]];
    const r = conferirContornos(ESPEC, c);
    expect(r.ok).toBe(false);
    expect(r.vistas[0].trechos.filter((t) => !t.ok).map((t) => t.nome)).toEqual(['fundo']);
    expect(r.falhas[0]).toMatch(/^frente\.fundo: desvio de 6 mm, acima de 5/);
    /* a corcova é pequena: a silhueta continua nos limites */
    expect(r.vistas[0].silhueta.ok).toBe(true);
  });

  it('aceita o desvio no limite e reprova logo acima', () => {
    const c = certos();
    c.frente.trechos.tampa = [[1000, 600], [500, 655], [0, 600]];
    c.frente.pontos.cumeeira = [500, 655];
    const dentro = conferirContornos(ESPEC, c);
    expect(dentro.vistas[0].trechos.find((t) => t.nome === 'tampa').desvio).toBeLessThanOrEqual(5);
    expect(dentro.ok).toBe(true);
    c.frente.trechos.tampa[1] = [500, 656];
    expect(conferirContornos(ESPEC, c).ok).toBe(false);
  });

  it('dá falha com o nome ao trecho sem par, dos dois lados', () => {
    const c = certos();
    delete c.frente.trechos.ladoEsq;
    c.frente.trechos.chamine = [[700, 620], [700, 800]];
    const r = conferirContornos(ESPEC, c);
    expect(r.falhas).toContain('frente.ladoEsq: trecho da prancha sem par nos contornos');
    expect(r.falhas.some((f) => f.startsWith('frente.chamine: trecho dos contornos sem par na prancha'))).toBe(true);
    expect(r.vistas[0].silhueta).toBeNull();
  });

  it('confere os pontos que a prancha declara e lista os que ela não declara', () => {
    const c = certos();
    c.frente.pontos.cumeeira = [500, 659];
    c.frente.pontos.maçaneta = [380, 300];
    delete c.frente.pontos.cantoDoFundo;
    const r = conferirContornos(ESPEC, c);
    expect(r.falhas.some((f) => f.startsWith('frente.cumeeira: ponto a 9 mm'))).toBe(true);
    expect(r.falhas).toContain('frente.cantoDoFundo: ponto da prancha sem par nos contornos');
    expect(r.vistas[0].pontosSemParNaPrancha).toEqual(['maçaneta']);
  });

  it('reprova a silhueta deslocada pela sobreposição e pelo desvio, além dos trechos', () => {
    const c = certos();
    for (const nome of Object.keys(c.frente.trechos)) c.frente.trechos[nome] = deslocar(c.frente.trechos[nome], 20);
    const r = conferirContornos(ESPEC, c);
    expect(r.vistas[0].silhueta.desvio).toBe(20);
    expect(r.vistas[0].silhueta.sobreposicao).toBeLessThan(0.98);
    expect(r.falhas.filter((f) => f.startsWith('frente: silhueta'))).toHaveLength(2);
  });

  it('reprova a silhueta aberta, com os trechos da fenda', () => {
    const c = certos();
    c.frente.trechos.ladoDir = [[1000, 0], [1000, 596]];
    const r = conferirContornos(ESPEC, c, { limites: { trecho: 10 } });
    expect(r.falhas.some((f) => /silhueta dos contornos aberta, 4 mm entre ladoDir e tampa/.test(f))).toBe(true);
  });

  it('reprova a vista da prancha que os contornos não têm, e ignora a camada que não é contorno', () => {
    const r = conferirContornos(ESPEC, { topo: certos().frente });
    expect(r.falhas[0]).toMatch(/^frente: a prancha tem a vista e os contornos não/);
    expect(conferirContornos(ESPEC, certos()).vistas[0].trechos.map((t) => t.nome)).not.toContain('porta');
  });

  it('recusa contornos mal formados dizendo o caminho', () => {
    expect(() => conferirContornos(ESPEC, { frente: { trechos: { fundo: [[0, 0]] } } })).toThrow(/contornos\.frente\.trechos\.fundo: esperada uma lista de ao menos dois pontos/);
    expect(() => conferirContornos(ESPEC, { frente: { pontos: { cumeeira: [1, NaN] } } })).toThrow(/contornos\.frente\.pontos\.cumeeira/);
  });

  it('imprime um relatório legível', () => {
    const texto = imprimirConferencia(conferirContornos(ESPEC, certos()));
    expect(texto).toMatch(/passa/);
    expect(texto).toMatch(/trecho tampa: 0 mm/);
    expect(texto).toMatch(/silhueta: sobreposição 1, pior desvio 0 mm/);
  });
});

describe('linha de comando', () => {
  it('sai com 0 no controle, 1 no defeito com o JSON e 2 sem os argumentos', () => {
    const dir = mkdtempSync(join(tmpdir(), 'prancha-contra-contornos-'));
    try {
      writeFileSync(join(dir, 'caixa.prancha.mjs'), `export const ESPEC = ${JSON.stringify(ESPEC)};\n`);
      writeFileSync(join(dir, 'certos.json'), JSON.stringify(certos()));
      const errado = certos();
      errado.frente.trechos.tampa = [[1000, 600], [500, 700], [0, 600]];
      writeFileSync(join(dir, 'errado.mjs'), `export default () => (${JSON.stringify(errado)});\n`);
      const rodar = (args) => {
        try { return { codigo: 0, saida: execFileSync(process.execPath, [FERRAMENTA, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) }; } catch (e) { return { codigo: e.status, saida: e.stdout + e.stderr }; }
      };
      const ok = rodar([`--prancha=${join(dir, 'caixa.prancha.mjs')}`, `--contornos=${join(dir, 'certos.json')}`]);
      expect(ok.codigo).toBe(0);
      expect(ok.saida).toMatch(/passa/);
      const ruim = rodar([`--prancha=${join(dir, 'caixa.prancha.mjs')}`, `--contornos=${join(dir, 'errado.mjs')}`, '--json']);
      expect(ruim.codigo).toBe(1);
      expect(JSON.parse(ruim.saida).falhas.some((f) => f.startsWith('frente.tampa'))).toBe(true);
      expect(rodar([]).codigo).toBe(2);
      expect(rodar(['--ajuda']).saida).toMatch(/Uso:/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('fidelidadeDasVistas', () => {
  /* um quadrado de 100 mm em quatro trechos, e a sombra que um sólido deixaria nele */
  const vistas = { lado: { trechos: { base: [[0, 0], [100, 0]], dir: [[100, 0], [100, 100]], topo: [[100, 100], [0, 100]], esq: [[0, 100], [0, 0]] } } };

  it('a sombra igual à entrada passa com desvio zero em cada trecho', () => {
    const r = fidelidadeDasVistas(vistas, { lado: [[[0, 0], [100, 0], [100, 100], [0, 100]]] });
    expect(r.ok).toBe(true);
    expect(r.vistas[0].trechos.map((t) => t.desvio)).toEqual([0, 0, 0, 0]);
    expect(r.vistas[0].silhueta).toEqual({ sobreposicao: 1, aneis: 1 });
  });

  it('a sombra que perde o canto de cima à direita reprova os dois trechos do canto, pelo nome, e só eles', () => {
    const r = fidelidadeDasVistas(vistas, { lado: [[[0, 0], [100, 0], [100, 80], [80, 100], [0, 100]]] });
    expect(r.ok).toBe(false);
    const porNome = Object.fromEntries(r.vistas[0].trechos.map((t) => [t.nome, t]));
    /* o canto (100, 100) fica a 14,14 mm do chanfro, metade da diagonal de 20 */
    expect(porNome.dir.desvio).toBeCloseTo(14.14, 1);
    expect(porNome.topo.desvio).toBeCloseTo(14.14, 1);
    expect(porNome.base.ok && porNome.esq.ok).toBe(true);
    expect(r.falhas.map((f) => f.split(':')[0])).toEqual(['lado.dir', 'lado.topo']);
  });

  it('a vista sem sombra reprova com o nome da vista', () => {
    expect(fidelidadeDasVistas(vistas, {}).falhas).toEqual(['lado: o sólido não tem sombra nesta vista']);
  });
});
