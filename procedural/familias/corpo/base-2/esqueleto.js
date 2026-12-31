/* esqueleto.js — o esqueleto de cada versão da base 2: o do corpo de hoje mais os ossos auxiliares da versão. O auxiliar leva uma fração da dobra (`giro`) e da torção
 * (`torcao`) do osso de que é parte, e é o que segura o volume da junta. */
import { conferirAuxiliares } from '../../../nucleo/animacao.js';
import { ESQUELETO_DO_CORPO } from '../esqueleto.js';

const R = Math.SQRT1_2;
const EIXO = { braco: [R, -R, 0], antebraco: [R, -R, 0], coxa: [0, -1, 0], canela: [0, -1, 0] };
const aux = (nome, de, giro, torcao = giro) => ({ nome: `${nome}.E`, auxiliar: { de: `${de}.E`, eixo: EIXO[de], giro, torcao } });

const JOELHO = aux('meio-canela', 'canela', 0.5);
const COTOVELO = aux('meio-antebraco', 'antebraco', 0.5);
const QUADRIL = aux('meio-coxa', 'coxa', 0.5, 0.33);
const MEIO_BRACO = aux('meio-braco', 'braco', 0.5);

/* no alto, o ombro tem três auxiliares: a dobra anda pouco à frente da torção, que se espalha até o meio do braço. Com a dobra mais adiantada (0,5, 0,85 e 1) o alto do
 * ombro inchava para fora com o braço erguido e estreitava logo abaixo */
export const AUXILIARES = {
  alto: [JOELHO, COTOVELO, aux('quarto-braco', 'braco', 0.4, 0.22), aux('meio-braco', 'braco', 0.72, 0.47), aux('fim-braco', 'braco', 0.95, 0.75), QUADRIL],
  medio: [MEIO_BRACO, JOELHO, COTOVELO, QUADRIL],
  leve: [MEIO_BRACO, JOELHO],
};

const direito = (o) => ({ nome: o.nome.replace(/E$/, 'D'), auxiliar: { ...o.auxiliar, de: o.auxiliar.de.replace(/E$/, 'D'), eixo: [-o.auxiliar.eixo[0] + 0, o.auxiliar.eixo[1], o.auxiliar.eixo[2]] } });

/** O esqueleto do corpo com os auxiliares pedidos. O que já existe troca de valores no lugar; o novo entra logo depois do par direito do osso de que é parte. */
export function esqueletoCom(extra) {
  const base = ESQUELETO_DO_CORPO.ossos, ossos = [...base];
  for (const x of extra) {
    const par = [x, direito(x)];
    if (base.some((o) => o.nome === x.nome)) { for (const y of par) { const i = ossos.findIndex((o) => o.nome === y.nome); ossos[i] = { ...ossos[i], auxiliar: y.auxiliar }; } continue; }
    const de = base.find((o) => o.nome === x.auxiliar.de);
    const novos = par.map((o, i) => { const d = base.find((q) => q.nome === o.auxiliar.de); return { nome: o.nome, pai: d.pai, pivo: d.pivo, par: par[1 - i].nome, auxiliar: o.auxiliar }; });
    ossos.splice(ossos.findIndex((o) => o.nome === de.par) + 1, 0, ...novos);
  }
  conferirAuxiliares(ossos); return { ...ESQUELETO_DO_CORPO, ossos };
}
