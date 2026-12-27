/* A ficha do personagem: o formato, as camadas, os pontos nomeados, o estado sobre qualquer pessoa e as fichas salvas, certos e com defeito plantado.
 * ---
 * defeito: campo desconhecido ou valor fora de faixa que passa, versão futura aceita, estado que desloca quando o corpo ganha um anel, que edita a pessoa ou não diz o campo que não cabe, sha256 que muda sem mudança, gerador que altera personagem salvo sem acusar
 * escopo: [procedural/familias/corpo/, tools/corpo/]
 * camada: lento
 * teto: 200
 * origem: plano dos humanoides com variações, fatia 2, 2026-12-26; desde a fatia 5 `guardar` e `conferir` rodam os treze movimentos
 * prova: procedural/familias/corpo/ficha.test.mjs, casos "recusa" e "acusa"
 * --- */
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { PASTA, conferirSalvas, guardar, lerSalva, nomesSalvos, shasDa } from '../../../tools/corpo/fichas.mjs';
import { escolher, resolver as resolverClipes } from '../../../tools/movimento/biblioteca.mjs';
import { corpoDoPerfil } from './cabeca-no-corpo.js';
import { conferirFicha } from './conferencia.js';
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
    expect(nomesSalvos().map((n) => salva(n).forma)).toEqual(['sem-aprovacao', 'sem-aprovacao', 'sem-aprovacao', 'sem-aprovacao']);
  });
  it('a ficha curta resolve na salva, com todos os valores escritos', () => {
    for (const [nome, curta] of Object.entries(FICHAS)) { const { malha, repouso, aceites, ...f } = salva(nome); expect(resolver(curta), nome).toEqual((({ cores, imagem, ...resto }) => resto)(f)); }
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
  it('recusa texto que não é texto, o nome de arquivo que não serve e o zero negativo', () => {
    for (const campo of ['id', 'titulo']) for (const v of [null, 5, ['a'], true]) expect(() => resolver(com((c, f) => { f[campo] = v; })), `${campo} ${JSON.stringify(v)}`).toThrow(new RegExp(campo));
    for (const id of ['a..b', 'CON', 'con', '../x', '']) expect(() => resolver(com((c, f) => { f.id = id; })), id).toThrow(/campo 'id'|id/);
    for (const v of [null, 5, ['#000000']]) expect(() => resolver(com((c) => { c.pintura.cores.pele = v; })), JSON.stringify(v)).toThrow(/cores\.pele/);
    for (const v of [null, 5, ['cima-1']]) expect(() => resolver(com((c) => { c.cabeca.dentes.falhas = [v]; })), JSON.stringify(v)).toThrow(/dentes\.falhas/);
    expect(() => resolver(com((c) => { c.roupa.pecas[0].peca = null; }))).toThrow(/peca/); expect(() => resolver(com((c) => { c.estado.nome = ['x']; }))).toThrow(/nome/);
    for (const v of [null, 5, ['sha256:' + '0'.repeat(64)]]) { expect(() => resolver(com((c, f) => { f.cores = v; }))).toThrow(/cores/); expect(() => resolver(com((c, f) => { f.malha.perto = v; }))).toThrow(/perto/); }
    expect(() => resolver(com((c, f) => { f.semente = -0; }))).toThrow(/semente/);
  });
  it('recusa o trecho invertido, o dente que a boca não tem, o relevo sem raio e o que só vale dos dois lados', () => {
    const z = salva('zumbi-b'); const ferida = z.camadas.estado.novos.feridas[0];
    for (const [muda, diz] of [
      [(c) => { c.roupa.pecas[0].trechos[0] = { tubo: 'tronco', de: 'gola', ate: 'barra-da-camisa' }; }, /vai de 'gola' a 'barra-da-camisa', que vem antes no tubo 'tronco'/],
      [(c) => { c.estado.novos.feridas[0] = { ...ferida, de: ferida.ate, ate: ferida.de }; }, /a ferida 1 vai de .*que vem antes/],
      [(c) => { c.estado.novos.feridas[0].lados = [...ferida.lados].reverse(); }, /a ferida 1 vai do lado .*dê o menor antes/],
      [(c) => { c.estado.novos.feridas.push({ ...ferida }); }, /as feridas 1 e 4 se sobrepõem no tubo/],
      [(c) => { c.estado.novos.falhas.push('cima-99'); }, /o dente 'cima-99' não existe; a fileira de cima tem 7/],
      [(c) => { c.estado.novos.relevos.push({ ...c.estado.novos.relevos[0] }); }, /aparece duas vezes/],
      [(c) => { c.roupa.pecas.push(structuredClone(c.roupa.pecas[0])); }, /duas peças com o mesmo nome/],
      [(c) => { c.estado.lados.E.soma = { altura: 2 }; }, /lados\.E\.soma\.altura não vale de um lado só/],
      [(c) => { c.estado.lados.D.soma = { mandibula: { gira: 2 } }; }, /lados\.D\.soma\.mandibula\.gira não vale de um lado só/],
      [(c) => { c.cabeca.lados = { E: { dentes: { cima: 3 } } }; }, /lados\.E\.dentes não vale de um lado só/],
    ]) expect(() => montar(com(muda, z)), String(diz)).toThrow(diz);
    /* a faixa do relevo vale para o resultado da soma */
    expect(() => montar(com((c) => { c.estado.soma.relevos.gluteo = { move: [0, 0, -60] }; }))).toThrow(/camada 'estado', campo 'soma\.relevos\.gluteo\.move': o relevo fica com move -74, fora da faixa de -60 a 60/);
    const base = corpoDeBase(); base.tubos.find((t) => t.id === 'braco').id = 'ala';
    expect(() => montar(z, { base })).toThrow(/cita o tubo 'braco', que o corpo de base não tem; existem: tronco, ala/);
  });
  it('aceita mão e pé no alto da faixa e recusa o degrau entre regiões vizinhas, com as duas', () => {
    for (const [regiao, v] of [['mao', 1.2], ['pe', 1.3]]) expect(() => malhaDaFicha(com((c) => { c.compleicao.regioes[regiao] = v; })), regiao).not.toThrow();
    expect(() => resolver(com((c) => { c.compleicao.regioes.peito = 1.2; c.compleicao.regioes.barriga = 0.8; }))).toThrow(/camada 'compleicao', campo 'regioes\.peito': 1\.2 difere 0\.40 da vizinha 'barriga' \(0\.8\); vizinhas diferem no máximo 0\.35/);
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
    const z1 = comEstado(salva('zumbi-b'), 'vivo'); expect([z1.id, z1.forma, z1.malha, z1.cores]).toEqual(['zumbi-b-vivo', 'sem-aprovacao', undefined, undefined]);
    /* a tinta entra com o peso dito, e a da camisa não existe: a roupa fica a da pessoa */
    const mescla = montar(comEstado(P1, { de: 'vivo', nome: 'palida', tinta: { pele: { cor: '#000000', peso: 0.5 } } })).cores; const pele = P1.camadas.pintura.cores.pele;
    expect(mescla.pele).toBe(`#${[1, 3, 5].map((k) => Math.round(parseInt(pele.slice(k, k + 2), 16) * 0.5).toString(16).padStart(2, '0')).join('')}`.toUpperCase());
    expect(montar(com((c) => { c.pintura.cores.camisa = '#000000'; })).cores.camisa).toBe('#000000');
    expect(montar(comEstado(salva('pessoa-1'), 'zumbi')).cores.pele).not.toBe(montar(comEstado(salva('pessoa-2'), 'zumbi')).cores.pele);
  });
  it('recusa o que não cabe naquele rosto, com a camada e o campo', () => {
    const zumbi = (soma) => comEstado(P1, { de: 'zumbi', soma: { cabeca: soma } });
    expect(() => malhaDaFicha(zumbi({}))).not.toThrow();
    expect(() => montar(zumbi({ mandibula: { avanca: 40 } }))).toThrow(/camada 'estado', campo 'cabeca\.mandibula\.avanca': com o estado 'zumbi' fica 40, fora da faixa de -5 a 30/);
    expect(() => malhaDaFicha(zumbi({ queixo: { baixo: -16 } }))).toThrow(/camada 'estado', campos? .*'soma\.cabeca\.queixo\.baixo'.*não cabe em 'pessoa-1-zumbi'.*atravessam em repouso/);
    /* a pessoa viva também ouve a camada, o campo e o valor */
    expect(() => malhaDaFicha(com((c) => { c.compleicao.regioes.peito = 1.3; }))).toThrow(/camada 'compleicao', campo 'regioes\.peito' = 1\.3: 'pessoa-1' não serve: .*atravessam em repouso/);
    /* a faixa vale também para o lado que o estado mexe sozinho */
    expect(() => montar(comEstado(P1, { de: 'zumbi', lados: { E: { soma: { supercilio: { altura: -15 } } } } }))).toThrow(/camada 'estado', campo 'cabeca\.lados\.E\.supercilio\.altura'.*fora da faixa de 10 a 30/);
    /* a ferida que não cabe é citada, e não outra coisa do estado que também mude a malha */
    const z = resolver(comEstado(P1, 'zumbi')); z.camadas.estado.novos.feridas[2] = { ...z.camadas.estado.novos.feridas[2], fundo: 0, borda: 0, talude: 12, largo: 60 }; expect(() => malhaDaFicha(z)).toThrow(/campo 'novos\.feridas\[2\]' = .*não cabe em 'pessoa-1-zumbi'/);
    for (const [soma, diz] of [[{ pontos: { tronco: { asa: { largura: 1 } } } }, /cita o ponto 'asa', que o tubo 'tronco' não tem/], [{ relevos: { cauda: { raio: 1 } } }, /o relevo 'cauda' não existe/]]) expect(() => montar(comEstado(P1, { de: 'zumbi', soma }))).toThrow(diz);
  });
  it('a ferida do corpo acompanha a compleição do lugar dela: a largura e o fundo mudam, e o comprimento ao longo do osso não', () => {
    const feridas = (k) => { const f = resolver(comEstado(P1, 'zumbi')); for (const r of ['barriga', 'peito', 'panturrilha', 'canela']) f.camadas.compleicao.regioes[r] = k; return montar(f).perfil.tubos.flatMap((t) => t.feridas ?? []); };
    const [[tronco, , canela], [troncoLargo, , canelaLarga]] = [1, 1.15].map(feridas); expect(troncoLargo.fundo / tronco.fundo).toBeCloseTo(1.15, 6); expect(troncoLargo.largo / tronco.largo).toBeGreaterThan(1.1); expect(troncoLargo.comprido / tronco.comprido).toBeLessThan(1.08);
    /* o osso da canela corre na largura da ferida, e por isso é ela que não muda */
    expect(canelaLarga.largo / canela.largo).toBeLessThan(1.02); expect(canelaLarga.comprido / canela.comprido).toBeGreaterThan(1.1);
    /* barriga e peito diferentes: com a ferida medida só em milímetro, as paredes dela se atravessavam */
    for (const [barriga, peito] of [[0.85, 1.2], [1.2, 0.85]]) { const f = resolver(comEstado(P1, 'zumbi')); Object.assign(f.camadas.compleicao.regioes, { barriga, peito }); expect(() => malhaDaFicha(f), `${barriga} e ${peito}`).not.toThrow(); }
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
    expect(meio.zona).toBe('camisa');
    /* entre os dois, e não a cópia de um deles */
    for (const c of ['largura', 'frente', 'tras']) if (Math.abs(a[c] - b[c]) > 2) { expect(meio[c], c).toBeGreaterThan(Math.min(a[c], b[c]) + 0.6); expect(meio[c], c).toBeLessThan(Math.max(a[c], b[c]) - 0.6); }
    expect(['largura', 'frente', 'tras'].filter((c) => Math.abs(a[c] - b[c]) > 2).length).toBeGreaterThan(0);
    /* o anel sem nome recebe do estado a parte que lhe cabe, e não a do vizinho inteira: no meio do caminho, a metade */
    const larguras = (mais) => montar(comEstado(P1, { de: 'vivo', nome: 'inchada', soma: { pontos: { tronco: { 'barra-da-camisa': { largura: mais } } } } }), { base }).perfil.tubos[0].secoes;
    const [sem, inchada] = [0, 20].map(larguras); const k = sem.findIndex((x) => x.ponto === 'barra-da-camisa');
    expect([k, k + 1].map((i) => inchada[i].largura - sem[i].largura).map((v) => Math.round(v))).toEqual([20, 10]);
    expect(() => corpoDoPerfil(novo, novo.esqueleto)).not.toThrow();
  });
});

