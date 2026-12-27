/* contrato.js — a recusa dos formatos do humanoide: diz a camada (o formato), o campo e o valor. */
export class ErroDoContrato extends Error {
  constructor(camada, campo, valor, motivo) {
    const escrito = JSON.stringify(valor) ?? String(valor);
    super(`camada '${camada}', campo '${campo}' = ${escrito.length > 80 ? `${escrito.slice(0, 80)}...` : escrito}: ${motivo}`);
    this.name = 'ErroDoContrato'; this.camada = camada; this.campo = campo; this.valor = valor;
  }
}
export const ehObjeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
/* recusa o campo desconhecido e o que falta */
export function conferirCampos(camada, dado, campos, prefixo = '') {
  if (!ehObjeto(dado)) throw new ErroDoContrato(camada, prefixo || 'o contrato', dado, 'não é um objeto');
  for (const k of Object.keys(dado)) if (!campos.includes(k)) throw new ErroDoContrato(camada, `${prefixo}${k}`, dado[k], `o campo não existe; existem: ${campos.join(', ')}`);
  for (const k of campos) if (!Object.hasOwn(dado, k)) throw new ErroDoContrato(camada, `${prefixo}${k}`, undefined, 'o campo falta');
}
