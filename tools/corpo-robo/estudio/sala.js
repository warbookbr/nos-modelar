/* sala.js — o estúdio que o metal do robô realista reflete, o mesmo nas folhas de imagem e na página de movimento. */
import * as THREE from 'three';

/* o estúdio que o metal reflete: cúpula em degradê, do chão escuro ao alto claro, e painéis de luz */
export function estudio() {
  const cena = new THREE.Scene(), cupula = new THREE.SphereGeometry(20, 48, 32), p = cupula.getAttribute('position');
  const cor = new Float32Array(p.count * 3), tom = [[-1, 0.1], [-0.25, 0.17], [-0.02, 0.5], [0.12, 0.3], [0.45, 0.5], [1, 0.95]];
  for (let i = 0; i < p.count; i += 1) {
    const y = p.getY(i) / 20, k = Math.max(1, tom.findIndex(([h]) => h >= y)), [[a, va], [b, vb]] = [tom[k - 1], tom[k]];
    cor.fill(va + ((vb - va) * (y - a)) / (b - a), 3 * i, 3 * i + 3);
  }
  cupula.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  cena.add(new THREE.Mesh(cupula, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  /* [direção, largura, altura, intensidade]: a principal, a faixa do outro lado, o teto e o recorte de trás */
  for (const [d, w, h, i] of [[[-0.6, 0.5, 0.65], 5, 9, 3.6], [[0.95, 0.15, 0.25], 2, 13, 3.2], [[0, 1, 0.1], 10, 8, 1.3], [[0.35, 0.3, -0.9], 3, 10, 2.6], [[0.3, 0.1, 0.95], 2, 8, 1.2]]) {
    const painel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide }));
    painel.position.set(...d).normalize().multiplyScalar(14); painel.lookAt(0, 0, 0); cena.add(painel);
  }
  return cena;
}
