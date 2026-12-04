/* rastreio-do-retrato.test.ts — o atalho do retrato da procedência devolve exatamente a procedência da conta completa.
 *
 * `nucleo` tira a cada passo um retrato de `st.V` e `st.F` para a procedência dizer quais vértices e faces o passo mudou. As
 * operações do próprio núcleo declaram em `ESCRITA_DAS_OPERACOES` o que escrevem nas entradas já existentes, e o atalho só olha
 * o que a declaração permite. A referência é `OPCOES.retrato: 'completo'`, a conta de antes (serializar e comparar tudo);
 * 'conferido' roda as duas a cada passo e recusa a divergência. */
import { describe, expect, it } from 'vitest';
import { ESCRITA_DAS_OPERACOES, OPS, REGISTRO_OPERACOES, nucleo, rastrearEntradas } from './nucleo.js';
import { entradaDaReceita } from '../../src/autoria/executar-receita.js';
import { importarReceita, receitaDoModulo } from '../../tools/modelar/importar-receita.mjs';
import { resolverCaminhoReceita } from '../../tools/modelar/resolver-caminho-receita.mjs';
// @ts-expect-error — peça de teste em JavaScript.
import receitaDaAbertura from '../../tools/fixtures/abertura-de-prova/receita.js';

type Passo = [string, Record<string, unknown>?];
type Entrada = { PASSOS: Passo[]; PARAMS?: object; TOPO?: object; MATERIAIS?: object; ESQUELETO?: unknown; ALIASES?: unknown[] };

function rodar(entrada: Entrada, retrato: string | undefined, registroOperacoes?: unknown) {
  const opcoes: Record<string, unknown> = {};
  if (retrato) opcoes.retrato = retrato;
  if (registroOperacoes) opcoes.registroOperacoes = registroOperacoes;
  return nucleo(entrada.PASSOS as any, entrada.PARAMS ?? {}, entrada.TOPO ?? {}, entrada.MATERIAIS ?? {}, (entrada.ESQUELETO ?? null) as any, (entrada.ALIASES ?? []) as any, opcoes);
}

/** A procedência (e o neutro) do caminho de agora, a do 'conferido' e a da conta completa têm de ser a mesma. */
function igualNosTresCaminhos(entrada: Entrada, registroOperacoes?: unknown) {
  const completo = rodar(entrada, 'completo', registroOperacoes);
  const rapido = rodar(entrada, undefined, registroOperacoes);
  const conferido = rodar(entrada, 'conferido', registroOperacoes);
  const texto = (n: any) => JSON.stringify({ procedencia: n.procedencia, artefato: n.artefato, V: [...n.V], F: [...n.F], orfaos: n.orfaos, partes: n.partes });
  expect(texto(rapido)).toBe(texto(completo));
  expect(texto(conferido)).toBe(texto(completo));
  return completo;
}

const verticesMudados = (neutro: any) => neutro.procedencia.passos.map((p: any) => p.saidas.vertices);

const MATERIAIS = { a: { cor: [1, 0, 0] }, b: { cor: [0, 1, 0] } };
const TUDO = { tudo: true };

describe('declaração de escrita por operação', () => {
  it('só nomeia operações do próprio núcleo e níveis conhecidos', () => {
    for (const [nome, { V, F }] of Object.entries(ESCRITA_DAS_OPERACOES)) {
      expect(Object.keys(OPS), nome).toContain(nome);
      expect(['nada', 'alvos', 'acrescenta', 'tocados']).toContain(V);
      expect(['nada', 'alvos', 'acrescenta', 'tocados']).toContain(F);
    }
  });

  it('o rastreio recusa o que a declaração não sustenta (tamanho diferente do esperado)', () => {
    const retrato = (mapa: Map<number, unknown>) => new Map([...mapa].map(([id, v]) => [id, { copia: v, json: JSON.stringify(v) }]));
    const antes = retrato(new Map([[1, [0, 0, 0]], [2, [1, 1, 1]]]));
    expect(rastrearEntradas(new Map([[1, [0, 0, 0]]]), antes, 'nada', null)).toBeNull();
    expect(rastrearEntradas(new Map([[1, [0, 0, 0]], [2, [1, 1, 1]], [3, [2, 2, 2]]]), antes, 'nada', null)).toBeNull();
    expect(rastrearEntradas(new Map([[1, [0, 0, 0]], [3, [1, 1, 1]], [4, [9, 9, 9]]]), antes, 'acrescenta', [3, 4])).toBeNull();   // apagou a 2
    expect(rastrearEntradas(new Map([[1, [0, 0, 0]], [2, [1, 1, 1]], [4, [9, 9, 9]]]), antes, 'acrescenta', [2])).toBeNull();        // o 2 já existia
    expect(rastrearEntradas(new Map([[1, [0, 0, 0]], [2, [1, 1, 1]], [4, [9, 9, 9]], [5, [8, 8, 8]]]), antes, 'acrescenta', [4])).toBeNull();   // o 5 veio por outro caminho
    expect(rastrearEntradas(new Map([[1, [0, 0, 0]], [3, [1, 1, 1]]]), antes, 'alvos', [2])).toBeNull();
    const mudou = rastrearEntradas(new Map([[1, [0, 0, 0]], [2, [5, 5, 5]]]), antes, 'alvos', [2]);
    expect(mudou?.mudados).toEqual([2]);
  });
});

