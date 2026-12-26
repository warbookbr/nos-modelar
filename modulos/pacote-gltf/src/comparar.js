/* comparar.js — o que mudou de uma versão do pacote para outra, e de que tamanho é a mudança para quem já a usa no jogo: correção (só
   valores), menor (acrescenta) ou maior (some um nome, muda osso, repouso ou evento). Mudança maior pede a tabela de nomes. */
import { canonico, lerJson, ordemDeTexto, recusar, sha256 } from './base.js';
import { abrir, lerAcessor } from './documento.js';
import { validarManifesto } from './manifesto.js';

export const CLASSES = Object.freeze(['igual', 'correcao', 'menor', 'maior']);
const GRUPOS = ['niveis', 'nos', 'malhas', 'ossos', 'materiais', 'clipes', 'eventos'];

function ler(arquivos, id) {
  const texto = arquivos.get(`${id}/pacote.json`) ?? recusar('manifesto-ausente', `Não há '${id}/pacote.json'.`);
  const m = validarManifesto(lerJson(texto, 'pacote.json'));
  const esq = m.arquivos.find((a) => a.papel === 'esqueleto');
  const bytes = (caminho) => arquivos.get(caminho.startsWith('../') ? caminho.slice(3) : `${id}/${caminho}`) ?? recusar('arquivo-ausente', `Falta '${caminho}'.`);
  return { m, bytes, ossos: esq ? lerJson(bytes(esq.caminho), esq.caminho).ossos : [] };
}
const nomes = ({ m, ossos }) => ({
  niveis: m.niveis.map((n) => n.nome),
  nos: m.niveis.flatMap((n) => n.nos.map((x) => `${n.nome}/${x}`)),
  malhas: m.niveis.flatMap((n) => n.malhas.map((x) => `${n.nome}/${x}`)),
  ossos: ossos.map((o) => o.nome),
  materiais: m.materiais.flatMap((x) => x.niveis.map((n) => `${n}/${x.id}`)),
  clipes: m.clipes.map((c) => c.id),
  eventos: m.clipes.flatMap((c) => c.eventos.map((e) => `${c.id}/${e.nome}`)),
});

/* o maior desvio de posição, em mm, ou null quando a topologia mudou */
function desvioDosNiveis(x, y) {
  const posicoes = (bytes) => { const d = abrir(bytes); return d.json.meshes.flatMap((m) => m.primitives.map((p) => lerAcessor(d, p.attributes.POSITION).dados)); };
  const a = posicoes(x), b = posicoes(y);
  if (a.length !== b.length || a.some((p, i) => p.length !== b[i].length)) return null;
  let pior = 0;
  a.forEach((p, i) => { for (let k = 0; k < p.length; k += 3) pior = Math.max(pior, Math.hypot(p[k] - b[i][k], p[k + 1] - b[i][k + 1], p[k + 2] - b[i][k + 2])); });
  return Math.round(pior * 1e6) / 1000;
}

/**
 * @param {{antes: {arquivos: Map, id: string}, depois: {arquivos: Map, id: string}, tabela?: object|null}} o
 *   `tabela`: `{ nos?: {antigo: novo|null}, materiais?, clipes?, ossos?, niveis?, malhas?, eventos? }`; `null` diz que o nome saiu de propósito.
 * @returns {{classe, entrou, saiu, mudou, quebras, maiorDesvioMm, versaoBasta, aceita, recusa?}}
 */
