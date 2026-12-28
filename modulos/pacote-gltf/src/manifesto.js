/* manifesto.js — o `modelar.pacote@1`: a forma do pacote.json, e a recusa de tudo o que ela não declara. Campo novo opcional sobe a
   versão menor do formato (`@1.1`), e o leitor mais antigo diz que não a conhece. */
import { TETOS } from './perfis.js';
import { recusar } from './base.js';

export const FORMATO = 'modelar.pacote@1';
export const LICENCA_PADRAO = 'uso próprio, todos os direitos reservados';
export const PERFIS = Object.freeze(Object.keys(TETOS));
export const PAPEIS = Object.freeze(['nivel', 'relatorio', 'esqueleto', 'clipes', 'movimentos', 'peca', 'imagem']);
export const ID = /^[a-z0-9][a-z0-9-]*$/;
export const VERSAO = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
/** O que quem monta declara além do que se tira dos arquivos; ausente quando ninguém produz. */
export const DECLARACOES = Object.freeze(['encaixes', 'colisores', 'boneco', 'dados', 'pecas', 'zonas']);
export const GRUPOS_DA_TABELA = Object.freeze(['niveis', 'nos', 'malhas', 'ossos', 'materiais', 'clipes', 'eventos']);

const de = (nome, serve) => ({ nome, serve });
const texto = de('um texto', (v) => typeof v === 'string' && v.length > 0);
const numero = de('um número', Number.isFinite);
const positivo = de('um número que não é negativo', (v) => Number.isFinite(v) && v >= 0);
const fracao = de('um número acima de 0 e até 1', (v) => Number.isFinite(v) && v > 0 && v <= 1);
const inteiro = de('um inteiro que não é negativo', (v) => Number.isInteger(v) && v >= 0);
const logico = de('verdadeiro ou falso', (v) => typeof v === 'boolean');
const sha = de('um sha256', (v) => /^[0-9a-f]{64}$/.test(v));
const um = (...v) => de(`um de ${v.join(', ')}`, (x) => v.includes(x));
const padrao = (nome, r) => de(nome, (v) => typeof v === 'string' && r.test(v));
const id = padrao('minúsculas, números e hífen', ID);
const versao = padrao('maior.menor.correção', VERSAO);
/* lista vazia não se grava: o campo fica ausente */
const lista = (item, minimo = 0, maximo = Infinity) => ({ lista: item, minimo, maximo });
const obj = (campos, opcionais = []) => ({ campos, opcionais });
const ouNulo = (forma) => ({ ouNulo: forma });
const mapa = (forma) => ({ mapa: forma });
const nomes = lista(texto);
const tres = lista(numero, 3, 3);
const quatro = lista(numero, 4, 4);

const OSSO = obj({ nome: texto, pai: ouNulo(texto), translacao: tres, rotacao: quatro, escala: tres });
const NO = obj({ nome: texto, pai: ouNulo(texto), translacao: tres, rotacao: quatro, escala: tres, matriz: ouNulo(lista(numero, 16, 16)), malha: ouNulo(texto), pele: logico });
/* o espaço que o clipe ocupa (ver medidas.js); opcional, e refeito na conferência quando vem */
const MEDIDAS = obj({ largura: positivo, ladoMaior: numero, esquerda: numero, direita: numero, altura: numero, frente: numero, atras: numero });
const CLIPE = obj({
  id: texto, sha256: sha, duracao: positivo, repete: logico, velocidade: ouNulo(tres),
  contatos: lista(obj({ apoio: texto, ponto: texto, de: positivo, ate: positivo, arrasta: logico }, ['apoio', 'ponto', 'arrasta'])),
  eventos: lista(obj({ nome: texto, tempo: positivo })), conteudo: sha, medidas: MEDIDAS,
}, ['medidas']);
const TABELA = obj({ ...Object.fromEntries(GRUPOS_DA_TABELA.map((g) => [g, mapa(ouNulo(texto))])), aceitas: nomes }, [...GRUPOS_DA_TABELA, 'aceitas']);
const DOS_DECLARADOS = {
  encaixes: lista(obj({ id, osso: texto, posicao: tres, giro: quatro }), 1),
  colisores: lista(obj({ id, osso: texto, forma: um('esfera', 'capsula', 'caixa'), posicao: tres, giro: quatro, medidas: lista(positivo, 1, 3) }), 1),
  boneco: lista(obj({ osso: texto, massa: positivo, minimo: tres, maximo: tres }), 1),
  dados: obj({ altura: positivo, raio: positivo, centroDeMassa: tres, olhos: tres }, ['altura', 'raio', 'centroDeMassa', 'olhos']),
  pecas: lista(obj({ id, lugar: texto, arquivo: texto, esconde: lista(texto, 1), naoCombina: lista(texto, 1) }, ['arquivo', 'esconde', 'naoCombina']), 1),
  zonas: lista(obj({ nome: texto, material: texto }), 1),
};

