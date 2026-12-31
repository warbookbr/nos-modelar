/* conferir.js — o pacote gravado contra ele mesmo. Tudo o que o manifesto diz e se pode tirar dos arquivos é refeito e precisa ser igual;
   o que só se declara é repetido no relatório e comparado. Com `entradas`, também a ida e volta contra os arquivos de origem. O
   validador do glTF vem de quem chama. */
import { canonico, lerJson, sha256 } from './base.js';
import { abrir, conferirNomes, lerAcessor } from './documento.js';
import { canaisDe, clipesDoManifesto, FORMATO_DO_ESQUELETO, ossosDosNos, shaDoEsqueleto } from './clipes.js';
import { derivarNivel, juntarMateriais } from './descrever.js';
import { idaEVolta, TETO_DE_COR } from './ida-e-volta.js';
import { medirClipes } from './medidas.js';
import { excessos, medirNivel, TETOS, tetoDo } from './perfis.js';
import { declaradoDe, validarManifesto } from './manifesto.js';
import { GERADOR, NOME_DA_CENA, superficieDe } from './fundir.js';
import { PASSAGENS, RELATORIO } from './montar.js';

/** Os avisos do validador que um pacote pode levar. */
export const AVISOS_ACEITOS = Object.freeze(['MESH_PRIMITIVE_GENERATED_TANGENT_SPACE']);

/** O caminho do manifesto dentro da pasta de saída; null quando sai da pasta do pacote por outro lugar que não a comum da classe. */
export function caminhoNaSaida(id, caminho, classe) {
  if (/\\|^\/|^[A-Za-z]:/.test(caminho)) return null;
  const partes = caminho.split('/');
  if (partes[0] === '..') return partes.length === 4 && partes[1] === 'comum' && partes[2] === classe && !/^\.*$/.test(partes[3]) ? partes.slice(1).join('/') : null;
  return partes.some((p) => /^\.*$/.test(p)) ? null : `${id}/${caminho}`;
}

/* o git com conversão de fim de linha troca os bytes de um .json sem trocar o conteúdo */
function trocouFimDeLinha(caminho, bytes, registrado) {
  if (!caminho.endsWith('.json')) return false;
  const texto = new TextDecoder().decode(bytes), lf = texto.replace(/\r\n/g, '\n');
  return [lf, lf.replace(/\n/g, '\r\n')].some((t) => sha256(new TextEncoder().encode(t)) === registrado);
}

/* cada papel mora num lugar só */
function conferirPapeis(m, acusar) {
  const comum = m.esqueleto ? `../comum/${m.esqueleto.classe}/` : null;
  const esperados = new Map([...m.niveis.map((n) => [`modelo.${n.nome}.glb`, 'nivel']), ['relatorio.json', 'relatorio']]);
  if (comum) {
    esperados.set(`${comum}esqueleto.json`, 'esqueleto');
    if (m.clipes.length) esperados.set(`${comum}clipes.glb`, 'clipes').set(`${comum}movimentos.json`, 'movimentos');
  }
  for (const x of m.materiais) if (x.arquivo) esperados.set(x.arquivo, 'imagem');
  for (const p of m.pecas ?? []) if (p.arquivo) esperados.set(p.arquivo, 'peca');
  for (const [caminho, papel] of esperados) {
    if (!m.arquivos.some((a) => a.caminho === caminho && a.papel === papel)) acusar('papel-invalido', `Falta '${caminho}' com o papel '${papel}'.`);
    if (papel === 'imagem' && !/^imagens\/[a-z0-9][a-z0-9.-]*\.png$/.test(caminho)) acusar('papel-invalido', `A imagem '${caminho}' não está em imagens/.`);
    if (papel === 'peca' && !/^pecas\/[a-z0-9][a-z0-9-]*\.glb$/.test(caminho)) acusar('papel-invalido', `A peça '${caminho}' não está em pecas/.`);
  }
  for (const a of m.arquivos) if (esperados.get(a.caminho) !== a.papel) acusar('papel-invalido', `'${a.caminho}' não pode ter o papel '${a.papel}' neste pacote.`);
  for (const n of m.niveis) if (n.arquivo !== `modelo.${n.nome}.glb`) acusar('papel-invalido', `O nível '${n.nome}' não aponta para 'modelo.${n.nome}.glb'.`);
}

/**
 * @param {{arquivos: Map<string, Uint8Array>, id: string, validar?: (bytes) => Promise<object>, entradas?: Map<string, Uint8Array>, avisosAceitos?: string[]}} o
 *   `arquivos`: os da pasta `<id>/` e os da `comum/` que ela usa, por caminho relativo à pasta de saída.
 * @returns {Promise<{ok: boolean, problemas: {codigo, mensagem}[], manifesto?: object}>}
 */
