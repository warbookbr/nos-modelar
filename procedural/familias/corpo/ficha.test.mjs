/* A ficha do personagem: o formato, as camadas, os pontos nomeados, o estado sobre qualquer pessoa e as fichas salvas, certos e com defeito plantado.
 * ---
 * defeito: campo desconhecido ou valor fora de faixa que passa, versão futura aceita, estado que desloca quando o corpo ganha um anel, que edita a pessoa ou não diz o campo que não cabe, sha256 que muda sem mudança, gerador que altera personagem salvo sem acusar
 * escopo: [procedural/familias/corpo/, tools/corpo/]
 * camada: rapido
 * teto: 20
 * origem: plano dos humanoides com variações, fatia 2, 2026-12-26
 * prova: procedural/familias/corpo/ficha.test.mjs, casos "recusa" e "acusa"
 * --- */
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PASTA, conferirSalvas, guardar, nomesSalvos, shasDa } from '../../../tools/corpo/fichas.mjs';
import { corpoDoPerfil } from './cabeca-no-corpo.js';
import { FICHAS } from './camadas.js';
import { corpoDeBase } from './corpo-de-base.js';
import { comEstado, malhaDaFicha, migrar, montar, resolver, serializar } from './ficha.js';

const salva = (nome) => JSON.parse(readFileSync(join(PASTA, `${nome}.json`), 'utf8'));
const P1 = salva('pessoa-1');
const com = (muda, de = P1) => { const f = structuredClone(de); muda(f.camadas, f); return f; };

describe('o formato', () => {
  it('as fichas salvas estão resolvidas, no texto estável, e passam de novo sem mudar', () => {
    expect(nomesSalvos()).toEqual(['pessoa-1', 'pessoa-2', 'zumbi-a', 'zumbi-b']);
    for (const nome of nomesSalvos()) { const f = salva(nome); expect(resolver(f), nome).toEqual(f); expect(serializar(f), nome).toBe(readFileSync(join(PASTA, `${nome}.json`), 'utf8').replaceAll('\r\n', '\n')); }
    expect(nomesSalvos().map((n) => salva(n).forma)).toEqual(['sem-aprovacao', 'sem-aprovacao', 'sem-aprovacao', 'escolhida']);
  });
  it('a ficha curta resolve na salva, com todos os valores escritos', () => {
    for (const [nome, curta] of Object.entries(FICHAS)) { const { malha, ...f } = salva(nome); expect(resolver(curta), nome).toEqual(f); }
    expect(resolver(com((c) => { c.cabeca = { de: 'pessoa-1', nariz: { salta: 25 } }; })).camadas.cabeca.nariz).toMatchObject({ salta: 25, largura: 30 });
  });
  it('recusa campo desconhecido em qualquer nível, com o caminho dele', () => {
    for (const [muda, diz] of [
      [(c, f) => { f.apelido = 'x'; }, /apelido não existe/], [(c) => { c.tatuagem = {}; }, /camadas\.tatuagem não existe/], [(c) => { c.cabeca.nariz.comprido = 1; }, /camadas\.cabeca\.nariz\.comprido não existe/], [(c) => { c.cabeca = { de: 'pessoa-1', olho: { aberto: 1 } }; }, /camadas\.cabeca\.olho\.aberto não existe/],
      [(c) => { c.cabeca = { de: 'pessoa-1', cabelo: {} }; }, /camadas\.cabeca\.cabelo não existe; ele é da camada cabelo/], [(c) => { c.cabelo.volume.recorte.h9 = 1; }, /camadas\.cabelo\.volume\.recorte\.h9 não existe/], [(c) => { c.compleicao.regioes.cauda = 1; }, /camadas\.compleicao\.regioes\.cauda não existe/],
      [(c) => { c.estado.soma.cabeca = { nariz: { gancho: 1 } }; }, /camadas\.estado\.soma\.cabeca\.nariz\.gancho não existe/], [(c) => { c.pintura.cores.capa = '#000000'; }, /camadas\.pintura\.cores\.capa não existe/], [(c) => { c.roupa.pecas[0].folga = 2; }, /camadas\.roupa\.pecas\.0\.folga não existe/],
    ]) expect(() => resolver(com(muda))).toThrow(diz);
  });
  it('recusa valor fora de faixa, com a camada, o campo e a faixa', () => {
    expect(() => resolver(com((c) => { c.cabeca.nariz.salta = 30; }))).not.toThrow();
    for (const [muda, diz] of [
      [(c) => { c.cabeca.nariz.salta = 31; }, /camada 'cabeca', campo 'nariz\.salta': 31 fora da faixa de 10 a 30/], [(c) => { c.compleicao.regioes.peito = 1.5; }, /camada 'compleicao', campo 'regioes\.peito': 1\.5 fora da faixa de 0\.75 a 1\.3/],
      [(c) => { c.porte.altura = '1.90'; }, /camada 'porte', campo 'altura'.*um de 1\.80/], [(c) => { c.pintura.cores.pele = 'azul'; }, /camada 'pintura', campo 'cores\.pele'/], [(c) => { c.cabeca.nariz.salta = NaN; }, /não é um número/], [(c) => { delete c.cabeca.nariz.salta; }, /camada 'cabeca', campo 'nariz': falta 'salta'/],
      [(c) => { delete c.roupa; }, /camadas: falta 'roupa'/], [(c) => { c.estado = 'fantasma'; }, /camada 'estado': 'fantasma' não existe; existem: vivo, zumbi/],
    ]) expect(() => resolver(com(muda))).toThrow(diz);
  });
  it('lê a versão antiga pela migração e recusa a futura com o número', () => {
    expect(() => resolver({ ...P1, formato: 'modelar.humanoide@2' })).toThrow(/a versão 2 é futura; esta ferramenta lê até a 1/);
    expect(() => resolver({ ...P1, formato: 'modelar.humanoide@0' })).toThrow(/não há migração da versão 0 para a 1/); expect(() => resolver({ ...P1, formato: 'outra' })).toThrow(/formato é "outra"/);
    const nova = migrar({ formato: 'modelar.humanoide@1', nome: 'a' }, { atual: 3, migracoes: { 1: (f) => ({ ...f, um: true }), 2: (f) => ({ ...f, dois: f.um }) } });
    expect(nova).toEqual({ formato: 'modelar.humanoide@3', nome: 'a', um: true, dois: true });
  });
});

