/* aceite.js — o que a pessoa aceitou mudar numa malha sem mudar a forma parada: `{ texto, data, de, para }`, com o sha256 de cada versão da malha antes e
 * depois. O registro vale só para a mudança que a pessoa viu: o último `para` é a malha gravada, cada `de` é o `para` anterior, e o mesmo texto não serve a
 * outro `para`. Só dados, sem relógio. */
const SHA = /^sha256:[0-9a-f]{64}$/;

/** `AAAA-MM-DD` que existe no calendário. */
export function dataExiste(data) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof data === 'string' ? data : ''); if (!m) return false;
  const [ano, mes, dia] = m.slice(1).map(Number); const bissexto = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0);
  return ano >= 2000 && mes >= 1 && mes <= 12 && dia >= 1 && dia <= [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1];
}
const dizAlgo = (texto) => typeof texto === 'string' && texto === texto.trim() && /\p{L}{2}/u.test(texto);
const recusa = (entrada) => new Error(`aceite: ${JSON.stringify(entrada)} não diz o que a pessoa disse e quando, numa data que existe; use "texto, AAAA-MM-DD"`);

/** A frase da linha de comando, "texto, AAAA-MM-DD", nas duas partes. */
export function lerAceite(entrada) {
  const m = /^([\s\S]*?)[\s,;:]*(\d{4}-\d{2}-\d{2})\s*$/.exec(typeof entrada === 'string' ? entrada : '');
  const lido = m && { texto: m[1].trim(), data: m[2] };
  if (!lido || !dizAlgo(lido.texto) || !dataExiste(lido.data)) throw recusa(entrada);
  return lido;
}

/** O que há de errado na lista de aceites de uma malha gravada, ou null. `malha` é `{ versão: sha256 }`. */
export function defeitoDosAceites(aceites, malha) {
  if (!Array.isArray(aceites) || !aceites.length) return 'os aceites são uma lista com pelo menos um';
  const versoes = Object.keys(malha ?? {}).sort(); if (!versoes.length) return 'não há aceite sem os sha256 da malha';
  const chaves = (x) => Object.keys(x ?? {}).sort().join();
  const marca = (m) => (chaves(m) === versoes.join() && versoes.every((v) => SHA.test(m[v])) ? versoes.map((v) => m[v]).join() : null);
  const ditos = new Map(); let anterior = null;
  for (let k = 0; k < aceites.length; k += 1) {
    const a = aceites[k]; const em = `aceite ${k + 1}`;
    if (chaves(a) !== 'data,de,para,texto') return `${em}: os campos são texto, data, de e para`;
    if (!dizAlgo(a.texto)) return `${em}: o texto não diz o que a pessoa disse`;
    if (!dataExiste(a.data)) return `${em}: a data ${JSON.stringify(a.data)} não existe`;
    const de = marca(a.de); const para = marca(a.para);
    if (!de || !para) return `${em}: 'de' e 'para' são os sha256 de ${versoes.join(', ')}`;
    if (de === para) return `${em}: nada mudou, e não há o que aceitar`;
    if (anterior !== null && de !== anterior) return `${em}: parte de uma malha que não é a do aceite anterior`;
    if (ditos.has(a.texto) && ditos.get(a.texto) !== para) return `${em}: o texto ${JSON.stringify(a.texto)} já aceitou outra mudança`;
    ditos.set(a.texto, para); anterior = para;
  }
  return anterior === marca(malha) ? null : 'o último aceite não é o da malha gravada';
}
