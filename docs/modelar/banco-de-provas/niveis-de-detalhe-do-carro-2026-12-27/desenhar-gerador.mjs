/* desenhar-gerador.mjs — as três imagens dos carros detalhados do gerador, com a página de `folha.mjs`: os quatro ao lado dos de hoje, os
   quatro de perto e o sedã do desenho ao lado do sedã do gerador. `node desenhar-gerador.mjs` grava as três;
   `node desenhar-gerador.mjs 19 [parte do nome]` grava as folhas dos 19 perfis, cada um de uma cor, inteiros e de perto por grupo;
   `node desenhar-gerador.mjs <pasta> <perfil> [vista]` grava as vistas ampliadas de um carro, para conferência. */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MATERIAIS, MATERIAL_DA_PARTE, MATERIAL_DO_VAO } from '../../../../procedural/pecas/carro-lowpoly-base/receita.js';
import { MATERIAL_DO_DETALHADO, parametrosDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { solidoDoCarro } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { carroNoNivel } from './carro.mjs';
import { abrir } from './folha.mjs';
import { malha } from './solidos.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CORES = { ...Object.fromEntries(Object.entries(MATERIAIS).map(([k, v]) => [k, v.cor])), placa: '#c9c8c0', espelho: '#a9b6bd' };
export const QUATRO = { base: 'Sedã', picape: 'Picape', van: 'Van', conversivel: 'Conversível' };
const MATERIAL = { ...MATERIAL_DA_PARTE, ...MATERIAL_DO_DETALHADO };
const DA_RODA = { aro: 'aro', fundo: 'bolsao', bordaDoAro: 'aro', calota: 'aro', ladoDoMiolo: 'aro', tampaDoMiolo: 'aro' };

/* o material de cada face, pelo nome dela, como a receita o dá pelas seleções */
function daFace(parte, nomes) {
  const nome = nomes[0].split(':')[1] ?? nomes[0];
  if (parte === 'rodas') return DA_RODA[nome] ?? 'pneu';
  if (parte === 'escapamento' && nomes[0].startsWith('recorte:')) return 'bolsao';
  if (parte !== 'carroceria') return MATERIAL[parte];
  const doVao = /vao(Piso|Prateleira|Frente|AtrasDoBanco|Fim|Lado)/.exec(nome);
  if (doVao) return { Piso: MATERIAL_DO_VAO.piso, Prateleira: MATERIAL_DO_VAO.prateleira }[doVao[1]] ?? MATERIAL_DO_VAO.padrao;
  if (/[cC]acamba.*[pP]iso|[pP]iso.*[cC]acamba/.test(nome)) return 'vidro';
  return /[aA]rco|Caixa/.test(nomes.join()) ? 'bolsao' : 'lataria';
}
export function carro(pedido) {
  const s = solidoDoCarro(parametrosDoCarro(pedido));
  const pecas = [];
  for (const parte of ['carroceria', ...Object.keys(MATERIAL).filter((k) => k !== 'carroceria')]) for (const c of parte === 'carroceria' ? [s.carroceria] : Object.values(s[parte] ?? {})) {
    pecas.push({ parte, vertices: c.vertices, triangulos: c.triangulos, materiais: c.faceDoTriangulo.map((f) => daFace(parte, c.faces[f].nomes)) });
  }
  return { pecas, triangulos: s.numeroDeTriangulos, E: s.esqueleto, s };
}

/* as vistas seguem o carro: a distância pelo comprimento e o alvo pelas linhas dele */
function vistas({ E }) {
  const { A } = E;
  const f = Math.max((A.zFrente - A.zTras) / 4120, A.altura / 1420);
  const zM = (A.zFrente + A.zTras) / 2;
  const X = A.meiaLargura;
  const luz = E.luzes.frente.pecas[0].y[1];
  const zP = E.janelas.dianteira?.[1][0] ?? E.portas.dianteira[1][0] - 40;
  const yPe = E.corpo.at(-1)[1];
  const porta = (E.portas.dianteira.at(-1)[0] + zP) / 2;
  const [l, a] = [760, 480];
  return {
    'De frente': { olho: [4300 * f, 2300 * f, 6200 * f + zM], alvo: [0, 0.42 * A.altura, zM + 60], campo: 21, l: 700, a: 430 },
    'De trás': { olho: [4300 * f, 2300 * f, -6200 * f + zM], alvo: [0, 0.42 * A.altura, zM - 60], campo: 21, l: 700, a: 430 },
    'De lado': { olho: [9000, 0.5 * A.altura, zM], alvo: [0, 0.5 * A.altura, zM], meia: 560 * f, sem: true, l: 700, a: 300 },
    Frente: { olho: [1500 * f, luz + 420, A.zFrente + 2600], alvo: [140, luz - 40, A.zFrente - 300], campo: 26, l, a },
    Traseira: { olho: [1500 * f, luz + 560, A.zTras - 2700], alvo: [140, luz - 20, A.zTras + 300], campo: 26, l, a },
    Roda: { olho: [X + 1780, 560, A.zD + 830], alvo: [X - 65, A.R + 60, A.zD], campo: 26, l, a },
    'Retrovisor e maçaneta': { olho: [X + 2180, yPe + 600, porta - 1100], alvo: [X - 65, yPe - 50, porta + 20], campo: 34, l, a },
  };
}
const milhar = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const nota = (c) => `(${milhar(c.triangulos)} triângulos)`;

/* os 19 perfis, com o nome em português e a cor da lataria de cada um, por grupo de folha de perto */
const GRUPOS = {
  sedas: { compacto: ['Sedã compacto', '#3f7d9e'], base: ['Sedã', '#8c423f'], baixo: ['Sedã baixo', '#c08a2e'], alto: ['Sedã alto', '#4f7f56'], grande: ['Sedã grande', '#2f3f5c'] },
  'hatch-perua-e-picapes': { hatch: ['Hatch', '#c4592f'], perua: ['Perua', '#5f7a4a'], picape: ['Picape', '#8a6d3f'], 'picape-estendida': ['Picape estendida', '#4a6a8c'], 'picape-dupla': ['Picape dupla', '#7d3a3a'] },
  'suvs-e-minivan': { 'suv-curto': ['SUV curto', '#b8862f'], suv: ['SUV', '#3e6b5c'], 'suv-longo': ['SUV longo', '#54586b'], minivan: ['Minivan', '#5a86a3'] },
  'vans-e-conversiveis': { van: ['Van', '#7f95a1'], 'van-furgao': ['Furgão', '#a8543a'], conversivel: ['Conversível', '#a02f35'], 'conversivel-compacto': ['Conversível compacto', '#3d8a86'], roadster: ['Roadster', '#c9a13a'] },
};
const OS_19 = Object.assign({}, ...Object.values(GRUPOS));
const [pasta, perfil, vista] = process.argv.slice(2);

const pagina = await abrir({ ...CORES, ...Object.fromEntries(Object.entries(OS_19).map(([p, [, cor]]) => [`lataria ${p}`, cor])) });
const linhas = async (nomes, colunas) => { const saida = []; for (const nome of nomes) for (const c of colunas) saida.push({ url: await pagina.desenhar(c.pecas, vistas(c)[nome]), legenda: nome }); return saida; };
const daCor = (p) => { const c = carro({ perfil: p, detalhe: 'detalhado' }); for (const q of c.pecas) q.materiais = q.materiais.map((m) => (m === 'lataria' ? `lataria ${p}` : m)); return c; };
const noTamanho = (v, l) => ({ ...v, l, a: Math.round((l * v.a) / v.l) });
if (pasta === '19') {
  const quer = (nome) => !perfil || nome.includes(perfil);
  const carros = Object.fromEntries(Object.keys(OS_19).map((p) => [p, daCor(p)]));
  for (const [arquivo, nome, titulo] of [['frente', 'De frente', 'Os 19 carros detalhados, de frente'], ['tras', 'De trás', 'Os 19 carros detalhados, de trás'], ['lado', 'De lado', 'Os 19 carros detalhados, de lado']]) if (quer(arquivo)) {
    const imagens = [];
    for (const [p, c] of Object.entries(carros)) imagens.push({ url: await pagina.desenhar(c.pecas, noTamanho(vistas(c)[nome], 620)), legenda: `${OS_19[p][0]} ${nota(c)}` });
    await pagina.montar(path.join(AQUI, `detalhados-19-${arquivo}.png`), titulo, 4, imagens);
  }
  for (const [grupo, daqui] of Object.entries(GRUPOS)) if (quer(grupo)) {
    const imagens = [];
    for (const nome of ['Frente', 'Traseira', 'Retrovisor e maçaneta', 'Roda']) for (const p of Object.keys(daqui)) imagens.push({ url: await pagina.desenhar(carros[p].pecas, noTamanho(vistas(carros[p])[nome], 600)), legenda: nome });
    await pagina.montar(path.join(AQUI, `detalhados-19-de-perto-${grupo}.png`), 'Os encontros das peças, de perto', Object.keys(daqui).map((p) => ({ nome: daqui[p][0], nota: nota(carros[p]) })), imagens);
  }
} else if (pasta) {
  const c = carro({ perfil, detalhe: process.env.SIMPLES ? 'simples' : 'detalhado' });
  for (const [nome, v] of Object.entries(vistas(c))) if (!vista || vista === nome) writeFileSync(path.join(pasta, `${perfil}-${nome.replace(/[^\p{L}]+/gu, '-')}.png`), Buffer.from((await pagina.desenhar(c.pecas, { ...v, l: v.l * 2, a: v.a * 2 })).split(',')[1], 'base64'));
} else {
  const novos = Object.fromEntries(Object.keys(QUATRO).map((p) => [p, carro({ perfil: p, detalhe: 'detalhado' })]));
  /* os quatro no nível novo e, embaixo de cada vista, os mesmos quatro de hoje */
  const deHoje = Object.fromEntries(Object.keys(QUATRO).map((p) => [p, carro({ perfil: p })]));
  const imagens = [];
  for (const nome of ['De frente', 'De trás', 'De lado']) for (const [titulo, carros] of [['Detalhado', novos], ['O de hoje', deHoje]]) for (const img of await linhas([nome], Object.values(carros))) imagens.push({ ...img, legenda: `${titulo}, ${nome.toLowerCase()}` });
  await pagina.montar(path.join(AQUI, 'quatro-detalhados.png'), 'Os quatro carros detalhados e os de hoje', Object.keys(QUATRO).map((p) => ({ nome: QUATRO[p], nota: `(${milhar(novos[p].triangulos)} triângulos; hoje, ${milhar(deHoje[p].triangulos)})` })), imagens);
  await pagina.montar(path.join(AQUI, 'quatro-detalhados-de-perto.png'), 'Os quatro carros detalhados de perto', Object.keys(QUATRO).map((p) => ({ nome: QUATRO[p], nota: nota(novos[p]) })), await linhas(['Frente', 'Traseira', 'Roda', 'Retrovisor e maçaneta'], Object.values(novos)));
  const { esqueleto, corpos } = carroNoNivel(2);
  const doDesenho = { E: esqueleto, pecas: corpos.map(({ grupo, m }) => malha(m, grupo === 'lataria' ? 0.6 : 0)) };
  doDesenho.triangulos = doDesenho.pecas.reduce((t, p) => t + p.triangulos.length, 0);
  await pagina.montar(path.join(AQUI, 'seda-do-desenho-e-do-gerador.png'), 'O sedã do desenho aprovado e o do gerador', [{ nome: 'O do desenho', nota: nota(doDesenho) }, { nome: 'O do gerador', nota: nota(novos.base) }], await linhas(['De frente', 'De trás', 'De lado', 'Frente', 'Traseira', 'Roda', 'Retrovisor e maçaneta'], [doDesenho, novos.base]));
}
await pagina.fechar();
