/* porte.mjs — um robô novo a partir de poucas escolhas, sem mexer em código.
 *   npm run robo -- novo <nome> [--altura=1650 --robustez=1.2 --ombros=1 --quadris=1 --pernas=1 --bracos=1] [--trocar]   grava a ficha em fichas/<nome>.json
 *   npm run robo -- provar <ficha> [pasta] [--sem-imagem]   tudo o que o robô de referência passa, com o que ajustar em cada recusa, e as folhas ao lado dele; padrão: tmp/robo/<nome> */
import { existsSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { ErroDeFicha } from '../../procedural/familias/corpo-robo/ficha.js';
import { ESCOLHAS, fichaDoPorte } from '../../procedural/familias/corpo-robo/ficha-do-porte.js';
import { ENCOSTO, pecasSoltas, vaosNasEmendas } from '../../procedural/familias/corpo-robo/realista-conferencia.js';
import { conferirNivel, contatoDoNivel } from '../../procedural/familias/corpo-robo/realista-niveis-conferencia.js';
import { NIVEIS_LEVES, montarNivel } from '../../procedural/familias/corpo-robo/realista-niveis.js';
import { contatoDoRealista, medirRealista, montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { FICHAS, carregarFicha } from './postura.mjs';
import { desenharFolhas, postas } from './realista-imagens.mjs';

const MAO = /^(mao|indicador|medio|anelar|minimo|polegar)/, PERNA = /(coxa|joelho|canela)/;
/** O que mudar na ficha para um par de peças que se atravessa; `a` e `b` são os nomes delas. */
export function conselho(a, b) {
  const [um, outro] = [[a, b], [b, a]], tem = (x, y) => [um, outro].some(([p, q]) => x.test(p) && y.test(q));
  if (tem(MAO, PERNA)) return 'a mão raspa na perna: aumente --ombros ou diminua --quadris';
  if (tem(MAO, /^(caixa|suporte)/)) return 'os dedos não fecham na caixa: traga --bracos e --pernas para perto de 1';
  if (tem(/^antebraco/, /^caixa/)) return 'o antebraço encosta na caixa: aumente --bracos ou diminua --robustez';
  if (tem(/quadril/, /./)) return 'o quadril bate ao girar: diminua --quadris ou --robustez';
  return 'traga as escolhas para perto do comum, uma por vez, começando pela --robustez';
}
const DO_MOVIMENTO = { medidor: 'o medidor não chega a 1 m: aumente --bracos', palma: 'as palmas não apertam a caixa: traga --bracos para perto de 1', peso: 'o peso sai dos pés: diminua --pernas ou aumente --robustez' };

/* cada parte monta o robô e devolve as recusas dela: `{ falha, ajuste }` */
const par = (onde) => (x) => ({ falha: `${onde}${x.a} entra ${x.mm.toFixed(2)} mm em ${x.b} (${x.onde})`, ajuste: conselho(x.a, x.b) });
const FATIAS = 3;
const PARTES = {
  ...Object.fromEntries(Array.from({ length: FATIAS }, (_, i) => [`contato ${i + 1}`, (f) => contatoDoRealista(montarRealista(f), { quadros: 12, extremos: true, parte: [i, FATIAS] }).map(par(''))])),
  forma: (f) => {
    const robo = montarRealista(f);
    return [
      ...pecasSoltas(robo.blocos, { encosto: ENCOSTO * robo.escala }).map((x) => ({ falha: `${x.peca} solta, a ${x.mm.toFixed(2)} mm` })),
      ...vaosNasEmendas(robo).filter((v) => v.vazados).map((v) => ({ falha: `vê-se através da emenda ${v.nome}, em ${v.vazados} raios` })),
      ...robo.movimentos.flatMap((m) => medirRealista(robo, m).recusas.map((r) => ({ falha: `movimento ${m.id}: ${r}`, ajuste: DO_MOVIMENTO[r] }))),
    ];
  },
  ...Object.fromEntries(Object.keys(NIVEIS_LEVES).map((nome) => [`nível ${nome}`, (f) => {
    const robo = montarNivel(f, nome);
    return [...conferirNivel(robo, nome, montarRealista(f)).map((falha) => ({ falha: `nível ${nome}: ${falha}` })), ...contatoDoNivel(robo, nome, { quadros: 1, extremos: true }).map(par(`nível ${nome}: `))];
  }])),
};
export const NOMES_DAS_PARTES = Object.freeze(Object.keys(PARTES));

/** As recusas de uma ficha, sem repetição, como `{ falha, ajuste }`; as partes andam juntas, uma por processador. */
export async function provar(ficha, partes = NOMES_DAS_PARTES) {
  const fila = [...partes], achadas = new Map();
  const uma = (parte) => new Promise((certo, errado) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { provar: ficha, parte } });
    w.once('message', certo); w.once('error', errado);
  });
  const operario = async () => { while (fila.length) for (const x of await uma(fila.shift())) achadas.set(x.falha.replace(/\.[ED]\b/g, '').replace(/ [\d.]+ mm.*$/, ''), x); };
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism(), fila.length) }, operario));
  return [...achadas.values()];
}

