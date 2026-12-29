/* A família `corpo-robo`: a ficha e as recusas dela, os 24 ossos e os blocos que saem só da ficha, o parado e os dois andares nos dois robôs, e a repartição do giro em motores
 * com os dois defeitos do ensaio plantados: o tornozelo com a ordem dos eixos trocada e a virada com o joelho preso ao rumo da bacia.
 * ---
 * defeito: ficha fora da faixa aceita sem recusa, posição que não sai da ficha, nome do robô mudando a malha, giro que os motores não explicam e passa, motor acima de 500 graus por segundo sem aviso
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: os dois ensaios descartáveis do plano do robô humanoide, 2026-12-29
 * prova: procedural/familias/corpo-robo/corpo-robo.test.mjs, caso "o tornozelo com a ordem trocada passa nas medidas de hoje e a conferência recusa"
 * --- */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lerClipe, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { medirClipe } from '../../../modulos/movimento/src/medidas.js';
import { validarEsqueleto } from '../../../modulos/movimento/src/validar.js';
import { blocosDaFicha } from './blocos.js';
import { esqueletoDeControle, esqueletoDeMotores } from './esqueleto.js';
import { ErroDeFicha, lerFicha } from './ficha.js';
import { andar } from './movimentos.js';
import { conferirReparticao } from './reparticao.js';
import { montarRobo, resolverNoRobo } from './robo.js';

const ficha = (nome) => JSON.parse(readFileSync(new URL(`./fichas/${nome}.json`, import.meta.url), 'utf8'));
const primeiro = ficha('primeiro'), pesado = ficha('pesado');
const robos = { primeiro: montarRobo(primeiro), pesado: montarRobo(pesado) };
const { controle, motores } = robos.primeiro;
const sha = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');

describe('a ficha', () => {
  it('recusa o que passa da faixa dizendo o campo, o número e o que é aceito', () => {
    const casos = [
      [{ altura: 1100 }, /"altura" é 1100; aceito de 1150 a 1850/],
      [{ coxa: 360, canela: 360 }, /"coxa \+ canela" é 720; aceito de 572 a 663 \(44% a 51% da altura de 1300\)/],
      [{ coxa: 350, canela: 270 }, /diferem mais de 20%/],
      [{ alturaDoOmbro: 1100 }, /"alturaDoOmbro" é 1100; aceito de 962 a 1066/],
      [{ distanciaEntreQuadris: 120 }, /"distanciaEntreQuadris" é 120; aceito de 147.4 a 241.2/],
      [{ palmaAoEixo: 18 }, /"palmaAoEixo" é 18; aceito de 31.5 a 50/],
      [{ larguraTotal: 377, meiaLarguraEntreOmbros: 180 }, /meia largura ao braço/],
      [{ motorMedio: { diametro: 112, espessura: 46 } }, /o disco do tornozelo não cabe/],
      [{ limites: { ...primeiro.limites, canela: [0, 170] } }, /"limites.canela\[1\]" é 170; aceito de 0 a 135/],
      [{ limites: { ...primeiro.limites, pe: [5, 20] } }, /"limites.pe\[0\]" é 5/],
      [{ enfeite: 1 }, /campo desconhecido "enfeite"/],
      [{ altura: undefined }, /falta "altura"/],
      [{ coxa: '305' }, /"coxa" deve ser um número/],
    ];
    for (const [troca, mensagem] of casos) {
      expect(() => lerFicha({ ...primeiro, ...troca })).toThrow(mensagem);
      expect(() => lerFicha({ ...primeiro, ...troca })).toThrow(ErroDeFicha);
    }
    expect(lerFicha(primeiro)).toBe(primeiro); expect(lerFicha(pesado)).toBe(pesado);
  });
});

