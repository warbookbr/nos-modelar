/* ficha.js — `modelar.humanoide@2`: a pessoa como dados, em medidas e sem saber que gerador a faz. A pessoa é uma ficha só, com os níveis de detalhe dentro.
 *
 *   { formato, id, titulo, semente, idade, estilo, camadas, niveis, migracao }
 *   idade     { anos, origem }: obrigatória, sem valor suposto. `origem` diz quem a escolheu. Ficha sem idade não vale em lugar nenhum
 *   estilo    muda medidas e cores. Nível é outra escolha: muda malha, ossos e imagem
 *   camadas   as sete abaixo, cada uma com a `versao` dela
 *     porte       alturaNominal (a classe do esqueleto), esqueletoSha256, altura (do chão ao topo do crânio, sem cabelo, medida) e as proporções, em mm
 *     compleicao  por região, `{ superficie, mm }`: a meia largura no lugar de `ONDE_SE_MEDE`, medida na 'pele' ou na 'roupa-pintada'. Uma não se lê como a outra
 *     roupa       as peças na ordem de vestir, a primeira por baixo. `pintada` é roupa que é zona e volume do próprio corpo, e diz o que `cobre`; a de fora
 *                 entra por `{ ref, sha256 }`, o que ela é não é deste formato e ela não conta como cobertura
 *     estado      condicao 'vivo' ou 'zumbi'; o resto é do gerador. Na versão 2 pode levar `mao`, a mão de dedos; sem ela, o gerador usa a viva
 *     cabeca, cabelo, pintura   o conteúdo é do gerador, que o confere campo a campo
 *   niveis    por nível que a pessoa tem: { forma, sha256, aprovacao }. `sha256` é { malha: { perto, longe, rigido, rigido-longe }, cores, imagem } ou nulo;
 *             `forma` é o que a pessoa julgou; julgada, `aprovacao` é { id, forma, origem }, presa ao id da ficha e ao sha256 da forma daquele nível. `sha256.repouso` é a forma
 *             parada, sem os pesos, e `aprovacao.aceites` o que a pessoa aceitou mudar no movimento com ela igual (`{ texto, data, de, para }`,
 *             nucleo/aceite.js). O selo `aprovacao.forma` cobre as malhas, as cores, a imagem e o repouso
 *   migracao  nula, ou { de, saida }: o sha256 da ficha antiga e o do que a migração escreveu, para saber se alguém a editou
 *
 * Menor de 18 anos: só vivo, sem ferida, sangue nem detalhe de estado, e com roupa que cubra tronco, quadril e pernas. A regra é de lista do que pode: o que
 * não está nela é recusado.
 *
 * Como o formato evolui: campo novo numa camada sobe a versão dela, e o leitor continua aceitando as anteriores (`LEITORES`); versão futura é recusada. Os
 * trechos da roupa e o estado ainda citam tubo e anel de um gerador; a troca por lugar nomeado é uma versão seguinte dessas camadas, no plano da roupa. */
import { defeitoDosAceites } from '../nucleo/aceite.js';
import { sha256Hex } from '../nucleo/sha256.js';
import { ErroDoContrato, ehObjeto } from './contrato.js';
import { FORMATO_DO_LUGAR } from './lugar.js';

export const FORMATO_DA_FICHA = 'modelar.humanoide@2';
export const CAMADAS_DA_FICHA = Object.freeze(['porte', 'compleicao', 'cabeca', 'cabelo', 'roupa', 'estado', 'pintura']);
export const FORMAS_JULGADAS = Object.freeze(['sem-aprovacao', 'escolhida', 'aprovada']);
export const ESTILOS = Object.freeze(['natural', 'heroico', 'cartoon']);
export const NIVEIS = Object.freeze(['minimo', 'low-poly', 'medio', 'alto', 'realista']);
export const VERSOES_DA_MALHA = Object.freeze(['perto', 'longe', 'rigido', 'rigido-longe']);
export const ORIGENS_DA_IDADE = Object.freeze(['declarada-pela-pessoa', 'escolhida-por-nos']);
export const SUPERFICIES_DA_MEDIDA = Object.freeze(['pele', 'roupa-pintada']);
export const PARTES_COBERTAS = Object.freeze(['tronco', 'quadril', 'pernas', 'bracos', 'pes']);
export const MAIORIDADE = 18;

