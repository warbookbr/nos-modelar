/* Os cinco movimentos de poses do robô (virar, agachar, pegar, medir e desligar) no primeiro robô: as medidas do módulo, a repartição e as da família, o perfil do motor e a virada,
 * que acaba no parado girado. Os defeitos plantados de cada medida estão em medidas.test.mjs, e o robô pesado, em pesado.test.mjs.
 * ---
 * defeito: movimento que passa do curso, tira o peso dos pés, solta ou atravessa o que segura, não ergue o medidor, ou acaba numa postura de onde o clipe seguinte salta
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a fatia 2 do plano do robô humanoide, 2026-12-29
 * prova: procedural/familias/corpo-robo/movimentos.test.mjs, caso "a virada acaba no parado girado, e sem o último passo não acaba"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { distancia, giroNoEixo } from '../../../modulos/movimento/src/vetor.js';
import { acoesDoRobo } from './acoes.js';
import { medirMovimento } from './medidas.js';
import { perfil } from './linha-do-tempo.js';
import { montarRobo, resolverNoRobo } from './robo.js';
import { GIRO, virar } from './virar.js';

const primeiro = JSON.parse(readFileSync(new URL('./fichas/primeiro.json', import.meta.url), 'utf8'));
const robo = montarRobo(primeiro), { controle, motores } = robo;
const mov = (id) => robo.movimentos.find((m) => m.id === id);
const resolver = ({ movimento, ...resto }) => Object.assign(resolverNoRobo(controle, motores, movimento), resto);
const ACOES = acoesDoRobo(primeiro).map((a) => a.movimento.id);

describe('os cinco movimentos', () => {
  it('passam nas medidas do módulo, na repartição e nas da família', () => {
    expect(ACOES).toEqual(['virar', 'agachar', 'pegar', 'medir', 'desligar']);
    for (const id of ACOES) {
      const m = mov(id), onde = id;
      expect(m.medidas.recusas, onde).toEqual([]); expect(m.medidasDosMotores.recusas, onde).toEqual([]); expect(m.reparticao.recusas, onde).toEqual([]); expect(m.reparticao.avisos, onde).toEqual([]);
      expect(medirMovimento(robo, m).recusas, onde).toEqual([]);
    }
  });

  it('o perfil do motor parte de 0, chega a 1 sem voltar e freia mais curto do que acelera', () => {
    const p = Array.from({ length: 101 }, (_, i) => perfil(i / 100));
    expect(p[0]).toBe(0); expect(p[100]).toBe(1);
    for (let i = 1; i <= 100; i += 1) expect(p[i]).toBeGreaterThanOrEqual(p[i - 1]);
    expect(perfil(0.12)).toBeLessThan(1 - perfil(0.88));
  });

  it('a virada acaba no parado girado, e sem o último passo não acaba', () => {
    const prep = prepararEsqueleto(motores), parado = lerClipe(prep, mov('parado').clipe).corpo(0), q = giroNoEixo([0, 1, 0], (GIRO * Math.PI) / 180);
    const girado = cinematicaDireta(prep, (() => { const p = lerClipe(prep, mov('parado').clipe).postura(0); p.giros[prep.raiz] = q; return p; })());
    const fim = (m) => lerClipe(prep, m.clipe).corpo(m.clipe.duracao).posicoes;
    const erro = (m) => Math.max(...fim(m).map((p, i) => distancia(p, girado.posicoes[i]) * 1000));
    expect(parado.posicoes).toHaveLength(24);
    expect(erro(mov('virar'))).toBeLessThan(0.5);
    const curta = virar(primeiro);
    curta.movimento.poses = curta.movimento.poses.filter((p) => p.tempo <= 1.5);
    curta.movimento.eventos = [];
    expect(erro(resolver(curta))).toBeGreaterThan(50);
    expect(mov('virar').clipe.eventos).toEqual([{ nome: 'girou:45', tempo: 3 }]);
  });
});
