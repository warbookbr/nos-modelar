/* hash.js — o sha256 do clipe em JSON com as chaves em ordem, que a aprovação guarda. Fica à parte porque usa `node:crypto`. */
import { createHash } from 'node:crypto';

export function jsonEmOrdem(v) {
  if (Array.isArray(v)) return `[${v.map(jsonEmOrdem).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${jsonEmOrdem(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}
export const hashDoClipe = (clipe) => createHash('sha256').update(jsonEmOrdem(clipe)).digest('hex');
