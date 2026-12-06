/* sincronizador.js — gerenciador de sincronização em tempo real para a Sessão Ativa. */
import { criarEstadoSessaoInicial, validarPacoteSessao } from './estado-sessao.js';
import { processarPayloadSessao } from './carregar-sessao.js';

export const ARQUIVO_DA_SESSAO_ATIVA = 'sessao-ativa.json';

/**
 * O arquivo de sessão que a URL pede (`?sessao=<caminho>`): um `.json` relativo à base da aplicação, sem `..`, sem barra dupla e sem
 * protocolo, ou null quando a URL não pede nenhum (vale o `sessao-ativa.json` de sempre). Pedido que não serve LANÇA: voltar em
 * silêncio ao arquivo compartilhado era o defeito que isto conserta, a captura mostrando a peça de outra.
 */
export function arquivoDaSessaoNaUrl(pedido) {
  if (pedido === null || pedido === undefined) return null;
  if (typeof pedido !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._/-]*\.json$/.test(pedido) || pedido.includes('..') || pedido.includes('//')) {
    throw new Error(`o parâmetro 'sessao' da URL precisa ser o caminho de um .json relativo à aplicação, sem '..' nem protocolo; recebi ${JSON.stringify(pedido)}.`);
  }
  return pedido;
}

export function criarSincronizadorSessao({
  aoAtualizar = () => {},
  aoMudarStatus = () => {},
  aoErro = () => {},
  intervaloPolling = 1500,
  /* o arquivo que o polling lê, relativo à base da aplicação: o da sessão ativa, ou o de uma sessão própria (`arquivoDaSessaoNaUrl`) */
  arquivo = ARQUIVO_DA_SESSAO_ATIVA,
} = {}) {
  let estado = criarEstadoSessaoInicial();
  let modeloAtual = null;
  let timerPolling = null;
  let canalBroadcast = null;
  let hashUltimoPayload = null;

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      canalBroadcast = new BroadcastChannel('modelar-sessao-ativa');
      canalBroadcast.onmessage = (evento) => {
        if (evento.data?.tipo === 'ATUALIZAR_SESSAO' && evento.data.payload) {
          aplicarPayload(evento.data.payload, { fonte: 'broadcast' });
        } else if (evento.data?.tipo === 'NOVA_ANOTACAO' && evento.data.payload) {
          const existe = estado.anotacoes.some((a) => a.id === evento.data.payload.id);
          if (!existe) {
            estado.anotacoes = [...estado.anotacoes, evento.data.payload];
            aoAtualizar(estado, modeloAtual, { fonte: 'broadcast' });
          }
        } else if (evento.data?.tipo === 'EDITAR_ANOTACAO' && evento.data.payload) {
          const { id, texto } = evento.data.payload;
          estado.anotacoes = estado.anotacoes.map((a) => (
            a.id === id ? { ...a, texto, editadoEm: new Date().toISOString() } : a
          ));
          aoAtualizar(estado, modeloAtual, { fonte: 'broadcast' });
        } else if (evento.data?.tipo === 'EXCLUIR_ANOTACAO' && evento.data.payload) {
          const { id } = evento.data.payload;
          estado.anotacoes = estado.anotacoes.filter((a) => a.id !== id);
          aoAtualizar(estado, modeloAtual, { fonte: 'broadcast' });
        }
      };
    }
  } catch (erro) {
    console.warn('BroadcastChannel não disponível:', erro);
  }

  function calcularHash(obj) {
    try {
      return JSON.stringify(obj);
    } catch {
      return null;
    }
  }

  /* `modelo` é o modelo já pronto de um payload que o processamento síncrono daqui não sabe montar (a montagem em dados, que
     se resolve com `await`): o payload segue como o registro do que foi aberto, e o modelo entra no lugar do processamento. */
  function aplicarPayload(payload, { fonte = 'manual', modelo = null } = {}) {
    try {
      validarPacoteSessao(payload);
      const hashAtual = calcularHash(payload);
      /* a sessão que entra como nova (`fonte: 'nova'`) é aplicada mesmo que a leitura periódica já a tenha aplicado */
      if (hashAtual && hashAtual === hashUltimoPayload && fonte !== 'nova') {
        return; // Sem mudanças
      }

      hashUltimoPayload = hashAtual;
      estado.status = 'sincronizando';
      aoMudarStatus(estado.status);

      // Processa a geometria procedural
      const novoModelo = modelo ?? processarPayloadSessao(payload);

      // Atualiza o estado
      estado = {
        ...estado,
        status: 'conectado',
        alvo: {
          ...estado.alvo,
          ...(payload.alvo ?? {}),
          atualizadoEm: new Date().toISOString(),
        },
        receita: payload.receita ?? null,
        montagem: payload.montagem ?? null,
        referencias: {
          ...estado.referencias,
          ...(payload.referencias ?? {}),
        },
        intencaoIA: {
          ...estado.intencaoIA,
          ...(payload.intencaoIA ?? {}),
        },
        parametros: {
          ...estado.parametros,
          ...(payload.parametros ?? {}),
        },
        anotacoes: payload.anotacoes ?? estado.anotacoes,
        ultimaAtualizacao: Date.now(),
      };

      modeloAtual = novoModelo;
      aoAtualizar(estado, modeloAtual, { fonte });
      aoMudarStatus(estado.status);
    } catch (erro) {
      estado.status = 'erro';
      aoMudarStatus(estado.status);
      aoErro(erro);
    }
  }

  async function consultarArquivoSessao() {
    try {
      /* Caminho ANCORADO na base da aplicação, não no diretório da página.
         O harness dos gates vive em tools/bancadas/, então './' apontava para
         tools/bancadas/sessao-ativa.json (404) e a sessão ativa nunca subia na
         revisão headless — a peça em trabalho era invisível para o agente. */
      const resposta = await fetch(`${import.meta.env?.BASE_URL ?? './'}${arquivo}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!resposta.ok) {
        if (estado.status === 'desconectado') {
          // Normal se o arquivo ainda não existir
          return;
        }
      }
      const dados = await resposta.json();
      aplicarPayload(dados, { fonte: 'arquivo' });
    } catch {
      // Falha silenciosa no polling contínuo para não poluir console
    }
  }

  function iniciarPolling() {
    if (timerPolling) return;
    consultarArquivoSessao();
    timerPolling = setInterval(consultarArquivoSessao, intervaloPolling);
  }

  function pararPolling() {
    if (timerPolling) {
      clearInterval(timerPolling);
      timerPolling = null;
    }
  }

  function enviarAnotacao(anotacao) {
    const nova = {
      id: `anotacao-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      autor: 'Operador',
      ...anotacao,
    };
    estado.anotacoes = [...estado.anotacoes, nova];
    aoAtualizar(estado, modeloAtual, { fonte: 'anotacao' });

    if (canalBroadcast) {
      canalBroadcast.postMessage({
        tipo: 'NOVA_ANOTACAO',
        payload: nova,
      });
    }
    return nova;
  }

  function editarAnotacao(id, novoTexto) {
    if (!id || typeof novoTexto !== 'string') return;
    const textoLimpo = novoTexto.trim();
    if (!textoLimpo) return;

    estado.anotacoes = estado.anotacoes.map((an) => (
      an.id === id ? { ...an, texto: textoLimpo, editadoEm: new Date().toISOString() } : an
    ));
    aoAtualizar(estado, modeloAtual, { fonte: 'anotacao_editada' });

    if (canalBroadcast) {
      canalBroadcast.postMessage({
        tipo: 'EDITAR_ANOTACAO',
        payload: { id, texto: textoLimpo },
      });
    }
  }

  function excluirAnotacao(id) {
    if (!id) return;
    estado.anotacoes = estado.anotacoes.filter((an) => an.id !== id);
    aoAtualizar(estado, modeloAtual, { fonte: 'anotacao_excluida' });

    if (canalBroadcast) {
      canalBroadcast.postMessage({
        tipo: 'EXCLUIR_ANOTACAO',
        payload: { id },
      });
    }
  }

  function atualizarParametro(chave, valor) {
    estado.parametros = {
      ...estado.parametros,
      [chave]: valor,
    };
    aoAtualizar(estado, modeloAtual, { fonte: 'parametro', chave, valor });

    if (canalBroadcast) {
      canalBroadcast.postMessage({
        tipo: 'PARAMETRO_ALTERADO',
        chave,
        valor,
      });
    }
  }

  // API exposta globalmente para integração com IA / MCP / DevTools
  const api = {
    obterEstado: () => ({ ...estado }),
    obterModelo: () => modeloAtual,
    definirPayload: (payload, { modelo = null, comoNova = false } = {}) => aplicarPayload(payload, { fonte: comoNova ? 'nova' : 'api', modelo }),
    atualizarParametro,
    enviarAnotacao,
    editarAnotacao,
    excluirAnotacao,
    iniciarPolling,
    pararPolling,
    destruir: () => {
      pararPolling();
      if (canalBroadcast) canalBroadcast.close();
    },
  };

  if (typeof window !== 'undefined') {
    window.__mecanificaSessao = api;
  }

  return api;
}