export const FORMA = obj({
  formato: um(FORMATO), id, versao, perfil: um(...PERFIS),
  licenca: texto, autoria: texto,
  versaoAnterior: versao, tabela: TABELA,
  importador: obj({ nome: texto, versao: texto }),
  origem: obj({ gerador: texto, commit: texto, ficha: obj({ nome: texto, sha256: sha }), movimentos: obj({ sha256: sha }), entradas: lista(obj({ nivel: id, bytes: inteiro, sha256: sha }), 1) }, ['commit', 'ficha', 'movimentos']),
  nomeDaCena: texto,
  arquivos: lista(obj({ papel: um(...PAPEIS), caminho: texto, bytes: inteiro, sha256: sha }), 1),
  esqueleto: ouNulo(obj({ classe: id, sha256: sha, ossos: lista(OSSO, 1), avatar: um('generico', 'humanoid'), mapaDeOssos: mapa(texto) }, ['avatar', 'mapaDeOssos'])),
  clipes: lista(CLIPE),
  niveis: lista(obj({ nome: id, arquivo: texto, fracaoDaTela: fracao, triangulos: inteiro, vertices: inteiro, conteudo: sha, nos: lista(NO, 1), malhas: lista(obj({ nome: texto, materiais: nomes }), 1) }), 1),
  materiais: lista(obj({ id: texto, classe: um('opaco', 'emissivo', 'recorte', 'transparente'), imagem: ouNulo(sha), arquivo: texto, cor: um('vertice', 'material'), fundidos: nomes, niveis: nomes }, ['arquivo']), 1),
  ...DOS_DECLARADOS,
}, ['autoria', 'versaoAnterior', 'tabela', 'importador', ...DECLARACOES]);

function conferirForma(v, forma, onde) {
  const nao = (m, codigo = 'manifesto-invalido') => recusar(codigo, `Manifesto: '${onde || 'pacote'}' ${m}.`, { campo: onde });
  if (forma.ouNulo) { if (v !== null) conferirForma(v, forma.ouNulo, onde); return; }
  if (forma.serve) { if (!forma.serve(v)) nao(`precisa ser ${forma.nome}`); return; }
  if (forma.lista) {
    if (!Array.isArray(v)) nao('precisa ser uma lista');
    if (v.length < forma.minimo || v.length > forma.maximo) nao(`tem ${v.length} itens e pede de ${forma.minimo} a ${forma.maximo}`);
    v.forEach((x, i) => conferirForma(x, forma.lista, `${onde}[${i}]`)); return;
  }
  if (!v || typeof v !== 'object' || Array.isArray(v)) nao('precisa ser um objeto');
  if (forma.mapa) { for (const [k, x] of Object.entries(v)) conferirForma(x, forma.mapa, `${onde}.${k}`); return; }
  for (const k of Object.keys(v)) if (!Object.hasOwn(forma.campos, k)) recusar('campo-desconhecido', `Manifesto: este leitor de ${FORMATO} não conhece o campo '${onde ? `${onde}.` : ''}${k}'.`, { campo: k });
  for (const [k, f] of Object.entries(forma.campos)) {
    if (!Object.hasOwn(v, k)) { if (!forma.opcionais.includes(k)) recusar('campo-ausente', `Manifesto: falta '${onde ? `${onde}.` : ''}${k}'.`, { campo: k }); continue; }
    conferirForma(v[k], f, onde ? `${onde}.${k}` : k);
  }
}

