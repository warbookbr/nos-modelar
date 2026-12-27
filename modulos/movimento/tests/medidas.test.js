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
import { medirClipe, medirMistura, resolverMovimento, varrerMistura } from '../src/index.js';
import { AGACHAR, ANDAR, CORPO } from './corpo-de-prova.js';

const andar = resolverMovimento(CORPO, ANDAR).clipe;
const casas = (x) => Number(x.toFixed(6));
const plantar = (mudar, opcoes, base = andar) => { const c = structuredClone(base); mudar(c); for (const k of c.canais) k.valores = k.valores.map((v) => v.map(casas)); return medirClipe(CORPO, c, opcoes); };
const canal = (c, osso, caminho) => c.canais.find((k) => k.osso === osso && k.caminho === caminho);
const X = (g) => [Math.sin((g * Math.PI) / 360), 0, 0, Math.cos((g * Math.PI) / 360)];

describe('medidas', () => {
  it('o clipe certo não tem recusa, e toda medida traz valor, osso e instante', () => {
    const { medidas, recusas } = medirClipe(CORPO, andar, { velocidadeAlvo: 1 });
    expect(recusas).toEqual([]);
    for (const [n, m] of Object.entries(medidas)) {
      if (m.situacao === 'nao se aplica') { expect(['entradaDoVolume', 'percursoDoArrasto', 'velocidadeDoArrasto', 'alturaDoArrasto']).toContain(n); continue; }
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
    expect(r.recusas).toEqual(['desvioDoApoio', 'peFlutuando']);
  });

  it('emenda: o último valor diferente do primeiro é recusado com o osso', () => {
    const r = plantar((c) => { canal(c, 'tronco', 'rotacao').valores.splice(-1, 1, X(20)); });
    expect(r.recusas).toEqual(['emendaDoCiclo']);
    expect(r.medidas.emendaDoCiclo).toMatchObject({ osso: 'tronco', instante: andar.duracao });
  });

  it('limite de junta: a coxa 60 graus além é recusada com o osso, o eixo e o excesso', () => {
    const r = plantar((c) => { canal(c, 'coxa.E', 'rotacao').valores = canal(c, 'coxa.E', 'rotacao').valores.map(() => X(100)); });
    expect(r.medidas.limiteDeJunta).toMatchObject({ osso: 'coxa.E/flexao', situacao: 'recusa' });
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

  it('mistura: a marcha vizinha alinhada passa, e a que declara mais velocidade do que o pé anda é recusada', () => {
    const de = (mudar) => { const m = structuredClone(ANDAR); m.id = 'outro'; mudar(m); return resolverMovimento(CORPO, m).clipe; };
    const boa = medirMistura(CORPO, andar, de((m) => { m.velocidade = 1.2; m.cadencia = 132; }));
    expect(boa.situacao).toBe('passa');
    const ruim = medirMistura(CORPO, andar, { ...andar, id: 'outro', velocidade: [0, 0, 1.6] });
    expect(ruim).toMatchObject({ situacao: 'recusa', limite: 0.2 });
    expect(ruim.osso).toMatch(/^pe\./);
    expect(ruim.instante).toBeTypeOf('number');
  });

  const comCoxa = (graus, opcoes) => plantar((c) => { canal(c, 'coxa.E', 'rotacao').valores = canal(c, 'coxa.E', 'rotacao').valores.map(() => X(graus)); }, opcoes);
  it('limite de junta: até 2 graus além passa', () => {
    expect(comCoxa(41.9).medidas.limiteDeJunta.situacao).toBe('passa');
    expect(comCoxa(42.1).medidas.limiteDeJunta.situacao).toBe('recusa');
  });

  it('limite de junta: a exceção vale só para a junta dela, até o número dela', () => {
    const excecoes = [{ medida: 'limiteDeJunta', osso: 'coxa.E/flexao', ate: 60.1, motivo: 'teste' }];
    const aceita = comCoxa(100, { excecoes }).medidas.limiteDeJunta;
    expect(aceita).toMatchObject({ situacao: 'exceção', osso: 'coxa.E/flexao' });
    expect(comCoxa(101, { excecoes }).medidas.limiteDeJunta.situacao).toBe('recusa');
    // a outra junta passa menos que a da exceção, e ainda assim é ela que aparece
    const outra = plantar((c) => { for (const [o, g] of [['coxa.E', 100], ['coxa.D', 50]]) canal(c, o, 'rotacao').valores = canal(c, o, 'rotacao').valores.map(() => X(g)); }, { excecoes });
    expect(outra.medidas.limiteDeJunta).toMatchObject({ situacao: 'recusa', osso: 'coxa.D/flexao' });
  });

  it('contato: a altura de 4 mm passa e a de 6 mm é recusada; a do que arrasta só se informa', () => {
    const subir = (mm, arrasta) => plantar((c) => { for (const v of canal(c, 'bacia', 'translacao').valores) v[1] += mm / 1000; if (arrasta) c.contatos.forEach((k) => { k.arrasta = true; }); }).medidas;
    expect(subir(4).peFlutuando.situacao).toBe('passa');
    expect(subir(6).peFlutuando.situacao).toBe('recusa');
    const solto = subir(6, true);
    expect(solto.peFlutuando.situacao).toBe('nao se aplica');
    expect(solto.alturaDoArrasto).toMatchObject({ situacao: 'informa' });
    expect(solto.alturaDoArrasto.valor).toBeGreaterThan(5);
  });

  it('arrasto: 1 m de deslize no chão sai no percurso e na velocidade', () => {
    const parado = resolverMovimento(CORPO, AGACHAR).clipe;
    const r = plantar((c) => {
      c.repete = false;
      c.contatos.forEach((k) => { k.arrasta = true; });
      const k = canal(c, 'bacia', 'translacao');
      k.valores = k.valores.map((v, i) => [v[0] + k.tempos[i], v[1], v[2]]);
    }, {}, parado);
    expect(r.medidas.percursoDoArrasto.valor).toBeCloseTo(1000, 0);
    expect(r.medidas.velocidadeDoArrasto.valor).toBeCloseTo(1, 1);
    expect(plantar(() => {}, {}, parado).medidas.percursoDoArrasto.situacao).toBe('nao se aplica');
  });

  it('apoio da marcha sem contato preso é recusado com o nome, mesmo que os outros tenham', () => {
    const r = plantar((c) => { c.contatos = c.contatos.filter((k) => k.apoio !== 'pe.D'); });
    expect(r.recusas).toEqual(['apoioSemContato']);
    expect(r.medidas.apoioSemContato).toMatchObject({ valor: 1, osso: 'pe.D' });
    expect(plantar((c) => { for (const k of c.contatos) if (k.apoio === 'pe.D') k.arrasta = true; }).recusas).toContain('apoioSemContato');
  });

  it('o clipe parado sem contato avisa que nada foi medido', () => {
    const parado = resolverMovimento(CORPO, AGACHAR).clipe;
    expect(plantar(() => {}, {}, parado).avisos).toEqual([]);
    expect(plantar((c) => { c.contatos = []; }, {}, parado).avisos[0]).toContain('nenhum contato medido');
  });

  it('volume: a esfera que entra 30 mm no chão é medida, e a que não toca dá 0', () => {
    const com = (raio) => plantar(() => {}, { volumes: { tronco: [{ ate: [0, 0.5, 0], raio }] } }).medidas.entradaDoVolume;
    expect(com(0.1)).toMatchObject({ valor: 0, situacao: 'informa' });
    // a bacia desce 70 mm, e o tronco inclinado de 3 a 7 graus tira ou põe poucos milímetros
    expect(com(0.46)).toMatchObject({ osso: 'tronco' });
    expect(Math.abs(com(0.46).valor - 30)).toBeLessThan(5);
    expect(com(0.47).valor - com(0.46).valor).toBeCloseTo(10, 6);
  });

  it('mistura: varre os pesos, fica com o pior, e informa entrada e flutuação', () => {
    const outra = structuredClone(ANDAR);
    Object.assign(outra, { id: 'outro', velocidade: 1.6 });
    outra.corpo.posicao.y.desvio = -0.16;
    const b = resolverMovimento(CORPO, outra).clipe, v = varrerMistura(CORPO, andar, b);
    expect(v.porPeso.map((x) => x.peso)).toEqual([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]);
    expect(v.valor).toBe(Math.max(...v.porPeso.map((x) => x.valor)));
    expect(v.porPeso[4].valor).toBe(medirMistura(CORPO, andar, b).valor);
    for (const m of [v.entrada, v.flutua]) expect(m).toMatchObject({ situacao: 'informa', unidade: 'mm' });
    // a média simples dos giros não mantém o pé no chão, e a de um clipe com ele mesmo mantém
    expect(Math.max(v.entrada.valor, v.flutua.valor)).toBeGreaterThan(2);
    const mesma = medirMistura(CORPO, andar, { ...andar, id: 'outro' });
    expect(Math.max(mesma.entrada.valor, mesma.flutua.valor)).toBeLessThan(1);
  });

  it('mistura: a velocidade é a passada média sobre a duração média', () => {
    const m = structuredClone(ANDAR);
    Object.assign(m, { id: 'outro', velocidade: 1.5, cadencia: 170 });
    const b = resolverMovimento(CORPO, m).clipe, w = 0.3, [d1, d2] = [andar.duracao, b.duracao];
    expect(medirMistura(CORPO, andar, b, { peso: w }).velocidade).toBeCloseTo(((1 - w) * d1 + w * 1.5 * d2) / ((1 - w) * d1 + w * d2), 9);
  });
});