/** As folhas do robô ao lado do de referência: inteiro em quatro rumos, as regiões de perto e quatro movimentos. */
export async function desenhar(ficha, pasta) {
  const robos = { referencia: montarRealista(carregarFicha('realista')), novo: montarRealista(ficha) }, grupos = {}, k = ficha.altura / 1300, { p } = robos.novo.arranjo;
  for (const [nome, robo] of Object.entries(robos)) { grupos[nome] = postas(robo); for (const [id, t] of [['andar', 0.05], ['agachar', 0.5], ['pegar', 0.62], ['medir', 0.5]]) grupos[`${nome}-${id}`] = postas(robo, id, t); }
  const vista = (grupo, rumo, cima, alvo, meiaAltura, h = 820) => ({ grupo, w: 480, h, alvo, meiaAltura, rumo, cima, titulo: grupo }), alto = Math.max(1, k);
  const dois = (rumo) => Object.keys(robos).map((n) => vista(n, rumo, 4, [0, 640 * alto, 40], 690 * alto)), perto = (rumo, alvo, meia) => vista('novo', rumo, 8, alvo, meia * k, 480);
  return desenharFolhas({
    inteiro: [[...dois(-30), ...dois(155)], [...dois(0), ...dois(-90)]],
    perto: [[perto(-25, [0, p.ombro + 50 * k, 0], 225), perto(155, [0, p.ombro + 50 * k, 0], 225), perto(-25, [0, p.quadril, 0], 200), perto(150, [0, p.quadril, 0], 200)], [perto(60, [p.ladoDoOmbro, p.cotovelo, 0], 200), perto(50, [p.ladoDoOmbro - 30 * k, p.punho - 60 * k, 0], 130), perto(-35, [p.ladoDoQuadril, p.joelho, 0], 180), perto(-35, [p.ladoDoQuadril, p.tornozelo + 40 * k, 20], 160)]],
    movimentos: [[['andar', -60], ['agachar', -50], ['pegar', -50], ['medir', 35]].map(([id, rumo]) => vista(`novo-${id}`, rumo, 5, [0, 620 * k, 60 * k], 720 * k))],
  }, grupos, pasta);
}

const opcoesDe = (args) => Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v = true] = a.slice(2).split('='); return [k, v]; }));

function novo([nome], { trocar, ...opcoes }) {
  if (!/^[a-z][a-z0-9-]*$/.test(nome ?? '')) throw new ErroDeFicha(`o nome vai em minúsculas, números e hífen; veio ${JSON.stringify(nome ?? '')}. Escolhas: ${Object.entries(ESCOLHAS).map(([k, e]) => `--${k}=${e.comum} (${e.faixa.join(' a ')}; ${e.muda})`).join(', ')}`);
  const arquivo = fileURLToPath(new URL(`${nome}.json`, FICHAS));
  if (existsSync(arquivo) && !trocar) throw new ErroDeFicha(`já existe ${arquivo}; use outro nome, ou --trocar para escrever por cima`);
  const ficha = fichaDoPorte({ nome, ...Object.fromEntries(Object.entries(opcoes).map(([k, v]) => [k, Number(v)])) });
  writeFileSync(arquivo, `${JSON.stringify(ficha, null, 2)}\n`);
  console.log(`${arquivo}\n${ficha.altura} mm de altura, ${ficha.larguraTotal} de largura, tronco de ${ficha.espessuraDoTronco}, motores de ${ficha.motorGrande.diametro}, ${ficha.motorMedio.diametro} e ${ficha.motorPequeno.diametro} mm\nConfira com: npm run robo -- provar ${nome}`);
  return 0;
}

export async function rodar([comando, ...args]) {
  const opcoes = opcoesDe(args), resto = args.filter((a) => !a.startsWith('--'));
  try {
    if (comando === 'novo') return novo(resto, opcoes);
    const ficha = carregarFicha(resto[0] ?? 'realista');
    montarRealista(ficha);
    const recusas = await provar(ficha);
    for (const { falha, ajuste } of recusas) console.log(`RECUSA ${falha}${ajuste ? `\n   ${ajuste}` : ''}`);
    console.log(recusas.length ? `${ficha.nome}: ${recusas.length} recusa(s). Ajuste com npm run robo -- novo ${ficha.nome} ... --trocar e prove de novo` : `${ficha.nome}: passa em tudo (contato nos oito movimentos, peças presas, emendas, medidas e os três níveis leves). A forma quem aprova é a pessoa`);
    if (!opcoes['sem-imagem']) await desenhar(ficha, resto[1] ?? join('tmp/robo', basename(ficha.nome)));
    return recusas.length ? 1 : 0;
  } catch (e) { if (!(e instanceof ErroDeFicha)) throw e; console.error(e.message); return 1; }
}

if (!isMainThread && workerData?.provar) parentPort.postMessage(PARTES[workerData.parte](workerData.provar));