/* cada proporção, com a fração da altura em que um corpo humano cabe, da criança ao adulto de 1,95 m */
const PROPORCOES = Object.freeze({
  alturaDaBacia: [0.40, 0.60], tronco: [0.24, 0.40], pescoco: [0.025, 0.09], cabeca: [0.08, 0.22], larguraDosOmbros: [0.14, 0.30], distanciaEntreQuadris: [0.07, 0.16],
  braco: [0.12, 0.22], antebraco: [0.10, 0.20], mao: [0.06, 0.13], coxa: [0.18, 0.30], canela: [0.17, 0.30], tornozelo: [0.025, 0.07], pe: [0.11, 0.19],
});
export const MEDIDAS_DO_PORTE = Object.freeze(Object.keys(PROPORCOES));

/* onde se mede cada região: o lugar no lado (volta 90), e a meia largura de referência em milésimos da altura */
const regiao = (osso, em, referencia) => ({ osso, em, referencia });
const REGIOES = Object.freeze({
  bacia: regiao('quadril', -0.42, 90), barriga: regiao('lombar', 0.14, 82), peito: regiao('torax', 0.5, 89), pescoco: regiao('pescoco', 0.18, 41),
  ombro: regiao('braco.E', 0.27, 30), braco: regiao('braco.E', 0.505, 24), cotovelo: regiao('braco.E', 0.95, 21), antebraco: regiao('antebraco.E', 0.2, 23), mao: regiao('mao.E', 0.05, 12),
  polegar: regiao('mao.E', 0.3, 8), 'coxa-alta': regiao('coxa.E', 0.32, 42), coxa: regiao('coxa.E', 0.6, 39), joelho: regiao('coxa.E', 0.953, 32), panturrilha: regiao('canela.E', 0.36, 31),
  canela: regiao('canela.E', 0.93, 29), tornozelo: regiao('canela.E', 0.935, 21), pe: regiao('pe.E', 0.68, 28),
});
export const REGIOES_DA_FICHA = Object.freeze(Object.keys(REGIOES));
/* de quanto a quanto da referência: magro e de pele, até forte e vestido; a largura inteira no lugar da meia fica fora */
const FOLGA_DA_LARGURA = Object.freeze([0.55, 1.8]);
export const ONDE_SE_MEDE = Object.freeze(Object.fromEntries(Object.entries(REGIOES).map(([r, q]) => [r, Object.freeze({ formato: FORMATO_DO_LUGAR, nome: `largura-d-${r}`, osso: q.osso, em: q.em, volta: 90, mergulho: 0 })])));

const SHA = /^sha256:[0-9a-f]{64}$/;
const ROTULO = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RESERVADO = /^(con|prn|aux|nul|com\d|lpt\d)$/;

