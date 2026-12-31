/* comparar.js — o que mudou de uma versão do pacote para outra, e de que tamanho é a mudança para quem já a usa no jogo: correção (só
   valores), menor (acrescenta) ou maior (some um nome, ou muda o que o jogo montou sobre ele). Cada quebra da maior pede aceite na
   tabela: o nome que sumiu diz o destino, e as outras entram em `aceitas` pela chave. */
import { canonico, lerJson, ordemDeTexto, recusar, sha256 } from './base.js';
import { abrir, lerAcessor } from './documento.js';
import { validarManifesto, validarTabela } from './manifesto.js';
import { medirClipes } from './medidas.js';

export const CLASSES = Object.freeze(['igual', 'correcao', 'menor', 'maior']);
const GRUPOS = ['niveis', 'nos', 'malhas', 'ossos', 'materiais', 'clipes', 'eventos'];

function ler(arquivos, id) {
  const texto = arquivos.get(`${id}/pacote.json`) ?? recusar('manifesto-ausente', `Não há '${id}/pacote.json'.`);
  const m = validarManifesto(lerJson(texto, 'pacote.json'));
  const bytes = (caminho) => arquivos.get(`${id}/${caminho}`) ?? recusar('arquivo-ausente', `Falta '${caminho}'.`);
  return { m, bytes, arquivos };
}
const nomes = (m) => ({
  niveis: m.niveis.map((n) => n.nome),
  nos: m.niveis.flatMap((n) => n.nos.map((x) => `${n.nome}/${x.nome}`)),
  malhas: m.niveis.flatMap((n) => n.malhas.map((x) => `${n.nome}/${x.nome}`)),
  ossos: (m.esqueleto?.ossos ?? []).map((o) => o.nome),
  materiais: m.materiais.flatMap((x) => x.niveis.map((n) => `${n}/${x.id}`)),
  clipes: m.clipes.map((c) => c.id),
  eventos: [...new Set(m.clipes.flatMap((c) => c.eventos.map((e) => `${c.id}/${e.nome}`)))],
});
const vezes = (lista) => lista.reduce((r, x) => r.set(x, (r.get(x) ?? 0) + 1), new Map());

/* o maior desvio de posição, em mm, ou null quando a topologia mudou */
function desvioDosNiveis(x, y) {
  const posicoes = (bytes) => { const d = abrir(bytes); return d.json.meshes.flatMap((m) => m.primitives.map((p) => lerAcessor(d, p.attributes.POSITION).dados)); };
  const a = posicoes(x), b = posicoes(y);
  if (a.length !== b.length || a.some((p, i) => p.length !== b[i].length)) return null;
  let pior = 0;
  a.forEach((p, i) => { for (let k = 0; k < p.length; k += 3) pior = Math.max(pior, Math.hypot(p[k] - b[i][k], p[k + 1] - b[i][k + 1], p[k + 2] - b[i][k + 2])); });
  return Math.round(pior * 1e6) / 1000;
}

/* o que a versão e o commit não contam */
const semVersao = (m) => {
  const { versao: _, versaoAnterior: __, tabela: ___, origem: { commit: ____, ...origem }, arquivos, ...resto } = m;
  return canonico({ ...resto, clipes: resto.clipes.map(semMedidas), origem, arquivos: arquivos.filter((a) => a.papel !== 'relatorio') });
};
const numeros = (v) => v.split('.').map(Number);
const menorQue = (a, b) => { const [x, y] = [numeros(a), numeros(b)]; const i = x.findIndex((v, k) => v !== y[k]); return i >= 0 && x[i] < y[i]; };

