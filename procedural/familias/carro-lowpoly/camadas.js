/* camadas.js — as vistas de cada camada do carro low poly de base e das rodas, na entrada de `solidoPelasVistas`
   (procedural/nucleo/lacos-pelas-vistas.js): cada camada é uma interseção própria de três vistas, com o lado, a seção e a
   planta dela, e o carro é a união das camadas.

   - corpo de baixo: da soleira à cintura. O lado é a silhueta inteira sem a estufa: a frente até o pé do para-brisa, um
     degrau até o alto do corpo, a cintura reta até o pé do vidro traseiro, outro degrau e a traseira. A seção é a do corpo
     de baixo, que acima da cintura segue a reta da estufa até passar do alto do capô e da tampa, e a planta é a do carro.
   - estufa: da cintura ao teto, em duas interseções sobre a mesma planta (a cintura da folha de cima, do pé do para-brisa
     ao pé do vidro traseiro, mais estreita que a lataria), fechadas embaixo um pouco abaixo do alto do corpo, para se
     sobreporem a ele por dentro. O miolo tem o lado inteiro da estufa (para-brisa, teto e vidro traseiro) e a seção dos
     vidros, que estreita do pé à borda do teto; a placa tem a seção da estufa (vidro lateral, chanfro do teto e teto) e o
     lado recuado do para-brisa e do vidro traseiro pela linha da coluna. A chave `estufa.miolo` diz a camada e a parte, e
     as faces das duas levam o nome da camada.

   O canto do teto de quatro águas, entre o para-brisa, o teto e o chanfro, não é perpendicular a nenhuma vista: o chanfro
   plano da seção encontraria o teto em x 615 na borda do teto, onde a prancha põe o canto do para-brisa, em 590. A placa
   sai então cortada, em cada um dos quatro cantos, pelo plano dos três pontos em que as arestas do canto chegam: o canto do
   vidro na borda do teto, a borda lateral do teto na mesma estação e o canto da face central (os `cortes` do ajudante). A
   face nova leva o nome `corte.cantoDoTeto<Dianteiro|Traseiro><Esq|Dir>`.
   - caixas de roda: o corpo de baixo tem o arco recortado na largura inteira, e cada eixo ganha uma caixa que enche o arco
     no meio do carro: a interseção do arco (os vértices empurrados para fora, para dentro da lataria, e a corda entre as pontas
     dele), da largura até a parede da caixa e de uma planta que passa das pontas. O arco então só recorta da lataria até a
     parede, que fica a `folgaDaCaixa` da face de dentro do pneu; a folga é a mesma do arco (`raioDoArco - R`), declarada pelo
     parâmetro `folgaDoArco`. As caixas são camadas de dentro (`internas`): a sombra do lado é a da borda de fora, sem elas.
   - roda: o prisma de `ladosDoPneu` lados, com um vértice no chão, do lado de dentro ao de fora do pneu, posto no centro de
     cada roda do esqueleto.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. A
   planta da família está em [z, x] (como a folha de cima) e aqui é trocada. Função pura e determinística. */
import { esqueletoDaFamilia, menorXDasCadeias } from './contornos.js';

const troca = (pts) => pts.map(([a, b]) => [b, a]);
const espelhoInverso = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
/* o ponto da reta de a a b na altura y */
const naAltura = ([xa, ya], [xb, yb], y) => [xa + ((xb - xa) * (y - ya)) / (yb - ya), y];

/* os quatro cantos do teto de quatro águas, como cortes da placa: em cada canto, o canto do vidro (de frente ou de trás) na
   borda do teto, a borda lateral do teto na mesma estação e o canto da face central, em pares [nome, [x, y, z]]. Os pontos vão
   anti-horário vistos de fora do canto; cada espelho (em x ou em z) troca a ordem dos dois últimos. */
function cantosDoTeto(E, bordaLateral, alto) {
  const [, vAlto] = E.vidros;
  const estacoes = { Dianteiro: [E.bordaD[0], E.frenteDaFaceCentral[0], 1], Traseiro: [E.bordaT[0], E.trasDaFaceCentral[0], -1] };
  const lados = { Esq: 1, Dir: -1 };
  return Object.entries(estacoes).flatMap(([estacao, [zBorda, zFace, sz]]) => Object.entries(lados).map(([lado, sx]) => {
    const cantoDoVidro = [sx * vAlto[0], vAlto[1], zBorda];
    const bordaDoLado = [sx * bordaLateral[0], bordaLateral[1], zBorda];
    const cantoDaFaceCentral = [sx * alto[0], alto[1], zFace];
    const pontos = sx * sz > 0
      ? [['cantoDoVidro', cantoDoVidro], ['bordaLateral', bordaDoLado], ['cantoDaFaceCentral', cantoDaFaceCentral]]
      : [['cantoDoVidro', cantoDoVidro], ['cantoDaFaceCentral', cantoDaFaceCentral], ['bordaLateral', bordaDoLado]];
    return { nome: `cantoDoTeto${estacao}${lado}`, pontos };
  }));
}

