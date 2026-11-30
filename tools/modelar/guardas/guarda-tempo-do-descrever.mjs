#!/usr/bin/env node
/* guarda-tempo-do-descrever.mjs — o `descrever` da peça mais pesada do acervo e a carga, a execução e uma imagem da lataria do carro cabem no orçamento de tempo.
 *
 * O PROBLEMA QUE ELE PEGA. O contato entre partes percorria todos os triângulos da outra malha para cada ponto amostrado, e
 * o `descrever` do furgão realista (160 mil faces em 25 partes) levou 862 s com perfil, 90,5% deles numa função só
 * (`pontoDentroMalha`). Nada reprovava: o veredito saía certo, só devagar, e a lentidão aparecia como o gate do acervo que
 * ninguém esperava terminar. Um resultado certo que demora quinze minutos deixa de ser rodado, e instrumento que não é
 * rodado volta a ser conselho. Esta guarda mede o tempo do `descrever` e reprova com o número, o orçamento e a peça.
 *
 * POR QUE ESTA PEÇA. O furgão realista é a de mais faces do acervo (160.284; a segunda tem uma ordem de grandeza menos) e a
 * única em que a lentidão apareceu a olho: nas outras o custo cabia na guarda do acervo sem se notar. É o pior caso conhecido,
 * então o que cabe nele cabe nas demais. Se a peça encolher abaixo de `FACES_MINIMAS`, a guarda reprova pedindo outra peça e
 * novo orçamento, porque o tempo de uma peça pequena não diz nada sobre o contato entre malhas grandes.
 *
 * POR QUE ESTE NÚMERO. Medido em 2026-11-03, em máquina de quatro processadores dividida com outras sessões (carga entre 4 e 12):
 * o `descrever` completo do furgão levou 904,9 s sem a árvore de caixas e 60,9 s com ela, com a saída idêntica linha a linha.
 * O orçamento de 180 s dá três vezes de folga sobre o tempo de hoje, para a máquina do CI e para a peça crescer um pouco, e
 * fica cinco vezes abaixo do tempo de antes, de modo que voltar à varredura de todos os triângulos reprova com folga. Ele mede
 * o tempo de parede de uma chamada de `descreverPecaReutilizavel` num processo novo, sem cache de execução anterior.
 *
 * Em 2026-11-09 a janela da cabine em dois vidros (253 mil faces) pôs oito vãos na booleana da chapa inteira, e o `descrever`
 * levou 202,8 s no CI; a lentidão é da execução da receita, e não do contato, e o plano
 * `docs/modelar/planos/encerrados/2026-11-09-abertura-na-vizinhanca-de-todo-vao.md` a desfaz. O orçamento foi a 300 s até lá, e voltou a 180 s
 * com aquele plano, que fez os 19 vãos recortarem e levou a execução local de 207 s a 77 s.
 *
 * Mudar o orçamento pede uma medição nova, escrita aqui. Subir o número para a guarda passar é esconder a lentidão.
 *
 * O ORÇAMENTO DA LATARIA (fatia 4 do plano do laço de modelagem mais rápido, 2026-11-30). A lataria do carro quadrado é a peça em que
 * o laço de modelagem mais roda, e nas rodadas dela a ferramenta passou do teto do teste de importar a receita (12 s) e do tempo desta
 * guarda sem aviso nenhum: as ferramentas liam os passos da receita de duas a onze vezes por processo, a 12 a 24 s cada, e cada imagem
 * com a execução no cache levava 85 s só para carregar. A guarda mede três tempos dela, depois do furgão, no mesmo processo:
 *   - a carga: importar a receita e ler os passos uma vez (`receitaDoModulo`), sem o núcleo, que o furgão já carregou (com
 *     `--medida=lataria` sozinha, a carga inclui o núcleo);
 *   - a execução: `executarReceita` inteira, sem cache nenhum;
 *   - a imagem com cache: uma captura da bancada (`olhar-bancada`, vista isométrica, sem contatos) num processo novo, depois de uma
 *     primeira captura que aquece o cache da execução; ela reprova também quando a segunda captura não lê a execução do cache.
 * Os tetos, medidos em 2026-11-30 com a máquina dividida com outra sessão, depois da leitura única dos passos: na lataria da main
 * (86 passos, 35 mil faces) a carga leva 1,6 s, a execução 20,9 s e a imagem com cache 17,7 s; na lataria do ramo do carro (331 passos,
 * 165 mil faces), 21,7 s, 82,9 s e 64,5 s. Com as leituras repetidas de antes, a mesma lataria pesada dava 33,9 s, 106,0 s e 124,4 s. A
 * carga tem 45 s, duas vezes a lataria pesada, e reprova a partir de três leituras dos passos, que era o caso das ferramentas (de 73 a
 * 86 s); a execução tem 240 s, perto de três vezes; a imagem com cache tem 100 s, 1,5 vez, para reprovar a abertura que lia os passos
 * cinco vezes. FACES_MINIMAS_DA_LATARIA pede que a peça medida continue uma lataria inteira. Mudar um teto pede medição nova, escrita
 * aqui.
 *
 * Onde roda: `npm run guarda:tempo`, sozinha na bateria local (o peso dela em `tools/gates.mjs` não deixa outro gate rodar junto,
 * porque mede tempo de parede) e no job pesado do CI que já a rodava, que tem o navegador da captura. Fora do CI rápido, porque leva
 * minutos e abre o navegador. */
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { descreverPecaReutilizavel } from '../descrever-peca.mjs';
import { importarReceita, receitaDoModulo } from '../importar-receita.mjs';
import { resolverCaminhoReceita } from '../resolver-caminho-receita.mjs';
import { executarReceita } from '../../../src/autoria/executar-receita.js';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

