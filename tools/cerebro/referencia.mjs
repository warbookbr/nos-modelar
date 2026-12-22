/* referencia.mjs — em que ponto a imagem de referência está, para a regra 4 do lugar e para as fichas da etapa `referencia`.
 *
 * O contorno vem antes da prancha, e o de toda imagem em uso antes da prancha da principal, porque uma cota dela pode vir da imagem de
 * apoio. Em uso estão a `principal` e a `apoio` com medidas em `mede`, no `papeis.json`; o apoio passa só pelo contorno. Cada série está
 * por desenhar, por criticar ou à espera da pessoa, lida das rodadas e do que está gravado hoje (`julgado-da-referencia.mjs`). O defeito
 * de forma que o crítico vê na prancha volta ao contorno, enquanto o contorno for o mesmo.
 *
 * O crítico recebe a imagem, o desenho e a forma das partes: nem as rodadas, nem as sementes, nem o que mudou. */
import { rodadasSemNota } from '../../modulos/contorno-da-imagem/src/index.js';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { textoDosEixos } from '../modelar/comparar-contornos.mjs';
import { vistaDoContorno } from '../modelar/contorno-da-peca.mjs';
import { codigoDoDesenho, julgadoDaPrancha, julgadoDoContorno, mesmoDesenho } from '../modelar/julgado-da-referencia.mjs';
import { acaoDaPasta, lerRodadas } from '../modelar/rodadas-com-critico.mjs';

/** O contorno e a prancha que passam por rodadas com crítico, e o arquivo que diz que passam. */
export const SERIES = Object.freeze({
  contorno: { nome: 'do contorno', escolhas: 'regioes.json', rodadas: 'regioes.rodadas', julgado: julgadoDoContorno, acao: (base) => `npm run contorno -- --regioes=${base}.regioes.json` },
  prancha: { nome: 'da prancha', escolhas: 'prancha.json', rodadas: 'prancha.rodadas', julgado: julgadoDaPrancha, acao: (base) => `npm run contorno:prancha -- ${base}.contornos.json` },
});
/** A próxima ação de uma série, com o fechamento conferido contra o que está gravado hoje. */
export const acaoDaSerie = (base, serie) => acaoDaPasta(`${base}.${serie.rodadas}`, serie.julgado(base));

export const PASSOS = Object.freeze(['contorno por desenhar', 'contorno por criticar', 'prancha por desenhar', 'prancha por criticar', 'decisão da pessoa']);
const daForma = (d) => d.tipo !== 'cota';
const lista = (itens) => itens.map((i) => `- ${i}`).join('\n');

/* As imagens que passam por aqui, a principal antes. */
const emUso = (f) => ['principal', 'apoio'].flatMap((papel) => Object.keys(f.papeis).filter((i) => f.papeis[i].papel === papel && (papel === 'principal' || f.papeis[i].mede?.length)));

/* O ponto de uma série aberta: `{ passo, motivo, defeitos }`, ou null com ela fechada. */
function pontoDaSerie(base, nome) {
  const serie = SERIES[nome];
  const estado = serie.julgado(base);
  const d = acaoDaPasta(`${base}.${serie.rodadas}`, estado);
  if (d.acao === 'fechou') return null;
  const ultima = lerRodadas(`${base}.${serie.rodadas}`).at(-1) ?? null;
  const defeitos = ultima?.veredito.nota < 9 ? ultima.veredito.defeitos : [];
  const motivo = d.motivo.replace(/\.$/, '');
  if (d.acao === 'humano') return { passo: 'decisão da pessoa', motivo, defeitos };
  if (estado.pendencia) return { passo: `${nome} por desenhar`, motivo: motivo.includes(estado.pendencia) ? motivo : `${motivo}; ${estado.pendencia}`, defeitos };
  /* a rodada antiga não guardou o que julgou: vale como a do desenho de hoje */
  const julgado = ultima && (!ultima.impressao || mesmoDesenho(ultima.impressao, estado.impressao));
  return { passo: `${nome} por ${julgado ? 'desenhar' : 'criticar'}`, motivo, defeitos };
}

