/* armazem-das-medidas.mjs — o armazém em disco da memória das medidas por parte e por par (`src/autoria/memoria-das-medidas.js`).
 *
 * Um arquivo por receita em `tmp/cache-de-medida/` (`medidas-<receita>.<hash do caminho>-<versão>.v8`), lido inteiro na abertura e
 * gravado inteiro por `guardar()`, com a gravação atômica e a reserva de disco de `gravarNoCache`. A versão é a assinatura do código das
 * medidas (`versaoDasMedidas`: o conteúdo de `contatos-da-peca.js`, `descrever-partes.js`, `forma-da-parte.js`, `contato-de-solidos.js`,
 * `memoria-das-medidas.js` e de tudo o que eles importam, mais o núcleo e as versões das bibliotecas); ela vai no nome do arquivo, que
 * troca quando o código muda (o de outra versão sai na gravação seguinte), e em cada chave. O arquivo guarda as entradas lidas ou medidas
 * neste processo e, até `MAXIMO_DE_ENTRADAS`, as que já estavam, das mais novas para as mais velhas: a parte que volta ao estado de antes
 * (a troca desfeita) acha as medidas dela. Falha de disco nunca falha a medida: sem o arquivo, ela roda inteira. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deserialize } from 'node:v8';
import { assinaturaDaEntrada, VERSAO_DO_CACHE } from './importar-receita.mjs';
import { gravarNoCache, PASTA_DO_CACHE } from './entrada-de-medida.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const MAXIMO_DE_ENTRADAS = 50_000;
const CODIGO_DAS_MEDIDAS = ['src/autoria/descrever-partes.js', 'src/autoria/forma-da-parte.js', 'src/autoria/contato-de-solidos.js', 'src/autoria/memoria-das-medidas.js', 'tools/modelar/armazem-das-medidas.mjs', 'tools/modelar/dobra-da-superficie.mjs', 'tools/modelar/vinco-oculto.mjs', 'tools/modelar/reguas-de-malha/face-degenerada.mjs'];

/* As raízes do código das medidas: `assinaturaDaEntrada` segue o fecho dos imports de cada uma (a subdivisão, o núcleo inteiro, o
   `earcut` pela versão em `package-lock.json`), e só as raízes ficam à mão. Toda régua guardada na memória das medidas é raiz aqui. */
export { CODIGO_DAS_MEDIDAS };

/** Os arquivos que a versão das medidas assina (o fecho dos imports das raízes, o núcleo e as versões das bibliotecas). */
export function arquivosDasMedidas(raiz = RAIZ) {
  return [...assinaturaDaEntrada(join(raiz, 'src/autoria/contatos-da-peca.js'), CODIGO_DAS_MEDIDAS, {}).conteudos.keys()];
}

/** A assinatura do código das medidas, que entra no nome do arquivo e em cada chave. */
export function versaoDasMedidas(raiz = RAIZ) {
  return assinaturaDaEntrada(join(raiz, 'src/autoria/contatos-da-peca.js'), CODIGO_DAS_MEDIDAS, {}).chave;
}

const hashDe = (dado) => createHash('sha256').update(dado).digest('hex').slice(0, 32);
const rotuloDe = (arquivo) => `medidas-${basename(dirname(arquivo)).replace(/[^A-Za-z0-9._-]/g, '_')}.${hashDe(resolve(arquivo)).slice(0, 8)}`;

/**
 * O armazém das medidas da receita `arquivo`: `{ versao, hash, ler, gravar, guardar, contagem }`. `versao` pode vir de quem chama (os
 * testes); sem ela, `versaoDasMedidas()`.
 */
export function armazemDasMedidas(arquivo, { pasta = PASTA_DO_CACHE, versao = versaoDasMedidas() } = {}) {
  const rotulo = rotuloDe(arquivo);
  let antigas = new Map();
  try {
    const lido = deserialize(readFileSync(join(pasta, `${rotulo}-${versao}.v8`)));
    if (lido?.versao === VERSAO_DO_CACHE && lido.dado?.versao === versao && lido.dado.entradas instanceof Map) antigas = lido.dado.entradas;
  } catch { /* sem arquivo, a medida roda inteira */ }
  const usadas = new Map();
  const contagem = { lidas: 0, medidas: 0 };
  return {
    versao,
    hash: hashDe,
    contagem,
    ler(chave) {
      const valor = usadas.has(chave) ? usadas.get(chave) : antigas.get(chave);
      if (valor === undefined) return undefined;
      usadas.set(chave, valor);
      contagem.lidas += 1;
      return structuredClone(valor);
    },
    gravar(chave, valor) {
      usadas.set(chave, structuredClone(valor));
      contagem.medidas += 1;
    },
    /** Grava o arquivo, se alguma medida nova entrou; devolve se gravou. */
    guardar() {
      if (contagem.medidas === 0) return false;
      const entradas = new Map(usadas);
      for (const [chave, valor] of [...antigas].reverse()) {
        if (entradas.size >= MAXIMO_DE_ENTRADAS) break;
        if (!entradas.has(chave)) entradas.set(chave, valor);
      }
      return gravarNoCache(pasta, versao, rotulo, { versao, entradas });
    },
  };
}
