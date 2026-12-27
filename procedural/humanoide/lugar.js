/* lugar.js — `modelar.lugar@1`: um ponto do esqueleto com direção, e a resposta de uma superfície sobre onde está a pele ali.
 *
 * `{ formato, nome, osso, em, volta, mergulho }`. `em` é a fração do trecho do osso (0 no começo, 1 no fim; vale de -1 a 3). `volta` é o ângulo em graus em
 * volta dele, acima de -180 até 180: 0 é a frente, 90 o lado (ver esqueleto.js), 180 as costas. `mergulho` inclina o raio para o fim do osso (90) ou para o
 * começo (-90); 0 é o raio de través. O lugar diz para onde olhar; a superfície responde o ponto da pele, o osso e os pesos dali.
 *
 * A regra do raio, que sai do eixo do osso, depende do `tipo` da superfície:
 *   corpo  o primeiro encontro, que tem de ser uma saída (face vista por dentro); o eixo que está fora da pele ali não responde.
 *   peca   a saída mais de fora: o avesso de uma peça com espessura é ignorado e responde o lado de fora.
 * Nos dois, o ponto só vale quando o membro do osso pedido pesa nele pelo menos `PESO_DO_MEMBRO`: o raio que atravessa para a outra perna, ou que sai pelo
 * braço, é recusado em vez de respondido. Quando o raio passa a até `BEIRA_MM` da malha sem a tocar, responde o ponto da beira.
 *
 * A recusa leva `razao`: 'mal-escrito', 'nao-publicado', 'outro-esqueleto', 'eixo-fora' (só no corpo), 'outra-parte', 'rasgo', 'coberta' ou 'fora-da-peca'. */
import { escalar, menos, soma, unitario, vezes } from '../../modulos/movimento/src/vetor.js';
import { normalDaFace, raioJuntoDaAresta, raioNoTriangulo } from './contas.js';
import { ErroDoContrato, conferirCampos } from './contrato.js';
import { direcoesDoTrecho, ladoDoOsso, membroDoOsso, sha256DoEsqueleto } from './esqueleto.js';

export const FORMATO_DO_LUGAR = 'modelar.lugar@1';
const CAMPOS = ['formato', 'nome', 'osso', 'em', 'volta', 'mergulho'];
export const NOME_DE_LUGAR = /^[a-z0-9]+(-[a-z0-9]+)*(\.[ED])?$/;
export const PESO_DO_MEMBRO = 0.5;
export const BEIRA_MM = 10;

const recusa = (razao, campo, valor, motivo) => Object.assign(new ErroDoContrato('lugar', campo, valor, motivo), { razao });

export function validarLugar(lugar, esqueleto, prefixo = '') {
  const nao = (campo, valor, motivo) => { throw recusa('mal-escrito', `${prefixo}${campo}`, valor, motivo); };
  try { conferirCampos('lugar', lugar, CAMPOS, prefixo); } catch (e) { throw Object.assign(e, { razao: 'mal-escrito' }); }
  if (lugar.formato !== FORMATO_DO_LUGAR) nao('formato', lugar.formato, `use ${FORMATO_DO_LUGAR}`);
  if (typeof lugar.nome !== 'string' || !NOME_DE_LUGAR.test(lugar.nome)) nao('nome', lugar.nome, 'use minúsculas, números e hífen, com .E ou .D no par');
  const osso = esqueleto.ossos.find((o) => o.nome === lugar.osso);
  if (!osso || osso.auxiliar) nao('osso', lugar.osso, 'o esqueleto não tem esse osso, ou ele é auxiliar');
  if (!Number.isFinite(lugar.em) || lugar.em < -1 || lugar.em > 3) nao('em', lugar.em, 'use um número de -1 a 3, em fração do osso');
  if (!Number.isFinite(lugar.volta) || lugar.volta <= -180 || lugar.volta > 180) nao('volta', lugar.volta, 'use graus acima de -180 até 180');
  if (!Number.isFinite(lugar.mergulho) || lugar.mergulho < -90 || lugar.mergulho > 90) nao('mergulho', lugar.mergulho, 'use graus de -90 a 90');
  const doNome = /\.([ED])$/.exec(lugar.nome)?.[1]; const doOsso = ladoDoOsso(lugar.osso);
  if (doNome && doOsso && doNome !== doOsso) nao('nome', lugar.nome, `o nome é do lado ${doNome} e o osso '${lugar.osso}' é do lado ${doOsso}`);
  if (doNome && !doOsso && (doNome === 'E' ? lugar.volta < 0 : lugar.volta > 0)) nao('volta', lugar.volta, `'${lugar.nome}': no osso do meio, .E tem volta positiva e .D negativa`);
  return lugar;
}

