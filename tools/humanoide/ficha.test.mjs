/* A ficha `@2`: as quatro salvas migradas voltam iguais ao gerador, nas quatro versões da malha, nas cores e na imagem, com a aprovação de cada uma, e o
 * defeito plantado em cada campo é recusado com a camada, o campo e o motivo.
 * ---
 * defeito: ficha migrada que muda a pessoa, aprovação criada ou perdida, campo torto aceito, valor que o gerador não faz aproximado em vez de recusado
 * escopo: [tools/humanoide/, procedural/humanoide/, tools/fixtures/humanoide/fichas/, procedural/familias/corpo/, tools/corpo/]
 * camada: rapido
 * teto: 60
 * origem: plano do contrato da pessoa, fatia 3, gate 1, 2026-12-26
 * prova: tools/humanoide/ficha.test.mjs, casos "recusa" e "acusa"
 * --- */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolver } from '../../procedural/familias/corpo/ficha.js';
import { CAMADAS_DA_FICHA, MEDIDAS_DO_PORTE, validarFicha } from '../../procedural/humanoide/ficha.js';
import { lerSalva, nomesSalvos } from '../corpo/fichas.mjs';
import { lerNova, migrarFicha, paraOGerador } from './ficha-de-hoje.mjs';
import { conferirNova, migrarSalvas, textoMigrado } from './ficha.mjs';

const nomes = nomesSalvos();
const zumbi = () => structuredClone(lerNova('zumbi-b'));
const recusaDe = (f) => { try { paraOGerador(f); return null; } catch (e) { return e; } };
const SHA = `sha256:${'0'.repeat(64)}`;
/* [o campo que se estraga, como, o que a recusa tem de dizer] */
const DEFEITOS = [
  ['formato', (f) => { f.formato = 'modelar.humanoide@3'; }, "campo 'formato'"],
  ['id', (f) => { f.id = 'A B'; }, "campo 'id'"],
  ['titulo', (f) => { f.titulo = ''; }, "campo 'titulo'"],
  ['semente', (f) => { f.semente = -1; }, "campo 'semente'"],
  ['forma', (f) => { f.forma = 'linda'; }, "campo 'forma'"],
  ['estilo', (f) => { f.estilo = 'realista'; }, "campo 'estilo'"],
  ['nivel', (f) => { f.nivel = 'medio'; }, "campo 'nivel'"],
  ['camadas', (f) => { delete f.camadas.cabelo; }, "campo 'camadas.cabelo'"],
  ['campo de fora', (f) => { f.porte = '1.80'; }, "campo 'porte'"],
  ['malha', (f) => { f.malha.perto = 'x'; }, "campo 'malha.perto'"],
  ['cores', (f) => { delete f.cores; }, "campo 'cores'"],
  ['imagem', (f) => { f.imagem = 'x'; }, "campo 'imagem'"],
  ...CAMADAS_DA_FICHA.map((c) => [`${c}.versao`, (f) => { f.camadas[c].versao = 2; }, `camada '${c}', campo 'versao'`]),
  ['porte.altura', (f) => { f.camadas.porte.altura = 1720; }, "camada 'porte', campo 'altura'"],
  ...MEDIDAS_DO_PORTE.map((m) => [`porte.medidas.${m}`, (f) => { f.camadas.porte.medidas[m] += 1; }, `camada 'porte', campo 'medidas.${m}'`]),
  ['compleicao: região fora da faixa', (f) => { f.camadas.compleicao.regioes.peito = 500; }, "camada 'compleicao', campo 'regioes.peito'"],
  ['compleicao: região inventada', (f) => { f.camadas.compleicao.regioes.rabo = 50; }, "camada 'compleicao', campo 'regioes.rabo'"],
  ['compleicao: região que falta', (f) => { delete f.camadas.compleicao.regioes.pe; }, "camada 'compleicao', campo 'regioes.pe'"],
  ['compleicao: degrau entre vizinhas', (f) => { f.camadas.compleicao.regioes.peito *= 1.29; f.camadas.compleicao.regioes.pescoco *= 0.8; }, "camada 'compleicao', campo 'regioes."],
  ['cabeca', (f) => { f.camadas.cabeca.nariz.largura = 900; }, "camada 'cabeca', campo 'nariz.largura'"],
  ['cabelo', (f) => { f.camadas.cabelo.volume.topo = 900; }, "camada 'cabelo', campo 'volume.topo'"],
  ['estado', (f) => { f.camadas.estado.rabo = 1; }, 'camadas.estado.rabo'],
  ['pintura', (f) => { f.camadas.pintura.cores.pele = 'azul'; }, "camada 'pintura', campo 'cores.pele'"],
  ['roupa.pecas.modo', (f) => { f.camadas.roupa.pecas[0].modo = 'solta'; }, "campo 'pecas[0].modo'"],
  ['roupa.pecas.zona', (f) => { f.camadas.roupa.pecas[0].zona = 'capa'; }, "camada 'roupa', campo 'pecas.0.zona'"],
  ['roupa.pecas.trechos', (f) => { f.camadas.roupa.pecas[0].trechos[0].de = 'rabo'; }, "cita o ponto 'rabo'"],
  ['roupa de fora sem sha256', (f) => { f.camadas.roupa.pecas.push({ ref: 'mochila-01' }); }, "campo 'pecas[3].sha256'"],
  ['roupa repetida', (f) => { f.camadas.roupa.pecas.push(f.camadas.roupa.pecas[0]); }, 'duas peças'],
  ['roupa de fora', (f) => { f.camadas.roupa.pecas.push({ ref: 'mochila-01', sha256: SHA }); }, "camada 'roupa', campo 'pecas[3]'"],
];

