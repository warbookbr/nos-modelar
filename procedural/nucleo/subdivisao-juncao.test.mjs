/* subdivisao-juncao.test.mjs — a junção exata dos filhos coplanares da subdivisão, depois do último passo (plano `gaiola rala na origem`,
   fatia 5): a função pura `juntarFilhosCoplanares` de `subdivisao.js`, a opção `juntar` do passo `subdivisao`, que registra os grupos,
   e `aplicarJuncaoDaSubdivisao`, que o núcleo chama depois do último passo.

   Cada motivo de juntar e de não juntar tem o caso nos dois sentidos (a mesma malha que junta e a que fica como está pela mudança de uma
   coisa só), a medida do desvio traz o controle com defeito plantado, e a fixture geral é uma chapa de gaiola de 8 por 8 faces, plana, com
   um canto curvo, um vinco vivo na parte plana e, nos testes que pedem a Manifold, um vão que corta parte dos filhos. */
import { describe, expect, it } from 'vitest';
import { serialize, deserialize } from 'node:v8';
import { nucleo, neutroCanonico } from './entrada.js';
import { juntarFilhosCoplanares, malhaAntesDaJuncao, TOLERANCIA_DA_JUNCAO_MM } from './subdivisao.js';
import { triangularFace } from './triangulacao-face.js';
import { manifoldCarregada } from './manifold.js';
import { criarMemoriaEmArmazem } from './planejador/memoria-em-armazem.js';
import { divergenciaDaImpressao } from './planejador/impressao-do-neutro.js';
import { neutroEmTexto, neutroDoTexto } from './planejador/neutro-em-texto.js';
import { vincosDaMalha } from '../../src/autoria/vincos-da-malha.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { criarCalculadoraDaCurvatura, empacotarNeutro, desempacotarNeutro } from '../../src/bancada/visoes/calculo-da-curvatura.js';
import { superficiesDaReceita as ondulacaoDaReceita } from '../../tools/modelar/ondulacao-da-superficie.mjs';
import { superficiesDaReceita as dobraSuperficies, dobraDaReceita } from '../../tools/modelar/dobra-da-superficie.mjs';

/* ---------- a função pura, em malhas montadas à mão ---------- */

const M = 0.01; // 1 cm por casa do tabuleiro
const vid = (i, j) => 1 + i * 100 + j;

/** Um tabuleiro de quadrados no plano z = 0: cada bloco é [i0, j0, largura, altura] em casas, e vira um grupo de filhos; os blocos vizinhos dividem os vértices da borda. */
function tabuleiro(blocos, { extras = [] } = {}) {
  const V = new Map(), F = new Map(); const grupos = []; let proximo = 1;
  const vertice = (i, j) => { if (!V.has(vid(i, j))) V.set(vid(i, j), [i * M, j * M, 0]); return vid(i, j); };
  for (const [i0, j0, w, h] of blocos) {
    const grupo = [];
    for (let i = i0; i < i0 + w; i++) for (let j = j0; j < j0 + h; j++) {
      const id = proximo++; const vs = [vertice(i, j), vertice(i + 1, j), vertice(i + 1, j + 1), vertice(i, j + 1)];
      F.set(id, { id, vs, cor: null, material: null, parte: null, liso: 30, solido: false, tinta: [] });
      grupo.push([id, vs.join(',')]);
    }
    grupos.push({ ids: grupo.map(([id]) => id), vs: grupo.map(([, vs]) => vs).join(';') });
  }
  for (const vs of extras) { const id = proximo++; F.set(id, { id, vs: vs.map(([i, j]) => vertice(i, j)), cor: null, material: null, parte: null, liso: 30, solido: false, tinta: [] }); }
  return { V, F, grupos };
}

/** O grupo `k` refeito com os filhos que sobram em `ids`, como o passo o registraria com o `vs` de agora. */
const regrupar = (m, k, ids = m.grupos[k].ids) => { m.grupos[k] = { ids, vs: ids.map((id) => m.F.get(id).vs.join(',')).join(';') }; };

const motivos = (r) => ({ juntados: r.juntados, incompletos: r.incompletos, tintas: r.tintas, atributosDiferentes: r.atributosDiferentes, naoCoplanares: r.naoCoplanares, semLaco: r.semLaco, usadosPorFora: r.usadosPorFora, protegidos: r.protegidos });
const NADA = { juntados: 0, incompletos: 0, tintas: 0, atributosDiferentes: 0, naoCoplanares: 0, semLaco: 0, usadosPorFora: 0, protegidos: 0 };