export const PECA_DA_MEDIDA = 'furgao-realista';
export const FACES_MINIMAS = 150_000;
export const ORCAMENTO_EM_SEGUNDOS = 180;

/** O veredito, sem medir nada: recebe o tempo e as faces e diz se passa e o que escrever. */
export function conferirTempo({ peca = PECA_DA_MEDIDA, segundos, faces, orcamento = ORCAMENTO_EM_SEGUNDOS, facesMinimas = FACES_MINIMAS }) {
  if (!Number.isFinite(segundos) || !Number.isFinite(faces)) {
    return { ok: false, mensagem: `guarda:tempo — não consegui medir o descrever de '${peca}' (tempo ${segundos}, faces ${faces}).` };
  }
  if (faces < facesMinimas) {
    return {
      ok: false,
      mensagem: `guarda:tempo — '${peca}' tem ${faces} faces e a medida pede ao menos ${facesMinimas}.\n`
        + '  A peça encolheu e o tempo dela já não diz nada sobre o contato entre malhas grandes: escolha a peça mais pesada do acervo'
        + ' e meça o orçamento de novo (o cabeçalho de guarda-tempo-do-descrever.mjs diz como).',
    };
  }
  const medido = `${segundos.toFixed(1)} s`;
  if (segundos > orcamento) {
    return {
      ok: false,
      mensagem: `guarda:tempo — o descrever de '${peca}' levou ${medido} e o orçamento é ${orcamento} s (${faces} faces).\n`
        + '  O contato entre partes voltou a percorrer malha demais: procure o que passou a rodar por ponto ou por par sem a árvore de caixas'
        + ' (src/autoria/contato-de-solidos.js) ou sem a memória da execução (criarMemoriaDeAuditoria).',
    };
  }
  return { ok: true, mensagem: `guarda:tempo ok — o descrever de '${peca}' levou ${medido}, dentro do orçamento de ${orcamento} s (${faces} faces).` };
}

async function medir(peca) {
  const inicio = performance.now();
  const r = await descreverPecaReutilizavel({ peca });
  const segundos = (performance.now() - inicio) / 1000;
  return { segundos, faces: r.resultado?.descricao?.totais?.faces };
}

export const PECA_DA_LATARIA = 'carro-quadrado/lataria';
export const FACES_MINIMAS_DA_LATARIA = 30_000;
export const ORCAMENTO_DA_LATARIA = Object.freeze({ carga: 45, execucao: 240, imagem: 100 });

const DICAS_DA_LATARIA = {
  carga: 'a receita voltou a gerar os passos mais de uma vez, ou a gerar mais na importação: conte as leituras do `get PASSOS()` e veja `receitaLida` em tools/modelar/importar-receita.mjs',
  execucao: 'a execução da receita ficou mais lenta: `node tools/modelar/perfil-da-execucao.mjs carro-quadrado/lataria --perfil` diz o passo e a operação',
  imagem: 'a abertura da bancada com a execução no cache voltou a recarregar ou a executar a receita: leia a linha `ativação:` do relato da captura',
};
const NOMES_DA_LATARIA = { carga: 'a carga (importar e ler os passos)', execucao: 'a execução inteira', imagem: 'a imagem com cache' };

/** O veredito da lataria, sem medir nada: recebe os três tempos, as faces e se a segunda captura leu o cache. */
export function conferirTempoDaLataria({
  peca = PECA_DA_LATARIA, carga, execucao, imagem, faces, imagemDoCache = true,
  orcamento = ORCAMENTO_DA_LATARIA, facesMinimas = FACES_MINIMAS_DA_LATARIA,
}) {
  const tempos = { carga, execucao, imagem };
  if (!Object.values(tempos).every(Number.isFinite) || !Number.isFinite(faces)) {
    return { ok: false, mensagem: `guarda:tempo — não consegui medir a lataria '${peca}' (carga ${carga}, execução ${execucao}, imagem ${imagem}, faces ${faces}).` };
  }
  if (faces < facesMinimas) {
    return {
      ok: false,
      mensagem: `guarda:tempo — '${peca}' tem ${faces} faces e o orçamento da lataria pede ao menos ${facesMinimas}.\n`
        + '  A peça medida deixou de ser uma lataria inteira e o tempo dela já não diz nada: escolha a lataria que o laço de modelagem roda'
        + ' e meça os tetos de novo (o cabeçalho de guarda-tempo-do-descrever.mjs diz como).',
    };
  }
  const linhas = Object.keys(tempos).map((k) => `${NOMES_DA_LATARIA[k]} ${tempos[k].toFixed(1)} s (teto ${orcamento[k]} s)`);
  const acima = Object.keys(tempos).filter((k) => tempos[k] > orcamento[k]);
  const problemas = acima.map((k) => `  ${NOMES_DA_LATARIA[k]} levou ${tempos[k].toFixed(1)} s e o teto é ${orcamento[k]} s: ${DICAS_DA_LATARIA[k]}.`);
  if (!imagemDoCache) problemas.push('  a segunda captura não leu a execução do cache (tmp/cache-de-medida/), e a imagem com cache não foi medida: o cache da execução da bancada deixou de valer.');
  if (problemas.length) {
    return { ok: false, mensagem: `guarda:tempo — a lataria '${peca}' passou do orçamento (${faces} faces).\n${problemas.join('\n')}\n  Medido: ${linhas.join('; ')}.` };
  }
  return { ok: true, mensagem: `guarda:tempo ok — a lataria '${peca}' (${faces} faces): ${linhas.join('; ')}.` };
}

