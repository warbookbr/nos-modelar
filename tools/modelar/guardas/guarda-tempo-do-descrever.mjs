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
 * guarda sem aviso nenhum: a guarda do acervo gerava os passos da receita onze vezes por peça e a abertura da bancada cinco, a 12 a 24 s
 * cada na lataria de 331 passos. A guarda mede, depois do furgão:
 *   - quantas vezes a receita gera os passos na guarda do acervo (com o descrever dentro) e na abertura da bancada com a execução no
 *     cache, cada uma num processo novo com a pré-carga `contar-leituras-dos-passos.mjs`; o teto é uma leitura, e é ele que pega a
 *     ferramenta que volta a ler de novo, em qualquer máquina e em qualquer tamanho de lataria;
 *   - o tempo de cada uma: a guarda do acervo da lataria e a captura da bancada (`olhar-bancada`, vista isométrica, sem contatos), esta
 *     depois de uma primeira captura que aquece o cache; reprova também quando a segunda captura não lê a execução do cache;
 *   - no mesmo processo, a carga (importar a receita e gerar os passos uma vez, sem o núcleo, que o furgão já carregou; com
 *     `--medida=lataria` sozinha, a carga inclui o núcleo) e a execução inteira sem cache, que dizem se a própria receita ficou mais cara.
 *   Os passos que a guarda do acervo e a abertura da bancada guardam em disco entre processos (`tmp/cache-de-medida/`, fatia 5 do plano
 *   do laço) saem antes de cada processo medido (`esquecerPassosEmDisco`), e a execução guardada fica: cada um gera os passos uma vez,
 *   como antes do disco, e o orçamento mede a mesma coisa; sem isso a abertura lia os passos que a primeira captura gravou, gerava zero
 *   vezes e a guarda reprovava sem medir (o CI de 2026-12-03, envio 06926e14).
 * Medido em 2026-11-30, com a máquina dividida com outra sessão. Na lataria da main (86 passos, 35 mil faces): uma leitura na guarda e
 * uma na abertura, a guarda em 31,8 s, a imagem com cache em 17,8 s, a carga em 1,6 s e a execução em 21,4 s; a guarda de antes da
 * leitura única, rodada com a pré-carga, gerava os passos nove vezes e reprova. Na lataria do ramo do carro (331 passos, 165 mil faces),
 * com a leitura única, a imagem com cache em 64,5 s, a carga em 21,7 s, a execução em 82,9 s e a guarda com cache por prefixo em
 * 56,5 s (sem cache, de 290 s com oito leituras, umas 7 × 13 s a menos). O teto das leituras é 1, sem folga, porque a contagem não
 * depende da máquina. Os tempos têm folga de duas a três vezes sobre a lataria pesada e só pegam a lentidão grande: a guarda 400 s, a
 * imagem com cache 100 s, a carga 45 s e a execução 240 s. FACES_MINIMAS_DA_LATARIA pede que a peça medida continue uma lataria
 * inteira. Mudar um teto pede medição nova, escrita aqui.
 *
 * Onde roda: `npm run guarda:tempo`, sozinha na bateria local (o peso dela em `tools/gates.mjs` não deixa outro gate rodar junto,
 * porque mede tempo de parede) e no job pesado do CI que já a rodava, que tem o navegador da captura. Fora do CI rápido, porque leva
 * minutos e abre o navegador.
 *
 * ---
 * defeito: descrever da peça mais pesada, carga, execução ou imagem acima do orçamento de tempo
 * escopo: [procedural/nucleo, tools/modelar]
 * camada: ci
 * teto: 694
 * origem: descrever do furgão realista em 862 s, 2026-11-03
 * prova: tools/modelar/guardas/guarda-tempo-do-descrever.test.mjs, caso "reprova acima do orçamento com o tempo medido e o orçamento"
 * --- */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { descreverPecaReutilizavel } from '../descrever-peca.mjs';
import { esquecerPassosEmDisco, importarReceita, receitaDoModulo } from '../importar-receita.mjs';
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
export const ORCAMENTO_DA_LATARIA = Object.freeze({ leituras: 1, carga: 45, execucao: 240, guarda: 400, imagem: 100 });
const PRE_CARGA = join(REPO, 'tools/modelar/guardas/contar-leituras-dos-passos.mjs');

