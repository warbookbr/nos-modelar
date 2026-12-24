/* ler-cena.js — lê e confere a cena declarada em JSON, e devolve as peças já postas no mundo e as regras com os nomes resolvidos.
 *
 * Tudo o que a declaração erra é recusado com o campo, o recebido e o conserto: campo desconhecido, nome que não é peça nem grupo, giro que não
 * é um número. Nome que não corresponde a nada faria a regra medir zero peças e aprovar, e por isso não passa. O formato está escrito em
 * `docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/README.md`. */
import { TOLERANCIA_DE_ENCOSTO_DA_PECA } from '../contato-de-solidos.js';
import { MINIMO_DO_MOTIVO } from '../contatos-da-peca.js';
import { porCaixa } from './geometria.js';

export const FORMATO = 'mecanifica.cena-declarada';
export const VERSAO = 1;
/** As tolerâncias de quem não declara outra: `encosto` em metro (encostar não é cruzar), `mesmoPlano` em metro, `areaComum` em metro quadrado e `apoio` em metro. */
export const TOLERANCIAS = Object.freeze({ encosto: TOLERANCIA_DE_ENCOSTO_DA_PECA, mesmoPlano: 0.005, areaComum: 1e-4, apoio: 0.005 });

export class ErroCenaDeclarada extends Error {}

const recusar = (campo, recebido, esperado) => {
  throw new ErroCenaDeclarada(`cena declarada, ${campo}: recebido ${recebido === undefined ? 'nada' : JSON.stringify(recebido)?.slice(0, 120)}; esperado ${esperado}.`);
};
const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const ehTexto = (v) => typeof v === 'string' && v.trim() !== '';
const ehLista = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);

function campos(dado, onde, aceitos) {
  if (!ehObjeto(dado)) recusar(onde, dado, 'um objeto');
  for (const chave of Object.keys(dado)) if (!aceitos.includes(chave)) recusar(`${onde}.${chave}`, dado[chave], `só os campos ${aceitos.join(', ')}`);
}
const lista = (v, onde) => { if (v === undefined) return []; if (!Array.isArray(v)) recusar(onde, v, 'uma lista'); return v; };
const numero = (v, onde, padrao, { minimo = -Infinity, maximo = Infinity } = {}) => {
  if (v === undefined && padrao !== undefined) return padrao;
  if (!Number.isFinite(v) || v < minimo || v > maximo) recusar(onde, v, `um número${minimo > -Infinity ? ` de ${minimo}` : ''}${maximo < Infinity ? ` a ${maximo}` : minimo > -Infinity ? ' para cima' : ''}`);
  return v;
};
const pontos = (v, n, onde, texto) => { if (!ehLista(v, n)) recusar(onde, v, texto); return v; };
const giroEmY = (v, onde) => { if (v !== undefined && !Number.isFinite(v)) recusar(onde, v, 'um número, o giro em y em graus (qualquer ângulo; o giro em torno de x ou z não é lido: gire a peça antes de exportar)'); return v ?? 0; };

function lerPeca(dado, i, caixaDoArquivo) {
  const onde = `pecas[${i}]`;
  campos(dado, onde, ['id', 'grupos', 'glb', 'caixa', 'posicao', 'giro', 'topoDoPiso']);
  if (!ehTexto(dado.id)) recusar(`${onde}.id`, dado.id, 'um texto');
  const aqui = `peça '${dado.id}'`;
  const grupos = lista(dado.grupos, `${aqui}.grupos`);
  grupos.forEach((g) => { if (!ehTexto(g)) recusar(`${aqui}.grupos`, g, 'uma lista de textos'); });
  if ((dado.glb === undefined) === (dado.caixa === undefined)) recusar(aqui, { glb: dado.glb, caixa: dado.caixa }, "um dos dois, 'glb' (o caminho do arquivo) ou 'caixa' ({ min, max } em metro)");
  let caixa = dado.caixa;
  if (dado.glb !== undefined) {
    if (!ehTexto(dado.glb)) recusar(`${aqui}.glb`, dado.glb, 'o caminho de um arquivo .glb');
    if (typeof caixaDoArquivo !== 'function') recusar(`${aqui}.glb`, dado.glb, "uma 'caixa', porque quem chamou não deu a leitura de arquivo (use tools/modelar/conferir-cena.mjs)");
    caixa = caixaDoArquivo(dado.glb);
  } else campos(caixa, `${aqui}.caixa`, ['min', 'max']);
  for (const lado of ['min', 'max']) pontos(caixa[lado], 3, `${aqui}.caixa.${lado}`, '[x, y, z] em metro');
  if (caixa.min.some((v, e) => v > caixa.max[e])) recusar(`${aqui}.caixa`, caixa, 'min menor que max nos três eixos');
  const posicao = pontos(dado.posicao, 3, `${aqui}.posicao`, '[x, y, z] em metro');
  const topo = dado.topoDoPiso === undefined ? null : posicao[1] + numero(dado.topoDoPiso, `${aqui}.topoDoPiso`);
  return { id: dado.id, grupos: [...grupos], topoDoPiso: topo, caixa: porCaixa(caixa, posicao, giroEmY(dado.giro, `${aqui}.giro`)), origemY: posicao[1] };
}

