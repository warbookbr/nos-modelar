/* lugar.js — `modelar.lugar@1`: um ponto do esqueleto com direção, e a resposta de uma superfície sobre onde está a pele ali.
 *
 * `{ formato, nome, osso, em, volta }`. `em` é a fração do eixo do osso (0 no pivô, 1 no fim; vale de -1 a 3) e `volta` o ângulo em graus em volta dele:
 * 0 é a frente, 90 é o lado de fora (nos ossos com par) ou a esquerda da pessoa (nos do meio), 180 as costas. A resposta é o ponto em que o raio, saindo
 * do eixo nessa direção, sai da pele; se o eixo ali está fora do corpo, o lugar é recusado. Nada aqui sabe como a malha foi gerada. */
import { cruz, escalar, menos, soma, unitario, vezes } from '../../modulos/movimento/src/vetor.js';
import { folgaNoPonto, raioNoTriangulo } from './contas.js';
import { ErroDoContrato, conferirCampos } from './contrato.js';
import { direcoesDoOsso } from './esqueleto.js';

export const FORMATO_DO_LUGAR = 'modelar.lugar@1';
const CAMPOS = ['formato', 'nome', 'osso', 'em', 'volta'];
const NOME = /^[a-z0-9]+(-[a-z0-9]+)*(\.[ED])?$/;

export function validarLugar(lugar, esqueleto, prefixo = '') {
  const C = 'lugar'; const nao = (campo, valor, motivo) => { throw new ErroDoContrato(C, `${prefixo}${campo}`, valor, motivo); };
  conferirCampos(C, lugar, CAMPOS, prefixo);
  if (lugar.formato !== FORMATO_DO_LUGAR) nao('formato', lugar.formato, `use ${FORMATO_DO_LUGAR}`);
  if (typeof lugar.nome !== 'string' || !NOME.test(lugar.nome)) nao('nome', lugar.nome, 'use minúsculas, números e hífen, com .E ou .D no par');
  const osso = esqueleto.ossos.find((o) => o.nome === lugar.osso);
  if (!osso || osso.auxiliar) nao('osso', lugar.osso, 'o esqueleto não tem esse osso, ou ele é auxiliar');
  if (!Number.isFinite(lugar.em) || lugar.em < -1 || lugar.em > 3) nao('em', lugar.em, 'use um número de -1 a 3, em fração do osso');
  if (!Number.isFinite(lugar.volta) || lugar.volta < -180 || lugar.volta > 180) nao('volta', lugar.volta, 'use graus de -180 a 180');
  return lugar;
}

const l = (nome, osso, em, volta) => Object.freeze({ formato: FORMATO_DO_LUGAR, nome, osso, em, volta });
/* o par no osso com par: o mesmo ângulo, porque o lado é "para fora" dos dois */
const par = (nome, osso, em, volta) => ['E', 'D'].map((s) => l(`${nome}.${s}`, `${osso}.${s}`, em, volta));
/* o par no osso do meio: o ângulo espelhado */
const doMeio = (nome, osso, em, volta) => [l(`${nome}.E`, osso, em, volta), l(`${nome}.D`, osso, em, -volta)];
/** Os lugares nomeados do humanoide: as oito peças do plano da roupa, a mochila, o cinto e o capacete. */
export const LUGARES = Object.freeze([
  l('gola', 'pescoco', 0.15, 0), ...par('cava', 'braco', 0.12, -90), ...par('barra-da-manga', 'braco', 0.5, 90), ...par('punho', 'antebraco', 0.9, 90),
  l('cintura', 'lombar', 0.55, 0), l('cos', 'lombar', 0, 0), l('barra-da-camisa', 'lombar', 0.14, 30), l('virilha', 'quadril', -0.35, 0),
  ...par('joelho', 'canela', 0, 0), ...par('barra-da-calca', 'canela', 0.92, 90), ...par('tornozelo', 'canela', 0.99, 90),
  ...doMeio('bolso-do-peito', 'torax', 0.45, 35), ...doMeio('bolso-da-frente', 'quadril', -0.1, 40), ...doMeio('bolso-de-tras', 'quadril', -0.1, 150),
  l('mochila', 'torax', 0.5, 180), l('cinto', 'lombar', 0.05, 90), l('capacete', 'cabeca', 1.4, 0),
]);

/**
 * A resposta de uma superfície a um lugar: `{ ponto, normal, folga, face }`, em milímetro. `lugar` é o nome de um dos lugares que a superfície publica, ou um
 * `modelar.lugar@1` inteiro.
 */
export function perguntarLugar(superficie, esqueleto, lugar) {
  const q = typeof lugar === 'string' ? superficie.lugares.find((x) => x.nome === lugar) : lugar;
  if (!q) throw new ErroDoContrato('lugar', 'nome', lugar, `a superfície '${superficie.id}' não publica esse lugar`);
  validarLugar(q, esqueleto);
  const { de, ate, eixo, frente, lado } = direcoesDoOsso(esqueleto, q.osso);
  const origem = soma(de, vezes(menos(ate, de), q.em));
  const g = q.volta * Math.PI / 180; const raio = unitario(soma(vezes(frente, Math.cos(g)), vezes(lado, Math.sin(g))));
  const { vertices: V, faces, normais: N } = superficie; let melhor = null;
  faces.forEach((f, i) => {
    const r = raioNoTriangulo(origem, raio, V[f[0]], V[f[1]], V[f[2]]); if (r && (!melhor || r.t < melhor.t)) melhor = { ...r, face: i };
  });
  /* o primeiro encontro tem de ser a saída, a face vista por dentro; o eixo que está fora da pele ali não responde */
  if (melhor) { const f = faces[melhor.face]; if (escalar(cruz(menos(V[f[1]], V[f[0]]), menos(V[f[2]], V[f[0]])), raio) <= 0) melhor = null; }
  if (!melhor) throw new ErroDoContrato('lugar', 'em', q.em, `'${q.nome}': o raio do eixo do osso '${q.osso}' (volta ${q.volta}) não encontra pele`);
  const f = faces[melhor.face]; const pesos = [1 - melhor.u - melhor.v, melhor.u, melhor.v];
  const ponto = soma(origem, vezes(raio, melhor.t));
  const normal = unitario(f.map((v, k) => vezes(N[v], pesos[k])).reduce(soma));
  const folga = folgaNoPonto(V, faces, ponto, normal, (x) => x === f);
  return { nome: q.nome, ponto, normal, folga, face: melhor.face, eixo, raio, origem };
}
