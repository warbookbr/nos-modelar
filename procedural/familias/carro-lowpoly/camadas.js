/* camadas.js — as vistas de cada camada do carro low poly de base e das rodas, na entrada de `solidoPelasVistas`
   (procedural/nucleo/lacos-pelas-vistas.js): cada camada é uma interseção própria de três vistas, com o lado, a seção e a
   planta dela, e o carro é a união das camadas.

   - corpo de baixo: da soleira à cintura. O lado é a silhueta inteira sem a estufa: a frente até o pé do para-brisa, um
     degrau até o alto do corpo, a cintura reta até o pé do vidro traseiro, outro degrau e a traseira. A seção é a do corpo
     de baixo, que acima da cintura segue a reta da estufa até passar do alto do capô e da tampa, e a planta é a do carro.
   - estufa: da cintura ao teto, numa interseção sobre a planta da cintura (o pé da estufa na seção, do pé do para-brisa ao pé do
     vidro traseiro, mais estreita que a lataria), fechada embaixo um pouco abaixo do alto do corpo, para se sobrepor a ele por
     dentro: a seção da estufa (vidro lateral, chanfro do teto e teto) e o lado inteiro dela, com a coluna no plano do para-brisa
     e do vidro traseiro.

   O canto do teto de quatro águas, entre o para-brisa, o teto e o chanfro, não é perpendicular a nenhuma vista: o chanfro
   plano da seção encontraria o teto em x 615 na borda do teto, onde a prancha põe o canto do para-brisa, em 590. A estufa
   sai então cortada, em cada um dos quatro cantos, pelo plano dos três pontos em que as arestas do canto chegam: o canto do
   vidro na borda do teto, a borda lateral do teto no plano do vidro e o canto da face central (os `cortes` do ajudante). Os três
   ficam nas arestas da estufa, e o corte tira só o canto, num triângulo. A face nova leva o nome
   `corte.cantoDoTeto<Dianteiro|Traseiro><Esq|Dir>`.
   - caixas de roda: o corpo de baixo tem o arco recortado na largura inteira, e cada eixo ganha uma caixa que enche o arco
     no meio do carro: a interseção do arco (os vértices empurrados para fora, para dentro da lataria, e a corda entre as pontas
     dele), da largura até a parede da caixa e de uma planta que passa das pontas. O arco então só recorta da lataria até a
     parede, que fica a `folgaDaCaixa` da face de dentro do pneu; a folga é a mesma do arco (`raioDoArco - R`), declarada pelo
     parâmetro `folgaDoArco`. As caixas são camadas de dentro (`internas`): a sombra do lado é a da borda de fora, sem elas.
   - roda: o prisma de `ladosDoPneu` lados, com um vértice no chão, do lado de dentro ao de fora do pneu, posto no centro de
     cada roda do esqueleto.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. A
   planta da família está em [z, x] (como a folha de cima) e aqui é trocada. Função pura e determinística. */
import { ALCANCE_DO_ACERTO, esqueletoDaFamilia } from './contornos.js';
import { ladoDaMoldura } from './cabine-aberta.js';
import { corpoArredondado, estufaArredondada, molduraArredondada, paraChoqueArredondado } from './arredondado.js';

const troca = (pts) => pts.map(([a, b]) => [b, a]);
const espelhoInverso = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
/* o ponto da reta de a a b na altura y */
const naAltura = ([xa, ya], [xb, yb], y) => [xa + ((xb - xa) * (y - ya)) / (yb - ya), y];

/* os quatro cantos do teto de quatro águas, como cortes da estufa: em cada canto, o canto do vidro (de frente ou de trás) na
   borda do teto, a borda lateral do teto no plano do vidro (onde a coluna, no plano dele, encontra o chanfro) e o canto da face
   central, em pares [nome, [x, y, z]]. Os pontos vão
   anti-horário vistos de fora do canto; cada espelho (em x ou em z) troca a ordem dos dois últimos. */