function quebrasDe(a, b) {
  const quebras = [];
  const quebrar = (chave, texto) => quebras.push({ chave, texto });
  if (a.nomeDaCena !== b.nomeDaCena) quebrar('cena', `o nome de cena mudou de '${a.nomeDaCena}' para '${b.nomeDaCena}'`);
  if (Boolean(a.esqueleto) !== Boolean(b.esqueleto)) quebrar('esqueleto', 'o esqueleto apareceu ou sumiu');
  else if (a.esqueleto && a.esqueleto.classe !== b.esqueleto.classe) quebrar('classe', `a classe mudou de '${a.esqueleto.classe}' para '${b.esqueleto.classe}', e os clipes mudam de pasta`);
  if ((a.esqueleto?.avatar ?? 'generico') !== (b.esqueleto?.avatar ?? 'generico')) quebrar('avatar', 'o tipo de avatar mudou');
  for (const o of a.esqueleto?.ossos ?? []) {
    const n = b.esqueleto?.ossos.find((x) => x.nome === o.nome);
    if (!n) continue;
    if (n.pai !== o.pai) quebrar(`ossos:pai:${o.nome}`, `ossos: '${o.nome}' mudou de pai, de '${o.pai}' para '${n.pai}'`);
    if (canonico([o.translacao, o.rotacao, o.escala]) !== canonico([n.translacao, n.rotacao, n.escala])) quebrar(`ossos:repouso:${o.nome}`, `ossos: o repouso de '${o.nome}' mudou`);
  }
  for (const nivel of a.niveis) {
    const outro = b.niveis.find((n) => n.nome === nivel.nome);
    if (!outro) continue;
    for (const x of nivel.nos) {
      const y = outro.nos.find((n) => n.nome === x.nome);
      if (!y) continue;
      const nome = `${nivel.nome}/${x.nome}`;
      if (x.pai !== y.pai) quebrar(`nos:pai:${nome}`, `nos: '${nome}' mudou de pai, de '${x.pai}' para '${y.pai}'`);
      if (canonico([x.translacao, x.rotacao, x.escala, x.matriz]) !== canonico([y.translacao, y.rotacao, y.escala, y.matriz])) quebrar(`nos:transformacao:${nome}`, `nos: a transformação de '${nome}' mudou`);
      if (x.malha !== y.malha || x.pele !== y.pele) quebrar(`nos:malha:${nome}`, `nos: '${nome}' trocou de malha ou de pele`);
    }
    for (const x of nivel.malhas) {
      const y = outro.malhas.find((n) => n.nome === x.nome);
      /* o motor guarda o material de cada parte pela posição dele na malha */
      if (y && x.materiais.some((id, i) => y.materiais[i] !== id)) quebrar(`materiais:ordem:${nivel.nome}/${x.nome}`, `materiais: a ordem na malha '${x.nome}' de '${nivel.nome}' mudou`);
    }
  }
  for (const c of a.clipes) {
    const n = b.clipes.find((x) => x.id === c.id);
    if (!n) continue;
    if (n.repete !== c.repete) quebrar(`clipes:repete:${c.id}`, `clipes: '${c.id}' passou a ${n.repete ? '' : 'não '}repetir`);
    for (const [campo, chaveDe] of [['contatos', (k) => `${k.apoio}/${k.ponto}`], ['eventos', (e) => e.nome]]) {
      const antes = vezes(c[campo].map(chaveDe)), depois = vezes(n[campo].map(chaveDe));
      for (const [nome, q] of antes) {
        const agora = depois.get(nome) ?? 0;
        /* o evento que some de todo entra em `saiu`, pelo nome */
        if (agora < q && !(campo === 'eventos' && !agora)) quebrar(`${campo}:vezes:${c.id}/${nome}`, `${campo}: '${c.id}/${nome}' acontecia ${q} vezes e agora ${agora}`);
      }
    }
  }
  for (const x of a.materiais) {
    const n = b.materiais.find((y) => y.id === x.id);
    if (n && n.classe !== x.classe) quebrar(`materiais:classe:${x.id}`, `materiais: '${x.id}' mudou de classe`);
  }
  for (const [fora, osso] of Object.entries(a.esqueleto?.mapaDeOssos ?? {})) {
    const agora = b.esqueleto?.mapaDeOssos?.[fora];
    if (agora !== osso) quebrar(`mapa:${fora}`, `mapa de ossos: '${fora}' era '${osso}' e agora é '${agora ?? 'nada'}'`);
  }
  return quebras;
}

