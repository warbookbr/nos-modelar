/* Todo campo da ficha muda alguma malha ou cor: o teste passa por cada um, mexe e gera. O que não muda nada está na lista de exceções, com o motivo.
 * ---
 * defeito: campo que a ficha aceita e o gerador não lê
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 40
 * origem: revisão adversária da fatia 2 dos humanoides com variações, 2026-12-26
 * prova: procedural/familias/corpo/ficha-campos.test.mjs, caso "acusa o campo que ninguém lê"
 * --- */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FORMAS, VERSOES, comEstado, malhaDaFicha, montar, resolver } from './ficha.js';

const salva = (nome) => JSON.parse(readFileSync(join(process.cwd(), 'procedural/familias/corpo/personagens', `${nome}.json`), 'utf8'));
/* o que não muda malha nem cor, e por quê. O caminho é o do campo, sem os números das listas */
const EXCECOES = {
  'porte.altura': 'só há o porte 1.80 (os outros são da fatia 6)',
  'roupa.pecas.peca': 'é o nome da peça, que as recusas citam',
  'estado.novos.feridasDoRosto.barras': 'só a ferida do corpo tem ossos; o campo fica porque a versão 1 do formato o tem',
  'estado.nome': 'é o nome do estado, que as recusas citam',
  'estado.novos.relevos.nome': 'é o nome do relevo, que as recusas citam',
};
/* a tinta com peso só mistura sobre uma cor que a pessoa tenha: a ficha de prova tem a da ferida e a do osso */
const comCores = (f) => ({ ...f, camadas: { ...f.camadas, pintura: { cores: { ...f.camadas.pintura.cores, ferida: '#804040', osso: '#c0c0a0' } } } });
const semNumeros = (c) => c.filter((k) => !/^\d+$/.test(k)).join('.');
const PONTOS_DO_TUBO = () => Object.fromEntries(montar(salva('zumbi-b')).perfil.tubos.map((t) => [t.id, t.secoes.map((s) => s.ponto)]));
const TEXTOS = { lado: ['E', 'D'], so: ['proprio', 'par'], tubo: ['braco', 'perna', 'tronco'], falhas: ['cima-1', 'baixo-1'], lugar: ['testa', 'tempora', 'bochecha', 'couro'] };
const ZONAS = ['pele', 'ferida', 'osso', 'boca', 'orelha'];

/* a forma de um campo, andando pelo esquema; dos campos livres, a do valor */
const formaDe = (camada, caminho) => caminho.reduce((f, k) => (!f ? f : f.tipo === 'lista' ? f.item : f.tipo === 'livre' ? f.valor : f.campos?.[k]), FORMAS[camada]);
/* valores que o campo admite e que diferem do que ele tem, do mais perto ao mais longe */
function outros(valor, camada, caminho, pontos) {
  const forma = formaDe(camada, caminho), nome = caminho.filter((k) => !/^\d+$/.test(k)).at(-1);
  if (typeof valor === 'boolean') return [!valor];
  if (valor === null) return [{ quantos: 3, largura: 6, altura: 6, fundo: 3 }];
  if (nome === 'cor') return ['#123456'];
  if (typeof valor === 'number') {
    const delta = caminho.includes('vezes') ? [-0.2, 0.2, 1 - valor] : caminho.includes('soma') ? [-2, 2, -0.5] : forma?.tipo === 'inteiro' ? [1, -1, 3] : (forma ? [0.15, -0.15, 0.4, -0.4].map((k) => k * (forma.ate - forma.de)) : [3, -3]);
    return [...delta, -valor].map((d) => Math.round((valor + d) * 1e3) / 1e3).filter((v) => !forma || forma.tipo === 'texto' || caminho.includes('vezes') || caminho.includes('soma') || (v >= forma.de && v <= forma.ate));
  }
  if (nome === 'zona' || nome === 'parede' || nome === 'miolo' || nome === 'beira') return ZONAS.filter((z) => z !== valor);
  if (nome === 'em') return ['barriga', 'ombro.E'].filter((p) => p !== valor);
  if (nome === 'de' || nome === 'ate') {
    if (camada === 'cabelo') return ['p1', 'h2', 'h3', 'h6', 'p7', 'h8'].filter((p) => p !== valor);
    const l = Object.values(pontos).find((p) => p.includes(valor)); const k = l.indexOf(valor); return [l[k - 1], l[k + 1]].filter(Boolean);
  }
  return (TEXTOS[nome] ?? []).filter((v) => v !== valor);
}
function folhas(no, caminho = []) {
  if (Array.isArray(no) && no.every((x) => typeof x === 'number')) return no.flatMap((x, k) => folhas(x, [...caminho, String(k)]));
  return no !== null && typeof no === 'object' ? Object.entries(no).flatMap(([k, v]) => folhas(v, [...caminho, k])) : [[caminho, no]];
}
const poe = (o, c, v) => { let x = o; for (const k of c.slice(0, -1)) x = x[k] ??= {}; x[c.at(-1)] = v; };
const pega = (o, c) => c.reduce((x, k) => x?.[k], o);

