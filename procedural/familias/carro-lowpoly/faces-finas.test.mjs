/* As faces finas da lataria (a régua `LIMITE_DE_FACE_FINA`) fora do tamanho dos perfis: nos perfis e em pedidos sorteados em volta de cada um,
   o acerto (`solidoDoCarro`) as tira sem recusar pedido, sem somar triângulo, sem mudar as três medidas e com a superfície andando até 3 mm;
   o carro que já saía sem nenhuma continua com a mesma impressão.
 * ---
 * defeito: carro de tamanho qualquer com face fina, ou acerto que muda carro sem face fina, soma triângulo, abre a lataria, muda a medida
 *   pedida, recusa pedido que se construía ou anda a superfície mais de 3 mm
 * escopo: [procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/vidros.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 60
 * origem: 612 de 1.011 carros sorteados em volta dos perfis saíam com face fina, e só o tamanho do perfil era conferido, 2026-12-26
 * prova: procedural/familias/carro-lowpoly/faces-finas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { pontoNoTriangulo } from '../../nucleo/ponto-na-malha.js';
import { CONTRATO_LIDO, carroLowpoly } from './index.js';
import { finas, semAcerto } from './medir-picape.js';
import { desfazerFinas, facesFinas } from './solido.js';

const ALCANCE = 3;
const MEDIDAS = ['comprimento', 'largura', 'altura'];
const PERFIS = Object.keys(CONTRATO_LIDO.perfis);

/* o sorteio do banco de provas (docs/modelar/banco-de-provas/faces-finas-do-carro-2026-12-26/medir.mjs): cada medida a até 7% da do perfil */
function sorteados(perfil, quantos) {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const base = CONTRATO_LIDO.perfis[perfil].parametros;
  return Array.from({ length: quantos }, () => ({ perfil, ...Object.fromEntries(MEDIDAS.map((k) => [k, Math.round(((base[k] ?? CONTRATO_LIDO.parametros[k].padrao) * (0.93 + 0.14 * rnd())) / 10) * 10])) }));
}

/* o tamanho da lataria nos três eixos */
const tamanho = ({ carroceria: { vertices } }) => [0, 1, 2].map((e) => Math.max(...vertices.map((v) => v[e])) - Math.min(...vertices.map((v) => v[e])));