describe('casos sintéticos: o atalho devolve a procedência da conta completa', () => {
  it('cada criadora declarada, com e sem pose de criação', () => {
    const criadoras: Passo[] = [
      ['cubo', {}], ['cilindro', {}], ['esfera', {}], ['cone', {}], ['plano', {}], ['chamferBox', {}],
      ['cubo', { em: [1, 0, 0] }], ['cilindro', { em: [0, 2, 0], eixo: 'x' }],
    ];
    const completo = igualNosTresCaminhos({ PASSOS: criadoras });
    const novos = verticesMudados(completo).filter((v: number[]) => v.length > 0).length;
    expect(novos).toBeGreaterThan(5);
  });

  it('atributos: o mesmo valor de novo não muda nada, o valor novo muda só as faces escolhidas', () => {
    const passos: Passo[] = [
      ['cubo', {}], ['cubo', {}],
      ['material', { usa: 'a', sel: TUDO }], ['material', { usa: 'a', sel: TUDO }], ['material', { usa: 'b', faces: [1] }],
      ['parte', { nome: 'corpo', sel: TUDO }], ['parte', { nome: 'corpo', sel: TUDO }],
      ['parte', { nome: 'outra', sel: TUDO }],                       // roubo: grita e a face fica com o dono antigo
      ['parte', { nome: 'outra', sel: TUDO, substituir: true }],
      ['liso', { angulo: 30, sel: TUDO }], ['liso', { angulo: 30, faces: [0] }], ['solido', { faces: [2, 3] }],
      ['moveV', { v: 0, d: [0, 1, 0] }], ['pincel', { faces: [0], cor: '#ff0000' }], ['moveV', { v: 0, d: [0, 0, 0] }], ['material', { usa: 'inexistente', sel: TUDO }], ['material', { usa: 'a', faces: [9999] }],
    ];
    igualNosTresCaminhos({ PASSOS: passos, MATERIAIS });
  });

  it('passo que sai antes do fim (recusa) deixa o seguinte refazer o retrato', () => {
    igualNosTresCaminhos({ PASSOS: [['cubo', {}], ['inexistente', {}], ['material', { usa: 'a', sel: TUDO }], ['cilindro', { lados: -3 }], ['material', { usa: 'b', sel: TUDO }]], MATERIAIS });
  });

  it('mudança no lugar por operação sem declaração é vista, e a declarada que vem depois não a esconde', () => {
    const mexe = {
      ...REGISTRO_OPERACOES.resolver('cubo'), id: 'prova.mexe', nome: 'mexe', uso: undefined,
      executar(st: any, a: any) {
        const v = st.V.get(a.v); v[1] += 0.25;                       // dentro do array de entrada
        const f = st.F.get(a.f); f.vs.push(f.vs[0]); f.material = 'a'; f.tinta.push({ a: 0, b: 0, cor: 'x', raio: 1, dureza: 0 });
      },
    };
    const registro = {
      resolver: (nome: string) => (nome === 'mexe' ? mexe : REGISTRO_OPERACOES.resolver(nome)),
    };
    const passos: Passo[] = [
      ['cubo', {}], ['material', { usa: 'b', sel: TUDO }], ['mexe', { v: 2, f: 1 }], ['parte', { nome: 'x', faces: [0] }], ['mexe', { v: 3, f: 2 }], ['cubo', {}], ['mexe', { v: 2, f: 1 }],
    ];
    const n = igualNosTresCaminhos({ PASSOS: passos, MATERIAIS }, registro);
    const doPasso = (k: number) => n.procedencia.passos.find((p: any) => p.passo === k)?.saidas;
    expect(doPasso(2)?.vertices).toEqual([2]);
    expect(doPasso(2)?.faces).toEqual([1]);
    expect(doPasso(3)?.vertices).toEqual([]);
    expect(doPasso(4)?.vertices).toEqual([3]);
  });

  it('a declaração não vale para função de outro registro com o nome de uma operação do núcleo', () => {
    const material = {
      ...REGISTRO_OPERACOES.resolver('material'),
      executar(st: any) { st.V.get(0)[0] += 1; st.F.get(1).cor = '#123456'; },   // escreve onde `material` nunca escreve
    };
    const registro = { resolver: (nome: string) => (nome === 'material' ? material : REGISTRO_OPERACOES.resolver(nome)) };
    const n = igualNosTresCaminhos({ PASSOS: [['cubo', {}], ['material', { usa: 'a', sel: TUDO }]], MATERIAIS }, registro);
    expect(n.procedencia.passos.find((p: any) => p.passo === 1).saidas.vertices).toEqual([0]);
  });
});

