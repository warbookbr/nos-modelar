/* conferir.js — o pacote gravado contra ele mesmo: o manifesto, o sha256 de cada arquivo, o que cada .glb leva e o que o manifesto diz
   que leva. Com `entradas`, também a ida e volta contra os arquivos de origem. O validador do glTF vem de quem chama. */
import { canonico, lerJson, sha256 } from './base.js';
import { abrir, conferirNomes } from './documento.js';
import { duracoesDe, esqueletoDe } from './clipes.js';
import { idaEVolta } from './ida-e-volta.js';
import { validarManifesto } from './manifesto.js';
import { NOME_DA_CENA } from './fundir.js';

const FOLGA = 1e-4;

/** O caminho do manifesto dentro da pasta de saída; null quando sai da pasta do pacote por outro lugar que não a comum da classe. */
export function caminhoNaSaida(id, caminho, classe) {
  if (/\\|^\/|^[A-Za-z]:/.test(caminho)) return null;
  const partes = caminho.split('/');
  if (partes[0] === '..') return partes.length === 4 && partes[1] === 'comum' && partes[2] === classe && !/^\.*$/.test(partes[3]) ? partes.slice(1).join('/') : null;
  return partes.some((p) => /^\.*$/.test(p)) ? null : `${id}/${caminho}`;
}

/**
 * @param {{arquivos: Map<string, Uint8Array>, id: string, validar?: (bytes) => Promise<object>, entradas?: Map<string, Uint8Array>, avisosAceitos?: string[]}} o
 *   `arquivos`: os da pasta `<id>/` e os da `comum/` que ela usa, por caminho relativo à pasta de saída.
 * @returns {Promise<{ok: boolean, problemas: {codigo, mensagem}[], manifesto?: object}>}
 */
