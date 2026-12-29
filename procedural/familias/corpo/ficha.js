/* ficha.js — o personagem como dados, no formato `modelar.humanoide@1`: a ficha curta escolhe uma coisa em cada camada, `resolver` escreve todos os valores, e
   `montar` entrega o que o gerador consome, o perfil de `tubos.js` com o rosto de `cabeca.js` e as cores por zona. Campo desconhecido e valor fora de faixa são
   recusados com a camada e o campo. O estado só soma, multiplica e acrescenta, sobre qualquer pessoa. Ler um arquivo não gera malha. */
import { defeitoDosAceites } from '../../nucleo/aceite.js';
import { PADRAO, completar } from './cabeca.js';
import { corpoDoPerfil, corpoRigidoDoPerfil } from './cabeca-no-corpo.js';
import { CABECAS, CABELOS, COMPLEICOES, ESTADOS, FORMATO, PINTURAS, PORTES, ROUPAS, VERSAO } from './camadas.js';
import { AFASTA_DO_POLEGAR, DEGRAU_DA_COMPLEICAO, MAOS, PONTOS, REGIOES, VIZINHAS, corpoDeBase } from './corpo-de-base.js';
import { FERIDA, FERIDA_DO_CORPO } from './ferida.js';
import { ateOsRamos, baseComDedos } from './mao.js';
import { ficaComABoca } from './ombro.js';
import { defeitoDasOpcoes } from './tubos.js';

export { FORMATO };
/** `MIGRACOES[v]` leva a ficha da versão v à v + 1; a 1 é a primeira, e por isso não há nenhuma. */
export const MIGRACOES = Object.freeze({});
export const CAMADAS = Object.freeze(['porte', 'compleicao', 'cabeca', 'cabelo', 'roupa', 'estado', 'pintura']);
export class ErroDaFicha extends Error { constructor(m) { super(`ficha: ${m}`); this.name = 'ErroDaFicha'; } }
const nao = (m) => { throw new ErroDaFicha(m); };
const ehObjeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const quatroCasas = (c) => Math.round(Math.round(c * 1e7) / 1e3) / 1e4 + 0;