describe('juntarFilhosCoplanares: o grupo que junta e cada motivo de não juntar', () => {
  it('quatro filhos coplanares de uma face viram uma face de oito vértices, sem o vértice do meio', () => {
    const m = tabuleiro([[0, 0, 2, 2]]);
    const r = juntarFilhosCoplanares(m, m.grupos);
    expect(motivos(r)).toEqual({ ...NADA, juntados: 1 });
    expect(m.F.size).toBe(1);
    const [f] = [...m.F.values()];
    expect(f.vs).toHaveLength(8);
    expect(m.V.has(vid(1, 1))).toBe(false);
    expect(r.facesTiradas).toBe(3);
    expect(r.verticesDeDentro).toBe(1);
  });

  it('o filho que falta, ou que mudou o `vs` depois do passo, deixa o grupo como está', () => {
    const faltando = tabuleiro([[0, 0, 2, 2]]); faltando.F.delete(2);
    const a = juntarFilhosCoplanares(faltando, faltando.grupos);
    expect(motivos(a)).toEqual({ ...NADA, incompletos: 1 }); expect(faltando.F.size).toBe(3);
    const mudado = tabuleiro([[0, 0, 2, 2]]); const f = mudado.F.get(3); f.vs = [f.vs[1], f.vs[2], f.vs[3], f.vs[0]];
    const b = juntarFilhosCoplanares(mudado, mudado.grupos);
    expect(motivos(b)).toEqual({ ...NADA, incompletos: 1 }); expect(mudado.F.size).toBe(4);
    const intacto = tabuleiro([[0, 0, 2, 2]]);
    expect(juntarFilhosCoplanares(intacto, intacto.grupos).juntados).toBe(1);
  });

  it('o filho com atributo diferente deixa o grupo como está, e o mesmo atributo em todos passa à face juntada', () => {
    const um = tabuleiro([[0, 0, 2, 2]]); um.F.get(2).material = 'cromo';
    expect(motivos(juntarFilhosCoplanares(um, um.grupos))).toEqual({ ...NADA, atributosDiferentes: 1 }); expect(um.F.size).toBe(4);
    const todos = tabuleiro([[0, 0, 2, 2]]); for (const f of todos.F.values()) { f.material = 'cromo'; f.parte = 'capo'; }
    expect(motivos(juntarFilhosCoplanares(todos, todos.grupos))).toEqual({ ...NADA, juntados: 1 });
    const [junta] = [...todos.F.values()]; expect(junta.material).toBe('cromo'); expect(junta.parte).toBe('capo');
    const tinta = tabuleiro([[0, 0, 2, 2]]); tinta.F.get(4).tinta = [{ a: 1, b: 2, cor: '#fff', raio: 0.1, dureza: 0.5 }];
    expect(motivos(juntarFilhosCoplanares(tinta, tinta.grupos))).toEqual({ ...NADA, tintas: 1 }); // a tinta é local da face e não se leva à face maior
    const limpa = tabuleiro([[0, 0, 2, 2]]); expect(juntarFilhosCoplanares(limpa, limpa.grupos).juntados).toBe(1);
  });

  it('a tolerância de coplanaridade é a exata: 5e-7 mm de desvio junta e 2e-6 mm não', () => {
    expect(TOLERANCIA_DA_JUNCAO_MM).toBe(1e-6);
    const sobe = (dz) => { const m = tabuleiro([[0, 0, 2, 2]]); m.V.get(vid(2, 2))[2] = dz; return m; };
    const dentro = sobe(5e-10); // metro: 5e-7 mm
    expect(motivos(juntarFilhosCoplanares(dentro, dentro.grupos))).toEqual({ ...NADA, juntados: 1 });
    const fora = sobe(2e-9); // 2e-6 mm
    expect(motivos(juntarFilhosCoplanares(fora, fora.grupos))).toEqual({ ...NADA, naoCoplanares: 1 });
    expect(fora.F.size).toBe(4);
    const larga = sobe(2e-9);
    expect(juntarFilhosCoplanares(larga, larga.grupos, { toleranciaMm: 1e-5 }).juntados).toBe(1);
  });

  it('o filho que olha para o lado oposto não junta', () => {
    const m = tabuleiro([[0, 0, 2, 2]]); const f = m.F.get(4); f.vs = [...f.vs].reverse();
    regrupar(m, 0);
    expect(motivos(juntarFilhosCoplanares(m, m.grupos))).toEqual({ ...NADA, naoCoplanares: 1 });
  });

  it('a união com furo (dois laços) não junta, e o anel fechado pelo filho que faltava junta', () => {
    const anel = tabuleiro([[0, 0, 3, 3]]);
    const meio = anel.grupos[0].ids.find((id) => anel.F.get(id).vs.includes(vid(1, 1)) && anel.F.get(id).vs.includes(vid(2, 2)));
    anel.F.delete(meio); regrupar(anel, 0, anel.grupos[0].ids.filter((id) => id !== meio));
    expect(motivos(juntarFilhosCoplanares(anel, anel.grupos))).toEqual({ ...NADA, semLaco: 1 });
    expect(anel.F.size).toBe(8);
    const cheio = tabuleiro([[0, 0, 3, 3]]);
    expect(motivos(juntarFilhosCoplanares(cheio, cheio.grupos))).toEqual({ ...NADA, juntados: 1 });
    expect(cheio.F.size).toBe(1);
  });

  it('o vértice de dentro que outra face usa deixa o grupo como está', () => {
    const livre = tabuleiro([[0, 0, 2, 2]]);
    expect(juntarFilhosCoplanares(livre, livre.grupos).juntados).toBe(1);
    const preso = tabuleiro([[0, 0, 2, 2]], { extras: [[[1, 1], [5, 5], [5, 6]]] });
    expect(motivos(juntarFilhosCoplanares(preso, preso.grupos))).toEqual({ ...NADA, usadosPorFora: 1 });
    expect(preso.F.size).toBe(5);
  });

  it('o vértice de dentro protegido (o que outra parte do estado cita) deixa o grupo como está', () => {
    const livre = tabuleiro([[0, 0, 2, 2]]);
    expect(juntarFilhosCoplanares(livre, livre.grupos, { protegidos: new Set([vid(2, 2)]) }).juntados).toBe(1);
    const preso = tabuleiro([[0, 0, 2, 2]]);
    expect(motivos(juntarFilhosCoplanares(preso, preso.grupos, { protegidos: new Set([vid(1, 1)]) }))).toEqual({ ...NADA, protegidos: 1 });
    expect(preso.F.size).toBe(4); expect(preso.V.has(vid(1, 1))).toBe(true);
  });

  it('o vértice bloqueado em qualquer lugar do laço (peso de osso) deixa o grupo como está, e o mesmo grupo junta sem o bloqueio', () => {
    const livre = tabuleiro([[0, 0, 2, 2]]);
    expect(juntarFilhosCoplanares(livre, livre.grupos).juntados).toBe(1);
    const preso = tabuleiro([[0, 0, 2, 2]]);
    expect(motivos(juntarFilhosCoplanares(preso, preso.grupos, { bloqueiam: new Set([vid(2, 1)]) }))).toEqual({ ...NADA, protegidos: 1 }); // o meio da borda: laço, não dentro
    expect(preso.F.size).toBe(4); expect(preso.V.has(vid(2, 1))).toBe(true);
    const so = tabuleiro([[0, 0, 2, 2]]); // protegido sem bloqueio: o vértice da borda não impede o grupo, só a saída dele
    expect(juntarFilhosCoplanares(so, so.grupos, { protegidos: new Set([vid(2, 1)]) }).juntados).toBe(1);
  });

  it('as quebras das arestas do laço ficam na face juntada, e as de dentro saem com os filhos', () => {
    const m = tabuleiro([[0, 0, 2, 2]]);
    const aresta = (a, b) => (a < b ? [a, b] : [b, a]);
    m.F.get(1).quebras = [aresta(vid(0, 0), vid(1, 0)), aresta(vid(1, 0), vid(1, 1))]; // a primeira é do laço, a segunda é de dentro
    m.F.get(2).quebras = [aresta(vid(1, 1), vid(1, 0))];
    juntarFilhosCoplanares(m, m.grupos);
    const [f] = [...m.F.values()];
    expect(f.quebras).toEqual([aresta(vid(0, 0), vid(1, 0))]);
    const sem = tabuleiro([[0, 0, 2, 2]]); juntarFilhosCoplanares(sem, sem.grupos);
    expect('quebras' in [...sem.F.values()][0]).toBe(false);
  });

  it('é determinística: a mesma entrada dá a mesma saída, na ordem dos ids e dos vértices', () => {
    const feito = () => { const m = tabuleiro([[0, 0, 2, 2], [2, 0, 2, 2], [0, 2, 2, 2]]); const r = juntarFilhosCoplanares(m, m.grupos); return JSON.stringify([[...m.F.entries()], [...m.V.entries()], r]); };
    expect(feito()).toBe(feito());
  });
});

