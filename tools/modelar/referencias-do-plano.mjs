/* referencias-do-plano.mjs — o que `PLANO.referencias` cita, resolvido em disco.

   Duas ferramentas leem essa lista: `descrever-peca` confere logo no começo que cada caminho existe, e `vistas:critica` separa as
   imagens que vão ao crítico do resto. A conferência mora aqui, sem a captura da bancada, para a primeira não carregar o navegador. */
import { existsSync } from 'node:fs';
import { extname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ehReferenciaLocal } from '../../src/autoria/plano-de-modelagem.js';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const EXTENSOES_DE_IMAGEM = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

/**
 * Os arquivos que `PLANO.referencias` cita, com o caminho absoluto: cada caminho vale a partir da raiz do repositório e, não existindo
 * ali, a partir da pasta da receita. A prancha desenhada em mm (`<lado>.prancha.svg`) sai em `pranchas`, e `vistas:critica` a rasteriza e a põe ao lado do modelo. O que não é imagem nem prancha (o andaime, o esboço, o `alvo.md`) não vai ao crítico e sai em `ignoradas`, e o
 * que não existe sai em `ausentes`, salvo o declarado em `referencias/locais/` (ignorado pelo git), que sai em `locaisAusentes` e não reprova. `existe` é injetável para o teste.
 */
export function referenciasDoPlano(plano, { pastaDaReceita, raiz = REPO, existe = existsSync } = {}) {
  const imagens = [];
  const pranchas = [];
  const ignoradas = [];
  const ausentes = [];
  const locaisAusentes = [];
  const naoConstruidas = [];
  const declaradasNaoConstruidas = new Set(plano?.referenciasNaoConstruidas ?? []);
  for (const citada of plano?.referencias ?? []) {
    const candidatos = isAbsolute(citada) ? [citada] : [resolve(raiz, citada), resolve(pastaDaReceita ?? raiz, citada)];
    const achado = candidatos.find((c) => existe(c));
    if (achado === undefined) { (ehReferenciaLocal(citada) ? locaisAusentes : ausentes).push(citada); continue; }
    if (/\.prancha\.svg$/i.test(achado)) { pranchas.push(achado); continue; }
    if (!EXTENSOES_DE_IMAGEM.has(extname(achado).toLowerCase())) { ignoradas.push(citada); continue; }
    /* a imagem que a receita não constrói (`PLANO.referenciasNaoConstruidas`) sai da comparação e fica listada à parte */
    if (declaradasNaoConstruidas.has(citada)) { naoConstruidas.push(achado); continue; }
    imagens.push(achado);
  }
  return { imagens, pranchas, ignoradas, ausentes, locaisAusentes, ...(declaradasNaoConstruidas.size ? { naoConstruidas } : {}) };
}

/** A recusa de `PLANO.referencias` que cita arquivo inexistente: nomeia cada caminho, sem chamar de imagem o que pode ser texto. */
export function mensagemDeReferenciasAusentes(ausentes) {
  return `PLANO.referencias cita ${ausentes.length === 1 ? 'um arquivo que não existe' : `${ausentes.length} arquivos que não existem`}: ${ausentes.join(', ')}. `
    + 'Confira o caminho, que vale a partir da raiz do repositório ou da pasta da receita (a lista aceita imagem, o `alvo.md` e o andaime; a captura só usa as imagens).';
}

const AVISADAS = new Set();
/** Esquece os avisos já dados: o residente (`residente.mjs`) chama a cada pedido, para o aviso sair como sairia em cada processo. */
export function esquecerAvisosDeReferencias() { AVISADAS.clear(); }

/** O aviso das referências locais que faltam nesta máquina (outra máquina, CI): uma vez por caminho em cada processo, no stderr. */
export function avisarReferenciasLocaisAusentes(locaisAusentes, escrever = (linha) => process.stderr.write(linha)) {
  for (const caminho of locaisAusentes ?? []) {
    if (AVISADAS.has(caminho)) continue;
    AVISADAS.add(caminho);
    escrever(`referência local ausente nesta máquina: ${caminho}\n`);
  }
}

/** O aviso do que o plano cita e o pacote do crítico não leva (não é imagem nem prancha desenhada): dito na saída e no pedido, nunca calado. */
export function referenciasSemLeitura(ignoradas) {
  /* o `.contornos.json` não é imagem, mas o pacote o lê (contornosDasReferencias) e o põe no contorno sobreposto: não é referência ignorada */
  return (ignoradas ?? []).filter((c) => !/\.contornos\.json$/i.test(c));
}

export function avisoDasReferenciasIgnoradas(todas) {
  const ignoradas = referenciasSemLeitura(todas);
  if (!ignoradas.length) return null;
  return `PLANO.referencias cita ${ignoradas.length === 1 ? 'um arquivo' : `${ignoradas.length} arquivos`} que não entra${ignoradas.length === 1 ? '' : 'm'} no pacote do crítico, porque não ${ignoradas.length === 1 ? 'é' : 'são'} imagem (png, jpg, webp, gif) nem prancha desenhada (<lado>.prancha.svg): ${ignoradas.join(', ')}. `
    + 'O crítico não o lê; se ele devia comparar o modelo com isso, entregue uma imagem ou uma prancha <lado>.prancha.svg com o relatório ao lado.';
}