/* ---- a forma de cada campo ---- */
const n = (de, ate) => ({ tipo: 'numero', de, ate });
const i = (de, ate) => ({ tipo: 'inteiro', de, ate });
const texto = (diz, serve) => ({ tipo: 'texto', diz, serve: (v) => typeof v === 'string' && serve(v) });
const logico = { tipo: 'logico' };
const um = (...l) => texto(`um de ${l.join(', ')}`, (v) => l.includes(v));
const NOME = texto('um nome de letras, números, hífen e ponto', (v) => /^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(v));
/* o id é nome de arquivo: minúsculas, números e hífen, e nenhum dos nomes que o Windows reserva */
export const serveDeId = (v) => typeof v === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) && !/^(con|prn|aux|nul|com\d|lpt\d)$/.test(v);
const ID = texto('um nome de minúsculas, números e hífen', serveDeId);
const COR = texto('uma cor #RRGGBB', (v) => /^#[0-9A-F]{6}$/i.test(v));
const lista = (item, ...tamanhos) => ({ tipo: 'lista', item, tamanhos });
const obj = (campos, opcionais = []) => ({ tipo: 'objeto', campos, opcionais });
/* as chaves são livres dentro de `chaves`, e nenhuma é obrigatória */
const mapa = (chaves, valor) => obj(Object.fromEntries(chaves.map((k) => [k, typeof valor === 'function' ? valor(k) : valor])), chaves);
const ZONAS = ['pele', 'orbita', 'palpebra', 'orelha', 'olho', 'iris', 'labio', 'boca', 'dente', 'cabelo', 'mecha', 'camisa', 'calca', 'sapato', 'osso', 'ferida'];
const ZONA = um(...ZONAS);
const PARTES_DO_CABELO = Object.keys(PADRAO.cabelo.recorte);
/* a altura dos olhos conta do pivô do osso da cabeça, para a ficha não depender do porte */
const pivoDaCabeca = (porte) => PORTES[porte].esqueleto.ossos.find((o) => o.nome === 'cabeca').pivo[1] * 1000;
const ALTURA_DOS_OLHOS = quatroCasas(PADRAO.altura - pivoDaCabeca('1.80'));

const CABECA = {
  altura: n(40, 150), avanco: n(-10, 40),
  cranio: obj({ largura: n(135, 170), frente: n(80, 110), tras: n(80, 115), topo: n(90, 120) }),
  testa: obj({ altura: n(55, 95), recua: n(0, 30) }),
  supercilio: obj({ altura: n(10, 30), salta: n(0, 12), carrega: n(-8, 10), sobrancelha: i(0, 1) }),
  orbita: obj({ fundo: n(0, 16), largura: n(38, 60), altura: n(28, 52), cai: n(-4, 12) }),
  olho: obj({ afasta: n(26, 40), largura: n(26, 40), cima: n(0.2, 12), baixo: n(1, 10), inclina: n(-4, 5), globo: n(14, 24), fundo: n(-2, 8), iris: n(2, 10), olharLado: n(-6, 6), olharAlto: n(-5, 5) }),
  nariz: obj({ altura: n(34, 54), largura: n(24, 50), ponte: n(6, 22), salta: n(10, 30), corcova: n(-5, 6), arrebita: n(-8, 8) }),
  maca: obj({ salta: n(-4, 14), largura: n(110, 145), altura: n(18, 36) }),
  bochecha: obj({ funda: n(-6, 30) }),
  boca: obj({ altura: n(55, 75), largura: n(40, 70), abre: n(0.5, 25), canto: n(-8, 6), salta: n(-4, 6) }),
  labio: obj({ cima: n(3, 12), baixo: n(3, 14), salta: n(0, 6) }),
  mandibula: obj({ largura: n(95, 150), angulo: n(62, 90), gira: n(0, 22), cai: n(0, 16), avanca: n(-5, 30), desvia: n(-22, 22), torce: n(-16, 16) }),
  queixo: obj({ baixo: n(100, 130), largura: n(24, 55), salta: n(-8, 12) }),
  pescoco: obj({ largura: n(70, 135) }),
  papada: obj({ cheia: n(0, 20) }),
  orelha: obj({ altura: n(45, 75), abre: n(8, 28), lobulo: n(0, 16) }),
  dentes: obj({ cima: i(0, 10), baixo: i(0, 10), comprimento: n(4, 14), falhas: lista(texto('cima-1, baixo-2 e assim por diante', (v) => /^(cima|baixo)-\d+$/.test(v))) }),
  vinco: n(20, 80),
};
const CABELO = obj({ frente: n(0, 25), topo: n(0, 25), lado: n(0, 25), nuca: n(0, 25), avanca: n(-4, 8), tufos: n(0, 12), recorte: obj(Object.fromEntries(PARTES_DO_CABELO.map((p) => [p, n(-25, 25)]))) });
const MECHA_ = obj({ volta: i(0, 2), de: um(...PARTES_DO_CABELO), ate: um(...PARTES_DO_CABELO), lado: um('E', 'D'), desce: n(0, 50), sai: n(0, 30), vira: n(-15, 15), suja: i(0, 1) });
const MASSA_ = obj({ de: um(...PARTES_DO_CABELO), ate: um(...PARTES_DO_CABELO), lado: um('E', 'D'), cheia: n(-6, 20), ponta: n(-10, 30), pico: n(0, 1), vira: n(-4, 4), suja: i(0, 1) });
const FERIDA_ = { comprido: n(4, 80), largo: n(3, 80), eixo: n(-180, 180), irregular: n(0, 1), giro: i(0, 9), borda: n(0, 10), fundo: n(0, 25), talude: n(0, 12), parede: ZONA, miolo: ZONA, barras: i(0, 6) };
const FERIDA_DO_ROSTO = obj({ lugar: um('testa', 'tempora', 'bochecha', 'couro'), lado: um('E', 'D'), ...FERIDA_, beira: ZONA, dentes: { ...obj({ quantos: i(1, 8), largura: n(3, 12), altura: n(3, 14), fundo: n(1, 10) }), nulo: true } });
const ANEIS = { tubo: um('tronco', 'braco', 'polegar', 'perna'), de: NOME, ate: NOME };
const LADOS = lista(i(-16, 16), 2);
const DEDO = obj({ longo: n(35, 95), largo: n(5, 10.5), abre: n(-20, 16), dobra: { ...lista(n(-40, 80), 3) } });
const MAO = obj({
  palma: obj({ grossa: n(0.75, 1.25), larga: n(0.85, 1.1) }), junta: n(0.9, 1.3), afunila: n(0.7, 1.1), ponta: n(0.4, 1), nos: n(0, 5),
  dedos: obj(Object.fromEntries(Object.keys(MAOS.viva.dedos).map((d) => [d, DEDO]))),
  polegar: obj({ ponta: lista(n(-40, 120), 3), raiz: lista(n(9, 18), 2), meio: lista(n(6, 14), 2), junta: lista(n(6, 14), 2), fim: lista(n(3, 10), 2), dobra: n(0, 8) }),
});
const RELEVO = obj({ nome: NOME, em: um(...Object.keys(PONTOS)), raio: n(1, 200), move: lista(n(-60, 60), 3), espelha: logico }, ['espelha']);
/* o que o estado declara sobre um campo numérico: um fator ou uma parcela; a faixa vale no resultado */
const DELTA = (forma) => (forma.tipo === 'objeto' ? obj(Object.fromEntries(Object.entries(forma.campos).filter(([, f]) => f.tipo !== 'lista').map(([k, f]) => [k, DELTA(f)])), Object.keys(forma.campos)) : n(-1000, 1000));
const DA_CABECA = DELTA(obj(CABECA)), REGIOES_ = mapa(Object.keys(REGIOES), n(0.6, 1.25));
const PONTO = obj({ largura: n(-60, 60), frente: n(-60, 60), tras: n(-60, 60), desloca: lista(n(-80, 80), 2), empina: n(-30, 30) }, ['largura', 'frente', 'tras', 'desloca', 'empina']);
/* o que vale de um lado só: os pontos que cada lado calcula. A mandíbula se move inteira, e a altura, o avanço, os dentes, o pescoço e o vinco são do rosto */
const DE_UM_LADO = (() => {
  const { altura, avanco, dentes, pescoco, vinco, mandibula, ...resto } = CABECA; const { largura, angulo } = mandibula.campos;
  return obj({ ...resto, mandibula: obj({ largura, angulo }) });
})();
/* um lado só leva alguns campos, cada um na faixa dele */
const PARCIAL = (forma) => (forma.tipo === 'objeto' ? obj(Object.fromEntries(Object.entries(forma.campos).map(([k, f]) => [k, PARCIAL(f)])), Object.keys(forma.campos)) : forma);
const ESTADO_DE_UM_LADO = obj({ vezes: DELTA(DE_UM_LADO), soma: DELTA(DE_UM_LADO) });

export const FORMAS = {
  porte: obj({ altura: um(...Object.keys(PORTES)) }),
  compleicao: obj({ regioes: obj(Object.fromEntries(Object.keys(REGIOES).map((r) => [r, n(0.75, 1.3)]))) }),
  cabeca: obj({ ...CABECA, lados: mapa(['E', 'D'], PARCIAL(DE_UM_LADO)) }),
  cabelo: obj({ volume: CABELO, massas: lista(MASSA_), mechas: lista(MECHA_), lados: mapa(['E', 'D'], obj({ cabelo: PARCIAL(CABELO) }, ['cabelo'])) }, ['massas']),
  roupa: obj({ pecas: lista(obj({ peca: NOME, zona: ZONA, trechos: lista(obj(ANEIS, ['ate'])) })) }),
  estado: obj({
    nome: NOME,
    vezes: obj({ cabeca: DA_CABECA, regioes: REGIOES_, relevos: obj({}, []) }),
    soma: obj({ cabeca: DA_CABECA, pontos: mapa(['tronco', 'braco', 'polegar', 'perna'], { tipo: 'livre', valor: PONTO }), relevos: { tipo: 'livre', valor: obj({ em: lista(n(-60, 60), 3), raio: n(-60, 60), move: lista(n(-60, 60), 3) }, ['em', 'raio', 'move']) } }),
    lados: obj({ E: ESTADO_DE_UM_LADO, D: ESTADO_DE_UM_LADO }),
    novos: obj({ relevos: lista(RELEVO), feridas: lista(obj({ ...ANEIS, lados: LADOS, so: um('proprio', 'par'), ...FERIDA_, rasgo: n(0, 30) }, ['so', 'rasgo'])), feridasDoRosto: lista(FERIDA_DO_ROSTO), falhas: CABECA.dentes.campos.falhas }),
    tinta: mapa(ZONAS, obj({ cor: COR, peso: n(0, 1) })),
    /* a mão de dedos do corpo de perto. Sem ela, vale a viva, e por isso a ficha de antes dela continua valendo */
    mao: MAO,
  }, ['mao']),
  pintura: obj({ cores: mapa(ZONAS, COR), detalhes: obj({ sujeira: n(0, 1), sangue: n(0, 1), veia: n(0, 1), olheira: n(0, 1), semente: i(0, 4294967295) }, ['sujeira', 'sangue', 'veia', 'olheira', 'semente']) }, ['detalhes']),
};
FORMAS.estado.campos.vezes.campos.relevos = { tipo: 'livre', valor: n(0, 3) };
/* ---- a conferência ---- */
function recusa(caminho, m) {
  const [raiz, camada, ...campo] = caminho;
  return nao(raiz === 'camadas' && camada !== undefined && campo.length ? `camada '${camada}', campo '${campo.join('.')}': ${m}` : `${caminho.join('.') || 'a ficha'}: ${m}`);
}
function conferir(v, f, caminho) {
  if (v === null && f.nulo) return;
  if (f.tipo === 'numero' || f.tipo === 'inteiro') {
    if (!Number.isFinite(v) || Object.is(v, -0) || (f.tipo === 'inteiro' && !Number.isInteger(v))) recusa(caminho, `${JSON.stringify(v) ?? v} não é um ${f.tipo === 'inteiro' ? 'inteiro' : 'número'}`);
    if (v < f.de || v > f.ate) recusa(caminho, `${v} fora da faixa de ${f.de} a ${f.ate}`);
  } else if (f.tipo === 'logico') {
    if (typeof v !== 'boolean') recusa(caminho, `${JSON.stringify(v)} não é true nem false`);
  } else if (f.tipo === 'texto') {
    if (!f.serve(v)) recusa(caminho, `${JSON.stringify(v)} não serve; use ${f.diz}`);
  } else if (f.tipo === 'lista') {
    if (!Array.isArray(v)) recusa(caminho, 'não é uma lista');
    if (f.tamanhos.length && !f.tamanhos.includes(v.length)) recusa(caminho, `tem ${v.length} itens; use ${f.tamanhos.join(' ou ')}`);
    v.forEach((x, k) => conferir(x, f.item, [...caminho, k]));
  } else {
    if (!ehObjeto(v)) recusa(caminho, 'não é um objeto');
    for (const [k, x] of Object.entries(v)) {
      const dele = f.tipo === 'livre' ? f.valor : Object.hasOwn(f.campos, k) ? f.campos[k] : null;
      if (!dele) nao(`${[...caminho, k].join('.')} ${caminho.includes('lados') && Object.hasOwn(CABECA, caminho.includes('mandibula') ? 'mandibula' : k) ? 'não vale de um lado só' : 'não existe'}; existem: ${Object.keys(f.campos).join(', ')}`);
      conferir(x, dele, [...caminho, k]);
    }
    if (f.tipo === 'objeto') for (const k of Object.keys(f.campos)) if (!Object.hasOwn(v, k) && !f.opcionais.includes(k)) recusa(caminho, `falta '${k}'`);
  }
}

/* ---- ler ---- */
/** Leva uma ficha de versão antiga à atual, um passo por versão; `migracoes[v]` leva de v a v + 1. Versão futura é recusada com o número. */
export function migrar(dados, { atual = VERSAO, migracoes = MIGRACOES } = {}) {
  const versao = Number(/^modelar\.humanoide@(\d+)$/.exec(dados?.formato)?.[1]);
  if (!Number.isInteger(versao)) nao(`formato é ${JSON.stringify(dados?.formato)}; use ${FORMATO}`);
  if (versao > atual) nao(`a versão ${versao} é futura; esta ferramenta lê até a ${atual}`);
  let f = dados;
  for (let v = versao; v < atual; v += 1) f = { ...(migracoes[v] ?? nao(`não há migração da versão ${v} para a ${v + 1}`))(f), formato: `modelar.humanoide@${v + 1}` };
  return f;
}
/** As malhas de um personagem, pelo nome com que o sha256 de cada uma é gravado. */
export const VERSOES = Object.freeze({ perto: {}, longe: { detalhe: 'longe' }, rigido: { nivel: 0 }, 'rigido-longe': { nivel: 0, detalhe: 'longe' } });
const VERSOES_GRAVADAS = Object.keys(VERSOES);
const SHA = texto('um sha256', (v) => /^sha256:[0-9a-f]{64}$/.test(v));
const TOPO = obj({
  formato: um(FORMATO), id: ID, titulo: texto('um texto', (v) => typeof v === 'string' && v.length > 0), semente: i(0, 4294967295), forma: um('sem-aprovacao', 'escolhida', 'aprovada'),
  camadas: { tipo: 'livre', valor: { tipo: 'qualquer' } }, malha: obj(Object.fromEntries(VERSOES_GRAVADAS.map((k) => [k, SHA]))), cores: SHA, imagem: SHA,
  /* `repouso`: a forma parada, sem os pesos. A julgada diz em `aprovacao` de que ficha é a aprovação e de onde veio; `aceites` é o que a pessoa aceitou mudar no
     movimento sem a forma mudar (nucleo/aceite.js). A @1 não tem selo: a edição à mão de `forma`, de `aprovacao` ou dos sha256 não é barrada aqui; a @2 sela */
  repouso: obj(Object.fromEntries(VERSOES_GRAVADAS.map((k) => [k, SHA]))), aprovacao: obj({ id: ID, origem: texto('de onde veio a aprovação', (v) => v.length > 0) }),
}, ['malha', 'cores', 'imagem', 'repouso', 'aprovacao']);
function conferirTopo(f) {
  const { camadas, aceites: _, ...resto } = f; // os aceites têm conferência própria, abaixo
  conferir(resto, { ...TOPO, campos: Object.fromEntries(Object.entries(TOPO.campos).filter(([k]) => k !== 'camadas')) }, []);
  if (f.forma === 'sem-aprovacao') { if (f.aprovacao !== undefined || f.aceites !== undefined) nao('aprovacao: a ficha sem aprovação não tem registro nem aceites'); }
  else if (f.aprovacao?.id !== f.id) nao(`aprovacao: '${f.id}' está ${f.forma}, e o registro da aprovação é ${f.aprovacao ? `de '${f.aprovacao.id}'` : 'nenhum'}`);
  if (f.aceites !== undefined) { const defeito = defeitoDosAceites(f.aceites, f.malha); if (defeito) nao(`aceites: ${defeito}`); }
  if (!ehObjeto(camadas)) nao('camadas não é um objeto');
  for (const k of Object.keys(camadas)) if (!CAMADAS.includes(k)) nao(`camadas.${k} não existe; existem: ${CAMADAS.join(', ')}`);
  for (const k of CAMADAS) if (camadas[k] === undefined) nao(`camadas: falta '${k}'`);
}

/* ---- resolver ---- */
const fundir = (base, muda) => (ehObjeto(base) && ehObjeto(muda) ? Object.fromEntries([...new Set([...Object.keys(base), ...Object.keys(muda)])].map((k) => [k, Object.hasOwn(muda, k) ? fundir(base[k], muda[k]) : base[k]])) : muda);
const sem = (o, ...chaves) => Object.fromEntries(Object.entries(o).filter(([k]) => !chaves.includes(k)));
/* a recusa do rosto sai com o caminho dela na ficha */
const completa = (dado, onde) => { try { return completar(dado); } catch (e) { return nao(e.message.replace(/^cabeça: rosto/, onde)); } };
/* cada camada: os dados prontos dela, por nome, e como eles viram todos os valores */
const PRONTOS = { porte: {}, compleicao: COMPLEICOES, cabeca: CABECAS, cabelo: CABELOS, roupa: ROUPAS, estado: ESTADOS, pintura: PINTURAS };
const INTEIRA = {
  cabeca: (d) => ({ ...sem(completa(sem(d, 'altura'), 'camadas.cabeca'), 'cabelo', 'massas', 'mechas', 'feridas'), altura: d.altura ?? ALTURA_DOS_OLHOS, lados: d.lados ?? {} }),
  cabelo: (d) => ({ volume: completa({ cabelo: d.volume ?? {} }, 'camadas').cabelo, massas: completa({ massas: d.massas ?? [] }, 'camadas.cabelo').massas, mechas: completa({ mechas: d.mechas ?? [] }, 'camadas.cabelo').mechas, lados: d.lados ?? {} }),
  estado: (d) => ({ ...d, novos: { ...d.novos, feridas: d.novos.feridas.map((f) => ({ ...sem(FERIDA_DO_CORPO, 'beira'), ...f })), feridasDoRosto: completa({ feridas: d.novos.feridasDoRosto }, 'camadas.estado.novos').feridas } }),
};
/* os campos da cabeça e do cabelo são conferidos por `completar` antes de mais nada, para o desconhecido não se perder */
const conferirEscolha = (camada, d) => {
  const desconhecidos = camada === 'cabelo' ? Object.keys(d).filter((k) => !Object.hasOwn(FORMAS.cabelo.campos, k)) : [];
  if (desconhecidos.length) nao(`camadas.cabelo.${desconhecidos[0]} não existe; existem: ${Object.keys(FORMAS.cabelo.campos).join(', ')}`);
  if (camada === 'cabeca') for (const k of ['cabelo', 'massas', 'mechas', 'feridas']) if (Object.hasOwn(d, k)) nao(`camadas.cabeca.${k} não existe; ele é da camada ${k === 'feridas' ? 'estado' : 'cabelo'}`);
};
function resolverCamada(camada, escolha) {
  const prontos = PRONTOS[camada]; const acha = (nome) => (Object.hasOwn(prontos, nome) ? prontos[nome] : nao(`camada '${camada}': '${nome}' não existe; existem: ${Object.keys(prontos).join(', ') || 'nenhum'}`));
  let d;
  if (typeof escolha === 'string') d = structuredClone(acha(escolha));
  else if (ehObjeto(escolha)) d = Object.hasOwn(escolha, 'de') ? fundir(structuredClone(acha(escolha.de)), sem(structuredClone(escolha), 'de')) : structuredClone(escolha);
  else return nao(`camada '${camada}' é ${JSON.stringify(escolha)}; use um nome ou um objeto`);
  /* a ficha já resolvida passa como veio: o que falta nela é recusado, e não preenchido */
  if (typeof escolha !== 'string' && !Object.hasOwn(escolha, 'de')) return d;
  conferirEscolha(camada, d);
  return INTEIRA[camada]?.(d) ?? d;
}
function conferirDegraus(regioes) {
  for (const [a, b] of VIZINHAS) if (Math.abs(regioes[a] - regioes[b]) > DEGRAU_DA_COMPLEICAO + 1e-9) nao(`camada 'compleicao', campo 'regioes.${b}': ${regioes[b]} difere ${Math.abs(regioes[a] - regioes[b]).toFixed(2)} da vizinha '${a}' (${regioes[a]}); vizinhas diferem no máximo ${DEGRAU_DA_COMPLEICAO}`);
}
/** A ficha com todos os valores escritos, conferida campo a campo. A resolvida passa por aqui sem mudar. */
export function resolver(dados, opcoes) {
  const f = migrar(dados, opcoes); conferirTopo(f);
  const camadas = Object.fromEntries(CAMADAS.map((c) => { const d = resolverCamada(c, f.camadas[c]); conferir(d, FORMAS[c], ['camadas', c]); return [c, d]; }));
  conferirDegraus(camadas.compleicao.regioes);
  return { ...structuredClone(sem(f, 'camadas')), camadas };
}
/** A mesma pessoa com outro estado: outra ficha, com o id dela e sem aprovação. A que veio não muda. */
export function comEstado(ficha, estado, id) {
  const nome = typeof estado === 'string' ? estado : estado.nome ?? estado.de ?? 'derivada';
  return { ...structuredClone(sem(ficha, 'malha', 'cores', 'imagem', 'repouso', 'aprovacao', 'aceites')), id: id ?? `${ficha.id}-${nome}`, titulo: `${ficha.titulo}, ${nome}`, forma: 'sem-aprovacao', camadas: { ...structuredClone(ficha.camadas), estado: structuredClone(estado) } };
}

/* ---- montar ---- */
/* o número que o estado muda: fator e depois parcela, nos campos que ele declara */
function aplicar(valor, vezes, soma) {
  if (vezes === undefined && soma === undefined) return valor;
  if (typeof valor === 'number') return quatroCasas(valor * (vezes ?? 1) + (soma ?? 0));
  return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, aplicar(v, vezes?.[k], soma?.[k])]));
}
/* de um lado, só os campos que a pessoa ou o estado declaram ali: o valor dela nesse lado, ou o já mudado dos dois */
function umLado(doisJaMudados, meu, global, lado) {
  if (typeof doisJaMudados !== 'object') return aplicar(meu === undefined ? doisJaMudados : aplicar(meu, global.vezes, global.soma), lado.vezes, lado.soma);
  const chaves = new Set([...Object.keys(meu ?? {}), ...Object.keys(lado.vezes ?? {}), ...Object.keys(lado.soma ?? {})]);
  return Object.fromEntries([...chaves].map((k) => [k, umLado(doisJaMudados[k], meu?.[k], { vezes: global.vezes?.[k], soma: global.soma?.[k] }, { vezes: lado.vezes?.[k], soma: lado.soma?.[k] })]));
}
function rostoDa({ cabeca, cabelo, estado }) {
  const { lados: daCabeca, ...dois } = cabeca; const global = { vezes: estado.vezes.cabeca, soma: estado.soma.cabeca };
  const mudado = aplicar(dois, global.vezes, global.soma);
  mudado.dentes = { ...mudado.dentes, falhas: [...new Set([...mudado.dentes.falhas, ...estado.novos.falhas])] };
  const lados = {};
  for (const s of ['E', 'D']) {
    const l = umLado(mudado, daCabeca[s], global, estado.lados[s]);
    const junto = fundir(l, cabelo.lados[s] ?? {});
    if (Object.keys(junto).length) lados[s] = junto;
  }
  const rosto = { ...mudado, cabelo: cabelo.volume, massas: cabelo.massas ?? [], mechas: cabelo.mechas, feridas: estado.novos.feridasDoRosto, lados };
  /* o que não cabe naquele rosto é do estado: a pessoa já passou pela mesma faixa */
  const faixa = (v, f, campo) => { if (f.tipo === 'objeto') for (const [k, x] of Object.entries(v)) faixa(x, f.campos[k], [...campo, k]); else if ((f.tipo === 'numero' || f.tipo === 'inteiro') && !(v >= f.de && v <= f.ate && (f.tipo === 'numero' || Number.isInteger(v)))) nao(`camada 'estado', campo 'cabeca.${campo.join('.')}': com o estado '${estado.nome}' fica ${v}, fora da faixa de ${f.de} a ${f.ate}`); };
  faixa(sem(mudado, 'lados'), obj(CABECA), []);
  for (const [s, l] of Object.entries(lados)) faixa(sem(l, 'cabelo'), DE_UM_LADO, ['lados', s]);
  for (const falha of mudado.dentes.falhas) { const [fileira, k] = falha.split('-'); if (!(Number(k) >= 1 && Number(k) <= mudado.dentes[fileira])) nao(`camada '${estado.novos.falhas.includes(falha) ? 'estado' : 'cabeca'}', campo 'dentes.falhas': o dente '${falha}' não existe; a fileira de ${fileira} tem ${mudado.dentes[fileira]}`); }
  return rosto;
}

