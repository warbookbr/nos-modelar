/* medir.mjs — o custo de 40 cópias num executável e a procura do instalador num projeto com muitos prefabs, num comando:
     node modulos/pacote-gltf/prova-unity/medir.mjs <saida> <id>[,<id>...] [--clipe=<id>] [--rodadas=5] [--prefabs=5000] [--so=copias|prefabs]
   `<saida>` é a pasta com os pacotes e a comum. Abre uma janela por rodada. Tempo só vale com a máquina parada: o roteiro mede a carga
   antes de cada rodada e marca as que começaram ocupadas. Recusa a medida quando um pacote tem imagem e a cena não mostra. */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { lerGlb } from '../../exportador-gltf/src/glb.js';
import { AQUI, projeto, rodar } from './unity.mjs';

const soltos = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const opcao = (nome, padrao) => process.argv.find((a) => a.startsWith(`--${nome}=`))?.slice(nome.length + 3) ?? padrao;
if (soltos.length !== 2) { console.error('uso: node medir.mjs <saida> <id>[,<id>...] [--clipe=] [--rodadas=] [--prefabs=] [--so=copias|prefabs]'); process.exit(2); }
const [saida, ids] = [resolve(soltos[0]), soltos[1]];
const so = opcao('so', null), rodadas = Number(opcao('rodadas', 5)), prefabs = opcao('prefabs', '5000');
const PROJETO = join(tmpdir(), 'modelar-medida');
const argumentos = ['-medirOrigem', saida, '-medirIds', ids, '-medirPrefabs', prefabs];

/* a fração ocupada do processador em 2 s, e a da placa quando há nvidia-smi */
function carga() {
  const soma = () => cpus().reduce((r, c) => { const t = c.times; return [r[0] + t.idle, r[1] + t.idle + t.user + t.sys + t.nice + t.irq]; }, [0, 0]);
  const antes = soma();
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000);
  const depois = soma();
  const placa = spawnSync('nvidia-smi', ['--query-gpu=utilization.gpu', '--format=csv,noheader,nounits'], { encoding: 'utf8' });
  return { processador: Math.round(100 * (1 - (depois[0] - antes[0]) / (depois[1] - antes[1]))), placa: placa.status === 0 ? Number(placa.stdout.trim().split('\n')[0]) : null };
}
const ocupadas = [];
/* cada medida diz a carga com que começou, e a que começou ocupada fica marcada */
function antesDe(nome) {
  const c = carga(), ocupada = c.processador > 15 || c.placa > 15;
  if (ocupada) ocupadas.push(nome);
  console.log(`${nome}: processador ${c.processador}%, placa ${c.placa ?? '?'}% antes${ocupada ? ' — OCUPADA' : ''}`);
}
antesDe('máquina');

function preparar() {
  projeto(PROJETO);
  copyFileSync(join(AQUI, 'Medidor.cs'), join(PROJETO, 'Assets/Medidor.cs'));
  copyFileSync(join(AQUI, 'Medir.cs'), join(PROJETO, 'Assets/Editor/Medir.cs'));
}
const falhou = () => { console.error(`falhou; veja ${join(PROJETO, 'unity.log')}`); process.exit(1); };

/* quantas imagens cada caso tem de mostrar, lidas dos .glb de origem, sem passar pela Unity */
const imagensDe = Object.fromEntries(ids.split(',').map((id) => [id, Math.max(0, ...readdirSync(join(saida, id)).filter((f) => f.endsWith('.glb')).map((f) => lerGlb(readFileSync(join(saida, id, f))).json.images?.length ?? 0))]));
function conferirImagens(linha) {
  const caso = linha.split(' ')[0].replace(/-(perto|longe)$/, '');
  const esperadas = caso === 'misto' ? Object.values(imagensDe).reduce((a, b) => a + b, 0) : imagensDe[caso] ?? 0;
  const vistas = Number(/ imagens=(\d+)/.exec(linha)?.[1]);
  if (vistas >= esperadas) return;
  console.error(`recusado: '${linha.split(' ')[0]}' tem ${esperadas} imagem(ns) no pacote e a cena mostra ${vistas}. A medida seria de um objeto sem a pintura; veja ${join(PROJETO, 'unity.log')}`);
  process.exit(1);
}

if (so !== 'prefabs') {
  preparar();
  rmSync(join(PROJETO, 'executavel'), { recursive: true, force: true });
  if (rodar(PROJETO, 'Medir.Copias', argumentos) !== 0) falhou();
  const executavel = join(PROJETO, 'executavel', process.platform === 'win32' ? 'medida.exe' : process.platform === 'darwin' ? 'medida.app/Contents/MacOS/medida' : 'medida');
  const casos = new Map();
  let maquina = '';
  for (let i = 1; i <= rodadas; i += 1) {
    const texto = join(PROJETO, `copias-${i}.txt`);
    antesDe(`rodada ${i}`);
    rmSync(texto, { force: true });
    spawnSync(executavel, ['-logFile', join(PROJETO, `copias-${i}.log`), '-medirSaida', texto, ...(opcao('clipe', null) ? ['-medirClipe', opcao('clipe', null)] : [])], { stdio: 'ignore', timeout: 300000 });
    if (!existsSync(texto)) falhou();
    for (const linha of readFileSync(texto, 'utf8').trim().split('\n')) {
      if (!linha.includes(' principal=')) { maquina = linha; continue; }
      conferirImagens(linha);
      const [caso, ...campos] = linha.split(' ');
      const m = casos.get(caso) ?? casos.set(caso, {}).get(caso);
      for (const campo of campos) { const [k, v] = campo.split('='); (m[k] ??= []).push(v); }
    }
  }
  const mediana = (v) => [...v].map(Number).sort((a, b) => a - b)[Math.floor(v.length / 2)];
  for (const [caso, m] of casos) console.log(`${caso}: ${Object.entries(m).map(([k, v]) => (['principal', 'desenho', 'gpu'].includes(k) ? `${k}=${mediana(v).toFixed(2)}ms` : `${k}=${[...new Set(v)].join('|')}`)).join(' ')}`);
  console.log(maquina);
}
if (so !== 'copias') {
  preparar();
  antesDe('procura nos prefabs');
  if (rodar(PROJETO, 'Medir.Prefabs', argumentos) !== 0) falhou();
  console.log(readFileSync(join(PROJETO, 'prefabs.txt'), 'utf8').trim());
}
if (ocupadas.length) console.log(`começaram com a máquina ocupada: ${ocupadas.join(', ')}. Os tempos delas são teto, e não valor limpo; repita com a máquina parada.`);