describe('juntarFilhosCoplanares: o vértice que só duas faces juntadas usam', () => {
  it('o meio da aresta entre dois blocos sai das duas faces, e o canto onde os vizinhos mudam fica', () => {
    const m = tabuleiro([[0, 0, 2, 2], [2, 0, 2, 2]]);
    const r = juntarFilhosCoplanares(m, m.grupos);
    expect(r.juntados).toBe(2);
    expect(r.verticesDeDuasTirados).toBe(1);
    expect(r.verticesDeDuasQueFicam).toBe(2); // (2,0) e (2,2): cada um tem um vizinho diferente em cada face
    expect(m.V.has(vid(2, 1))).toBe(false);
    expect(m.V.has(vid(2, 0))).toBe(true); expect(m.V.has(vid(2, 2))).toBe(true);
    expect([...m.F.values()].map((f) => f.vs.length)).toEqual([7, 7]);
    /* as duas faces dividem a aresta (2,0)-(2,2) em sentidos opostos: a casca continua fechada ali */
    const dirigidas = new Set([...m.F.values()].flatMap((f) => f.vs.map((v, k) => `${v}>${f.vs[(k + 1) % f.vs.length]}`)));
    expect(dirigidas.has(`${vid(2, 0)}>${vid(2, 2)}`) !== dirigidas.has(`${vid(2, 2)}>${vid(2, 0)}`) || (dirigidas.has(`${vid(2, 0)}>${vid(2, 2)}`) && dirigidas.has(`${vid(2, 2)}>${vid(2, 0)}`))).toBe(true);
    expect(dirigidas.has(`${vid(2, 2)}>${vid(2, 0)}`) && dirigidas.has(`${vid(2, 0)}>${vid(2, 2)}`)).toBe(true);
  });

  it('o vértice protegido fica, e o mesmo vértice sai sem a proteção', () => {
    const livre = tabuleiro([[0, 0, 2, 2], [2, 0, 2, 2]]);
    expect(juntarFilhosCoplanares(livre, livre.grupos).verticesDeDuasTirados).toBe(1);
    const preso = tabuleiro([[0, 0, 2, 2], [2, 0, 2, 2]]);
    const r = juntarFilhosCoplanares(preso, preso.grupos, { protegidos: new Set([vid(2, 1)]) });
    expect(r.verticesDeDuasTirados).toBe(0);
    expect(preso.V.has(vid(2, 1))).toBe(true);
    expect([...preso.F.values()].map((f) => f.vs.length)).toEqual([8, 8]);
  });

  it('o vértice que uma terceira face usa fica', () => {
    const m = tabuleiro([[0, 0, 2, 2], [2, 0, 2, 2]], { extras: [[[2, 1], [8, 8], [8, 9]]] });
    const r = juntarFilhosCoplanares(m, m.grupos);
    expect(r.juntados).toBe(2);
    expect(r.verticesDeDuasTirados).toBe(0);
    expect(m.V.has(vid(2, 1))).toBe(true);
  });

  it('o vértice de duas faces que só se tocam num canto, com vizinhos diferentes, fica', () => {
    const m = tabuleiro([[0, 0, 2, 2], [2, 2, 2, 2]]);
    const r = juntarFilhosCoplanares(m, m.grupos);
    expect(r.juntados).toBe(2);
    expect(r.verticesDeDuasTirados).toBe(0);
    expect(r.verticesDeDuasQueFicam).toBe(1);
    expect(m.V.has(vid(2, 2))).toBe(true);
  });

  it('a face que deixaria de ser simples guarda o vértice, e o mesmo desenho com o vértice de dentro do triângulo fora dele perde o vértice', () => {
    /* a face 0 é a pá a-p-b-x, em que x cai dentro do triângulo a-p-b (tirar p cruzaria a face); a face 1 é o C que contorna p do outro lado */
    const monta = (x) => {
      const pos = { a: [0, 0], p: [10, 0], b: [10, 10], x, y1: [0, -5], y2: [15, -5], y3: [15, 10] };
      const ids = { a: 1, p: 2, b: 3, x: 4, y1: 5, y2: 6, y3: 7 };
      const V = new Map(Object.entries(pos).map(([n, [u, v]]) => [ids[n], [u * M, v * M, 0]]));
      const face = (id, nomes) => [id, { id, vs: nomes.map((n) => ids[n]), cor: null, material: null, parte: null, liso: 30, solido: false, tinta: [] }];
      const F = new Map([face(1, ['a', 'p', 'b', 'x']), face(2, ['p', 'a', 'y1', 'y2', 'y3', 'b'])]);
      const grupos = [...F.values()].map((f) => ({ ids: [f.id], vs: f.vs.join(',') }));
      return { V, F, grupos };
    };
    const dentro = monta([8, 4]);
    const a = juntarFilhosCoplanares(dentro, dentro.grupos);
    expect(a.juntados).toBe(2);
    expect(a.verticesDeDuasTirados).toBe(0); expect(a.verticesDeDuasQueFicam).toBe(3); // p pela face que deixaria de ser simples, a e b pelos vizinhos que mudam
    expect(dentro.F.get(1).vs).toEqual([1, 2, 3, 4]); expect(dentro.V.has(2)).toBe(true);
    const fora = monta([2, 8]);
    const b = juntarFilhosCoplanares(fora, fora.grupos);
    expect(b.verticesDeDuasTirados).toBe(1); expect(b.verticesDeDuasQueFicam).toBe(1); // a fica; b, que também fica, perdeu p e a face 1 de três cantos não conta mais
    expect(fora.V.has(2)).toBe(false);
    expect(fora.F.get(1).vs).toEqual([1, 3, 4]); expect(fora.F.get(2).vs).toEqual([1, 5, 6, 7, 3]);
  });

  it('a quebra só vira a da aresta inteira quando as duas metades eram quebra', () => {
    const quebra = (a, b) => (a < b ? [a, b] : [b, a]);
    const feito = (metades) => {
      const m = tabuleiro([[0, 0, 2, 2], [2, 0, 2, 2]]);
      /* cada metade é quebra nos dois filhos que a dividem, um de cada bloco; as duas arestas são do laço dos dois blocos */
      for (const [a, b] of metades) for (const f of m.F.values()) if (f.vs.includes(a) && f.vs.includes(b)) (f.quebras ??= []).push(quebra(a, b));
      juntarFilhosCoplanares(m, m.grupos);
      return [...m.F.values()].map((f) => f.quebras ?? null);
    };
    const duas = feito([[vid(2, 0), vid(2, 1)], [vid(2, 1), vid(2, 2)]]);
    expect(duas).toEqual([[quebra(vid(2, 0), vid(2, 2))], [quebra(vid(2, 0), vid(2, 2))]]);
    const uma = feito([[vid(2, 0), vid(2, 1)]]);
    expect(uma).toEqual([null, null]);
  });
});

