/* manifesto.js — o `modelar.pacote@1`: a forma do pacote.json, e a recusa de tudo o que ela não declara. Versão nova ganha aqui uma
   migração; formato desconhecido é recusado. */
import { recusar } from './base.js';

export const FORMATO = 'modelar.pacote@1';
export const LICENCA_PADRAO = 'uso próprio, todos os direitos reservados';
export const PERFIS = Object.freeze(['celular', 'web', 'pc', 'realista']);
export const PAPEIS = Object.freeze(['nivel', 'relatorio', 'esqueleto', 'clipes', 'movimentos']);
export const ID = /^[a-z0-9][a-z0-9-]*$/;
export const VERSAO = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

const de = (nome, serve) => ({ nome, serve });
const texto = de('um texto', (v) => typeof v === 'string' && v.length > 0);
const numero = de('um número', Number.isFinite);
const positivo = de('um número que não é negativo', (v) => Number.isFinite(v) && v >= 0);
const inteiro = de('um inteiro que não é negativo', (v) => Number.isInteger(v) && v >= 0);
const logico = de('verdadeiro ou falso', (v) => typeof v === 'boolean');
const sha = de('um sha256', (v) => /^[0-9a-f]{64}$/.test(v));
const um = (...v) => de(`um de ${v.join(', ')}`, (x) => v.includes(x));
const padrao = (nome, r) => de(nome, (v) => typeof v === 'string' && r.test(v));
const lista = (item) => ({ lista: item });
const obj = (campos, opcionais = []) => ({ campos, opcionais });
const ouNulo = (forma) => ({ ouNulo: forma });
const mapaDeTextos = { mapa: texto };
const nomes = lista(texto);

const CLIPE = obj({
  id: texto, sha256: sha, duracao: positivo, repete: logico, velocidade: ouNulo(lista(numero)),
  contatos: lista(obj({ apoio: texto, ponto: texto, de: positivo, ate: positivo, arrasta: logico }, ['apoio', 'ponto', 'arrasta'])),
  eventos: lista(obj({ nome: texto, tempo: positivo })),
});
export const FORMA = obj({
  formato: um(FORMATO), id: padrao('minúsculas, números e hífen', ID), versao: padrao('maior.menor.correção', VERSAO), perfil: um(...PERFIS),
  licenca: texto, autoria: texto,
  origem: obj({ gerador: texto, commit: texto, ficha: obj({ nome: texto, sha256: sha }), movimentos: obj({ sha256: sha }), entradas: lista(obj({ nivel: texto, bytes: inteiro, sha256: sha })) }, ['commit', 'ficha', 'movimentos']),
  nomeDaCena: texto,
  arquivos: lista(obj({ papel: um(...PAPEIS), caminho: texto, bytes: inteiro, sha256: sha })),
  esqueleto: ouNulo(obj({ classe: padrao('16 dígitos hexadecimais', /^[0-9a-f]{16}$/), sha256: sha, ossos: nomes, mapaDeOssos: mapaDeTextos }, ['mapaDeOssos'])),
  clipes: lista(CLIPE),
  niveis: lista(obj({ nome: padrao('minúsculas, números e hífen', ID), arquivo: texto, fracaoDaTela: positivo, triangulos: inteiro, vertices: inteiro, nos: nomes, malhas: nomes })),
  materiais: lista(obj({ id: texto, classe: um('opaco', 'emissivo', 'recorte', 'transparente'), imagem: ouNulo(sha), cor: um('vertice', 'material'), fundidos: nomes, niveis: nomes })),
}, ['autoria']);

function conferirForma(v, forma, onde) {
  const nao = (m, codigo = 'manifesto-invalido') => recusar(codigo, `Manifesto: '${onde || 'pacote'}' ${m}.`, { campo: onde });
  if (forma.ouNulo) { if (v !== null) conferirForma(v, forma.ouNulo, onde); return; }
  if (forma.serve) { if (!forma.serve(v)) nao(`precisa ser ${forma.nome}`); return; }
  if (forma.lista) { if (!Array.isArray(v)) nao('precisa ser uma lista'); v.forEach((x, i) => conferirForma(x, forma.lista, `${onde}[${i}]`)); return; }
  if (!v || typeof v !== 'object' || Array.isArray(v)) nao('precisa ser um objeto');
  if (forma.mapa) { for (const [k, x] of Object.entries(v)) conferirForma(x, forma.mapa, `${onde}.${k}`); return; }
  for (const k of Object.keys(v)) if (!Object.hasOwn(forma.campos, k)) recusar('campo-desconhecido', `Manifesto: o campo '${onde ? `${onde}.` : ''}${k}' não existe em ${FORMATO}.`, { campo: k });
  for (const [k, f] of Object.entries(forma.campos)) {
    if (!Object.hasOwn(v, k)) { if (!forma.opcionais.includes(k)) recusar('campo-ausente', `Manifesto: falta '${onde ? `${onde}.` : ''}${k}'.`, { campo: k }); continue; }
    conferirForma(v[k], f, onde ? `${onde}.${k}` : k);
  }
}

/** Devolve o manifesto, ou recusa com o código e o campo. */
export function validarManifesto(m) {
  if (m?.formato !== FORMATO) recusar('formato-desconhecido', `O formato '${m?.formato}' não é ${FORMATO}.`, { formato: m?.formato });
  conferirForma(m, FORMA, '');
  for (const [tipo, l] of [['arquivo', m.arquivos.map((a) => a.caminho)], ['clipe', m.clipes.map((c) => c.id)], ['nível', m.niveis.map((n) => n.nome)], ['material', m.materiais.map((x) => x.id)]]) {
    const r = l.find((x, i) => l.indexOf(x) !== i);
    if (r !== undefined) recusar('id-repetido', `Manifesto: ${tipo} '${r}' aparece duas vezes.`, { id: r });
  }
  return m;
}