function cantosDoTeto(E, bordaLateral, alto) {
  const [, vAlto] = E.vidros;
  /* o z de cada vidro na altura da borda lateral do teto, pela reta do pé à borda do teto */
  const naReta = ([zPe, yPe], [zAlto, yAlto]) => zPe + ((zAlto - zPe) * (bordaLateral[1] - yPe)) / (yAlto - yPe);
  const estacoes = {
    Dianteiro: [E.bordaD[0], naReta(E.basePB, E.bordaD), E.frenteDaFaceCentral[0], 1],
    Traseiro: [E.bordaT[0], naReta(E.baseTampa, E.bordaT), E.trasDaFaceCentral[0], -1],
  };
  const lados = { Esq: 1, Dir: -1 };
  return Object.entries(estacoes).flatMap(([estacao, [zBorda, zLateral, zFace, sz]]) => Object.entries(lados).map(([lado, sx]) => {
    const cantoDoVidro = [sx * vAlto[0], vAlto[1], zBorda];
    const bordaDoLado = [sx * bordaLateral[0], bordaLateral[1], zLateral];
    const cantoDaFaceCentral = [sx * alto[0], alto[1], zFace];
    const pontos = sx * sz > 0
      ? [['cantoDoVidro', cantoDoVidro], ['bordaLateral', bordaDoLado], ['cantoDaFaceCentral', cantoDaFaceCentral]]
      : [['cantoDoVidro', cantoDoVidro], ['cantoDaFaceCentral', cantoDaFaceCentral], ['bordaLateral', bordaDoLado]];
    return { nome: `cantoDoTeto${estacao}${lado}`, pontos };
  }));
}

/* os cortes do ombro que desce com o capô (`E.ombroNoNariz`, na van), dois por trecho do ombro na seção: o plano que passa pelo trecho, no pé do
   para-brisa, e segue a linha do ombro dali ao nariz. Atrás do pé do para-brisa o plano fica acima do ombro nivelado e não tira nada. O
   último trecho vai até a borda do capô no pé do para-brisa, e não até o pé da estufa, abaixo dela: por ali o plano entrava na estufa. No
   acerto das faces finas, o plano dele passa pelo ponto em que o capô cruza a altura do pé da estufa, quando já passava perto e por dentro: ao
   lado dele, o plano deixava uma tira de 2 a 4 mm entre o ombro e o capô. Para dentro, ele entrava na estufa. Só no ombro de um chanfro: no
   `duplo`, girar o de cima deixava uma tira de 3 mm no de baixo. */
export function cortesDoOmbro(E) {
  if (E.ombroNoNariz === null) return [];
  const { corpo, estufa, basePB: [zPB, yPB], daFrente: { nariz: [zNariz] } } = E;
  const doOmbro = corpo.slice(corpo.findLastIndex(([x]) => Math.abs(x - E.A.meiaLargura) < 1e-6));
  const secao = [...doOmbro.slice(0, -1), naAltura(estufa[0], estufa[1], yPB)];
  const desce = E.ombroNoNariz - secao[0][1];
  if (E.acerto && secao.length === 2) {
    const [[xa, ya], [xb, yb]] = secao.slice(-2);
    const [xPe, yPe] = corpo.at(-1);
    const [zDobra, yDobra] = E.linhaFrente.at(-1);
    const zNoPe = zPB + ((zDobra - zPB) * (yPe - yPB)) / (yDobra - yPB);
    /* a altura do ponto levada, pela descida da linha do ombro, à estação do pé do para-brisa */
    const yNaEstacao = yPe - (desce * (zNoPe - zPB)) / (zNariz - zPB);
    const y = ya + ((xb - xa) * (yNaEstacao - ya)) / (xPe - xa);
    if (y > yb && y - yb < ALCANCE_DO_ACERTO) secao[secao.length - 1] = [xb, y];
  }
  return secao.slice(1).flatMap(([xb, yb], i) => {
    const [xa, ya] = secao[i];
    return Object.entries({ Esq: 1, Dir: -1 }).map(([lado, sx]) => {
      const [de, ate, noNariz] = [['de', [sx * xa, ya, zPB]], ['ate', [sx * xb, yb, zPB]], ['noNariz', [sx * xa, ya + desce, zNariz]]];
      return { nome: `ombro${i}${lado}`, pontos: sx > 0 ? [de, noNariz, ate].reverse() : [de, noNariz, ate] };
    });
  });
}

