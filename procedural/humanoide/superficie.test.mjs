/* Os contratos defeituosos: cada um é recusado com a camada, o campo e o valor, e as superfícies certas (fechada, aberta, com espessura, com imagem que repete)
 * passam.
 * ---
 * defeito: superfície ou lugar torto aceito, recusa que não diz onde nem o quê, campo do gerador que entra no contrato
 * escopo: [procedural/humanoide/, modulos/movimento/]
 * camada: rapido
 * teto: 10
 * origem: plano do contrato da pessoa, fatia 1, gate 2, e revisão adversária de 2026-12-26
 * prova: procedural/humanoide/superficie.test.mjs, casos "recusa"
 * --- */
import { describe, expect, it } from 'vitest';
import { ESQUELETO, lugar, superficie } from './cilindro.prova.mjs';
import { normaisDosVertices } from './contas.js';
import { validarSuperficie } from './superficie.js';

const inverter = (s) => { s.faces[0] = [s.faces[0][0], s.faces[0][2], s.faces[0][1]]; };
const deslocar = (f) => (s) => { s.vertices = s.vertices.map(f); s.normais = normaisDosVertices(s.vertices, s.faces); };
const comImagem = (s, repete, u) => { s.imagem = { referencia: 'i.png', repete }; s.cantos = s.faces.map(() => [[0, 0], [u, 0], [0, 1]]); };
/* [o defeito, o que se planta, a camada, o campo, o valor que a recusa tem de dizer] */
const DEFEITOS = [
  ['versão futura', (s) => { s.formato = 'modelar.superficie-do-corpo@2'; }, 'superficie', 'formato', 'superficie-do-corpo@2'],
  ['campo do gerador', (s) => { s.aneis = [3]; }, 'superficie', 'aneis', '[3]'],
  ['campo que falta', (s) => { delete s.vincos; }, 'superficie', 'vincos', 'undefined'],
  ['id com caminho', (s) => { s.id = '../../x'; }, 'superficie', 'id', '../../x'],
  ['tipo inventado', (s) => { s.tipo = 'roupa'; }, 'superficie', 'tipo', 'roupa'],
  ['outro esqueleto', (s) => { s.esqueletoSha256 = 'sha256:00'; }, 'superficie', 'esqueletoSha256', 'sha256:00'],
  ['trecho que não sai do pivô', (s) => { s.trechos.a.de = [0, 5, 0]; }, 'superficie', 'trechos.a.de', '[0,5,0]'],
  ['osso sem trecho', (s) => { delete s.trechos.b; }, 'superficie', 'trechos.b', 'undefined'],
  ['frente ao longo do osso', (s) => { s.trechos.a.frente = [0, 1, 0]; }, 'superficie', 'trechos.a.frente', '[0,1,0]'],
  ['vértice sem número', (s) => { s.vertices[3] = [1, null, 2]; }, 'superficie', 'vertices[3]', '[1,null,2]'],
  ['superfície vazia', (s) => { for (const c of ['vertices', 'faces', 'normais', 'pesos', 'zonas']) s[c] = []; }, 'superficie', 'faces', '[]'],
  ['lista de faces com furo', (s) => { delete s.faces[5]; }, 'superficie', 'faces', String(superficie().faces.length)],
  ['face fora da malha', (s) => { s.faces[1] = [0, 1, 9999]; }, 'superficie', 'faces[1]', '9999'],
  ['face do avesso', inverter, 'superficie', 'faces[', ','],
  ['todos os vértices no mesmo ponto', (s) => { s.vertices = s.vertices.map(() => [0, 0, 0]); }, 'superficie', 'faces[0]', ','],
  ['vértice solto', (s) => { s.vertices.push([0, 0, 0]); s.normais.push([0, 1, 0]); s.pesos.push([['a', 1]]); }, 'superficie', 'vertices[256]', '[0,0,0]'],
  ['normais para dentro', (s) => { s.normais = s.normais.map((n) => n.map((x) => -x)); }, 'superficie', 'normais[0]', '-'],
  ['malha inteira do avesso', (s) => { s.faces = s.faces.map(([a, b, c]) => [a, c, b]); s.normais = normaisDosVertices(s.vertices, s.faces); }, 'superficie', 'faces', '-'],
  ['corpo em metros', deslocar((p) => p.map((x) => x / 1000)), 'superficie', 'vertices', '1.'],
  ['corpo de cabeça para baixo', deslocar(([x, y, z]) => [-x, -y, z]), 'superficie', 'vertices', ''],
  ['corpo em partes soltas', (s) => { Object.assign(s, superficie({ vizinho: 250 }), { tipo: 'corpo' }); }, 'superficie', 'tipo', 'corpo'],
  ['pesos que não somam 1', (s) => { s.pesos[2] = [['a', 0.9]]; }, 'superficie', 'pesos[2]', '0.9'],
  ['osso que não existe', (s) => { s.pesos[2] = [['rabo', 1]]; }, 'superficie', 'pesos[2]', 'rabo'],
  ['osso repetido no vértice', (s) => { s.pesos[2] = [['a', 0.5], ['a', 0.5]]; }, 'superficie', 'pesos[2]', '0.5'],
  ['peso com coisa a mais', (s) => { s.pesos[2] = [['a', 1, 'x']]; }, 'superficie', 'pesos[2]', 'x'],
  ['zona a menos', (s) => { s.zonas.pop(); }, 'superficie', 'zonas', String(superficie().zonas.length - 1)],
  ['zona com espaço', (s) => { s.zonas[0] = 'pele '; }, 'superficie', 'zonas[0]', 'pele '],
  ['vinco fora de ângulo', (s) => { s.vincos = s.faces.map(() => 200); }, 'superficie', 'vincos[0]', '200'],
  ['cantos sem imagem', (s) => { s.cantos = s.faces.map(() => [[0, 0], [1, 0], [0, 1]]); }, 'superficie', 'cantos', 'lista'],
  ['canto fora da imagem que não repete', (s) => comImagem(s, false, 1.5), 'superficie', 'cantos[0]', '1.5'],
  ['extras que não é objeto', (s) => { s.extras = [1]; }, 'superficie', 'extras', '[1]'],
  ['lugar em osso que não existe', (s) => { s.lugares[0].osso = 'rabo'; }, 'lugar', 'lugares[0].osso', 'rabo'],
  ['volta fora da faixa', (s) => { s.lugares[0].volta = 400; }, 'lugar', 'lugares[0].volta', '400'],
  ['nome de um lado em osso do outro', (s) => { Object.assign(s.lugares[0], { osso: 'c.E', nome: 'punho.D' }); }, 'lugar', 'lugares[0].nome', 'punho.D'],
  ['lugar repetido', (s) => { s.lugares.push({ ...s.lugares[0] }); }, 'superficie', 'lugares[1].nome', 'gola'],
  ['nenhum lugar', (s) => { s.lugares = []; }, 'superficie', 'lugares', '[]'],
  ['lugar publicado que não responde', (s) => { s.lugares.push(lugar(0, 2.5, 'capacete')); }, 'superficie', 'lugares[1]', 'capacete'],
  ['lugar que cita o anel', (s) => { s.lugares[0].anel = 4; }, 'lugar', 'lugares[0].anel', '4'],
];
const recusaDe = (s) => { try { validarSuperficie(s, ESQUELETO); return null; } catch (e) { return e; } };

