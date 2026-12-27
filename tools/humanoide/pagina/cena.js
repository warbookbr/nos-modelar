/* cena.js — o que as duas páginas têm em comum: a luz, o chão e a régua de altura. */
import { AmbientLight, BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, HemisphereLight, LineBasicMaterial, LineSegments, Scene } from 'three';

export const ALTURAS_DA_REGUA = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
export function novaCena() {
  const cena = new Scene(); cena.background = new Color(0xe6eaef);
  cena.add(new HemisphereLight(0xffffff, 0x8a93a0, 1.5), new AmbientLight(0xffffff, 0.25));
  const sol = new DirectionalLight(0xffffff, 2.2); sol.position.set(-2.5, 5, 3); cena.add(sol);
  return cena;
}
/* linhas atrás da pessoa; com a câmera sem perspectiva, a altura na tela é a altura no mundo */
export function regua(meia = 3, z = -1.2) {
  const v = [];
  for (const y of ALTURAS_DA_REGUA) v.push(-meia, y, z, meia, y, z);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v, 3));
  return new LineSegments(g, new LineBasicMaterial({ color: 0x8f99a6 }));
}
export const metros = (y) => `${y.toFixed(2).replace('.', ',')} m`;