describe('o estado', () => {
  it('vale sobre qualquer pessoa sem editá-la, e a malha sai fechada e sem cruzar', () => {
    for (const nome of ['pessoa-1', 'pessoa-2']) {
      const f = salva(nome), antes = structuredClone(f), z = comEstado(f, 'zumbi'); expect(f).toEqual(antes);
      /* `corpoDoPerfil` recusa a malha aberta, a que se atravessa em repouso e o rosto fora do lugar */
      for (const opcoes of [{}, { detalhe: 'longe' }, { nivel: 0 }]) expect(() => malhaDaFicha(z, opcoes), nome).not.toThrow();
      const [vivo, morto] = [f, z].map((x) => montar(x)); expect(morto.cores.pele).not.toBe(vivo.cores.pele); expect(morto.cores.camisa).toBe(vivo.cores.camisa); expect(morto.perfil.rosto.mandibula.cai).toBe(6); expect(morto.perfil.rosto.nariz).toEqual(vivo.perfil.rosto.nariz);
    }
    expect(montar(comEstado(salva('pessoa-1'), 'zumbi')).cores.pele).not.toBe(montar(comEstado(salva('pessoa-2'), 'zumbi')).cores.pele);
  });
  it('recusa o que não cabe naquele rosto, com a camada e o campo', () => {
    const zumbi = (soma) => comEstado(P1, { de: 'zumbi', soma: { cabeca: soma } });
    expect(() => malhaDaFicha(zumbi({}))).not.toThrow();
    expect(() => montar(zumbi({ mandibula: { avanca: 40 } }))).toThrow(/camada 'estado', campo 'cabeca\.mandibula\.avanca': com o estado 'zumbi' fica 40, fora da faixa de -5 a 30/);
    expect(() => malhaDaFicha(zumbi({ queixo: { baixo: -16 } }))).toThrow(/camada 'estado', campos? .*'soma\.cabeca\.queixo\.baixo'.*não cabe em 'pessoa-1'.*atravessam em repouso/);
    for (const [soma, diz] of [[{ pontos: { tronco: { asa: { largura: 1 } } } }, /cita o ponto 'asa', que o tubo 'tronco' não tem/], [{ relevos: { cauda: { raio: 1 } } }, /o relevo 'cauda' não existe/]]) expect(() => montar(comEstado(P1, { de: 'zumbi', soma }))).toThrow(diz);
  });
  it('não se desloca quando o corpo de base ganha anéis: os pontos continuam os mesmos', () => {
    const base = corpoDeBase(); const depoisDe = [['tronco', 'barra-da-camisa'], ['braco', 'antebraco'], ['perna', 'panturrilha']];
    for (const [tubo, ponto] of depoisDe) {
      const t = base.tubos.find((x) => x.id === tubo); const k = t.secoes.findIndex((s) => s.ponto === ponto); const [a, b] = [t.secoes[k], t.secoes[k + 1]]; const meio = (c) => (a[c] + b[c]) / 2;
      const { ponto: _, marca, ...resto } = a; t.secoes.splice(k + 1, 0, { ...resto, em: meio('em'), largura: meio('largura'), frente: meio('frente'), tras: meio('tras') });
    }
    const z = salva('zumbi-b'), [certo, novo] = [montar(z), montar(z, { base })].map((m) => m.perfil);
    for (const t of certo.tubos) {
      const n = novo.tubos.find((x) => x.id === t.id); const extra = depoisDe.some(([id]) => id === t.id) ? 1 : 0; expect(n.secoes).toHaveLength(t.secoes.length + extra); expect(n.secoes.filter((s) => s.ponto)).toEqual(t.secoes);
      const nomes = (tubo, l = []) => l.map((q) => ({ ...q, aneis: q.aneis.map((i) => tubo.secoes[i].ponto) }));
      expect(nomes(n, n.feridas)).toEqual(nomes(t, t.feridas)); expect(nomes(n, n.pintas)).toEqual(nomes(t, t.pintas));
    }
    /* o anel sem nome fica entre os vizinhos, também no que o estado deu a eles */
    const [a, meio, b] = ((s) => s.slice(s.findIndex((x) => x.ponto === 'barra-da-camisa'), s.findIndex((x) => x.ponto === 'cintura') + 1))(novo.tubos[0].secoes);
    expect(meio.zona).toBe('camisa'); for (const c of ['largura', 'frente', 'tras']) { expect(meio[c]).toBeGreaterThan(Math.min(a[c], b[c]) - 0.6); expect(meio[c]).toBeLessThan(Math.max(a[c], b[c]) + 0.6); }
    expect(() => corpoDoPerfil(novo, novo.esqueleto)).not.toThrow();
  });
});

