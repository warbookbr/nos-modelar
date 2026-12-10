// Monta a imagem da cena de referência na câmera do jogo a partir de rascunho-jogo/cena-referencia.json.
// Uso: node rascunho-jogo/montar-cena.mjs --saida=<png> [--nivel=n1|n2|n3] [--comodo] [--alvo=x,y,z] [--distancia=40] [--largura=1280] [--altura=720] [--titulo=texto]
// --nivel=n2|n3 soma modulos_extras e tira modulos_removidos de cada nível (n3 inclui o n2); --comodo troca a tampa da casa pelo cômodo de expansão.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || `--${n}=${d ?? ''}`).split('=').slice(1).join('=');
const saida = arg('saida'); if (!saida) { console.error('uso: node rascunho-jogo/montar-cena.mjs --saida=<png> [--nivel=n1|n2|n3]'); process.exit(2); }
const cena = JSON.parse(readFileSync(resolve(raiz, 'rascunho-jogo/cena-referencia.json'), 'utf8'));
let itens = cena.itens;
const nivel = arg('nivel', 'n1'); /* n1 é a cena; n2 e n3 somam as diferenças em sequência */
for (const n of nivel === 'n1' ? [] : nivel === 'n2' ? ['n2'] : ['n2', 'n3']) {
  const d = cena.lotes.jogador[n]; const fora = new Set(d.modulos_removidos);
  itens = [...itens.filter((i) => !fora.has(i.id)), ...d.modulos_extras];
}
if (process.argv.includes('--comodo')) { /* o cômodo de expansão no lugar da tampa */
  const e = cena.lotes.jogador.expansao;
  itens = [...itens.filter((i) => i.peca !== 'casa-jogador-tampa.glb'), { id: 'comodo-expansao', peca: e.peca, pos: e.pos, rotY: 0 }];
}
if (arg('sem')) { const fora = arg('sem').split(','); itens = itens.filter((i) => !fora.some((f) => i.peca.startsWith(f))); } /* --sem=casa-jogador-telhado,casa-jogador-fachada: esconde peças pelo começo do nome do arquivo */
const alvo = arg('alvo') ? arg('alvo').split(',').map(Number) : cena.camera.alvo;
const cfg = {
  largura: Number(arg('largura', 1280)), altura: Number(arg('altura', 720)), modo: 'cena', ...(arg('azimute') ? { azimute: Number(arg('azimute')) } : {}), alvo, fov: cena.camera.fov_graus, distancia: Number(arg('distancia', cena.camera.distancia)),
  ...(arg('titulo') ? { titulo: arg('titulo') } : {}),
  itens: itens.map((i) => ({ rotulo: i.id, glbs: [resolve(raiz, 'entregas/jogo', i.peca)], pos: i.pos, rotY: i.rotY })),
};
const tmp = join(mkdtempSync(join(tmpdir(), 'cena-')), 'cfg.json');
writeFileSync(tmp, JSON.stringify(cfg));
execFileSync('node', [resolve(raiz, 'rascunho-jogo/prancha.mjs'), tmp, `--saida=${resolve(saida)}`], { stdio: 'inherit' });
