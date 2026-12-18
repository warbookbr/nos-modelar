#!/usr/bin/env node
/* territorio-do-envio.mjs — confere que cada arquivo que o envio muda pertence ao território de um plano ativo, a um caminho
 * compartilhado ou a um arquivo gerado; o que sobra precisa de uma linha `Fora-do-territorio: <arquivo>, <motivo>` num commit do
 * envio (o defeito pontual que o contrato permite). Antes a regra do território vivia só em texto: o gate dos planos conferia a
 * sobreposição entre planos, e nada conferia o que o envio mudava (análise do projeto de 2026-11-26, processo.md).
 *
 * O envio é medido a partir da base comum com a main (`git merge-base`), de modo que o que outra sessão pôs na main depois não
 * entra na conta. Vale o território dos planos ativos no fim do envio e na base, porque o plano que se encerra ou congela no envio
 * sai dos ativos sem deixar de ser o dono do que mudou; e vale o do plano que um commit do envio tirou da pasta enquanto ativo, que é o
 * caso do plano que nasceu e se encerrou no mesmo envio, ausente da base e do fim.
 *
 * Uso: npm run territorio:check [-- --base=<ref>]   (padrão origin/main; sem a ref, avisa e passa fora do CI, e reprova no CI ou
 *                                                    com --base explícito)
 *      --ajuda                                       mostra esta ajuda
 *
 * ---
 * defeito: arquivo mudado pelo envio fora do território dos planos ativos, sem declaração
 * escopo: [docs/modelar/planos, arquivos do envio]
 * camada: rapido
 * teto: 3
 * origem: processo e CI fatia 4, regra do território só em texto, 2026-11-26
 * prova: tools/mapa/territorio-do-envio.test.mjs, caso "reprova o arquivo sem dono, e a declaração do arquivo exato o libera"
 * --- */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAMINHOS_COMPARTILHADOS, sobrepoe } from './planos.mjs';

/* Os arquivos que os geradores regravam a partir de outros (o mapa, os índices, a crônica dos encerrados, o contrato gerado dos
   roteiros, o banco de provas e o mapa de ferramentas por objeto): mudam junto com qualquer plano e não pertencem a nenhum. */
/* o dossiê de cada objeto é gerado de outros arquivos (`npm run dossie`): só o da raiz do objeto e o de `partes/<parte>/` valem como gerados */
export const ehDossieGerado = (caminho) => /^procedural\/pecas\/[^/]+(\/partes\/[^/]+)?\/DOSSIE\.md$/.test(caminho);

/** O dossiê cuja única mudança está nas seções à mão (entre os marcadores `dossie:a-mao`): o texto fora delas é o mesmo antes e depois. */
export function soMudouAsSecoesAMao(antes, depois) {
  const semMao = (t) => String(t).replace(/(<!-- dossie:a-mao:[^:\s]+:inicio -->\n)[\s\S]*?(\n<!-- dossie:a-mao:[^:\s]+:fim -->)/g, '$1$2');
  return typeof antes === 'string' && typeof depois === 'string' && antes !== depois && semMao(antes) === semMao(depois);
}

export const GERADOS = [
  'README.md', 'CLAUDE.md', 'docs/modelar/INDEX.md', 'docs/modelar/banco-de-provas/README.md',
  'docs/modelar/decisoes/PLANOS-ENCERRADOS.md', 'docs/modelar/decisoes/README.md', 'docs/modelar/roteiros/ROTEIROS.md',
  'docs/modelar/banco-de-provas/BANCO-DE-PROVAS.md', 'docs/modelar/banco-de-provas/banco-de-provas.json',
  'docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md',
  /* o registro das ferramentas e o README gerado dele: toda ferramenta nova, de qualquer plano, ganha entrada */
  'tools/registro-de-ferramentas.json', 'tools/README.md',
];

const PLANO = /^\d{4}-\d{2}-\d{2}-.+\.md$/;

/** Os caminhos do território de um plano ativo, como estão escritos, ou null se o texto não é de plano ativo. */
export function caminhosDoAtivo(texto) {
  if (texto.match(/^\*\*Estado:\*\*\s*(.+?)\s*$/m)?.[1]?.toLowerCase() !== 'ativo') return null;
  const linha = texto.match(/^\*\*Território:\*\*\s*(.*?)\s*$/m)?.[1] ?? '';
  return [...linha.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim());
}

