/* medir.mjs — a linha de base das famílias do jogo: tamanho, triângulos e partes do móvel de cada peça, sem o que está em cima
   dele. Uso: node <este arquivo> <pasta dos .glb do jogo>. Sai a tabela do README ao lado. */
import { readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { triangulosDoGlb } from '../../../../tools/modelar/vestir.mjs';

const PECAS = {
  estofado: ['jp-sofa', 'jp-sofa-dois', 'jp-sofa-couro', 'jp-sofa-reto', 'jp-poltrona-moderna', 'jp-espera-moderna', 'jp-banco-espera', 'jp-almofada'],
  cama: ['jp-cama-casal', 'jp-cama-solteiro', 'jp-cama-casal-moderna', 'jp-cama-moderna', 'jp-cama-de-cela'],
  mesa: ['jp-mesa-jantar', 'jp-mesa-jantar-moderna', 'jp-mesa-centro-moderna', 'jp-mesa-reuniao', 'jp-mesa-quadrada', 'mesa-quadrada-escura', 'jp-mesa-alta', 'jp-mesa-baixa', 'jp-mesa-trabalho', 'jp-escrivaninha', 'jp-escrivaninha-moderna'],
  balcao: ['jp-balcao-modulo', 'jp-balcao-cafe', 'jp-balcao-maid', 'jp-balcao-claro', 'jp-balcao-maquina', 'jp-balcao-vidro', 'jp-balcao-recepcao', 'jp-recepcao-moderna'],
  'porta-e-vao': ['jp-porta-moderna-folha', 'jp-porta-interna-folha', 'jp-porta-rua-folha', 'jp-porta-sacada-folha', 'jp-porta-vidro-folha', 'jp-porta-maca-folha', 'jp-porta-interna-marco', 'jp-porta-rua-marco', 'jp-porta-sacada-marco', 'jp-porta-vidro-marco', 'jp-porta-maca-marco', 'jp-marco-largo'],
};
/* As partes do móvel, nas peças que têm coisas em cima; nas outras, a peça inteira é o móvel. */
const MOVEL = {
  'jp-mesa-jantar-moderna': /^(tampo|liga\d|pe\d+)$/, 'jp-mesa-centro-moderna': /^(tampo|base)$/, 'jp-mesa-reuniao': /^(tampo|pe\d|sapata\d)$/,
  'jp-mesa-quadrada': /^(tampo|pe|base)$/, 'jp-mesa-alta': /^(tampo|base)$/, 'jp-mesa-trabalho': /^(tampo|chapa|pe\d|trava[DE])$/,
  'jp-escrivaninha-moderna': /^(tampo|gavet.*|pe\d|puxador\d|sapata)$/, 'jp-balcao-modulo': /^(corpo|rodape|tampo|ripa\d)$/,
  'jp-balcao-cafe': /^(corpo|rodape|tampo|ripa\d)$/, 'jp-balcao-maquina': /^(corpo|rodape|tampo|ripa\d)$/, 'jp-balcao-recepcao': /^(corpo|rodape|tampo|ripa\d)$/,
  'jp-balcao-maid': /^(corpo|friso|painel|rodape|tampo)$/, 'jp-balcao-claro': /^(corpo|fio|ripado|rodape|tampo)$/,
  'jp-balcao-vidro': /^(base|costas|lado.*|prateleira|tampo|vidroFrente)$/, 'jp-recepcao-moderna': /^(corpo|fio|lado\d|mesa|painel|rodape|tampo)$/,
};

const pasta = process.argv[2];
if (!pasta) { console.error('uso: node medir.mjs <pasta dos .glb do jogo>'); process.exit(1); }
const arquivos = new Map(readdirSync(pasta, { recursive: true }).filter((a) => a.endsWith('.glb')).map((a) => [basename(a, '.glb'), join(pasta, a)]));
console.log('| Peça | Família | Largura × altura × profundidade (mm) | Triângulos | Partes |\n| --- | --- | --- | --- | --- |');
for (const [familia, nomes] of Object.entries(PECAS)) for (const nome of nomes) {
  const T = triangulosDoGlb(readFileSync(arquivos.get(nome))).filter((t) => MOVEL[nome]?.test(t.parte) ?? true);
  const lado = (e) => { const v = T.flatMap((t) => t.p.map((p) => p[e])); return Math.round((Math.max(...v) - Math.min(...v)) * 1000); };
  console.log(`| \`${nome}\` | \`${familia}\` | ${[0, 1, 2].map(lado).join(' × ')} | ${T.length} | ${new Set(T.map((t) => t.parte)).size} |`);
}