const nao = (camada, campo, valor, motivo) => { throw new ErroDoContrato(camada, campo, valor, motivo); };
const campos = (camada, dado, lista, prefixo = '') => {
  if (!ehObjeto(dado)) nao(camada, prefixo.replace(/\.$/, '') || 'a camada', dado, 'não é um objeto');
  for (const k of Object.keys(dado)) if (!lista.includes(k)) nao(camada, `${prefixo}${k}`, dado[k], `o campo não existe; existem: ${lista.join(', ')}`);
  for (const k of lista) if (!Object.hasOwn(dado, k)) nao(camada, `${prefixo}${k}`, undefined, 'o campo falta');
};
const umDe = (camada, campo, v, lista) => { if (!lista.includes(v)) nao(camada, campo, v, `use um de ${lista.join(', ')}`); };
const faixa = (camada, campo, v, de, ate) => { if (!Number.isFinite(v) || v < de || v > ate) nao(camada, campo, v, `é um número de ${de} a ${ate} mm`); };
const texto = (camada, campo, v) => { if (typeof v !== 'string' || !v) nao(camada, campo, v, 'é um texto'); };
const inteiro = (camada, campo, v, de, ate) => { if (!Number.isInteger(v) || v < de || v > ate) nao(camada, campo, v, `é um inteiro de ${de} a ${ate}`); };
const sha = (camada, campo, v) => { if (typeof v !== 'string' || !SHA.test(v)) nao(camada, campo, v, 'não é um sha256'); };
/* a mão de dedos: os campos e a forma deles. As faixas são do gerador, que as confere */
const MAO = { palma: ['grossa', 'larga'], dedos: ['indicador', 'medio', 'anelar', 'minimo'], soltos: ['junta', 'afunila', 'ponta', 'nos'], pares: ['raiz', 'meio', 'junta', 'fim'] };
function maoDeDedos(m) {
  const num = (campo, v) => { if (!Number.isFinite(v)) nao('estado', `mao.${campo}`, v, 'não é um número'); }; const lista = (campo, v, n) => { if (!Array.isArray(v) || v.length !== n) nao('estado', `mao.${campo}`, v, `é uma lista de ${n} números`); v.forEach((x, k) => num(`${campo}[${k}]`, x)); };
  campos('estado', m, ['palma', ...MAO.soltos, 'dedos', 'polegar'], 'mao.'); campos('estado', m.palma, MAO.palma, 'mao.palma.'); campos('estado', m.dedos, MAO.dedos, 'mao.dedos.'); campos('estado', m.polegar, ['ponta', ...MAO.pares, 'dobra'], 'mao.polegar.');
  for (const k of MAO.soltos) num(k, m[k]); for (const k of MAO.palma) num(`palma.${k}`, m.palma[k]);
  for (const d of MAO.dedos) { campos('estado', m.dedos[d], ['longo', 'largo', 'abre', 'dobra'], `mao.dedos.${d}.`); for (const k of ['longo', 'largo', 'abre']) num(`dedos.${d}.${k}`, m.dedos[d][k]); lista(`dedos.${d}.dobra`, m.dedos[d].dobra, 3); }
  lista('polegar.ponta', m.polegar.ponta, 3); for (const k of MAO.pares) lista(`polegar.${k}`, m.polegar[k], 2); num('polegar.dobra', m.polegar.dobra);
}
/* dado puro, o que volta igual do JSON: sem -0, sem Map nem classe, sem chave com nome de protótipo */
function puro(campo, v) {
  if (v === null || typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v) && !Object.is(v, -0))) return;
  if (Array.isArray(v)) { for (let k = 0; k < v.length; k += 1) puro(`${campo}[${k}]`, v[k]); return; }
  if (!ehObjeto(v) || ![Object.prototype, null].includes(Object.getPrototypeOf(v))) nao('ficha', campo, v, 'não é um valor que se grava');
  for (const k of Object.keys(v)) { if (k in Object.prototype || k === 'prototype') nao('ficha', `${campo}.${k}`, k, 'o nome é reservado'); puro(campo ? `${campo}.${k}` : k, v[k]); }
}