/* Uma captura da bancada num processo novo, como quem modela a pede; devolve o tempo de parede e se a ativação leu a execução do cache. */
function capturar(peca, saida) {
  const inicio = performance.now();
  const r = spawnSync(process.execPath, [join(REPO, 'tools/modelar/olhar-bancada.mjs'), peca, '--vistas=isometrica', '--sem-contatos', `--saida=${saida}`, '--sobrescrever'], {
    cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
  });
  const segundos = (performance.now() - inicio) / 1000;
  if (r.status !== 0) throw new Error(`a captura da bancada de '${peca}' saiu com código ${r.status}:\n${(r.stderr || r.stdout || '').slice(-2000)}`);
  return { segundos, doCache: /ativação: execução da receita lida do cache/.test(r.stdout) };
}

export async function medirLataria(peca = PECA_DA_LATARIA) {
  const abs = resolverCaminhoReceita(peca);
  let inicio = performance.now();
  const receita = receitaDoModulo(await importarReceita(abs));
  const passos = receita.PASSOS.length;
  const carga = (performance.now() - inicio) / 1000;
  inicio = performance.now();
  const faces = (() => { const { neutro } = executarReceita(receita); return neutro.F.size ?? Object.keys(neutro.F).length; })();
  const execucao = (performance.now() - inicio) / 1000;
  const saida = 'tmp/guarda-tempo-lataria';
  capturar(peca, saida);
  const imagem = capturar(peca, saida);
  return { peca, passos, faces, carga, execucao, imagem: imagem.segundos, imagemDoCache: imagem.doCache };
}

/* `--medida=descrever` mede só o furgão, e `--medida=lataria` só a lataria; sem ela, as duas, e é assim que os gates e o CI rodam. */
export function lerMedidas(argumentos) {
  const validas = ['descrever', 'lataria'];
  const desconhecidos = argumentos.filter((a) => !/^--medida=(descrever|lataria)$/.test(a) && a !== '--ajuda');
  if (desconhecidos.length) throw new Error(`guarda:tempo — argumento desconhecido: ${desconhecidos.join(', ')}. Use --medida=descrever ou --medida=lataria (sem ela, as duas), ou --ajuda.`);
  const pedidas = argumentos.filter((a) => a.startsWith('--medida=')).map((a) => a.slice('--medida='.length));
  return { ajuda: argumentos.includes('--ajuda'), medidas: pedidas.length ? validas.filter((v) => pedidas.includes(v)) : validas };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let lidos;
  try { lidos = lerMedidas(process.argv.slice(2)); } catch (erro) { console.error(erro.message); process.exit(2); }
  if (lidos.ajuda) {
    console.log('Uso: npm run guarda:tempo [-- --medida=descrever|--medida=lataria]\n'
      + `  Sem opção, mede o descrever de '${PECA_DA_MEDIDA}' (orçamento ${ORCAMENTO_EM_SEGUNDOS} s) e a lataria '${PECA_DA_LATARIA}'`
      + ` (carga ${ORCAMENTO_DA_LATARIA.carga} s, execução ${ORCAMENTO_DA_LATARIA.execucao} s, imagem com cache ${ORCAMENTO_DA_LATARIA.imagem} s), e sai com código 1 se algum passar.`);
    process.exit(0);
  }
  let ok = true;
  if (lidos.medidas.includes('descrever')) {
    const veredito = conferirTempo(await medir(PECA_DA_MEDIDA));
    (veredito.ok ? console.log : console.error)(veredito.mensagem);
    ok = ok && veredito.ok;
  }
  if (lidos.medidas.includes('lataria')) {
    let veredito;
    try { veredito = conferirTempoDaLataria(await medirLataria()); } catch (erro) { veredito = { ok: false, mensagem: `guarda:tempo — a medida da lataria falhou: ${erro.message}` }; }
    (veredito.ok ? console.log : console.error)(veredito.mensagem);
    ok = ok && veredito.ok;
  }
  process.exit(ok ? 0 : 1);
}
