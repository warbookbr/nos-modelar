/* malha-por-diferenca.test.js — a página aberta recebe só as partes que mudaram e não guarda nada da peça anterior (plano da reconstrução
 * rápida, a malha por diferença). Cada caso é um defeito que a página reaproveitada podia ter: a parte mudada que não é lida de novo, a
 * parte removida que fica na cena, o material velho que fica depois da troca e o estado da captura anterior que vaza para a seguinte. */
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { executarReceita } from '../../autoria/executar-receita.js';
import { adaptarThree, criarMemoriaDoAdaptador } from '../../autoria/adaptar-three.js';
import { impressaoDaReceita, neutroEmTexto } from '../../../procedural/nucleo/planejador/neutro-em-texto.js';
import { dividirNeutro, lerCabeca, lerCampo, lerParte, montarNeutro } from '../../autoria/neutro-por-partes.js';
import { lerNeutroPorPartes, processarPayloadSessao } from './carregar-sessao.js';
import { criarSincronizadorSessao } from './sincronizador.js';
import { criarEstadoCentral, estadoInicialDaBancada } from '../estado/estado-central.js';
import { criarRegistroDeEventos } from './registro-de-eventos.js';
import { criarSessaoDaBancada } from './sessao-da-bancada.js';
import { criarPagina } from '../componentes/dom-de-teste.js';
import { criarEdicaoDaPeca } from '../cena/edicao-da-peca.js';

/* três cubos: `dx` move b, `terceira` tira c, `cor` muda o material de a e c */
function receita({ dx = 0.15, terceira = true, cor = '#3366aa' } = {}) {
  const passos = [];
  const cubo = (id, nome, x, usa) => {
    passos.push(['cubo', { origemId: id, larg: 0.1, alt: 0.1, prof: 0.1 }]);
    passos.push(['transladar', { d: [x, 0, 0], sel: { origem: { op: 'cubo', id } } }]);
    passos.push(['parte', { nome, sel: { origem: { op: 'cubo', id } } }]);
    passos.push(['material', { usa, sel: { origem: { op: 'cubo', id } } }]);
  };
  cubo(1, 'a', 0, 'tinta');
  cubo(2, 'b', dx, 'outra');
  if (terceira) cubo(3, 'c', 0.3, 'tinta');
  return { meta: { nome: 'ensaio' }, PASSOS: passos, MATERIAIS: { tinta: { cor, aspereza: 0.5 }, outra: { cor: '#aa6633', aspereza: 0.3 } } };
}

/* os arquivos que a ativação gravaria, num mapa de caminho para bytes, e o `citado` que a sessão leva */
function gravar(neutro, arquivos, nome, impressao = 'x') {
  const d = dividirNeutro(neutro, { impressao });
  const chave = (b) => createHash('sha256').update(b).digest('hex').slice(0, 32);
  const chaves = d.partes.map((p) => { const k = chave(p.bytes); arquivos.set(`partes/${k}.bin`, p.bytes); return k; });
  const chavesDosCampos = d.campos.map((c) => { const k = chave(c.bytes); arquivos.set(`partes/${k}.bin`, c.bytes); return k; });
  arquivos.set(`${nome}.neutro.bin`, d.cabeca(chaves, chavesDosCampos));
  return { formato: 'mecanifica.neutro-por-partes@1', arquivo: `${nome}.neutro.bin`, partes: 'partes' };
}
const lidosPor = (arquivos, lidos) => (caminho) => { lidos.push(caminho); const b = arquivos.get(caminho); if (!b) throw new Error(`sem ${caminho}`); return b; };
const comoTexto = (n) => {
  const o = {};
  for (const k of Reflect.ownKeys(n).filter((x) => typeof x === 'string')) Object.defineProperty(o, k, { value: n[k], enumerable: Object.getOwnPropertyDescriptor(n, k).enumerable });
  return neutroEmTexto(o);
};

