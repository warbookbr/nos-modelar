/* montar.js — dos .glb exportados e do movimentos.json à pasta do pacote, em memória: `<id>/` com o arquivo de cada nível, o manifesto e
   o relatório, e `comum/<classe>/` com o esqueleto e os clipes. Sem disco, relógio nem acaso: a mesma entrada dá os mesmos bytes, em
   qualquer ordem de níveis. */
import { canonico, emOrdem, jsonDeArquivo, ordemDeTexto, recusar, sha256 } from './base.js';
import { abrir } from './documento.js';
import { arquivoDoNivel, GERADOR, NOME_DA_CENA } from './fundir.js';
import { arquivoDosClipes, clipesDoManifesto, esqueletoDe, FORMATO_DO_ESQUELETO } from './clipes.js';
import { derivarNivel, juntarMateriais } from './descrever.js';
import { idaEVolta } from './ida-e-volta.js';
import { medirClipes } from './medidas.js';
import { FRACOES, PERFIS_COM_PESO_DE_8_BITS, excessos, medirNivel, TETOS, tetoDo } from './perfis.js';
import { DECLARACOES, FORMATO, ID, LICENCA_PADRAO, declaradoDe, validarManifesto } from './manifesto.js';

export const RELATORIO = 'modelar.relatorio-do-pacote@1';
export const PASSAGENS = Object.freeze([
  { nome: 'separar-clipes', perde: 'nada: os clipes passam para a pasta comum da classe' },
  { nome: 'fundir-materiais', perde: 'o material de cada zona lisa deixa de existir; a cor passa para o vértice' },
  { nome: 'compactar-atributos', perde: 'precisão de normal, coordenada de imagem e peso, abaixo do que se vê; a medida é o maior desvio de cada um' },
]);

/**
 * @param {object} o
 * @param {string} o.id @param {string} o.versao @param {string} [o.perfil]
 * @param {{nome: string, bytes: Uint8Array, fracaoDaTela?: number}[]} o.niveis
 * @param {object|null} [o.movimentos] o conteúdo do .movimentos.json
 * @param {string|null} [o.classe] o nome da pasta comum; obrigatório quando há esqueleto
 * @param {object} [o.declaracoes] encaixes, colisores, boneco, dados, pecas, zonas
 * @returns {{arquivos: Map<string, Uint8Array>, manifesto: object, relatorio: object}} caminhos relativos à pasta de saída, com `/`
 */