/* ---------- a opção e a operação final, na fixture da chapa ---------- */

function chapa({ n: N = 8, prefixo = 'g', origemId = 1, passos = [], juntar = true, niveis = 2, vinco = true } = {}) {
  const P = {}; const FACES = [];
  const nome = (i, k) => `${prefixo}${i}_${k}`;
  for (let i = 0; i <= N; i++) for (let k = 0; k <= N; k++) {
    const bump = i >= N - 2 && k >= N - 2 ? 0.03 * ((i - (N - 3)) * (k - (N - 3))) : 0; // o canto de 2 por 2 faces é curvo; o resto da chapa é plano
    P[nome(i, k)] = [i * 0.1, bump, k * 0.1];
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) FACES.push([nome(i, k), nome(i, k + 1), nome(i + 1, k + 1), nome(i + 1, k)]);
  const sub = ['subdivisao', {
    origemId, vertices: Object.keys(P), faces: FACES, niveis, espessura: 0.004,
    ...(vinco ? { vincos: [{ nome: `dobra${origemId}`, pontos: [0, 1, 2, 3].map((i) => nome(i, N - 3)), nitidez: 'viva' }] } : {}),
    ...(juntar ? { juntar: true } : {}),
  }];
  return { P, PASSOS: [sub, ...passos] };
}
const retangulo = (u0, v0, u1, v1) => ({ inicio: [u0, v0], trechos: [{ reto: [u1, v0] }, { reto: [u1, v1] }, { reto: [u0, v1] }, { reto: [u0, v0] }] });
const VAO = ['aberturaPorContorno', { origemId: 2, chapa: { origem: { op: 'subdivisao', id: 1 } }, vista: 'y', contorno: retangulo(0.22, 0.22, 0.43, 0.38) }];
const rodar = (cfg, opcoes) => { const { P, PASSOS } = chapa(cfg); return nucleo(PASSOS, P, {}, {}, null, [], opcoes); };

const arestasSemPar = (neutro) => {
  const dirigidas = new Set(); for (const f of neutro.F.values()) f.vs.forEach((v, k) => dirigidas.add(`${v}>${f.vs[(k + 1) % f.vs.length]}`));
  const soltas = []; for (const d of dirigidas) { const [a, b] = d.split('>'); if (!dirigidas.has(`${b}>${a}`)) soltas.push(d); }
  return soltas;
};
const arestasRepetidas = (neutro) => {
  const n = new Map(); for (const f of neutro.F.values()) f.vs.forEach((v, k) => { const d = `${v}>${f.vs[(k + 1) % f.vs.length]}`; n.set(d, (n.get(d) ?? 0) + 1); });
  return [...n].filter(([, c]) => c > 1);
};
const usadosSemVertice = (neutro) => [...neutro.F.values()].flatMap((f) => f.vs).filter((v) => !neutro.V.has(v));