describe('a malha por diferença', () => {
  it('o neutro por partes volta igual ao original, com os campos grandes lidos só quando pedidos', () => {
    const { neutro } = executarReceita(receita());
    const d = dividirNeutro(neutro, { impressao: 'x' });
    const partes = new Map(d.partes.map((p, i) => [`k${i}`, lerParte(p.bytes)]));
    const campos = new Map(d.campos.map((c, i) => [`c${i}`, c.bytes]));
    const montado = montarNeutro(lerCabeca(d.cabeca(d.partes.map((_, i) => `k${i}`), d.campos.map((_, i) => `c${i}`))), partes, { campo: (k) => lerCampo(campos.get(k)) });
    expect(comoTexto(montado)).toBe(comoTexto(neutro));
    expect(Reflect.ownKeys(montado).filter((k) => typeof k === 'string')).toEqual(Reflect.ownKeys(neutro).filter((k) => typeof k === 'string'));
  });

  it('defeito plantado: a parte mudada é lida de novo, e só ela; a montada é a nova', () => {
    const arquivos = new Map(); const guardadas = new Map(); const campos = new Map();
    const lidos = [];
    const primeiro = lerNeutroPorPartes(gravar(executarReceita(receita()).neutro, arquivos, 's'), { ler: lidosPor(arquivos, lidos), guardadas, campos });
    expect(primeiro.partes).toEqual({ lidas: 3, guardadas: 0 });
    const nova = executarReceita(receita({ dx: 0.17 })).neutro;
    lidos.length = 0;
    const segundo = lerNeutroPorPartes(gravar(nova, arquivos, 's'), { ler: lidosPor(arquivos, lidos), guardadas, campos });
    expect(segundo.partes).toEqual({ lidas: 1, guardadas: 2 });
    expect(lidos.filter((c) => c.startsWith('partes/'))).toHaveLength(1);
    expect(comoTexto(segundo.neutro)).toBe(comoTexto(nova));
  });

  it('defeito plantado: a parte removida não fica no neutro nem na cena, embora a página ainda a guarde', () => {
    const arquivos = new Map(); const guardadas = new Map(); const campos = new Map();
    const memoria = criarMemoriaDoAdaptador();
    const com = lerNeutroPorPartes(gravar(executarReceita(receita()).neutro, arquivos, 's'), { ler: lidosPor(arquivos, []), guardadas, campos });
    expect(adaptarThree(com.neutro, { memoria }).partes.has('c')).toBe(true);
    const semC = executarReceita(receita({ terceira: false })).neutro;
    const sem = lerNeutroPorPartes(gravar(semC, arquivos, 's'), { ler: lidosPor(arquivos, []), guardadas, campos });
    expect([...guardadas.values()].length).toBeGreaterThanOrEqual(3);
    expect([...sem.neutro.F.values()].some((f) => f.parte === 'c')).toBe(false);
    expect(comoTexto(sem.neutro)).toBe(comoTexto(semC));
    expect(adaptarThree(sem.neutro, { memoria }).partes.has('c')).toBe(false);
  });

  it('defeito plantado: a troca só de material não refaz a malha e não deixa o material velho', () => {
    const arquivos = new Map(); const guardadas = new Map(); const campos = new Map();
    const memoria = criarMemoriaDoAdaptador();
    const antes = receita();
    const lido = lerNeutroPorPartes(gravar(executarReceita(antes).neutro, arquivos, 's'), { ler: lidosPor(arquivos, []), guardadas, campos });
    const corDe = (adaptado, parte) => adaptado.partes.get(parte).children[0].material.color.getHexString();
    expect(corDe(adaptarThree(lido.neutro, { materiais: antes.MATERIAIS, memoria }), 'a')).toBe('3366aa');
    const feitos = memoria.feitos;
    const depois = receita({ cor: '#33aa66' });
    const relido = lerNeutroPorPartes(gravar(executarReceita(depois).neutro, arquivos, 's'), { ler: lidosPor(arquivos, []), guardadas, campos });
    const adaptado = adaptarThree(relido.neutro, { materiais: depois.MATERIAIS, memoria });
    expect(corDe(adaptado, 'a')).toBe('33aa66');
    expect(corDe(adaptado, 'c')).toBe('33aa66');
    expect(memoria.feitos).toBe(feitos);
    /* a malha montada da memória é a da conta inteira, posição por posição */
    const inteira = adaptarThree(executarReceita(depois).neutro, { materiais: depois.MATERIAIS });
    for (const parte of ['a', 'b', 'c']) {
      const de = (x) => [...x.partes.get(parte).children[0].geometry.getAttribute('position').array];
      expect(de(adaptado)).toEqual(de(inteira));
    }
  });

  it('defeito plantado: a sessão que entra como nova é aplicada mesmo já aplicada pela leitura periódica, e não herda a câmera nem o encaixe', async () => {
    const recebidos = [];
    const sinc = criarSincronizadorSessao({ aoAtualizar: (_e, _m, { fonte }) => recebidos.push(fonte) });
    const payload = { receita: receita() };
    sinc.definirPayload(payload);
    sinc.definirPayload(payload);
    expect(recebidos).toEqual(['api']);
    sinc.definirPayload(payload, { comoNova: true });
    expect(recebidos).toEqual(['api', 'nova']);
    sinc.destruir();
    /* a sessão da bancada leva a fonte nova à cena como peça nova */
    let ganchos = null;
    const cena = { modelo: { nome: 'anterior' }, controlador: null, aplicarModelo: vi.fn(), esquecerColocacao: vi.fn(), salvarEstadoNaUrl: vi.fn() };
    criarSessaoDaBancada({
      estado: criarEstadoCentral(estadoInicialDaBancada({ visao: 'solida' })), cena, edicao: { esquecerHistorico: vi.fn() },
      imagemNaCena: { trocarDePeca: vi.fn(), restaurarDaPeca: vi.fn(async () => {}), painel: null, gerenciador: { sincronizarComSessao: vi.fn() } },
      anotacoes3D: { sincronizarAnotacoes: vi.fn() }, registroDeEventos: criarRegistroDeEventos(), avisar: vi.fn(), mostrarErro: vi.fn(), arquivoDaSessao: null,
      criarSincronizador: (opcoes) => { ganchos = opcoes; return { definirPayload: vi.fn(), iniciarPolling: vi.fn() }; },
    });
    await ganchos.aoAtualizar({ anotacoes: [] }, { nome: 'nova' }, { fonte: 'nova' });
    expect(cena.aplicarModelo).toHaveBeenLastCalledWith({ nome: 'nova' }, { preservarCamera: false, comoPecaNova: true });
    await ganchos.aoAtualizar({ anotacoes: [] }, { nome: 'outra' }, { fonte: 'arquivo' });
    expect(cena.aplicarModelo).toHaveBeenLastCalledWith({ nome: 'outra' }, { preservarCamera: true });
  });
  const documentoAntes = globalThis.document;
  afterEach(() => { globalThis.document = documentoAntes; });

  it('defeito plantado: a camada de edição da peça que entra, adiada ou armada, não lê os campos grandes', () => {
    const { neutro } = executarReceita(receita());
    /* uma procedência maior que o limite da cabeça, para ir a arquivo próprio, como a da lataria */
    neutro.procedencia = Array.from({ length: 4000 }, (_, i) => ({ op: 'cubo', passo: i, nota: 'x'.repeat(16) }));
    const arquivos = new Map(); const lidos = [];
    const citado = gravar(neutro, arquivos, 's');
    const { neutro: montado } = lerNeutroPorPartes(citado, { ler: lidosPor(arquivos, lidos), guardadas: new Map(), campos: new Map() });
    expect(Object.getOwnPropertyDescriptor(montado, 'procedencia').get).toBeTypeOf('function');
    const lidosAntes = lidos.length;
    const { documento } = criarPagina('<div></div>');
    globalThis.document = documento;
    const ambiente = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), controls: { mouseButtons: {} } };
    const canvas = { addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }), style: {} };
    const estado = criarEstadoCentral(estadoInicialDaBancada({ visao: 'solida' }));
    const cena = { modelo: null, controlador: null };
    const edicao = criarEdicaoDaPeca({ ambiente, canvas, estado, registroDeEventos: { registrar() {} }, cena, avisar() {} });
    const convertido = { nome: 's', rotulo: 's', neutro: montado, ...adaptarThree(montado, { nome: 's' }) };
    cena.modelo = convertido;
    edicao.receberPecaDoArquivo(convertido);
    ambiente.scene.add(convertido.raiz);
    /* a captura: a camada nasce adiada, e a malha dela é fotografada */
    edicao.criarCamadaDoModelo(convertido, { deAjuste: false });
    const copia = edicao.camada.malha();
    expect(lidos.length).toBe(lidosAntes);
    /* a camada de verdade, a do modo de edição, também não lê */
    edicao.alternarEdicaoDeMalha();
    expect(edicao.camada.estado().ativo).toBe(true);
    expect(edicao.camada.malha().V.size).toBe(montado.V.size);
    expect(lidos.length).toBe(lidosAntes);
    /* o campo segue à mão de quem o pedir, lido uma vez */
    expect(copia.procedencia).toHaveLength(4000);
    expect(lidos.length).toBe(lidosAntes + 1);
  });
  it('defeito plantado: a parte ou o campo que a varredura tirou da pasta fazem a página executar a receita, com a peça certa', () => {
    const r = receita();
    const { neutro } = executarReceita(r);
    neutro.procedencia = Array.from({ length: 4000 }, (_, i) => ({ op: 'cubo', passo: i, nota: 'x'.repeat(16) }));
    const arquivos = new Map();
    const citado = gravar(neutro, arquivos, 's', impressaoDaReceita(r));
    const ler = (arqs) => (c, o) => lerNeutroPorPartes(c, { ...o, ler: lidosPor(arqs, []), guardadas: new Map(), campos: new Map() });
    const inteira = processarPayloadSessao({ receita: r, neutro: citado }, { lerPorPartes: ler(arquivos) });
    expect(inteira.origemDoNeutro.origem).toBe('gravado');
    /* uma parte some da pasta: a página executa a receita, e a peça é a mesma */
    const semParte = new Map(arquivos);
    const umaParte = [...semParte.keys()].find((k) => k.startsWith('partes/') && lerCabeca(arquivos.get('s.neutro.bin')).grupos.some((g) => k === `partes/${g.chave}.bin`));
    semParte.delete(umaParte);
    const avisos = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const executada = processarPayloadSessao({ receita: r, neutro: citado }, { lerPorPartes: ler(semParte) });
      expect(executada.origemDoNeutro).toMatchObject({ origem: 'executado', motivo: expect.stringContaining(umaParte) });
      expect(comoTexto(executada.neutro)).toBe(comoTexto(executarReceita(r).neutro));
      /* o campo some depois de a peça montada: o valor vem da receita executada, e não um erro */
      const semCampo = new Map(arquivos);
      const umCampo = `partes/${lerCabeca(arquivos.get('s.neutro.bin')).campos.find((c) => c.nome === 'procedencia').chave}.bin`;
      const lida = processarPayloadSessao({ receita: r, neutro: citado }, { lerPorPartes: ler(semCampo) });
      semCampo.delete(umCampo);
      expect(lida.origemDoNeutro.origem).toBe('gravado');
      expect(lida.neutro.procedencia).toEqual(executarReceita(r).neutro.procedencia);
    } finally {
      avisos.mockRestore();
    }
  });
});
