/* Os contratos defeituosos: cada um é recusado com a camada, o campo e o valor, e a superfície certa, fechada ou com buracos nomeados, passa.
 * ---
 * defeito: superfície ou lugar torto aceito, recusa que não diz onde nem o quê, campo do gerador que entra no contrato
 * escopo: [procedural/humanoide/]
 * camada: rapido
 * teto: 10
 * origem: plano do contrato da pessoa, fatia 1, gate 2, 2026-12-26
 * prova: procedural/humanoide/superficie.test.mjs, casos "recusa"
 * --- */
import { describe, expect, it } from 'vitest';
import { ESQUELETO, superficie } from './cilindro.prova.mjs';
import { validarSuperficie } from './superficie.js';

const inverter = (s) => { s.faces[0] = [s.faces[0][0], s.faces[0][2], s.faces[0][1]]; };
/* [o defeito, o que se planta, a camada, o campo, o valor que a recusa tem de dizer] */
const DEFEITOS = [
  ['versão futura', (s) => { s.formato = 'modelar.superficie-do-corpo@2'; }, 'superficie', 'formato', 'superficie-do-corpo@2'],
  ['campo do gerador', (s) => { s.aneis = [3]; }, 'superficie', 'aneis', '[3]'],
  ['campo que falta', (s) => { delete s.folga; }, 'superficie', 'folga', 'undefined'],
  ['outro esqueleto', (s) => { s.esqueletoSha256 = 'sha256:00'; }, 'superficie', 'esqueletoSha256', 'sha256:00'],
  ['vértice sem número', (s) => { s.vertices[3] = [1, null, 2]; }, 'superficie', 'vertices[3]', '[1,null,2]'],
  ['face fora da malha', (s) => { s.faces[1] = [0, 1, 9999]; }, 'superficie', 'faces[1]', '9999'],
  ['face do avesso', inverter, 'superficie', 'faces[', ','],
  ['pesos que não somam 1', (s) => { s.pesos[2] = [['a', 0.9]]; }, 'superficie', 'pesos[2]', '0.9'],
  ['osso que não existe', (s) => { s.pesos[2] = [['rabo', 1]]; }, 'superficie', 'pesos[2]', 'rabo'],
  ['zona a menos', (s) => { s.zonas.pop(); }, 'superficie', 'zonas', String(superficie().zonas.length - 1)],
  ['canto fora da imagem', (s) => { s.cantos = s.faces.map(() => [[0, 0], [1.5, 0], [0, 1]]); }, 'superficie', 'cantos[0]', '1.5'],
  ['folga negativa', (s) => { s.folga[0] = -2; }, 'superficie', 'folga[0]', '-2'],
  ['lugar em osso que não existe', (s) => { s.lugares[0].osso = 'rabo'; }, 'lugar', 'lugares[0].osso', 'rabo'],
  ['volta fora da faixa', (s) => { s.lugares[0].volta = 400; }, 'lugar', 'lugares[0].volta', '400'],
  ['lugar repetido', (s) => { s.lugares.push({ ...s.lugares[0] }); }, 'superficie', 'lugares[1].nome', 'gola'],
  ['lugar que cita o anel', (s) => { s.lugares[0].anel = 4; }, 'lugar', 'lugares[0].anel', '4'],
];
const recusaDe = (s) => { try { validarSuperficie(s, ESQUELETO); return null; } catch (e) { return e; } };

describe('a superfície do corpo', () => {
  it('aceita a fechada e a aberta com os dois buracos nomeados', () => {
    expect(recusaDe(superficie())).toBeNull();
    expect(recusaDe(superficie({ aberto: true }))).toBeNull();
  });
  it.each(DEFEITOS)('recusa %s', (_, plantar, camada, campo, valor) => {
    const s = superficie(); plantar(s); const e = recusaDe(s);
    expect(e?.camada).toBe(camada); expect(e.campo).toContain(campo);
    expect(e.message).toContain(`camada '${camada}', campo '${e.campo}' = `); expect(e.message).toContain(valor);
  });
  it('recusa a beira aberta sem buraco e o buraco que não é beira', () => {
    const solta = superficie({ aberto: true }); solta.buracos.pop();
    expect(recusaDe(solta)).toMatchObject({ campo: 'buracos' });
    const falso = superficie(); falso.buracos = [{ nome: 'gola', vertices: [0, 1, 2] }];
    expect(recusaDe(falso)).toMatchObject({ campo: 'buracos[0].vertices[0]', valor: 0 });
  });
});
