/* imagens.mjs — as imagens de referência de um objeto, para a regra 2 do lugar e para a ficha do modelador. A regra 4 mora em `referencia.mjs`.
 *
 * O papel de cada imagem vem de `papeis.json`: a `principal` vira prancha, a de `apoio` completa e a `substituida` não se usa. Só lê os
 * arquivos da pasta das referências; quem decide o lugar é `lugar.mjs`. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { textoDosEixos, vistaDoNome } from '../modelar/comparar-contornos.mjs';
import { vistaDoContorno } from '../modelar/contorno-da-peca.mjs';
import { acaoDaSerie, SERIES } from './referencia.mjs';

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

/** As imagens de apoio que não dizem se dão medida. Com medida, a regra 4 cobra o contorno delas; calada, a medida que só elas mostram chegaria ao modelador sem escala. */
export const apoiosSemMede = (f) => Object.keys(f.papeis).filter((i) => f.papeis[i].papel === 'apoio' && f.papeis[i].mede === undefined);

/** O papel de cada imagem, para a pessoa o aceitar e quem desenha as opções achar a imagem. Sem `principal` nenhuma vira prancha, e isso se diz. */
export function linhasDosPapeis(f) {
  const imagens = Object.entries(f.papeis);
  if (!imagens.length) return [];
  const nomes = arquivosDasReferencias(f);
  return [...imagens.map(([imagem, p]) => `imagem \`${nomes.find((n) => ehImagem(n) && semExtensao(n) === imagem) ?? imagem}\`: ${p.papel}${p.mede?.length ? `, mede ${p.mede.join(', ')}` : ''}${nomes.includes(`${imagem}.contornos.json`) ? `; contornos em \`${imagem}.contornos.json\`` : ''}`),
    ...(imagens.some(([, p]) => p.papel === 'principal') ? [] : ['nenhuma imagem é `principal`: nenhuma vira prancha'])];
}

/** Quem fechou o contorno e a prancha de cada imagem em uso, para o fechamento simulado ou por aceite não se ler como nota do crítico. O registro antigo não diz quem julgou. */
export function fechamentosDasReferencias(f) {
  const nomes = arquivosDasReferencias(f);
  return Object.keys(f.papeis).filter((i) => f.papeis[i].papel !== 'substituida').flatMap((imagem) => Object.values(SERIES).filter((s) => nomes.includes(`${imagem}.${s.rodadas}`)).flatMap((s) => {
    const d = acaoDaSerie(join(f.pastaDasReferencias, imagem), s);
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
