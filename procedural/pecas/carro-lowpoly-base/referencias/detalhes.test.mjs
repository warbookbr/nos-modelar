/* detalhes.test.mjs — a camada de detalhe das folhas (faróis, grade e lanternas, `detalhes.mjs`): cada versão sem alerta e sem
   colisão em cada folha, coerente entre as folhas, e a dobra do canto no mesmo lugar na vista de frente, na lateral e na de cima.
   Cada conferência tem o seu defeito plantado.
 * ---
 * defeito: farol, grade ou lanterna que cruza o para-choque ou a borda do capô ou da tampa, alto diferente entre a vista de frente e a lateral, ou a dobra do canto fora da face inclinada da folha de cima
 * escopo: [procedural/pecas/carro-lowpoly-base/referencias/detalhes.mjs, procedural/pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/superior.prancha.mjs, procedural/pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs]
 * camada: rapido
 * teto: 10
 * origem: pedido da pessoa de faróis, lanternas e grade desenhados antes de modelar, 2026-12-20
 * prova: procedural/pecas/carro-lowpoly-base/referencias/detalhes.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { examinarDesenho, prancha } from '../../../../tools/modelar/prancha/prancha.mjs';
import { conferirCoerencia } from '../../../../tools/modelar/prancha/prancha-coerencia.mjs';
import { TABELA } from '../receita.js';
import { FAROIS, LANTERNAS } from './detalhes.mjs';
import * as frontal from './frontal.prancha.mjs';
import * as lateral from './lateral.prancha.mjs';
import * as superior from './superior.prancha.mjs';
import * as traseira from './traseira.prancha.mjs';

const FOLHAS = { frontal, lateral, superior, traseira };
const CORPO = { ombro: TABELA.ombro, teto: TABELA.teto, portaMalas: TABELA.portaMalas, topoDoParaBrisa: TABELA.topoDoParaBrisa, topoDoVidroTraseiro: TABELA.topoDoVidroTraseiro };
const VERSOES = [...FAROIS.map((farois) => ({ farois })), ...LANTERNAS.map((lanternas) => ({ lanternas }))];
const specs = (op) => Object.fromEntries(Object.entries(FOLHAS).map(([nome, m]) => [nome, m.especDaFolha({ ...CORPO, ...op })]));
const exame = (spec) => { const { relatorio, desenho } = prancha(spec); return { alertas: relatorio.alertas, colisoes: examinarDesenho(desenho).colisoes }; };
const camada = (spec, nome) => spec.camadas.find((c) => c.nome === nome);
const mover = (spec, nome, [da, dy]) => ({ ...spec, camadas: spec.camadas.map((c) => (c.nome === nome ? { ...c, pts: c.pts.map(([a, y]) => [a + da, y + dy]) } : c)) });

describe('camada de detalhe das folhas do carro low poly de base', () => {
  it('o padrão é a folha de hoje, sem detalhe', () => {
    for (const [nome, m] of Object.entries(FOLHAS)) expect(m.especDaFolha(), nome).toBe(m.ESPEC);
    expect(() => frontal.especDaFolha({ farois: 'redondos' })).toThrow(/os que existem são nenhum, dois-retangulares/);
  });

  /* Com o corpo da TABELA, a coerência das folhas sem detalhe já acusa a cintura da lateral (até o pé do vidro traseiro do com-quebra)
     contra a de cima (no tampa-no-pe): a camada de detalhe não acrescenta divergência a ela. Com o corpo do padrão, nenhuma. */
  const coerencia = (s) => conferirCoerencia(Object.entries(s).map(([arquivo, spec]) => ({ arquivo, spec }))).divergencias;
  it.each(VERSOES.map((v) => [JSON.stringify(v), v]))('%s: zero alerta e zero colisão em cada folha, e coerente entre elas', (_, op) => {
    const s = specs(op);
    for (const [nome, spec] of Object.entries(s)) expect(exame(spec), nome).toEqual({ alertas: [], colisoes: [] });
    expect(coerencia(s)).toEqual(coerencia(specs({})));
    const padrao = Object.fromEntries(Object.entries(FOLHAS).map(([nome, m]) => [nome, m.especDaFolha(op)]));
    for (const [nome, spec] of Object.entries(padrao)) expect(exame(spec), nome).toEqual({ alertas: [], colisoes: [] });
    expect(coerencia(padrao)).toEqual([]);
  });

  /* As folhas gravadas da peça trazem as duas luzes juntas, como a TABELA escolhe: `prancha:coerencia` na pasta lê a ESPEC de cada
     módulo, que é a folha sem detalhe, e não confere esta combinação. */
  it('a combinação gravada (os faróis e as lanternas da TABELA juntos): zero alerta e zero colisão, e coerente como o corpo sem detalhe', () => {
    const op = { farois: TABELA.farois, lanternas: TABELA.lanternas };
    expect(op).toEqual({ farois: 'dois-retangulares', lanternas: 'nos-cantos' });
    const s = specs(op);
    for (const [nome, spec] of Object.entries(s)) expect(exame(spec), nome).toEqual({ alertas: [], colisoes: [] });
    expect(coerencia(s)).toEqual(coerencia(specs({})));
    expect(coerencia(Object.fromEntries(Object.entries(FOLHAS).map(([nome, m]) => [nome, m.especDaFolha(op)])))).toEqual([]);
    /* defeito plantado: a lanterna da lateral 10 mm acima da traseira diverge */
    const res = conferirCoerencia(Object.entries({ ...s, lateral: mover(s.lateral, 'lanternaEsq', [0, 10]) }).map(([arquivo, spec]) => ({ arquivo, spec })));
    expect(res.divergencias.length).toBeGreaterThan(coerencia(specs({})).length);
  });

  it('o farol que desce ao para-choque e a lateral fora da altura da frontal são recusados', () => {
    const s = specs({ farois: 'dois-retangulares' });
    expect(exame(mover(s.frontal, 'farolEsq', [0, -100])).colisoes.map((c) => c.camadas)).toContainEqual(['farolEsq', 'paraChoqueDianteiro']);
    const t = specs({ lanternas: 'nos-cantos' });
    expect(exame(mover(t.traseira, 'lanternaEsq', [0, 60])).colisoes.map((c) => c.camadas)).toContainEqual(['lanternaEsq', 'bordaDaTampa']);
    const res = conferirCoerencia(Object.entries({ ...s, lateral: mover(s.lateral, 'farolEsq', [0, 10]) }).map(([arquivo, spec]) => ({ arquivo, spec })));
    expect(res.divergencias.join('\n')).toMatch(/baseFarolEsq|altoFarolEsq/);
  });

  /* A dobra do canto nas três vistas: o fim dela na lateral (z) e na vista de frente (x) é um ponto da face inclinada que a folha de
     cima desenha (`afunilamentoDa...Esq`, em [z, x]). A folha de cima põe o ponto do flanco 1 mm para dentro, e a tolerância é esse 1 mm. */
  const dobraNasTresVistas = (s, { nome, vistaDeFrente, afunilamento, frente }) => {
    const lado = camada(s.lateral, nome).pts.map(([z]) => z);
    const zFim = frente ? Math.min(...lado) : Math.max(...lado);
    const xFim = Math.max(...camada(s[vistaDeFrente], nome).pts.map(([x]) => x));
    const [[z0, x0], [z1, x1]] = camada(s.superior, afunilamento).pts;
    return Math.abs(xFim - (x0 + ((x1 - x0) * (zFim - z0)) / (z1 - z0)));
  };
  const CASOS_DA_DOBRA = [
    [{ farois: 'dois-retangulares' }, { nome: 'farolEsq', vistaDeFrente: 'frontal', afunilamento: 'afunilamentoDaFrenteEsq', frente: true }],
    [{ farois: 'faixa-unica' }, { nome: 'faixaDosFarois', vistaDeFrente: 'frontal', afunilamento: 'afunilamentoDaFrenteEsq', frente: true }],
    [{ lanternas: 'nos-cantos' }, { nome: 'lanternaEsq', vistaDeFrente: 'traseira', afunilamento: 'afunilamentoDaTraseiraEsq', frente: false }],
  ];
  it.each(CASOS_DA_DOBRA.map(([op, caso]) => [caso.nome, op, caso]))('%s dobra o canto no mesmo ponto da face inclinada na frente, na lateral e de cima', (_, op, caso) => {
    const s = specs(op);
    expect(dobraNasTresVistas(s, caso)).toBeLessThanOrEqual(1);
    /* defeito plantado: a dobra 10 mm mais larga na vista de frente */
    expect(dobraNasTresVistas({ ...s, [caso.vistaDeFrente]: mover(s[caso.vistaDeFrente], caso.nome, [10, 0]) }, caso)).toBeGreaterThan(5);
  });

  it('as versões sem dobra não aparecem na lateral, e nenhuma aparece de cima', () => {
    expect(specs({ farois: 'quatro-quadrados' }).lateral).toEqual(lateral.especDaFolha(CORPO));
    expect(specs({ lanternas: 'faixa' }).lateral).toEqual(lateral.especDaFolha(CORPO));
    for (const op of VERSOES) expect(specs(op).superior).toEqual(superior.especDaFolha(CORPO));
  });
});