/** As linhas `Fora-do-territorio:` das mensagens: { caminho, motivo }. */
export function declaracoesFora(mensagens) {
  return [...mensagens.matchAll(/^Fora-do-territorio:[ \t]*([^,\n]+?)[ \t]*,[ \t]*(\S.*?)[ \t]*$/gm)].map((m) => ({ caminho: m[1], motivo: m[2] }));
}

/**
 * A conferência pura. `arquivos` são { caminho, novo }; a declaração vale para o arquivo exato, ou para uma pasta só quando ela não
 * existia na base (`existiaNaBase`) e todos os arquivos mudados dentro dela são novos (a pasta que o envio cria). Devolve
 * { fora, soltas }: os arquivos sem dono nem declaração, e as declarações que não casam com nenhum arquivo mudado, que só avisam,
 * porque a mensagem de um commit gravado não se desfaz sem reescrever o histórico.
 */
export function conferirTerritorio(arquivos, territorios, declarados = [], { existiaNaBase = () => false } = {}) {
  const soAMao = new Set(arquivos.filter((a) => a.soAMao).map((a) => a.caminho));
  const valeA = (d) => {
    const dentro = arquivos.filter((a) => sobrepoe(d.caminho, a.caminho));
    if (!dentro.length) return [];
    if (d.caminho.endsWith('/') && (existiaNaBase(d.caminho) || dentro.some((a) => !a.novo))) return [];
    return dentro.map((a) => a.caminho);
  };
  const liberados = new Set(declarados.flatMap(valeA));
  const soltas = declarados.filter((d) => !valeA(d).length);
  const fora = [];
  for (const { caminho } of arquivos) {
    /* o dossiê que só mudou nas seções à mão não é gerado: o texto é de quem o escreveu, e precisa do território do plano que cobre o objeto */
    if (GERADOS.includes(caminho) || (ehDossieGerado(caminho) && !soAMao.has(caminho)) || CAMINHOS_COMPARTILHADOS.some((c) => sobrepoe(c, caminho))) continue;
    if (territorios.some((t) => t.caminhos.some((c) => sobrepoe(c, caminho)))) continue;
    if (liberados.has(caminho)) continue;
    fora.push(caminho);
  }
  return { fora, soltas };
}

