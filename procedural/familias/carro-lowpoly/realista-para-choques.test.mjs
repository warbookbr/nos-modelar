/* Os para-choques em peças do carro realista: cada um fechado e de um pedaço só, a fresta igual em toda a volta, a chapa contínua de um lado ao outro, sobretudo no ombro do arco, o fundo escuro e a saída livre, e a prova de que cada defeito plantado reprova.
 * ---
 * defeito: para-choque solto da linha, com a fresta mais larga de um lado, com degrau em cima do ombro do arco, com a cor da lataria ou um vazio dentro da fresta, ou preso atrás de uma peça do carro, sem ninguém acusar
 * escopo: [procedural/familias/carro-lowpoly/realista-para-choques.js, procedural/familias/carro-lowpoly/conferencia-dos-para-choques.js, procedural/familias/carro-lowpoly/realista.js]
 * camada: lento
 * teto: 500
 * origem: em 2026-12-31 os para-choques saíram da carroceria; no primeiro corte a fresta do SUV longo ia de 3,6 a 5,3 mm no ombro do arco, e nenhuma conferência a media
 * prova: procedural/familias/carro-lowpoly/realista-para-choques.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirParaChoques } from './conferencia-dos-para-choques.js';
import { carroRealistaDe } from './index.js';
import { comPecas, mexer } from './provas-do-realista.mjs';

const TEMPO = 400_000;
const carro = () => carroRealistaDe({ construcao: 'portas', farol: 'regua', perfil: 'compacto' });
const acusa = (mudado, frase) => expect(conferirParaChoques(mudado).defeitos).toContainEqual(expect.stringMatching(frase));

it('os dois para-choques saem inteiros, com a fresta e a chapa certas em toda a volta e no ombro do arco', () => {
  const { medidas, defeitos } = conferirParaChoques(carro());
  expect(defeitos).toEqual([]);
  for (const { noOmbro, raios } of Object.values(medidas.paraChoques)) { expect(noOmbro).toBeGreaterThan(10); expect(raios).toBeGreaterThan(300); }
  /* o carro fechado não tem para-choque em peça, e nada se mede nele */
  expect(conferirParaChoques({ corpos: [] })).toEqual({ medidas: {}, defeitos: [] });
}, TEMPO);

it('a peça fora do lugar, com degrau no ombro ou em dois pedaços reprova', () => {
  const c = carro();
  const { A } = c.esqueleto;
  acusa(comPecas(c, { paraChoqueDianteiro: mexer(([x, y, z]) => [x, y - 1, z]) }), /a fresta do para-choque dianteiro tem 5\.\d+ mm/);
  acusa(comPecas(c, { paraChoqueTraseiro: mexer(([x, y, z]) => [x, y, z - 3]) }), /difere [\d.]+ mm perto de .*, e o limite é 2$/);
  /* só a chapa perto do arco vai 1,6 mm para fora: na frente do carro nada muda */
  acusa(comPecas(c, { paraChoqueDianteiro: mexer(([x, y, z]) => (Math.abs(x) > 0.8 * A.meiaLargura && Math.hypot(z - A.zD, y - A.R) < A.raioDoArco + 75 ? [x + 1.6 * Math.sign(x), y, z] : [x, y, z])) }), /no ombro do arco, e o limite é 1$/);
  /* a mesma chapa inclinada 10 graus embaixo da linha */
  const yT = c.divisas.traseiro.y;
  acusa(comPecas(c, { paraChoqueTraseiro: mexer(([x, y, z]) => (Math.abs(x) > 0.8 * A.meiaLargura && Math.hypot(z - A.zT, y - A.R) < A.raioDoArco + 75 ? [x - Math.sign(x) * 0.18 * (yT - y), y, z] : [x, y, z])) }), /graus perto de .*, no ombro do arco, e o limite é 8$/);
  acusa(comPecas(c, { paraChoqueTraseiro: (p) => { const k = p.vertices.length; const caixote = [[0, 0, 0], [30, 0, 0], [0, 30, 0], [0, 0, 30]].map(([x, y, z]) => [x, y + 900, z + A.zTras - 200]); return { ...p, vertices: [...p.vertices, ...caixote], triangulos: [...p.triangulos, [k, k + 2, k + 1], [k, k + 1, k + 3], [k, k + 3, k + 2], [k + 1, k + 2, k + 3]], etiquetas: [...p.etiquetas, ...Array(4).fill({ material: 'mascara' })] }; } }), /o traseiro tem 2 pedaço/);
  expect(conferirParaChoques({ ...c, corpos: c.corpos.filter((q) => q.nome !== 'paraChoqueTraseiro') }).defeitos).toEqual(['para-choque: há 0 peça(s) no traseiro, e devia haver uma']);
}, TEMPO);

it('a cor da lataria ou o vazio atrás da fresta e a peça presa no carro reprovam', () => {
  const c = carro();
  const { A } = c.esqueleto;
  const naAba = ({ recuo }) => recuo === 15.5;
  const pintada = comPecas(c, { carroceria: (p) => ({ ...p, etiquetas: p.etiquetas.map((e) => (e.material === 'bolsao' ? { ...e, material: 'lataria' } : e)) }) });
  acusa(pintada, /pela fresta do para-choque dianteiro, .* dá na cor da lataria/);
  acusa(pintada, /fundo: sem o para-choque traseiro/);
  /* a aba 60 mm mais funda, que é vazio para quem olha pela fresta */
  const semAba = comPecas(c, { carroceria: (p) => { const daAba = new Set(p.triangulos.flatMap((t, i) => (naAba(p.etiquetas[i]) ? t : []))); return { ...p, vertices: p.vertices.map(([x, y, z], v) => (daAba.has(v) ? [0.9 * x, y, z - Math.sign(z) * 90] : [x, y, z])) }; } });
  acusa(semAba, /raio\(s\) erram, e um passa/);
  /* a peça com um furo de um palmo na chapa, longe da divisa: só o raio que chega de fora o vê */
  const furada = comPecas(c, { paraChoqueTraseiro: (p) => ({ ...p, vertices: p.vertices.map(([x, h, s]) => (Math.abs(x) < 150 && h < A.R + 120 ? [x, h, s + 14] : [x, h, s])) }) });
  acusa(furada, /chapa: em \d+ de \d+ lugares do para-choque traseiro/);
  /* um gancho do carro à frente da peça */
  const [y, z] = [A.R + 40, A.zFrente + 30];
  const canto = (x, h, f) => [x * 60, y + h * 30, z + f * 12];
  const gancho = { parte: 'carroceria', nome: 'gancho', vertices: [canto(-1, -1, -1), canto(1, -1, -1), canto(1, 1, -1), canto(-1, 1, -1), canto(-1, -1, 1), canto(1, -1, 1), canto(1, 1, 1), canto(-1, 1, 1)], triangulos: [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [2, 3, 7], [2, 7, 6], [1, 2, 6], [1, 6, 5], [0, 4, 7], [0, 7, 3]], etiquetas: Array(12).fill({ material: 'aro' }) };
  acusa({ ...c, corpos: [...c.corpos, gancho] }, /saída: o para-choque dianteiro, a \d+ mm do lugar, atravessa/);
}, TEMPO);
