/* imagens.mjs — as imagens de referência de um objeto, para as regras 2 e 4 do lugar e para a ficha do modelador.
 *
 * O papel de cada imagem vem de `papeis.json`: a `principal` vira prancha, a de `apoio` completa e a `substituida` não se usa. Só lê os
 * arquivos da pasta das referências; quem decide o lugar é `lugar.mjs`. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { textoDosEixos, vistaDoNome } from '../modelar/comparar-contornos.mjs';
import { vistaDoContorno } from '../modelar/contorno-da-peca.mjs';
import { acaoDaPasta } from '../modelar/rodadas-com-critico.mjs';

const IMAGEM = /\.(png|jpe?g|webp)$/i;
const PRANCHA = /\.prancha\.(png|svg)$/i;
const ehImagem = (nome) => IMAGEM.test(nome) && !PRANCHA.test(nome);
const semExtensao = (nome) => basename(nome).replace(IMAGEM, '');
const arquivosDasReferencias = (f) => (existsSync(f.pastaDasReferencias) && statSync(f.pastaDasReferencias).isDirectory() ? readdirSync(f.pastaDasReferencias).sort() : []);

/** As imagens sem papel em `papeis.json`: as da pasta das referências e as que o PLANO cita de `locais/`, que não é versionada. A imagem das opções de um esboço não é referência. */
export function imagensSemPapel(f) {
  const nomes = arquivosDasReferencias(f);
  const citadas = f.unidades.flatMap((u) => u.plano?.referencias ?? []).map((r) => basename(r));
  return [...new Set([...nomes, ...citadas])].filter((n) => ehImagem(n) && !Object.hasOwn(f.papeis, semExtensao(n)) && !nomes.includes(`${semExtensao(n)}.esboco.json`)).sort();
}

/* O contorno e a prancha que passam por rodadas com crítico, e o arquivo que diz que passam. */
const SERIES = Object.freeze({
  contorno: { nome: 'do contorno', escolhas: 'regioes.json', rodadas: 'regioes.rodadas', acao: (base) => `npm run contorno -- --regioes=${base}.regioes.json --acao` },
  prancha: { nome: 'da prancha', escolhas: 'prancha.json', rodadas: 'prancha.rodadas', acao: (base) => `npm run contorno:prancha -- ${base}.contornos.json --acao` },
});

/** O que falta à primeira referência `principal` que não está pronta, ou null. A prancha tem de estar gravada; o contorno e a prancha que passam por rodadas com crítico têm de estar
 *  fechados, por nota ou por aceite da pessoa. A prancha feita por `.prancha.mjs`, ou gravada sem o arquivo de escolhas, não tem rodadas e vale pelo arquivo. */
export function referenciaAberta(f) {
  const nomes = arquivosDasReferencias(f);
  const pasta = relative(f.raiz, f.pastaDasReferencias).split(sep).join('/');
  for (const imagem of Object.keys(f.papeis).filter((i) => f.papeis[i].papel === 'principal')) {
    const tem = (fim) => nomes.includes(`${imagem}.${fim}`);
    const aberta = (serie) => {
      const { nome, escolhas, rodadas, acao } = SERIES[serie];
      if (tem('prancha.mjs') || !(tem(escolhas) || tem(rodadas))) return null;
      const d = acaoDaPasta(join(f.pastaDasReferencias, `${imagem}.${rodadas}`));
      return d.acao === 'fechou' ? null : `o fechamento ${nome} da referência principal ${imagem}, por nota do crítico ou aceite da pessoa (${d.motivo.replace(/\.$/, '')}); a próxima ação sai de ${acao(`${pasta}/${imagem}`)}`;
    };
    const falta = aberta('contorno') ?? (tem('prancha.svg') || tem('prancha.png') ? aberta('prancha') : `a prancha da referência principal ${imagem} (${imagem}.prancha.svg ou .png nas referências)`);
    if (falta) return falta;
  }
  return null;
}