function principal(raiz, argv, ambiente) {
  const git = (...args) => execFileSync('git', args, { cwd: raiz, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (argv.includes('--ajuda')) {
    console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith(' * Uso') || l.startsWith(' *      ') || l.startsWith(' *                ')).map((l) => l.slice(3)).join('\n'));
    return 0;
  }
  const pedida = argv.find((a) => a.startsWith('--base='));
  const ref = pedida ? pedida.slice(7) : 'origin/main';
  let base;
  try { base = git('merge-base', `${ref}^{commit}`, 'HEAD').trim(); } catch { base = ''; }
  if (!ref || !base) {
    const texto = `territorio:check — sem a ref ${JSON.stringify(ref)} ou sem base comum com HEAD, nada a medir`;
    if (pedida || ambiente.CI) { console.error(`${texto}; reprova, porque no CI ou com --base explícito a medida é obrigatória. Rode git fetch origin main.`); return 1; }
    console.log(`${texto}; passa fora do CI. Para medir, rode git fetch origin main ou passe --base=<ref da main>.`);
    return 0;
  }
  const quando = git('log', '-1', '--format=%h de %cs', base).trim();
  const linhas = git('diff', '--no-renames', '--name-status', '-z', base, 'HEAD').split('\0').filter(Boolean);
  const arquivos = [];
  for (let i = 0; i < linhas.length; i += 2) arquivos.push({ caminho: linhas[i + 1], novo: linhas[i] === 'A' });
  for (const a of arquivos) {
    if (a.novo || !ehDossieGerado(a.caminho)) continue;
    try { a.soAMao = soMudouAsSecoesAMao(git('show', `${base}:${a.caminho}`), git('show', `HEAD:${a.caminho}`)); } catch { /* sem o arquivo num dos lados: vale como gerado */ }
  }
  const mensagens = git('log', '--no-merges', '--format=%B', `${base}..HEAD`);
  const territorios = [];
  for (const nome of readdirSync(join(raiz, 'docs/modelar/planos')).filter((n) => PLANO.test(n))) {
    const c = caminhosDoAtivo(readFileSync(join(raiz, 'docs/modelar/planos', nome), 'utf8'));
    if (c) territorios.push({ plano: nome, caminhos: c });
  }
  let naBase = [];
  try { naBase = git('ls-tree', '--name-only', '-z', `${base}:docs/modelar/planos`).split('\0'); } catch { /* a base não tem a pasta dos planos */ }
  for (const nome of naBase.filter((n) => PLANO.test(n))) {
    const c = caminhosDoAtivo(git('show', `${base}:docs/modelar/planos/${nome}`));
    if (c) territorios.push({ plano: `${nome} (ativo na base)`, caminhos: c });
  }
  /* O plano que nasceu e se encerrou dentro do envio não está nem no fim nem na base, e sem esta leitura tudo o que ele mudou ficaria sem
     dono (o ramo do carro quadrado, 2026-12-06): vale o último texto dele no envio em que ele estava ativo. O commit anterior à remoção não
     basta, porque `planos:encerrar` só tira da pasta o plano já gravado como concluído ou cancelado. */
  const jaLidos = new Set(territorios.map((t) => t.plano.replace(/ \(ativo na base\)$/, '')));
  const removidos = git('log', '--format=%x00%H', '--diff-filter=D', '--name-only', '--no-renames', `${base}..HEAD`, '--', 'docs/modelar/planos/')
    .split('\0').filter(Boolean).flatMap((bloco) => { const [commit, ...nomes] = bloco.split('\n').map((l) => l.trim()).filter(Boolean); return nomes.map((n) => ({ commit, caminho: n })); });
  for (const { commit, caminho } of removidos) {
    const nome = caminho.slice('docs/modelar/planos/'.length);
    if (!PLANO.test(nome) || jaLidos.has(nome)) continue;
    for (const versao of git('log', '--format=%H', `${base}..${commit}^`, '--', caminho).split('\n').filter(Boolean)) {
      let texto = null;
      try { texto = git('show', `${versao}:${caminho}`); } catch { continue; /* nessa versão o arquivo não existe */ }
      const c = caminhosDoAtivo(texto);
      if (c) { territorios.push({ plano: `${nome} (encerrado no envio)`, caminhos: c }); jaLidos.add(nome); break; }
    }
  }
  const existiaNaBase = (pasta) => { try { execFileSync('git', ['cat-file', '-e', `${base}:${pasta.replace(/\/$/, '')}`], { cwd: raiz, stdio: 'ignore' }); return true; } catch { return false; } };
  const { fora, soltas } = conferirTerritorio(arquivos, territorios, declaracoesFora(mensagens), { existiaNaBase });
  const avisarSoltas = (saida) => {
    if (!soltas.length) return;
    saida(`territorio:check — aviso: ${soltas.length} declaração(ões) que não liberam nada (o arquivo não mudou no fim, o caminho está errado, ou a pasta já existia na base ou tem arquivo antigo mudado dentro):`);
    for (const d of soltas) saida(`  - ${d.caminho}, ${d.motivo}`);
  };
  if (!fora.length) {
    console.log(`territorio:check ok — ${arquivos.length} arquivo(s) mudados desde a base ${quando}, todos com dono (o que não foi gravado em commit não entra).`);
    avisarSoltas(console.log);
    return 0;
  }
  console.error(`territorio:check FALHOU — medido desde a base comum com ${ref}, ${quando}, contra ${territorios.length} território(s) de plano ativo.`);
  console.error(`${fora.length} arquivo(s) mudados fora do território de qualquer plano ativo:`);
  for (const f of fora) console.error(`  - ${f}`);
  console.error('Ponha o caminho no território do plano que o muda, ou, se é defeito pontual, escreva num commit do envio (não num de junção) a linha');
  console.error('  Fora-do-territorio: <arquivo>, <motivo>');
  console.error('A declaração vale para o arquivo exato, ou para uma pasta só quando ela não existia na base e o envio cria todos os arquivos dela. Se a lista traz arquivos que este envio não mudou, a main local está velha: rode git fetch origin main.');
  avisarSoltas(console.error);
  return 1;
}

export { principal };

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = principal(resolve(fileURLToPath(new URL('../..', import.meta.url))), process.argv.slice(2), process.env);
}
