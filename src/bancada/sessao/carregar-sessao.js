/* carregar-sessao.js — processa o payload de uma sessão ativa (peça ou montagem) para a cena Three.js. */
import { adaptarThree, criarMemoriaDoAdaptador } from '../../autoria/adaptar-three.js';
import { adaptarMontagemThree } from '../../autoria/adaptar-montagem-three.js';
import { caixasPorParte, portasPublicadas } from '../../autoria/descrever-partes.js';
import { executarReceita } from '../../autoria/executar-receita.js';
import { resolverMontagemPersistida } from '../../autoria/resolver-montagem-persistida.js';
import { FORMATO_DO_NEUTRO_EM_TEXTO, impressaoDaReceita, lerNeutroEmTexto, neutroDoTexto } from '../../../procedural/nucleo/planejador/neutro-em-texto.js';
import { FORMATO_DO_NEUTRO_POR_PARTES, lerCabeca, lerCampo, lerParte, montarNeutro } from '../../autoria/neutro-por-partes.js';

/* A captura da bancada executava a receita duas vezes: na ativação, no Node, e aqui, na página. A ativação grava agora, ao lado do arquivo
   da sessão, o neutro que ela executou (`procedural/nucleo/planejador/neutro-em-texto.js`), e a página o lê em vez de executar. */
export { FORMATO_DO_NEUTRO_EM_TEXTO, neutroDoTexto };

/* A leitura do neutro gravado ao lado da sessão, síncrona: o processamento do payload é síncrono no sincronizador (`aplicarPayload`),
   e a captura espera o modelo entrar na cena. Devolve `{ neutro, impressao }`, ou `{ motivo }` quando não leu (fora do navegador, nome
   inválido, resposta que não é 200, texto ilegível); nesse caso a receita executa aqui, e `processarPayloadSessao` avisa. */
function lerNeutroDaSessao(arquivo) {
  if (typeof XMLHttpRequest === 'undefined') return { motivo: 'sem XMLHttpRequest (fora do navegador)' };
  if (typeof arquivo !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._/-]*\.json$/.test(arquivo) || arquivo.includes('..')) return { motivo: `nome de arquivo inválido (${JSON.stringify(arquivo)})` };
  try {
    const pedido = new XMLHttpRequest();
    pedido.open('GET', `${import.meta.env?.BASE_URL ?? './'}${arquivo}`, false);
    pedido.send();
    if (pedido.status !== 200) return { motivo: `o servidor respondeu ${pedido.status}` };
    return lerNeutroEmTexto(pedido.responseText);
  } catch (erro) {
    return { motivo: erro?.message ?? String(erro) };
  }
}

/* O NEUTRO POR PARTES (plano da reconstrução rápida, a malha por diferença). A página que fica aberta entre capturas (o residente)
   guarda as partes que já leu, pela chave do conteúdo, e lê da ativação seguinte só a cabeça e as partes de chave nova; o campo grande
   do neutro é lido só quando alguém o pede. `guardadas` é a memória da página: as partes da última leitura e as da anterior. */
const PARTES_GUARDADAS = new Map();
const MEMORIA_DO_ADAPTADOR = criarMemoriaDoAdaptador();
/** A memória do adaptador desta página, para a troca de materiais (`trocar-materiais.js`) reaproveitar a triangulação. */
export const memoriaDoAdaptadorDaPagina = () => MEMORIA_DO_ADAPTADOR;
const CAMPOS_GUARDADOS = new Map();
function lerBinarioDaSessao(caminho) {
  if (typeof XMLHttpRequest === 'undefined') throw new Error('sem XMLHttpRequest (fora do navegador)');
  if (typeof caminho !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._/-]*\.bin$/.test(caminho) || caminho.includes('..')) throw new Error(`nome de arquivo inválido (${JSON.stringify(caminho)})`);
  const pedido = new XMLHttpRequest();
  pedido.open('GET', `${import.meta.env?.BASE_URL ?? './'}${caminho}`, false);
  /* a leitura síncrona não aceita `responseType`: o texto em `x-user-defined` traz um byte por caractere */
  pedido.overrideMimeType('text/plain; charset=x-user-defined');
  pedido.send();
  if (pedido.status !== 200) throw new Error(`o servidor respondeu ${pedido.status} para ${caminho}`);
  const texto = pedido.responseText;
  const bytes = new Uint8Array(texto.length);
  for (let i = 0; i < texto.length; i += 1) bytes[i] = texto.charCodeAt(i) & 0xff;
  return bytes;
}