/* quanto o arco da caixa de roda entra na lataria, em mm, medido do centro da roda para fora */
export const SOBREPOSICAO_DA_CAIXA = 5;
/* as camadas de dentro: enchem o meio do carro e não entram na sombra, que é a da borda de fora */
export const INTERNAS = Object.freeze(['corpoDeBaixo.caixaDianteira', 'corpoDeBaixo.caixaTraseira']);
/** O x da face de dentro do pneu do lado esquerdo, em mm. */
export const xDentroDoPneu = (A, p) => A.meiaLargura - p.recuoDaRoda - p.larguraPneu * 2 * A.R;
/** A folga da face de dentro do pneu à parede da caixa de roda: a mesma do arco, em mm. */
export const folgaDaCaixa = (A) => A.raioDoArco - A.R;

/* O bolsão da roda, um por eixo: as faces da carroceria cujo centro fica a até `raioDoArco + FOLGA_DO_BOLSAO` mm do eixo da roda
   (a reta em x pelo centro dela). São o teto do bolsão (o arco recortado da lataria até a parede), a parede do fundo e o fundo da
   caixa, por baixo; nenhuma outra face da carroceria chega tão perto do eixo, porque o arco é recortado do lado e a caixa enche o
   meio (medido no carro de base e nos cinco perfis: a face mais perto fora do bolsão fica a 20 mm ou mais além do raio do arco).
   De lado a parede do fundo olha para o mesmo lado da lataria, e sem um material próprio o arco não se lê (rodada 2, 2026-12-19):
   a família diz que faces são, e a receita escolhe o material. */
export const FOLGA_DO_BOLSAO = 1;
/** Os bolsões das rodas, em mm: `[{ nome, por: [x, y, z], raio }]`, o eixo da roda em x pelo ponto `por` e a distância máxima. Na picape, o
    piso da caçamba e a parede de dentro dos volumes das rodas ficam a essa distância, por cima da caixa: com a `cacamba` do esqueleto, o
    bolsão de trás leva `menos: { x, y }`, e a face de |x| até `x` e altura de `y` para cima não é dele. */
export const bolsoesDasRodas = (A, cacamba = null) => [
  { nome: 'bolsaoDianteiro', por: [0, A.R, A.zD], raio: A.raioDoArco + FOLGA_DO_BOLSAO },
  { nome: 'bolsaoTraseiro', por: [0, A.R, A.zT], raio: A.raioDoArco + FOLGA_DO_BOLSAO, ...(cacamba ? { menos: { x: cacamba.volume.x + FOLGA_DO_BOLSAO, y: cacamba.piso - FOLGA_DO_BOLSAO } } : {}) },
];
/** O ponto [x, y, z] (o centro de uma face) fica em algum bolsão? */
export const noBolsao = ([x, y, z], bolsoes) => bolsoes.some(({ por, raio, menos }) => Math.hypot(y - por[1], z - por[2]) <= raio && !(menos && Math.abs(x) <= menos.x && y >= menos.y));

