/* golpe-erguido.mjs — o golpe-a com o braço quase na vertical e fechado, como foi até 2026-12-27. Nenhum clipe de hoje sobe tanto o braço, e os testes da malha do ombro e da
 * manga continuam a cobrá-la nessa pose. */
import { escolher, resolver } from '../movimento/biblioteca.mjs';

export function golpeErguido() {
  const [v] = escolher(['golpe-a']); const movimento = structuredClone(v.movimento); const pose = movimento.poses.find((p) => p.tempo === 0.4);
  Object.assign(pose.giros['braco.D'], { flexao: 158, abertura: -18 }); pose.giros['ombro.D'].elevacao = 28;
  return resolver([{ ...v, movimento }])[0].clipe;
}