/* o número do anel de um ponto no tubo */
function indiceDe(tubo, ponto, onde) {
  const k = tubo.secoes.findIndex((s) => s.ponto === ponto);
  return k < 0 ? nao(`${onde} cita o ponto '${ponto}', que o tubo '${tubo.id}' não tem`) : k;
}
const tuboDe = (tubos, id, onde) => tubos.find((x) => x.id === id) ?? nao(`${onde} cita o tubo '${id}', que o corpo de base não tem; existem: ${tubos.map((t) => t.id).join(', ')}`);
function trecho(tubos, q, onde) {
  const t = tuboDe(tubos, q.tubo, onde); const de = indiceDe(t, q.de, onde), ate = q.ate === undefined ? t.secoes.length : indiceDe(t, q.ate, onde);
  if (de >= ate) nao(`${onde} vai de '${q.de}' a '${q.ate}', que vem antes no tubo '${t.id}' ou é o mesmo ponto; dê os pontos na ordem do eixo`);
  return { t, de, ate };
}
/* duas feridas no mesmo quadrado de parede: a segunda não acharia onde se abrir */
function conferirFeridas(tubos, feridas) {
  const postas = feridas.map((f, k) => {
    const { t, de, ate } = trecho(tubos, f, `a ferida ${k + 1}`); const [a, b] = f.lados;
    if (!(a < b && b - a < t.lados)) nao(`a ferida ${k + 1} vai do lado ${a} ao ${b}; dê o menor antes, em menos de uma volta`);
    return { t, de, ate, so: f.so, lados: new Set(Array.from({ length: b - a }, (_, j) => (((a + j) % t.lados) + t.lados) % t.lados)) };
  });
  postas.forEach((p, k) => postas.slice(0, k).forEach((q, j) => {
    if (p.t === q.t && p.de < q.ate && q.de < p.ate && !(p.so && q.so && p.so !== q.so) && [...p.lados].some((x) => q.lados.has(x))) nao(`camada 'estado', campo 'novos.feridas': as feridas ${j + 1} e ${k + 1} se sobrepõem no tubo '${p.t.id}'`);
  }));
}
function tubosDa({ compleicao, roupa, estado }, base) {
  const tubos = base.tubos;
  const [fatores, larguras] = [0, 1].map(() => new Map(tubos.map((t) => [t.id, t.secoes.map(() => 1)])));
  for (const [regiao, [tubo, de, ate]] of Object.entries(REGIOES)) {
    const t = tuboDe(tubos, tubo, `a região '${regiao}'`); const [a, b] = [de, ate].map((p) => indiceDe(t, p, `a região '${regiao}'`));
    for (let k = a; k <= b; k += 1) { larguras.get(tubo)[k] = compleicao.regioes[regiao]; fatores.get(tubo)[k] = compleicao.regioes[regiao] * (estado.vezes.regioes[regiao] ?? 1); }
  }
  for (const [id, pontos] of Object.entries(estado.soma.pontos)) for (const p of Object.keys(pontos)) indiceDe(tuboDe(tubos, id, `o estado '${estado.nome}'`), p, `o estado '${estado.nome}'`);
  const zonas = new Map(tubos.map((t) => [t.id, t.secoes.map((s) => s.zona ?? 'pele')]));
  for (const peca of roupa.pecas) for (const q of peca.trechos) { const { t, de, ate } = trecho(tubos, q, `a peça '${peca.peca}'`); for (let k = de; k < ate; k += 1) zonas.get(t.id)[k] = peca.zona; }
  if (new Set(roupa.pecas.map((p) => p.peca)).size !== roupa.pecas.length) nao(`camada 'roupa', campo 'pecas': duas peças com o mesmo nome`);
  conferirFeridas(tubos, estado.novos.feridas);
  return tubos.map((t) => {
    const somas = estado.soma.pontos[t.id] ?? {};
    /* o que o anel com nome recebe; o sem nome fica entre os vizinhos */
    const dele = t.secoes.map((s, k) => (s.ponto ? { fator: fatores.get(t.id)[k], mais: somas[s.ponto] ?? {} } : null));
    const vizinho = (k, passo) => { let j = k; while (j >= 0 && j < dele.length && !dele[j]) j += passo; return dele[j] ? j : null; };
    const secoes = t.secoes.map((s, k) => {
      let meu = dele[k];
      if (!meu) {
        const [a, b] = [vizinho(k, -1), vizinho(k, 1)]; const [x, y] = [a ?? b, b ?? a];
        const u = x !== y && t.secoes[x].osso === t.secoes[y].osso ? (s.em - t.secoes[x].em) / (t.secoes[y].em - t.secoes[x].em) : 0.5;
        const entre = (p, q) => p + (q - p) * u; const par = (p = [0, 0], q = [0, 0]) => [entre(p[0], q[0]), entre(p[1], q[1])];
        const [m, o] = [dele[x].mais, dele[y].mais];
        meu = { fator: entre(dele[x].fator, dele[y].fator), mais: { largura: entre(m.largura ?? 0, o.largura ?? 0), frente: entre(m.frente ?? 0, o.frente ?? 0), tras: entre(m.tras ?? 0, o.tras ?? 0), ...(m.desloca || o.desloca ? { desloca: par(m.desloca, o.desloca) } : {}), ...(m.empina || o.empina ? { empina: entre(m.empina ?? 0, o.empina ?? 0) } : {}) } };
      }
      const { fator, mais } = meu; const r = { ...s, zona: zonas.get(t.id)[k], fator };
      for (const c of ['largura', 'frente', 'tras']) r[c] = s[c] * fator + (mais[c] ?? 0);
      if (mais.desloca) r.desloca = [0, 1].map((e) => (s.desloca?.[e] ?? 0) + mais.desloca[e]);
      if (mais.empina) r.empina = (s.empina ?? 0) + mais.empina;
      return r;
    });
    /* a ferida é medida no corpo médio: o que corre em volta do osso e o fundo acompanham a compleição dos anéis dela, e o que corre ao longo dele, não */
    const feridas = estado.novos.feridas.flatMap(({ tubo, de, ate, lados, ...medidas }) => {
      if (tubo !== t.id) return []; const aneis = [indiceDe(t, de, 'uma ferida'), indiceDe(t, ate, 'uma ferida')]; const meus = larguras.get(t.id).slice(aneis[0], aneis[1] + 1); const k = meus.reduce((a, b) => a + b, 0) / meus.length;
      const g = medidas.eixo * Math.PI / 180, emVolta = (parte) => 1 + (k - 1) * Math.abs(parte);
      return [{ aneis, lados, ...medidas, comprido: medidas.comprido * emVolta(Math.cos(g)), largo: medidas.largo * emVolta(Math.sin(g)), fundo: medidas.fundo * k }];
    });
    const sai = t.id === 'polegar' ? Math.max(0, compleicao.regioes.mao - 1) : 0;
    const eixo = sai ? Object.fromEntries(['de', 'ponta'].map((c) => [c, t[c].map((x, e) => x + sai * AFASTA_DO_POLEGAR[e])])) : {};
    return { ...t, ...eixo, secoes, ...(feridas.length ? { feridas } : {}) };
  });
}
/** A mão do estado: a que ele declara, como os de zumbi declaram a garra, ou a viva. O nome do estado não diz nada: 'cansado' é de um vivo. */
export const maoDoEstado = (estado) => estado.mao ?? MAOS.viva;
/* os anéis que o corpo de perto não tem: os dedos ficam no lugar deles. O de nome 'dedos' existe, mas é a membrana, com a forma da mão */
const SO_DA_MAO_FECHADA = ['dedos-baixos', 'ponta-da-mao'];
function semLugarDePerto({ estado, roupa }) {
  const some = `não existe no corpo de perto, em que os dedos ficam no lugar dele`; const daMao = (q) => q.tubo === 'braco';
  const f = estado.novos.feridas.findIndex((q) => daMao(q) && SO_DA_MAO_FECHADA.includes(q.ate)); if (f >= 0) return `camada 'estado', campo 'novos.feridas[${f}]': o anel '${estado.novos.feridas[f].ate}' ${some}; leve a ferida no máximo até 'dedos'`;
  for (const p of roupa.pecas) for (const q of p.trechos) { const anel = daMao(q) && [q.de, q.ate].find((x) => SO_DA_MAO_FECHADA.includes(x)); if (anel) return `camada 'roupa', peça '${p.peca}': o anel '${anel}' ${some}; comece o trecho até 'dedos', e sem 'ate' ele cobre os dedos inteiros`; }
  const meus = Object.keys(estado.soma.pontos.braco ?? {}), anel = meus.find((x) => SO_DA_MAO_FECHADA.includes(x)); if (anel) return `camada 'estado', campo 'soma.pontos.braco.${anel}': o anel '${anel}' ${some}; mude a mão em 'mao'`;
  return meus.includes('dedos') ? `camada 'estado', campo 'soma.pontos.braco.dedos': de perto o anel 'dedos' é a membrana, com a forma da mão, e a parcela se perderia; mude a mão em 'mao'` : null;
}
/* os tubos da mão de dedos, cada um em `dePerto` do tubo que ele troca só no corpo contínuo de perto */
function comAMaoDePerto(tubos, camadas, base) {
  const fator = (r) => camadas.compleicao.regioes[r] * (camadas.estado.vezes.regioes[r] ?? 1), comDedos = baseComDedos(base, maoDoEstado(camadas.estado), fator('mao'), fator('polegar')); if (comDedos === base) return tubos;
  /* a recusa vai no perfil, e só quem faz a malha de perto a lê: de longe e em partes a ficha serve */
  const recusa = semLugarDePerto(camadas); if (recusa) return tubos.map((t) => (t.id === 'braco' ? { ...t, dePerto: { recusa } } : t));
  const novos = tubosDa(camadas, comDedos); return tubos.map((t, k) => (comDedos.tubos[k] === base.tubos[k] ? t : { ...t, dePerto: ateOsRamos(novos[k]) }));
}
function relevosDa({ estado }, base) {
  const nomes = new Set(base.relevos.map((r) => r.nome));
  for (const k of [...Object.keys(estado.vezes.relevos), ...Object.keys(estado.soma.relevos)]) if (!nomes.has(k)) nao(`camada 'estado': o relevo '${k}' não existe no corpo de base; existem: ${[...nomes].join(', ')}`);
  const novos = estado.novos.relevos.map((r) => r.nome); const repetido = novos.find((n, k) => novos.indexOf(n) !== k || nomes.has(n));
  if (repetido) nao(`camada 'estado', campo 'novos.relevos': o nome '${repetido}' aparece duas vezes`);
  return [...base.relevos.map((r) => ({ ...r, vezes: estado.vezes.relevos[r.nome] ?? 1, soma: estado.soma.relevos[r.nome] ?? {} })), ...estado.novos.relevos.map((r) => ({ ...r, vezes: 1, soma: {} }))]
    .filter((r) => r.vezes !== 0).map((r) => {
      const feito = { em: PONTOS[r.em].map((x, e) => x + (r.soma.em?.[e] ?? 0)), raio: r.raio + (r.soma.raio ?? 0), move: r.move.map((x, e) => x * r.vezes + (r.soma.move?.[e] ?? 0)), ...(r.espelha ? { espelha: true } : {}) };
      /* a faixa vale para o resultado, depois da soma */
      for (const [campo, v, f] of [['raio', feito.raio, RELEVO.campos.raio], ...feito.move.map((v) => ['move', v, RELEVO.campos.move.item])]) if (!(v >= f.de && v <= f.ate)) nao(`camada 'estado', campo 'soma.relevos.${r.nome}.${campo}': o relevo fica com ${campo} ${v}, fora da faixa de ${f.de} a ${f.ate}`);
      return feito;
    });
}
function coresDa({ pintura, estado }) {
  const cores = { ...pintura.cores };
  for (const [zona, { cor, peso }] of Object.entries(estado.tinta)) {
    const de = cores[zona];
    cores[zona] = de === undefined || peso === 1 ? cor : `#${[1, 3, 5].map((k) => { const [a, b] = [de, cor].map((c) => parseInt(c.slice(k, k + 2), 16)); return Math.round(a + (b - a) * peso).toString(16).padStart(2, '0'); }).join('').toUpperCase()}`;
  }
  return cores;
}
/** O que o gerador consome: `{ perfil, cores, esqueleto }`. `base` troca o corpo de base, para os testes. */
export function montar(ficha, { base = corpoDeBase() } = {}) {
  const { camadas } = resolver(ficha);
  const { esqueleto } = PORTES[camadas.porte.altura];
  const rosto = rostoDa(camadas); rosto.altura = quatroCasas(pivoDaCabeca(camadas.porte.altura) + rosto.altura);
  const perfil = { esqueleto, suaviza: base.suaviza, rosto, tubos: comAMaoDePerto(tubosDa(camadas, base), camadas, base), relevos: relevosDa(camadas, base) };
  return { perfil, cores: coresDa(camadas), esqueleto };
}

