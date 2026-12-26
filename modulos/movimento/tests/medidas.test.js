/* medidas.test.js — cada medida num clipe certo e num com o defeito plantado.
 * ---
 * defeito: medida que não vê o pé que escorrega, entra no chão ou flutua, o ciclo aberto, a junta além do limite, o tranco, a velocidade errada ou a mistura que patina
 * escopo: [modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: plano de corpo com ossos e movimento, fatia 2, 2026-12-26
 * prova: modulos/movimento/tests/medidas.test.js, caso "salto de velocidade: o tranco de um quadro aparece no instante dele"
 * --- */
import { describe, expect, it } from 'vitest';
import { medirClipe, medirMistura, resolverMovimento } from '../src/index.js';
import { ANDAR, CORPO } from './corpo-de-prova.js';

const andar = resolverMovimento(CORPO, ANDAR).clipe;
const casas = (x) => Number(x.toFixed(6));
const plantar = (mudar) => { const c = structuredClone(andar); mudar(c); for (const k of c.canais) k.valores = k.valores.map((v) => v.map(casas)); return medirClipe(CORPO, c); };
const canal = (c, osso, caminho) => c.canais.find((k) => k.osso === osso && k.caminho === caminho);
const X = (g) => [Math.sin((g * Math.PI) / 360), 0, 0, Math.cos((g * Math.PI) / 360)];

describe('medidas', () => {
  it('o clipe certo não tem recusa, e toda medida traz valor, osso e instante', () => {
    const { medidas, recusas } = medirClipe(CORPO, andar, { velocidadeAlvo: 1 });
    expect(recusas).toEqual([]);
    for (const [n, m] of Object.entries(medidas)) {
      expect(m.valor, n).toBeTypeOf('number');
      expect(m.osso, n).toBeTypeOf('string');
      expect(m.instante, n).toBeTypeOf('number');
    }
    expect(medidas.desvioDoApoio.valor).toBeLessThan(1.5);
    expect(medidas.emendaDoCiclo.valor).toBe(0);
    expect(medidas.limiteDeJunta.valor).toBe(0);
  });

  it('desvio do pé apoiado: a velocidade declarada 20% maior aparece no pé e na velocidade', () => {
    const r = plantar((c) => { c.velocidade = [0, 0, 1.2]; });
    expect(r.recusas).toEqual(expect.arrayContaining(['desvioDoApoio', 'velocidade']));
    expect(r.medidas.velocidade.valor).toBeGreaterThan(15);
    expect(r.medidas.desvioDoApoio.osso).toMatch(/^pe\./);
  });

  it('velocidade: o clipe mais lento que a ficha é recusado', () => {
    expect(medirClipe(CORPO, andar, { velocidadeAlvo: 1.2 }).recusas).toEqual(['velocidade']);
  });

  it('entrada no chão: a bacia 20 mm mais baixa enterra o pé 20 mm', () => {
    const r = plantar((c) => { for (const v of canal(c, 'bacia', 'translacao').valores) v[1] -= 0.02; });
    expect(r.recusas).toContain('entradaNoChao');
    expect(r.medidas.entradaNoChao.valor).toBeCloseTo(20, 0);
  });

  it('pé flutuando: a bacia 20 mm mais alta tira o contato do chão', () => {
    const r = plantar((c) => { for (const v of canal(c, 'bacia', 'translacao').valores) v[1] += 0.02; });
    expect(r.medidas.peFlutuando.valor).toBeCloseTo(20, 0);
    expect(r.recusas).toEqual(['desvioDoApoio']);
  });

  it('emenda: o último valor diferente do primeiro é recusado com o osso', () => {
    const r = plantar((c) => { canal(c, 'tronco', 'rotacao').valores.splice(-1, 1, X(20)); });
    expect(r.recusas).toEqual(['emendaDoCiclo']);
    expect(r.medidas.emendaDoCiclo).toMatchObject({ osso: 'tronco', instante: andar.duracao });
  });

  it('limite de junta: a coxa 60 graus além informa o osso, o eixo e o excesso', () => {
    const r = plantar((c) => { canal(c, 'coxa.E', 'rotacao').valores = canal(c, 'coxa.E', 'rotacao').valores.map(() => X(100)); });
    expect(r.medidas.limiteDeJunta).toMatchObject({ osso: 'coxa.E/flexao', situacao: 'informa' });
    expect(r.medidas.limiteDeJunta.valor).toBeCloseTo(60, 3);
  });

  it('salto de velocidade: o tranco de um quadro aparece no instante dele', () => {
    const k = canal(andar, 'bacia', 'translacao'), i = Math.floor(k.tempos.length / 2);
    const r = plantar((c) => { canal(c, 'bacia', 'translacao').valores[i][0] += 0.1; });
    expect(r.medidas.saltoDeVelocidade.valor).toBeGreaterThan(medirClipe(CORPO, andar).medidas.saltoDeVelocidade.valor + 3);
    expect(Math.abs(r.medidas.saltoDeVelocidade.instante - k.tempos[i])).toBeLessThan(0.04);
  });

  it('o clipe que anda sem contato declarado é recusado, em vez de passar por falta do que medir', () => {
    expect(plantar((c) => { c.contatos = []; }).recusas).toContain('desvioDoApoio');
  });

  it('mistura: a marcha vizinha alinhada passa, e a de fases trocadas é recusada', () => {
    const de = (mudar) => { const m = structuredClone(ANDAR); m.id = 'outro'; mudar(m); return resolverMovimento(CORPO, m).clipe; };
    const boa = medirMistura(CORPO, andar, de((m) => { m.velocidade = 1.2; }));
    expect(boa.situacao).toBe('passa');
    const ruim = medirMistura(CORPO, andar, de((m) => { m.velocidade = 1.2; m.apoios['pe.D'].fase = 0.7; }));
    expect(ruim).toMatchObject({ situacao: 'recusa', limite: 0.2 });
    expect(ruim.osso).toMatch(/^pe\.D/);
    expect(ruim.instante).toBeTypeOf('number');
  });
});