export async function conferirPacote({ arquivos, id, validar = null, entradas = null, avisosAceitos = [] }) {
  const problemas = [];
  const acusar = (codigo, mensagem) => problemas.push({ codigo, mensagem });
  const fim = (manifesto) => ({ ok: !problemas.length, problemas, ...(manifesto ? { manifesto } : {}) });
  const tentar = (f) => { try { return f(); } catch (e) { acusar(e.codigo ?? 'arquivo-invalido', e.message); return null; } };

  const texto = arquivos.get(`${id}/pacote.json`);
  if (!texto) { acusar('manifesto-ausente', `Não há '${id}/pacote.json'.`); return fim(); }
  const m = tentar(() => validarManifesto(lerJson(texto, 'pacote.json')));
  if (!m) return fim();
  if (m.id !== id) acusar('id-errado', `O manifesto diz '${m.id}' e a pasta é '${id}'.`);
  if (m.nomeDaCena !== NOME_DA_CENA) acusar('nome-de-cena', `O nome de cena precisa ser '${NOME_DA_CENA}'.`);

  const bytesDe = new Map();
  const listados = new Set([`${id}/pacote.json`]);
  for (const a of m.arquivos) {
    const c = caminhoNaSaida(id, a.caminho, m.esqueleto?.classe);
    if (!c) { acusar('caminho-invalido', `O caminho '${a.caminho}' sai da pasta do pacote.`); continue; }
    listados.add(c);
    const bytes = arquivos.get(c);
    if (!bytes) { acusar('arquivo-ausente', `Falta o arquivo '${c}'.`); continue; }
    bytesDe.set(a.caminho, bytes);
    if (bytes.length !== a.bytes || sha256(bytes) !== a.sha256) acusar('sha256-errado', `'${c}' não é o arquivo que o manifesto registrou.`);
  }
  for (const c of arquivos.keys()) if (c.startsWith(`${id}/`) && !listados.has(c)) acusar('arquivo-a-mais', `'${c}' não está no manifesto.`);

  const doPapel = (papel) => m.arquivos.filter((a) => a.papel === papel).map((a) => ({ ...a, dados: bytesDe.get(a.caminho) })).filter((a) => a.dados);
  if (validar) {
    for (const a of [...doPapel('nivel'), ...doPapel('clipes')]) {
      let r;
      /* o validador rejeita com texto, e não com erro, o que nem é glTF */
      try { r = await validar(a.dados); } catch (e) { acusar('gltf-invalido', `'${a.caminho}': ${e?.message ?? e}`); continue; }
      const ruins = r.issues.messages.filter((x) => x.severity === 0 || (x.severity === 1 && !avisosAceitos.includes(x.code)));
      if (ruins.length || r.issues.numErrors) acusar('gltf-invalido', `'${a.caminho}': ${r.issues.numErrors} erros e ${r.issues.numWarnings} avisos (${[...new Set(ruins.map((x) => x.code))].join(', ')}).`);
    }
  }

  const [esq] = doPapel('esqueleto');
  const esqueleto = esq ? tentar(() => lerJson(esq.dados, esq.caminho)) : null;
  if (m.esqueleto) {
    if (!esqueleto) acusar('esqueleto-ausente', 'O manifesto declara esqueleto e o arquivo dele não veio.');
    else if (sha256(canonico(esqueleto.ossos)) !== m.esqueleto.sha256 || !m.esqueleto.sha256.startsWith(m.esqueleto.classe)) acusar('esqueleto-errado', 'A classe ou o sha256 do esqueleto não é o do arquivo.');
    const tem = new Set((esqueleto?.ossos ?? []).map((o) => o.nome));
    for (const nome of m.esqueleto.ossos) if (esqueleto && !tem.has(nome)) acusar('osso-ausente', `O manifesto cita o osso '${nome}', que o esqueleto não tem.`);
    for (const nome of tem) if (!m.esqueleto.ossos.includes(nome)) acusar('osso-a-mais', `O esqueleto tem o osso '${nome}', que o manifesto não cita.`);
    for (const nome of Object.values(m.esqueleto.mapaDeOssos ?? {})) if (!m.esqueleto.ossos.includes(nome)) acusar('osso-ausente', `O mapa de ossos aponta para '${nome}'.`);
  } else if (esq) acusar('esqueleto-a-mais', 'Há arquivo de esqueleto e o manifesto não declara nenhum.');

  const materiais = new Map();
  for (const n of m.niveis) {
    const bytes = bytesDe.get(n.arquivo);
    if (!bytes) { acusar('arquivo-ausente', `O nível '${n.nome}' aponta para '${n.arquivo}', que não está nos arquivos.`); continue; }
    const doc = tentar(() => { const d = abrir(bytes); conferirNomes(d.json); return d; });
    if (!doc) continue;
    const { json } = doc;
    if (json.scenes[0].name !== NOME_DA_CENA) acusar('nome-de-cena', `'${n.arquivo}' tem a cena '${json.scenes[0].name}'.`);
    if (json.animations) acusar('clipes-no-nivel', `'${n.arquivo}' leva clipes; eles moram na pasta comum.`);
    const triangulos = tentar(() => json.meshes.flatMap((x) => x.primitives).reduce((s, p) => s + json.accessors[p.indices ?? p.attributes.POSITION].count / 3, 0));
    if (triangulos !== n.triangulos) acusar('nivel-errado', `'${n.arquivo}' tem ${triangulos} triângulos e o manifesto diz ${n.triangulos}.`);
    if (canonico(json.nodes.map((x) => x.name)) !== canonico(n.nos) || canonico(json.meshes.map((x) => x.name)) !== canonico(n.malhas)) acusar('nivel-errado', `Os nós ou as malhas de '${n.arquivo}' não são os do manifesto.`);
    for (const x of json.materials) materiais.set(x.name, [...(materiais.get(x.name) ?? []), n.nome]);
    if (m.esqueleto && esqueleto) {
      const s = tentar(() => esqueletoDe(json));
      if (s && s.sha256 !== m.esqueleto.sha256) acusar('esqueleto-errado', `O esqueleto de '${n.arquivo}' não é o da classe.`);
    }
    const entrada = entradas?.get(n.nome);
    if (entrada) tentar(() => idaEVolta(entrada, bytes, doPapel('clipes')[0]?.dados ?? null));
  }
  for (const x of m.materiais) if (canonico(materiais.get(x.id) ?? []) !== canonico(x.niveis)) acusar('material-ausente', `O material '${x.id}' não está nos níveis que o manifesto diz.`);
  for (const nome of materiais.keys()) if (!m.materiais.some((x) => x.id === nome)) acusar('material-a-mais', `O material '${nome}' não está no manifesto.`);

  const [clipes] = doPapel('clipes'), [movimentos] = doPapel('movimentos');
  if (m.clipes.length) {
    const doc = clipes && tentar(() => abrir(clipes.dados)), mov = movimentos && tentar(() => lerJson(movimentos.dados, movimentos.caminho));
    if (!doc || !mov) acusar('clipe-ausente', 'O manifesto declara clipes e os arquivos deles não vieram.');
    else {
      const duracoes = tentar(() => duracoesDe(doc)) ?? new Map();
      const ossos = new Set(m.esqueleto?.ossos ?? []);
      for (const a of doc.json.animations ?? []) for (const c of a.channels) if (!ossos.has(doc.json.nodes[c.target.node]?.name)) acusar('osso-ausente', `O clipe '${a.name}' move um nó que o esqueleto não tem.`);
      for (const c of m.clipes) {
        const noArquivo = duracoes.get(c.id), noJson = mov.clipes?.find((x) => x.id === c.id);
        if (noArquivo === undefined || !noJson) { acusar('clipe-ausente', `O clipe '${c.id}' não está em clipes.glb e em movimentos.json.`); continue; }
        if (noArquivo > c.duracao + FOLGA || noJson.sha256 !== c.sha256 || noJson.duracao !== c.duracao) acusar('clipe-errado', `O clipe '${c.id}' dura ou registra outra coisa nos arquivos.`);
        for (const k of c.contatos) if (k.de > k.ate || k.ate > c.duracao + FOLGA) acusar('tempo-fora', `O clipe '${c.id}' tem contato fora da duração.`);
        for (const e of c.eventos) if (e.tempo > c.duracao + FOLGA) acusar('tempo-fora', `O evento '${e.nome}' de '${c.id}' passa da duração.`);
      }
      for (const nome of duracoes.keys()) if (!m.clipes.some((c) => c.id === nome)) acusar('clipe-a-mais', `O clipe '${nome}' não está no manifesto.`);
    }
  } else if (clipes || movimentos) acusar('clipe-a-mais', 'Há arquivo de clipes e o manifesto não declara nenhum.');
  return fim(m);
}