/* de uma lista de nomes (id de peça ou grupo) às peças, na ordem da declaração */
function seletor(pecas) {
  const ids = new Set(pecas.map((p) => p.id)); const grupos = new Set(pecas.flatMap((p) => p.grupos));
  const combina = (nome) => (p) => p.id === nome || p.grupos.includes(nome);
  const conferir = (nome, onde) => {
    if (!ids.has(nome) && !grupos.has(nome)) recusar(onde, nome, `o id de uma peça ou um grupo da cena (grupos: ${[...grupos].sort().join(', ') || 'nenhum'})`);
    return combina(nome);
  };
  const escolher = (nomes, onde, padrao) => {
    if (nomes === undefined && padrao) return padrao;
    if (!Array.isArray(nomes) || nomes.length === 0) recusar(onde, nomes, 'uma lista não vazia de ids de peça ou grupos');
    const testes = nomes.map((n) => conferir(n, onde));
    return pecas.filter((p) => testes.some((t) => t(p)));
  };
  return { conferir, escolher };
}

const REGRAS = ['tela', 'faixas', 'apoios', 'cruzamentos'];

/** `caixaDoArquivo(caminho)` devolve a caixa `{ min, max }` de um GLB; sem ela, só vale a peça por `caixa`. */
export function lerCena(dado, { caixaDoArquivo } = {}) {
  campos(dado, 'raiz', ['formato', 'versao', 'nota', 'camera', 'tolerancias', 'pecas', ...REGRAS]);
  if (dado.formato !== FORMATO || dado.versao !== VERSAO) recusar('formato e versao', { formato: dado.formato, versao: dado.versao }, `"formato": "${FORMATO}", "versao": ${VERSAO}`);
  campos(dado.tolerancias ?? {}, 'tolerancias', Object.keys(TOLERANCIAS));
  const tolerancias = Object.fromEntries(Object.entries(TOLERANCIAS).map(([k, v]) => [k, numero(dado.tolerancias?.[k], `tolerancias.${k}`, v, { minimo: 0 })]));
  const pecas = lista(dado.pecas, 'pecas').map((p, i) => lerPeca(p, i, caixaDoArquivo));
  if (pecas.length === 0) recusar('pecas', dado.pecas, 'uma lista com ao menos uma peça');
  const vistos = new Set();
  for (const { id } of pecas) { if (vistos.has(id)) recusar('pecas', id, 'um id por peça, sem repetir'); vistos.add(id); }
  for (const p of pecas) for (const g of p.grupos) if (vistos.has(g)) recusar(`peça '${p.id}'.grupos`, g, 'um grupo com nome diferente do id de toda peça');
  const { conferir, escolher } = seletor(pecas);
  const menos = (escolhidas, exceto, onde) => {
    if (exceto === undefined) return escolhidas;
    const fora = new Set(escolher(exceto, onde));
    return escolhidas.filter((p) => !fora.has(p));
  };
  const nomeDaRegra = (r, onde) => { if (r.nome !== undefined && !ehTexto(r.nome)) recusar(`${onde}.nome`, r.nome, 'um texto'); return r.nome ?? onde; };

  let camera = null;
  if (dado.camera !== undefined) {
    campos(dado.camera, 'camera', ['elevacao', 'azimute']);
    camera = { elevacao: numero(dado.camera.elevacao, 'camera.elevacao', undefined, { minimo: 0, maximo: 90 }), azimute: numero(dado.camera.azimute, 'camera.azimute') };
  }
  const tela = lista(dado.tela, 'tela').map((r, i) => {
    const onde = `tela[${i}]`;
    campos(r, onde, ['nome', 'cobre', 'alvos', 'exceto', 'fracaoMaxima', 'fracaoDe', 'qualquerOrdem']);
    if (camera === null) recusar('camera', undefined, "{ \"elevacao\", \"azimute\" } em graus, porque a cena declara regra em 'tela'");
    if (r.qualquerOrdem !== undefined && typeof r.qualquerOrdem !== 'boolean') recusar(`${onde}.qualquerOrdem`, r.qualquerOrdem, 'true ou false');
    if (![undefined, 'alvo', 'cobre'].includes(r.fracaoDe)) recusar(`${onde}.fracaoDe`, r.fracaoDe, "'alvo' (quanto da peça de trás some, o padrão) ou 'cobre' (quanto da peça da frente está sobre a outra)");
    return {
      nome: nomeDaRegra(r, onde), cobre: escolher(r.cobre, `${onde}.cobre`), alvos: menos(escolher(r.alvos, `${onde}.alvos`), r.exceto, `${onde}.exceto`),
      fracaoMaxima: numero(r.fracaoMaxima, `${onde}.fracaoMaxima`, 0, { minimo: 0, maximo: 1 }), fracaoDe: r.fracaoDe ?? 'alvo', qualquerOrdem: r.qualquerOrdem === true,
    };
  });
  const faixas = lista(dado.faixas, 'faixas').map((r, i) => {
    const onde = `faixas[${i}]`;
    campos(r, onde, ['nome', 'centro', 'tamanho', 'giro', 'altura', 'impede', 'exceto']);
    if (!ehTexto(r.nome)) recusar(`${onde}.nome`, r.nome, 'o nome da faixa, que a mensagem diz');
    const [x, z] = pontos(r.centro, 2, `${onde}.centro`, '[x, z] em metro');
    const [larg, prof] = pontos(r.tamanho, 2, `${onde}.tamanho`, '[em x, em z] em metro, antes do giro');
    if (!(larg > 0 && prof > 0)) recusar(`${onde}.tamanho`, r.tamanho, 'os dois maiores que zero');
    const altura = r.altura === undefined ? null : pontos(r.altura, 2, `${onde}.altura`, '[de, até] em metro');
    if (altura && !(altura[0] < altura[1])) recusar(`${onde}.altura`, altura, 'o primeiro menor que o segundo');
    const [y0, y1] = altura ?? [0, 0];
    return {
      nome: r.nome, altura, impede: menos(escolher(r.impede, `${onde}.impede`, pecas), r.exceto, `${onde}.exceto`),
      caixa: porCaixa({ min: [-larg / 2, y0, -prof / 2], max: [larg / 2, y1, prof / 2] }, [x, 0, z], giroEmY(r.giro, `${onde}.giro`)),
    };
  });
  const uma = (nome, onde) => pecas.find((p) => p.id === nome) ?? recusar(onde, nome, 'o id de uma peça da cena');
  const apoios = lista(dado.apoios, 'apoios').map((r, i) => {
    const onde = `apoios[${i}]`;
    campos(r, onde, ['peca', 'sobre', 'altura']);
    const peca = uma(r.peca, `${onde}.peca`);
    if (r.sobre === undefined) return { peca, sobre: null, altura: numero(r.altura, `${onde}.altura`) };
    const sobre = uma(r.sobre, `${onde}.sobre`);
    if (sobre === peca) recusar(`${onde}.sobre`, r.sobre, 'uma peça diferente da que se apoia');
    return { peca, sobre, altura: r.altura === undefined ? sobre.caixa.y[1] : sobre.origemY + numero(r.altura, `${onde}.altura`) };
  });
  const cruzamentos = lista(dado.cruzamentos, 'cruzamentos').map((r, i) => {
    const onde = `cruzamentos[${i}]`;
    campos(r, onde, ['nome', 'entre', 'com', 'exceto', 'vista', 'acusa', 'esperados']);
    const [vista, acusa] = [r.vista ?? 'volume', r.acusa ?? 'cruzar'];
    if (!['volume', 'pegada'].includes(vista)) recusar(`${onde}.vista`, vista, "'volume' (com a altura) ou 'pegada' (sem a altura)");
    if (!['cruzar', 'conter'].includes(acusa)) recusar(`${onde}.acusa`, acusa, "'cruzar' (qualquer parte entra) ou 'conter' (só a peça de 'entre' inteira dentro da de 'com')");
    const entre = menos(escolher(r.entre, `${onde}.entre`, pecas), r.exceto, `${onde}.exceto`);
    const com = r.com === undefined ? null : menos(escolher(r.com, `${onde}.com`), r.exceto, `${onde}.exceto`);
    if (acusa === 'conter' && com === null) recusar(`${onde}.com`, undefined, "a lista das peças que não podem conter as de 'entre'");
    const esperados = lista(r.esperados, `${onde}.esperados`).map((e, j) => {
      const aqui = `${onde}.esperados[${j}]`;
      campos(e, aqui, ['par', 'motivo']);
      if (!Array.isArray(e.par) || e.par.length !== 2) recusar(`${aqui}.par`, e.par, 'dois nomes, cada um id de peça ou grupo');
      if (!ehTexto(e.motivo) || e.motivo.trim().length < MINIMO_DO_MOTIVO) recusar(`${aqui}.motivo`, e.motivo, `por que as duas peças se cruzam, com ao menos ${MINIMO_DO_MOTIVO} caracteres`);
      const [a, b] = e.par.map((n) => conferir(n, `${aqui}.par`));
      return { par: e.par, motivo: e.motivo, combina: (p, q) => (a(p) && b(q)) || (a(q) && b(p)) };
    });
    return { nome: nomeDaRegra(r, onde), entre, com, vista, acusa, esperados };
  });
  return { camera, tolerancias, pecas, tela, faixas, apoios, cruzamentos };
}
