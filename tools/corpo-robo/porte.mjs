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
import { ENCOSTO, beiradasFacetadas, frisosCobertos, golaPelasCostas, mioloPelaGola, pecasSoltas, vaosNasEmendas } from '../../procedural/familias/corpo-robo/realista-conferencia.js';
import { MODELO } from '../../procedural/familias/corpo-robo/realista-porte.js';
import { conferirNivel, contatoDoNivel } from '../../procedural/familias/corpo-robo/realista-niveis-conferencia.js';
import { NIVEIS_LEVES, montarNivel } from '../../procedural/familias/corpo-robo/realista-niveis.js';
import { contatoDoRealista, medirRealista, montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { FICHAS, carregarFicha } from './postura.mjs';
import { desenharFolhas, postas } from './realista-imagens.mjs';

const MAO = /^(mao|indicador|medio|anelar|minimo|polegar)/, PERNA = /(coxa|joelho|canela)/;
/** O que mudar na ficha para um par de peças que se atravessa; `a` e `b` são os nomes delas. */
export function conselho(a, b) {
  const [um, outro] = [[a, b], [b, a]], tem = (x, y) => [um, outro].some(([p, q]) => x.test(p) && y.test(q));
  if (tem(MAO, PERNA)) return 'a mão raspa na perna: aumente --ombros, diminua --quadris ou, se for no joelho, --bracos';
  if (tem(MAO, /^(caixa|suporte)/)) return 'os dedos não fecham na caixa: traga --bracos, --pernas e --ombros para perto de 1';
  if (tem(/^antebraco/, /^caixa/)) return 'o antebraço encosta na caixa: aumente --bracos ou diminua --robustez';
  if (tem(/quadril/, /./)) return 'o quadril bate ao girar: diminua --quadris ou --robustez';
  return 'traga as escolhas para perto do comum, uma por vez, começando pela --robustez';
}
/* o que não tem medida que conserte: a forma quebrou no porte pedido */
const DO_GERADOR = 'nenhuma escolha conserta isto com certeza: volte ao último valor que passou e avise que o gerador falha aqui';
const DO_MOVIMENTO = { medidor: 'o medidor não chega a 1 m: aumente --bracos', palma: 'as palmas não apertam a caixa: traga --bracos para perto de 1', peso: 'o peso sai dos pés: diminua --pernas ou aumente --robustez' };

/* cada parte monta o robô e devolve as recusas dela: `{ falha, ajuste }` */
const par = (onde) => (x) => ({ falha: `${onde}${x.a} entra ${x.mm.toFixed(2)} mm em ${x.b} (${x.onde})`, ajuste: conselho(x.a, x.b) });
const FATIAS = 3;
const PARTES = {
  ...Object.fromEntries(Array.from({ length: FATIAS }, (_, i) => [`contato ${i + 1}`, (f, movimentos) => contatoDoRealista(montarRealista(f), { quadros: 12, extremos: true, parte: [i, FATIAS], movimentos }).map(par(''))])),
  forma: (f) => {
    const robo = montarRealista(f);
    return [
      ...pecasSoltas(robo.blocos, { encosto: ENCOSTO * robo.escala }).map((x) => ({ falha: `${x.peca} solta, a ${x.mm.toFixed(2)} mm`, ajuste: DO_GERADOR })),
      ...frisosCobertos(robo.blocos).map((x) => ({ falha: `${x.peca} está coberto em ${x.cobertos} de ${x.pontos} pontos`, ajuste: DO_GERADOR })),
      ...beiradasFacetadas(robo).map((x) => ({ falha: `a beirada de ${x.peca} aparece facetada, com ${x.mm.toFixed(1)} mm de quebra`, ajuste: DO_GERADOR })),
      ...[mioloPelaGola(robo.blocos)].filter((mm) => mm > 0).map((mm) => ({ falha: `o miolo do peito passa ${mm.toFixed(2)} mm da gola`, ajuste: DO_GERADOR })),
      ...[golaPelasCostas(robo.blocos)].filter((mm) => mm > 0).map((mm) => ({ falha: `a gola fura as costas em ${mm.toFixed(2)} mm`, ajuste: DO_GERADOR })),
      ...vaosNasEmendas(robo, { largura: ENCOSTO }).filter((v) => v.vazados).map((v) => ({ falha: `vê-se através da emenda ${v.nome}, em ${v.vazados} raios`, ajuste: DO_GERADOR })),
      ...robo.movimentos.flatMap((m) => medirRealista(robo, m).recusas.map((r) => ({ falha: `movimento ${m.id}: ${r}`, ajuste: DO_MOVIMENTO[r] ?? DO_GERADOR }))),
    ];
  },
  ...Object.fromEntries(Object.keys(NIVEIS_LEVES).map((nome) => [`nível ${nome}`, (f) => {
    const cheio = montarRealista(f), robo = montarNivel(f, nome, cheio);
    return [...conferirNivel(robo, nome, cheio).map((falha) => ({ falha: `nível ${nome}: ${falha}`, ajuste: DO_GERADOR })), ...contatoDoNivel(robo, nome, { quadros: 1, extremos: true }).map(par(`nível ${nome}: `))];
  }])),
};
export const NOMES_DAS_PARTES = Object.freeze(Object.keys(PARTES));

/** As recusas de uma ficha, sem repetição, como `{ falha, ajuste }`; as partes andam juntas, uma por processador. `movimentos` deixa o contato só neles; sem ele, são os oito. */
export async function provar(ficha, partes = NOMES_DAS_PARTES, movimentos = undefined) {
  const fila = [...partes], achadas = new Map();
  const uma = (parte) => new Promise((certo, errado) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { provar: ficha, parte, movimentos } });
    w.once('message', certo); w.once('error', errado); w.once('exit', () => errado(new Error(`a parte "${parte}" terminou sem resposta`)));
  });
  const operario = async () => { while (fila.length) for (const x of await uma(fila.shift())) achadas.set(x.falha.replace(/\.[ED]\b/g, '').replace(/ [\d.]+ mm.*$/, ''), x); };
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism(), fila.length) }, operario));
  return [...achadas.values()];
}

