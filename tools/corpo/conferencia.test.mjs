/* conferencia.test.mjs — a conferência completa do corpo acusa, no corpo reprovado em 2026-12-29, o degrau no braço, as quedas, os triângulos de longe e os três ossos por
 * ponto; o movimento novo da biblioteca entra sem editar lista; as fichas salvas seguem sem recusa, com as quedas à parte; e o gerador recusa com o nome a opção e o
 * campo errados.
 * ---
 * defeito: conferência que deixa movimento, versão ou tamanho de fora, queda que muda o resultado da ficha, ou gerador que ignora calado um nome ou um número errado
 * escopo: [tools/corpo/, procedural/familias/corpo/]
 * camada: lento
 * teto: 240
 * origem: corpo reprovado em 2026-12-29, que passava por "0 recusas" sem as quedas e sem contar triângulo e osso; fatia 10 do plano de corpo por nível, ferramenta 2
 * prova: tools/corpo/conferencia.test.mjs, caso "acusa no corpo reprovado o degrau, as quedas, os 2.136 triângulos de longe e os três ossos por ponto"
 * --- */
import { describe, expect, it } from 'vitest';
import { acabaNoChao, conferirVersoes, medirTamanho } from '../../procedural/familias/corpo/conferencia.js';
import { ESQUELETO_DO_CORPO, corpo } from '../../procedural/familias/corpo/corpo.js';
import { corpoDoPerfil, corpoRigidoDoPerfil } from '../../procedural/familias/corpo/cabeca-no-corpo.js';
import { malhaDaFicha } from '../../procedural/familias/corpo/ficha.js';
import { PERFIS } from '../../procedural/familias/corpo/perfis.js';
import { corpoContinuo, corpoRigido } from '../../procedural/familias/corpo/tubos.js';
import { prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { GRUPOS } from '../../procedural/movimentos/index.js';
import { clipesDoCorpo, foraDoCorpo } from './biblioteca.mjs';
import { lerVersao } from './comparacao.mjs';
import { candidatosNaoMedidos, cobertura, quedasAParte } from './conferencia.mjs';
import { conferirSalvas, lerSalva, nomesSalvos } from './fichas.mjs';

const REPROVADO = 'docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado/malhas.json.gz';
const prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
const ids = () => clipesDoCorpo().map((r) => r.clipe.id);

describe('a conferência completa do corpo', () => {
  it('mede todo movimento do corpo que a biblioteca tem, e o novo entra sem editar lista', () => {
    const doCorpo = GRUPOS.filter((g) => g.esqueleto === ESQUELETO_DO_CORPO.id), antes = ids();
    expect(antes).toEqual(doCorpo.flatMap((g) => g.variantes.map((v) => v.movimento.id)));
    expect(foraDoCorpo().map(([id]) => id)).toEqual(GRUPOS.filter((g) => g.esqueleto !== ESQUELETO_DO_CORPO.id).flatMap((g) => g.variantes.map((v) => v.movimento.id)));
    const molde = doCorpo[0]; GRUPOS.push({ ...molde, id: 'plantado', variantes: [{ ...molde.variantes[0], movimento: { ...molde.variantes[0].movimento, id: 'plantado' } }] });
    try { expect(ids()).toEqual([...antes, 'plantado']); } finally { GRUPOS.pop(); }
  });

  it('acusa no corpo reprovado o degrau, as quedas, os 2.136 triângulos de longe e os três ossos por ponto', () => {
    const { malhas } = lerVersao(`${REPROVADO}#forte`), clipes = clipesDoCorpo().map((r) => r.clipe);
    const c = conferirVersoes(Object.entries(malhas).map(([nome, malha]) => ({ nome, detalhe: nome, malha })), prep, { clipes, pele: true }); const [perto, longe] = c.versoes;
    for (const v of c.versoes) {
      expect(v.recusas.join('\n'), v.nome).toMatch(/correr-a, braco\.E a 4\d% do comprimento: pele dobrada sobre si/);
      expect(v.recusas.join('\n'), v.nome).toMatch(/\d+ pontos com até 3 ossos, acima de 2 por ponto/);
      expect(v.aParte.join('\n'), v.nome).toMatch(/queda-a, braco\.D a \d+% do comprimento: pele dobrada/); expect(v.recusas.join('\n'), v.nome).not.toMatch(/queda-/);
    }
    expect(longe.recusas).toContain('2136 triângulos, acima de 2000'); expect([perto.triangulos, longe.triangulos]).toEqual([3244, 2136]); expect(perto.recusas.join('\n')).not.toMatch(/triângulos/);
    /* as quedas saem da geometria: são as que acabam no chão, e nenhuma outra */
    expect(c.quedas).toEqual(GRUPOS.find((g) => g.id === 'queda').variantes.map((v) => v.movimento.id));
    const t = cobertura(c); expect(t).toMatch(/17 poses e \d+ movimentos/); expect(t).toMatch(/quadril: é a raiz/); expect(t).toMatch(/meio-braco\.E: é osso auxiliar/); expect(t).toMatch(/quatro-apoios: é do esqueleto/); expect(quedasAParte(longe.aParte)).toMatch(/não mudam o resultado/);
  }, 240000);

  it('diz que o movimento candidato ficou fora, e que há osso sem medida ao longo do comprimento', () => {
    const molde = clipesDoCorpo().find((r) => !r.clipe.repete).clipe.id;
    const ajustes = { adotados: {}, candidatos: { [molde]: { volta: { de: 0.64, duracao: 1.2 } } } };
    expect(candidatosNaoMedidos({ ajustes: { adotados: {}, candidatos: {} } })).toEqual([]);
    expect(candidatosNaoMedidos({ ajustes }).map(([nome]) => nome)).toEqual([`${molde} (candidato)`]);
    const c = conferirVersoes([{ nome: 'perto', detalhe: 'perto', malha: malhaDaFicha(lerSalva('pessoa-1')) }], prep), t = cobertura(c, { ajustes });
    expect(t).toContain(`${molde} (candidato): movimento candidato`);
    const semAoLongo = c.versoes[0].juntas.semAoLongo; expect(semAoLongo).toEqual(expect.arrayContaining(['torax', 'pescoco', 'mao.E', 'pe.E'])); expect(semAoLongo).not.toContain('braco.E');
    expect(t).toMatch(/não medido:[\s\S]*torax[^\n]*: sem a dobra e a largura ao longo do comprimento/);
  }, 120000);

  it('o movimento que já começa baixo não é queda, e as recusas dele contam', () => {
    const golpe = clipesDoCorpo().map((r) => r.clipe).find((c) => c.id === 'golpe-a'), baixo = structuredClone(golpe), bacia = baixo.canais.find((c) => c.caminho === 'translacao');
    bacia.valores = bacia.valores.map((p) => (Array.isArray(p) ? [p[0], p[1] - 0.8, p[2]] : p)); if (!Array.isArray(bacia.valores[0])) bacia.valores = bacia.valores.map((x, i) => (i % 3 === 1 ? x - 0.8 : x));
    const reprovado = lerVersao(`${REPROVADO}#magro`).malhas.perto, ver = (clipe) => conferirVersoes([{ nome: 'perto', detalhe: 'perto', malha: reprovado }], prep, { clipes: [clipe] });
    expect(acabaNoChao(prep, golpe)).toBe(false); const v = ver(baixo); expect(v.quedas).toEqual([]);
    expect(v.versoes[0].recusas.filter((r) => r.startsWith('golpe-a'))).toEqual(ver(golpe).versoes[0].recusas.filter((r) => r.startsWith('golpe-a')));
  }, 60000);

  it('diz por que a junta e a versão ficaram sem medir', () => {
    const malha = malhaDaFicha(lerSalva('pessoa-1')), semPe = { ...malha, aneis: malha.aneis.filter((a) => a.tubo !== 'perna') };
    const c = conferirVersoes([{ nome: 'perto', detalhe: 'perto', malha: semPe }, { nome: 'rigido', detalhe: 'perto', rigida: true, malha }, { nome: 'longe', detalhe: 'longe', erro: 'não gerou' }], prep);
    const t = cobertura(c); expect(t).toMatch(/canela\.E.*: não tem anel/); expect(t).toMatch(/rigido: em partes/); expect(t).toMatch(/longe: a malha não saiu/); expect(c.versoes[2].recusas).toEqual(['não gerou']);
  });

  it('o tamanho no teto passa, e um triângulo ou um osso a mais não', () => {
    const malha = (faces, ossos) => ({ faces: Array(faces).fill([0, 1, 2]), pesos: [new Map(Array.from({ length: ossos }, (_, i) => [`o${i}`, 1 / ossos]))] });
    expect(medirTamanho(malha(3500, 2), 'perto').recusas).toEqual([]); expect(medirTamanho(malha(2000, 2), 'longe').recusas).toEqual([]);
    expect(medirTamanho(malha(3501, 2), 'perto').recusas).toEqual(['3501 triângulos, acima de 3500']); expect(medirTamanho(malha(2001, 3), 'longe').recusas).toEqual(['2001 triângulos, acima de 2000', '1 pontos com até 3 ossos, acima de 2 por ponto']);
  });

  /* uma por caso: as quatro juntas passavam do tempo na máquina mais lenta do CI */
  it.each(nomesSalvos())('a ficha salva %s segue sem recusa, com as quedas à parte', (nome) => {
    const [x, ...mais] = conferirSalvas(undefined, [nome]); expect(mais).toEqual([]); expect(x.recusa).toBeNull();
    expect(x.aParte.join('\n'), x.nome).toMatch(/queda-a/); expect(x.conferencia.versoes.map((v) => v.nome)).toEqual(['perto', 'longe', 'rigido', 'rigido-longe']);
  }, 240000);
  it('há ficha salva para conferir', () => { expect(nomesSalvos().length).toBeGreaterThanOrEqual(4); });
});

describe('o gerador recusa com o nome o que não serve', () => {
  const perfil = () => structuredClone(PERFIS.neutro);
  const com = (muda) => () => { const p = perfil(); muda(p, p.tubos.find((t) => t.id === 'braco')); return corpoDoPerfil(p, ESQUELETO_DO_CORPO, { detalhe: 'longe' }); };

  it('a opção de nome errado ou de número inválido', () => {
    const E = ESQUELETO_DO_CORPO, pedido = { corpo: 'neutro', nivel: 1, transicao: 1, ossosPorVertice: 2 };
    for (const [faz, diz] of [
      [() => corpo({ ...pedido, ossos: 2 }), /a opção 'ossos' não existe/], [() => corpo({ ...pedido, transicao: Number.NaN }), /transicao é NaN/], [() => corpo({ ...pedido, ossosPorVertice: 9 }), /ossosPorVertice é 9/],
      [() => corpoDoPerfil(PERFIS.neutro, E, { transisao: 1 }), /a opção 'transisao' não existe/], [() => corpoDoPerfil(PERFIS.neutro, E, { detalhe: 'medio' }), /detalhe é "medio"/], [() => corpoDoPerfil(PERFIS.neutro, E, { suaviza: -1 }), /suaviza é -1/],
      [() => corpoDoPerfil(PERFIS.neutro, E, { troca: { meio: 5 } }), /troca\.meio/], [() => corpoRigidoDoPerfil(PERFIS.neutro, E, { lados: 6 }), /a opção 'lados' não existe/],
      [() => corpoContinuo(PERFIS.neutro, E, { ossos: 2 }), /a opção 'ossos' não existe/], [() => corpoRigido(PERFIS.neutro, E, { ladosRigidos: 2 }), /ladosRigidos é 2/],
      [() => malhaDaFicha(lerSalva('pessoa-1'), { transicao: -1 }), /^ficha: transicao é -1/], [() => malhaDaFicha(lerSalva('pessoa-1'), { nivel: 0, detalhes: 'longe' }), /a opção 'detalhes' não existe/], [() => malhaDaFicha(lerSalva('pessoa-1'), { nivel: 2 }), /o nível 2 não existe/],
    ]) expect(faz, String(diz)).toThrow(diz);
  });

  it('o campo de nome errado, o número inválido e o peso que não soma 1', () => {
    const solta = (b) => b.secoes.find((s) => s.pesos);
    expect(com(() => {})).not.toThrow();
    for (const [muda, diz] of [
      [(p, b) => { solta(b).pesos = { 'braco.E': 0.9, 'antebraco.E': 0.5 }; }, /do tubo 'braco' tem pesos que somam 1\.4/], [(p, b) => { solta(b).pesos = { 'braco.E': Number.NaN }; }, /dá peso NaN/], [(p, b) => { solta(b).pesos = { asa: 1 }; }, /ao osso 'asa'/],
      [(p, b) => { b.secoes[1].largra = 40; }, /a seção 1 do tubo 'braco' tem 'largra'/], [(p, b) => { b.secoes[1].sobe = Number.NaN; }, /tem sobe NaN/], [(p, b) => { b.secoes[1].desloca = [1]; }, /tem desloca \[1\]/],
      [(p, b) => { b.ladoss = 8; }, /o tubo 'braco' tem 'ladoss'/], [(p, b) => { b.inicio.janella = {}; }, /tem 'janella'/], [(p, b) => { b.inicio.janela.cava = 1; }, /tem 'cava'/], [(p) => { p.dobra = {}; }, /o perfil tem 'dobra'/],
    ]) expect(com(muda), String(diz)).toThrow(diz);
  });
});