const DICAS_DA_LATARIA = {
  leituras: 'uma ferramenta voltou a ler `PASSOS` de novo: a guarda do acervo e a abertura da bancada pedem a cópia lida (`receitaLida`, em tools/modelar/importar-receita.mjs) e passam o valor adiante',
  carga: 'a receita ficou mais cara de importar ou de gerar os passos: `node --cpu-prof` na importação dela diz onde',
  execucao: 'a execução da receita ficou mais lenta: `node tools/modelar/perfil-da-execucao.mjs carro-quadrado/lataria --perfil` diz o passo e a operação',
  guarda: 'a guarda do acervo da lataria ficou mais lenta: o progresso dela no stderr diz a etapa',
  imagem: 'a abertura da bancada com a execução no cache voltou a recarregar ou a executar a receita: leia a linha `ativação:` do relato da captura',
};

/** O veredito da lataria, sem medir nada: as leituras dos passos e o tempo da guarda e da imagem, a carga, a execução e as faces. */
export function conferirTempoDaLataria({
  peca = PECA_DA_LATARIA, carga, execucao, faces, guarda = {}, imagem = {},
  orcamento = ORCAMENTO_DA_LATARIA, facesMinimas = FACES_MINIMAS_DA_LATARIA,
}) {
  const numeros = [carga, execucao, faces, guarda.leituras, guarda.segundos, imagem.leituras, imagem.segundos];
  if (!numeros.every(Number.isFinite)) {
    return { ok: false, mensagem: `guarda:tempo — não consegui medir a lataria '${peca}' (carga ${carga}, execução ${execucao}, faces ${faces}, guarda ${JSON.stringify(guarda)}, imagem ${JSON.stringify(imagem)}).` };
  }
  if (faces < facesMinimas) {
    return {
      ok: false,
      mensagem: `guarda:tempo — '${peca}' tem ${faces} faces e o orçamento da lataria pede ao menos ${facesMinimas}.\n`
        + '  A peça medida deixou de ser uma lataria inteira e o tempo dela já não diz nada: escolha a lataria que o laço de modelagem roda'
        + ' e meça os tetos de novo (o cabeçalho de guarda-tempo-do-descrever.mjs diz como).',
    };
  }
  const semLeitura = [['a guarda do acervo', guarda.leituras], ['a abertura da bancada', imagem.leituras]].filter(([, n]) => n < 1);
  if (semLeitura.length) {
    return {
      ok: false,
      mensagem: `guarda:tempo — ${semLeitura.map(([nome]) => nome).join(' e ')} não gerou os passos de '${peca}' nenhuma vez: a ferramenta parou antes de ler a receita, e o tempo dela não mede nada.\n`
        + '  Rode a ferramenta sozinha (npm run guarda:acervo -- <peça> ou npm run bancada) para ver o erro, e a guarda de novo.',
    };
  }
  const t = (s) => `${s.toFixed(1)} s`;
  const itens = [
    { chave: 'leituras', nome: 'as leituras dos passos na guarda do acervo', valor: guarda.leituras, teto: orcamento.leituras, texto: String(guarda.leituras) },
    { chave: 'leituras', nome: 'as leituras dos passos na abertura da bancada', valor: imagem.leituras, teto: orcamento.leituras, texto: String(imagem.leituras) },
    { chave: 'guarda', nome: 'a guarda do acervo', valor: guarda.segundos, teto: orcamento.guarda, texto: t(guarda.segundos) },
    { chave: 'imagem', nome: 'a imagem com cache', valor: imagem.segundos, teto: orcamento.imagem, texto: t(imagem.segundos) },
    { chave: 'carga', nome: 'a carga (importar e gerar os passos)', valor: carga, teto: orcamento.carga, texto: t(carga) },
    { chave: 'execucao', nome: 'a execução inteira', valor: execucao, teto: orcamento.execucao, texto: t(execucao) },
  ];
  const unidade = (i) => (i.chave === 'leituras' ? '' : ' s');
  const medido = itens.map((i) => `${i.nome} ${i.texto} (teto ${i.teto}${unidade(i)})`).join('; ');
  const problemas = itens.filter((i) => i.valor > i.teto).map((i) => `  ${i.nome}: ${i.texto}, e o teto é ${i.teto}${unidade(i)}; ${DICAS_DA_LATARIA[i.chave]}.`);
  if (imagem.doCache === false) problemas.push('  a segunda captura não leu a execução do cache (tmp/cache-de-medida/), e a imagem com cache não foi medida: o cache da execução da bancada deixou de valer.');
  if (problemas.length) return { ok: false, mensagem: `guarda:tempo — a lataria '${peca}' passou do orçamento (${faces} faces).\n${problemas.join('\n')}\n  Medido: ${medido}.` };
  return { ok: true, mensagem: `guarda:tempo ok — a lataria '${peca}' (${faces} faces): ${medido}.` };
}