describe('a superfície do corpo', () => {
  it('aceita a fechada, a aberta, a peça com espessura, a imagem que repete e os extras', () => {
    expect(recusaDe(superficie())).toBeNull();
    expect(recusaDe(superficie({ aberto: true }))).toBeNull();
    expect(recusaDe(superficie({ raio: 103, avesso: 100 }))).toBeNull();
    const s = superficie(); comImagem(s, true, 3.5); s.extras = { quem: { quiser: [1] } }; expect(recusaDe(s)).toBeNull();
  });
  it.each(DEFEITOS)('recusa %s', (_, plantar, camada, campo, valor) => {
    const s = superficie(); plantar(s); const e = recusaDe(s);
    expect(e?.camada).toBe(camada); expect(e.campo).toContain(campo);
    expect(e.message).toContain(`camada '${camada}', campo '${e.campo}' = `); expect(e.message).toContain(valor);
  });
  it('recusa a beira sem buraco, o buraco que não é beira, a volta ao contrário e o tipo inventado', () => {
    const solta = superficie({ aberto: true }); solta.buracos.pop();
    expect(recusaDe(solta)).toMatchObject({ campo: 'buracos' });
    const falso = superficie(); falso.buracos = [{ nome: 'gola', tipo: 'abertura', lugares: [], vertices: [0, 1, 2] }];
    expect(recusaDe(falso)).toMatchObject({ campo: 'buracos[0].vertices[0]', valor: 0 });
    const contrario = superficie({ aberto: true }); contrario.buracos[0].vertices.reverse();
    expect(recusaDe(contrario)?.message).toContain('ao contrário');
    const tipo = superficie({ aberto: true }); tipo.buracos[0].tipo = 'furo';
    expect(recusaDe(tipo)).toMatchObject({ campo: 'buracos[0].tipo', valor: 'furo' });
  });
});