/* os campos da ficha: os que ela escreve e os que o esquema admite e ela não (os de um lado só e os que o estado pode mexer) */
function campos(ficha) {
  const escritos = Object.entries(ficha.camadas).filter(([c]) => c !== 'pintura').flatMap(([camada, d]) => folhas(d).map(([c, v]) => ({ camada, caminho: c, valor: v })));
  const global = ficha.camadas.cabeca;
  const umLado = folhas(global).filter(([c]) => c[0] !== 'lados' && pega(FORMAS.cabeca.campos.lados.campos.E, c)?.campos === undefined && c.reduce((f, k) => f?.campos?.[k], FORMAS.cabeca.campos.lados.campos.E));
  const volume = folhas(ficha.camadas.cabelo.volume);
  return [
    ...escritos,
    ...umLado.map(([c, v]) => ({ camada: 'cabeca', caminho: ['lados', 'E', ...c], valor: v })),
    ...volume.map(([c, v]) => ({ camada: 'cabelo', caminho: ['lados', 'E', 'cabelo', ...c], valor: v })),
  ];
}
/* a primeira versão que muda basta; as cores saem sem gerar nada */
function mede(ficha) { const feitas = {}; return (versao) => (feitas[versao] ??= versao === 'cores' ? JSON.stringify(montar(ficha).cores) : (({ vertices, faces, pesos, zonas, vincos }) => JSON.stringify([vertices, faces, pesos.map((p) => [...p]), zonas, vincos]))(malhaDaFicha(ficha, { ...VERSOES[versao], explica: false }))); }
function semEfeito(fichas, quais = () => true) {
  const pontos = PONTOS_DO_TUBO(); const vivos = new Set(); const vistos = new Map();
  for (const ficha of fichas) {
    const certo = mede(ficha);
    for (const { camada, caminho, valor } of campos(ficha)) {
      const campo = semNumeros([camada, ...caminho]); if (!quais(campo)) continue; vistos.set(campo, true); if (vivos.has(campo)) continue;
      for (const outro of outros(valor, camada, caminho, pontos)) {
        const f = structuredClone(ficha); poe(f.camadas[camada], caminho, outro);
        const novo = mede(f);
        try { if (['perto', 'rigido-longe', 'longe', 'rigido'].some((v) => novo(v) !== certo(v)) || novo('cores') !== certo('cores')) vivos.add(campo); } catch (e) {
          /* a recusa de faixa não diz que o campo é lido; as outras, sim */
          if (!/fora da faixa/.test(e.message)) vivos.add(campo);
        }
        if (vivos.has(campo)) break;
      }
    }
  }
  return [...vistos.keys()].filter((c) => !vivos.has(c)).sort();
}

describe('os campos da ficha', () => {
  it('todo campo muda alguma malha ou cor, menos os da lista de exceções', () => {
    const mortos = semEfeito([salva('zumbi-b'), resolver(comEstado(salva('pessoa-1'), 'zumbi-a')), salva('pessoa-1')].map(comCores));
    expect(mortos.filter((c) => !EXCECOES[c])).toEqual([]);
    /* a exceção que passou a valer alguma coisa sai da lista */
    expect(Object.keys(EXCECOES).filter((c) => !mortos.includes(c))).toEqual([]);
  });
  it('acusa o campo que ninguém lê', () => {
    expect(semEfeito([salva('pessoa-1')], (c) => c === 'porte.altura' || c === 'cabeca.nariz.salta')).toEqual(['porte.altura']);
  });
});
