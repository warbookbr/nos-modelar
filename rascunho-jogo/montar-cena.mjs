// Monta a imagem da cena de referência na câmera do jogo a partir de rascunho-jogo/cena-referencia.json.
// Uso: node rascunho-jogo/montar-cena.mjs --saida=<png> [--maximo] [--alvo=x,y,z] [--distancia=40] [--largura=1280] [--altura=720] [--titulo=texto]
// --maximo aplica lotes.jogador.maximo: soma modulos_extras e tira modulos_removidos.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || `--${n}=${d ?? ''}`).split('=').slice(1).join('=');
const saida = arg('saida'); if (!saida) { console.error('uso: node rascunho-jogo/montar-cena.mjs --saida=<png> [--maximo]'); process.exit(2); }
const cena = JSON.parse(readFileSync(resolve(raiz, 'rascunho-jogo/cena-referencia.json'), 'utf8'));
let itens = cena.itens;
if (process.argv.includes('--maximo')) {
  const mx = cena.lotes.jogador.maximo; const fora = new Set(mx.modulos_removidos);
  itens = [...itens.filter((i) => !fora.has(i.id)), ...mx.modulos_extras];
}
const alvo = arg('alvo') ? arg('alvo').split(',').map(Number) : cena.camera.alvo;
const cfg = {
  largura: Number(arg('largura', 1280)), altura: Number(arg('altura', 720)), modo: 'cena', alvo, fov: cena.camera.fov_graus, distancia: Number(arg('distancia', cena.camera.distancia)),
  ...(arg('titulo') ? { titulo: arg('titulo') } : {}),
  itens: itens.map((i) => ({ rotulo: i.id, glbs: [resolve(raiz, 'entregas/jogo', i.peca)], pos: i.pos, rotY: i.rotY })),
};
const tmp = join(mkdtempSync(join(tmpdir(), 'cena-')), 'cfg.json');
writeFileSync(tmp, JSON.stringify(cfg));
execFileSync('node', [resolve(raiz, 'rascunho-jogo/prancha.mjs'), tmp, `--saida=${resolve(saida)}`], { stdio: 'inherit' });