describe('a opção `juntar` do passo `subdivisao`', () => {
  it('sem a opção a saída é a de sempre, byte a byte, e o estado da junção não aparece', () => {
    const { P, PASSOS } = chapa({ juntar: false });
    const sem = nucleo(PASSOS, P, {}, {}, null, []);
    const explicita = chapa({ juntar: false }); explicita.PASSOS[0][1].juntar = false;
    expect(JSON.stringify(neutroCanonico(nucleo(explicita.PASSOS, explicita.P, {}, {}, null, [])))).toBe(JSON.stringify(neutroCanonico(sem)));
    expect(sem.orfaos).toEqual([]);
    expect('juncao' in sem.chapas[0]).toBe(false);
    expect(sem.F.size).toBe(2176);
  });

  it('com a opção junta os filhos da parte plana e deixa os do canto curvo, e a casca continua fechada', () => {
    const sem = rodar({ juntar: false });
    const com = rodar({});
    expect(com.orfaos).toEqual([]);
    expect(sem.F.size).toBe(2176);
    expect(com.F.size).toBe(736);
    const j = com.chapas[0].juncao;
    expect(j.externa).toMatchObject({ grupos: 64, juntados: 48, naoCoplanares: 16, incompletos: 0, semLaco: 0, usadosPorFora: 0, protegidos: 0, atributosDiferentes: 0 });
    expect(j.interna).toMatchObject({ grupos: 64, juntados: 48, naoCoplanares: 16 });
    expect(arestasSemPar(com)).toEqual([]);
    expect(arestasRepetidas(com)).toEqual([]);
    expect(usadosSemVertice(com)).toEqual([]);
    expect(arestasSemPar(sem)).toEqual([]);
    /* os grupos da parte curva ficam com os filhos de antes, cada um com o id e o `vs` de antes */
    const curva = [...sem.F.values()].filter((f) => f.vs.some((v) => sem.V.get(v)[1] > 1e-6));
    for (const f of curva) expect(com.F.get(f.id)?.vs.length).toBeGreaterThanOrEqual(3);
  });

  it('a quebra do vinco vivo passa à face juntada, inteira na aresta da gaiola', () => {
    const sem = rodar({ juntar: false }); const com = rodar({});
    const quebrasDe = (n) => [...n.F.values()].filter((f) => f.quebras?.length);
    expect(quebrasDe(sem)).toHaveLength(48);
    const depois = quebrasDe(com);
    expect(depois).toHaveLength(12); // 3 arestas da gaiola, dos dois lados, nas duas peles
    for (const f of depois) {
      expect(f.quebras).toHaveLength(1);
      const [a, b] = f.quebras[0];
      const pa = com.V.get(a), pb = com.V.get(b);
      expect(Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2])).toBeCloseTo(0.1, 9); // a aresta inteira da gaiola, de 10 cm
      expect(f.vs).toContain(a); expect(f.vs).toContain(b);
    }
  });

  it('nenhuma face juntada é triangulada com triângulo invertido, e a medida acusa a triangulação ingênua plantada', () => {
    const virados = (neutro, triangular) => {
      let n = 0;
      for (const f of neutro.F.values()) {
        if (f.vs.length < 4) continue;
        const pts = f.vs.map((v) => neutro.V.get(v));
        const N3 = [0, 0, 0];
        pts.forEach((p, k) => { const q = pts[(k + 1) % pts.length]; N3[0] += (p[1] - q[1]) * (p[2] + q[2]); N3[1] += (p[2] - q[2]) * (p[0] + q[0]); N3[2] += (p[0] - q[0]) * (p[1] + q[1]); });
        for (const [a, b, c] of triangular(pts)) {
          const u = pts[b].map((x, k) => x - pts[a][k]), w = pts[c].map((x, k) => x - pts[a][k]);
          const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
          if (cr[0] * N3[0] + cr[1] * N3[1] + cr[2] * N3[2] <= 0) { n++; break; }
        }
      }
      return n;
    };
    const com = rodar({});
    expect([...com.F.values()].filter((f) => f.vs.length > 4).length).toBeGreaterThan(40);
    expect(virados(com, triangularFace)).toBe(0);
    /* o controle: o leque do canto 0 sobre uma face côncava vira um triângulo contra a face, e a medida o conta */
    const pa = { V: new Map([[1, [0, 0, 0]], [2, [10, 0, 0]], [3, [10, 10, 0]], [4, [8, 4, 0]]]), F: new Map([[1, { id: 1, vs: [1, 2, 3, 4] }]]) };
    const leque = (pts) => pts.slice(2).map((_, k) => [0, k + 1, k + 2]);
    expect(virados(pa, leque)).toBe(1);
    expect(virados(pa, triangularFace)).toBe(0);
  });

  it('o desvio dos pontos contra a malha sem junção é zero, nos dois sentidos, e a medida acusa o defeito plantado', () => {
    const triangulos = (n) => { const t = []; for (const f of n.F.values()) { const pts = f.vs.map((v) => n.V.get(v)); for (const [a, b, c] of triangularFace(pts)) t.push([pts[a], pts[b], pts[c]]); } return t; };
    const amostras = (ts) => ts.flatMap(([a, b, c]) => [[1 / 3, 1 / 3, 1 / 3], [0.6, 0.3, 0.1], [0.1, 0.2, 0.7]].map((w) => [0, 1, 2].map((k) => w[0] * a[k] + w[1] * b[k] + w[2] * c[k])));
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    /* a distância de um ponto a um triângulo (Ericson, Real-Time Collision Detection) */
    const aoTriangulo = (p, [a, b, c]) => {
      const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a); const d1 = dot(ab, ap), d2 = dot(ac, ap);
      const norma = (v) => Math.hypot(...v);
      if (d1 <= 0 && d2 <= 0) return norma(ap);
      const bp = sub(p, b); const d3 = dot(ab, bp), d4 = dot(ac, bp);
      if (d3 >= 0 && d4 <= d3) return norma(bp);
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) { const t = d1 / (d1 - d3); return norma(sub(p, [0, 1, 2].map((k) => a[k] + t * ab[k]))); }
      const cp = sub(p, c); const d5 = dot(ab, cp), d6 = dot(ac, cp);
      if (d6 >= 0 && d5 <= d6) return norma(cp);
      const vb = d5 * d2 - d1 * d6;
      if (vb <= 0 && d2 >= 0 && d6 <= 0) { const t = d2 / (d2 - d6); return norma(sub(p, [0, 1, 2].map((k) => a[k] + t * ac[k]))); }
      const va = d3 * d6 - d5 * d4;
      if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const t = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return norma(sub(p, [0, 1, 2].map((k) => b[k] + t * (c[k] - b[k])))); }
      const den = 1 / (va + vb + vc); const v = vb * den, w = vc * den;
      return norma(sub(p, [0, 1, 2].map((k) => a[k] + ab[k] * v + ac[k] * w)));
    };
    const desvio = (de, para) => {
      const alvo = triangulos(para); let pior = 0;
      for (const p of amostras(triangulos(de))) { let menor = Infinity; for (const t of alvo) { const d = aoTriangulo(p, t); if (d < menor) menor = d; } if (menor > pior) pior = menor; }
      return pior;
    };
    const sem = rodar({ n: 4, juntar: false }); const com = rodar({ n: 4 }); // a chapa de 4 por 4: a conta é de todos os pontos contra todos os triângulos
    expect(com.F.size).toBeLessThan(sem.F.size);
    expect(desvio(com, sem)).toBeLessThan(1e-12); // a malha juntada está sobre a de antes, em metro
    expect(desvio(sem, com)).toBeLessThan(1e-12); // e a de antes está sobre a juntada: nenhuma área some
    /* o controle: o vértice da borda de uma face juntada levado 0,1 mm para fora do plano, e uma face juntada tirada */
    const torto = rodar({ n: 4 }); const [vTorto] = [...torto.F.values()].find((f) => f.vs.length >= 7).vs; torto.V.get(vTorto)[2] += 1e-4;
    expect(desvio(torto, sem)).toBeGreaterThan(5e-5);
    const furado = rodar({ n: 4 }); furado.F.delete([...furado.F.values()].find((f) => f.vs.length >= 7).id);
    expect(desvio(sem, furado)).toBeGreaterThan(3e-3); // o ponto sem face vai à outra pele da casca, a 4 mm
  });

  it('duas execuções dão a mesma saída, byte a byte', () => {
    expect(JSON.stringify(neutroCanonico(rodar({})))).toBe(JSON.stringify(neutroCanonico(rodar({}))));
    expect(divergenciaDaImpressao(rodar({}), rodar({}))).toBeNull();
  });

  it('o vértice da curva declarada nunca sai, e sem a curva o mesmo vértice sai', () => {
    const { P, PASSOS } = chapa({});
    const sem = nucleo(PASSOS, P, {}, {}, null, []);
    PASSOS[0][1].curvas = [{ nome: 'borda', pontos: ['g3_0', 'g3_1', 'g3_2', 'g3_3'], continuidade: 'G1' }];
    const com = nucleo(PASSOS, P, {}, {}, null, []);
    expect(com.orfaos).toEqual([]);
    const ids = com.chapas[0].curvas.flatMap((c) => c.ids);
    expect(ids.length).toBeGreaterThan(8);
    for (const id of ids) expect(com.V.has(id)).toBe(true);
    const tirados = ids.filter((id) => !sem.V.has(id));
    expect(tirados.length).toBeGreaterThan(0); // sem a curva, os vértices do meio das arestas da gaiola, usados por duas faces juntadas, saem
    expect(com.V.size).toBeGreaterThan(sem.V.size);
  });

  describe.skipIf(!manifoldCarregada())('com um vão que corta parte dos filhos (Manifold)', () => {
    it('os filhos cortados ficam como estão, o resto junta, e a casca continua fechada', () => {
      const sem = rodar({ juntar: false, passos: [VAO] });
      const com = rodar({ passos: [VAO] });
      expect(sem.orfaos).toEqual([]); expect(com.orfaos).toEqual([]);
      expect(arestasSemPar(com)).toEqual([]); expect(arestasRepetidas(com)).toEqual([]); expect(usadosSemVertice(com)).toEqual([]);
      const j = com.chapas[0].juncao;
      expect(j.externa.incompletos).toBeGreaterThan(0);
      expect(j.externa.juntados).toBeGreaterThan(0);
      expect(j.externa.juntados + j.externa.incompletos + j.externa.naoCoplanares).toBe(j.externa.grupos);
      expect(com.F.size).toBeLessThan(sem.F.size / 2);
      /* o filho que a abertura cortou continua com o id e o `vs` de antes */
      let cortados = 0;
      for (const f of sem.F.values()) { const g = com.F.get(f.id); if (g && g.vs.length === f.vs.length && g.vs.every((v, k) => v === f.vs[k])) cortados++; }
      expect(cortados).toBeGreaterThan(0);
      expect(com.aberturas).toHaveLength(1);
    });
  });
});