/* a maior distância de um ponto de `a` à superfície de `b`, numa grade de pontos em cada triângulo de `a` que não está em `b` */
const PARTES = 6;
function anda(a, b) {
  const chave = (m, t) => t.map((k) => m.vertices[k].join()).sort().join('|');
  const iguais = new Set(b.triangulos.map((t) => chave(b, t)));
  const alvo = b.triangulos.map((t) => t.map((k) => b.vertices[k]));
  let maior = 0;
  for (const t of a.triangulos) {
    if (iguais.has(chave(a, t))) continue;
    const [A, B, C] = t.map((k) => a.vertices[k]);
    for (let i = 0; i <= PARTES; i += 1) for (let j = 0; i + j <= PARTES; j += 1) {
      const p = A.map((v, e) => v + ((B[e] - v) * i + (C[e] - v) * j) / PARTES);
      let perto = Infinity;
      for (const T of alvo) {
        const q = pontoNoTriangulo(p, ...T);
        perto = Math.min(perto, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
        if (perto < 1e-6) break;
      }
      maior = Math.max(maior, perto);
    }
  }
  return maior;
}
const superficie = (a, b) => Math.max(anda(a, b), anda(b, a));

/* o que o acerto estragou, por nome */
function estragos(antes, depois) {
  const tinha = finas(antes);
  if (!tinha) return antes.impressao === depois.impressao ? [] : ['mudou sem ter face fina'];
  const [t, u] = [tamanho(antes), tamanho(depois)];
  return [
    !depois.carroceria.fechado && 'aberta',
    depois.numeroDeTriangulos > antes.numeroDeTriangulos && 'mais triângulos',
    t.some((v, e) => Math.abs(v - u[e]) > 1e-6) && 'medida',
    superficie(antes.carroceria, depois.carroceria) > ALCANCE && 'superfície',
  ].filter(Boolean);
}
const tentar = (construir, pedido) => { try { return construir(pedido); } catch { return null; } };

describe('as faces finas do carro low poly', () => {
  it('nenhum perfil tem face fina, nem a van e o conversível dos pedidos em que ela apareceu, e sem o acerto elas voltam', () => {
    const pedidos = [...PERFIS.map((perfil) => ({ perfil })), { perfil: 'van', comprimento: 4600, largura: 1850, altura: 1950 }, { perfil: 'conversivel', comprimento: 4650, largura: 1800, altura: 1400 }];
    expect(pedidos.filter((p) => finas(carroLowpoly(p)))).toEqual([]);
    /* defeito plantado: os mesmos pedidos sem o acerto */
    expect(pedidos.filter((p) => finas(semAcerto(p))).map(({ perfil }) => perfil).sort()).toEqual(['baixo', 'base', 'conversivel', 'grande', 'hatch', 'van']);
  });

  it('em pedidos sorteados em volta de cada perfil, o acerto tira as faces finas sem estragar o carro', () => {
    let deAntes = 0;
    const sobraram = [];
    for (const perfil of PERFIS) {
      for (const pedido of sorteados(perfil, 5)) {
        const rotulo = JSON.stringify(pedido);
        const antes = tentar(semAcerto, pedido);
        const depois = tentar(carroLowpoly, pedido);
        expect(Boolean(depois), rotulo).toBe(Boolean(antes));
        if (!antes) continue;
        if (finas(antes)) deAntes += 1;
        if (finas(depois)) sobraram.push(pedido);
        expect(estragos(antes, depois), rotulo).toEqual([]);
      }
    }
    /* a que sobra é a da linha da cabine que cruza o arco de trás a 1,7 mm de um vértice dele; em 1.011 carros, são 6 com alguma */
    expect(sobraram).toEqual([{ perfil: 'picape-dupla', comprimento: 5120, largura: 1730, altura: 1570 }]);
    /* o sorteio exercita o acerto */
    expect(deAntes).toBeGreaterThan(PERFIS.length);
  });

  it('a conferência acusa a superfície que andou, a medida trocada, o triângulo a mais, a casca aberta e o carro sem face fina que mudou', () => {
    const antes = semAcerto();
    const depois = carroLowpoly();
    const malha = (carroceria) => ({ ...depois, carroceria: { ...depois.carroceria, ...carroceria } });
    /* o vértice mais ao fundo da lataria não muda as medidas; o mais alto muda */
    const mover = (k, d) => depois.carroceria.vertices.map((v, i) => (i === k ? v.map((c, e) => c + d[e]) : v));
    const dentro = depois.carroceria.vertices.findIndex((v) => tamanho(malha({ vertices: depois.carroceria.vertices.filter((q) => q !== v) })).every((x, e) => Math.abs(x - tamanho(depois)[e]) < 1e-9));
    expect(estragos(antes, malha({ vertices: mover(dentro, [-8, 8, 8].map((d, e) => (e === 0 ? -Math.sign(depois.carroceria.vertices[dentro][0]) * 8 : d))) }))).toContain('superfície');
    const topo = depois.carroceria.vertices.reduce((m, v, i, todos) => (v[1] > todos[m][1] ? i : m), 0);
    expect(estragos(antes, malha({ vertices: mover(topo, [0, 1, 0]) }))).toEqual(['medida']);
    expect(estragos(antes, { ...depois, numeroDeTriangulos: antes.numeroDeTriangulos + 1 })).toEqual(['mais triângulos']);
    expect(estragos(antes, malha({ fechado: false }))).toEqual(['aberta']);
    const semFina = carroLowpoly({ perfil: 'compacto' });
    expect(estragos(semFina, { ...semFina, impressao: 'outra' })).toEqual(['mudou sem ter face fina']);
  });

  it('desfazerFinas junta o vértice alinhado na aresta, com a casca fechada, e deixa a face fina que pediria andar mais que a tolerância', () => {
    /* um tetraedro com um vértice no meio de uma aresta e outro a 0,2 mm dela, que sai do plano da face `fora` mm */
    const malha = (fora) => {
      const vertices = [[0, 0, 0], [1000, 0, 0], [0, 1000, 0], [0, 0, 1000], [500, 0, 0]];
      const triangulos = [[0, 2, 4], [4, 2, 1], [0, 4, 3], [4, 1, 3], [0, 3, 2], [1, 2, 3]];
      /* o vértice 5 parte o triângulo [0, 2, 4] junto da aresta 0-4 */
      vertices.push([250, 0.2, -fora]);
      triangulos.splice(0, 1, [0, 2, 5], [5, 2, 4], [0, 5, 4]);
      return { vertices, triangulos, faces: triangulos.map((_, i) => i) };
    };
    const fechada = (tris) => { const arestas = new Set(tris.flatMap(([a, b, c]) => [`${a},${b}`, `${b},${c}`, `${c},${a}`])); return [...arestas].every((a) => arestas.has(a.split(',').reverse().join())); };
    const reta = malha(0);
    expect(fechada(reta.triangulos)).toBe(true);
    expect(facesFinas(reta)).toBeGreaterThan(0);
    const limpa = desfazerFinas(reta.vertices, reta.triangulos, reta.faces, 0.6);
    expect(facesFinas(limpa)).toBe(0);
    expect(fechada(limpa.triangulos)).toBe(true);
    /* o vértice a 2 mm da face só sai com tolerância para isso */
    const torta = malha(2);
    expect(facesFinas(desfazerFinas(torta.vertices, torta.triangulos, torta.faces, 0.6))).toBeGreaterThan(0);
    expect(facesFinas(desfazerFinas(torta.vertices, torta.triangulos, torta.faces, 3))).toBe(0);
  });
});