/** O ponto em que a referência está, ou null com tudo pronto: `{ imagem, papel, serie, passo, falta, defeitos, base }`, com `base` relativa à raiz do repositório. */
export function pontoDaReferencia(f) {
  const nomes = existsSync(f.pastaDasReferencias) && statSync(f.pastaDasReferencias).isDirectory() ? readdirSync(f.pastaDasReferencias) : [];
  const pasta = relative(f.raiz, f.pastaDasReferencias).split(sep).join('/');
  const uso = emUso(f);
  const de = (imagem) => {
    const { papel, mede = [] } = f.papeis[imagem];
    return { imagem, papel, base: `${pasta}/${imagem}`, abs: join(f.pastaDasReferencias, imagem), tem: (fim) => nomes.includes(`${imagem}.${fim}`),
      quem: papel === 'principal' ? `da referência principal ${imagem}` : `da referência de apoio ${imagem}, que mede ${mede.join(', ')}` };
  };
  const temPrancha = (i) => i.tem('prancha.svg') || i.tem('prancha.png');
  const aberto = (i, serie, p) => ({ imagem: i.imagem, papel: i.papel, serie, base: i.base, passo: p.passo, defeitos: p.defeitos,
    falta: `o fechamento ${SERIES[serie].nome} ${i.quem}, por nota do crítico ou aceite da pessoa (${p.motivo}); o passo de agora é ${p.passo}, e a próxima ação sai de ${SERIES[serie].acao(i.base)} --acao` });
  const porFazer = (i, serie, falta) => ({ imagem: i.imagem, papel: i.papel, serie, base: i.base, passo: `${serie} por desenhar`, defeitos: [], falta });
  for (const i of uso.map(de)) {
    /* a prancha feita por `.prancha.mjs`, ou gravada sem as regiões, e o contorno de um desenho por restrições valem pelo arquivo */
    if (i.tem('prancha.mjs')) continue;
    if (i.tem('regioes.json') || i.tem('regioes.rodadas')) {
      const p = pontoDaSerie(i.abs, 'contorno');
      if (p) return aberto(i, 'contorno', p);
    } else if (!i.tem('contornos.json') && !(i.papel === 'principal' && temPrancha(i))) {
      return porFazer(i, 'contorno', i.papel === 'principal' ? `o contorno e a prancha ${i.quem} (${i.imagem}.prancha.svg ou .png nas referências)` : `o contorno ${i.quem}`);
    }
  }
  for (const i of uso.filter((n) => f.papeis[n].papel === 'principal').map(de)) {
    if (!temPrancha(i)) return porFazer(i, 'prancha', `a prancha ${i.quem} (${i.imagem}.prancha.svg ou .png nas referências)`);
    if (i.tem('prancha.mjs') || !(i.tem('prancha.json') || i.tem('prancha.rodadas'))) continue;
    const p = pontoDaSerie(i.abs, 'prancha');
    if (!p) continue;
    const deForma = p.defeitos.filter(daForma);
    const contornoJulgado = lerRodadas(`${i.abs}.${SERIES.prancha.rodadas}`).at(-1)?.impressao?.contornos;
    if (p.passo === 'prancha por desenhar' && i.tem('regioes.json') && deForma.length && contornoJulgado && contornoJulgado === julgadoDaPrancha(i.abs).impressao?.contornos) {
      return { ...aberto(i, 'contorno', { passo: 'contorno por desenhar', motivo: `o crítico da prancha apontou ${deForma.length} defeito(s) de forma, que se corrigem no contorno`, defeitos: deForma }) };
    }
    return aberto(i, 'prancha', { ...p, defeitos: p.passo === 'prancha por desenhar' && i.tem('regioes.json') ? p.defeitos.filter((d) => !daForma(d)) : p.defeitos });
  }
  return null;
}

/* ---- as fichas ---- */

/** O arquivo da ficha para o papel, ou o motivo de não haver: `{ arquivo }` ou `{ recusa }`. */
export function fichaDaReferencia(p, papel, peca) {
  if (papel === 'quem-conduz') return { arquivo: 'referencia-conduzir.md' };
  const por = p.passo.split(' por ')[1];
  if (papel === 'desenhista' && por === 'desenhar') return { arquivo: `referencia-${p.serie}.md` };
  if (papel === 'critico' && por === 'criticar') return { arquivo: 'referencia-critico.md' };
  return { recusa: `na etapa referencia o passo de agora é ${p.passo}, e o papel ${papel} não entra nele; peça a ficha de quem conduz: npm run lugar -- ${peca}` };
}

