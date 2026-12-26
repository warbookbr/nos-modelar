/* rodar.mjs — a prova do script da Unity, que o CI não roda por não ter Unity. Obrigatória ao mexer em ../unity/:
     node modulos/pacote-gltf/prova-unity/rodar.mjs
   Monta pacotes dos casos dos testes, cria um projeto descartável na pasta temporária, roda Prova.cs nele e sai com 0 só se tudo passar.
   O editor sai de MODELAR_UNITY ou da instalação mais nova do Unity Hub. O glTFast vem do registro da Unity ou do cache dele. */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { montarPacote, sha256 } from '../src/index.js';
import { articulado, mexer } from '../tests/casos.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PROJETO = join(tmpdir(), 'modelar-prova-unity');
const PACOTES = join(PROJETO, 'Pacotes');

function editor() {
  if (process.env.MODELAR_UNITY) return process.env.MODELAR_UNITY;
  for (const [raiz, resto] of [['C:/Program Files/Unity/Hub/Editor', 'Editor/Unity.exe'], ['/Applications/Unity/Hub/Editor', 'Unity.app/Contents/MacOS/Unity'], [join(homedir(), 'Unity/Hub/Editor'), 'Editor/Unity']]) {
    if (!existsSync(raiz)) continue;
    const v = readdirSync(raiz).filter((x) => existsSync(join(raiz, x, resto))).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    if (v.length) return join(raiz, v[v.length - 1], resto);
  }
  throw new Error('Unity não encontrada; aponte o executável em MODELAR_UNITY.');
}

/* o corpo sintético, com um osso a mais quando `chapeu` */
function corpo(nivel, chapeu) {
  const x = articulado({ nivel });
  if (!chapeu) return x;
  return { ...x, bytes: mexer(x.bytes, (j) => {
    const k = j.nodes.push({ name: 'chapeu', translation: [0, 0.2, 0] }) - 1;
    const cabeca = j.nodes.find((n) => n.name === 'cabeca');
    cabeca.children = [...(cabeca.children ?? []), k];
    const a = j.animations[0];
    a.channels.push({ sampler: a.channels.find((c) => c.target.path === 'rotation').sampler, target: { node: k, path: 'rotation' } });
  }) };
}

const zero = { posicao: [0, 0, 0], giro: [0, 0, 0, 1] };
const COLISORES = [{ id: 'cranio', osso: 'cabeca', forma: 'esfera', ...zero, medidas: [0.12] }, { id: 'peito', osso: 'peito', forma: 'capsula', ...zero, medidas: [0.15, 0.3] }];
const QUADRIL = { id: 'quadril', osso: 'quadril', forma: 'esfera', ...zero, medidas: [0.14] };

function gravar(nome, id, versao, { chapeu = true, colisores = COLISORES, tabela = null, anterior = null, estragar = null } = {}) {
  const niveis = [['perto', 1500], ['longe', 5000]].map(([n, lados]) => ({ nome: n, ...corpo(lados, chapeu) }));
  const { arquivos } = montarPacote({
    id, versao, classe: 'medio', niveis: niveis.map(({ nome: n, bytes }) => ({ nome: n, bytes })), movimentos: niveis[0].movimentos,
    declaracoes: { encaixes: [{ id: 'na-mao', osso: 'mao.D', ...zero }], colisores }, tabela, versaoAnterior: anterior,
  });
  if (estragar) {
    const chave = `${id}/pacote.json`, m = JSON.parse(new TextDecoder().decode(arquivos.get(chave)));
    estragar(m, arquivos);
    arquivos.set(chave, new TextEncoder().encode(`${JSON.stringify(m, null, 1)}\n`));
  }
  for (const [c, bytes] of arquivos) {
    const para = join(PACOTES, nome, c);
    mkdirSync(dirname(para), { recursive: true });
    writeFileSync(para, bytes);
  }
}

/* troca um arquivo do pacote e registra o sha256 novo, para a recusa não vir do hash */
const trocar = (arquivos, m, id, caminho, bytes, novo = caminho) => {
  arquivos.delete(`${id}/${caminho}`);
  arquivos.set(`${id}/${novo}`, bytes);
  Object.assign(m.arquivos.find((a) => a.caminho === caminho), { caminho: novo, bytes: bytes.length, sha256: sha256(bytes) });
};

rmSync(join(PROJETO, 'Assets'), { recursive: true, force: true });
rmSync(PACOTES, { recursive: true, force: true });
rmSync(join(PROJETO, 'Packages/packages-lock.json'), { force: true });
mkdirSync(join(PROJETO, 'Assets/Editor'), { recursive: true });
mkdirSync(join(PROJETO, 'Packages'), { recursive: true });
writeFileSync(join(PROJETO, 'Packages/manifest.json'), `${JSON.stringify({ dependencies: { 'com.modelar.pacote': `file:${resolve(AQUI, '../unity').replaceAll('\\', '/')}` } }, null, 1)}\n`);
copyFileSync(join(AQUI, 'Prova.cs'), join(PROJETO, 'Assets/Editor/Prova.cs'));
writeFileSync(join(PROJETO, 'Assets/CoisaDoJogo.cs'), 'using UnityEngine;\npublic class CoisaDoJogo : MonoBehaviour { public Transform alvo; }\n');

for (const id of ['a', 'b']) {
  gravar('v1', id, '1.0.0');
  gravar('v11', id, '1.1.0', { colisores: [QUADRIL, ...COLISORES], anterior: '1.0.0' });
  gravar('v2', id, '2.0.0', { chapeu: false, colisores: [QUADRIL, ...COLISORES], anterior: '1.1.0', tabela: { ossos: { chapeu: null }, nos: { chapeu: null } } });
}
/* passam na conferência e falham depois da cópia */
gravar('quebrado', 'a', '1.2.0', { anterior: '1.0.0', estragar: (m, arq) => trocar(arq, m, 'a', 'modelo.perto.glb', new Uint8Array(64)) });
gravar('humano-ruim', 'a', '1.2.0', { anterior: '1.0.0', estragar: (m) => { m.esqueleto.avatar = 'humanoid'; m.esqueleto.mapaDeOssos = { Hips: 'quadril' }; } });
/* recusados antes da cópia */
gravar('script', 'a', '1.2.0', { estragar: (m, arq) => trocar(arq, m, 'a', 'modelo.perto.glb', new TextEncoder().encode('class X {}'), 'x.cs') });
gravar('osso', 'a', '1.2.0', { estragar: (m) => { m.colisores[0].osso = 'inexistente'; } });

const unity = editor();
const relatorio = join(PROJETO, 'prova.txt');
rmSync(relatorio, { force: true });
const r = spawnSync(unity, ['-batchmode', '-projectPath', PROJETO, '-executeMethod', 'Prova.Rodar', '-logFile', join(PROJETO, 'unity.log')], { stdio: 'ignore', timeout: 900000 });
console.log(existsSync(relatorio) ? readFileSync(relatorio, 'utf8') : `a prova não rodou; veja ${join(PROJETO, 'unity.log')}`);
console.log(`Unity saiu com ${r.status}; projeto em ${PROJETO}`);
process.exit(r.status === 0 ? 0 : 1);