const l = (nome, osso, em, volta, mergulho = 0) => Object.freeze({ formato: FORMATO_DO_LUGAR, nome, osso, em, volta, mergulho });
/* o par no osso com par: o mesmo ângulo, porque o lado do .D é o espelho do .E */
const par = (nome, osso, em, volta) => ['E', 'D'].map((s) => l(`${nome}.${s}`, `${osso}.${s}`, em, volta));
/* o par no osso do meio: o ângulo espelhado */
const doMeio = (nome, osso, em, volta) => [l(`${nome}.E`, osso, em, volta), l(`${nome}.D`, osso, em, -volta)];
/** Os lugares nomeados do humanoide: as oito peças do plano da roupa, o ponto entre as pernas, a mochila, o cinto e o capacete. */
export const LUGARES = Object.freeze([
  l('gola', 'pescoco', 0.15, 0), ...par('cava', 'braco', 0.12, -90), ...par('barra-da-manga', 'braco', 0.5, 90), ...par('punho', 'antebraco', 0.9, 90),
  l('cintura', 'lombar', 0.55, 0), l('cos', 'lombar', 0, 0), l('barra-da-camisa', 'lombar', 0.14, 30), l('virilha', 'quadril', -0.35, 0),
  ...par('joelho', 'canela', 0, 0), ...par('barra-da-calca', 'canela', 0.92, 90), ...par('tornozelo', 'canela', 0.99, 90),
  ...doMeio('bolso-do-peito', 'torax', 0.45, 35), ...doMeio('bolso-da-frente', 'quadril', -0.1, 40), ...doMeio('bolso-de-tras', 'quadril', -0.1, 150),
  l('mochila', 'torax', 0.5, 180), l('cinto', 'lombar', 0.05, 90), l('capacete', 'cabeca', 1.4, 0), l('entre-as-pernas', 'quadril', 0, 0, -90),
]);

/* os pesos num ponto, pela mistura dos pesos dos cantos */
function pesosEm(superficie, cantos) {
  const total = new Map();
  for (const [v, k] of cantos) for (const [osso, w] of superficie.pesos[v]) total.set(osso, (total.get(osso) ?? 0) + w * k);
  return [...total].filter(([, w]) => w > 1e-9).sort((a, b) => b[1] - a[1]);
}

/* a tampa de um buraco, em leque do meio dele: o bastante para saber que o raio sai por ali */
function atravessa(V, buraco, origem, raio) {
  const p = buraco.vertices.map((v) => V[v]); const meio = vezes(p.reduce(soma), 1 / p.length);
  return p.some((a, i) => raioNoTriangulo(origem, raio, meio, a, p[(i + 1) % p.length]));
}

function semPele(superficie, q, origem, raio) {
  const b = superficie.buracos.find((x) => x.lugares.includes(q.nome)) ?? superficie.buracos.find((x) => atravessa(superficie.vertices, x, origem, raio));
  const razao = b && b.tipo !== 'abertura' ? b.tipo : 'fora-da-peca';
  const motivo = { rasgo: `o lugar cai no rasgo '${b?.nome}'`, coberta: `a pele ali foi retirada por estar coberta ('${b?.nome}')`, 'fora-da-peca': `o lugar fica fora de '${superficie.id}'` }[razao];
  return recusa(razao, 'em', q.em, `'${q.nome}': ${motivo} (osso '${q.osso}', volta ${q.volta})`);
}

/* quando o raio passa a até `BEIRA_MM` da malha sem a tocar, o ponto de aresta mais perto dele: a boca de uma peça fina é uma beira aberta, e a de uma peça com
 * espessura é a tira que liga os dois lados, por isso vale qualquer aresta. Entre as quase tão perto quanto a mais perto, a mais de fora. */
function naBeira(superficie, origem, raio) {
  const { vertices: V, faces } = superficie; const junto = [];
  faces.forEach((f, face) => {
    for (let k = 0; k < 3; k += 1) {
      const a = f[k], z = f[(k + 1) % 3]; const r = raioJuntoDaAresta(origem, raio, V[a], V[z]);
      if (r.d <= BEIRA_MM && r.t > 0) junto.push({ ...r, face, cantos: [[a, 1 - r.k], [z, r.k]] });
    }
  });
  const menor = junto.reduce((m, r) => Math.min(m, r.d), Infinity);
  const melhor = junto.filter((r) => r.d <= menor + 3).reduce((m, r) => (!m || r.t > m.t ? r : m), null);
  return melhor && { ...melhor, ponto: melhor.cantos.map(([v, k]) => vezes(V[v], k)).reduce(soma) };
}