/** O texto da ficha só com a seção do passo de agora. */
export const soOPasso = (texto, passo) => texto.split(/^(?=#{2,3} )/m).filter((s) => !s.startsWith('### Passo: ') || s.startsWith(`### Passo: ${passo}\n`)).join('');

/** A linha do que falta para o crítico, sem nota, rodada nem o que mudou. */
export const faltaParaOCritico = (p) => `o veredito sobre ${p.serie === 'contorno' ? 'o contorno' : 'a prancha'} de ${p.imagem}`;

const temImagem = (f, imagem) => ['png', 'jpg', 'jpeg', 'webp'].flatMap((e) => ['', 'locais/'].map((sub) => `${sub}${imagem}.${e}`)).find((n) => existsSync(join(f.pastaDasReferencias, n))) ?? null;
const partesDoPlano = (f) => f.unidades.flatMap((u) => (u.plano?.partes ?? []).map((p) => `parte \`${p.nome}\`: ${p.forma}`));
const tabela = (medidas) => (medidas.length ? [`As medidas combinadas:\n\n${medidas.join('\n')}`] : []);
const defeitoEmLinha = (d, i) => `defeito ${i + 1}, em \`${d.parte}\`: \`${d.tipo}\`${d.sentido ? ` ${d.sentido}` : ''}${d.onde ? ` em ${d.onde}` : ''}${d.evidencia ? `; o que se vê: ${String(d.evidencia).trim().replace(/\s*\n\s*/g, ' ')}` : ''}`;
const eixosDe = (p) => { const v = vistaDoContorno(`${p.imagem}.png`); return v ? { vista: v, texto: `${textoDosEixos(v)}; nas âncoras, \`mm\` é ${{ lateral: '[z, y]', frontal: '[x, y]', superior: '[x, -z]' }[v]}` } : null; };

/* As partes do PLANO que o contorno não tem, e as regiões dele que o PLANO não tem: a parte sem semente some dentro da vizinha, e o nome trocado não chega à medida. */
function linhasDasRegioes(f, p) {
  const arquivo = join(f.raiz, `${p.base}.contornos.json`);
  if (!existsSync(arquivo)) return [];
  const regioes = Object.entries(JSON.parse(readFileSync(arquivo, 'utf8')).regioes ?? {});
  const partes = f.unidades.flatMap((u) => u.ordem);
  const sem = partes.filter((n) => !regioes.some(([r]) => r === n));
  const estranhas = regioes.filter(([r, v]) => !v.foraDoModelo && !partes.includes(r)).map(([r]) => r);
  const nomes = (l) => l.map((n) => `\`${n}\``).join(', ');
  return [...(sem.length ? [`partes do \`PLANO\` sem região no contorno: ${nomes(sem)}; só a que a imagem não mostra pode faltar`] : []),
    ...(estranhas.length ? [`regiões que não são parte do \`PLANO\` nem \`foraDoModelo\`: ${nomes(estranhas)}`] : [])];
}

/** As janelas das fichas desta etapa: `{ estado, decisoes?, imagem, base, gerar, despacho, roteiro }`. `medidas` são as linhas da tabela do alinhamento. */
export function janelasDaReferencia(f, p, papel, { medidas = [], aceite = null, semPapel = [] } = {}) {
  const nome = temImagem(f, p.imagem);
  const pasta = p.base.slice(0, -p.imagem.length);
  const imagem = `${pasta}${nome ?? `${p.imagem}.png`}`;
  const emLocais = Boolean(nome?.startsWith('locais/'));
  const pacote = `${imagem.replace(/\.\w+$/, '')}.pacote`;
  const eixos = eixosDe(p);
  const comuns = { imagem, base: p.base, pacote,
    gerar: p.serie === 'contorno' ? `npm run contorno -- ${imagem} --regioes=${p.base}.regioes.json${emLocais ? ` --saida=${p.base}.contornos.json --fora-do-repositorio="<motivo>"` : ''}` : `npm run contorno:prancha -- ${p.base}.contornos.json`,
    registrar: SERIES[p.serie].acao(p.base) };
  const sobre = [`peça: \`${f.peca}\`; imagem \`${p.imagem}\`: ${nome ? `\`${imagem}\`` : 'o arquivo não está nesta cópia do repositório'}`,
    eixos ? eixos.texto : `o nome \`${p.imagem}\` não começa por lateral, frontal, superior ou topo, e a medida da peça não vai comparar o contorno dela`];
  if (papel === 'critico') {
    const roteiro = join(f.raiz, p.serie === 'contorno' ? `${pacote}/roteiro.md` : `${p.base}.prancha.pacote/roteiro.md`);
    return { ...comuns, desenho: codigoDoDesenho(SERIES[p.serie].julgado(join(f.raiz, p.base)).impressao),
      estado: [lista([`alvo: \`${imagem}\`${nome ? '' : ', que não está nesta cópia do repositório'}`, `desenho: \`${p.serie === 'contorno' ? `${pacote}/mapa-de-partes.png` : `${p.base}.prancha.png`}\``, ...(eixos ? [`vista: ${eixos.vista}`] : []), ...partesDoPlano(f)]), ...(p.serie === 'prancha' ? tabela(medidas) : [])].join('\n\n'),
      decisoes: lista([aceite ? `aceite do alinhamento: ${aceite.texto}` : 'nenhuma decisão da pessoa gravada para este foco']),
      /* o roteiro nasce com o caminho da máquina que o gerou; aqui ele parte da raiz do repositório, para a ficha ser a mesma em qualquer cópia */
      roteiro: existsSync(roteiro) ? readFileSync(roteiro, 'utf8').replace(/[^\s(`]*\/(?=procedural\/pecas\/)/g, '').replace(/^# .*\n+/, '').replace(/^## /gm, '#### ').trim() : `O roteiro \`${relative(f.raiz, roteiro).split(sep).join('/')}\` não existe nesta cópia: devolva isso a quem conduz.` };
  }
  const linhas = [...sobre, `o passo de agora: ${p.passo}, na imagem ${p.papel === 'principal' ? 'principal' : `de apoio, que mede ${f.papeis[p.imagem].mede.join(', ')}`}`, ...p.defeitos.map(defeitoEmLinha), ...(p.serie === 'contorno' ? linhasDasRegioes(f, p) : [])];
  if (papel === 'desenhista') {
    const outras = emUso(f).filter((i) => i !== p.imagem);
    linhas.push(`\`${p.base}.${SERIES[p.serie].escolhas}\`: ${existsSync(join(f.raiz, `${p.base}.${SERIES[p.serie].escolhas}`)) ? 'já existe; corrija-o' : 'ainda não existe; você o escreve'}`);
    if (p.serie === 'prancha') linhas.push(...outras.map((i) => `\`${i}\` ${existsSync(join(f.pastaDasReferencias, `${i}.contornos.json`)) ? 'tem contornos, e serve de `origem`' : 'não tem contornos'}${f.papeis[i].mede?.length ? `; mede ${f.papeis[i].mede.join(', ')}` : ''}`));
    linhas.push(...f.unidades.flatMap((u) => (u.plano ? [`escala${f.montagem ? ` de \`${u.ref}\`` : ''}: ${u.plano.escala.medida}, ${u.plano.escala.milimetros} mm; origem: ${u.origem() ?? 'o `TOPO` não diz'}`] : [])), ...partesDoPlano(f));
    return { ...comuns, estado: [lista(linhas), ...tabela(medidas)].join('\n\n') };
  }
  const rodadas = rodadasSemNota(lerRodadas(join(f.raiz, `${p.base}.${SERIES[p.serie].rodadas}`)));
  linhas.push(`rodadas sem nota 9 nesta série: ${rodadas}, de até 3`, ...(semPapel.length ? [`imagens sem papel em \`papeis.json\`, que ninguém vai usar: ${semPapel.map((n) => `\`${n}\``).join(', ')}`] : []), ...Object.keys(f.papeis).filter((i) => i !== p.imagem).map((i) => `outra imagem: \`${i}\`, ${f.papeis[i].papel}${f.papeis[i].mede?.length ? `, mede ${f.papeis[i].mede.join(', ')}` : ''}`));
  return { ...comuns, estado: lista(linhas), despacho: despacho(f, p) };
}

function despacho(f, p) {
  const agente = p.serie === 'contorno' ? 'desenhador-de-contorno' : 'desenhista-de-prancha';
  if (p.passo.endsWith('desenhar')) return `> Você é o \`${agente}\` da imagem \`${p.imagem}\` de \`${f.peca}\`. Rode \`npm run lugar -- ${f.peca} --papel=desenhista\` e siga a ficha: ela traz tudo, e substitui os passos da sua definição.`;
  return `> Leia \`<o arquivo da ficha>\` e siga-o como o seu roteiro. Os caminhos dele partem de \`<a pasta desta cópia do repositório>\`.`;
}
