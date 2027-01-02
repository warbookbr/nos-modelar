/* realista-porte.js — o robô realista em outro porte: as peças são desenhadas uma vez, nas medidas de `MODELO`, e levadas às de outra ficha por uma deformação contínua do espaço. Em volta de cada junta ela é uma
 * semelhança, com a escala do motor dali, e por isso eixo, folga e giro seguem certos; entre as juntas, o osso estica ou encolhe até o comprimento da ficha. Dentro de um osso a deformação não dobra sobre si, então
 * peça que não atravessa outra no modelo não atravessa no porte novo. Entre ossos diferentes quem confere é a medida de contato. Milímetro no repouso. */
import { unitario } from '../../../modulos/movimento/src/vetor.js';
import { posicoesDaFicha } from './esqueleto.js';
import { ErroDeFicha, alturaDoQuadril } from './ficha.js';

/** As medidas em que as peças estão desenhadas, com os nomes da ficha. */
export const MODELO = Object.freeze({
  altura: 1300, coxa: 315, canela: 315, ombroAoPunho: 468, alturaDoTornozelo: 62, cinturaAcimaDoQuadril: 105, alturaDoOmbro: 1040, distanciaEntreQuadris: 170, meiaLarguraEntreOmbros: 180, bracoAcimaDoCotovelo: 240,
  palmaAoEixo: 32, larguraTotal: 450, espessuraDoTronco: 210, pe: { comprimento: 200, largura: 84 },
  motorGrande: { diametro: 100, espessura: 50 }, motorMedio: { diametro: 78, espessura: 44 }, motorPequeno: { diametro: 50, espessura: 34 }, folgaDeGiro: 3, folgaParada: 2, espessuraDaCarcaca: 3,
});
const MEDIDAS = Object.keys(MODELO), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Se a ficha tem as medidas do modelo, e as peças saem como foram desenhadas. */
export const noModelo = (f) => MEDIDAS.every((k) => igual(f[k], MODELO[k]));

/* ---- as curvas: retas onde há junta e uma cúbica entre elas ---- */
const suave = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
/* a altura: `zonas` [de, até, escala, no modelo, na ficha], em ordem; dentro de cada uma a reta que leva `no modelo` a `na ficha`, e entre duas a cúbica que continua as duas inclinações */
function curva(nome, zonas) {
  const reta = ([, , s, a, b]) => (v) => b + s * (v - a);
  const pontes = zonas.slice(1).map((z, i) => {
    const antes = zonas[i], de = antes[1], ate = z[0], p = reta(antes)(de), q = reta(z)(ate), L = ate - de, media = (q - p) / L, [s0, s1] = [antes[2], z[2]];
    /* com a inclinação do meio abaixo de um terço da das pontas, a cúbica volta para trás */
    if (!(media > Math.max(s0, s1) / 3)) throw new ErroDeFicha(`${nome}: entre as juntas sobram ${Math.round(q - p)} mm para um trecho que pede pelo menos ${Math.ceil((Math.max(s0, s1) / 3) * L)}; motor menor ou osso mais comprido`);
    return { de, ate, f: (v) => { const t = (v - de) / L, u = 1 - t; return p * (1 + 2 * t) * u * u + s0 * L * t * u * u + q * t * t * (3 - 2 * t) - s1 * L * t * t * u; } };
  });
  return (v) => { const ponte = pontes.find((x) => v > x.de && v < x.ate); return ponte ? ponte.f(v) : reta(zonas.findLast((z) => v >= z[0]) ?? zonas[0])(v); };
}
/* a escala de través ou um desvio: o valor de cada zona, com passagem suave entre elas */
const faixa = (zonas) => (v) => {
  const i = zonas.findLastIndex((z) => v >= z[0]);
  if (i < 0) return zonas[0][2];
  const [, ate, s] = zonas[i], z = zonas[i + 1];
  return v <= ate || !z ? s : s + (z[2] - s) * suave((v - ate) / (z[0] - ate));
};

/* até onde vai a casca do tronco para o lado: até ali ela abre por igual, sem entortar o que leva desenhado, e dali para fora o motor do ombro só se desloca */
const LADO_DA_CASCA = 108, abre = (l) => Math.min(1, l / LADO_DA_CASCA);