/**
 * A resposta de uma superfície a um lugar: `{ ponto, normal, face, osso, pesos, eixo, raio, origem }`, em milímetro. `lugar` é o nome de um dos lugares que a
 * superfície publica, ou um `modelar.lugar@1` inteiro. `osso` é o de maior peso no ponto e `pesos` a lista [osso, peso] dali.
 */
export function perguntarLugar(superficie, esqueleto, lugar) {
  if (superficie.esqueletoSha256 !== sha256DoEsqueleto(esqueleto)) throw recusa('outro-esqueleto', 'esqueletoSha256', superficie.esqueletoSha256, `'${superficie.id}' foi publicada para outro esqueleto`);
  const q = typeof lugar === 'string' ? superficie.lugares.find((x) => x.nome === lugar) : lugar;
  if (!q) {
    const b = superficie.buracos.find((x) => x.lugares.includes(lugar) && x.tipo !== 'abertura');
    if (b) throw recusa(b.tipo, 'nome', lugar, `'${superficie.id}' não tem pele ali: ${b.tipo === 'rasgo' ? 'rasgo' : 'pele coberta retirada'} '${b.nome}'`);
    throw recusa('nao-publicado', 'nome', lugar, `a superfície '${superficie.id}' não publica esse lugar`);
  }
  validarLugar(q, esqueleto);
  const { de, ate, eixo, frente, lado } = direcoesDoTrecho(q.osso, superficie.trechos[q.osso]);
  const origem = soma(de, vezes(menos(ate, de), q.em));
  const g = q.volta * Math.PI / 180, m = q.mergulho * Math.PI / 180;
  const raio = unitario(soma(vezes(soma(vezes(frente, Math.cos(g)), vezes(lado, Math.sin(g))), Math.cos(m)), vezes(eixo, Math.sin(m))));
  const { vertices: V, faces, normais: N } = superficie; const encontros = [];
  faces.forEach((f, i) => { const r = raioNoTriangulo(origem, raio, V[f[0]], V[f[1]], V[f[2]]); if (r) encontros.push({ ...r, face: i }); });
  encontros.sort((a, b) => a.t - b.t);
  const sai = (r) => escalar(normalDaFace(V, faces[r.face]), raio) > 0;
  const completar = (r) => ({ ...r, cantos: faces[r.face].map((v, k) => [v, [1 - r.u - r.v, r.u, r.v][k]]), ponto: soma(origem, vezes(raio, r.t)) });
  const membro = membroDoOsso(esqueleto, q.osso);
  const doMembro = (r) => pesosEm(superficie, r.cantos).reduce((s, [o, w]) => s + (membro.has(o) ? w : 0), 0) >= PESO_DO_MEMBRO;

  let candidatos;
  if (superficie.tipo === 'corpo') {
    if (encontros.length && !sai(encontros[0])) throw recusa('eixo-fora', 'em', q.em, `'${q.nome}': ali o eixo do osso '${q.osso}' está fora do corpo (volta ${q.volta})`);
    candidatos = encontros.slice(0, 1).map(completar);
  } else candidatos = encontros.filter(sai).reverse().map(completar);
  let achado = candidatos.find(doMembro);
  if (!achado) {
    const beira = naBeira(superficie, origem, raio); if (beira && doMembro(beira)) achado = beira;
  }
  if (!achado) {
    if (!candidatos.length) throw semPele(superficie, q, origem, raio);
    const [[osso, peso]] = pesosEm(superficie, candidatos[0].cantos);
    throw recusa('outra-parte', 'osso', q.osso, `'${q.nome}': o raio (volta ${q.volta}) encontra a pele de outra parte, onde pesa '${osso}' (${peso.toFixed(2)})`);
  }
  const pesos = pesosEm(superficie, achado.cantos);
  const normal = unitario(achado.cantos.map(([v, k]) => vezes(N[v], k)).reduce(soma));
  return { nome: q.nome, ponto: achado.ponto, normal, face: achado.face, osso: pesos[0][0], pesos, eixo, raio, origem };
}

/** Dos `lugares`, os que a superfície responde: é o que uma peça pode publicar. */
export const lugaresQueRespondem = (superficie, esqueleto, lugares = LUGARES) => lugares.filter((q) => { try { perguntarLugar(superficie, esqueleto, q); return true; } catch (e) { if (e instanceof ErroDoContrato) return false; throw e; } });