/** O neutro por partes: `{ neutro, impressao, partes: { lidas, guardadas } }`. `ler(caminho)` dá os bytes (injetável para o teste). */
export function lerNeutroPorPartes(citado, { ler = lerBinarioDaSessao, guardadas = PARTES_GUARDADAS, campos = CAMPOS_GUARDADOS, reservaDosCampos = null } = {}) {
  const cabeca = lerCabeca(ler(citado.arquivo));
  const usadas = new Map();
  let lidas = 0;
  for (const g of cabeca.grupos) {
    let parte = guardadas.get(g.chave);
    if (!parte) { parte = lerParte(ler(`${citado.partes}/${g.chave}.bin`)); lidas += 1; }
    usadas.set(g.chave, parte);
  }
  /* a memória fica com as partes desta leitura e as da anterior, e com os campos desta */
  const anteriores = guardadas.ultimas ?? new Set();
  for (const chave of [...guardadas.keys()]) if (!usadas.has(chave) && !anteriores.has(chave)) guardadas.delete(chave);
  for (const [chave, parte] of usadas) guardadas.set(chave, parte);
  guardadas.ultimas = new Set(usadas.keys());
  const daCabeca = new Set(cabeca.campos.map((c) => c.chave));
  for (const chave of [...campos.keys()]) if (!daCabeca.has(chave)) campos.delete(chave);
  /* o campo é lido só quando pedido, e o arquivo dele pode ter saído da pasta antes disso (o teto da pasta das partes tira o que a cabeça
     de agora não cita): sem o arquivo, o valor vem da receita executada aqui (`reservaDosCampos`), como a peça inteira viria */
  const nomeDoCampo = new Map(cabeca.campos.map((c) => [c.chave, c.nome]));
  const neutro = montarNeutro(cabeca, usadas, {
    campo: (chave) => {
      if (!campos.has(chave)) {
        let bytes;
        try { bytes = ler(`${citado.partes}/${chave}.bin`); } catch (erro) {
          if (!reservaDosCampos) throw erro;
          console.warn(`sessão: o campo ${nomeDoCampo.get(chave)} do neutro gravado não está mais na pasta (${erro?.message ?? erro}); vem da receita executada na página.`);
          return reservaDosCampos(nomeDoCampo.get(chave));
        }
        campos.set(chave, bytes);
      }
      return lerCampo(campos.get(chave));
    },
  });
  return { neutro, impressao: cabeca.impressao, partes: { lidas, guardadas: cabeca.grupos.length - lidas } };
}

/* O neutro que a ativação gravou, quando é desta receita: `{ neutro, arquivo }`, ou `{ motivo, arquivo }` quando a página tem de executar.
   Só a impressão da entrada (o hash da receita) decide: o neutro de outra receita, ou de outra versão dela, é recusado. */
function neutroGravadoDaSessao(payload, lerNeutro, lerPorPartes = lerNeutroPorPartes) {
  let executado = null;
  const reservaDosCampos = (nome) => { executado ??= executarReceita(payload.receita).neutro; return executado[nome]; };
  const citado = payload.neutro;
  if (!citado) return { motivo: 'a sessão não traz o neutro da ativação' };
  const arquivo = citado.arquivo ?? null;
  if (citado.formato !== FORMATO_DO_NEUTRO_EM_TEXTO && citado.formato !== FORMATO_DO_NEUTRO_POR_PARTES) return { motivo: `formato do neutro desconhecido (${JSON.stringify(citado.formato)})`, arquivo };
  let lido;
  try { lido = citado.formato === FORMATO_DO_NEUTRO_POR_PARTES ? lerPorPartes(citado, { reservaDosCampos }) : lerNeutro(arquivo); } catch (erro) { lido = { motivo: erro?.message ?? String(erro) }; }
  if (!lido?.neutro) return { motivo: lido?.motivo ?? 'o neutro não carregou', arquivo };
  if (lido.impressao !== impressaoDaReceita(payload.receita)) return { motivo: 'o neutro gravado é de outra entrada (a impressão da receita não confere)', arquivo };
  return { neutro: lido.neutro, arquivo, ...(lido.partes ? { partes: lido.partes } : {}) };
}