/** Quem fechou o contorno e a prancha de cada imagem em uso, para o fechamento simulado ou por aceite não se ler como nota do crítico. O registro antigo não diz quem julgou. */
export function fechamentosDasReferencias(f) {
  const nomes = arquivosDasReferencias(f);
  return Object.keys(f.papeis).filter((i) => f.papeis[i].papel !== 'substituida').flatMap((imagem) => Object.values(SERIES).filter((s) => nomes.includes(`${imagem}.${s.rodadas}`)).flatMap((s) => {
    const d = acaoDaPasta(join(f.pastaDasReferencias, `${imagem}.${s.rodadas}`));
    return d.acao === 'fechou' ? [`fechamento ${s.nome} de \`${imagem}\`: ${d.motivo.replace(/\.$/, '')}${d.por ? '' : '; o registro não diz quem julgou'}`] : [];
  }));
}

/* A referência do PLANO que a lista de imagens já traz, ou que é de uma substituída. */
const jaListada = (f, referencia) => Object.hasOwn(f.papeis, basename(referencia).replace(PRANCHA, '').replace(/\.contornos\.json$/, '').replace(IMAGEM, ''));

/** As imagens na ficha do modelador, a principal primeiro, com o que medir de cada uma: `{ texto, outras }`, com `texto` nulo sem imagem de papel dado e `outras` as referências do PLANO
 *  que a lista não traz. A substituída não aparece. */
export function imagensNaFicha(f, u, parte) {
  const nomes = arquivosDasReferencias(f);
  const linhas = ['principal', 'apoio'].flatMap((papel) => Object.keys(f.papeis).filter((i) => f.papeis[i].papel === papel).flatMap((imagem) => {
    const lido = (fim) => (nomes.includes(`${imagem}.${fim}`) ? JSON.parse(readFileSync(join(f.pastaDasReferencias, `${imagem}.${fim}`), 'utf8')) : null);
    const contornos = lido('contornos.json');
    const vista = vistaDoNome(lido('prancha.json')?.vista ?? imagem);
    const naPasta = nomes.find((n) => ehImagem(n) && semExtensao(n) === imagem);
    const citada = u.plano.referencias.find((r) => ehImagem(basename(r)) && semExtensao(r) === imagem);
    const prancha = ['png', 'svg'].map((e) => `${imagem}.prancha.${e}`).find((n) => nomes.includes(n));
    const itens = [
      naPasta ? `\`${naPasta}\`` : citada ? `imagem \`${relative(f.raiz, resolve(u.pasta, citada)).split(sep).join('/')}\`, se estiver nesta máquina` : 'a imagem não está no repositório',
      ...(prancha ? [`prancha \`${prancha}\``] : []),
      ...(contornos ? [`contornos \`${imagem}.contornos.json\`${Number.isFinite(contornos.mmPorPx) ? `, ${String(contornos.mmPorPx).replace('.', ',')} mm por pixel` : ''}`] : []),
    ];
    const eixos = vista ? textoDosEixos(vista) : null;
    const comRegiao = parte && contornos?.regioes?.[parte]?.contornoMm;
    return [`\`${imagem}\`, ${papel}${f.papeis[imagem].motivo ? ` (${f.papeis[imagem].motivo})` : ''}: ${itens.join('; ')}${eixos ? `; ${eixos}` : ''}`,
      ...(contornos && parte ? [comRegiao ? `o contorno de \`${parte}\` em \`${imagem}\`: \`regioes.${parte}.contornoMm\`, em milímetro` : `\`${imagem}\` não tem contorno de \`${parte}\`; tem de ${Object.keys(contornos.regioes ?? {}).join(', ') || 'nenhuma parte'}`] : []),
      ...(contornos && dirname(f.pastaDasReferencias) === u.pasta && !vistaDoContorno(`${imagem}.contornos.json`) ? [`a medida não compara os contornos de \`${imagem}\`: o nome não começa por frontal, lateral ou superior`] : [])];
  }));
  const outras = u.plano.referencias.filter((r) => !jaListada(f, r));
  if (!linhas.length) return { texto: null, outras };
  const temMedida = nomes.some((n) => PRANCHA.test(n) || n.endsWith('.contornos.json'));
  const abre = `As imagens, em \`${relative(f.raiz, f.pastaDasReferencias).split(sep).join('/')}/\`, a principal primeiro.${temMedida ? ' Os números saem da prancha e dos contornos, em milímetro, e não da leitura solta da imagem.' : ''}${f.montagem ? ' Eles são do objeto inteiro, na origem dele, e a medida desta peça não os compara.' : ''}`;
  return { texto: `${abre}\n\n${linhas.map((l) => `- ${l}`).join('\n')}`, outras };
}
