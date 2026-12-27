/* unity.mjs — o que os roteiros daqui têm em comum: achar o editor, montar um projeto descartável que usa ../unity/ e rodar um método nele. */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const AQUI = dirname(fileURLToPath(import.meta.url));

export function editor() {
  if (process.env.MODELAR_UNITY) return process.env.MODELAR_UNITY;
  for (const [raiz, resto] of [['C:/Program Files/Unity/Hub/Editor', 'Editor/Unity.exe'], ['/Applications/Unity/Hub/Editor', 'Unity.app/Contents/MacOS/Unity'], [join(homedir(), 'Unity/Hub/Editor'), 'Editor/Unity']]) {
    if (!existsSync(raiz)) continue;
    const v = readdirSync(raiz).filter((x) => existsSync(join(raiz, x, resto))).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    if (v.length) return join(raiz, v[v.length - 1], resto);
  }
  throw new Error('Unity não encontrada; aponte o executável em MODELAR_UNITY.');
}

/** Um projeto sem Assets, com o pacote UPM daqui; a Library fica de uma rodada para outra. */
export function projeto(pasta) {
  rmSync(join(pasta, 'Assets'), { recursive: true, force: true });
  rmSync(join(pasta, 'Packages/packages-lock.json'), { force: true });
  mkdirSync(join(pasta, 'Assets/Editor'), { recursive: true });
  mkdirSync(join(pasta, 'Packages'), { recursive: true });
  writeFileSync(join(pasta, 'Packages/manifest.json'), `${JSON.stringify({ dependencies: { 'com.modelar.pacote': `file:${resolve(AQUI, '../unity').replaceAll('\\', '/')}` } }, null, 1)}\n`);
}

/** Roda `metodo` em lote e devolve o código de saída. */
export function rodar(pasta, metodo, argumentos = []) {
  return spawnSync(editor(), ['-batchmode', '-projectPath', pasta, '-executeMethod', metodo, '-logFile', join(pasta, 'unity.log'), ...argumentos], { stdio: 'ignore', timeout: 1800000 }).status;
}