/* o que a tabela ainda não aceita */
function faltaNaTabela(tabela, quebras, saiu, entrou) {
  const faltam = quebras.filter((q) => !(tabela.aceitas ?? []).includes(q.chave)).map((q) => q.chave);
  const curto = (x) => x.slice(x.indexOf('/') + 1);
  for (const [g, lista] of Object.entries(saiu)) {
    const t = tabela[g] ?? {};
    const destinos = new Map();
    for (const nome of lista) {
      const chave = Object.hasOwn(t, nome) ? nome : curto(nome);
      if (!Object.hasOwn(t, chave)) { faltam.push(`${g}: ${nome}`); continue; }
      const destino = t[chave];
      if (destino === null) continue;
      /* o destino é um nome que entrou, e cada um recebe um só */
      const nivel = nome.slice(0, nome.indexOf('/') + 1);
      const novo = (entrou[g] ?? []).find((y) => y === destino || y === `${nivel}${destino}`);
      if (!novo || (destinos.has(novo) && destinos.get(novo) !== chave)) faltam.push(`${g}: ${nome} (destino '${destino}' não é um nome novo e só dele)`);
      else destinos.set(novo, chave);
    }
  }
  return faltam;
}

/* as medidas de cada clipe: as gravadas e, no pacote que não as traz, as tiradas dos arquivos dele */
function medidasDe(m, arquivos, bytes) {
  const gravadas = new Map(m.clipes.filter((c) => c.medidas).map((c) => [c.id, c.medidas]));
  const comum = m.esqueleto && arquivos.get(`comum/${m.esqueleto.classe}/clipes.glb`);
  if (gravadas.size === m.clipes.length || !comum) return gravadas;
  return new Map([...medirClipes(abrir(bytes(m.niveis[0].arquivo)), abrir(comum)), ...gravadas]);
}
const semMedidas = ({ medidas: _, ...c }) => c;

/* o clipe que passou a ocupar mais de lado: o que o jogo decide por largura (porta, corredor) precisa ser revisto */
function alargamentos(a, b, tabela) {
  const x = medidasDe(a.m, a.arquivos, a.bytes), y = medidasDe(b.m, b.arquivos, b.bytes), r = [];
  for (const c of a.m.clipes) {
    const clipe = y.has(c.id) ? c.id : tabela?.clipes?.[c.id];
    const antes = x.get(c.id), depois = y.get(clipe);
    if (!antes || !depois) continue;
    for (const campo of ['largura', 'ladoMaior']) if (depois[campo] > antes[campo]) r.push({ clipe, campo, antes: antes[campo], depois: depois[campo] });
  }
  return r;
}
const NOME_DA_MEDIDA = { largura: 'a largura no ciclo', ladoMaior: 'o lado maior a partir do eixo' };
export const textoDoAlargamento = (x) => `o clipe '${x.clipe}' alargou: ${NOME_DA_MEDIDA[x.campo]} foi de ${x.antes.toFixed(3)} para ${x.depois.toFixed(3)} m`;

/**
 * @param {{antes: {arquivos: Map, id: string}, depois: {arquivos: Map, id: string}, tabela?: object|null}} o
 *   `tabela`: `{ nos?: {antigo: novo|null}, malhas?, ossos?, materiais?, clipes?, niveis?, eventos?, aceitas?: [chave] }`
 * @returns {{classe, entrou, saiu, mudou, alargou: {clipe, campo, antes, depois}[], quebras: {chave, texto}[], maiorDesvioMm, versaoBasta, rebaixada, aceita, recusa?}}
 */
