/* esqueleto.js — o esqueleto dos corpos da família: o `HUMANOIDE` dos movimentos, com o mesmo nome, porque os clipes são dele, e um osso auxiliar em cada ombro.
   No golpe e na perseguição o braço dobra cerca de 100 graus e torce outros 100 em volta do próprio eixo. Com o peso dividido entre ombro e braço a
   manga some nesse giro; o auxiliar leva metade da dobra e metade da torção, e o primeiro anel do braço é todo dele. */
import { menos, unitario } from '../../../modulos/movimento/src/vetor.js';
import { HUMANOIDE } from '../../movimentos/esqueletos.js';

const pivo = (n) => HUMANOIDE.ossos.find((o) => o.nome === n).pivo;
const meioBraco = (l, outro) => ({
  nome: `meio-braco.${l}`, pai: `ombro.${l}`, pivo: pivo(`braco.${l}`), par: `meio-braco.${outro}`,
  auxiliar: { de: `braco.${l}`, eixo: unitario(menos(pivo(`antebraco.${l}`), pivo(`braco.${l}`))), giro: 0.5, torcao: 0.5 },
});
const depois = HUMANOIDE.ossos.findIndex((o) => o.nome === 'braco.D') + 1;

/** O esqueleto de todos os corpos da família: a receita o declara em ESQUELETO, e os clipes de `procedural/movimentos/` são dele. */
export const ESQUELETO_DO_CORPO = { ...HUMANOIDE, ossos: [...HUMANOIDE.ossos.slice(0, depois), meioBraco('E', 'D'), meioBraco('D', 'E'), ...HUMANOIDE.ossos.slice(depois)] };