/* o joelho fino entre coxa e panturrilha grossas perde volume na pose do joelho dobrado, e em repouso nada acusa */
const FRACA = (c) => { c.compleicao.regioes.joelho = 0.75; c.compleicao.regioes.coxa = 1.05; c.compleicao.regioes.panturrilha = 1.05; };
/* nenhuma ficha salva tem a forma aprovada agora: os casos da aprovação partem desta, aprovada só na prova */
const aprovado = (f) => ({ ...f, forma: 'aprovada', aprovacao: { id: 'zumbi-b', origem: 'ficha de prova' }, aceites: [{ texto: 'ficha de prova', data: '2026-12-26', de: { ...f.malha, perto: `sha256:${'1'.repeat(64)}` }, para: { ...f.malha } }] });
function emPastaDeProva(faz) {
  const pasta = mkdtempSync(join(tmpdir(), 'fichas-'));
  try { cpSync(PASTA, pasta, { recursive: true }); faz(pasta, (nome, muda) => writeFileSync(join(pasta, `${nome}.json`), serializar(com(muda, salva(nome))))); } finally { rmSync(pasta, { recursive: true, force: true }); }
}

describe('as fichas salvas', () => {
  it('o sha256 é o mesmo em duas gerações e com o último bit do seno, do cosseno e da raiz trocado', () => {
    const texto = () => nomesSalvos().map((n) => shasDa(salva(n))); const certo = texto(); expect(certo).toEqual(nomesSalvos().map((n) => salva(n).malha)); expect(texto()).toEqual(certo);
    const reais = ['sin', 'cos', 'hypot'].map((n) => [n, Math[n]]); let k = 0;
    try { for (const [n, f] of reais) Math[n] = (...a) => { k += 1; return f(...a) * (1 + [-1, 0, 1][k % 3] * Number.EPSILON); }; expect(texto()).toEqual(certo); } finally { for (const [n, f] of reais) Math[n] = f; }
    expect(k).toBeGreaterThan(1000);
  });
  it('acusa o personagem salvo que o gerador já não faz igual, na malha e na cor', () => {
    emPastaDeProva((pasta, poe) => {
      expect(conferirSalvas(pasta).map((x) => x.recusa)).toEqual([null, null, null, null]);
      /* o defeito plantado: a ficha passa a fazer outra coisa, e o sha256 é o de antes */
      poe('pessoa-1', (c) => { c.pintura.cores.camisa = '#000000'; }); poe('pessoa-2', (c) => { c.compleicao.regioes.antebraco = 1.01; }); poe('zumbi-a', (c) => { c.pintura.cores.capa = '#000000'; }); poe('zumbi-b', (c, f) => { delete f.malha; });
      const r = Object.fromEntries(conferirSalvas(pasta).map((x) => [x.nome, x.recusa]));
      expect(r['pessoa-1']).toMatch(/^mudou em cores, imagem \(/); expect(r['pessoa-2']).toMatch(/^mudou em perto, longe, rigido, rigido-longe/); expect(r['zumbi-a']).toMatch(/capa não existe/); expect(r['zumbi-b']).toMatch(/sem sha256 gravado/);
    });
  });
  it('guardar parte do arquivo editado, tira a aprovação do que mudou e não sobrescreve a escolhida sem a opção', () => {
    emPastaDeProva((pasta, poe) => {
      const arquivo = join(pasta, 'zumbi-b.json'), antes = readFileSync(arquivo, 'utf8');
      writeFileSync(arquivo, serializar(aprovado(salva('zumbi-b'))));
      const mexida = aprovado(salva('zumbi-b')); mexida.camadas.cabeca.nariz.salta += 1; writeFileSync(arquivo, serializar({ ...mexida, forma: 'escolhida' }));
      expect(() => guardar('zumbi-b', { pasta })).toThrow(/'zumbi-b' está escolhida e mudaria em .*--substituir/);
      const feito = guardar('zumbi-b', { pasta, substituir: true }); expect(feito.aviso).toMatch(/voltou a sem-aprovacao/);
      const depois = JSON.parse(readFileSync(join(pasta, 'zumbi-b.json'), 'utf8')); expect(depois.forma).toBe('sem-aprovacao'); expect(depois.camadas.cabeca.nariz.salta).toBe(JSON.parse(antes).camadas.cabeca.nariz.salta + 1);
      expect(conferirSalvas(pasta).find((x) => x.nome === 'zumbi-b').recusa).toBeNull();
      /* sem mudança, a forma fica */
      expect(guardar('pessoa-1', { pasta }).mudou).toEqual([]);
      /* personagem novo a partir de um arquivo: nasce sem aprovação */
      expect(guardar('pessoa-3', { pasta, de: join(PASTA, 'zumbi-b.json') }).mudou).toHaveLength(6); expect(JSON.parse(readFileSync(join(pasta, 'pessoa-3.json'), 'utf8')).forma).toBe('sem-aprovacao');
    });
  });
  it('com o aceite do movimento a aprovação fica quando só o peso mudou, e cai quando a forma muda', () => {
    const DITO = 'mexe no ombro, pode, 2027-01-05'; const ZB = aprovado(salva('zumbi-b')); const velho = `sha256:${'0'.repeat(64)}`;
    /* o peso de antes é o sha256 da malha gravado diferente do que o gerador faz, com o mesmo repouso */
    const comPesoDeAntes = (muda = () => {}) => { const f = structuredClone(ZB); f.malha.perto = velho; f.aceites.at(-1).para.perto = velho; muda(f); return f; };
    emPastaDeProva((pasta) => {
      const arquivo = join(pasta, 'zumbi-b.json'); const lido = () => lerSalva('zumbi-b', pasta);
      writeFileSync(arquivo, serializar(comPesoDeAntes()));
      expect(() => guardar('zumbi-b', { pasta })).toThrow(/use --substituir/);
      expect(() => guardar('zumbi-b', { pasta, aceite: 'pode' })).toThrow(/não diz o que a pessoa disse e quando/);
      expect(guardar('zumbi-b', { pasta, aceite: DITO }).aviso).toBeNull();
      expect([lido().forma, lido().aceites.at(-1), lido().malha.perto]).toEqual(['aprovada', { texto: 'mexe no ombro, pode', data: '2027-01-05', de: { ...ZB.malha, perto: velho }, para: ZB.malha }, ZB.malha.perto]);
      /* defeito plantado: a forma parada que foi aprovada não é a de agora, e o aceite do movimento não a cobre */
      for (const muda of [(f) => { f.camadas.cabeca.nariz.largura -= 2; }, (f) => { f.repouso.longe = velho; }, (f) => { delete f.repouso; }, (f) => { f.cores = velho; }]) {
        writeFileSync(arquivo, serializar(comPesoDeAntes(muda)));
        expect(() => guardar('zumbi-b', { pasta, aceite: DITO })).toThrow(/o que o aceite de movimento não cobre/);
        expect(guardar('zumbi-b', { pasta, aceite: DITO, substituir: true }).aviso).toContain('o aceite não vale');
        expect([lido().forma, lido().aceites]).toEqual(['sem-aprovacao', undefined]);
      }
      expect(() => guardar('pessoa-1', { pasta, aceite: DITO })).toThrow(/não tem aprovação a manter/);
    });
  });
  it('a aprovação não passa a outra ficha, não vem de outro arquivo, cai com a imagem nova e fica com a malha idêntica sem repouso', () => {
    const DITO = 'mexe no ombro, pode, 2027-01-05'; const ZB = aprovado(salva('zumbi-b')); const velho = `sha256:${'0'.repeat(64)}`;
    emPastaDeProva((pasta) => {
      const poe = (nome, ficha) => writeFileSync(join(pasta, `${nome}.json`), serializar(ficha)); const lido = (nome = 'zumbi-b') => JSON.parse(readFileSync(join(pasta, `${nome}.json`), 'utf8'));
      /* copiada com outro id, a aprovação continua sendo do zumbi-b */
      poe('zumbi-c', { ...structuredClone(ZB), id: 'zumbi-c' });
      expect(() => guardar('zumbi-c', { pasta })).toThrow(/é de 'zumbi-b', e ela não passa de uma ficha a outra/);
      expect(() => guardar('zumbi-c', { pasta, aceite: DITO, substituir: true })).toThrow(/não passa de uma ficha a outra/);
      expect(conferirSalvas(pasta).find((x) => x.nome === 'zumbi-c').recusa).toMatch(/registro da aprovação/);
      /* o aceite é da ficha salva, e não de um arquivo de origem */
      expect(() => guardar('zumbi-b', { pasta, de: join(PASTA, 'zumbi-b.json'), aceite: DITO })).toThrow(/não tem aprovação a manter/);
      expect(() => guardar('zumbi-b', { pasta, aceite: 'ok, 2026-13-45' })).toThrow(/numa data que existe/);
      /* a imagem nova derruba a aprovação */
      poe('zumbi-b', { ...structuredClone(ZB), imagem: velho });
      expect(() => guardar('zumbi-b', { pasta })).toThrow(/mudaria em imagem/);
      expect(guardar('zumbi-b', { pasta, substituir: true }).aviso).toContain('mudou em imagem');
      expect([lido().forma, lido().aprovacao, lido().aceites]).toEqual(['sem-aprovacao', undefined, undefined]);
      /* sem repouso e com tudo idêntico, nada se perde */
      const antiga = structuredClone(ZB); delete antiga.repouso; poe('zumbi-b', antiga);
      expect(() => guardar('zumbi-b', { pasta, aceite: DITO, substituir: true })).toThrow(/nada mudou no movimento/);
      expect(guardar('zumbi-b', { pasta }).aviso).toBeNull();
      expect(lido()).toEqual(ZB);
    });
  });
  it('recusa o nome que sai da pasta e a ficha que não passa na conferência inteira', () => {
    emPastaDeProva((pasta, poe) => {
      expect(() => guardar('../rev-fora', { pasta })).toThrow(/não serve de nome de ficha/); expect(() => lerSalva('../camadas', pasta)).toThrow(/não serve de nome de ficha/);
      /* fecha e não cruza em repouso, mas o braço cruza nas poses ou perde volume */
      poe('pessoa-2', FRACA); expect(() => malhaDaFicha(JSON.parse(readFileSync(join(pasta, 'pessoa-2.json'), 'utf8')))).not.toThrow();
      expect(() => guardar('pessoa-2', { pasta })).toThrow(/não passa na conferência/);
    });
  });
  it('recusa a ficha que passa nas poses e falha num movimento, com o clipe, a junta, o valor e o instante', async () => {
    /* larguras sorteadas que deixam o joelho da corrida no piso: nenhuma pose extrema chega lá */
    const largas = { antebraco: 1.12, bacia: 0.89, barriga: 0.91, braco: 0.93, canela: 1.06, cotovelo: 1.14, coxa: 0.91, 'coxa-alta': 0.95, cranio: 0.86, joelho: 1.12, mao: 0.86, ombro: 1.13, panturrilha: 0.91, pe: 1.03, peito: 1.07, pescoco: 0.98, polegar: 0.86, tornozelo: 1.16 };
    const { malha: _, cores: __, imagem: ___, ...p2 } = salva('pessoa-2'); const zumbi = comEstado(com((c) => Object.assign(c.compleicao.regioes, largas), p2), 'zumbi');
    expect(conferirFicha(zumbi)).toEqual([]);
    const corrida = resolverClipes(escolher(['perseguir-b']));
    expect(conferirFicha(zumbi, { clipes: corrida.map((r) => r.clipe) })).toEqual(['perto: perseguir-b, canela.D: volume 0.70, abaixo de 0.70, em 0.03 s']);
    /* nenhuma ficha da faixa cai nos 13 movimentos de hoje: o perseguir-b entra na lista que o `guardar` pede, e o que se prova é que ele confere o que ela traz */
    vi.resetModules();
    vi.doMock('../../../tools/corpo/biblioteca.mjs', async (original) => { const real = await original(); return { ...real, clipesDoZumbi: () => [...real.clipesDoZumbi(), ...corrida] }; });
    const { guardar: guardarComEle } = await import('../../../tools/corpo/fichas.mjs');
    vi.doUnmock('../../../tools/corpo/biblioteca.mjs');
    emPastaDeProva((pasta) => {
      writeFileSync(join(pasta, 'zumbi-a.json'), serializar({ ...zumbi, id: 'zumbi-a', ...JSON.parse(JSON.stringify({ malha: salva('zumbi-a').malha, cores: salva('zumbi-a').cores, imagem: salva('zumbi-a').imagem })) }));
      expect(() => guardarComEle('zumbi-a', { pasta, substituir: true })).toThrow(/perseguir-b, canela\.D: volume 0\.70, abaixo de 0\.70, em 0\.03 s/);
    });
  });
});