/* quanto o arco da caixa de roda entra na lataria, em mm, medido do centro da roda para fora */
export const SOBREPOSICAO_DA_CAIXA = 5;
/* as camadas de dentro: enchem o meio do carro e não entram na sombra, que é a da borda de fora */
export const INTERNAS = Object.freeze(['corpoDeBaixo.caixaDianteira', 'corpoDeBaixo.caixaTraseira']);
/** O x da face de dentro do pneu do lado esquerdo, em mm. */
export const xDentroDoPneu = (A, p) => A.meiaLargura - p.recuoDaRoda - p.larguraPneu * 2 * A.R;
/** A folga da face de dentro do pneu à parede da caixa de roda: a mesma do arco, em mm. */
export const folgaDaCaixa = (A) => A.raioDoArco - A.R;

/** As vistas das interseções de cada camada e das quatro rodas, com o esqueleto de onde saíram, e as camadas de dentro. */
export function camadasDaFamilia(parametros) {
  const E = esqueletoDaFamilia(parametros);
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
        degrauTraseiro: [[baseTampa[0], yTopoDoCorpo], baseTampa],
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
  };

  /* ---- estufa, em duas interseções fechadas embaixo na altura do chanfro de cima do corpo, por dentro dele. A coluna e o
     canto do teto de quatro águas não são perpendiculares a nenhuma vista, e numa interseção só a borda do para-brisa sai na
     largura da estufa; partida, cada vidro fica com a seção dele. */
  const yFundo = corpo.at(-2)[1];
  const fundoDoLado = [baseTampa, [baseTampa[0], yFundo], [basePB[0], yFundo], basePB];
  const xC = E.xCinturaDaEstufa;
  const plantaDaEstufa = {
    trechos: {
      frente: troca([[basePB[0], -xC], [basePB[0], xC]]),
      ladoEsq: troca([[basePB[0], xC], [baseTampa[0], xC]]),
      traseira: troca([[baseTampa[0], xC], [baseTampa[0], -xC]]),
      ladoDir: troca([[baseTampa[0], -xC], [basePB[0], -xC]]),
    },
  };
  /* o miolo: o para-brisa, o teto e o vidro traseiro, com o lado inteiro da estufa e a seção dos vidros, que estreita do pé
     à borda do teto e dali sobe ao alto do teto; abaixo do pé, segue a reta dos vidros até o fundo. A seção nunca passa da face
     lateral da placa (a reta da estufa e o chanfro do teto): com a estufa pouco afunilada, a reta dos vidros, mais larga embaixo,
     sairia dela, e as janelas ficariam com metade dentro do miolo; ali a coluna segue a face da placa */
  const [vPe, vAlto] = E.vidros;
  const alto = estufa[2];
  const daPlaca = [estufa[0], estufa[1], alto];
  const coluna = menorXDasCadeias([[vPe, vAlto], daPlaca], yFundo, vAlto[1]);
  const canto = menorXDasCadeias([[vAlto, alto], daPlaca], vAlto[1], alto[1]);
  const vFundo = coluna[0];
  const miolo = {
    lado: {
      trechos: {
        paraBrisa: [basePB, bordaD],
        teto: [bordaD, E.frenteDaFaceCentral, E.trasDaFaceCentral, bordaT],
        vidroTraseiro: [bordaT, baseTampa],
        fundo: fundoDoLado,
      },
    },
    frente: {
      trechos: {
        colunaEsq: coluna,
        cantoDoTetoEsq: canto,
        teto: [alto, [-alto[0], alto[1]]],
        cantoDoTetoDir: espelhoInverso(canto),
        colunaDir: espelhoInverso(coluna),
        fundo: [[-vFundo[0], vFundo[1]], vFundo],
      },
    },
    planta: plantaDaEstufa,
  };
  /* a placa: o vidro lateral e o chanfro do teto, com a seção da estufa e o lado recuado do para-brisa e do vidro traseiro
     pela linha da coluna, do pé de cada vidro à borda lateral do teto, onde sobe à borda do teto e segue o teto */
  const [pe, bordaLateral] = [naAltura(estufa[0], estufa[1], yFundo), estufa[1]];
  const colunaD = [bordaD[0], bordaLateral[1]];
  const colunaT = [bordaT[0], bordaLateral[1]];
  const placa = {
    lado: {
      trechos: {
        colunaDianteira: [basePB, colunaD],
        frenteDoTeto: [colunaD, bordaD],
        teto: [bordaD, E.frenteDaFaceCentral, E.trasDaFaceCentral, bordaT],
        trasDoTeto: [bordaT, colunaT],
        colunaTraseira: [colunaT, baseTampa],
        fundo: fundoDoLado,
      },
    },
    frente: {
      trechos: {
        vidroLateralEsq: [pe, bordaLateral],
        chanfroDoTetoEsq: [bordaLateral, alto],
        teto: [alto, [-alto[0], alto[1]]],
        chanfroDoTetoDir: [[-alto[0], alto[1]], [-bordaLateral[0], bordaLateral[1]]],
        vidroLateralDir: [[-bordaLateral[0], bordaLateral[1]], [-pe[0], pe[1]]],
        fundo: [[-pe[0], pe[1]], pe],
      },
    },
    planta: plantaDaEstufa,
    cortes: cantosDoTeto(E, bordaLateral, alto),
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
      corpoDeBaixo, 'corpoDeBaixo.caixaDianteira': caixa(arcoD, A.zD, 'Dianteira'), 'corpoDeBaixo.caixaTraseira': caixa(arcoT, A.zT, 'Traseira'),
      'estufa.miolo': miolo, 'estufa.placa': placa,
    },
    internas: INTERNAS,
    rodas,
  };
}
