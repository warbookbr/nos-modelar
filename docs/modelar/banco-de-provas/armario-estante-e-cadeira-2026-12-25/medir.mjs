/* medir.mjs — a linha de base dos armários, estantes e cadeiras do jogo: tamanho, triângulos e partes do móvel de cada peça, sem
   o que está guardado nele ou em cima dele. Uso: node <este arquivo> <pasta dos .glb do jogo> [--json=<saida>]. Sai a tabela do
   README ao lado; com --json, grava também os triângulos do móvel de cada peça, para o desenho e a comparação. */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { triangulosDoGlb } from '../../../../tools/modelar/vestir.mjs';

export const PECAS = {
  armario: ['jp-armario-alto', 'jp-armarios', 'jp-armario-correr', 'jp-armario-cozinha', 'jp-armario-remedios', 'jp-armario-fraldas', 'jp-arquivo', 'jp-arquivo-moderno', 'jp-criado', 'jp-criado-hospital', 'jp-criado-moderno', 'jp-gavetas-cofre', 'jp-gavetas-frias', 'jp-gaveteiro-parafusos', 'jp-guarda-roupa', 'jp-guarda-roupa-moderno', 'jp-guarda-roupa-pequeno', 'jp-sapateira', 'jp-tv-rack', 'jp-rack-moderno', 'jp-aparador-moderno', 'jp-aparador-cafe', 'jp-estante-executiva'],
  estante: ['jp-estante', 'jp-estante-moderna', 'jp-estante-garrafas', 'jp-estante-lencois', 'jp-estante-paes', 'jp-prateleira', 'jp-prateleira-baixa', 'jp-prateleira-conservas', 'jp-prateleira-metal'],
  'cadeira-giratoria': ['jp-cadeira-escritorio', 'jp-cadeira-giratoria', 'jp-cadeira-executiva', 'jp-banqueta'],
  cadeira: ['jp-cadeira', 'jp-cadeira-cafe'],
};
/* As partes que não são do móvel. Nas peças que não estão aqui, a peça inteira é o móvel. */
export const OBJETOS = {
  'jp-armarios': /^numero/, 'jp-armario-cozinha': /^(copo|prato|tigela)/, 'jp-armario-remedios': /^(frasco|cruz)/,
  'jp-armario-fraldas': /^(bicho|cesto|frald|len|pote|toalha|rolo|manta|talco|tampa|frasco)/, 'jp-arquivo': /^etiqueta/, 'jp-arquivo-moderno': /^pasta/,
  'jp-criado-hospital': /^jarra/, 'jp-criado-moderno': /^(cupula|haste|livro|pe$)/, 'jp-gavetas-frias': /^(etiqueta|graus|visor)/,
  'jp-sapateira': /^(bico|cano|sola)/, 'jp-tv-rack': /^(aparelho|hasteTv|peTv|tela|televisao)/,
  'jp-rack-moderno': /^(haste|imagem|pe$|planta|som|tela|vaso)/, 'jp-aparador-moderno': /^(argola|garrafa|livros|ramo|vaso)/,
  'jp-aparador-cafe': /^(fogareiro|globo|graos|louca|maquina|moedor|painel|vidro)/, 'jp-estante-executiva': /^(livro|luz|trofeu|vaso)/,
  'jp-estante': /^(caixa|livro)/, 'jp-estante-moderna': /^(caixa|cesto|livro|planta|vaso)/, 'jp-estante-garrafas': /^gar/,
  'jp-estante-lencois': /^pilha/, 'jp-prateleira': /^preco/, 'jp-prateleira-baixa': /^(capa|desenho|tarja)/,
  'jp-prateleira-conservas': /^(cesto|monte|tampa|vidro)/, 'jp-prateleira-metal': /^(caixa|fita)/,
};
export const glbsDoJogo = (pasta) => new Map(readdirSync(pasta, { recursive: true }).filter((a) => a.endsWith('.glb')).map((a) => [basename(a, '.glb'), join(pasta, a)]));

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pasta = process.argv[2];
  if (!pasta) { console.error('uso: node medir.mjs <pasta dos .glb do jogo> [--json=<saida>]'); process.exit(1); }
  const arquivos = glbsDoJogo(pasta), saida = {};
  console.log('| Peça | Família | Largura × altura × profundidade (mm) | Triângulos | Partes |\n| --- | --- | --- | --- | --- |');
  for (const [familia, nomes] of Object.entries(PECAS)) for (const nome of nomes) {
    const T = triangulosDoGlb(readFileSync(arquivos.get(nome))).filter((t) => !OBJETOS[nome]?.test(t.parte));
    saida[nome] = T;
    const lado = (e) => { const v = T.flatMap((t) => t.p.map((p) => p[e])); return Math.round((Math.max(...v) - Math.min(...v)) * 1000); };
    console.log(`| \`${nome}\` | \`${familia}\` | ${[0, 1, 2].map(lado).join(' × ')} | ${T.length} | ${new Set(T.map((t) => t.parte)).size} |`);
  }
  const json = process.argv.find((a) => a.startsWith('--json='))?.slice(7);
  if (json) writeFileSync(json, JSON.stringify(saida));
}
