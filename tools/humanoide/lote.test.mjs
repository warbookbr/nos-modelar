/* A página do lote e a resposta: a página sai num arquivo só, leva antes e depois de quem mudou, e a resposta torta é recusada.
 * ---
 * defeito: página que pede arquivo de fora, antes e depois em quem não mudou, resposta de outro lote, com assunto inventado, pessoa repetida ou sem a página aceita, clipe que muda sem mudar o lote, dado que quebra a página
 * escopo: [tools/humanoide/, procedural/familias/corpo/, tools/corpo/, modulos/movimento/, procedural/movimentos/]
 * camada: rapido
 * teto: 30
 * origem: plano do contrato da pessoa, fatia 2, gate 6, e revisão adversária de 2026-12-26
 * prova: tools/humanoide/lote.test.mjs, caso "recusa a resposta torta"
 * --- */
import { describe, expect, it } from 'vitest';
import { lerSalva } from '../corpo/fichas.mjs';
import { lerNova } from './ficha-de-hoje.mjs';
import { PESSOAS, clipesDoPacote, dadosDoLote, paginaDoLote } from './lote.mjs';
import { dadosDaPagina } from './pagina.mjs';
import { ASSUNTOS, FORMATO_DA_RESPOSTA, lerResposta, resumoDaResposta } from './resposta.mjs';

const duas = PESSOAS.slice(0, 2);
const antigo = dadosDoLote({ pessoas: duas });
antigo.pessoas[0] = { ...antigo.pessoas[0], versao: 'velha' };
const dados = dadosDoLote({ pessoas: duas, antes: antigo });
const boa = () => ({ formato: FORMATO_DA_RESPOSTA, lote: dados.lote, movimento: dados.movimento, observacao: '', pessoas: { [dados.pessoas[0].id]: { versao: dados.pessoas[0].versao, assuntos: { rosto: 'gostei', roupa: 'nao-gostei' }, observacao: 'a gola' } } });

describe('o lote', () => {
  it('tem 12 pessoas de nomes e fichas diferentes', () => {
    expect(PESSOAS).toHaveLength(12); expect(new Set(PESSOAS.map((p) => p.ficha().id)).size).toBe(12); expect(new Set(PESSOAS.map((p) => p.nome)).size).toBe(12);
  });
  it('monta um arquivo só, com os cinco assuntos e antes e depois só em quem mudou', async () => {
    const html = await paginaDoLote(dados); const l = dadosDaPagina(html);
    expect(l.assuntos).toEqual(ASSUNTOS); expect(l.movimentos.filter((m) => m.clipe)).toHaveLength(5);
    expect(l.pessoas.map((p) => Boolean(p.antes))).toEqual([true, false]);
    const moldura = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1');
    expect([...moldura.matchAll(/<\w+[^>]*\s(?:src|href)="([^"]*)"/g)]).toEqual([]);
  });
  it('muda o lote e a versão do movimento quando um clipe muda, sem mudar as pessoas', () => {
    const clipes = structuredClone(clipesDoPacote()); clipes[0].velocidade = [0, 0, 0.01];
    const outro = dadosDoLote({ pessoas: duas, clipes });
    expect(outro.pessoas.map((p) => p.versao)).toEqual(dados.pessoas.map((p) => p.versao));
    expect(outro.movimento).not.toBe(dados.movimento); expect(outro.lote).not.toBe(dados.lote);
    expect(() => lerResposta(JSON.stringify(boa()), outro)).toThrow(/julgou o movimento/);
  });
  it('não quebra com <!-- e </script> nos dados', async () => {
    const torto = { ...dados, pessoas: [{ ...dados.pessoas[0], nome: '<!-- </script><script>' }] };
    expect(dadosDaPagina(await paginaDoLote(torto)).pessoas[0].nome).toBe('<!-- </script><script>');
  });
  it('recusa a pessoa repetida no texto e a leitura sem a página', () => {
    const uma = JSON.stringify(boa().pessoas[dados.pessoas[0].id]);
    const repetida = JSON.stringify(boa()).replace('"pessoas":{', `"pessoas":{"${dados.pessoas[0].id}":${uma},`);
    expect(() => lerResposta(repetida, dados)).toThrow(/aparece duas vezes/);
    expect(() => lerResposta(JSON.stringify(boa()))).toThrow(/falta a página/);
  });
  it('aceita a ficha @1 e a @2 da mesma pessoa, com a mesma pele e a mesma leitura', () => {
    const antiga = dadosDoLote({ pessoas: [{ nome: 'Pessoa 1', ficha: () => lerSalva('pessoa-1') }] });
    const nova = dadosDoLote({ pessoas: [{ nome: 'Pessoa 1', ficha: () => lerNova('pessoa-1') }] });
    expect(nova.lote).toBe(antiga.lote); expect(nova.pessoas[0].versao).toBe(dados.pessoas[0].versao);
  });
  it('lê a resposta com conversa em volta e a resume', () => {
    const r = lerResposta(`segue:\n${JSON.stringify(boa())}\nobrigada`, dados);
    expect(resumoDaResposta(r)).toContain(`roupa: gostei 0 (-); não gostei 1 (${dados.pessoas[0].id})`);
  });
  it.each([
    ['assunto inventado', (r) => { r.pessoas['pessoa-1'].assuntos.alma = 'gostei'; }, /'alma' não existe/],
    ['nota inventada', (r) => { r.pessoas['pessoa-1'].assuntos.rosto = 'talvez'; }, /'talvez' não existe/],
    ['pessoa de fora', (r) => { r.pessoas.fulano = r.pessoas['pessoa-1']; }, /não está no lote/],
    ['versão velha', (r) => { r.pessoas['pessoa-1'].versao = 'velha'; }, /da versão velha/],
    ['outro lote', (r) => { r.lote = 'outro'; }, /do lote outro/],
    ['outro formato', (r) => { r.formato = 'x'; }, /formato é "x"/],
    ['campo a mais', (r) => { r.extra = 1; }, /'extra' não existe/],
    ['outro movimento', (r) => { r.movimento = 'x'; }, /julgou o movimento/],
  ])('recusa a resposta torta: %s', (_, plantar, diz) => {
    const r = boa(); plantar(r); expect(() => lerResposta(JSON.stringify(r), dados)).toThrow(diz);
  });
});
