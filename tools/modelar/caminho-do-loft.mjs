/* caminho-do-loft.mjs — o `loft` cujo caminho dobra mais fechado que a seção e se cruza, e a `orientacao` que não é transversal ao caminho.
 *
 * O corpo cruzado fecha, tem as partes certas e passa em toda a medida; só a imagem de perto o mostrava. A régua lê os passos da receita:
 * cada `loft` é refeito sozinho pelo núcleo, para as seções saírem dele e não de uma cópia da conta, e nada do que veio depois (um corte,
 * um `transladar`) entra na leitura. Entre duas seções vizinhas, o ponto da segunda que fica atrás do correspondente da primeira, no
 * sentido do caminho, é o corpo voltando sobre si; a medida é o maior recuo. O trecho que chega num polo ou numa `aresta` não se lê, porque ali a
 * seção fecha. Ela não vê o caminho que passa por outro trecho dele mesmo mais adiante, como um laço frouxo.
 *
 * A `orientacao` se projeta no plano de cada seção. Quando o caminho passa por cima da direção dela, a seção dá meia-volta entre duas
 * vizinhas, e só o caso exato, paralelo numa seção, o núcleo recusa. É aviso, e não reprova. */
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { criarResolverNumerico } from '../../procedural/nucleo/expressoes.js';
import { idDoPasso } from '../../procedural/nucleo/nucleo.js';

/* O recuo, em mm, abaixo do qual a dobra é arredondamento da conta. */
export const RECUO_MINIMO_MM = 0.01;
/* O ângulo, em graus, entre a `orientacao` e o caminho abaixo do qual ela deixa de ser transversal. */
export const ANGULO_MINIMO_GRAUS = 45;
const MM = 1000;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };

/* A leitura de um `loft`: o maior recuo entre seções vizinhas e o menor ângulo da `orientacao` com o caminho; null quando o núcleo o recusa. */
export function lerLoft(args, { PARAMS = {}, TOPO = {} } = {}) {
  const { origemId, ...semOrigem } = args;
  let V;
  try {
    const { neutro } = executarReceita({ meta: { nome: 'loft' }, PARAMS, TOPO, PASSOS: [['loft', semOrigem]] });
    if (neutro.orfaos?.length && !neutro.F.size) return null;
    V = neutro.V;
  } catch { return null; }
  const dict = { ...PARAMS, ...TOPO };
  const { num } = criarResolverNumerico(dict);
  const vec = (a) => (typeof a === 'string' ? dict[a] : a).map(num);
  const lados = Math.max(3, num(args.lados ?? 8) | 0);
  let cursor = 0;
  const secoes = args.secoes.map((s) => {
    const pos = vec(s.pos);
    if (s.aresta) { cursor += lados / 2 + 1; return { pos, anel: null }; }
    if (Object.hasOwn(s, 'raio') && num(s.raio) === 0) { cursor += 1; return { pos, anel: null }; }
    const anel = Array.from({ length: lados }, (_, k) => V.get(idDoPasso(0, cursor + k)));
    cursor += lados;
    return { pos, anel: anel.every(Boolean) ? anel : null };
  });
  /* o caminho fechado não repete os vértices: a última seção é a primeira */
  const ultima = secoes.at(-1);
  if (!ultima.anel && secoes[0].anel && ultima.pos.every((x, k) => x === secoes[0].pos[k])) ultima.anel = secoes[0].anel;
  const direcoes = secoes.slice(1).map((s, k) => unit(sub(s.pos, secoes[k].pos)));
  let recuo = { mm: 0 };
  direcoes.forEach((d, k) => {
    const [a, b] = [secoes[k].anel, secoes[k + 1].anel];
    if (!a || !b) return;
    a.forEach((p, j) => { const mm = -dot(sub(b[j], p), d) * MM; if (mm > recuo.mm) recuo = { mm, secoes: [k, k + 1], ponto: p.map((x) => x * MM) }; });
  });
  let orientacao = null;
  if (args.orientacao != null) {
    const o = unit(vec(args.orientacao));
    direcoes.forEach((d, k) => {
      const graus = (Math.acos(Math.min(1, Math.abs(dot(o, d)))) * 180) / Math.PI;
      if (!orientacao || graus < orientacao.graus) orientacao = { graus, secoes: [k, k + 1], ponto: secoes[k].pos.map((x) => x * MM) };
    });
  }
  return { recuo, orientacao };
}

