/* realista-nivel-principal-motores.js — os 23 motores do nível principal, no lugar e com as medidas dos do realista, com 16 a 24 lados. O que o realista tem e aqui fica: o
   chanfro das faces que se veem e o rego do meio dos discos de borda mais exposta. A face sem chanfro fica chapada, com a normal dela, porque pela folga do motor ela ainda aparece. O vinco é o de 40 graus do realista. Milímetro. */
import { aneis, no3 } from './realista-nivel-perto-formas.js';
import { soma } from '../../../modulos/movimento/src/vetor.js';

/* Por motor, sem o lado: os lados, as faces com chanfro (-1 a de menor posição no eixo, 1 a de maior, no lado esquerdo) e o rego na borda. A escolha vem de quanto cada face e cada borda
   aparecem no realista, medido em 36 vistas em repouso: o rego, que custa seis triângulos por lado, fica no tronco, no quadril, no joelho e no cotovelo, que têm a borda mais exposta. */
export const MOTORES_DO_PRINCIPAL = Object.freeze({
  tronco: { n: 24, faces: [], rego: true },
  'quadril-inclinar': { n: 16, faces: [1], rego: false },
  'quadril-abrir': { n: 20, faces: [-1], rego: true },
  coxa: { n: 16, faces: [], rego: false },
  canela: { n: 20, faces: [-1, 1], rego: true },
  tornozelo: { n: 16, faces: [1], rego: false },
  pe: { n: 16, faces: [-1, 1], rego: false },
  'ombro-inclinar': { n: 16, faces: [], rego: false },
  'ombro-abrir': { n: 20, faces: [], rego: false },
  braco: { n: 20, faces: [], rego: false },
  antebraco: { n: 20, faces: [], rego: true },
  mao: { n: 16, faces: [], rego: false },
});
const REGO = 1.6;

function disco({ eixo, centro, diametro, espessura }, { n, faces, rego }, lado) {
  const r = diametro / 2, h = espessura / 2, b = Math.min(3, h * 0.25);
  /* no lado direito, o eixo x espelha e as faces trocam */
  const tem = (s) => faces.includes(eixo === 0 ? s * lado : s);
  const perfil = [
    ...(tem(-1) ? [[r - b, -h], [r, -h + b]] : [[r, -h]]),
    ...(rego ? [[r, -REGO], [r - REGO, 0], [r, REGO]] : []),
    ...(tem(1) ? [[r, h - b], [r - b, h]] : [[r, h]]),
  ];
  return aneis(perfil.map(([raio, ao]) => Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return soma(centro, no3(eixo, ao, raio * Math.cos(t), raio * Math.sin(t)));
  })), { vinco: 40 });
}

/** As peças dos 23 motores, cada uma no osso pai do motor que gira; `ossos` são os do esqueleto de motores. */
export function motores(arranjo, ossos) {
  return ossos.filter((o) => o.pai !== null).map((o) => {
    const q = arranjo.motores[o.nome], tipo = MOTORES_DO_PRINCIPAL[o.nome.replace(/\.[ED]$/, '')];
    return { nome: `motor-${o.nome}`, osso: o.pai, material: 'preto', motor: { osso: o.nome, ...q }, ...disco(q, tipo, o.nome.endsWith('.D') ? -1 : 1) };
  });
}