/* `neutro` é o resultado de uma execução já feita (o cache da bancada, `cache-da-execucao.js`, ou o neutro que a ativação gravou ao lado
   da sessão); sem ele, a receita executa aqui. O modelo diz de onde veio o neutro em `origemDoNeutro`: `gravado` (lido do arquivo da
   ativação), `fornecido` (entregue por quem chamou) ou `executado` (a receita executou na página; `motivo` diz por que o gravado não serviu). */
export function processarReceitaSessao(receita, { nome = 'Sessão Ativa', neutro: neutroPronto = null, origemDoNeutro = null } = {}) {
  if (!receita || !Array.isArray(receita.PASSOS)) {
    throw new Error('sessão: receita precisa expor PASSOS procedurais.');
  }
  const materiais = receita.MATERIAIS ?? {};
  const origem = origemDoNeutro ?? (neutroPronto ? { origem: 'fornecido' } : { origem: 'executado' });
  const neutro = neutroPronto ?? executarReceita(receita).neutro;
  const { caixas, facesSemParte } = caixasPorParte(neutro);
  const portas = portasPublicadas(neutro);
  const rotulo = receita.meta?.nome ?? nome;

  /* o neutro montado por partes traz a chave de cada uma, e a malha dos grupos de partes que não mudaram vem da memória da página */
  const adaptado = adaptarThree(neutro, { nome: rotulo, materiais, memoria: MEMORIA_DO_ADAPTADOR });

  return {
    tipo: 'peca',
    nome: rotulo,
    rotulo,
    medida: { partes: caixas, facesSemParte, portas },
    estatisticas: adaptado.estatisticas,
    partes: adaptado.partes,
    raiz: adaptado.raiz,
    receita,
    neutro,
    origemDoNeutro: origem,
    materiais,
  };
}

export function processarMontagemSessao(montagemDefinicao, { catalogo = [] } = {}) {
  if (!montagemDefinicao?.id) {
    throw new Error('sessão: definição de montagem precisa de um id.');
  }
  const montagemResolvida = resolverMontagemPersistida(montagemDefinicao, catalogo);
  const adaptado = adaptarMontagemThree(montagemResolvida);

  // Mapeia instâncias para o formato esperado pelo controlador de partes
  const partes = new Map();
  for (const [chave, item] of adaptado.instancias.entries()) {
    const nome = item.caminho.join('/');
    partes.set(nome, item.visual.raiz);
  }

  return {
    tipo: 'montagem',
    nome: montagemDefinicao.id,
    rotulo: montagemDefinicao.rotulo ?? montagemDefinicao.id,
    medida: { partes: new Map(), facesSemParte: [], portas: [] },
    estatisticas: { facesNeutras: 0, verticesNeutros: 0 },
    partes,
    raiz: adaptado.raiz,
    montagem: montagemDefinicao,
    montagemResolvida,
  };
}

export function processarPayloadSessao(payload, { lerNeutro = lerNeutroDaSessao, lerPorPartes = lerNeutroPorPartes } = {}) {
  if (!payload) throw new Error('sessão: payload vazio.');

  if (payload.receita) {
    /* o neutro que a ativação executou, quando ela o gravou ao lado da sessão (`payload.neutro.arquivo`) e é desta receita */
    const gravado = neutroGravadoDaSessao(payload, lerNeutro, lerPorPartes);
    if (!gravado.neutro && payload.neutro) console.warn(`sessão: o neutro gravado${gravado.arquivo ? ` em ${gravado.arquivo}` : ''} não serviu (${gravado.motivo}); a receita executa na página.`);
    return processarReceitaSessao(payload.receita, {
      nome: payload.alvo?.nome ?? payload.receita.meta?.nome ?? 'Peça Ativa',
      neutro: gravado.neutro ?? null,
      origemDoNeutro: gravado.neutro ? { origem: 'gravado', arquivo: gravado.arquivo, ...(gravado.partes ? { partes: gravado.partes } : {}) } : { origem: 'executado', motivo: gravado.motivo, ...(gravado.arquivo ? { arquivo: gravado.arquivo } : {}) },
    });
  }

  if (payload.montagem) {
    return processarMontagemSessao(payload.montagem);
  }

  throw new Error('sessão: o payload não contém receita nem montagem válida.');
}