/* a conferência de cada camada, por versão: versão nova entra ao lado, e a anterior continua */
export const LEITORES = Object.freeze({
  porte: { 1(d) {
    campos('porte', d, ['versao', 'alturaNominal', 'esqueletoSha256', 'altura', 'medidas']); faixa('porte', 'alturaNominal', d.alturaNominal, 800, 2500); sha('porte', 'esqueletoSha256', d.esqueletoSha256);
    faixa('porte', 'altura', d.altura, 800, 2500); const h = d.altura; const m = d.medidas;
    if (Math.abs(d.alturaNominal - h) > 0.06 * h) nao('porte', 'alturaNominal', d.alturaNominal, `difere mais de 6% da altura medida, ${h}`);
    campos('porte', m, MEDIDAS_DO_PORTE, 'medidas.');
    for (const [k, [de, ate]] of Object.entries(PROPORCOES)) faixa('porte', `medidas.${k}`, m[k], Math.round(de * h), Math.round(ate * h));
    const soma = (lista, total, campo) => { const s = lista.reduce((a, k) => a + m[k], 0); if (Math.abs(s - total) > 0.03 * total) nao('porte', `medidas.${campo}`, m[campo], `${lista.join(' + ')} dá ${Math.round(s)} mm e devia dar ${Math.round(total)} (tolerância de 3%)`); };
    if (m.coxa + m.canela >= m.alturaDaBacia) nao('porte', 'medidas.coxa', m.coxa, 'coxa e canela juntas passam da altura da bacia');
    soma(['coxa', 'canela', 'tornozelo'], m.alturaDaBacia, 'alturaDaBacia'); soma(['alturaDaBacia', 'tronco', 'pescoco', 'cabeca'], h, 'tronco');
    for (const [a, b, de, ate] of [['braco', 'antebraco', 0.8, 1.6], ['coxa', 'canela', 0.75, 1.35]]) if (!(m[a] / m[b] >= de && m[a] / m[b] <= ate)) nao('porte', `medidas.${a}`, m[a], `${a} sobre ${b} dá ${(m[a] / m[b]).toFixed(2)}; num corpo fica de ${de} a ${ate}`);
  } },
  compleicao: { 1(d, f) {
    campos('compleicao', d, ['versao', 'regioes']); campos('compleicao', d.regioes, REGIOES_DA_FICHA, 'regioes.');
    const h = f.camadas.porte.altura;
    for (const [r, q] of Object.entries(REGIOES)) {
      const x = d.regioes[r]; campos('compleicao', x, ['superficie', 'mm'], `regioes.${r}.`); umDe('compleicao', `regioes.${r}.superficie`, x.superficie, SUPERFICIES_DA_MEDIDA);
      faixa('compleicao', `regioes.${r}.mm`, x.mm, ...FOLGA_DA_LARGURA.map((k) => Math.round(k * q.referencia * h) / 1000));
    }
  } },
  cabeca: { 1() {} }, cabelo: { 1() {} }, pintura: { 1() {} },
  roupa: { 1(d) {
    campos('roupa', d, ['versao', 'pecas']); if (!Array.isArray(d.pecas)) nao('roupa', 'pecas', d.pecas, 'não é uma lista');
    const nomes = new Set();
    for (let k = 0; k < d.pecas.length; k += 1) {
      const p = d.pecas[k]; const em = `pecas[${k}]`; if (!ehObjeto(p)) nao('roupa', em, p, 'não é um objeto');
      let nome;
      if (Object.hasOwn(p, 'ref')) {
        campos('roupa', p, ['ref', 'sha256'], `${em}.`); nome = p.ref;
        if (typeof p.ref !== 'string' || !ROTULO.test(p.ref)) nao('roupa', `${em}.ref`, p.ref, 'é o nome da peça, em minúsculas, números e hífen');
        sha('roupa', `${em}.sha256`, p.sha256);
      } else {
        campos('roupa', p, ['modo', 'peca', 'zona', 'cobre', 'trechos'], `${em}.`); nome = p.peca; umDe('roupa', `${em}.modo`, p.modo, ['pintada']);
        texto('roupa', `${em}.peca`, p.peca); texto('roupa', `${em}.zona`, p.zona); if (p.zona === 'pele') nao('roupa', `${em}.zona`, p.zona, 'pele não é roupa');
        if (!Array.isArray(p.cobre)) nao('roupa', `${em}.cobre`, p.cobre, 'é a lista das partes cobertas'); p.cobre.forEach((x) => umDe('roupa', `${em}.cobre`, x, PARTES_COBERTAS));
        if (!Array.isArray(p.trechos) || !p.trechos.length) nao('roupa', `${em}.trechos`, p.trechos, 'é a lista dos trechos que a peça cobre');
        p.trechos.forEach((t, j) => { campos('roupa', t, Object.hasOwn(t ?? {}, 'ate') ? ['tubo', 'de', 'ate'] : ['tubo', 'de'], `${em}.trechos[${j}].`); for (const [c, x] of Object.entries(t)) texto('roupa', `${em}.trechos[${j}].${c}`, x); });
      }
      if (nomes.has(nome)) nao('roupa', em, nome, 'duas peças com o mesmo nome'); nomes.add(nome);
    }
  } },
  estado: {
    1(d) { umDe('estado', 'condicao', d.condicao, ['vivo', 'zumbi']); if (Object.hasOwn(d, 'mao')) nao('estado', 'mao', d.mao, 'é da versão 2 da camada; escreva versao 2'); },
    2(d) { umDe('estado', 'condicao', d.condicao, ['vivo', 'zumbi']); if (Object.hasOwn(d, 'mao')) maoDeDedos(d.mao); },
  },
});