/** As vistas das interseções de cada camada e das quatro rodas, com o esqueleto de onde saíram, e as camadas de dentro. O `acerto` é o do esqueleto. */
export function camadasDaFamilia(parametros, acerto = false) {
  const E = esqueletoDaFamilia(parametros, acerto);
  const { A, p, basePB, baseTampa, bordaD, bordaT, arcoD, arcoT, linhaFrente, linhaTraseira, corpo, estufa } = E;
  const R = A.R;

  /* ---- corpo de baixo */
  const yTopoDoCorpo = corpo.at(-1)[1];
  const alturasDoCorpo = [...linhaFrente, ...linhaTraseira, basePB, baseTampa].map(([, y]) => y);
  /* a seção sobe pela reta da estufa até passar do ponto mais alto do lado do corpo; acima dele o lado corta, sem face */
  const ySecao = Math.max(...alturasDoCorpo) + (A.yBordaDoTeto - A.yCintura) * 0.1;
  const acima = [corpo.at(-1), naAltura(estufa[0], estufa[1], ySecao)];
  const ML = A.meiaLargura;
  const corpoDeBaixo = {
    lado: {
      trechos: {
        frente: [arcoD.at(-1), ...linhaFrente, basePB],
        degrauDianteiro: [basePB, [basePB[0], yTopoDoCorpo]],
        cintura: [[basePB[0], yTopoDoCorpo], [baseTampa[0], yTopoDoCorpo]],
        /* com a tampa no pé da estufa (`portaMalas: 'tampa-no-pe'`), o pé do vidro traseiro fica na altura do alto do corpo, sem degrau */
        ...(baseTampa[1] - yTopoDoCorpo > 1e-6 ? { degrauTraseiro: [[baseTampa[0], yTopoDoCorpo], baseTampa] } : {}),
        traseira: [baseTampa, ...linhaTraseira, arcoT[0]],
        arcoTraseiro: arcoT,
        soleira: [arcoT.at(-1), arcoD[0]],
        arcoDianteiro: arcoD,
      },
    },
    frente: {
      trechos: {
        fundo: [[-corpo[0][0], corpo[0][1]], corpo[0]],
        corpoDeBaixoEsq: corpo,
        acimaDaCinturaEsq: acima,
        topo: [acima[1], [-acima[1][0], acima[1][1]]],
        acimaDaCinturaDir: espelhoInverso(acima),
        corpoDeBaixoDir: espelhoInverso(corpo),
      },
    },
    planta: {
      trechos: {
        frente: troca([[E.zCantoD, -ML], [A.zFrente, -E.faceF], [A.zFrente, E.faceF], [E.zCantoD, ML]]),
        ladoEsq: troca([[E.zCantoD, ML], [E.zCantoT, ML]]),
        traseira: troca([[E.zCantoT, ML], [A.zTras, E.faceT], [A.zTras, -E.faceT], [E.zCantoT, -ML]]),
        ladoDir: troca([[E.zCantoT, -ML], [E.zCantoD, -ML]]),
      },
    },
    ...(E.ombroNoNariz === null ? {} : { cortes: cortesDoOmbro(E) }),
  };

  /* ---- estufa, numa interseção fechada embaixo na altura do chanfro de cima do corpo, por dentro dele, sobre a planta da
     cintura (o pé da estufa na seção, do pé do para-brisa ao pé do vidro traseiro): a seção da estufa (vidro lateral, chanfro do
     teto e teto) e o lado inteiro dela, com a coluna no plano do vidro. O para-brisa e o vidro traseiro saem cada um numa face
     só com as colunas, e o vidro de `vidros.js` desenha a borda dele por fora. Até 2026-12-19 a estufa era partida em miolo (a
     seção dos vidros com o lado inteiro) e placa (a seção da estufa com o lado recuado pela linha da coluna), e o miolo ficava
     saliente sobre as colunas, com paredes e dois degraus no canto do teto. */
  const yFundo = E.yFundoDaEstufa;
  const xC = E.xCinturaDaEstufa;
  /* a seção da estufa: o vidro lateral, o chanfro do teto e o teto; sem o chanfro (`plano-sem-chanfro`), o vidro lateral sobe ao alto */
  const alto = estufa.at(-1);
  const bordaLateral = estufa.length > 2 ? estufa[1] : null;
  const pe = naAltura(estufa[0], estufa[1], yFundo);
  const ladoEsq = bordaLateral
    ? { vidroLateralEsq: [pe, bordaLateral], chanfroDoTetoEsq: [bordaLateral, alto] }
    : { vidroLateralEsq: [pe, alto] };
  const ladoDir = bordaLateral
    ? { chanfroDoTetoDir: [[-alto[0], alto[1]], [-bordaLateral[0], bordaLateral[1]]], vidroLateralDir: [[-bordaLateral[0], bordaLateral[1]], [-pe[0], pe[1]]] }
    : { vidroLateralDir: [[-alto[0], alto[1]], [-pe[0], pe[1]]] };
  /* o canto de trás da estufa na planta: onde o pé do vidro chega à face de trás, o canto acompanha o chanfro do corpo, para não passar dele */
  const noChanfro = E.faceT + ((ML - E.faceT) * (baseTampa[0] - A.zTras)) / (E.zCantoT - A.zTras);
  const deTras = noChanfro < xC - 1e-6
    ? [[A.zTras + ((E.zCantoT - A.zTras) * (xC - E.faceT)) / (ML - E.faceT), xC], [baseTampa[0], noChanfro]]
    : [[baseTampa[0], xC]];
  /* no conversível a camada é a moldura do para-brisa, com a seção da estufa e o lado dela (`cabine-aberta.js`) */
  const estufaDaCamada = {
    lado: {
      trechos: E.cabineAberta ? ladoDaMoldura(E.cabineAberta, yFundo) : {
        paraBrisa: [basePB, E.topoD],
        teto: E.cortaCantos ? [bordaD, E.frenteDaFaceCentral, E.trasDaFaceCentral, bordaT] : [E.topoD, E.topoT],
        vidroTraseiro: [E.topoT, baseTampa],
        fundo: [baseTampa, [baseTampa[0], yFundo], [basePB[0], yFundo], basePB],
      },
    },
    frente: {
      trechos: {
        ...ladoEsq,
        teto: [alto, [-alto[0], alto[1]]],
        ...ladoDir,
        fundo: [[-pe[0], pe[1]], pe],
      },
    },
    planta: {
      trechos: {
        frente: troca([[basePB[0], -xC], [basePB[0], xC]]),
        ladoEsq: troca([[basePB[0], xC], deTras[0]]),
        traseira: troca([...deTras, ...deTras.map(([z, x]) => [z, -x]).reverse()]),
        ladoDir: troca([[deTras[0][0], -xC], [basePB[0], -xC]]),
      },
    },
    /* o canto do teto plano é o encontro do vidro, do chanfro e do teto, sem corte */
    ...(E.cortaCantos ? { cortes: cantosDoTeto(E, bordaLateral, alto) } : {}),
  };

  /* ---- caixas de roda, uma por eixo: a parede a `folgaDaCaixa` da face de dentro do pneu, e o arco, de vértices empurrados
     `SOBREPOSICAO_DA_CAIXA` para fora do centro da roda (as pontas ficam), para a caixa entrar na lataria em volume, sem face
     coincidente com a do arco. A frente e a planta passam 1 mm do que o lado corta, para só a parede sair delas. */
  const xParede = xDentroDoPneu(A, p) - folgaDaCaixa(A);
  const caixa = (arco, zc, eixo) => {
    const empurrado = arco.map(([z, y], k) => {
      if (k === 0 || k === arco.length - 1) return [z, y];
      const [dz, dy] = [z - zc, y - R];
      const d = Math.hypot(dz, dy);
      return [z + (dz / d) * SOBREPOSICAO_DA_CAIXA, y + (dy / d) * SOBREPOSICAO_DA_CAIXA];
    });
    const zs = empurrado.map(([z]) => z);
    const [zMin, zMax] = [Math.min(...zs) - 1, Math.max(...zs) + 1];
    const yAlto = Math.max(...empurrado.map(([, y]) => y)) + 1;
    /* a seção da caixa é a do corpo de baixo até a parede: o fundo do corpo (a corda do arco pode descer abaixo dele, e o
       corpo de baixo também é cortado ali pela seção), o pé da lateral do corpo, quando a parede passa da largura do fundo, e
       a parede reta até acima do arco */
    const [c0] = corpo;
    let pe = [];
    if (xParede > c0[0]) {
      const k = corpo.findIndex((ponto, i) => i > 0 && ponto[0] >= xParede);
      const [a, b] = [corpo[k - 1], corpo[k]];
      const t = (xParede - a[0]) / (b[0] - a[0]);
      pe = [...corpo.slice(0, k), [xParede, a[1] + t * (b[1] - a[1])]];
    }
    const yPe = pe.length ? pe.at(-1)[1] : c0[1];
    const fundoDaSecao = pe.length ? [[-c0[0], c0[1]], c0] : [[-xParede, c0[1]], [xParede, c0[1]]];
    return {
      lado: { trechos: { [`fundoDaCaixa${eixo}`]: [arco[0], arco.at(-1)], [`arcoDaCaixa${eixo}`]: [...empurrado].reverse() } },
      frente: {
        trechos: {
          [`baixoDaCaixa${eixo}`]: fundoDaSecao,
          ...(pe.length ? { [`peDaCaixa${eixo}Esq`]: pe } : {}),
          [`paredeDaCaixa${eixo}Esq`]: [[xParede, yPe], [xParede, yAlto]],
          [`altoDaCaixa${eixo}`]: [[xParede, yAlto], [-xParede, yAlto]],
          [`paredeDaCaixa${eixo}Dir`]: [[-xParede, yAlto], [-xParede, yPe]],
          ...(pe.length ? { [`peDaCaixa${eixo}Dir`]: espelhoInverso(pe) } : {}),
        },
      },
      planta: {
        trechos: {
          [`trasDaCaixa${eixo}`]: [[-xParede - 1, zMin], [xParede + 1, zMin]],
          [`ladoDaCaixa${eixo}Esq`]: [[xParede + 1, zMin], [xParede + 1, zMax]],
          [`frenteDaCaixa${eixo}`]: [[xParede + 1, zMax], [-xParede - 1, zMax]],
          [`ladoDaCaixa${eixo}Dir`]: [[-xParede - 1, zMax], [-xParede - 1, zMin]],
        },
      },
    };
  };

  /* ---- rodas: o prisma do pneu em x, com o polígono de lado inscrito no círculo do pneu e um vértice no chão. A frente e
     a planta passam 1 mm do polígono, para só as faces de dentro e de fora do pneu saírem delas. */
  const n = p.ladosDoPneu;
  const xFora = ML - p.recuoDaRoda;
  const xDentro = xDentroDoPneu(A, p);
  const roda = (zc, lado) => {
    const poligono = Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [zc + R * Math.cos(a), R + R * Math.sin(a)];
    });
    const [x0, x1] = lado > 0 ? [xDentro, xFora] : [-xFora, -xDentro];
    return {
      centro: [lado * A.meiaBitola, R, zc],
      vistas: {
        lado: { trechos: { banda: [...poligono, poligono[0]] } },
        frente: { trechos: { baixo: [[x0, -1], [x1, -1]], [lado > 0 ? 'fora' : 'dentro']: [[x1, -1], [x1, 2 * R + 1]], cima: [[x1, 2 * R + 1], [x0, 2 * R + 1]], [lado > 0 ? 'dentro' : 'fora']: [[x0, 2 * R + 1], [x0, -1]] } },
        planta: { trechos: { tras: [[x0, zc - R - 1], [x1, zc - R - 1]], ladoX1: [[x1, zc - R - 1], [x1, zc + R + 1]], frente: [[x1, zc + R + 1], [x0, zc + R + 1]], ladoX0: [[x0, zc + R + 1], [x0, zc - R - 1]] } },
      },
    };
  };
  const rodas = {
    dianteiraEsq: roda(A.zD, 1),
    dianteiraDir: roda(A.zD, -1),
    traseiraEsq: roda(A.zT, 1),
    traseiraDir: roda(A.zT, -1),
  };

  return {
    esqueleto: E,
    camadas: {
      /* com os cantos arredondados, o bloco do para-choque não está no perfil: `na-lataria`, ele é mais uma camada */
      ...(E.raio && E.paraChoque === 'na-lataria' ? { paraChoqueDianteiro: paraChoqueArredondado('paraChoqueDianteiro', E.paraChoques.dianteiro, E), paraChoqueTraseiro: paraChoqueArredondado('paraChoqueTraseiro', E.paraChoques.traseiro, E) } : {}),
      corpoDeBaixo: E.raio ? corpoArredondado(E) : corpoDeBaixo, 'corpoDeBaixo.caixaDianteira': caixa(arcoD, A.zD, 'Dianteira'), 'corpoDeBaixo.caixaTraseira': caixa(arcoT, A.zT, 'Traseira'),
      estufa: E.raio ? (E.cabineAberta ? molduraArredondada : estufaArredondada)(E) : estufaDaCamada,
    },
    internas: INTERNAS,
    rodas,
  };
}