describe('as réguas que leem a chapa pelo id do vértice medem a chapa juntada como a de antes', () => {
  const receita = (cfg) => { const { P, PASSOS } = chapa(cfg); return { PARAMS: P, PASSOS }; };
  it('vincosDaMalha, ondulação e dobra dão o mesmo resultado com e sem a junção', () => {
    const sem = receita({ juntar: false }), com = receita({});
    expect(vincosDaMalha(com).map((v) => [v.nome, v.segmentos.length])).toEqual(vincosDaMalha(sem).map((v) => [v.nome, v.segmentos.length]));
    expect(vincosDaMalha(com).length).toBeGreaterThan(0);
    const o = (r) => ondulacaoDaReceita(r).map((x) => [x.passo, x.vertices.length]);
    expect(o(com)).toEqual(o(sem));
    const d = (r) => dobraSuperficies(r).map((x) => [x.faces.length, x.facesTiradas]);
    expect(d(com)).toEqual(d(sem));
    expect(d(com)[0][1]).toBe(0);
    expect(nucleo(com.PASSOS, com.PARAMS, {}, {}, null, []).F.size).toBeLessThan(nucleo(sem.PASSOS, sem.PARAMS, {}, {}, null, []).F.size);
  });
  it('a dobra plantada é achada com a junção como sem ela', () => {
    const plantada = (juntar) => {
      const P = {}; const F = []; const n = (i, k) => `g${i}_${k}`; const M6 = 6;
      for (let i = 0; i <= M6; i++) for (let k = 0; k <= M6; k++) P[n(i, k)] = [i * 0.1, 0, k * 0.1];
      for (let i = 0; i < M6; i++) for (let k = 0; k < M6; k++) F.push([n(i, k), n(i, k + 1), n(i + 1, k + 1), n(i + 1, k)]);
      return { PARAMS: P, PASSOS: [
        ['subdivisao', { origemId: 1, vertices: Object.keys(P), faces: F, niveis: 2, ...(juntar ? { juntar: true } : {}) }],
        ['rotaciona', { eixo: 'z', graus: 70, pivo: [0.3, 0, 0], sel: { regiao: { min: [0.3001, -1, -1], max: [2, 1, 2] } } }],
      ] };
    };
    const resumo = (r) => dobraDaReceita(r).superficies.map((x) => [x.passo, x.dobras.length, x.dobras[0]?.diedroGraus]);
    const sem = resumo(plantada(false));
    expect(sem[0][1]).toBeGreaterThan(0);
    expect(resumo(plantada(true))).toEqual(sem);
  });
  it('a curvatura da bancada tira da escala os mesmos vincos com a chapa juntada, pelos ids que ela usa', () => {
    const tira = (cfg) => {
      const r = receita(cfg); const ex = executarReceita(r); const n = ex.neutro;
      const lista = vincosDaMalha(r, ex, { comIds: true });
      const pontas = lista.flatMap((v) => v.ids);
      const c = criarCalculadoraDaCurvatura()({ vincos: { pontas, nomes: lista.map((v) => v.nome) }, lataria: null, neutro: n });
      return { pontas: pontas.length, achadas: pontas.filter(([a, b]) => n.V.has(a) && n.V.has(b)).length, vincos: c.vincos };
    };
    const sem = tira({ juntar: false }), com = tira({});
    expect(sem.pontas).toBeGreaterThan(0);
    expect(com.achadas).toBeLessThan(com.pontas); // a junção tirou pontas de vinco da malha: sem o registro a bancada não as acharia
    expect(com.vincos).toEqual(sem.vincos);
  });
  it('o registro das posições dos vértices tirados vai a texto e volta com o neutro', () => {
    const n = rodar({});
    const tirados = n.chapas[0].juncao.tirados;
    expect(Object.keys(tirados).length).toBeGreaterThan(100);
    for (const id of Object.keys(tirados)) expect(n.V.has(Number(id))).toBe(false);
    expect(neutroDoTexto(neutroEmTexto(n)).chapas[0].juncao.tirados).toEqual(tirados);
  });
  it('o aviso da cópia no lugar sem uso continua com a opção ligada', () => {
    const feito = (juntar) => {
      const P = {}; const FACES = []; const nm = (i, k) => `g${i}_${k}`; // chapa plana: a de chapa() tem o canto curvo
      for (let i = 0; i <= 4; i++) for (let k = 0; k <= 4; k++) P[nm(i, k)] = [i * 0.1, 0, k * 0.1];
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) FACES.push([nm(i, k), nm(i, k + 1), nm(i + 1, k + 1), nm(i + 1, k)]);
      const PASSOS = [['subdivisao', { origemId: 1, vertices: Object.keys(P), faces: FACES, niveis: 2, espessura: 0.004, ...(juntar ? { juntar: true } : {}) }]];
      PASSOS.push(['arranja', { modo: 'linear', total: 2, coincidente: true, origemId: 9, derivaDe: { op: 'subdivisao', id: 1 }, sel: { origem: { op: 'subdivisao', id: 1 } }, nomes: ['copia'] }]);
      return nucleo(PASSOS, P, {}, {}, null, []);
    };
    const sem = feito(false), com = feito(true);
    expect(sem.avisos.map((a) => a.ref)).toEqual(['copiaNoLugarSemUso']);
    expect(com.avisos.map((a) => a.ref)).toEqual(['copiaNoLugarSemUso']);
    expect(com.F.size).toBeLessThan(sem.F.size);
  });
});