const vazio = (v) => (Array.isArray(v) ? v.length === 0 : ehObjeto(v) ? Object.values(v).every(vazio) : false);
/* a proteção do menor é uma lista do que pode: fora dela, recusa */
function conferirMenor(f) {
  const diz = `a pessoa tem ${f.idade.anos} anos`; const { estado, pintura, roupa } = f.camadas;
  if (estado.condicao !== 'vivo') nao('estado', 'condicao', estado.condicao, `${diz}: só vivo; criança zumbi espera decisão da pessoa`);
  for (const [k, v] of Object.entries(estado)) if (!['versao', 'condicao'].includes(k) && !(k === 'nome' && v === 'vivo') && !vazio(v)) nao('estado', k, v, `${diz}: o estado não leva ferida, sangue nem outra mudança`);
  for (const [k, v] of Object.entries(pintura)) if (!['versao', 'cores'].includes(k)) nao('pintura', k, v, `${diz}: a pintura leva só as cores`);
  for (const zona of Object.keys(pintura.cores ?? {})) if (['ferida', 'osso'].includes(zona)) nao('pintura', `cores.${zona}`, pintura.cores[zona], `${diz}: sem ferida`);
  const coberto = new Set(roupa.pecas.flatMap((p) => p.cobre ?? []));
  const falta = ['tronco', 'quadril', 'pernas'].filter((x) => !coberto.has(x)); if (falta.length) nao('roupa', 'pecas', [...coberto], `${diz}: a roupa tem de cobrir ${falta.join(', ')}`);
}

/** O selo da forma de um nível, a que a aprovação se prende: as quatro malhas, as cores, a imagem e o repouso. A ficha de antes do `repouso` tem o selo de
 * então, das malhas e das cores, e continua válida; ao ganhar o repouso, ganha o selo inteiro. */
export const sha256DaForma = ({ malha, cores, imagem, repouso }) => {
  const de = (x) => VERSOES_DA_MALHA.map((v) => x[v]);
  return `sha256:${sha256Hex(JSON.stringify(repouso ? [de(malha), cores, imagem, de(repouso)] : [de(malha), cores]))}`;
};