describe('o que sai da ficha', () => {
  it('são 24 ossos, um eixo por motor, nas posições da tabela', () => {
    expect(controle.ossos).toHaveLength(14); expect(motores.ossos).toHaveLength(24);
    for (const o of motores.ossos.slice(1)) expect(Object.keys(o.eixos), o.nome).toHaveLength(1);
    const pivo = (n) => motores.ossos.find((o) => o.nome === n).pivo.map((v) => Math.round(v * 1000));
    for (const [nome, x, y] of [['bacia', 0, 670], ['tronco', 0, 770], ['quadril-inclinar.E', 80, 670], ['coxa.E', 80, 670], ['canela.E', 80, 365], ['tornozelo.E', 80, 60], ['pe.E', 80, 60],
      ['ombro-inclinar.E', 175, 980], ['braco.E', 175, 980], ['antebraco.E', 175, 745], ['mao.E', 175, 525], ['mao.D', -175, 525]]) expect(pivo(nome), nome).toEqual([x, y, 0]);
    expect(motores.ossos.find((o) => o.nome === 'quadril-abrir.E').pai).toBe('quadril-inclinar.E');
    expect(validarEsqueleto(motores)).toBe(motores);
  });

  it('há um disco por motor, no eixo e no ponto da junta, e cada peça num osso só, até o alto da ficha', () => {
    for (const robo of Object.values(robos)) {
      const discos = robo.blocos.filter((p) => p.motor);
      expect(discos.map((p) => p.motor.osso).sort()).toEqual(robo.motores.ossos.slice(1).map((o) => o.nome).sort());
      for (const p of discos) {
        const osso = robo.motores.ossos.find((o) => o.nome === p.motor.osso), fora = [0, 1, 2].filter((e) => e !== p.motor.eixo && Math.abs(p.motor.centro[e] - osso.pivo[e] * 1000) > 1e-6);
        /* o disco sai do ponto só ao longo do próprio eixo; atrás ou embaixo dele, a junta se desloca numa direção, e a da cintura e a do punho ficam no próprio eixo */
        expect(fora.length, p.nome).toBeLessThanOrEqual(1);
        expect(p.osso, p.nome).toBe(osso.pai);
      }
      const V = robo.blocos.flatMap((p) => p.vertices);
      expect(Math.max(...V.map((v) => v[1]))).toBe(robo.ficha.altura);
      expect(Math.min(...V.map((v) => v[1]))).toBe(0);
    }
  });

  it('o nome não entra na malha, e a mesma ficha dá os mesmos bytes', () => {
    const outra = { ...primeiro, nome: 'outro nome' };
    expect(sha(blocosDaFicha(outra, esqueletoDeMotores(outra)))).toBe(sha(robos.primeiro.blocos));
    expect(sha(montarRobo(primeiro).movimentos.map((m) => m.clipe))).toBe(sha(robos.primeiro.movimentos.map((m) => m.clipe)));
  });
});

describe('o parado e o andar', () => {
  it('nos dois robôs, sem recusa de pé, de limite de junta nem de repartição', () => {
    for (const [nome, robo] of Object.entries(robos)) for (const m of robo.movimentos.slice(0, 3)) {
      const onde = `${nome} ${m.id}`;
      expect(m.medidas.recusas, onde).toEqual([]); expect(m.medidasDosMotores.recusas, onde).toEqual([]); expect(m.reparticao.recusas, onde).toEqual([]); expect(m.reparticao.avisos, onde).toEqual([]);
    }
    const joelho = (robo, id) => { const j = robo.movimentos.find((m) => m.id === id).reparticao.motores['canela.E/dobrar']; return [Math.round(j.min), Math.round(j.max)]; };
    expect(joelho(robos.primeiro, 'parado')).toEqual([17, 17]);
    expect(joelho(robos.primeiro, 'andar')).toEqual([29, 69]);
    expect(joelho(robos.primeiro, 'andar-lento')).toEqual([24, 63]);
  });

  it('o braço vai à frente com a perna do outro lado', () => {
    const m = robos.primeiro.movimentos.find((x) => x.id === 'andar'), prep = prepararEsqueleto(motores), corpo = lerClipe(prep, m.clipe).corpo(0);
    const z = (osso) => corpo.posicoes[prep.indice.get(osso)][2];
    expect(z('pe.E')).toBeGreaterThan(z('pe.D'));
    expect(z('mao.D')).toBeGreaterThan(z('mao.E'));
  });

  it('a bacia alta demais e o pé alto demais põem o joelho acima de 500 graus por segundo, e a conferência avisa', () => {
    const ruim = resolverNoRobo(controle, motores, andar(primeiro, 'andar', { abaixo: 35 / 610, peSobe: 70 / 610 }));
    expect(ruim.reparticao.avisos.map((a) => a.junta)).toContain('canela.E/dobrar');
  });
});

