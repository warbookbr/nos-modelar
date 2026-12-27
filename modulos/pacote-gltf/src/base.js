/* base.js — o que o módulo inteiro usa: a recusa com código, o JSON em ordem, o sha256 e a ordem de texto igual em qualquer sistema. */
import { createHash } from 'node:crypto';

export class ErroDoPacote extends Error {
  constructor(codigo, mensagem, detalhes = {}) {
    super(mensagem);
    this.name = 'ErroDoPacote';
    this.codigo = codigo;
    this.detalhes = detalhes;
  }
}
export const recusar = (codigo, mensagem, detalhes) => { throw new ErroDoPacote(codigo, mensagem, detalhes); };

/** Comparação por código de caractere: `localeCompare` muda com a máquina. */
export const ordemDeTexto = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const emOrdem = (v) => (Array.isArray(v) ? v.map(emOrdem)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, emOrdem(v[k])])) : v);
export const canonico = (v) => JSON.stringify(emOrdem(v));
export const sha256 = (dados) => createHash('sha256').update(dados).digest('hex');
/** O texto de um arquivo .json do pacote: sempre `\n`, sempre os mesmos bytes. */
export const jsonDeArquivo = (v) => new TextEncoder().encode(`${JSON.stringify(v, null, 1)}\n`);
export const lerJson = (bytes, nome) => {
  try { return JSON.parse(new TextDecoder().decode(bytes)); } catch { return recusar('json-invalido', `'${nome}' não é um JSON válido.`, { arquivo: nome }); }
};