export function compararPacotes({ antes, depois, tabela = null }) {
  if (tabela) validarTabela(tabela);
  const a = ler(antes.arquivos, antes.id), b = ler(depois.arquivos, depois.id);
  /* o nível que a tabela renomeia leva junto o que há nele: só o nome do nível sumiu */
  const nivelDe = (n) => tabela?.niveis?.[n] ?? n, doNivel = nomes(a.m).niveis;
  a.m = { ...a.m, niveis: a.m.niveis.map((n) => ({ ...n, nome: nivelDe(n.nome) })), materiais: a.m.materiais.map((x) => ({ ...x, niveis: x.niveis.map(nivelDe) })) };
  const na = { ...nomes(a.m), niveis: doNivel }, nb = nomes(b.m);
  const entrou = {}, saiu = {}, mudou = [];
  for (const g of GRUPOS) {
    const novos = nb[g].filter((x) => !na[g].includes(x)), sumidos = na[g].filter((x) => !nb[g].includes(x));
    if (novos.length) entrou[g] = novos.sort(ordemDeTexto);
    if (sumidos.length) saiu[g] = sumidos.sort(ordemDeTexto);
  }
  const outras = quebrasDe(a.m, b.m);
  const quebras = [...Object.entries(saiu).flatMap(([g, l]) => l.map((x) => ({ chave: `${g}:${x}`, texto: `${g}: '${x}' sumiu` }))), ...outras];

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
  for (const n of a.m.niveis) {
    const o = b.m.niveis.find((x) => x.nome === n.nome);
    if (o && o.fracaoDaTela !== n.fracaoDaTela) mudou.push(`nível '${n.nome}': fração da tela de ${n.fracaoDaTela} para ${o.fracaoDaTela}`);
  }
  for (const c of a.m.clipes) {
    const n = b.m.clipes.find((x) => x.id === c.id);
    if (n && canonico(semMedidas(c)) !== canonico(semMedidas(n))) mudou.push(`clipe '${c.id}': ${c.duracao === n.duracao ? 'valores' : `duração de ${c.duracao} para ${n.duracao} s`}`);
  }
  for (const x of a.m.materiais) {
    const n = b.m.materiais.find((y) => y.id === x.id);
    if (n && canonico(x) !== canonico(n)) mudou.push(`material '${x.id}': zonas ou cor`);
  }
  for (const k of ['id', 'versao', 'perfil', 'licenca', 'autoria']) if (a.m[k] !== b.m[k]) mudou.push(`${k}: '${a.m[k]}' para '${b.m[k]}'`);

  const classe = quebras.length ? 'maior' : Object.keys(entrou).length ? 'menor' : semVersao(a.m) !== semVersao(b.m) ? 'correcao' : 'igual';
  const [va, vb] = [a.m.versao, b.m.versao].map(numeros);
  const subiu = vb[0] !== va[0] ? (vb[0] > va[0] ? 3 : 0) : vb[1] !== va[1] ? (vb[1] > va[1] ? 2 : 0) : vb[2] > va[2] ? 1 : 0;
  const rebaixada = menorQue(b.m.versao, a.m.versao);

  let recusa;
  if (rebaixada) recusa = `a versão ${b.m.versao} é menor que a anterior, ${a.m.versao}`;
  else if (classe === 'maior') {
    if (!tabela) recusa = `a mudança é maior e não veio a tabela; falta aceitar ${quebras.map((q) => q.chave).join(', ')}`;
    else {
      const faltam = faltaNaTabela(tabela, outras, saiu, entrou);
      if (faltam.length) recusa = `a tabela não aceita ${faltam.join(', ')}`;
    }
  }
  return { classe, entrou, saiu, mudou, alargou: alargamentos(a, b, tabela), quebras, maiorDesvioMm, versaoBasta: subiu >= CLASSES.indexOf(classe), rebaixada, aceita: !recusa, ...(recusa ? { recusa } : {}) };
}
