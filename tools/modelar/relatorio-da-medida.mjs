/* relatorio-da-medida.mjs — o relatório da medida reprovada, sem os avisos que não reprovam, para quem o grava e para quem o mostra.
 *
 * O relatório da rodada tem teto de tamanho. Os avisos do `descrever` saem antes das reprovações, e o corte pelo fim levava a causa embora:
 * a regra 10 do lugar procura nele a parte prometida e não entregue. Por isso os avisos saem antes do corte. Puro: não lê arquivo. */

export const LIMITE_DO_RELATORIO = 2000;
export const cortar = (texto) => (texto.length > LIMITE_DO_RELATORIO ? `${texto.slice(0, LIMITE_DO_RELATORIO - 1)}…` : texto);

/** O relatório da medida sem os blocos de aviso, que não reprovam e se leem como causa. O cabeçalho de quem reprovou fica; o texto que é só aviso volta inteiro. */
export function semAvisos(relatorio) {
  const blocos = String(relatorio).split(/\n[ \t]*(?=\n)/).map((b) => b.split('\n').filter((l) => l.trim())).filter((b) => b.length);
  const fica = blocos.flatMap((linhas) => {
    const inicio = /reprovou '[^']*':$/.test(linhas[0]) ? 1 : 0;
    const aviso = /^\s*(AVISO: |\d+ AVISO\(S\) )/.test(linhas[inicio] ?? '') || linhas.some((l) => /^\s*\(aviso: .*não reprova\)$/.test(l));
    return aviso ? linhas.slice(0, inicio) : linhas;
  });
  return fica.some((l) => !/reprovou '[^']*':$/.test(l)) ? fica.join('\n') : relatorio;
}

/** As falhas da medida num texto só, dentro do teto. Os avisos saem de cada falha em separado, para o aviso do fim de uma não levar a seguinte. */
export const relatorioDasFalhas = (falhas) => cortar(falhas.map(semAvisos).join('\n'));
