/* corpo-de-teste.mjs — grava em tmp/movimento/unity/ o que o teste na Unity abre: o corpo sintético de 22 ossos em duas
   densidades (.glb e .movimentos.json) e esperado.json, com a posição no mundo de cada osso em 5 instantes de cada clipe,
   em eixos do glTF (+Y para cima, frente em +Z, lado esquerdo em +X; metro). A Unity nega o X na importação.
   Uso, na raiz do repositório: node docs/modelar/banco-de-provas/corpo-e-movimento-2026-12-26/ensaios/corpo-de-teste.mjs */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import validator from 'gltf-validator';
import { exportarGltf } from '../../../../../modulos/exportador-gltf/src/index.js';
import { poseDoClipe } from '../../../../../procedural/nucleo/animacao.js';
import { ESQUELETO, NIVEIS, clipesSinteticos, corpoSintetico } from '../../../../../modulos/exportador-gltf/tests/corpo-sintetico.js';

const raiz = fileURLToPath(new URL('../../../../../', import.meta.url));
const destino = join(raiz, 'tmp', 'movimento', 'unity');
mkdirSync(destino, { recursive: true });
const gravar = (nome, dados) => writeFileSync(join(destino, nome), typeof dados === 'string' || dados instanceof Uint8Array ? dados : `${JSON.stringify(dados, null, 2)}\n`);

const clipes = clipesSinteticos();
for (const nivel of Object.keys(NIVEIS)) {
  const nome = `corpo-${nivel}`;
  const neutro = corpoSintetico(Number(nivel));
  const r = exportarGltf({ nome, neutro, esqueleto: neutro.esqueleto, clipes });
  const { issues } = await validator.validateBytes(r.bytes);
  if (issues.numErrors) throw new Error(`${nome}: o validador deu ${issues.numErrors} erro(s): ${JSON.stringify(issues.messages.slice(0, 3))}`);
  gravar(`${nome}.glb`, r.bytes);
  gravar(`${nome}.movimentos.json`, r.movimentos);
  console.log(`${nome}: ${r.diagnostico.triangulos} triângulos, ${ESQUELETO.ossos.length} ossos, ${r.bytes.length} bytes, validador ${issues.numErrors} erro(s) e ${issues.numWarnings} aviso(s)`);
}

const FRACOES = [0, 0.2, 0.45, 0.7, 0.95];
gravar('esperado.json', {
  unidade: 'm',
  eixos: 'glTF: +Y para cima, frente em +Z, lado esquerdo em +X',
  clipes: clipes.map((clipe) => ({
    id: clipe.id,
    instantes: FRACOES.map((f) => {
      const t = Math.round(f * clipe.duracao * 1e6) / 1e6;
      const { posicoes } = poseDoClipe(ESQUELETO, clipe, t);
      return { t, ossos: Object.fromEntries([...posicoes].map(([osso, p]) => [osso, p.map((v) => Math.round(v * 1e6) / 1e6 + 0)])) };
    }),
  })),
});
console.log(`gravado em ${destino}`);
