/* sala.js — o estúdio que o metal do robô realista reflete, o mesmo nas folhas de imagem e na página de movimento. */
import * as THREE from 'three';

const passo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/* o estúdio que o metal reflete: cúpula em degradê, do chão meio escuro ao alto claro, e caixas de luz de borda esfumada. A borda dura de um painel estreito vira faixa na casca redonda */
export function estudio() {
  const cena = new THREE.Scene(), cupula = new THREE.SphereGeometry(20, 48, 32), p = cupula.getAttribute('position');
  const cor = new Float32Array(p.count * 3), tom = [[-1, 0.2], [-0.3, 0.26], [-0.02, 0.46], [0.2, 0.42], [0.5, 0.66], [1, 1.05]];
  for (let i = 0; i < p.count; i += 1) {
    const y = p.getY(i) / 20, k = Math.max(1, tom.findIndex(([h]) => h >= y)), [[a, va], [b, vb]] = [tom[k - 1], tom[k]];
    cor.fill(va + ((vb - va) * (y - a)) / (b - a), 3 * i, 3 * i + 3);
  }
  cupula.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  cena.add(new THREE.Mesh(cupula, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  /* [direção, largura, altura, intensidade]: a principal, a do outro lado, o teto, o recorte de trás e o enchimento da frente */
  for (const [d, w, h, i] of [[[-0.6, 0.45, 0.65], 9, 12, 3], [[0.95, 0.2, 0.25], 6, 15, 2.2], [[0, 1, 0.15], 13, 11, 1.5], [[0.35, 0.3, -0.9], 7, 12, 2.2], [[0.25, 0.05, 0.95], 7, 9, 0.7], [[-0.95, 0.1, -0.35], 5, 13, 1.6]]) {
    const geometria = new THREE.PlaneGeometry(w, h, 24, 24), q = geometria.getAttribute('position'), tinta = new Float32Array(q.count * 3);
    for (let k = 0; k < q.count; k += 1) tinta.fill(i * passo((0.5 - Math.abs(q.getX(k)) / w) / 0.3) * passo((0.5 - Math.abs(q.getY(k)) / h) / 0.3), 3 * k, 3 * k + 3);
    geometria.setAttribute('color', new THREE.BufferAttribute(tinta, 3));
    const painel = new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    painel.position.set(...d).normalize().multiplyScalar(14); painel.lookAt(0, 0, 0); cena.add(painel);
  }
  return cena;
}