describe('rotaciona, transladar e arranja declaram a escrita', () => {
  it('movem vértice no lugar e copiam sem o retrato inteiro, com a procedência da conta completa', () => {
    const o = (op: string, id: number) => ({ origem: { op, id } });
    const passos: Passo[] = [
      ['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 0.5, em: [2, 0, 0] }],
      ['rotaciona', { eixo: 'y', graus: 30, sel: o('cubo', 1) }], ['rotaciona', { eixo: 'x', graus: 0, sel: o('cubo', 1) }],
      ['transladar', { d: [0, 1, 0], sel: { v: [0, 1] } }], ['transladar', { d: [0, 0, 0], sel: o('cubo', 2) }],
      ['rotaciona', { eixo: 'z', graus: 10 }], ['transladar', { d: [1, 0, 0], sel: { v: [9999] } }],
      ['arranja', { modo: 'linear', total: 3, d: [0, 0, 3], origemId: 10, derivaDe: o('cubo', 2).origem, sel: o('cubo', 2) }],
      ['arranja', { modo: 'radial', total: 3, eixo: 'y', volta: 360, origemId: 11, derivaDe: o('cubo', 1).origem, sel: o('cubo', 1) }],
      ['transladar', { d: [0, 0, 1], sel: { f: [1] } }],
    ];
    const n = igualNosTresCaminhos({ PASSOS: passos });
    const doPasso = (k: number) => n.procedencia.passos.find((p: any) => p.passo === k)?.saidas;
    expect(doPasso(3)?.vertices).toEqual([]);          // girar 0 grau não muda nada
    expect(doPasso(4)?.vertices.length).toBe(2);
    expect(doPasso(5)?.vertices).toEqual([]);          // translação nula
    expect(doPasso(8)?.faces.length).toBe(12);         // duas cópias de um cubo de 6 faces
    expect(n.orfaos.map((x: any) => x.passo)).toEqual([7]);   // só o vértice inexistente do passo 7, e nenhuma recusa do arranja
  });
});

/** Um corte que muda faces de operando no lugar (as cortadas), cria pedaços, apaga faces e vértices, e passos declarados depois dele, que só leem um retrato certo. */
const corte = (op: string, id: number, solidos: unknown[]): Passo => [op, { origemId: id, solidos }];
const o = (op: string, id: number) => ({ origem: { op, id } });
const BASE: Passo[] = [
  ['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 0.6, em: [0.5, 0.5, 0.5] }], ['cubo', { origemId: 3, lado: 0.3, em: [-0.5, 0, 0] }],
];

describe('booleanas declaram o rastreio (faces criadas, apagadas e cortadas no lugar)', () => {
  it('subtrair: corte de canto, depois atributos e outro corte sobre o resultado', () => {
    const passos: Passo[] = [
      ...BASE,
      corte('subtrair', 10, [o('cubo', 1), o('cubo', 2)]),
      ['material', { usa: 'a', sel: o('subtrair', 10) }], ['parte', { nome: 'corpo', sel: o('subtrair', 10) }],
      ['rotaciona', { eixo: 'y', graus: 15, sel: o('cubo', 3) }],
      corte('subtrair', 11, [o('subtrair', 10), o('cubo', 3)]),
      ['liso', { angulo: 30, sel: o('subtrair', 11) }], ['transladar', { d: [0, 0, 1], sel: o('subtrair', 11) }],
    ];
    const n = igualNosTresCaminhos({ PASSOS: passos, MATERIAIS });
    expect(n.orfaos).toEqual([]);
    const doPasso = (k: number) => n.procedencia.passos.find((p: any) => p.passo === k)?.saidas;
    expect(doPasso(3)?.faces.length).toBeGreaterThan(6);                        // faces criadas e faces cortadas no lugar
    expect(doPasso(3)?.vertices.length).toBeGreaterThan(0);
  });

  it('subtrair que não toca no alvo, ferramenta no lugar e corte recusado também fecham', () => {
    const passos: Passo[] = [
      ...BASE, ['cubo', { origemId: 4, lado: 0.2, em: [5, 5, 5] }],
      corte('subtrair', 10, [o('cubo', 1), o('cubo', 4)]),
      corte('subtrair', 11, [o('subtrair', 10), o('cubo', 1)]),   // ferramenta já consumida: recusa
      corte('subtrair', 12, [o('subtrair', 10), o('cubo', 2), o('cubo', 3)]),
    ];
    igualNosTresCaminhos({ PASSOS: passos, MATERIAIS });
  });
});

describe('unir declara o rastreio', () => {
  it('união de sobreposição, de contato por face e de ferramentas disjuntas, com atributos depois', () => {
    const passos: Passo[] = [
      ...BASE, ['cubo', { origemId: 4, lado: 1, em: [1, 0, 0] }], ['cubo', { origemId: 5, lado: 0.2, em: [9, 9, 9] }],
      corte('unir', 10, [o('cubo', 1), o('cubo', 2)]),
      ['material', { usa: 'b', sel: o('unir', 10) }],
      corte('unir', 11, [o('unir', 10), o('cubo', 4)]),
      corte('unir', 12, [o('unir', 11), o('cubo', 5)]),
      ['parte', { nome: 'corpo', sel: o('unir', 12) }], ['rotaciona', { eixo: 'x', graus: 20, sel: o('unir', 12) }],
    ];
    const n = igualNosTresCaminhos({ PASSOS: passos, MATERIAIS });
    const doPasso = (k: number) => n.procedencia.passos.find((p: any) => p.passo === k)?.saidas;
    expect(n.orfaos.map((x: any) => x.motivo)).toEqual([]);
    expect(doPasso(5)?.faces.length).toBeGreaterThan(0);
  });
});

describe('intersectar declara o rastreio', () => {
  it('interseção de sobreposição, depois atributos e corte sobre o resultado', () => {
    const passos: Passo[] = [
      ...BASE,
      corte('intersectar', 10, [o('cubo', 1), o('cubo', 2)]),
      ['material', { usa: 'a', sel: o('intersectar', 10) }],
      corte('subtrair', 11, [o('intersectar', 10), o('cubo', 3)]),
      ['liso', { angulo: 40, sel: o('subtrair', 11) }],
    ];
    const n = igualNosTresCaminhos({ PASSOS: passos, MATERIAIS });
    expect(n.orfaos.map((x: any) => x.motivo)).toEqual([]);
    const doPasso = (k: number) => n.procedencia.passos.find((p: any) => p.passo === k)?.saidas;
    expect(doPasso(3)?.faces.length).toBeGreaterThan(0);
  });
});

describe('aberturaPorContorno declara o rastreio', () => {
  it('a chapa de prova, com a abertura, a lente e a aba (booleana de dentro, limpeza da costura e renumeração das paredes)', () => {
    const entrada = entradaDaReceita(receitaDaAbertura) as unknown as Entrada;
    const completo = igualNosTresCaminhos(entrada);
    const passo = entrada.PASSOS.findIndex((p) => p[0] === 'aberturaPorContorno');
    expect(passo).toBeGreaterThan(0);
    const saidas = completo.procedencia.passos.find((p: any) => p.passo === passo).saidas;
    expect(saidas.faces.length).toBeGreaterThan(10);
  }, 120_000);
});

describe('receitas reais do acervo: o atalho devolve a procedência da conta completa', () => {
  const PECAS = [
    'ambulancia', 'braco-robotico/ombro-tambor', 'caminhao-entrega', 'carro-policia', 'carro-sedan-compacto',
    'furgao', 'micro-ondas-branco', 'onibus-urbano', 'picape-compacta', 'suporte-tubo', 'trator-pa',
    /* limparLascas que funde vértices e reescreve faces no lugar (as rodas do sedã, que o fazem em 4 passos, ficam para a conferência do acervo) */
    'kukri',
  ];
  it.each(PECAS)('%s', async (nome) => {
    const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita(nome)));
    const entrada = entradaDaReceita(receita) as unknown as Entrada;
    const completo = igualNosTresCaminhos(entrada);
    expect(completo.procedencia.passos.length).toBeGreaterThan(0);
  }, 60_000);
});