/* a ficha diz o diâmetro dos motores e a altura; a espessura, a mão e o tronco acompanham: o que ela pedisse fora disso seria ignorado, e por isso é recusado */
const TOLERANCIA = 0.05;
function acompanham(f, { G, M, H }) {
  const pares = [
    ['motorGrande.espessura', f.motorGrande.espessura, MODELO.motorGrande.espessura * G], ['motorMedio.espessura', f.motorMedio.espessura, MODELO.motorMedio.espessura * M], ['motorPequeno.diametro', f.motorPequeno.diametro, MODELO.motorPequeno.diametro * H], ['motorPequeno.espessura', f.motorPequeno.espessura, MODELO.motorPequeno.espessura * H],
    ['palmaAoEixo', f.palmaAoEixo, MODELO.palmaAoEixo * H], ['espessuraDoTronco', f.espessuraDoTronco, MODELO.espessuraDoTronco * M], ['larguraTotal', f.larguraTotal, 2 * (f.meiaLarguraEntreOmbros + (MODELO.larguraTotal / 2 - MODELO.meiaLarguraEntreOmbros) * M)],
  ];
  for (const [campo, veio, pede] of pares) if (Math.abs(veio - pede) > TOLERANCIA * pede) throw new ErroDeFicha(`"${campo}" é ${veio}; no nível realista ele acompanha a altura e os motores maiores, e fica perto de ${Math.round(pede * 10) / 10}`);
}

/* o vão entre a palma e o lado da coxa com o braço caído: os dedos soltos fecham para dentro dele, e fecham menos quando ele encolhe. Abaixo do mínimo a mão raspa na perna */
const MEIA_COXA = 47, VAO_DA_MAO = MODELO.meiaLarguraEntreOmbros - MODELO.palmaAoEixo - MODELO.distanciaEntreQuadris / 2 - MEIA_COXA, VAO_MINIMO = 3;
/* ao virar, quanto mais largo o quadril para a altura das pernas, mais ele fecha; acima disto o suporte dele bate no motor de inclinar */
const LARGURA_DO_QUADRIL = 0.285;
const alturaDaMao = (f) => f.alturaDoOmbro - f.ombroAoPunho - f.alturaDoTornozelo - f.canela;
function soltura(f, { G, H }) {
  const vao = f.meiaLarguraEntreOmbros - MODELO.palmaAoEixo * H - f.distanciaEntreQuadris / 2 - MEIA_COXA * G, q = f.distanciaEntreQuadris / alturaDoQuadril(f);
  if (vao < VAO_MINIMO * H) throw new ErroDeFicha(`com o braço caído sobram ${vao.toFixed(1)} mm entre a palma e a coxa; são precisos ${(VAO_MINIMO * H).toFixed(1)}: aumente "meiaLarguraEntreOmbros" (ombros) ou diminua "distanciaEntreQuadris" (quadris)`);
  if (q > LARGURA_DO_QUADRIL) throw new ErroDeFicha(`"distanciaEntreQuadris" ${f.distanciaEntreQuadris} é ${q.toFixed(3)} da altura do quadril; no nível realista vai até ${LARGURA_DO_QUADRIL}, porque ao virar o quadril bateria no motor: diminua a distância (quadris) ou alongue as pernas (pernas)`);
  /* a coxa engrossa para cima: com a mão mais alta em relação ao joelho que no modelo, os dedos têm menos lugar */
  const sobe = Math.max(0, (alturaDaMao(f) - H * alturaDaMao(MODELO)) / H);
  return Math.min(1, vao / (VAO_DA_MAO * H)) * Math.max(0, 1 - sobe / 60);
}

const DO_BRACO = /^(ombro-|braco|antebraco|mao|indicador|medio|anelar|minimo|polegar)/, DA_PERNA = /^(quadril-|coxa|canela|tornozelo|pe\.)/;

