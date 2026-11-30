/* contar-leituras-dos-passos.mjs — pré-carga (`node --import`) que conta quantas vezes um processo inteiro gera os passos de uma receita.
 *
 * Quem usa: a guarda de tempo (`guarda-tempo-do-descrever.mjs`), que roda a guarda do acervo e a captura da bancada num processo novo
 * com esta pré-carga e reprova quando a receita gera os passos mais de uma vez. A receita do acervo gera os passos a cada leitura de
 * `PASSOS` (`get PASSOS() { return gerarPassos(this.PARAMS); }`), e o defeito que a guarda pega é a ferramenta que volta a ler de novo.
 *
 * Com `CONTAR_PASSOS_RECEITA=<caminho absoluto da receita>` e `CONTAR_PASSOS_SAIDA=<arquivo>`, importa a receita pelo endereço de
 * `importarReceita` e pelo endereço simples (os módulos são os mesmos que as ferramentas recebem depois), troca o getter `PASSOS` do objeto da receita por um que
 * conta e chama o original, e grava `{ leituras, getter }` no arquivo quando o processo sai. Sem as duas variáveis, não faz nada. */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { urlDaReceita } from '../importar-receita.mjs';

const receitaPedida = process.env.CONTAR_PASSOS_RECEITA;
const saida = process.env.CONTAR_PASSOS_SAIDA;

if (receitaPedida && saida) {
  let leituras = 0;
  let getter = false;
  /* o endereço de `importarReceita` e o endereço simples, sem a assinatura: cada um é um módulo à parte, com o seu objeto de receita,
     e a ferramenta que importa pelo endereço simples também gera os passos */
  for (const endereco of new Set([urlDaReceita(receitaPedida), pathToFileURL(receitaPedida).href])) {
    const modulo = await import(endereco);
    const receita = modulo.default ?? modulo.receita;
    const descritor = receita ? Object.getOwnPropertyDescriptor(receita, 'PASSOS') : null;
    if (!descritor?.get) continue;
    getter = true;
    const gerar = descritor.get;
    Object.defineProperty(receita, 'PASSOS', { ...descritor, get() { leituras += 1; return gerar.call(this); } });
  }
  process.on('exit', () => { writeFileSync(saida, JSON.stringify({ leituras, getter })); });
}