/* ---- a malha, e o que dizer quando ela não serve ---- */
/* o corpo de base sem a boca do braço: a emenda de antes */
const semABoca = () => { const base = corpoDeBase(); delete base.tubos.find((t) => t.id === 'braco').inicio.janela.boca; return base; };
const semDedos = (perfil) => ({ ...perfil, tubos: perfil.tubos.map(({ dePerto: _, ...t }) => t) });
/* a boca vale para a ficha inteira, de perto e de longe, e `ombro.js` diz quando */
function baseDoOmbro(ficha) {
  /* com a mão fechada em qualquer versão: o ombro não depende dos dedos, e uma mão que não serve não pode tirar a boca dele */
  const com = (detalhe) => { const { perfil, esqueleto } = montar(ficha); return { malha: corpoDoPerfil(semDedos(perfil), esqueleto, { transicao: 1, ossosPorVertice: 2, detalhe }), esqueleto }; };
  return ficaComABoca(JSON.stringify(ficha.camadas), com) ? corpoDeBase() : semABoca();
}
/* a opção errada é de quem chama, e não da ficha: sai como `ErroDaFicha`, para `malhaDaFicha` não procurar o campo culpado */
function conferirOpcoesDaMalha({ nivel = 1, base: _, dedos: __, ...resto }) {
  if (nivel !== 0 && nivel !== 1) nao(`o nível ${nivel} não existe; use 0 (em partes) ou 1 (contínuo)`);
  const defeito = defeitoDasOpcoes(resto, ['detalhe', 'transicao', 'ossosPorVertice', 'suaviza', 'feridasPintadas', 'imagem', 'troca']); if (defeito) nao(defeito);
}
const gerar = (ficha, { nivel = 1, detalhe = 'perto', base, dedos = true, ...resto } = {}) => {
  const { perfil: inteiro, esqueleto } = montar(ficha, { base: base ?? (nivel === 0 ? corpoDeBase() : baseDoOmbro(ficha)) });
  const perfil = dedos ? inteiro : semDedos(inteiro);
  if (nivel !== 0 && detalhe === 'perto') { const t = perfil.tubos.find((q) => q.dePerto?.recusa); if (t) nao(t.dePerto.recusa); }
  return nivel === 0 ? corpoRigidoDoPerfil(perfil, esqueleto, { detalhe }) : corpoDoPerfil(perfil, esqueleto, { transicao: 1, ossosPorVertice: 2, detalhe, ...resto });
};
/* Cada coisa em que a ficha sai do comum, com o peso de quanto sai e como voltar. No estado, o comum é não fazer nada; na pessoa, o rosto de `PADRAO`,
   a compleição 1 e o cabelo sem mecha. O que difere do estado pronto de mesmo nome, ou seja, o que quem escreveu a ficha mexeu, vem na frente. */
