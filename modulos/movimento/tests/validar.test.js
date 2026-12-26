/* validar.test.js — o que é recusado sai com o nome do campo ou da referência.
 * ---
 * defeito: campo desconhecido ou referência inexistente aceitos, ou recusados sem o nome
 * escopo: [modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: plano de corpo com ossos e movimento, fatia 2, 2026-12-26
 * prova: modulos/movimento/tests/validar.test.js, caso "clipe: recusa"
 * --- */
import { describe, expect, it } from 'vitest';
import { resolverMovimento, validarClipe, validarEsqueleto, validarMovimento } from '../src/index.js';
import { AGACHAR, ANDAR, CORPO } from './corpo-de-prova.js';

const com = (o, mudar) => { const c = structuredClone(o); mudar(c); return c; };
const { clipe } = resolverMovimento(CORPO, ANDAR);

describe('validação', () => {
  it('aceita o esqueleto, os movimentos e o clipe certos', () => {
    expect(validarEsqueleto(CORPO)).toBe(CORPO);
    expect(validarMovimento(ANDAR, CORPO)).toBe(ANDAR);
    expect(validarMovimento(AGACHAR, CORPO)).toBe(AGACHAR);
    expect(validarClipe(clipe, CORPO)).toBe(clipe);
  });

  it.each([
    ['campo desconhecido', (e) => { e.cor = 1; }, '"cor"'],
    ['pai inexistente', (e) => { e.ossos[1].pai = 'rabo'; }, '"rabo"'],
    ['par que não volta', (e) => { delete e.ossos[4].par; }, '"coxa.D"'],
    ['osso inexistente na cadeia', (e) => { e.cadeias['perna.E'].ossos[2] = 'casco'; }, '"casco"'],
    ['cadeia inexistente no apoio', (e) => { e.apoios['pe.E'].cadeia = 'braco'; }, '"braco"'],
    ['auxiliar de osso inexistente', (e) => { e.ossos[1].auxiliar = { de: 'asa', eixo: [0, 1, 0], giro: 0.5, torcao: 0.5 }; }, "'asa'"],
    ['limite de eixo inexistente', (e) => { e.ossos[1].limites.giro = [0, 1]; }, '"giro"'],
  ])('esqueleto: recusa %s com o nome', (_, mudar, nome) => {
    expect(() => validarEsqueleto(com(CORPO, mudar))).toThrow(nome);
  });

  it.each([
    ['campo desconhecido', ANDAR, (m) => { m.passo = 1; }, '"passo"'],
    ['campo desconhecido no apoio', ANDAR, (m) => { m.apoios['pe.E'].peso = 1; }, '"peso"'],
    ['apoio inexistente', ANDAR, (m) => { m.apoios.mao = m.apoios['pe.D']; }, '"mao"'],
    ['osso inexistente', ANDAR, (m) => { m.giros.asa = { flexao: 1 }; }, '"asa"'],
    ['eixo inexistente', ANDAR, (m) => { m.giros.tronco = { torcao: 1 }; }, '"torcao"'],
    ['osso já resolvido pela cadeia', ANDAR, (m) => { m.giros['canela.E'] = { flexao: 1 }; }, '"canela.E"'],
    ['comanda inexistente', ANDAR, (m) => { m.comanda = ['tentaculo']; }, '"tentaculo"'],
    ['número que não é finito', ANDAR, (m) => { m.velocidade = NaN; }, 'velocidade'],
    ['cadência alta demais', ANDAR, (m) => { m.cadencia = 401; }, 'cadencia'],
    ['cadência baixa demais', ANDAR, (m) => { m.cadencia = 9; }, 'cadencia'],
    ['ponto inexistente', AGACHAR, (m) => { m.poses[0].contatos = [{ apoio: 'pe.E', ponto: 'dedo' }]; }, '"dedo"'],
    ['cadeia inexistente', AGACHAR, (m) => { m.poses[1].cadeias = { asa: { alvo: [0, 0, 0] } }; }, '"asa"'],
    ['pose fora de ordem', AGACHAR, (m) => { m.poses[1].tempo = 2; }, 'não vem depois'],
  ])('movimento: recusa %s com o nome', (_, base, mudar, nome) => {
    expect(() => validarMovimento(com(base, mudar), CORPO)).toThrow(nome);
  });

  it('aceita a cadência nos dois extremos', () => {
    for (const cadencia of [10, 400]) expect(() => validarMovimento({ ...ANDAR, cadencia }, CORPO)).not.toThrow();
  });

  it.each([
    ['campo desconhecido', (c) => { c.autor = 'x'; }, '"autor"'],
    ['campo que falta', (c) => { delete c.eventos; }, '"eventos"'],
    ['osso inexistente', (c) => { c.canais[0].osso = 'asa'; }, 'asa'],
    ['esqueleto de outro', (c) => { c.esqueleto = 'outro'; }, '"outro"'],
    ['tempo que não sobe', (c) => { c.canais[0].tempos = c.canais[0].tempos.map(() => 0); }, 'os tempos sobem'],
    ['rotação sem norma 1', (c) => { c.canais.find((k) => k.caminho === 'rotacao').valores[1] = [0, 0, 0, 2]; }, 'norma'],
    ['emenda aberta', (c) => { c.canais.find((k) => k.caminho === 'rotacao').valores.splice(-1, 1, [0, 0, 0, 1]); }, 'último valor'],
    ['contato em apoio inexistente', (c) => { c.contatos[0].apoio = 'mao'; }, '"mao"'],
  ])('clipe: recusa %s com o nome', (_, mudar, nome) => {
    expect(() => validarClipe(com(clipe, mudar), CORPO)).toThrow(nome);
  });
});