export async function conferirPacote({ arquivos, id, validar = null, entradas = null, avisosAceitos = AVISOS_ACEITOS, perfil = null }) {
  const problemas = [];
  const acusar = (codigo, mensagem) => problemas.push({ codigo, mensagem });
  const fim = (manifesto) => ({ ok: !problemas.length, problemas, ...(manifesto ? { manifesto } : {}) });
  const tentar = (f) => { try { return f(); } catch (e) { acusar(e.codigo ?? 'arquivo-invalido', e.message); return null; } };
  const igual = (x, y, codigo, mensagem) => { if (canonico(x ?? null) !== canonico(y ?? null)) acusar(codigo, mensagem); };

  const texto = arquivos.get(`${id}/pacote.json`);
  if (!texto) { acusar('manifesto-ausente', `Não há '${id}/pacote.json'.`); return fim(); }
  const m = tentar(() => validarManifesto(lerJson(texto, 'pacote.json')));
  if (!m) return fim();
  if (m.id !== id) acusar('id-errado', `O manifesto diz '${m.id}' e a pasta é '${id}'.`);
  if (m.nomeDaCena !== NOME_DA_CENA) acusar('nome-de-cena', `O nome de cena precisa ser '${NOME_DA_CENA}'.`);
  if (m.origem.gerador !== GERADOR) acusar('origem-errada', `O gerador declarado não é '${GERADOR}'.`);
  conferirPapeis(m, acusar);

  const bytesDe = new Map();
  const listados = new Set([`${id}/pacote.json`]);
  for (const a of m.arquivos) {
    const c = caminhoNaSaida(id, a.caminho, m.esqueleto?.classe);
    if (!c) { acusar('caminho-invalido', `O caminho '${a.caminho}' sai da pasta do pacote.`); continue; }
    listados.add(c);
    const bytes = arquivos.get(c);
    if (!bytes) { acusar('arquivo-ausente', `Falta o arquivo '${c}'.`); continue; }
    bytesDe.set(a.caminho, bytes);
    if (bytes.length !== a.bytes || sha256(bytes) !== a.sha256) acusar('sha256-errado', `'${c}' não é o arquivo que o manifesto registrou.${trocouFimDeLinha(c, bytes, a.sha256) ? ' Só o fim de linha mudou: o git o converteu; ponha um .gitattributes com `* -text` na pasta e copie de novo.' : ''}`);
  }
  for (const c of arquivos.keys()) if (c.startsWith(`${id}/`) && !listados.has(c)) acusar('arquivo-a-mais', `'${c}' não está no manifesto.`);

  /* o validador passa em todo .glb, seja qual for o papel que lhe deram */
  if (validar) {
    for (const [caminho, bytes] of bytesDe) {
      if (!caminho.endsWith('.glb')) continue;
      let r;
      /* o validador rejeita com texto, e não com erro, o que nem é glTF */
      try { r = await validar(bytes); } catch (e) { acusar('gltf-invalido', `'${caminho}': ${e?.message ?? e}`); continue; }
      const ruins = r.issues.messages.filter((x) => x.severity === 0 || (x.severity === 1 && !avisosAceitos.includes(x.code)));
      if (ruins.length || r.issues.numErrors) acusar('gltf-invalido', `'${caminho}': ${r.issues.numErrors} erros e ${r.issues.numWarnings} avisos (${[...new Set(ruins.map((x) => x.code))].join(', ')}).`);
    }
  }
  const doPapel = (papel) => m.arquivos.find((a) => a.papel === papel && bytesDe.has(a.caminho));
  const conteudoDe = (papel) => { const a = doPapel(papel); return a ? bytesDe.get(a.caminho) : null; };
  for (const x of m.materiais) if (x.arquivo && bytesDe.has(x.arquivo) && sha256(bytesDe.get(x.arquivo)) !== x.imagem) acusar('material-errado', `A imagem em '${x.arquivo}' não é a do material '${x.id}'.`);

  const ossos = m.esqueleto?.ossos ?? [];
  if (m.esqueleto) {
    if (shaDoEsqueleto(ossos) !== m.esqueleto.sha256) acusar('esqueleto-errado', 'O sha256 do esqueleto não é o dos ossos.');
    const bytes = conteudoDe('esqueleto');
    const lido = bytes && tentar(() => lerJson(bytes, 'esqueleto.json'));
    if (lido) igual(lido, { formato: FORMATO_DO_ESQUELETO, sha256: m.esqueleto.sha256, ossos }, 'esqueleto-errado', 'O arquivo do esqueleto não é o que o manifesto declara.');
  }

  const derivados = [];
  for (const n of m.niveis) {
    const bytes = bytesDe.get(n.arquivo);
    if (!bytes) { acusar('arquivo-ausente', `O nível '${n.nome}' aponta para '${n.arquivo}', que não está nos arquivos.`); continue; }
    const doc = tentar(() => { const d = abrir(bytes); conferirNomes(d.json); return d; });
    if (!doc) continue;
    const { json } = doc;
    if (json.scenes[0].name !== NOME_DA_CENA) acusar('nome-de-cena', `'${n.arquivo}' tem a cena '${json.scenes[0].name}'.`);
    /* o peso inteiro soma o máximo do tipo em cada vértice, sem sobra que o motor tenha de repartir */
    tentar(() => {
      for (const prim of json.meshes.flatMap((x) => x.primitives)) {
        if (prim.attributes.WEIGHTS_0 === undefined || prim.attributes.WEIGHTS_1 !== undefined) continue;
        const a = lerAcessor(doc, prim.attributes.WEIGHTS_0);
        if (!a.normalizado) continue;
        const cheio = a.componente === 5121 ? 255 : 65535;
        let fora = 0;
        for (let i = 0; i < a.dados.length; i += 4) if (a.dados[i] + a.dados[i + 1] + a.dados[i + 2] + a.dados[i + 3] !== cheio) fora += 1;
        if (fora) acusar('peso-errado', `'${n.arquivo}' tem ${fora} vértices com peso de osso que não soma ${cheio}.`);
      }
    });
    if (json.animations) acusar('clipes-no-nivel', `'${n.arquivo}' leva clipes; eles moram na pasta comum.`);
    const d = tentar(() => derivarNivel(doc));
    if (!d) continue;
    derivados.push({ nome: n.nome, materiais: d.materiais });
    for (const k of ['triangulos', 'vertices', 'nos', 'malhas', 'conteudo']) igual(n[k], d[k], 'nivel-errado', `'${k}' do nível '${n.nome}' não é o de '${n.arquivo}'.`);
    for (const x of json.materials ?? []) if (x.extras?.fundidos && x.name !== superficieDe(x).nome) acusar('material-errado', `O material fundido '${x.name}' tem superfície de '${superficieDe(x).nome}'.`);
    /* a pele pede o esqueleto, e os ossos estão no nível com o mesmo pai e repouso */
    if (json.skins && !m.esqueleto) acusar('esqueleto-ausente', `'${n.arquivo}' tem pele e o manifesto não declara esqueleto.`);
    if (m.esqueleto) {
      const nos = new Map(d.nos.map((x) => [x.nome, x]));
      for (const o of ossos) {
        const x = nos.get(o.nome);
        if (!x) acusar('osso-ausente', `'${n.arquivo}' não tem o osso '${o.nome}'.`);
        else igual([x.pai, x.translacao, x.rotacao, x.escala], [o.pai, o.translacao, o.rotacao, o.escala], 'esqueleto-errado', `'${n.arquivo}' tem o osso '${o.nome}' com outro pai ou repouso.`);
      }
      for (const s of json.skins ?? []) for (const j of s.joints) if (!ossos.some((o) => o.nome === json.nodes[j].name)) acusar('osso-a-mais', `A pele de '${n.arquivo}' usa '${json.nodes[j].name}', fora do esqueleto.`);
    }
    const entrada = entradas?.get(n.nome);
    if (entrada) {
      const origem = m.origem.entradas.find((e) => e.nivel === n.nome);
      if (!origem || origem.sha256 !== sha256(entrada)) acusar('entrada-diferente', `O arquivo de origem do nível '${n.nome}' não é o registrado.`);
      tentar(() => idaEVolta(entrada, bytes, conteudoDe('clipes')));
    }
  }
  for (const nome of entradas?.keys() ?? []) if (!m.niveis.some((n) => n.nome === nome)) acusar('nivel-inexistente', `Não há nível '${nome}' neste pacote.`);
  if (derivados.length === m.niveis.length) {
    const sem = m.materiais.map(({ arquivo: _, ...x }) => x);
    igual(sem, juntarMateriais(derivados), 'material-errado', 'Os materiais do manifesto não são os dos níveis.');
  }
  igual(m.origem.entradas.map((e) => e.nivel), m.niveis.map((n) => n.nome), 'origem-errada', 'As entradas registradas não são uma por nível.');

  const clipes = conteudoDe('clipes'), movimentos = conteudoDe('movimentos');
  if (m.clipes.length) {
    if (!m.esqueleto) acusar('esqueleto-ausente', 'Há clipes e não há esqueleto.');
    const doc = clipes && tentar(() => abrir(clipes)), mov = movimentos && tentar(() => lerJson(movimentos, 'movimentos.json'));
    if (!doc || !mov) acusar('clipe-ausente', 'O manifesto declara clipes e os arquivos deles não vieram.');
    else {
      const derivadosDosClipes = tentar(() => clipesDoManifesto(doc, mov));
      if (derivadosDosClipes) igual(m.clipes.map(({ medidas: _, ...c }) => c), derivadosDosClipes, 'clipe-errado', 'Os clipes do manifesto não são os de clipes.glb e movimentos.json.');
      const perto = bytesDe.get(m.niveis[0].arquivo);
      if (perto && m.clipes.some((c) => c.medidas)) tentar(() => {
        const medidas = medirClipes(abrir(perto), doc);
        for (const c of m.clipes) if (c.medidas) igual(c.medidas, medidas.get(c.id), 'clipe-errado', `As medidas do clipe '${c.id}' não são as da malha de '${m.niveis[0].nome}' nesse clipe.`);
      });
      igual(m.origem.movimentos, { sha256: sha256(canonico(mov)) }, 'origem-errada', 'O arquivo de movimentos não é o registrado.');
      if (doc.json.scenes[0].name !== NOME_DA_CENA) acusar('nome-de-cena', `'clipes.glb' tem a cena '${doc.json.scenes[0].name}'.`);
      for (const n of m.niveis) {
        const nivel = bytesDe.get(n.arquivo);
        if (nivel) tentar(() => igual(doc.json.asset, abrir(nivel).json.asset, 'clipe-errado', `'clipes.glb' declara de si outra coisa que '${n.arquivo}'.`));
      }
      tentar(() => {
        igual(ossosDosNos(doc.json, doc.json.nodes.map((_, i) => i)), ossos, 'esqueleto-errado', 'Os nós de clipes.glb não são o esqueleto, com os mesmos pais e repouso.');
        canaisDe(doc);
      });
      for (const c of m.clipes) {
        for (const k of c.contatos) if (k.de > k.ate || k.ate > c.duracao + 1e-4) acusar('tempo-fora', `O clipe '${c.id}' tem contato fora da duração.`);
        for (const e of c.eventos) if (e.tempo > c.duracao + 1e-4) acusar('tempo-fora', `O evento '${e.nome}' de '${c.id}' passa da duração.`);
      }
    }
  } else if (m.origem.movimentos) acusar('origem-errada', 'Há arquivo de movimentos registrado e nenhum clipe.');

  /* os tetos do perfil, medidos nos arquivos; `perfil` pergunta se o pacote cabe em outro */
  const medidas = m.niveis.flatMap((n) => {
    const bytes = bytesDe.get(n.arquivo), medida = bytes && tentar(() => medirNivel(abrir(bytes), bytes.length, ossos.length));
    return medida ? [{ nivel: n.nome, medida }] : [];
  });
  const alvo = perfil ?? m.perfil;
  if (!TETOS[alvo]) acusar('perfil-desconhecido', `'${alvo}' não é um perfil; há ${Object.keys(TETOS).join(', ')}.`);
  else for (const x of excessos(alvo, medidas)) acusar('acima-do-perfil', x);

  const texto2 = conteudoDe('relatorio');
  const r = texto2 && tentar(() => lerJson(texto2, 'relatorio.json'));
  if (r) {
    igual([r.formato, r.id, r.versao], [RELATORIO, m.id, m.versao], 'relatorio-diferente', 'O relatório é de outro pacote ou de outra versão.');
    igual(r.declarado, declaradoDe(m), 'relatorio-diferente', 'O manifesto e o relatório declaram coisas diferentes.');
    if (TETOS[m.perfil]) igual(r.perfil, medidas.map((x) => ({ ...x, teto: tetoDo(m.perfil, x.nivel) })), 'relatorio-diferente', 'As medidas do perfil no relatório não são as dos arquivos.');
    igual(r.niveis?.map((n) => n.nivel), m.niveis.map((n) => n.nome), 'relatorio-diferente', 'O relatório não traz um registro por nível.');
    for (const n of r.niveis ?? []) {
      const nivel = m.niveis.find((x) => x.nome === n.nivel), origem = m.origem.entradas.find((e) => e.nivel === n.nivel);
      if (!nivel || !origem) continue;
      const [separar, fundir, compactar] = n.passagens ?? [];
      igual([separar?.nome, fundir?.nome, compactar?.nome], PASSAGENS.map((p) => p.nome), 'relatorio-diferente', 'O relatório não traz as passagens feitas.');
      igual(separar?.medida, { bytesDaEntrada: origem.bytes, bytesDoNivel: bytesDe.get(nivel.arquivo)?.length }, 'origem-errada', `Os tamanhos do nível '${n.nivel}' não são os registrados.`);
      igual(fundir?.medida?.materiaisDepois, derivados.find((d) => d.nome === n.nivel)?.materiais.length, 'relatorio-diferente', `O relatório conta outros materiais em '${n.nivel}'.`);
      if (!(n.idaEVolta?.desvioDeCorEm255 <= TETO_DE_COR)) acusar('cor-diferente', `O nível '${n.nivel}' registra diferença de cor acima de ${TETO_DE_COR} de 255.`);
    }
  }
  return fim(m);
}