const COMUM = () => ({ cabeca: { ...sem(completar({}), 'cabelo', 'massas', 'mechas', 'feridas'), altura: ALTURA_DOS_OLHOS, lados: {} }, cabelo: { volume: PADRAO.cabelo, massas: [], mechas: [], lados: {} }, compleicao: COMPLEICOES.media });
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const largura = (forma) => (forma?.tipo === 'numero' || forma?.tipo === 'inteiro' ? forma.ate - forma.de : 1);
function desviosDaPessoa(camadas) {
  const comum = COMUM(); const l = [];
  const anda = (meu, dele, forma, camada, caminho) => {
    for (const [k, v] of Object.entries(meu)) {
      const c = [...caminho, k]; const f = forma?.campos?.[k];
      if (ehObjeto(v) && k !== 'lados') anda(v, dele[k], f, camada, c);
      else if (!igual(v, dele[k])) l.push({ camada, campo: c.join('.'), valor: v, peso: typeof v === 'number' ? Math.abs(v - dele[k]) / largura(f) : 0.3, volta: (cam) => { c.slice(0, -1).reduce((o, x) => o[x], cam[camada])[k] = structuredClone(dele[k]); } });
    }
  };
  for (const c of ['cabeca', 'cabelo', 'compleicao']) anda(camadas[c], comum[c], FORMAS[c], c, []);
  return l;
}
function desviosDoEstado(estado) {
  const pronto = Object.hasOwn(ESTADOS, estado.nome) ? resolverCamada('estado', estado.nome) : resolverCamada('estado', 'vivo'); const l = [];
  const anda = (no, ref, forma, caminho) => {
    for (const [k, v] of Object.entries(no)) {
      const c = [...caminho, k];
      if (Array.isArray(v) && c[0] === 'novos') v.forEach((item, j) => l.push({ camada: 'estado', campo: `${c.join('.')}[${j}]`, valor: item, peso: 0.5 + (ref?.[k]?.some((x) => igual(x, item)) ? 0 : 2), volta: (cam) => { c.reduce((o, x) => o[x], cam.estado)[j] = undefined; } }));
      else if (ehObjeto(v)) anda(v, ref?.[k], forma?.campos?.[k], c);
      else {
        const quanto = typeof v !== 'number' ? 0.3 : c[0] === 'vezes' || c.includes('vezes') ? Math.abs(v - 1) : Math.abs(v) / (c[1] === 'cabeca' ? largura(c.slice(2).reduce((f, x) => f?.campos?.[x], FORMAS.cabeca)) : 60);
        l.push({ camada: 'estado', campo: c.join('.'), valor: v, peso: quanto + (igual(v, ref?.[k]) ? 0 : 2), volta: (cam) => { delete c.slice(0, -1).reduce((o, x) => o[x], cam.estado)[k]; } });
      }
    }
  };
  for (const g of ['vezes', 'soma', 'lados', 'novos']) anda({ [g]: estado[g] }, { [g]: pronto[g] }, undefined, []);
  return l;
}
/* o desvio sem o qual a ficha serve. Primeiro os maiores, um de cada vez; se nenhum basta, uma busca pela metade na ordem deles, de poucas gerações. Nulo
   quando nem sem todos a ficha serve */