/** As folhas do robô ao lado do de referência: `inteiro`, em quatro rumos; `perto`, oito regiões dos dois; e `movimentos`, quatro dos dele. */
export async function desenhar(ficha, pasta) {
  const robos = { referencia: montarRealista(carregarFicha('realista')), novo: montarRealista(ficha) }, grupos = {}, k = ficha.altura / 1300;
  for (const [nome, robo] of Object.entries(robos)) { grupos[nome] = postas(robo); for (const [id, t] of [['andar', 0.05], ['agachar', 0.5], ['pegar', 0.62], ['medir', 0.5]]) grupos[`${nome}-${id}`] = postas(robo, id, t); }
  const vista = (grupo, rumo, cima, alvo, meiaAltura, w = 480, h = 820) => ({ grupo, w, h, alvo, meiaAltura, rumo, cima, titulo: grupo }), alto = Math.max(1, k);
  const dois = (rumo) => Object.keys(robos).map((n) => vista(n, rumo, 4, [0, 640 * alto, 40], 690 * alto));
  /* cada região nos dois robôs, para se ver o que já era do de referência */
  const regiao = (rumo, alvo, meia) => Object.entries(robos).map(([n, { ficha: f, arranjo: { p } }]) => vista(n, rumo, 8, alvo(p, f.altura / 1300), (meia * f.altura) / 1300, 480, 480));
  return desenharFolhas({
    inteiro: [[...dois(-30), ...dois(155)], [...dois(0), ...dois(-90)]],
    perto: [
      [...regiao(-25, (p, e) => [0, p.ombro + 50 * e, 0], 225), ...regiao(155, (p, e) => [0, p.ombro + 50 * e, 0], 225)],
      [...regiao(-25, (p) => [0, p.quadril, 0], 200), ...regiao(150, (p) => [0, p.quadril, 0], 200)],
      [...regiao(60, (p) => [p.ladoDoOmbro, p.cotovelo, 0], 200), ...regiao(50, (p, e) => [p.ladoDoOmbro - 30 * e, p.punho - 60 * e, 0], 130)],
      [...regiao(-35, (p) => [p.ladoDoQuadril, p.joelho, 0], 180), ...regiao(-35, (p, e) => [p.ladoDoQuadril, p.tornozelo + 40 * e, 20], 160)],
    ],
    movimentos: [[['andar', -60], ['agachar', -50], ['pegar', -50], ['medir', 0]].map(([id, rumo]) => vista(`novo-${id}`, rumo, 5, [0, 620 * k, 200 * k], 760 * k, 640))],
  }, grupos, pasta);
}

/* `--nome=valor` e `--nome`, só os que o comando conhece */
function opcoesDe(args, aceitas) {
  const opcoes = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v = true] = a.slice(2).split('='); return [k, v]; }));
  for (const k of Object.keys(opcoes)) if (!aceitas.includes(k)) throw new ErroDeFicha(`opção desconhecida "--${k}"; aceitas: ${aceitas.map((a) => `--${a}`).join(', ')}`);
  return opcoes;
}

