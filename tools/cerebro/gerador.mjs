/* gerador.mjs — a peça que sai de um gerador pronto, que é uma família de `procedural/familias/`.
 *
 * `deGerador` diz se a peça segue o caminho curto, em que o aceite da pessoa é um só e vem depois da imagem. O `PLANO` tem de declarar em
 * `familiaProcedural` uma família registrada, a receita tem de importar as famílias, e a primeira técnica de toda parte tem de ser `familia`: a
 * peça com uma parte feita à mão pede o aceite do alinhamento, como a feita do zero. O objeto de várias peças também o pede, porque o gerador
 * não responde como elas se juntam; e a peça que já tem esse aceite segue as regras de sempre.
 *
 * `linhasDoGerador` escreve na ficha as formas e as faixas do contrato da família. O registro só se carrega quando a peça cita uma família. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/* As medidas que a ficha mostra: de nome de dimensão, em milímetro, as maiores no padrão da família. As outras se pedem por `npm run familia -- ver`. */
const MEDIDAS_NA_FICHA = 3;
const DIMENSAO = /^(altura|comprimento|diametro|distancia|envergadura|largura|profundidade)/;
/* A família de muitas formas sai só com os nomes, para a ficha caber no teto dela. */
const TETO_DAS_DESCRICOES = 1500;

/** O contrato da família de nome `id`, ou a recusa com os que existem. */
export async function contratoDaFamilia(id) {
  const { FAMILIAS } = await import('../../procedural/familias/index.js');
  const achada = FAMILIAS.find((f) => f.contrato.id === id);
  if (!achada) throw new Error(`--familia recebeu '${id}'; esperado um de: ${FAMILIAS.map((f) => f.contrato.id).join(', ')}. Se nenhum faz o objeto, peça a ficha sem --familia.`);
  return achada.contrato;
}

/** O contrato do gerador de que a peça sai, ou null quando ela não segue o caminho curto. Enquanto o `PLANO` está incompleto, vale a família escrita na receita: a regra 2 segura a peça. */
export async function geradorDaPeca(f) {
  const [u] = f.unidades;
  if (!u?.receita || f.unidades.length !== 1 || f.montagem || f.pecasEmPartes || f.alinhamento.aceite) return null;
  const texto = readFileSync(u.receita, 'utf8');
  const id = u.plano ? u.plano.familiaProcedural : /^\s*familiaProcedural:\s*['"]([a-z0-9-]+)['"]/m.exec(texto)?.[1];
  if (!id) return null;
  if (u.plano && (!/^import\b[^;]*\/familias\/index\.js['"]/m.test(texto) || u.plano.partes.some((p) => p.tecnicas && p.tecnicas[0] !== 'familia'))) return null;
  return contratoDaFamilia(id).catch(() => null);
}

/** O que falta escrever na peça de gerador além do `PLANO`: o pedido da pessoa. */
export function faltaDoPedido(f) {
  const alvo = join(f.pasta, 'referencias/alvo.md');
  return existsSync(alvo) && readFileSync(alvo, 'utf8').trim() ? [] : ['o pedido da pessoa, com as palavras dela, em referencias/alvo.md'];
}

/** O gerador na ficha: as formas prontas, as escolhas e as faixas das medidas principais, lidas do contrato. A escolha de uma opção só não é escolha. */
export function linhasDoGerador(c) {
  const parametros = Object.entries(c.parametros);
  const perfis = Object.entries(c.perfis ?? {});
  const descritas = perfis.map(([nome, { descricao }]) => `${nome} (${descricao})`).join('; ');
  const formas = Buffer.byteLength(descritas) > TETO_DAS_DESCRICOES ? perfis.map(([nome]) => nome).join(', ') : descritas;
  const medidas = parametros.filter(([nome, p]) => p.unidade === 'mm' && DIMENSAO.test(nome)).sort(([, a], [, b]) => b.padrao - a.padrao).slice(0, MEDIDAS_NA_FICHA);
  const escolhas = parametros.filter(([, p]) => p.tipo === 'escolha' && p.opcoes.length > 1);
  return [
    `gerador: \`${c.id}\``,
    `formas prontas, em \`perfil\`: ${formas || 'nenhuma; os parâmetros dizem tudo'}`,
    ...(escolhas.length ? [`escolhas, com a padrão primeiro: ${escolhas.map(([nome, p]) => `${nome} (${[p.padrao, ...p.opcoes.filter((o) => o !== p.padrao)].join(', ')})`).join('; ')}`] : []),
    `medidas principais, em mm: ${medidas.map(([nome, p]) => `${nome} de ${p.minimo} a ${p.maximo}`).join('; ')}`,
  ];
}
