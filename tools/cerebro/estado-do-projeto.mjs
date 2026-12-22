/* estado-do-projeto.mjs — o que está em andamento no projeto hoje, lido dos arquivos: os planos ativos e as tarefas de `comunicacao.md`.
 *
 * É o estado que a ferramenta do lugar traz quando o trabalho não é numa peça. O que se lê é só o texto de cada plano e do canal. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ativosDoIndice } from '../mapa/planos.mjs';

/* Os planos ativos de `docs/modelar/planos/` (os arquivos com `**Estado:** ativo`), cada um com o território e a primeira
   fatia que não diz "Feita". A ordem é a da lista "Planos ativos" do índice de planos (a prioridade); o que o índice não
   lista vem depois, pelo nome. */
export function planosAtivos(raiz) {
  const pasta = join(raiz, 'docs/modelar/planos');
  const prioridade = existsSync(join(pasta, 'README.md')) ? (ativosDoIndice(readFileSync(join(pasta, 'README.md'), 'utf8')) ?? []) : [];
  const ativos = [];
  if (!existsSync(pasta)) return ativos;
  for (const nome of readdirSync(pasta).filter((n) => n.endsWith('.md')).sort()) {
    const texto = readFileSync(join(pasta, nome), 'utf8');
    if (!/^\*\*Estado:\*\* ativo\s*$/m.test(texto)) continue;
    const titulo = (/^# (.+)$/m.exec(texto)?.[1] ?? nome).split(' — ')[0];
    const territorio = /^\*\*Território:\*\*\s*(.+?)\s*$/m.exec(texto)?.[1] ?? 'não declarado';
    const secao = /^## Fatias\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(texto)?.[1] ?? '';
    const fatias = [];
    for (const linha of secao.split('\n')) {
      const m = /^(\d+)\. (.*)$/.exec(linha);
      if (m) fatias.push({ numero: Number(m[1]), texto: m[2] });
      else if (fatias.length > 0 && /^\s+\S/.test(linha)) fatias[fatias.length - 1].texto += ` ${linha.trim()}`;
    }
    /* quem conduz conta o que fez no Andamento, e nem sempre marca a fatia: a mais adiante que ele cita diz onde o plano está */
    const andamento = /^## Andamento\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(texto)?.[1] ?? '';
    const noAndamento = Math.max(0, ...[...andamento.matchAll(/^(?:- )?Fatia (\d+)/gm)].map((m) => Number(m[1])));
    const aberta = fatias.find((f) => !/\bFeita\b/.test(f.texto)) ?? null;
    ativos.push({ nome, arquivo: `docs/modelar/planos/${nome}`, titulo, territorio, noAndamento, fatiaAberta: aberta && { numero: aberta.numero, texto: aberta.texto.replace(/\*\*/g, '').split(/(?<=\.) /)[0] } });
  }
  const posicao = (a) => { const i = prioridade.indexOf(a.nome); return i < 0 ? prioridade.length : i; };
  return ativos.sort((x, y) => posicao(x) - posicao(y)).map(({ nome, ...resto }) => resto);
}

/* As tarefas da seção "Tarefas" de `comunicacao.md`, com o título `### T3 — …` ou `### Tarefa 3 — …`: [{ id, titulo, status }]. */
export function tarefasAbertas(raiz) {
  const caminho = join(raiz, 'comunicacao.md');
  if (!existsSync(caminho)) return [];
  const secao = readFileSync(caminho, 'utf8').split(/^## Tarefas\s*$/m)[1] ?? '';
  return [...secao.matchAll(/^### (T\d+|Tarefa \d+)\s*[—-]\s*(.+)$([\s\S]*?)(?=^### |(?![\s\S]))/gm)].map((m) => ({
    id: m[1],
    titulo: m[2].trim(),
    status: /\*\*Status:\*\*\s*([^\n]+)/.exec(m[3])?.[1].trim() ?? 'sem status',
  }));
}

const NA_FRASE = Object.freeze({ feita: 'feita, falta revisar o relatório e limpar a tarefa', bloqueada: 'bloqueada, com o motivo no relatório' });

function ondeEsta({ fatiaAberta, noAndamento }) {
  if (!fatiaAberta) return 'todas as fatias feitas, falta encerrar';
  if (noAndamento >= fatiaAberta.numero) return `o andamento já conta a fatia ${noAndamento}: leia nele o que falta`;
  return `fatia ${fatiaAberta.numero} em aberto: ${fatiaAberta.texto}`;
}

/** As linhas do estado do projeto: os planos ativos na ordem de prioridade, cada um com o arquivo e, com `inteiro`, o território e a fatia em aberto; e as tarefas. */
export function linhasDoProjeto(raiz, { inteiro = false } = {}) {
  const planos = planosAtivos(raiz);
  const tarefas = tarefasAbertas(raiz);
  return [
    planos.length ? `planos ativos, na ordem de prioridade: ${planos.length}` : 'nenhum plano ativo: o backlog não autoriza implementação',
    ...planos.map((p, i) => `plano ${i + 1}: ${p.titulo}, em \`${p.arquivo}\`${inteiro ? `; território: ${p.territorio.split(/\. (?=[A-ZÀ-Ý])/)[0]}; ${ondeEsta(p)}` : ''}`),
    ...(tarefas.length ? tarefas.map((t) => `tarefa em \`comunicacao.md\`, ${t.id}: ${t.titulo}; ${NA_FRASE[t.status] ?? `${t.status}, com a outra IA, e os arquivos dela não se tocam até o relatório`}`) : ['nenhuma tarefa em `comunicacao.md`']),
  ];
}

/** Os registros de decisão em vigor, da lista gerada em `docs/modelar/decisoes/README.md`: uma linha por decisão, com o arquivo dela. */
export function linhasDosRegistros(raiz) {
  const arquivo = join(raiz, 'docs/modelar/decisoes/README.md');
  const lista = existsSync(arquivo) ? /<!-- decisoes:inicio -->([\s\S]*?)<!-- decisoes:fim -->/.exec(readFileSync(arquivo, 'utf8'))?.[1] ?? '' : '';
  const linhas = [...lista.matchAll(/^- (\d{4}-\d{2}-\d{2}): \[(.+)\]\((.+)\)$/gm)].map(([, dia, titulo, caminho]) => `${dia}, em \`docs/modelar/decisoes/${caminho}\`: ${titulo}`);
  return linhas.length ? linhas : ['nenhum registro de decisão em `docs/modelar/decisoes/README.md`'];
}