describe('espelha declara a escrita (só acrescenta)', () => {
  it('espelho de tudo, de uma seleção, estrutural, com face no plano e atributos depois, com a procedência da conta completa', () => {
    const passos: Passo[] = [
      ['cubo', { origemId: 1, lado: 1, em: [1, 0, 0] }], ['cubo', { origemId: 2, lado: 1 }],
      ['material', { usa: 'a', sel: o('cubo', 1) }], ['parte', { nome: 'corpo', sel: o('cubo', 1) }],
      ['espelha', { eixo: 'x', pos: 0, origemId: 3, derivaDe: o('cubo', 1).origem, sel: o('cubo', 1) }],
      ['espelha', { eixo: 'x', pos: 0.5, sel: o('cubo', 2) }],          // cubo de 0 a 1 em x: o plano corta faces e solda vértices
      ['espelha', { eixo: 'y' }],                                       // tudo
      ['espelha', { eixo: 'z', faces: [9999] }], ['espelha', { eixo: 'w' }],   // recusas
      ['material', { usa: 'b', sel: o('espelha', 3) }], ['transladar', { d: [0, 1, 0], sel: o('espelha', 3) }],
    ];
    const n = igualNosTresCaminhos({ PASSOS: passos, MATERIAIS });
    const doPasso = (k: number) => n.procedencia.passos.find((p: any) => p.passo === k)?.saidas;
    expect(doPasso(4)?.faces.length).toBe(6);
    expect(doPasso(6)?.faces.length).toBeGreaterThan(12);
  });

  it.each(['empilhadeira/torre', 'aviao/asas'])('receita do acervo com espelha: %s', async (nome) => {
    const receita = receitaDoModulo(await importarReceita(resolverCaminhoReceita(nome)));
    const entrada = entradaDaReceita(receita) as unknown as Entrada;
    expect(entrada.PASSOS.some((p) => p[0] === 'espelha')).toBe(true);
    igualNosTresCaminhos(entrada);
  }, 60_000);

  it('defeito plantado: a declaração errada é recusada pelo modo conferido, e a tabela de fora só vale com ele', () => {
    const passos: Passo[] = [['cubo', { origemId: 1, lado: 1, em: [1, 0, 0] }], ['moveV', { v: 0, d: [0, 1, 0] }], ['espelha', { eixo: 'x' }]];
    const rodarCom = (escritaDeclarada: object, retrato = 'conferido') => nucleo(passos as any, {}, {}, {}, null, [], { retrato, escritaDeclarada });
    /* `moveV` escreve no lugar: declarada como só acrescenta, a conta rápida esconde o vértice movido */
    expect(() => rodarCom({ ...ESCRITA_DAS_OPERACOES, moveV: { V: 'acrescenta', F: 'acrescenta' } })).toThrow(/rastreio declarado de 'moveV' divergiu/);
    /* `espelha` cria: declarada como sem escrita, o tamanho do mapa não fecha e o atalho desiste para a conta completa, sem divergência */
    expect(() => rodarCom({ ...ESCRITA_DAS_OPERACOES, espelha: { V: 'nada', F: 'nada' } })).not.toThrow();
    expect(() => rodarCom(ESCRITA_DAS_OPERACOES)).not.toThrow();
    expect(() => rodarCom(ESCRITA_DAS_OPERACOES, 'rapido')).toThrow(/escritaDeclarada' só vale com retrato: 'conferido'/);
  });
});