export function montarPacote({ id, versao, perfil = 'computador', niveis, movimentos = null, classe = null, commit = null, ficha = null, licenca = LICENCA_PADRAO, autoria = null, mapaDeOssos = null, avatar = null, importador = null, versaoAnterior = null, tabela = null, declaracoes = {} }) {
  if (!ID.test(id ?? '') || id === 'comum') recusar('id-invalido', `'${id}' não serve de id; use minúsculas, números e hífen, menos 'comum'.`);
  if (!niveis?.length) recusar('sem-nivel', 'O pacote precisa de ao menos um arquivo.');
  if (new Set(niveis.map((n) => n.nome)).size !== niveis.length) recusar('id-repetido', 'Dois níveis têm o mesmo nome.');
  for (const k of Object.keys(declaracoes)) if (!DECLARACOES.includes(k)) recusar('campo-desconhecido', `'${k}' não se declara; o que se declara é ${DECLARACOES.join(', ')}.`, { campo: k });
  const ordenados = niveis.map((n) => {
    if (!ID.test(n.nome)) recusar('id-invalido', `'${n.nome}' não serve de nome de nível.`);
    const padrao = FRACOES[perfil] ?? FRACOES.computador;
    const fracaoDaTela = n.fracaoDaTela ?? padrao[n.nome];
    if (fracaoDaTela === undefined) recusar('fracao-invalida', `Diga a fração da tela do nível '${n.nome}': só ${Object.keys(padrao).join(', ')} têm uma de partida.`, { nivel: n.nome });
    return { ...n, fracaoDaTela };
  }).sort((a, b) => b.fracaoDaTela - a.fracaoDaTela || ordemDeTexto(a.nome, b.nome));

  const arquivos = new Map(), lista = [];
  const gravar = (papel, caminho, bytes) => {
    arquivos.set(caminho.startsWith('../') ? caminho.slice(3) : `${id}/${caminho}`, bytes);
    lista.push({ papel, caminho, bytes: bytes.length, sha256: sha256(bytes) });
  };

  const feitos = ordenados.map((n) => {
    const doc = abrir(n.bytes);
    const desvios = {};
    const saida = arquivoDoNivel(doc, desvios, { pesos8: PERFIS_COM_PESO_DE_8_BITS.includes(perfil) });
    return { ...n, doc, saida, desvios, derivado: derivarNivel(abrir(saida)), esqueleto: esqueletoDe(doc.json), clipes: doc.json.animations ? arquivoDosClipes(doc) : null };
  });
  const [primeiro] = feitos;
  for (const n of feitos) {
    if (canonico(n.esqueleto) !== canonico(primeiro.esqueleto)) recusar('esqueleto-diferente', `O nível '${n.nome}' não tem o esqueleto do nível '${primeiro.nome}'.`, { nivel: n.nome });
    if (Boolean(n.clipes) !== Boolean(primeiro.clipes) || (n.clipes && sha256(n.clipes) !== sha256(primeiro.clipes))) recusar('clipes-diferentes', `O nível '${n.nome}' não tem os clipes do nível '${primeiro.nome}'.`, { nivel: n.nome });
  }
  const clipes = clipesDoManifesto(primeiro.doc, movimentos);
  const { esqueleto } = primeiro;
  if (esqueleto && (!ID.test(classe ?? '') || classe === 'comum')) recusar('classe-ausente', 'O objeto tem esqueleto: diga o nome da classe dele, que é o da pasta comum (minúsculas, números e hífen).');
  if (!esqueleto && classe) recusar('classe-sem-esqueleto', 'O objeto não tem esqueleto, e não há classe a declarar.');
  for (const m of feitos.map((n) => n.derivado.materiais).flat()) {
    const outro = feitos.flatMap((n) => n.derivado.materiais).find((x) => x.id === m.id);
    if (outro.classe !== m.classe || outro.imagem !== m.imagem) recusar('material-diferente', `O material '${m.id}' não é o mesmo nos níveis.`, { material: m.id });
  }
  const materiais = juntarMateriais(feitos.map((n) => ({ nome: n.nome, materiais: n.derivado.materiais })));

  const passagens = [];
  const doNivel = feitos.map((n) => {
    const caminho = `modelo.${n.nome}.glb`;
    gravar('nivel', caminho, n.saida);
    passagens.push({
      nivel: n.nome,
      passagens: [
        { ...PASSAGENS[0], medida: { bytesDaEntrada: n.bytes.length, bytesDoNivel: n.saida.length } },
        { ...PASSAGENS[1], medida: { materiaisAntes: n.doc.json.materials?.length ?? 0, materiaisDepois: n.derivado.materiais.length } },
        { ...PASSAGENS[2], medida: { maiorDesvio: n.desvios } },
      ],
      idaEVolta: idaEVolta(n.bytes, n.saida, n.clipes),
    });
    const { materiais: _, ...derivado } = n.derivado;
    return { nome: n.nome, arquivo: caminho, fracaoDaTela: n.fracaoDaTela, ...derivado };
  });

  /* o espaço que cada clipe ocupa, medido no arquivo do nível de perto */
  const medidasDosClipes = clipes.length ? medirClipes(abrir(feitos[0].saida), abrir(primeiro.clipes)) : null;

  const manifesto = {
    formato: FORMATO, id, versao, perfil, licenca,
    ...(autoria ? { autoria } : {}),
    ...(versaoAnterior ? { versaoAnterior } : {}),
    ...(tabela ? { tabela } : {}),
    ...(importador ? { importador } : {}),
    origem: {
      gerador: GERADOR,
      ...(commit ? { commit } : {}),
      ...(ficha ? { ficha } : {}),
      ...(movimentos ? { movimentos: { sha256: sha256(canonico(movimentos)) } } : {}),
      entradas: ordenados.map((n) => ({ nivel: n.nome, bytes: n.bytes.length, sha256: sha256(n.bytes) })),
    },
    nomeDaCena: NOME_DA_CENA,
    arquivos: lista,
    esqueleto: esqueleto ? { classe, sha256: esqueleto.sha256, ossos: esqueleto.ossos, ...(avatar ? { avatar } : {}), ...(mapaDeOssos ? { mapaDeOssos } : {}) } : null,
    clipes: clipes.map((c) => ({ ...c, medidas: medidasDosClipes.get(c.id) })),
    niveis: doNivel,
    materiais,
    ...declaracoes,
  };

  if (!TETOS[perfil]) recusar('perfil-desconhecido', `'${perfil}' não é um perfil; há ${Object.keys(TETOS).join(', ')}.`, { perfil });
  const medidas = feitos.map((n) => ({ nivel: n.nome, medida: medirNivel(abrir(n.saida), n.saida.length, esqueleto?.ossos.length ?? 0) }));
  const acima = excessos(perfil, medidas);
  if (acima.length) recusar('acima-do-perfil', `O objeto não cabe no perfil '${perfil}': ${acima.join('; ')}.`, { perfil, excessos: acima });
  const relatorio = { formato: RELATORIO, id, versao, declarado: declaradoDe(manifesto), niveis: passagens, perfil: medidas.map((x) => ({ ...x, teto: tetoDo(perfil, x.nivel) })) };
  gravar('relatorio', 'relatorio.json', jsonDeArquivo(relatorio));
  if (esqueleto) {
    const comum = `../comum/${classe}`;
    gravar('esqueleto', `${comum}/esqueleto.json`, jsonDeArquivo({ formato: FORMATO_DO_ESQUELETO, ...esqueleto }));
    if (primeiro.clipes) {
      gravar('clipes', `${comum}/clipes.glb`, primeiro.clipes);
      gravar('movimentos', `${comum}/movimentos.json`, jsonDeArquivo(emOrdem(movimentos)));
    }
  }
  arquivos.set(`${id}/pacote.json`, jsonDeArquivo(validarManifesto(manifesto)));
  return { arquivos, manifesto, relatorio };
}