describe('as fichas salvas', () => {
  it('o sha256 é o mesmo em duas gerações e com o último bit do seno, do cosseno e da raiz trocado', () => {
    const texto = () => nomesSalvos().map((n) => shasDa(salva(n))); const certo = texto(); expect(certo).toEqual(nomesSalvos().map((n) => salva(n).malha)); expect(texto()).toEqual(certo);
    const reais = ['sin', 'cos', 'hypot'].map((n) => [n, Math[n]]); let k = 0;
    try { for (const [n, f] of reais) Math[n] = (...a) => { k += 1; return f(...a) * (1 + [-1, 0, 1][k % 3] * Number.EPSILON); }; expect(texto()).toEqual(certo); } finally { for (const [n, f] of reais) Math[n] = f; }
    expect(k).toBeGreaterThan(1000);
  });
  it('acusa o personagem salvo que o gerador já não faz igual, e guardar grava o novo', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'fichas-'));
    try {
      cpSync(PASTA, pasta, { recursive: true }); expect(conferirSalvas(pasta).map((x) => x.recusa)).toEqual([null, null, null, null]);
      const poe = (nome, muda) => writeFileSync(join(pasta, `${nome}.json`), serializar(com(muda, salva(nome))));
      /* o defeito plantado: a ficha passa a fazer outra malha, e o sha256 é o de antes */
      poe('pessoa-2', (c) => { c.compleicao.regioes.antebraco = 1.01; }); poe('zumbi-a', (c) => { delete c.pintura.cores.pele; c.pintura.cores.capa = '#000000'; }); poe('zumbi-b', (c, f) => { delete f.malha; });
      const r = Object.fromEntries(conferirSalvas(pasta).map((x) => [x.nome, x.recusa])); expect(r['pessoa-1']).toBeNull(); expect(r['pessoa-2']).toMatch(/a malha mudou em perto, longe, rigido/); expect(r['zumbi-a']).toMatch(/capa não existe/); expect(r['zumbi-b']).toMatch(/sem sha256 gravado/);
      expect(guardar('zumbi-b', pasta).mudou).toEqual(['perto', 'longe', 'rigido']); expect(conferirSalvas(pasta).find((x) => x.nome === 'zumbi-b').recusa).toBeNull();
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });
});