export function compararPacotes({ antes, depois, tabela = null }) {
  const a = ler(antes.arquivos, antes.id), b = ler(depois.arquivos, depois.id);
  const na = nomes(a), nb = nomes(b);
  const entrou = {}, saiu = {}, mudou = [], quebras = [];
  for (const g of GRUPOS) {
    const novos = nb[g].filter((x) => !na[g].includes(x)), sumidos = na[g].filter((x) => !nb[g].includes(x));
    if (novos.length) entrou[g] = novos.sort(ordemDeTexto);
    if (sumidos.length) { saiu[g] = sumidos.sort(ordemDeTexto); quebras.push(...sumidos.map((x) => `${g}: '${x}' sumiu`)); }
  }
  if (a.m.nomeDaCena !== b.m.nomeDaCena) quebras.push(`o nome de cena mudou de '${a.m.nomeDaCena}' para '${b.m.nomeDaCena}'`);
  if (Boolean(a.m.esqueleto) !== Boolean(b.m.esqueleto)) quebras.push('o esqueleto apareceu ou sumiu');
  for (const o of a.ossos) {
    const n = b.ossos.find((x) => x.nome === o.nome);
    if (!n) continue;
    if (n.pai !== o.pai) quebras.push(`ossos: '${o.nome}' mudou de pai, de '${o.pai}' para '${n.pai}'`);
    else if (canonico([o.translacao, o.rotacao, o.escala]) !== canonico([n.translacao, n.rotacao, n.escala])) quebras.push(`ossos: o repouso de '${o.nome}' mudou`);
  }
  let maiorDesvioMm = 0;
  for (const nivel of a.m.niveis) {
    const outro = b.m.niveis.find((n) => n.nome === nivel.nome);
    if (!outro) continue;
    const x = a.bytes(nivel.arquivo), y = b.bytes(outro.arquivo);
    if (sha256(x) === sha256(y)) continue;
    const d = desvioDosNiveis(x, y);
    mudou.push(`nível '${nivel.nome}': ${d === null ? 'a topologia mudou' : `maior desvio de ${d} mm`}, ${nivel.triangulos} para ${outro.triangulos} triângulos`);
    if (d !== null) maiorDesvioMm = Math.max(maiorDesvioMm, d);
  }
  for (const c of a.m.clipes) {
    const n = b.m.clipes.find((x) => x.id === c.id);
    if (!n) continue;
    if (n.repete !== c.repete) quebras.push(`clipes: '${c.id}' passou a ${n.repete ? '' : 'não '}repetir`);
    if (canonico(c) !== canonico(n)) mudou.push(`clipe '${c.id}': ${c.duracao === n.duracao ? 'valores' : `duração de ${c.duracao} para ${n.duracao} s`}`);
  }
  for (const x of a.m.materiais) {
    const n = b.m.materiais.find((y) => y.id === x.id);
    if (!n) continue;
    if (n.classe !== x.classe) quebras.push(`materiais: '${x.id}' mudou de classe`);
    if (canonico(x) !== canonico(n)) mudou.push(`material '${x.id}': zonas ou cor`);
  }
  for (const k of ['id', 'versao', 'perfil', 'licenca']) if (a.m[k] !== b.m[k]) mudou.push(`${k}: '${a.m[k]}' para '${b.m[k]}'`);

  const conteudo = (p) => canonico(p.m.arquivos.filter((f) => f.papel !== 'relatorio').map((f) => [f.papel, f.sha256]));
  const classe = quebras.length ? 'maior' : Object.keys(entrou).length ? 'menor' : conteudo(a) !== conteudo(b) || canonico(a.m.clipes) !== canonico(b.m.clipes) ? 'correcao' : 'igual';
  const [va, vb] = [a.m.versao, b.m.versao].map((v) => v.split('.').map(Number));
  const subiu = vb[0] !== va[0] ? (vb[0] > va[0] ? 3 : 0) : vb[1] !== va[1] ? (vb[1] > va[1] ? 2 : 0) : vb[2] > va[2] ? 1 : 0;
  const versaoBasta = subiu >= CLASSES.indexOf(classe);

  let recusa;
  if (classe === 'maior') {
    if (!tabela) recusa = 'a mudança é maior e não veio a tabela de nomes';
    else {
      const faltam = Object.entries(saiu).flatMap(([g, l]) => l.filter((x) => {
        const curto = x.slice(x.indexOf('/') + 1), t = tabela[g] ?? {};
        const chave = Object.hasOwn(t, x) ? x : curto;
        return !Object.hasOwn(t, chave) || (t[chave] !== null && !nb[g].some((y) => y === t[chave] || y.slice(y.indexOf('/') + 1) === t[chave]));
      }).map((x) => `${g}: ${x}`));
      if (faltam.length) recusa = `a tabela não diz o destino de ${faltam.join(', ')}`;
    }
  }
  return { classe, entrou, saiu, mudou, quebras, maiorDesvioMm, versaoBasta, aceita: !recusa, ...(recusa ? { recusa } : {}) };
}