/** A deformação do modelo à ficha: `levar(osso)` devolve a função de ponto a ponto da peça daquele osso. */
export function porteDaFicha(f) {
  const a = posicoesDaFicha(MODELO), b = posicoesDaFicha(f), G = f.motorGrande.diametro / MODELO.motorGrande.diametro, M = f.motorMedio.diametro / MODELO.motorMedio.diametro, H = f.altura / MODELO.altura;
  acompanham(f, { G, M, H });
  const solta = soltura(f, { G, H });
  const zona = (de, ate, escala, no, para) => [de, ate, escala, no, para];
  /* a perna: o chão, o tornozelo com as lâminas da canela, o joelho e o quadril com o motor de girar */
  const quadril = zona(a.quadril - 128, a.quadril + 48, G, a.quadril, b.quadril), joelho = zona(a.joelho - 44, a.joelho + 44, G, a.joelho, b.joelho), tornozelo = zona(a.tornozelo - 22, a.tornozelo + 62, M, a.tornozelo, b.tornozelo);
  const yPerna = curva('perna', [zona(-1, 0, M, 0, 0), tornozelo, joelho, quadril]), sPerna = faixa([tornozelo, joelho, quadril]);
  /* o pé acompanha o motor perto do eixo e as medidas dele nas pontas */
  const meioPe = MODELO.pe.largura / 2, zPe = curva('pé', [zona(a.calcanhar - 9, a.calcanhar, M, a.calcanhar, b.calcanhar), zona(-22, 30, M, 0, 0), zona(a.ponta, a.ponta + 9, M, a.ponta, b.ponta)]);
  const xPe = curva('largura do pé', [zona(-meioPe - 9, -meioPe, M, -meioPe, -f.pe.largura / 2), zona(-20, 20, M, 0, 0), zona(meioPe, meioPe + 9, M, meioPe, f.pe.largura / 2)]);
  /* o braço: o ombro com o motor de girar, o cotovelo e o punho com a mão inteira, que acompanha a altura do robô, como a caixa e o medidor que ela pega */
  const punho = zona(0, a.punho + 42, H, a.punho, b.punho), cotovelo = zona(a.cotovelo - 44, a.cotovelo + 42, M, a.cotovelo, b.cotovelo), ombro = zona(a.ombro - 76, a.ombro + 200, M, a.ombro, b.ombro);
  const yBraco = curva('braço', [punho, cotovelo, ombro]), sBraco = faixa([[punho[0], a.punho + 150, H], cotovelo, ombro]);
  /* o meio do corpo: o quadril, a cintura, a altura dos ombros até a borda da casca, onde a gola se apoia, e a cabeça, que acompanha a altura do robô */
  const cintura = zona(a.cintura - 13, a.cintura + 46, M, a.cintura, b.cintura), ombros = zona(a.ombro - 50, a.ombro + 49, M, a.ombro, b.ombro), cabeca = zona(a.ombro + 71, 1e4, H, MODELO.altura, f.altura);
  const yMeio = curva('tronco', [zona(-1e4, quadril[1], G, a.quadril, b.quadril), cintura, ombros, cabeca]), sMeio = faixa([quadril, cintura, ombros, cabeca]);
  const desvio = (zonas) => faixa(zonas.map(([z, d]) => [z[0], z[1], d]));
  /* o que falta para o eixo do quadril e o do ombro caírem no lugar entra no miolo, antes de chegar à junta */
  const dQuadril = desvio([[quadril, b.ladoDoQuadril - G * a.ladoDoQuadril], [cintura, 0]]), dOmbro = desvio([[cintura, 0], [[a.cintura + 60, ombros[1]], b.ladoDoOmbro - M * a.ladoDoOmbro], [cabeca, 0]]);
  const meio = ([x, y, z]) => { const l = Math.abs(x), s = sMeio(y), v = s * l + dQuadril(y) * suave(l / 40) + dOmbro(y) * abre(l); return [x < 0 ? -v : v, yMeio(y), s * z]; };
  const membro = (lado, X0, X1, altura, escala) => ([x, y, z]) => { const s = escala(y); return [lado * (X1 + s * (lado * x - X0)), altura(y), s * z]; };
  const pe = (lado) => ([x, y, z]) => [lado * (b.ladoDoQuadril + xPe(lado * x - a.ladoDoQuadril)), yPerna(y), zPe(z)];
  return {
    /* quanto o desenho cresceu em cada região */
    solta, escalas: { quadril: G, ombro: M, cintura: M, cabeca: H },
    levar(osso) {
      const lado = osso.endsWith('.D') ? -1 : 1;
      if (osso.startsWith('pe.')) return pe(lado);
      if (DA_PERNA.test(osso)) return membro(lado, a.ladoDoQuadril, b.ladoDoQuadril, yPerna, sPerna);
      return DO_BRACO.test(osso) ? membro(lado, a.ladoDoOmbro, b.ladoDoOmbro, yBraco, sBraco) : meio;
    },
    maior: Math.max(G, M, H), altura: yMeio,
  };
}

