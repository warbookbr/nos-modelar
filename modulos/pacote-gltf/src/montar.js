/* montar.js — dos .glb exportados e do movimentos.json à pasta do pacote, em memória: `<id>/` com o arquivo de cada nível, o manifesto e
   o relatório, e `comum/<classe>/` com o esqueleto e os clipes. Sem disco, relógio nem acaso: a mesma entrada dá os mesmos bytes. */
import { canonico, jsonDeArquivo, recusar, sha256 } from './base.js';
import { abrir } from './documento.js';
import { arquivoDoNivel, GERADOR, NOME_DA_CENA } from './fundir.js';
import { arquivoDosClipes, clipesDoManifesto, esqueletoDe, FORMATO_DO_ESQUELETO } from './clipes.js';
import { idaEVolta } from './ida-e-volta.js';
import { FORMATO, ID, LICENCA_PADRAO, validarManifesto } from './manifesto.js';

export const FRACAO_DA_TELA = Object.freeze({ perto: 0.35, medio: 0.15, longe: 0.01 });
export const RELATORIO = 'modelar.relatorio-do-pacote@1';

/**
 * @param {object} o
 * @param {string} o.id @param {string} o.versao @param {string} [o.perfil]
 * @param {{nome: string, bytes: Uint8Array, fracaoDaTela?: number}[]} o.niveis do mais perto ao mais longe
 * @param {object|null} [o.movimentos] o conteúdo do .movimentos.json
 * @returns {{arquivos: Map<string, Uint8Array>, manifesto: object, relatorio: object}} caminhos relativos à pasta de saída, com `/`
 */
export function montarPacote({ id, versao, perfil = 'pc', niveis, movimentos = null, commit = null, ficha = null, licenca = LICENCA_PADRAO, autoria = null, mapaDeOssos = null }) {
  if (!ID.test(id ?? '') || id === 'comum') recusar('id-invalido', `'${id}' não serve de id; use minúsculas, números e hífen, menos 'comum'.`);
  if (!niveis?.length) recusar('sem-nivel', 'O pacote precisa de ao menos um arquivo.');
  if (new Set(niveis.map((n) => n.nome)).size !== niveis.length) recusar('id-repetido', 'Dois níveis têm o mesmo nome.');
  const arquivos = new Map(), lista = [], passagens = [];
  const gravar = (papel, caminho, bytes) => {
    arquivos.set(caminho.startsWith('../') ? caminho.slice(3) : `${id}/${caminho}`, bytes);
    lista.push({ papel, caminho, bytes: bytes.length, sha256: sha256(bytes) });
  };

  const feitos = niveis.map((n) => {
    const doc = abrir(n.bytes);
    return { ...n, doc, saida: arquivoDoNivel(doc), esqueleto: esqueletoDe(doc.json), clipes: doc.json.animations ? arquivoDosClipes(doc) : null };
  });
  const [primeiro] = feitos;
  for (const n of feitos) {
    if (canonico(n.esqueleto) !== canonico(primeiro.esqueleto)) recusar('esqueleto-diferente', `O nível '${n.nome}' não tem o esqueleto do nível '${primeiro.nome}'.`, { nivel: n.nome });
    if (Boolean(n.clipes) !== Boolean(primeiro.clipes) || (n.clipes && sha256(n.clipes) !== sha256(primeiro.clipes))) recusar('clipes-diferentes', `O nível '${n.nome}' não tem os clipes do nível '${primeiro.nome}'.`, { nivel: n.nome });
  }
  const clipes = clipesDoManifesto(primeiro.doc, movimentos);
  const { esqueleto } = primeiro;
  if (mapaDeOssos) for (const osso of Object.values(mapaDeOssos)) if (!esqueleto?.ossos.some((o) => o.nome === osso)) recusar('osso-ausente', `O mapa de ossos aponta para '${osso}', que o esqueleto não tem.`, { osso });

  const materiais = new Map();
  const doNivel = feitos.map((n) => {
    const caminho = `modelo.${n.nome}.glb`;
    gravar('nivel', caminho, n.saida.bytes);
    for (const m of n.saida.materiais) {
      const antes = materiais.get(m.id);
      if (antes && (antes.classe !== m.classe || antes.imagem !== m.imagem)) recusar('material-diferente', `O material '${m.id}' não é o mesmo nos níveis.`, { material: m.id });
      materiais.set(m.id, antes ? { ...antes, cor: antes.cor === 'vertice' ? 'vertice' : m.cor, fundidos: [...new Set([...antes.fundidos, ...m.fundidos])].sort(), niveis: [...antes.niveis, n.nome] } : { ...m, niveis: [n.nome] });
    }
    const conferido = idaEVolta(n.bytes, n.saida.bytes, n.clipes);
    passagens.push({
      nivel: n.nome,
      passagens: [
        { nome: 'separar-clipes', perde: 'nada: os clipes passam para a pasta comum da classe', medida: { bytesDaEntrada: n.bytes.length, bytesDoNivel: n.saida.bytes.length } },
        { nome: 'fundir-materiais', perde: 'o material de cada zona lisa deixa de existir; a cor passa para o vértice', medida: { materiaisAntes: n.doc.json.materials?.length ?? 0, materiaisDepois: n.saida.materiais.length } },
      ],
      idaEVolta: conferido,
    });
    return { nome: n.nome, arquivo: caminho, fracaoDaTela: n.fracaoDaTela ?? FRACAO_DA_TELA[n.nome] ?? 0.01, triangulos: n.saida.triangulos, vertices: n.saida.vertices, nos: n.saida.nos, malhas: n.saida.malhas };
  });

  const relatorio = { formato: RELATORIO, id, versao, niveis: passagens };
  gravar('relatorio', 'relatorio.json', jsonDeArquivo(relatorio));
  if (esqueleto) {
    const comum = `../comum/${esqueleto.classe}`;
    gravar('esqueleto', `${comum}/esqueleto.json`, jsonDeArquivo({ formato: FORMATO_DO_ESQUELETO, ...esqueleto }));
    if (primeiro.clipes) {
      gravar('clipes', `${comum}/clipes.glb`, primeiro.clipes);
      gravar('movimentos', `${comum}/movimentos.json`, jsonDeArquivo(movimentos));
    }
  }

  const manifesto = validarManifesto({
    formato: FORMATO, id, versao, perfil, licenca,
    ...(autoria ? { autoria } : {}),
    origem: {
      gerador: GERADOR,
      ...(commit ? { commit } : {}),
      ...(ficha ? { ficha } : {}),
      ...(movimentos ? { movimentos: { sha256: sha256(canonico(movimentos)) } } : {}),
      entradas: niveis.map((n) => ({ nivel: n.nome, bytes: n.bytes.length, sha256: sha256(n.bytes) })),
    },
    nomeDaCena: NOME_DA_CENA,
    arquivos: lista,
    esqueleto: esqueleto ? { classe: esqueleto.classe, sha256: esqueleto.sha256, ossos: esqueleto.ossos.map((o) => o.nome), ...(mapaDeOssos ? { mapaDeOssos } : {}) } : null,
    clipes,
    niveis: doNivel,
    materiais: [...materiais.values()],
  });
  arquivos.set(`${id}/pacote.json`, jsonDeArquivo(manifesto));
  return { arquivos, manifesto, relatorio };
}