describe('a declaração da junção', () => {
  it('juntar só aceita true ou false', () => {
    const { P, PASSOS } = chapa({});
    PASSOS[0][1].juntar = 'sim';
    const n = nucleo(PASSOS, P, {}, {}, null, []);
    expect(n.orfaos.map((o) => o.motivo).join('\n')).toMatch(/juntar só aceita true/);
    expect(n.F.size).toBe(0); // o passo recusado não deixa a malha pela metade
    PASSOS[0][1].juntar = false;
    expect(nucleo(PASSOS, P, {}, {}, null, []).orfaos).toEqual([]);
  });
  it('juntar com niveis 0 recusa, porque não há filho para juntar', () => {
    const n = rodar({ juntar: true, niveis: 0, vinco: false });
    expect(n.orfaos.map((o) => o.motivo).join('\n')).toMatch(/juntar precisa de niveis maior que zero/);
    expect(n.F.size).toBe(0);
    expect(rodar({ juntar: false, niveis: 0, vinco: false }).orfaos).toEqual([]);
  });
  it('duas chapas com juntar juntam cada uma o seu, e a que não declara fica como está', () => {
    const a = chapa({}), b = chapa({ prefixo: 'h', origemId: 2 }), c = chapa({ prefixo: 'k', origemId: 3, juntar: false });
    const n = nucleo([...a.PASSOS, ...b.PASSOS, ...c.PASSOS], { ...a.P, ...b.P, ...c.P }, {}, {}, null, []);
    expect(n.orfaos).toEqual([]);
    expect(n.chapas.map((x) => x.juncao?.externa.juntados ?? null)).toEqual([48, 48, null]);
    const sozinha = nucleo(c.PASSOS, c.P, {}, {}, null, []);
    expect(n.F.size).toBe(2 * 736 + sozinha.F.size);
  });
});

