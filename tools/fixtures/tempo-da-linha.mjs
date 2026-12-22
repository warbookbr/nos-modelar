/* tempo-da-linha.mjs — o cronômetro dos testes que cobram tempo de um cálculo: o processador que a própria linha gastou, em milissegundo.
 * O relógio de parede não serve, porque os testes dividem a máquina e a espera entra na conta: em 2026-12-22 a mesma árvore reprovou
 * três testes numa bateria e outro na seguinte, todos dentro do teto quando sozinhos. O do processo inteiro também não, porque soma as
 * linhas auxiliares do Node. Só vale para cálculo na própria linha: espera, arquivo e processo filho se medem pelo relógio. */
export function milissegundosDaLinha() {
  const { user, system } = process.threadCpuUsage();
  return (user + system) / 1000;
}