describe('a repartição em motores', () => {
  it('o tornozelo com a ordem trocada passa nas medidas de hoje e a conferência recusa', () => {
    const trocado = structuredClone(motores);
    for (const L of ['E', 'D']) {
      const [a, b] = ['tornozelo', 'pe'].map((n) => trocado.ossos.find((o) => o.nome === `${n}.${L}`));
      [a.eixos, b.eixos] = [b.eixos, a.eixos]; [a.limites, b.limites] = [b.limites, a.limites];
    }
    const r = resolverNoRobo(controle, validarEsqueleto(trocado), andar(primeiro));
    expect(r.medidasDosMotores.recusas).toEqual([]);
    expect(r.reparticao.recusas).toEqual(['foraDoEixo', 'lugar']);
    expect(r.reparticao.foraDoEixo.valor).toBeGreaterThan(0.5);
    expect(r.reparticao.lugar.valor).toBeGreaterThan(1);
  });

  it('o clipe dos motores que não é o do controle é recusado pelo lugar', () => {
    const [m] = robos.primeiro.movimentos, errado = robos.primeiro.movimentos[1].clipe;
    expect(conferirReparticao(controle, motores, m.controle, errado).recusas).toContain('lugar');
  });

  /* virar 45 graus em dois passos; `segue` leva a dobra do joelho ao rumo do pé, e sem isso ela fica no rumo da bacia */
  function virar(segue) {
    const gira = (g, [x, y, z]) => { const a = (g * Math.PI) / 180; return [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)]; };
    const perna = (L, g, alto = 0) => [`perna.${L}`, { alvo: gira(g, [L === 'E' ? 0.08 : -0.08, 0.06 + alto, 0]), orientacao: [0, g, 0], ...(segue ? { dobra: gira(g, [0, 0, 1]) } : {}) }];
    const pose = (tempo, rumo, pes, E, D) => ({ tempo, contatos: pes.flatMap((L) => ['ponta', 'calcanhar'].map((ponto) => ({ apoio: `pe.${L}`, ponto }))), corpo: { posicao: [0, -0.06, 0], giro: { torcao: rumo } }, cadeias: Object.fromEntries([E, D]) });
    return { formato: 'modelar.movimento@1', id: 'virar', tipo: 'poses', repete: false, poses: [
      pose(0, 0, ['D'], perna('E', 0), perna('D', 0)),
      pose(0.5, 12, ['D'], perna('E', 25, 0.05), perna('D', 0)),
      pose(1, 22, ['E', 'D'], perna('E', 45), perna('D', 0)),
      pose(1.01, 22, ['E'], perna('E', 45), perna('D', 0)),
      pose(1.5, 34, ['E'], perna('E', 45), perna('D', 25, 0.05)),
      pose(2, 45, ['E', 'D'], perna('E', 45), perna('D', 45)),
    ] };
  }
  it('a virada com o joelho preso ao rumo da bacia é recusada, e com ele seguindo o pé passa', () => {
    const bom = resolverNoRobo(controle, motores, virar(true)), ruim = resolverNoRobo(controle, motores, virar(false));
    expect(bom.reparticao.recusas).toEqual([]);
    expect(ruim.reparticao.recusas).toEqual(['foraDoEixo', 'lugar']);
    expect(ruim.reparticao.foraDoEixo.valor).toBeGreaterThan(10);
    expect(ruim.reparticao.lugar.valor).toBeGreaterThan(20);
    /* os dois esqueletos medem os pés do mesmo jeito */
    expect(medirClipe(controle, bom.controle).recusas).toEqual([]);
  });

  it('o esqueleto de controle sai da mesma ficha que o de motores', () => {
    expect(esqueletoDeControle(pesado).ossos.map((o) => o.nome)).toEqual(controle.ossos.map((o) => o.nome));
    expect(robos.pesado.motores.ossos.map((o) => o.nome)).toEqual(motores.ossos.map((o) => o.nome));
  });
});