const ESCOLHAS_ESCRITAS = ['npm run robo -- novo <nome> [--altura=... --robustez=... ...] [--trocar]', ...Object.entries(ESCOLHAS).map(([k, { comum, faixa, muda }]) => `  --${k.padEnd(9)} comum ${String(comum).padEnd(5)} de ${faixa.join(' a ')}: ${muda}`),
  '  --trocar   escreve por cima da ficha que já existe', 'Dois extremos juntos podem não caber; quem diz é npm run robo -- provar <nome>.'].join('\n');
const porCento = (x) => `${(x * 100).toFixed(1).replace('.', ',')}%`;

function novo(args) {
  const { trocar, ...opcoes } = opcoesDe(args, [...Object.keys(ESCOLHAS), 'trocar']), [nome] = args.filter((a) => !a.startsWith('--'));
  if (!nome) { console.log(ESCOLHAS_ESCRITAS); return 0; }
  if (!/^[a-z][a-z0-9-]*$/.test(nome)) throw new ErroDeFicha(`o nome vai em minúsculas, números e hífen; veio "${nome}"`);
  const arquivo = fileURLToPath(new URL(`${nome}.json`, FICHAS)), existe = existsSync(arquivo);
  if (nome === 'realista') throw new ErroDeFicha('"realista" é o robô de referência, e a ficha dele não se troca');
  if (existe && !trocar) throw new ErroDeFicha(`já existe ${arquivo}; use outro nome, ou --trocar para escrever por cima`);
  let ficha;
  try { ficha = fichaDoPorte({ nome, ...Object.fromEntries(Object.entries(opcoes).map(([k, v]) => [k, Number(v)])) }); } catch (e) {
    if (e instanceof ErroDeFicha) e.message += existe ? '. A ficha que já existia não mudou' : '. Nenhuma ficha foi gravada';
    throw e;
  }
  writeFileSync(arquivo, `${JSON.stringify(ficha, null, 2)}\n`);
  console.log(`${arquivo}\n${ficha.altura} mm de altura, motores de ${ficha.motorGrande.diametro}, ${ficha.motorMedio.diametro} e ${ficha.motorPequeno.diametro} mm`);
  const de = MODELO, medidas = { 'largura total': (f) => f.larguraTotal, 'entre ombros': (f) => 2 * f.meiaLarguraEntreOmbros, 'entre quadris': (f) => f.distanciaEntreQuadris, tronco: (f) => f.espessuraDoTronco, pernas: (f) => f.coxa + f.canela, 'braços': (f) => f.ombroAoPunho };
  console.log(`Em parte da altura, ao lado do de referência: ${Object.entries(medidas).map(([m, le]) => `${m} ${porCento(le(ficha) / ficha.altura)} (${porCento(le(de) / de.altura)})`).join(', ')}\nConfira com: npm run robo -- provar ${nome}`);
  return 0;
}

export async function rodar([comando, ...args]) {
  try {
    if (comando === 'novo') return novo(args);
    const opcoes = opcoesDe(args, ['sem-imagem']), [nome, saida] = args.filter((a) => !a.startsWith('--'));
    if (!nome) throw new ErroDeFicha('diga a ficha: npm run robo -- provar <nome ou arquivo> [pasta] [--sem-imagem]');
    const ficha = carregarFicha(nome);
    montarRealista(ficha);
    const recusas = await provar(ficha);
    for (const { falha, ajuste } of recusas) console.log(`RECUSA ${falha}${ajuste ? `\n   ${ajuste}` : ''}`);
    console.log(recusas.length ? `${ficha.nome}: ${recusas.length} recusa(s). Ajuste com npm run robo -- novo ${ficha.nome} ... --trocar e prove de novo` : `${ficha.nome}: passa em tudo (contato nos oito movimentos, peças presas, emendas, medidas e os três níveis leves). A forma quem aprova é a pessoa`);
    if (!opcoes['sem-imagem']) {
      try { await desenhar(ficha, saida ?? join('tmp/robo', basename(ficha.nome))); } catch (e) {
        /* sem navegador a prova continua valendo */
        if (!/browserType|Executable/.test(e.message)) throw e;
        console.log(`O desenho não saiu, porque o navegador do Playwright não foi achado; a conferência acima vale. Instale-o com "npx playwright install chromium" ou aponte um aberto em MODELAR_GUARDAS_NAVEGADOR_WS.`);
      }
    }
    return recusas.length ? 1 : 0;
  } catch (e) { if (!(e instanceof ErroDeFicha)) throw e; console.error(e.message); return 1; }
}

if (!isMainThread && workerData?.provar) parentPort.postMessage(PARTES[workerData.parte](workerData.provar, workerData.movimentos));
