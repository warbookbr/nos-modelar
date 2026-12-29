/* familias-de-pergunta-antiga.test.js — a leitura da família passa as perguntas pelo validador do crítico, e a lista das dispensadas só diminui.
 * ---
 * defeito: família nova ou a de corpo com pergunta de sim ou não ao crítico, e lista de dispensadas que cresce ou guarda família já corrigida
 * escopo: [src/autoria/, procedural/familias/]
 * camada: rapido
 * teto: 12
 * origem: 124 das 172 perguntas das famílias se respondiam com sim ou não e a leitura não as recusava, 2026-12-29
 * prova: src/autoria/familias-de-pergunta-antiga.test.js, caso "a leitura recusa cada uma das cinco perguntas antigas do corpo, com o campo, e aceita as atuais"
 * --- */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAMILIAS_DE_PERGUNTA_ANTIGA } from './familias-de-pergunta-antiga.js';
import { ErroFamilia, lerFamilia } from './familia.js';
import { lerPergunta } from './perguntas-do-critico.js';

/* Quantas perguntas cada família dispensada tinha fora do validador quando a lista foi escrita. Este registro não ganha
   família nem aumenta número: a família que sai da lista sai daqui também. */
const TETOS = Object.freeze({
  'aparelho-de-caixa': 8,
  'armario': 4,
  'atuador-de-junta': 2,
  'balcao': 5,
  'cabo': 3,
  'cadeira': 6,
  'cadeira-giratoria': 6,
  'cama': 5,
  'carro-lowpoly': 5,
  'cilindro-hidraulico': 7,
  'componente-eletronico': 12,
  'corrente': 1,
  'cremalheira': 2,
  'dobradica': 4,
  'elo-entre-juntas': 4,
  'engrenagem': 3,
  'estante': 3,
  'esteira': 1,
  'estofado': 5,
  'fixador': 4,
  'fuso': 1,
  'gabinete': 2,
  'guia-linear': 1,
  'mesa': 4,
  'mola': 4,
  'movel-de-caixa': 11,
  'perfil-estrutural': 2,
  'polia-e-correia': 4,
  'porta-e-vao': 3,
  'roda-dentada': 1,
  'roda-pneu': 16,
  'rolamento': 1,
  'superficie-aerodinamica': 8,
  'tecido': 5,
  'tubulacao': 4,
});

const RAIZ = new URL('../../procedural/familias/', import.meta.url);
const contrato = (id) => JSON.parse(readFileSync(new URL(`${id}/familia.json`, RAIZ), 'utf8'));
const TODAS = readdirSync(RAIZ).filter((id) => existsSync(new URL(`${id}/familia.json`, RAIZ)));
const fechadas = (id) => Object.values(contrato(id).perguntas).flat().filter((p) => {
  try { lerPergunta(p, id); return false; } catch { return true; }
});

/* O que a lista tem de errado: família que não estava no registro, família sem nada a dispensar e família que piorou. */
const defeitosDaLista = (lista, perguntasFechadas) => lista.flatMap((id) => {
  if (!Object.hasOwn(TETOS, id)) return [`${id}: família nova não entra na lista`];
  const n = perguntasFechadas(id).length;
  if (n === 0) return [`${id}: já passa no validador e sai da lista`];
  return n > TETOS[id] ? [`${id}: ${n} perguntas fora do validador, e o teto é ${TETOS[id]}`] : [];
});

/* As cinco perguntas que a família de corpo tinha, todas de sim ou não. */
const ANTIGAS_DO_CORPO = [
  'O corpo parece uma pessoa de pé, com ombro, cintura, quadril e panturrilha no lugar?',
  'O ombro e o quadril passam do tronco ao membro sem degrau nem buraco?',
  'A cabeça tem frente e lado que se distinguem, com queixo, nariz, olhos, boca e orelhas no lugar?',
  'O cabelo tem mechas e contorno, sem parecer um capacete?',
  'De perto, a mão tem os quatro dedos separados e o polegar para a frente, e nenhum parece colado no outro?',
];

describe('a lista das famílias de pergunta antiga', () => {
  it('só tem família do registro, que existe e ainda tem pergunta fora do validador', () => {
    expect(FAMILIAS_DE_PERGUNTA_ANTIGA.filter((id) => !TODAS.includes(id))).toEqual([]);
    expect(defeitosDaLista(FAMILIAS_DE_PERGUNTA_ANTIGA, fechadas)).toEqual([]);
    expect(new Set(FAMILIAS_DE_PERGUNTA_ANTIGA).size).toBe(FAMILIAS_DE_PERGUNTA_ANTIGA.length);
    expect(Object.keys(TETOS).filter((id) => !FAMILIAS_DE_PERGUNTA_ANTIGA.includes(id))).toEqual([]);
  });

  it('defeito plantado: acusa a família nova, a que já passa e a que ganhou pergunta fechada', () => {
    expect(defeitosDaLista(['familia-inventada'], () => ['A porta está presa?'])[0]).toMatch(/não entra/);
    expect(defeitosDaLista(['roda-pneu'], () => [])[0]).toMatch(/sai da lista/);
    expect(defeitosDaLista(['fuso'], () => Array(TETOS.fuso + 1).fill('x'))[0]).toMatch(/o teto é/);
  });

  it('toda família fora da lista passa as perguntas pelo validador, a de corpo entre elas', () => {
    const fora = TODAS.filter((id) => !FAMILIAS_DE_PERGUNTA_ANTIGA.includes(id));
    expect(fora).toContain('corpo');
    for (const id of fora) expect(fechadas(id), id).toEqual([]);
  });

  it('a leitura recusa cada uma das cinco perguntas antigas do corpo, com o campo, e aceita as atuais', () => {
    expect(() => lerFamilia(contrato('corpo'))).not.toThrow();
    for (const pergunta of ANTIGAS_DO_CORPO) {
      const familia = contrato('corpo');
      familia.perguntas = { corpo: [pergunta] };
      let erro;
      try { lerFamilia(familia); } catch (e) { erro = e; }
      expect(erro, pergunta).toBeInstanceOf(ErroFamilia);
      expect(erro.campo).toBe('perguntas.corpo[0]');
      expect(erro.message).toMatch(/sim ou não/);
    }
  });

  it('a família dispensada é lida com as perguntas como estão, e a mesma família com outro nome é recusada', () => {
    const antiga = contrato(FAMILIAS_DE_PERGUNTA_ANTIGA[0]);
    expect(Object.values(lerFamilia(antiga).perguntas).flat().sort()).toEqual(Object.values(antiga.perguntas).flat().map((p) => p.trim()).sort());
    expect(() => lerFamilia({ ...antiga, id: 'familia-inventada' })).toThrow(ErroFamilia);
  });
});