/* A parte que recebe as faces do loft: segue o `origemId` dele pelos passos seguintes (um corte, um alias) até o passo `parte`. */
function parteDoLoft(passos, aliases, i) {
  const id = passos[i][1].origemId;
  if (id == null) return null;
  const refs = [{ op: 'loft', id }];
  const cita = (valor) => {
    if (!valor || typeof valor !== 'object') return false;
    if (refs.some((r) => (r.alias ? valor.alias === r.alias : valor.op === r.op && valor.id === r.id))) return true;
    return Object.values(valor).some(cita);
  };
  for (const [nome, sel] of aliases) if (cita(sel)) refs.push({ alias: nome });
  for (const [op, args] of passos.slice(i + 1)) {
    if (!cita(args)) continue;
    if (op === 'parte') return args.nome;
    if (args.origemId != null) refs.push({ op, id: args.origemId });
    for (const [nome, sel] of aliases) if (!refs.some((r) => r.alias === nome) && cita(sel)) refs.push({ alias: nome });
  }
  return null;
}

/** Os achados dos `loft` de uma receita: `[{ passo, parte, tipo: 'cruza' | 'orientacao', valor, secoes, ponto }]`, na ordem dos passos. */
export function caminhosDoLoft(entrada) {
  const passos = (entrada.PASSOS ?? []).map((p) => (Array.isArray(p) ? [p[0], p[1] ?? {}] : [p?.op, p ?? {}]));
  const achados = [];
  passos.forEach(([op, args], i) => {
    if (op !== 'loft') return;
    const lido = lerLoft(args, entrada);
    if (!lido) return;
    const comum = () => ({ passo: i, parte: parteDoLoft(passos, entrada.ALIASES ?? [], i) });
    if (lido.recuo.mm >= RECUO_MINIMO_MM) achados.push({ ...comum(), tipo: 'cruza', valor: lido.recuo.mm, secoes: lido.recuo.secoes, ponto: lido.recuo.ponto });
    if (lido.orientacao && lido.orientacao.graus < ANGULO_MINIMO_GRAUS) achados.push({ ...comum(), tipo: 'orientacao', valor: lido.orientacao.graus, secoes: lido.orientacao.secoes, ponto: lido.orientacao.ponto });
  });
  return achados;
}

const numero = (x, casas) => String(Number(x.toFixed(casas))).replace('.', ',');

/** O aviso do `descrever`, ou texto vazio. */
export function textoDoCaminhoDoLoft(entrada, { limite = Infinity } = {}) {
  const achados = caminhosDoLoft(entrada);
  if (!achados.length) return '';
  const linhas = achados.slice(0, limite).map(({ passo, parte, tipo, valor, secoes: [a, b], ponto }) => {
    const onde = `  ${parte ?? 'sem parte'} (passo ${passo}), entre as seções ${a} e ${b}, em [${ponto.map((x) => numero(x, 1)).join(', ')}] mm: `;
    return onde + (tipo === 'cruza'
      ? `o corpo volta ${numero(valor, 2)} mm sobre si. Abra a curva, afaste as seções ou estreite a seção ali.`
      : `a \`orientacao\` fica a ${numero(valor, 0)} graus do caminho, e a seção pode girar. Use uma direção transversal ao caminho inteiro: na curva plana, a normal do plano.`);
  });
  if (achados.length > limite) linhas.push(`  ... e mais ${achados.length - limite} (\`--completo\` lista todos)`);
  return `\n${achados.length} CAMINHO(S) DE LOFT A CONFERIR (aviso; não reprova; posição do passo, antes de mover a parte)\n${linhas.join('\n')}\n`;
}