function culpado(camadas, desvios, serve) {
  const ordem = [...desvios].sort((a, b) => b.peso - a.peso);
  const semEles = (quais) => { const c = structuredClone(camadas); quais.forEach((d) => d.volta(c)); for (const k of Object.keys(c.estado.novos)) c.estado.novos[k] = c.estado.novos[k].filter((x) => x !== undefined); return c; };
  const sozinho = ordem.slice(0, 5).find((d) => serve(semEles([d]))); if (sozinho) return sozinho;
  let [falha, passa] = [0, ordem.length]; if (!ordem.length || !serve(semEles(ordem))) return null;
  while (passa - falha > 1) { const meio = (falha + passa) >> 1; if (serve(semEles(ordem.slice(0, meio)))) passa = meio; else falha = meio; }
  /* tirar os da frente pode criar outro defeito, e a busca então para no desvio errado: o que ela achou é conferido sozinho, e se não basta, o que o estado pôs de novo também */
  const achado = ordem[passa - 1]; if (serve(semEles([achado]))) return achado;
  return ordem.slice(5).find((d) => d.campo.startsWith('novos.') && serve(semEles([d]))) ?? achado;
}
/**
 * A malha de uma ficha. Recusa a aberta, a que se atravessa em repouso, a de rosto fora do lugar e o que a ficha não admite, com a camada, o campo e o valor.
 * Não confere a deformação: os pisos das poses e o esticão do pescoço são de `conferirFicha`, em `conferencia.js`, que `guardar` exige.
 * `dedos: false` faz a de perto com a mão fechada, que é a de longe, para comparar uma com a outra.
 * Achar o campo culpado gera até umas vinte malhas; `explica: false` devolve a recusa como o gerador a deu, para quem sorteia ou mexe em muitas fichas.
 */