describe('a ficha @2', () => {
  it('há quatro salvas, e a migração gravada é a que se faz agora', () => {
    expect(nomes).toEqual(['pessoa-1', 'pessoa-2', 'zumbi-a', 'zumbi-b']);
    for (const n of nomes) expect(lerNova(n)).toEqual(JSON.parse(textoMigrado(n)));
  });
  it.each(nomes)('%s volta ao gerador com todos os valores da @1 e a mesma aprovação', (n) => {
    const antiga = resolver(lerSalva(n)); const volta = paraOGerador(lerNova(n));
    expect(resolver(volta)).toEqual(antiga); expect(volta.forma).toBe(antiga.forma);
  });
  it('dão a mesma malha, pesos, cores e imagem nas quatro versões, e só o Zumbi B está aprovado', () => {
    for (const n of nomes) expect(conferirNova(lerNova(n)), n).toEqual([]);
    expect(nomes.filter((n) => lerNova(n).forma === 'aprovada')).toEqual(['zumbi-b']);
  });
  it('acusa a forma mexida na ficha aprovada e a aprovação que a @1 não tem', () => {
    const mexida = zumbi(); mexida.camadas.cabeca.nariz.largura += 2;
    expect(conferirNova(mexida).join('\n')).toContain('a forma aprovada era de outra');
    const aprovada = structuredClone(lerNova('pessoa-1')); aprovada.forma = 'aprovada';
    expect(conferirNova(aprovada).join('\n')).toContain('só a pessoa aprova');
  });
  it('recusa a altura e a roupa que o gerador não faz nos dois campos, de uma vez', () => {
    const f = zumbi(); f.camadas.porte.altura = 1720; f.camadas.roupa.pecas.push({ ref: 'colete-01', sha256: SHA });
    expect(recusaDe(f).recusas.map((r) => `${r.camada}.${r.campo}`)).toEqual(['porte.altura', 'roupa.pecas[3]']);
  });
  it.each(DEFEITOS)('recusa %s', (_, plantar, diz) => {
    const f = zumbi(); plantar(f); expect(recusaDe(f)?.message).toContain(diz);
  });
  it('passa a largura em milímetro ao fator exato, sem arredondar a medida', () => {
    const f = zumbi(); f.camadas.compleicao.regioes.peito = 165;
    const base = lerNova('zumbi-b').camadas.compleicao.regioes.peito;
    expect(base * paraOGerador(f).camadas.compleicao.regioes.peito).toBeCloseTo(165, 9);
  });
  it('recusa valor que não se grava numa camada do gerador, e sha256 que faltam numa forma julgada', () => {
    const f = zumbi(); f.camadas.estado.vezes.regioes.peito = Number.NaN;
    expect(() => validarFicha(f)).toThrow(/camada 'estado', campo 'vezes.regioes.peito'/);
    const g = zumbi(); delete g.malha; delete g.cores; delete g.imagem;
    expect(() => validarFicha(g)).toThrow(/sem os sha256 não há forma julgada/);
    expect(() => migrarFicha(lerSalva('zumbi-b'))).not.toThrow();
  });
  it('não troca a @2 gravada que difere sem --substituir', () => {
    const destino = mkdtempSync(join(tmpdir(), 'fichas-'));
    try {
      writeFileSync(join(destino, 'pessoa-1.json'), '{}\n');
      expect(() => migrarSalvas(['pessoa-1'], { destino })).toThrow(/--substituir/);
      expect(migrarSalvas(['pessoa-1'], { destino, substituir: true })[0].mudou).toBe(true);
      expect(migrarSalvas(['pessoa-1'], { destino })[0].mudou).toBe(false);
    } finally { rmSync(destino, { recursive: true, force: true }); }
  });
});
