/* ida-e-volta.js — lê o arquivo que saiu e o que entrou e compara o que o motor veria: nós, pele, triângulos com material, imagem e peso,
   cor e clipes. A ordem dos triângulos e dos vértices não conta. Diferença de cor acima do teto é recusada. */
import { canonico, recusar } from './base.js';
import { canaisDe } from './clipes.js';
import { descrever } from './descrever.js';
import { abrir } from './documento.js';
import { NOME_DA_CENA } from './fundir.js';

/** O teto da diferença de cor, em passos de 255 na tela (plano do pacote, gate 2). */
export const TETO_DE_COR = 4;
const srgb = (x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

const semGerador = ({ generator: _, ...asset }) => asset;

export function idaEVolta(entrada, nivel, clipes = null) {
  const a = abrir(entrada), b = abrir(nivel);
  /* a entrada conta com o peso na precisão que o nível usou */
  const pesos8 = b.json.meshes.some((x) => x.primitives.some((p) => b.json.accessors[p.attributes.WEIGHTS_0]?.componentType === 5121));
  const antes = descrever(a, { entrada: true, pesos8 }), depois = descrever(b);
  const nao = (m, detalhes) => recusar('ida-e-volta', m, detalhes);
  if (b.json.scenes[0].name !== NOME_DA_CENA) nao(`A cena precisa se chamar '${NOME_DA_CENA}'.`);
  if (antes.geral !== depois.geral) nao('Os nós, a cena ou o que o arquivo declara de si mudaram.');
  if (antes.peles !== depois.peles) nao('A pele mudou: juntas ou matrizes inversas.');
  if ([...antes.malhas.keys()].join() !== [...depois.malhas.keys()].join()) nao('Os nós com malha mudaram.');
  let triangulos = 0, desvio = 0;
  for (const [no, x] of antes.malhas) {
    const y = depois.malhas.get(no);
    if (x.proprios !== y.proprios) nao(`A malha do nó '${no}' mudou de nome ou de dados.`, { no });
    if (x.triangulos.length !== y.triangulos.length) nao(`O nó '${no}' tinha ${x.triangulos.length} triângulos e saiu com ${y.triangulos.length}.`, { no });
    x.triangulos.forEach((t, i) => {
      if (t.chave !== y.triangulos[i].chave) nao(`O nó '${no}' mudou de forma, de normal, de material, de imagem ou de peso.`, { no });
      t.cor.forEach((v, k) => { const w = y.triangulos[i].cor[k]; desvio = Math.max(desvio, k % 4 === 3 ? 255 * Math.abs(v - w) : Math.abs(srgb(v) - srgb(w))); });
    });
    triangulos += x.triangulos.length;
  }
  if (!(desvio <= TETO_DE_COR)) recusar('cor-diferente', `A cor mudou ${desvio.toFixed(1)} de 255, e o teto é ${TETO_DE_COR}.`, { desvio });
  let canais = 0;
  if (a.json.animations) {
    if (!clipes) nao('A entrada tem clipes e o pacote não.');
    const c = abrir(clipes), x = canaisDe(a), y = canaisDe(c);
    if (c.json.scenes[0].name !== NOME_DA_CENA || canonico(semGerador(c.json.asset)) !== canonico(semGerador(a.json.asset))) nao('A cena ou o que o arquivo de clipes declara de si mudaram.');
    if (canonico([...x]) !== canonico([...y])) nao('Os clipes mudaram.');
    canais = [...x.values()].reduce((s, c) => s + c.canais.length, 0);
  }
  return { triangulos, canais, desvioDeCorEm255: Math.round(desvio * 1000) / 1000 };
}