export function malhaDaFicha(ficha, { explica = true, ...opcoes } = {}) {
  conferirOpcoesDaMalha(opcoes); const r = resolver(ficha);
  try { return gerar(r, opcoes); } catch (erro) {
    if (erro instanceof ErroDaFicha || !explica) throw erro;
    const serve = (camadas) => { try { gerar({ ...r, camadas }, opcoes); return true; } catch { return false; } };
    /* a mão escrita na ficha não é desvio de medida de pessoa nem de estado: ou a do estado serve no lugar dela, ou a culpa é de outro campo */
    if (r.camadas.estado.mao) { const { mao: _, ...estado } = r.camadas.estado; if (serve({ ...r.camadas, estado })) return nao(`camada 'estado', campo 'mao': a mão escrita na ficha não serve em '${r.id}'; abra os dedos ou afine-os, ou tire o campo para usar a do estado: ${erro.message}`); }
    const { nome } = r.camadas.estado; const vivo = resolverCamada('estado', 'vivo');
    const doEstado = nome !== 'vivo' && serve({ ...r.camadas, estado: vivo });
    const d = doEstado ? culpado(r.camadas, desviosDoEstado(r.camadas.estado), serve) : culpado({ ...r.camadas, estado: vivo }, desviosDaPessoa(r.camadas), serve);
    if (!d) return nao(`'${r.id}': ${erro.message}`);
    const valor = JSON.stringify(d.valor); return nao(`camada '${d.camada}', campo '${d.campo}' = ${valor.length > 60 ? `${valor.slice(0, 60)}...` : valor}: ${doEstado ? `o estado '${nome}' não cabe em '${r.id}'` : `'${r.id}' não serve`}: ${erro.message}`);
  }
}

/* ---- gravar ---- */
/** O texto estável da ficha: as chaves em ordem, e numa linha só o que cabe nela. */
export function serializar(ficha) {
  const ordenado = (v) => (Array.isArray(v) ? v.map(ordenado) : ehObjeto(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordenado(v[k])])) : v);
  const linha = (v) => (Array.isArray(v) ? `[${v.map(linha).join(', ')}]` : ehObjeto(v) ? (Object.keys(v).length ? `{ ${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${linha(x)}`).join(', ')} }` : '{}') : JSON.stringify(v));
  const escrever = (v, margem) => {
    const curto = linha(v); if (curto.length + margem.length <= 160 || !(Array.isArray(v) || ehObjeto(v))) return curto;
    const dentro = `${margem}  `; const itens = Array.isArray(v) ? v.map((x) => escrever(x, dentro)) : Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${escrever(x, dentro)}`);
    return `${Array.isArray(v) ? '[' : '{'}\n${itens.map((x) => dentro + x).join(',\n')}\n${margem}${Array.isArray(v) ? ']' : '}'}`;
  };
  return `${escrever(ordenado(ficha), '')}\n`;
}