describe('o estado da junção e o cache por prefixo', () => {
  const armazem = () => { const arquivos = new Map(); return { arquivos, ler: (n) => arquivos.get(n) ?? null, gravar: (n, b) => { arquivos.set(n, b); }, apagar: (n) => { arquivos.delete(n); } }; };
  it('recomeçar do estado guardado depois da subdivisão dá o neutro da execução inteira, com a junção aplicada', () => {
    const memoria = criarMemoriaEmArmazem({ armazem: armazem(), serializar: serialize, desserializar: deserialize, desserializarDevolveCopia: true, versao: 'v1', rotulo: 'juncao', todoPasso: true });
    const { P, PASSOS } = chapa({ passos: [VAO] });
    const livre = [PASSOS[0]]; // a primeira execução, sem o vão, guarda o ponto depois da subdivisão, com os grupos registrados
    const comVao = PASSOS;
    nucleo(livre, P, {}, {}, null, [], { memoria, memoriaConferida: true });
    let executados = 0;
    const n = nucleo(comVao, P, {}, {}, null, [], { memoria, memoriaConferida: true, aoRastrear: () => { executados += 1; } });
    expect(executados).toBeLessThan(comVao.length + 1);
    expect(divergenciaDaImpressao(n, nucleo(comVao, P, {}, {}, null, []))).toBeNull();
    expect(n.chapas[0].juncao.externa.juntados).toBeGreaterThan(0);
  });
  it('o neutro juntado vai a texto e volta igual, com o resumo da junção na chapa', () => {
    const n = rodar({});
    const volta = neutroDoTexto(neutroEmTexto(n));
    expect(divergenciaDaImpressao(n, volta)).toBeNull();
    expect(volta.chapas[0].juncao.externa.juntados).toBe(48);
  });
});

/* ---------- a malha de antes da junção, refeita pelo registro (plano `gaiola rala na origem`, fatia 6) ---------- */

/** A malha como a comparação a lê: as faces por id (vs e atributos, sem as quebras de sombra) e os vértices por id. */
const aMalha = (m) => ({
  F: [...m.F.values()].map(({ quebras, ...f }) => f).sort((a, b) => a.id - b.id),
  V: [...m.V].sort((a, b) => a[0] - b[0]),
});

describe('malhaAntesDaJuncao: a malha sem a junção, refeita pelo registro', () => {
  it('a malha refeita é a da execução sem a opção: os mesmos ids, o mesmo `vs`, as mesmas posições e os mesmos atributos', () => {
    const sem = rodar({ juntar: false }), com = rodar({});
    expect(com.F.size).toBeLessThan(sem.F.size);
    const feita = malhaAntesDaJuncao(com);
    expect(feita.F.size).toBe(sem.F.size);
    expect(feita.V.size).toBe(sem.V.size);
    expect(aMalha(feita)).toEqual(aMalha(sem));
    expect(com.chapas[0].juncao.filhos.length).toBe(96); // 48 grupos em cada pele
  });
  it('não muda o neutro de entrada, e sem junção devolve a mesma malha', () => {
    const com = rodar({}); const antes = JSON.stringify(neutroCanonico(com)); const faces = com.F.size, vertices = com.V.size;
    malhaAntesDaJuncao(com);
    expect(JSON.stringify(neutroCanonico(com))).toBe(antes);
    expect([com.F.size, com.V.size]).toEqual([faces, vertices]);
    const sem = rodar({ juntar: false });
    expect(aMalha(malhaAntesDaJuncao(sem))).toEqual(aMalha(sem));
  });
  it('o defeito plantado é visto: sem o registro dos filhos, ou sem o dos vértices tirados, a malha refeita não é a de antes', () => {
    const sem = rodar({ juntar: false }); const com = rodar({});
    const semFilhos = { V: com.V, F: com.F, chapas: [{ juncao: { tirados: com.chapas[0].juncao.tirados } }] };
    expect(aMalha(malhaAntesDaJuncao(semFilhos))).not.toEqual(aMalha(sem));
    const semTirados = { V: com.V, F: com.F, chapas: [{ juncao: { filhos: com.chapas[0].juncao.filhos } }] };
    expect(aMalha(malhaAntesDaJuncao(semTirados))).not.toEqual(aMalha(sem));
  });
  it('o registro vai a texto e volta, e a malha refeita da volta é a mesma', () => {
    const sem = rodar({ juntar: false });
    const volta = neutroDoTexto(neutroEmTexto(rodar({})));
    expect(aMalha(malhaAntesDaJuncao(volta))).toEqual(aMalha(sem));
  });
});

describe('a vista de curvatura da bancada é a mesma com e sem a opção `juntar`', () => {
  const calcular = (cfg, pelaEmbalagem = false) => {
    const r = { PARAMS: chapa(cfg).P, PASSOS: chapa(cfg).PASSOS };
    const ex = executarReceita(r); const lista = vincosDaMalha(r, ex, { comIds: true });
    const neutro = pelaEmbalagem ? desempacotarNeutro(empacotarNeutro(ex.neutro)) : ex.neutro;
    return criarCalculadoraDaCurvatura()({ vincos: { pontas: lista.flatMap((v) => v.ids), nomes: lista.map((v) => v.nome) }, lataria: null, neutro });
  };
  it('a escala, a cor (a curvatura H) de cada vértice e os vincos tirados da escala saem iguais, na chapa de faces planas e curvas', () => {
    const sem = calcular({ juntar: false }), com = calcular({});
    expect(sem.escala).toBeGreaterThan(0.1);
    expect(com.escala).toBe(sem.escala);
    expect(Array.from(com.ids)).toEqual(Array.from(sem.ids));
    expect(Array.from(com.cores)).toEqual(Array.from(sem.cores));
    expect(com.vincos).toEqual(sem.vincos);
    expect(com.faixa).toBe(sem.faixa);
    expect(com.contagens).toEqual(sem.contagens);
  });
  it('a mesma conta passa pela embalagem do trabalhador, que leva o registro da junção', () => {
    const sem = calcular({ juntar: false }), com = calcular({}, true);
    expect(com.escala).toBe(sem.escala);
    expect(Array.from(com.cores)).toEqual(Array.from(sem.cores));
    expect(com.vincos).toEqual(sem.vincos);
  });
  it('o controle: a conta sobre a malha entregue (sem refazer o antes) muda, e o teste a acusa', () => {
    const sem = calcular({ juntar: false });
    const neutro = executarReceita({ PARAMS: chapa({}).P, PASSOS: chapa({}).PASSOS }).neutro;
    const entregue = { ...neutro, chapas: neutro.chapas.map((c) => ({ ...c, juncao: { tirados: c.juncao.tirados } })) };
    const c = criarCalculadoraDaCurvatura()({ vincos: null, lataria: null, neutro: entregue });
    expect(Array.from(c.cores)).not.toEqual(Array.from(sem.cores));
  });
});