/* o que um campo cita precisa existir */
function conferirCitacoes(m) {
  const nao = (codigo, t) => recusar(codigo, `Manifesto: ${t}.`);
  const unicos = (tipo, l) => { const r = l.find((x, i) => l.indexOf(x) !== i); if (r !== undefined) recusar('id-repetido', `Manifesto: ${tipo} '${r}' aparece duas vezes.`, { id: r }); };
  unicos('arquivo', m.arquivos.map((a) => a.caminho)); unicos('clipe', m.clipes.map((c) => c.id)); unicos('nível', m.niveis.map((n) => n.nome)); unicos('material', m.materiais.map((x) => x.id));
  unicos('encaixe', (m.encaixes ?? []).map((x) => x.id)); unicos('colisor', (m.colisores ?? []).map((x) => x.id)); unicos('peça', (m.pecas ?? []).map((x) => x.id)); unicos('zona', (m.zonas ?? []).map((x) => x.nome));
  m.niveis.forEach((n, i) => { if (i && !(n.fracaoDaTela < m.niveis[i - 1].fracaoDaTela)) nao('fracao-invalida', `a fração da tela de '${n.nome}' não é menor que a do nível antes dele`); });
  const ossos = new Set(m.esqueleto?.ossos.map((o) => o.nome) ?? []);
  for (const [campo, l] of [['encaixes', m.encaixes], ['colisores', m.colisores], ['boneco', m.boneco]]) for (const x of l ?? []) if (!ossos.has(x.osso)) nao('osso-ausente', `'${campo}' cita o osso '${x.osso}', que o esqueleto não tem`);
  if (m.esqueleto?.avatar === 'humanoid' && !m.esqueleto.mapaDeOssos) nao('manifesto-invalido', 'o avatar Humanoid pede o mapa de ossos');
  if (m.esqueleto?.avatar === 'humanoid' && m.clipes.length) nao('avatar-sem-curva-de-musculo', `o avatar Humanoid não toca os ${m.clipes.length} clipes do pacote: eles são curvas de osso, e com Humanoid a Unity só anima por curva de músculo, o que deixaria o objeto parado. Use o avatar genérico (sem --avatar=humanoid), que os toca; Humanoid só serve a pacote sem clipes, para animação de fora`);
  for (const nome of Object.values(m.esqueleto?.mapaDeOssos ?? {})) if (!ossos.has(nome)) nao('osso-ausente', `o mapa de ossos aponta para '${nome}'`);
  for (const z of m.zonas ?? []) if (!m.materiais.some((x) => x.id === z.material)) nao('material-ausente', `a zona '${z.nome}' cita o material '${z.material}'`);
  for (const p of m.pecas ?? []) for (const o of p.naoCombina ?? []) if (o === p.id || !m.pecas.some((x) => x.id === o)) nao('peca-ausente', `a peça '${p.id}' não combina com '${o}', que não é outra peça`);
}

/** Devolve o manifesto, ou recusa com o código e o campo. */
export function validarManifesto(m) {
  const formato = m?.formato;
  if (formato !== FORMATO) {
    if (/^modelar\.pacote@1\.\d+$/.test(formato)) recusar('formato-mais-novo', `O pacote é '${formato}', e este leitor só conhece ${FORMATO}.`, { formato });
    recusar('formato-desconhecido', `O formato '${formato}' não é ${FORMATO}.`, { formato });
  }
  conferirForma(m, FORMA, '');
  conferirCitacoes(m);
  return m;
}

export function validarTabela(t) {
  conferirForma(t, TABELA, 'tabela');
  return t;
}

/** O que o manifesto traz de declaração, e que o relatório repete para uma contradição aparecer. */
export function declaradoDe(m) {
  const d = {
    perfil: m.perfil, licenca: m.licenca, autoria: m.autoria, commit: m.origem.commit, ficha: m.origem.ficha, classe: m.esqueleto?.classe, avatar: m.esqueleto?.avatar, mapaDeOssos: m.esqueleto?.mapaDeOssos,
    entradas: m.origem.entradas, importador: m.importador, versaoAnterior: m.versaoAnterior, tabela: m.tabela, fracoes: Object.fromEntries(m.niveis.map((n) => [n.nome, n.fracaoDaTela])),
    ...Object.fromEntries(DECLARACOES.map((k) => [k, m[k]])),
    imagens: m.materiais.some((x) => x.arquivo) ? Object.fromEntries(m.materiais.filter((x) => x.arquivo).map((x) => [x.id, x.arquivo])) : undefined,
  };
  return JSON.parse(JSON.stringify(d));
}