function conferirNivel(f, nome, n) {
  const em = `niveis.${nome}`; campos('ficha', n, ['forma', 'sha256', 'aprovacao'], `${em}.`); umDe('ficha', `${em}.forma`, n.forma, FORMAS_JULGADAS);
  if (n.sha256 !== null) {
    campos('ficha', n.sha256, ['malha', 'cores', 'imagem', ...(Object.hasOwn(n.sha256 ?? {}, 'repouso') ? ['repouso'] : [])], `${em}.sha256.`);
    if (n.sha256.repouso !== undefined) { campos('ficha', n.sha256.repouso, VERSOES_DA_MALHA, `${em}.sha256.repouso.`); for (const v of VERSOES_DA_MALHA) sha('ficha', `${em}.sha256.repouso.${v}`, n.sha256.repouso[v]); } campos('ficha', n.sha256.malha, VERSOES_DA_MALHA, `${em}.sha256.malha.`);
    for (const v of VERSOES_DA_MALHA) sha('ficha', `${em}.sha256.malha.${v}`, n.sha256.malha[v]); sha('ficha', `${em}.sha256.cores`, n.sha256.cores); sha('ficha', `${em}.sha256.imagem`, n.sha256.imagem);
  }
  if (n.forma === 'sem-aprovacao') { if (n.aprovacao !== null) nao('ficha', `${em}.aprovacao`, n.aprovacao, 'sem aprovação não há registro'); return; }
  if (n.sha256 === null) nao('ficha', `${em}.forma`, n.forma, 'sem os sha256 não há forma julgada');
  campos('ficha', n.aprovacao, ['id', 'forma', 'origem', ...(Object.hasOwn(n.aprovacao ?? {}, 'aceites') ? ['aceites'] : [])], `${em}.aprovacao.`); texto('ficha', `${em}.aprovacao.origem`, n.aprovacao.origem);
  if (n.aprovacao.aceites !== undefined) { const defeito = defeitoDosAceites(n.aprovacao.aceites, n.sha256.malha); if (defeito) nao('ficha', `${em}.aprovacao.aceites`, n.aprovacao.aceites, defeito); }
  if (n.aprovacao.id !== f.id) nao('ficha', `${em}.aprovacao.id`, n.aprovacao.id, `a aprovação é de outra ficha, e esta é '${f.id}'`);
  if (n.aprovacao.forma !== sha256DaForma(n.sha256)) nao('ficha', `${em}.aprovacao.forma`, n.aprovacao.forma, 'a aprovação é de outra forma');
}

/** Confere a forma da ficha e a devolve; a primeira falha é recusada com a camada, o campo, o valor e o motivo. */
export function validarFicha(f, { leitores = LEITORES } = {}) {
  puro('', f);
  campos('ficha', f, ['formato', 'id', 'titulo', 'semente', 'idade', 'estilo', 'camadas', 'niveis', 'migracao']);
  umDe('ficha', 'formato', f.formato, [FORMATO_DA_FICHA]);
  if (typeof f.id !== 'string' || !ROTULO.test(f.id) || f.id.length > 64 || RESERVADO.test(f.id)) nao('ficha', 'id', f.id, 'use até 64 minúsculas, números e hífen, fora dos nomes reservados do Windows');
  texto('ficha', 'titulo', f.titulo); inteiro('ficha', 'semente', f.semente, 0, 4294967295);
  campos('ficha', f.idade, ['anos', 'origem'], 'idade.'); inteiro('ficha', 'idade.anos', f.idade.anos, 0, 120); umDe('ficha', 'idade.origem', f.idade.origem, ORIGENS_DA_IDADE);
  umDe('ficha', 'estilo', f.estilo, ESTILOS);
  campos('ficha', f.camadas, CAMADAS_DA_FICHA, 'camadas.');
  for (const c of CAMADAS_DA_FICHA) {
    const d = f.camadas[c]; if (!ehObjeto(d)) nao(c, 'a camada', d, 'não é um objeto');
    const dela = leitores[c]; if (!Object.hasOwn(dela, d.versao)) nao(c, 'versao', d.versao, d.versao > Math.max(...Object.keys(dela).map(Number)) ? 'a versão é futura' : `use ${Object.keys(dela).join(' ou ')}`);
    dela[d.versao](d, f);
  }
  if (f.idade.anos < MAIORIDADE) conferirMenor(f);
  if (!ehObjeto(f.niveis) || !Object.keys(f.niveis).length) nao('ficha', 'niveis', f.niveis, 'a pessoa tem pelo menos um nível');
  for (const [nome, n] of Object.entries(f.niveis)) { if (!NIVEIS.includes(nome)) nao('ficha', `niveis.${nome}`, nome, `use um de ${NIVEIS.join(', ')}`); conferirNivel(f, nome, n); }
  if (f.migracao !== null) { campos('ficha', f.migracao, ['de', 'saida'], 'migracao.'); sha('ficha', 'migracao.de', f.migracao.de); sha('ficha', 'migracao.saida', f.migracao.saida); }
  return f;
}