/** Roda `argumentos` num processo novo de Node com a pré-carga que conta as leituras de `PASSOS` da receita `abs`; devolve as leituras,
 *  o tempo de parede e a saída. `aceitos` são os códigos de saída que contam como medida (a guarda sai com 1 quando a peça reprova). */
export function contarLeituras(abs, argumentos, { aceitos = [0], cwd = REPO } = {}) {
  const pasta = mkdtempSync(join(tmpdir(), 'leituras-dos-passos-'));
  const saida = join(pasta, 'leituras.json');
  try {
    const inicio = performance.now();
    const r = spawnSync(process.execPath, ['--import', pathToFileURL(PRE_CARGA).href, ...argumentos], {
      cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, CONTAR_PASSOS_RECEITA: abs, CONTAR_PASSOS_SAIDA: saida },
    });
    const segundos = (performance.now() - inicio) / 1000;
    if (!aceitos.includes(r.status)) throw new Error(`'${argumentos.map((a) => relative(REPO, a) || a).join(' ')}' saiu com código ${r.status}:\n${(r.stderr || r.stdout || '').slice(-2000)}`);
    const { leituras, getter } = JSON.parse(readFileSync(saida, 'utf8'));
    if (!getter) throw new Error(`a receita '${relative(REPO, abs)}' não tem \`get PASSOS()\`, e as leituras não se contam`);
    return { leituras, segundos, stdout: r.stdout, status: r.status };
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
}

const argumentosDaCaptura = (peca, saida) => [join(REPO, 'tools/modelar/olhar-bancada.mjs'), peca, '--vistas=isometrica', '--sem-contatos', `--saida=${saida}`, '--sobrescrever'];

export async function medirLataria(peca = PECA_DA_LATARIA) {
  const abs = resolverCaminhoReceita(peca);
  let inicio = performance.now();
  const receita = receitaDoModulo(await importarReceita(abs));
  const passos = receita.PASSOS.length;
  const carga = (performance.now() - inicio) / 1000;
  inicio = performance.now();
  const faces = (() => { const { neutro } = executarReceita(receita); return neutro.F.size ?? Object.keys(neutro.F).length; })();
  const execucao = (performance.now() - inicio) / 1000;
  /* os passos em disco saem antes de cada processo medido: cada um gera os passos uma vez, e a leitura repetida passa do teto */
  esquecerPassosEmDisco(abs);
  const guarda = contarLeituras(abs, [join(REPO, 'tools/modelar/guardas/guarda-acervo.mjs'), peca], { aceitos: [0, 1] });
  const saida = 'tmp/guarda-tempo-lataria';
  const primeira = spawnSync(process.execPath, argumentosDaCaptura(peca, saida), { cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (primeira.status !== 0) throw new Error(`a primeira captura da bancada de '${peca}' saiu com código ${primeira.status}:\n${(primeira.stderr || primeira.stdout || '').slice(-2000)}`);
  esquecerPassosEmDisco(abs);
  const imagem = contarLeituras(abs, argumentosDaCaptura(peca, saida));
  return {
    peca, passos, faces, carga, execucao,
    guarda: { leituras: guarda.leituras, segundos: guarda.segundos },
    imagem: { leituras: imagem.leituras, segundos: imagem.segundos, doCache: /ativação: execução da receita lida do cache/.test(imagem.stdout) },
  };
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
      + ` (os passos gerados ${ORCAMENTO_DA_LATARIA.leituras} vez na guarda do acervo e na abertura da bancada; guarda ${ORCAMENTO_DA_LATARIA.guarda} s, imagem com cache ${ORCAMENTO_DA_LATARIA.imagem} s, carga ${ORCAMENTO_DA_LATARIA.carga} s, execução ${ORCAMENTO_DA_LATARIA.execucao} s), e sai com código 1 se algum passar.`);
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
