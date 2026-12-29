/* veredito.test.mjs — o veredito do júri: as notas seguem a letra pelas duas ordens, o desvio da âncora é descontado, o corpo novo que ficou abaixo do anterior sai com
 * código 1, e o registro não duplica. O defeito plantado é a versão nova um ponto abaixo da anterior.
 * ---
 * defeito: versão nova pior que a anterior que segue adiante, nota lida pela letra da outra ordem, ou júri severo que reprova quem não piorou
 * escopo: [tools/corpo/, procedural/familias/corpo/corpos-julgados.json]
 * camada: rapido
 * teto: 30
 * origem: uma rodada em que a versão nova passou nas medidas e só o júri cego, depois das dobras e da redução, mostrou que ela ficara abaixo da anterior
 * prova: tools/corpo/veredito.test.mjs, caso "a versão nova abaixo da anterior sai com código 1"
 * --- */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { lerArgumentos } from './corpo.mjs';
import { veredito } from './veredito.mjs';

const pasta = mkdtempSync(join(tmpdir(), 'veredito-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));
const ancora = { corpo: 'antigo', data: '2026-01-01', notas: [4, 4], sha256: 'c' };
/* as letras trocam entre as ordens: ler a letra da outra ordem troca as notas dos corpos */
function juri({ ancoras = [{ ...ancora, qual: 'velho.json' }] } = {}) {
  const julgados = join(pasta, 'julgados.json'), destino = join(pasta, 'juri-x');
  writeFileSync(julgados, JSON.stringify([ancora, { corpo: 'de fora', data: '2026-01-01', notas: [6, 6], sha256: 'f' }]));
  writeFileSync(`${destino}.chave.json`, JSON.stringify({ sha256: { 'novo.json': 'a', 'antes.json': 'b', 'velho.json': 'c' }, ancoras, ordem1: { A: 'novo.json', B: 'antes.json', C: 'velho.json' }, ordem2: { A: 'velho.json', B: 'novo.json', C: 'antes.json' } }));
  return { destino, julgados };
}
const notas = (novo, antes, velho) => ({ ordem1: { A: novo[0], B: antes[0], C: velho[0] }, ordem2: { A: velho[1], B: novo[1], C: antes[1] } });

describe('o veredito', () => {
  it('a versão nova abaixo da anterior sai com código 1, e a âncora fraca não conta', () => {
    const { destino, julgados } = juri(), r = veredito(`${destino}/`, notas([5, 5], [6, 6.5], [4, 4]), { anterior: 'antes.json', julgados });
    expect(r.codigo).toBe(1); expect(r.texto).toMatch(/novo\.json: 5 e 5, média 5\.00, diferença entre críticos 0\.00, novo: abaixo do anterior \(-1\.25, margem 0\.50\)/); expect(r.texto).toMatch(/quem aprova é a pessoa/);
    expect(r.corpos.find((c) => c.qual === 'velho.json')).toMatchObject({ novo: false, notas: [4, 4] });
  });
  it('compara crítico a crítico: a severidade de um não esconde a queda, e a discordância grande não passa por igual', () => {
    const { destino, julgados } = juri(), r = (novo, antes, anterior = 'antes.json', velho = [4, 4]) => veredito(destino, notas(novo, antes, velho), { anterior, julgados }), diz = (...a) => r(...a).corpos[0].situacao;
    expect(diz([5.5, 5.5], [6, 6])).toBe('igual'); expect(diz([5.5, 6.5], [6.5, 6.5])).toBe('igual');
    expect(diz([4, 6], [6, 8])).toBe('abaixo'); expect(diz([5, 6.5], [6, 7.5])).toBe('abaixo'); expect(diz([3, 5], [6, 6], 'de fora', [3, 5])).toBe('abaixo');
    expect(r([1, 6], [6, 6])).toMatchObject({ codigo: 1, corpos: [{ situacao: 'sem veredito' }, {}, {}] }); expect(r([1, 6], [6, 6]).texto).toMatch(/os críticos discordam/); expect(diz([5.4, 5.4], [6, 6])).toBe('abaixo'); expect(diz([7, 7], [6, 6])).toBe('acima');
  });
  it('o júri mais severo que o registro é avisado, e o desvio sai da comparação com o anterior de fora', () => {
    const { destino, julgados } = juri(), r = veredito(destino, notas([5, 5], [6, 6], [3, 3]), { anterior: 'de fora', julgados });
    expect(r.desvio).toBe(-1); expect(r.texto).toMatch(/mais severo em 1\.00/); expect(r.corpos[0]).toMatchObject({ situacao: 'igual', delta: 0 }); expect(r.codigo).toBe(0);
    expect(veredito(destino, notas([5, 5], [6, 6], [5, 5]), { anterior: 'de fora', julgados }).texto).toMatch(/mais brando em 1\.00/);
    const sem = juri({ ancoras: [] }); expect(() => veredito(sem.destino, notas([5, 5], [6, 6], [3, 3]), { anterior: 'de fora', julgados: sem.julgados })).toThrow(/sem âncora/);
  });
  it('registra o sha256, as notas e a data uma vez só', () => {
    const { destino, julgados } = juri(), opcoes = { anterior: 'antigo', registrar: true, data: '2026-02-03', julgados };
    expect(veredito(destino, notas([5, 5], [6, 6], [3.5, 3.5]), opcoes).texto).toMatch(/registrados: 2; já estavam: 1/);
    expect(veredito(destino, notas([5, 5], [6, 6], [3.5, 3.5]), opcoes).texto).toMatch(/registrados: 0; já estavam: 3/);
    const l = JSON.parse(readFileSync(julgados, 'utf8')); expect(l).toHaveLength(4);
    expect(l[2]).toEqual({ corpo: 'novo.json', data: '2026-02-03', notas: [5, 5], sha256: 'a', desvio: -0.5 });
    for (const data of [undefined, '2026-13-45', '2026-02-30']) expect(() => veredito(destino, notas([5, 5], [6, 6], [4, 4]), { ...opcoes, data })).toThrow(/data declarada/);
  });
  it('não registra sem âncora nem com o nome de outro corpo, e desconta o desvio que a âncora já trazia', () => {
    const n = notas([5, 5], [6, 6], [4, 4]), registrar = { registrar: true, data: '2026-02-03' };
    const sem = juri({ ancoras: [] }); expect(() => veredito(sem.destino, n, { anterior: 'antes.json', julgados: sem.julgados, ...registrar })).toThrow(/sem âncora/);
    const { destino, julgados } = juri(), dois = [ancora, { ...ancora, corpo: 'novo.json', sha256: 'x' }, { ...ancora, corpo: 'novo.json', sha256: 'y' }]; writeFileSync(julgados, JSON.stringify(dois));
    expect(() => veredito(destino, n, { anterior: 'antes.json', julgados, ...registrar })).toThrow(/já é o nome de outro corpo/); expect(JSON.parse(readFileSync(julgados, 'utf8'))).toEqual(dois);
    writeFileSync(julgados, JSON.stringify([ancora, ...['x', 'y'].map((sha256) => ({ ...ancora, corpo: 'repetido', sha256 }))])); expect(() => veredito(destino, n, { anterior: 'repetido', julgados })).toThrow(/nome de 2 julgados/);
    /* a âncora foi registrada com 4 num júri 1 ponto severo: na escala do registro vale 5, e a nota 5 de agora não tem desvio */
    const com = juri({ ancoras: [{ ...ancora, desvio: -1, qual: 'velho.json' }] }); expect(veredito(com.destino, notas([5, 5], [6, 6], [5, 5]), { anterior: 'antes.json', julgados: com.julgados }).desvio).toBe(0);
  });
  it('recusa a letra que falta, a nota fora de 0 a 10, o anterior que não existe e o comando sem o que pede', () => {
    const { destino, julgados } = juri(), pede = (n, anterior = 'antes.json') => () => veredito(destino, n, { anterior, julgados });
    const n = notas([5, 5], [6, 6], [4, 4]); expect(pede({ ...n, ordem2: {} })).toThrow(/ordem2/); expect(pede({ ...n, ordem1: { ...n.ordem1, D: 5 } })).toThrow(/ordem1 têm as letras 'A B C D'/);
    expect(() => veredito(join(pasta, 'nao-ha'), n, { anterior: 'x', julgados })).toThrow(/não há chave do júri/);
    const velhos = juri({ ancoras: [{ ...ancora, qual: 'velho.json' }, { ...ancora, qual: 'novo.json' }] }); expect(() => veredito(velhos.destino, n, { anterior: 'antes.json', julgados: velhos.julgados })).toThrow(/não há corpo novo/); expect(pede(notas([11, 5], [6, 6], [4, 4]))).toThrow(/de 0 a 10/); expect(pede(notas([5, 5], [6, 6], [4, 4]), 'gato')).toThrow(/gato/);
    expect(lerArgumentos(['veredito', 'p', 'n.json', '--anterior=x', '--registrar', '--data=2026-02-03'])).toEqual({ comando: 'veredito', juri: 'p', notas: 'n.json', anterior: 'x', registrar: true, data: '2026-02-03' });
    expect(() => lerArgumentos(['veredito', 'p', 'n.json'])).toThrow(/--anterior/); expect(() => lerArgumentos(['veredito', 'p', 'n.json', '--anterior=x', '--registrar'])).toThrow(/--data/);
  });
});
