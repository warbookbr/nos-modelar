/* exportacao.test.mjs — o gate 4 do plano da tubulação: a rede de prova sai abaixo de dez segundos e em STEP facetado e em
 * OBJ pelos exportadores do projeto, com as partes nomeadas (cada tubo, conexão, flange e válvula pelo nome da rede). */
import { describe, expect, it } from 'vitest';
import { criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { exportarCad } from '../../../modulos/exportador-cad/src/index.js';
import { exportarArquivoObj } from '../../modelar/exportar-obj.mjs';
import { receitaDaRede } from './rede.mjs';
import { REDE_DE_PROVA } from './tracados.mjs';

const registro = criarRegistroDeFamilias();
const TOLERANCIA = 0.00001;

describe('exportação da rede de prova', () => {
  const { receita, rede } = receitaDaRede(REDE_DE_PROVA);
  /* O tempo é o de processador da linha que monta, e não o de relógio: no CI o arquivo divide a máquina com os outros testes lentos do
     mesmo lote, e em 2026-12-20 o relógio deu 12,3 e 12,7 s para uma montagem que leva 2 s sozinha, só porque a lista dos lentos
     mudou e o lote passou a ter a guarda do acervo ao lado. O do processo inteiro também não serve, porque soma a coleta de lixo e a
     compilação das linhas auxiliares do Node: em 2026-12-22 a mesma montagem deu 2,3 s na linha e 6,5 s no processo, e no CI 10,0016. */
  const inicio = process.threadCpuUsage();
  const neutro = executarReceita(receita, { registroOperacoes: registro.registroOperacoes }).neutro;
  const gasto = process.threadCpuUsage(inicio);
  const segundos = (gasto.user + gasto.system) / 1e6;
  const partes = [...new Set([...neutro.F.values()].map((f) => f.parte))];

  it('monta abaixo de dez segundos, com uma parte nomeada por peça', () => {
    expect(segundos).toBeLessThan(10);
    expect(partes).toHaveLength(rede.pecas.length);
    for (const p of rede.pecas) expect(partes.some((n) => n.startsWith(p.nome)), p.nome).toBe(true);
  });

  it('sai em STEP e em OBJ com os nomes das partes', async () => {
    const step = await exportarCad({ neutro, nome: 'rede-de-prova', formato: 'step', estrategia: 'facetada', unidade: 'mm', escala: 1000, tolerancia: TOLERANCIA });
    const texto = new TextDecoder().decode(step.bytes);
    for (const parte of partes) expect(texto, parte).toContain(parte);
    await expect(exportarArquivoObj({ carregada: { receita, nome: 'rede-de-prova', neutro }, somenteValidar: true, tolerancia: TOLERANCIA })).resolves.toBeDefined();
  });
});
