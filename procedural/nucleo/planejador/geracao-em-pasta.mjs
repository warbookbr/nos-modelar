/* geracao-em-pasta.mjs — a memória da geração dos passos (`memoria-da-geracao.js`) num disco, entre processos (plano da reconstrução rápida,
 * a superfície como dado). Só roda em Node; o núcleo não importa este arquivo.
 *
 * Cada resultado guardado é um arquivo `<marca da versão>-<nome>-<resumo da chave>.v8`, com a versão do código que o gerou e a chave inteira
 * dentro, conferidas na leitura, e o valor com o resumo do conteúdo dele: o resultado de outro código, de outra entrada ou de um arquivo
 * corrompido nunca é servido. A gravação é ao lado e renomeada, a leitura
 * renova a data do arquivo, e a pasta fica sob `teto` bytes: passou dele, saem os arquivos de uso mais antigo; o que é de outra versão sai na
 * primeira memória aberta. O processo de vida longa cujo código no disco mudou depois da importação só lê. Um erro do disco ou da
 * serialização não muda nada: o resultado não é guardado ou não é lido, e a ajudante calcula. */
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deserialize, serialize } from 'node:v8';
import { marcaDaVersao, PARCIAL_ABANDONADO_MS } from './memoria-em-armazem.js';
import { versaoDoCodigoNoDisco } from './versao-do-codigo.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export const PASTA_DA_GERACAO = join(RAIZ, 'tmp', 'cache-da-geracao');
export const TETO_DA_GERACAO_BYTES = 256 * 1024 * 1024;
const FORMATO = 'mecanifica.resultado-da-geracao@2';
const resumo = (bytes) => createHash('sha256').update(bytes).digest('hex');
/* a versão do código que o processo carregou; sem ela (o disco sem os pacotes, por exemplo), não há memória, e a geração calcula */
let VERSAO_NA_IMPORTACAO = null;
try { VERSAO_NA_IMPORTACAO = versaoDoCodigoNoDisco(); } catch { VERSAO_NA_IMPORTACAO = null; }

/**
 * A memória da geração na pasta: `{ ler, gravar, estatisticas }`, para `comMemoriaDaGeracao`, ou null sem a versão do código. `versao` é a do código que o processo carregou;
 * `somenteLeitura` vale quando o disco já tem outro código.
 */
export function memoriaDaGeracaoEmPasta({ pasta = PASTA_DA_GERACAO, teto = TETO_DA_GERACAO_BYTES, versao = VERSAO_NA_IMPORTACAO, versaoNoDisco = versaoDoCodigoNoDisco } = {}) {
  if (typeof versao !== 'string' || !versao) return null;
  let somenteLeitura = true;
  try { somenteLeitura = versaoNoDisco() !== versao; } catch { somenteLeitura = true; }
  const marca = marcaDaVersao(versao);
  const estatisticas = { lidos: 0, gravados: 0, apagados: 0, falhas: 0 };
  const nomeDe = (nome, chave) => `${marca}-${nome}-${createHash('sha256').update(`${versao}\n${nome}\n${chave}`).digest('hex').slice(0, 40)}.v8`;
  const listar = () => { try { return readdirSync(pasta); } catch { return []; } };
  /* o que é de outra versão sai uma vez, na abertura */
  if (!somenteLeitura) {
    for (const n of listar()) {
      if (/^v[0-9a-f]{12}-/.test(n) && !n.startsWith(`${marca}-`) && !n.endsWith('.parcial')) { try { rmSync(join(pasta, n), { force: true }); estatisticas.apagados += 1; } catch { /* outro processo */ } }
    }
  }
  /* o teto conta também os `.parcial` (a gravação em curso, ou o resto de um processo que morreu no meio); o que passou de cinco minutos sai */
  const limitar = () => {
    const arquivos = [];
    let soma = 0;
    const agora = Date.now();
    for (const n of listar()) {
      const parcial = n.endsWith('.parcial');
      if (!n.endsWith('.v8') && !parcial) continue;
      try {
        const s = statSync(join(pasta, n));
        if (parcial && agora - s.mtimeMs > PARCIAL_ABANDONADO_MS) { rmSync(join(pasta, n), { force: true }); estatisticas.apagados += 1; continue; }
        soma += s.size;
        if (!parcial) arquivos.push({ n, tamanho: s.size, uso: s.mtimeMs });
      } catch { /* apagado no meio */ }
    }
    arquivos.sort((a, b) => a.uso - b.uso || (a.n < b.n ? -1 : 1));
    for (const a of arquivos) {
      if (soma <= teto) break;
      try { rmSync(join(pasta, a.n), { force: true }); soma -= a.tamanho; estatisticas.apagados += 1; } catch { /* outro processo */ }
    }
  };
  return {
    estatisticas,
    somenteLeitura,
    ler(nome, chave) {
      const arquivo = join(pasta, nomeDe(nome, chave));
      let bytes;
      try { bytes = readFileSync(arquivo); } catch { return null; }
      /* o valor vai em bytes com o resumo dele: o arquivo corrompido, ou cortado, não confere e sai, e a ajudante calcula de novo */
      try {
        const v = deserialize(bytes);
        if (v?.formato !== FORMATO || v.versao !== versao || v.nome !== nome || v.chave !== chave) return null;
        if (!(v.valor instanceof Uint8Array) || resumo(v.valor) !== v.resumo) throw new Error('resumo não confere');
        const valor = deserialize(v.valor);
        try { const agora = new Date(); utimesSync(arquivo, agora, agora); } catch { /* outro processo o apagou */ }
        estatisticas.lidos += 1;
        return valor;
      } catch { estatisticas.falhas += 1; if (!somenteLeitura) rmSync(arquivo, { force: true }); return null; }
    },
    gravar(nome, chave, valor) {
      if (somenteLeitura) return false;
      let bytes;
      try { const doValor = serialize(valor); bytes = serialize({ formato: FORMATO, versao, nome, chave, resumo: resumo(doValor), valor: doValor }); } catch { estatisticas.falhas += 1; return false; }
      if (bytes.length > teto) return false;
      const arquivo = join(pasta, nomeDe(nome, chave));
      const parcial = `${arquivo}.${process.pid}.parcial`;
      try { mkdirSync(pasta, { recursive: true }); writeFileSync(parcial, bytes); renameSync(parcial, arquivo); } catch { rmSync(parcial, { force: true }); estatisticas.falhas += 1; return false; }
      estatisticas.gravados += 1;
      limitar();
      return true;
    },
  };
}