/* a normal acompanha a superfície: pelo cofator da derivada da deformação em `p`, tirada por diferença; o cofator serve a todas as faces do ponto */
const PASSO = 1e-3;
function cofatorEm(leva, p) {
  const [a, b, c] = [0, 1, 2].map((e) => { const mais = [...p], menos = [...p]; mais[e] += PASSO; menos[e] -= PASSO; const u = leva(mais), v = leva(menos); return u.map((x, i) => x - v[i]); });
  const cof = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  return [cof(b, c), cof(c, a), cof(a, b)].map((l) => l.map((v) => v / PASSO ** 2));
}
const normalPelo = ([x, y, z], n) => unitario([0, 1, 2].map((i) => x[i] * n[0] + y[i] * n[1] + z[i] * n[2]));

/* o disco depois da deformação: o meio das duas faces, a espessura entre elas e o diâmetro na escala dali */
function motorLevado(leva, { eixo, centro, diametro, espessura, ...resto }) {
  const em = (e, d) => leva(centro.map((v, i) => (i === e ? v + d : v))), de = em(eixo, -espessura / 2), ate = em(eixo, espessura / 2), outro = (eixo + 1) % 3;
  const c = de.map((v, i) => (v + ate[i]) / 2), lados = [em(outro, -diametro / 2), em(outro, diametro / 2)];
  return { ...resto, eixo, centro: c, diametro: lados[1][outro] - lados[0][outro], espessura: ate[eixo] - de[eixo] };
}

/** A pose solta dos dedos, fechada só até onde cabe entre a palma e a coxa deste porte, e no máximo `ate` dela. */
export const soltarMenos = (porte, pose, ate = 1) => Object.fromEntries(Object.entries(pose).map(([dedo, graus]) => [dedo, graus.map((v) => v * Math.min(ate, porte.solta))]));

/** O arranjo do modelo levado ao porte: motores, ossos a mais e as alturas que as conferências leem. */
export function arranjoNoPorte(porte, f, { motores, extras, pescoco, cabeca, topoDoTronco, dedos, folga }) {
  const altura = (y) => porte.altura(y);
  return {
    p: posicoesDaFicha(f), folga: folga * porte.maior, escalas: porte.escalas,
    dedos: dedos && { ...dedos, solta: soltarMenos(porte, dedos.solta) }, pescoco: altura(pescoco), cabeca: altura(cabeca), topoDoTronco: altura(topoDoTronco),
    extras: extras.map((o) => ({ ...o, pivo: porte.levar(o.nome)(o.pivo) })),
    motores: Object.fromEntries(Object.entries(motores).map(([nome, m]) => [nome, motorLevado(porte.levar(PAI_DO_MOTOR(nome)), m)])),
  };
}
/* o motor é peça do osso de cima, e segue a deformação dele */
const PAI_DO_MOTOR = (nome) => (/^(tronco|quadril-inclinar)/.test(nome) ? 'bacia' : nome.startsWith('ombro-inclinar') ? 'tronco' : nome);

/** Uma peça do modelo no porte da ficha. */
export function pecaNoPorte(porte, q) {
  const leva = porte.levar(q.osso), cofatores = [], de = (v) => (cofatores[v] ??= cofatorEm(leva, q.vertices[v]));
  return { ...q, vertices: q.vertices.map(leva), normais: q.normais.map((l, i) => l.map((n, k) => normalPelo(de(q.faces[i][k]), n))), ...(q.motor ? { motor: motorLevado(leva, q.motor) } : {}) };
}
