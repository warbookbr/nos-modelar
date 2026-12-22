/* destino-da-peca.js — o arquivo que a pessoa quer da peça, declarado no `PLANO`.
 *
 * `destino` é opcional: sem ele a peça fecha sem exportar. O caminho é relativo à pasta da peça e mora em `exportacoes/`, que o repositório
 * ignora, porque o arquivo se gera de novo da receita. `oQue: 'objeto'` pede a montagem inteira, e só os formatos que levam mais de uma peça o
 * aceitam. `unidade` vale para STEP e OBJ, que não têm uma fixa. */
export const FORMATOS_DE_DESTINO = Object.freeze({
  step: Object.freeze({ extensao: '.step', oQue: ['peca'], comUnidade: true }),
  obj: Object.freeze({ extensao: '.obj', oQue: ['peca'], comUnidade: true }),
  glb: Object.freeze({ extensao: '.glb', oQue: ['peca', 'objeto'], comUnidade: false }),
  /* a ficha sai numa pasta: o JSON e a malha dele */
  ficha: Object.freeze({ extensao: '', oQue: ['objeto'], comUnidade: false }),
});
const UNIDADES = Object.freeze(['mm', 'cm', 'm']);
export const EXEMPLO_DE_DESTINO = "destino: { formato: 'step', caminho: 'exportacoes/peca.step' }";
const CAMINHO = /^exportacoes(?:\/[A-Za-z0-9_][A-Za-z0-9_.-]*)+$/;

/** O destino na forma canônica `{ formato, caminho, oQue, unidade? }`; recusa o que não vale dizendo o que se espera. */
export function normalizarDestino(valor, { quem = 'PLANO' } = {}) {
  const falhar = (mensagem) => { throw new TypeError(`${quem}: ${mensagem}; por exemplo ${EXEMPLO_DE_DESTINO}.`); };
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) falhar(`'destino' recebeu ${JSON.stringify(valor)}; esperado { formato, caminho, oQue?, unidade? }`);
  const sobra = Object.keys(valor).find((k) => !['formato', 'caminho', 'oQue', 'unidade'].includes(k));
  if (sobra) falhar(`'destino.${sobra}' não é permitido; esperado { formato, caminho, oQue?, unidade? }`);
  const { formato, caminho, oQue, unidade } = valor;
  const regra = Object.hasOwn(FORMATOS_DE_DESTINO, formato ?? '') ? FORMATOS_DE_DESTINO[formato] : falhar(`'destino.formato' recebeu ${JSON.stringify(formato)}; esperado um de ${Object.keys(FORMATOS_DE_DESTINO).join(', ')}`);
  if (typeof caminho !== 'string' || !CAMINHO.test(caminho) || !caminho.endsWith(regra.extensao)) {
    falhar(`'destino.caminho' recebeu ${JSON.stringify(caminho)}; esperado um caminho relativo à pasta da peça dentro de exportacoes/${regra.extensao ? `, terminado em ${regra.extensao}` : ''}, com letras sem acento, dígitos, ponto, hífen e sublinhado`);
  }
  const alvo = oQue ?? regra.oQue[0];
  if (!regra.oQue.includes(alvo)) falhar(`'destino.oQue' recebeu ${JSON.stringify(alvo)}; o formato ${formato} aceita ${regra.oQue.join(' ou ')}`);
  if (unidade !== undefined && (!regra.comUnidade || !UNIDADES.includes(unidade))) falhar(`'destino.unidade' recebeu ${JSON.stringify(unidade)}; ${regra.comUnidade ? `esperado ${UNIDADES.join(', ')}` : `o formato ${formato} não a aceita`}`);
  return { formato, caminho, oQue: alvo, ...(regra.comUnidade ? { unidade: unidade ?? 'mm' } : {}) };
}
