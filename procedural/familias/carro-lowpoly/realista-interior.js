/* realista-interior.js — a construção `interior` do carro realista: a cabine aberta até os vidros, com o forro na parede dela, e o que vai dentro: os
   bancos, o painel com o console, os comandos, os mostradores, os tapetes e o forro de cada porta. A disposição parte da cabine dos conversíveis
   (`interior.js`): volante à esquerda do carro (x positivo), painel contado do pé do para-brisa e console no meio. As peças têm os cantos redondos e o
   estofado, volume; as cores são as dos conversíveis.

   As medidas de uso saem de `medidasDoInterior`, com o porquê de cada uma. São valores de conhecimento geral de projeto de sedã, com os nomes da prática
   (ponto H, H30, L53), e não de norma consultada. A cabeça é a de uma pessoa de estatura mediana.

   A peça que assenta em outra é cortada por ela: as duas dividem a face, e nenhuma ocupa o lugar da outra. Medidas em mm; [x lateral, y altura, z
   comprimento], frente em +z. Função pura e determinística. */
import { noCaminho } from './realista-campo.js';
import { arredondar, circulo, entre } from './realista-contornos.js';
import { caixa, malhaDe, osDois, porSecoes, prisma, solido, unir } from './realista-solidos.js';

const cor = (material, liso = 45) => (liso ? { material, liso } : { material });
const GRAU = Math.PI / 180;
/** As partes que só o carro com interior tem. */
export const PARTES_DO_INTERIOR_REALISTA = Object.freeze(['bancos', 'painel', 'comandos', 'mostradores', 'tapetes']);

/* o teto da cabine abaixo do teto do carro, a chapa do piso e o tapete */
const [NO_TETO, DO_PISO, TAPETE] = [45, 42, 8];
/* da junta do quadril ao alto da cabeça, ao longo do tronco: os 755 mm de altura de uma pessoa mediana sentada com o encosto a 25 graus */
const [DO_QUADRIL_A_CABECA, ESTATURA] = [833, 1750];
const FOLGA_DA_CABECA = 40;
/* do quadril de quem vai atrás às costas do banco da frente: a coxa até o joelho, perto de 460 mm, e a mão de folga que o encosto fofo dá */
const PARA_OS_JOELHOS = 480;
/* do quadril à frente do encosto, e do quadril para baixo até o assento sem peso */
const [ATE_O_ENCOSTO, ATE_O_ASSENTO] = [135, 72];
const [GROSSO_DO_ENCOSTO, GROSSO_DO_ASSENTO] = [112, 128];
const CONSOLE = 92;
/* da chapa à parede da cabine, no lado */
const FUNDO_DA_PAREDE = 88;
/* o recorte do vidro de trás desce isto abaixo do pé pedido */
const NO_PE_DO_VIDRO = 27;
/* o peitoril da janela atrás das portas fica 29 mm acima da cintura: o pé da janela, a junta e a borda do vidro */
const NO_PE_DA_JANELA = 27;
/* a borracha do vidro acaba a 30 mm da chapa */
const ATRAS_DA_BORRACHA = 34;
/* do pé do para-brisa à ponta do painel, no capuz dos mostradores */
const ATE_O_PAINEL = 392;
/** As faixas de uso que a cabine procura cumprir, de conhecimento geral de projeto de sedã (nenhuma norma foi consultada). Quem confere é `conferencia-do-interior.js`, com
    as faixas dela. */
export const FAIXAS_DE_USO = Object.freeze({ alturaDoAssento: [150, 345], deitaDoEncosto: [20, 42], doQuadrilAoPedal: [700, 900], doEncostoAoVolante: [480, 680], coxaAoVolante: [150, 400], cabecaNaFrente: [40, 500], estaturaAtras: [1580, 2600], joelhosAtras: [460, 900], encostoAParede: [8, 900] });
/** O quanto falta ou sobra em cada medida fora da faixa dela, em mm (na estatura, em mm de folga sobre a cabeça), com `folga` a mais de cada lado. A medida que o
    carro não tem, como as de trás na cabine sem banco de trás e a da parede fora da picape, não entra. */
export const foraDaFaixa = (uso, folga = 0) => Object.entries(FAIXAS_DE_USO).filter(([nome]) => Object.hasOwn(uso, nome)).map(([nome, [de, ate]]) => [nome, Math.max(0, de + folga - uso[nome], uso[nome] - ate + folga) * (nome === 'estaturaAtras' ? DO_QUADRIL_A_CABECA / ESTATURA : 1)]).filter(([, v]) => v > 0);
export const VOLANTE_DO_REALISTA = Object.freeze({ raio: 184, tubo: 15, inclinacao: 25 });

/** Onde vai cada coisa da cabine: `{ piso, pe, quadril: { frente, tras }, volante, pedais, fogo, parede, prateleira, ... }`, com as folgas medidas em `uso`. */
export function medidasDoInterior(E, C) {
  const { A } = E;
  const teto = (x, z) => noCaminho(C.cabine, [x, A.altura + 80, z], [x, A.yCintura, z], -NO_TETO)?.[1] ?? A.yCintura;
  const doLado = (y, z) => noCaminho(C.carro, [A.meiaLargura + 80, y, z], [0, y, z])[0];
  const [zPB, yPB] = E.basePB;
  const piso = A.ySoleira + DO_PISO;
  const pe = piso + TAPETE;
  const vao = teto(0, E.pico[0]) - pe;
  /* a altura do quadril sobre o calcanhar (H30): perto de 250 num sedã comum, 150 no baixo, de pernas esticadas, e até 340 no alto, de pernas dobradas */
  const altura = Math.min(340, Math.max(150, vao / 2 - 290));
  /* o encosto deita dos 25 graus de costume até a cabeça ter folga, e no máximo `ate`; se nem assim ela tem, fica onde a folga é maior */
  const sentar = (x, yH, zH, [de, ate]) => {
    const noTeto = (g) => { const [dy, dz] = [DO_QUADRIL_A_CABECA * Math.cos(g * GRAU), DO_QUADRIL_A_CABECA * 0.72 * Math.sin(g * GRAU)]; return Math.min(...[-70, 0, 70].map((d) => teto(x, zH - dz + d))) - yH - dy; };
    let melhor = { folga: -Infinity };
    for (let deita = de; deita <= ate && melhor.folga < FOLGA_DA_CABECA; deita += 1) { const folga = noTeto(deita); if (folga > melhor.folga) melhor = { y: yH, z: zH, deita, folga }; }
    return melhor;
  };
  const costas = (h, d) => h.z - ATE_O_ENCOSTO - d * Math.tan(h.deita * GRAU);
  const atrasNaAltura = (h, yAlto) => costas(h, Math.max(0, yAlto - h.y)) - GROSSO_DO_ENCOSTO / Math.cos(h.deita * GRAU);
  const atrasDoEncosto = (h) => costas(h, 0) - GROSSO_DO_ENCOSTO / Math.cos(h.deita * GRAU);
  /* o motorista: a 740 mm do pé do para-brisa, como o banco dos conversíveis, e até 80 mais perto no carro curto. Atrás, o quadril fica até 860 mm do
     da frente (L50), e vem para a frente e para baixo até a cabeça caber embaixo do teto; vale a primeira divisão em que joelho e cabeça cabem */
  const y = pe + altura;
  const dividir = (recuo) => {
    const z = zPB - recuo;
    const fora = doLado(y, z) - 72 - 22;
    const x = (CONSOLE + 14 + fora) / 2;
    const frente = sentar(x, y, z, [25, 42]);
    let melhor = { nota: -Infinity };
    for (let entreQuadris = 860; entreQuadris >= 640; entreQuadris -= 10) for (const desce of [-20, 0, 20, 40]) {
      if (altura - desce < 150) continue;
      const tras = sentar(x, y - desce, z - entreQuadris, [27, 34]);
      const joelhos = atrasDoEncosto(frente) - tras.z;
      const nota = Math.min(0, joelhos - PARA_OS_JOELHOS) + Math.min(0, tras.folga - FOLGA_DA_CABECA);
      if (nota > melhor.nota) melhor = { nota, recuo, z, fora, x, frente, tras, joelhos, entreQuadris };
    }
    return melhor;
  };
  const primeira = { altura, sobe: 0, ...[740, 720, 700, 680, 660].map(dividir).reduce((a, b) => (b.nota > a.nota + 1 ? b : a)) };
  /* do quadril ao calcanhar vão perto de 830 mm (L53), menos em quem senta alto */
  const pedaisDe = (h) => zPB - 740 + 905 - 0.3 * h;
  /* na picape a parede de trás da cabine tem lugar certo, na chapa que a separa da caçamba, e quem se ajeita são os bancos */
  const daParede = E.cacamba ? paredeDaPicape(E, C) : null;
  const semBancoDeTras = Boolean(E.cacamba && !E.portas.traseira);
  /* o volante: o centro 40 mm abaixo do alto do painel, a 300 mm ou mais do peito. O que sobe vem também para trás, ou o aro entrava nos mostradores */
  const volanteDe = ({ x, sobe }) => ({ x, y: yPB - 38 + sobe, z: zPB - 452 - 2 * Math.max(0, sobe) });
  const usoDe = (p) => {
    const v = volanteDe(p);
    const deTras = semBancoDeTras ? {} : {
      estaturaAtras: ESTATURA * (1 + (p.tras.folga - FOLGA_DA_CABECA) / Math.cos(p.tras.deita * GRAU) / DO_QUADRIL_A_CABECA),
      cabecaAtras: p.tras.folga, entreQuadris: p.entreQuadris, joelhosAtras: p.joelhos,
    };
    return {
      ...deTras, ...(daParede ? { encostoAParede: atrasNaAltura(semBancoDeTras ? p.frente : p.tras, daParede.prateleira) - daParede.z } : {}),
      alturaDoAssento: p.altura, deitaDoEncosto: p.frente.deita, doQuadrilAoPedal: pedaisDe(p.altura) - p.z, doEncostoAoVolante: v.z - costas(p.frente, v.y - p.frente.y), cabecaNaFrente: p.frente.folga, coxaAoVolante: v.y - VOLANTE_DO_REALISTA.raio * Math.cos(VOLANTE_DO_REALISTA.inclinacao * GRAU) - VOLANTE_DO_REALISTA.tubo - (p.frente.y - ATE_O_ASSENTO),
    };
  };
  const postura = daParede ? posturaDaPicape({ E, primeira, teto, foraDe: (y, z) => doLado(y, z) - 72 - 22, pe, usoDe, atrasDoEncosto, daParede, semBancoDeTras }) : foraDaFaixa(usoDe(primeira)).length ? outraPostura({ E, C, primeira, teto, foraDe: (y, z) => doLado(y, z) - 72 - 22, pe, usoDe, atrasDoEncosto }) : primeira;
  const { altura: alturaDoQuadril, z, fora, x, frente, tras } = postura;
  const yTras = tras.y;
  const pedais = pedaisDe(alturaDoQuadril);
  /* a caixa da roda, com 14 mm de chapa, entra no lugar dos pés: os pedais ficam por dentro dela, a no máximo 90 mm do meio do volante */
  const xDaRoda = A.meiaBitola - (A.meiaLargura - E.p.recuoDaRoda - A.meiaBitola) - 74;
  const xDosPedais = Math.max(x - 90, Math.min(x, xDaRoda - 132));
  /* no pé do assento a parede da cabine anda para o meio do carro: no estreito e baixo o banco encolhe até deixar 12 mm dela */
  const yDoPe = frente.y - ATE_O_ASSENTO - GROSSO_DO_ASSENTO + 10;
  const noPe = noCaminho(C.carro, [A.meiaLargura + 80, yDoPe, z], [0, yDoPe, z], -FUNDO_DA_PAREDE)?.[0] ?? Infinity;
  const meia = Math.min(258, (fora - CONSOLE - 14) / 2, noPe - 12 - x);
  const volante = volanteDe(postura);
  /* a prateleira atrás do banco, na altura do pé do vidro, e a parede que a segura */
  /* sem tampa, o pé do vidro é o do perfil, e a prateleira encosta por baixo no recorte dele: mais baixa, sobrava uma cunha em cada canto do vidro */
  /* com janela atrás das portas a prateleira é a capa do porta-malas, no pé dessa janela, e dali ao pé do vidro sobe o forro da porta de trás. Ela
     fica 2 mm abaixo do peitoril: mais baixa, o degrau entre os dois acabava num dente no canto de trás */
  const doVidroDeTras = A.yBaseTampa - NO_PE_DO_VIDRO;
  const daJanelaFixa = E.janelas.fixa ? A.yCintura + NO_PE_DA_JANELA : Infinity;
  const prateleira = daParede ? daParede.prateleira : C.semTampa ? Math.min(doVidroDeTras, daJanelaFixa) : E.baseTampa[1] - 45;
  const parede = daParede ? daParede.z : costas(tras, Math.max(0, prateleira - yTras)) - GROSSO_DO_ENCOSTO / Math.cos(tras.deita * GRAU) - 8;
  return {
    semTampa: C.semTampa, picape: Boolean(daParede), semBancoDeTras, prateleiraNoVidro: C.semTampa && prateleira === doVidroDeTras, piso, pe, x, meia, xDaRoda, roda: { y: A.R, z: A.zT, raio: A.raioDoArco + 20 }, xDosPedais, altura: alturaDoQuadril, frente, tras, volante, pedais, fogo: pedais + 105, parede, prateleira, painel: { z: zPB, y: yPB }, zEspelho: E.topoD[0] - 30, bordaDoPainel: Math.min(fora, doLado(yPB - 120, zPB - 335) - 92) - 98, teto, doLado, fora,
    uso: {
      /* os olhos ficam 110 mm abaixo do alto da cabeça, à frente do apoio dela */
      olhos: Object.fromEntries([['motorista', x, frente], ['passageiro', -x, frente], ...(semBancoDeTras ? [] : [['trás à esquerda', x, tras], ['trás à direita', -x, tras]])].map(([lugar, lado, h]) => [lugar, [lado, h.y + (DO_QUADRIL_A_CABECA - 110) * Math.cos(h.deita * GRAU), h.z - 400 * Math.sin(h.deita * GRAU)]])),
      volante: x, ...(semBancoDeTras ? { semBancoDeTras } : {}), ...usoDe(postura),
    },
  };
}

/* a busca de quem não coube na divisão de costume: o trilho da frente corre de 580 a 800 mm do pé do para-brisa, o assento sobe ou desce, o de trás se separa até
   600 mm, e o encosto dele deita até 40 graus; o volante sobe até 34 mm ou desce até 80. Fica a postura a que falta menos, e entre as que cabem a mais perto
   da de costume. As alturas do teto vêm de uma tabela de 10 em 10 mm, e a postura escolhida se mede de novo */
function outraPostura({ E, primeira, teto, foraDe, pe, usoDe, atrasDoEncosto }) {
  const [zPB] = E.basePB;
  const PASSO = 10;
  let melhor = null;
  const daAltura = [...new Set([0, -20, 20, -40, 40, 60, 80, 100].map((d) => Math.min(340, Math.max(150, primeira.altura + d))))];
  for (const altura of daAltura) for (let recuo = 580; recuo <= 800; recuo += 20) {
    const [y, z] = [pe + altura, zPB - recuo];
    const fora = foraDe(y, z);
    const x = (CONSOLE + 14 + fora) / 2;
    const tabela = new Map();
    const noPonto = (k) => { if (!tabela.has(k)) tabela.set(k, teto(x, k * PASSO)); return tabela.get(k); };
    const naTabela = (zc) => { const k = Math.floor(zc / PASSO); return entre(noPonto(k), noPonto(k + 1), zc / PASSO - k); };
    /* o encosto que dá a folga com a menor inclinação, pela altura do teto que se passa */
    const sentado = (yH, zH, deita, alto) => { const [dy, dz] = [DO_QUADRIL_A_CABECA * Math.cos(deita * GRAU), DO_QUADRIL_A_CABECA * 0.72 * Math.sin(deita * GRAU)]; return { y: yH, z: zH, deita, folga: Math.min(...[-70, 0, 70].map((d) => alto(zH - dz + d))) - yH - dy }; };
    const sentar = (yH, zH, [de, ate], alto) => { let m = { folga: -Infinity }; for (let g = de; g <= ate && m.folga < FOLGA_DA_CABECA + 4; g += 1) { const s = sentado(yH, zH, g, alto); if (s.folga > m.folga) m = s; } return m; };
    const frente = sentar(y, z, [25, 42], naTabela);
    for (let entreQuadris = 860; entreQuadris >= 600; entreQuadris -= 10) for (let desce = -100; desce <= 100; desce += 20) {
      if (altura - desce < 150 || altura - desce > 400) continue;
      const tras = sentar(y - desce, z - entreQuadris, [27, 40], naTabela);
      const semVolante = { altura, sobe: 0, recuo, z, fora, x, frente, tras, joelhos: atrasDoEncosto(frente) - tras.z, entreQuadris };
      /* o volante anda só o que a coxa pede */
      const coxa = usoDe(semVolante).coxaAoVolante;
      const p = { ...semVolante, sobe: Math.min(34, Math.max(0, FAIXAS_DE_USO.coxaAoVolante[0] + 3 - coxa)) - Math.min(80, Math.max(0, coxa - FAIXAS_DE_USO.coxaAoVolante[1] + 3)) };
      const falta = foraDaFaixa(usoDe(p), 3).reduce((t, [, v]) => t + v, 0);
      const muda = Math.abs(altura - primeira.altura) + Math.abs(recuo - primeira.recuo) + Math.abs(entreQuadris - primeira.entreQuadris) + Math.abs(desce - (primeira.altura + pe - primeira.tras.y)) + Math.abs(p.sobe);
      const nota = -10000 * falta - muda;
      if (!melhor || nota > melhor.nota) melhor = { ...p, nota };
    }
  }
  const exato = (h) => ({ ...h, folga: (() => { const [dy, dz] = [DO_QUADRIL_A_CABECA * Math.cos(h.deita * GRAU), DO_QUADRIL_A_CABECA * 0.72 * Math.sin(h.deita * GRAU)]; return Math.min(...[-70, 0, 70].map((d) => teto(melhor.x, h.z - dz + d))) - h.y - dy; })() });
  return { ...melhor, frente: exato(melhor.frente), tras: exato(melhor.tras) };
}

/* a parede de trás da cabine da picape, plana do piso ao pé do vidro: `NA_PAREDE` mm de chapa no lugar em que a de fora, curva em planta, mais avança */
const NA_PAREDE = 47;
function paredeDaPicape(E, C) {
  const prateleira = E.A.yBaseTampa - NO_PE_DO_VIDRO;
  const xDoLado = C.ladoDaCabine(prateleira, E.baseTampa[0]) - 90;
  const z = Math.max(...[0, 0.5, 1].map((t) => noCaminho(C.cabine, [t * xDoLado, prateleira, C.limites.z[0]], [t * xDoLado, prateleira, E.basePB[0]], -NA_PAREDE, 200)[2]));
  return { z, prateleira };
}
/* quem senta na picape: o banco que encosta na parede de trás, o único ou o segundo, fica rente a ela no pé do vidro, e o da frente corre de 580 a 800 mm do pé
   do para-brisa. Os encostos ficam mais em pé que os do sedã, de 20 a 30 graus, como a cabine curta pede. Fica a postura a que falta menos e, entre as que
   cabem, a mais perto da de costume */
function posturaDaPicape({ E, primeira, teto, foraDe, pe, usoDe, atrasDoEncosto, daParede, semBancoDeTras }) {
  const [zPB] = E.basePB;
  const exato = (x, y, z, deita) => { const [dy, dz] = [DO_QUADRIL_A_CABECA * Math.cos(deita * GRAU), DO_QUADRIL_A_CABECA * 0.72 * Math.sin(deita * GRAU)]; return { y, z, deita, folga: Math.min(...[-70, 0, 70].map((d) => teto(x, z - dz + d))) - y - dy }; };
  let melhor = null;
  for (const altura of [...new Set([0, -20, 20, -40, 40, 60, 80].map((d) => Math.min(340, Math.max(150, primeira.altura + d))))]) for (let recuo = 580; recuo <= 800; recuo += 10) {
    const [y, z] = [pe + altura, zPB - recuo];
    const fora = foraDe(y, z);
    const x = (CONSOLE + 14 + fora) / 2;
    const alturas = new Map();
    const alto = (zc) => { const k = Math.floor(zc / 10); const no = (i) => { if (!alturas.has(i)) alturas.set(i, teto(x, 10 * i)); return alturas.get(i); }; return entre(no(k), no(k + 1), zc / 10 - k); };
    const sentado = (yH, zH, deita) => { const [dy, dz] = [DO_QUADRIL_A_CABECA * Math.cos(deita * GRAU), DO_QUADRIL_A_CABECA * 0.72 * Math.sin(deita * GRAU)]; return { y: yH, z: zH, deita, folga: Math.min(...[-70, 0, 70].map((d) => alto(zH - dz + d))) - yH - dy }; };
    for (let deita = 20; deita <= 30; deita += 1) {
      const frente = sentado(y, z, deita);
      const atras = semBancoDeTras ? [{ tras: frente }] : [-40, -20, 0, 20, 40].flatMap((desce) => (altura - desce < 150 ? [] : [20, 22, 24, 26, 28].map((g) => {
        /* rente à parede no pé do vidro, com 10 mm de folga */
        const zH = daParede.z + 10 + GROSSO_DO_ENCOSTO / Math.cos(g * GRAU) + Math.max(0, daParede.prateleira - y + desce) * Math.tan(g * GRAU) + ATE_O_ENCOSTO;
        return { desce, tras: sentado(y - desce, zH, g) };
      })));
      for (const { tras, desce = 0 } of atras) {
        const p = { altura, sobe: 0, recuo, z, fora, x, frente, tras, joelhos: atrasDoEncosto(frente) - tras.z, entreQuadris: z - tras.z };
        const coxa = usoDe(p).coxaAoVolante;
        p.sobe = Math.min(34, Math.max(0, FAIXAS_DE_USO.coxaAoVolante[0] + 3 - coxa)) - Math.min(80, Math.max(0, coxa - FAIXAS_DE_USO.coxaAoVolante[1] + 3));
        const falta = foraDaFaixa(usoDe(p), 3).reduce((t, [, v]) => t + v, 0);
        const apertado = semBancoDeTras ? 0 : Math.max(0, PARA_OS_JOELHOS + 40 - p.joelhos);
        const nota = -10000 * falta - Math.abs(altura - primeira.altura) - Math.abs(recuo - 740) - apertado - 6 * Math.abs(deita - 25) - 6 * Math.abs(tras.deita - 25) - 0.5 * Math.abs(desce) - Math.abs(p.sobe);
        if (!melhor || nota > melhor.nota) melhor = { ...p, nota };
      }
    }
  }
  const { x, frente, tras } = melhor;
  return { ...melhor, frente: exato(x, frente.y, frente.z, frente.deita), tras: exato(x, tras.y, tras.z, tras.deita) };
}

/** A cabine, o sólido que se tira da carroceria: até `funda` mm da chapa dos lados, `NO_TETO` do teto, do piso baixo entre as soleiras, e pela frente até a
    parede dos pedais. `chapaA(d, material, fino)` e `daCabine(d, material, fino)` são o carro e a estufa `d` mm para dentro. `recuo` encolhe
    a cabine por igual, para a peça que para antes das paredes. */
export function cabineDoInterior(M, { A, contornos, chapaA, daCabine, funda, soleira, xDoVidro = 0, recuo = 0 }) {
  const X = A.meiaLargura;
  const yAlto = Math.max(...Object.values(contornos.portas).flat().map((p) => p[1]));
  /* entre as portas o teto sobe mais; junto delas fica a longarina que segura o batente */
  const xTeto = noTopoDaPorta(M, yAlto) - 118;
  const lados = chapaA(funda + recuo, 'plastico', 2);
  /* com a janela atrás das portas a parede de trás sobe até o vidro, e o vão do teto só começa acima do pé dele: mais baixo, abria um degrau nela */
  const peDoTeto = M.semTampa && !M.prateleiraNoVidro ? Math.max(A.yCintura + 60, A.yBaseTampa + 25) : A.yCintura + 60;
  const teto = daCabine(NO_TETO + recuo, 'plastico', 1.5).comum(caixa([-xTeto, xTeto], [peDoTeto, A.altura], [-6000, 6000], cor('plastico')));
  /* com a prateleira comprida a parede atrás do banco é plana, e o pé dele encosta nela: com a folga, o banco do SUV de duas portas não tocava em nada */
  const comprida = M.semTampa && !M.prateleiraNoVidro;
  const doPeDeTras = comprida ? 0 : recuo;
  /* o lado do piso tem a mesma folga: no carro estreito o pé do banco, no mesmo plano dele, entrava 0,5 mm na parede */
  const xPiso = ladoDoPiso(A) - (comprida ? recuo : 0);
  const embaixo = caixa([-X, X], [soleira, M.prateleira], [M.parede + doPeDeTras, M.fogo], cor('plastico', 0));
  const emCima = caixa([-X, X], [M.prateleira - 1, A.altura], [-6000, M.fogo], cor('plastico', 0));
  /* no hatch o pé do banco de trás encosta na parede de trás do piso, e a folga vale ali também; no assoalho curvo ela é de um fio */
  const noFundo = M.parede + (xDoVidro ? doPeDeTras : 0);
  const piso = chapaA(DO_PISO - 2 + (xDoVidro && recuo ? 1.5 : 0), 'plastico', 2).comum(caixa([-xPiso, xPiso], [M.piso, soleira + 40], [noFundo, M.fogo], cor('plastico', 0)));
  const rodas = [A.zD, A.zT].flatMap((zc) => osDois(prisma('lado', circulo(A.raioDoArco + 20 + recuo, 48).map(([a, b]) => [zc + a, A.R + b]), [M.xDaRoda - recuo, X + 90], cor('plastico'))));
  /* na picape a parede de trás sobe plana até o pé do vidro, de canto a canto: a chapa recuada dos lados, mais funda, deixava ali um degrau pendurado */
  const doVidro = M.picape ? daCabine(NA_PAREDE - 3 + recuo, 'plastico', 1.5).comum(caixa([-X, X], [A.yCintura - 140, peDoTeto + 1], [-6000, M.parede + 75], cor('plastico'))) : null;
  const cabine = (doVidro ? lados.mais(teto).mais(doVidro) : lados.mais(teto)).comum(embaixo.mais(emCima)).mais(piso).menos(unir(rodas));
  if (!M.prateleiraNoVidro) return cabine;
  /* sem tampa, a prateleira vai até a borracha do vidro de trás: a parede da cabine se arredonda nos cantos antes dele e deixava ali uma cunha */
  return cabine.mais(chapaA(ATRAS_DA_BORRACHA + recuo, 'plastico', 2).comum(prisma('frente', [[-1, -1], [1, -1], [1, 60], [-1, 60]].map(([q, h]) => [q * (xDoVidro - recuo - 12 - 0.25 * h), M.prateleira + h]), [-6000, A.zT - A.raioDoArco + 60], cor('plastico'))));
}
const noTopoDaPorta = (M, y) => M.doLado(y, 0);
/* a meia largura do piso entre as soleiras */
const ladoDoPiso = (A) => A.meiaLargura - 130 - 30;
/** O banco de trás `m` a 5 mm do lado do piso e a 8 da parede atrás dele, até a altura da `soleira`: o pé que chega ali acaba na mesma face da cabine, e as duas malhas, enxutas cada uma por si, às vezes se
    atravessam. */
export const pePorDentro = (m, { A, parede, soleira }) => m.menos(unir([...osDois(caixa([ladoDoPiso(A) - 5, A.meiaLargura], [0, soleira + 41], [-6000, 6000], cor('couro', 0))), caixa([-A.meiaLargura, A.meiaLargura], [0, soleira + 41], [-6000, parede + 8], cor('couro', 0))]));

/* ------------------------------------------------------------ estofado */

const semCanto = (d, r, p = 2.4) => (d >= r ? 1 : (1 - (1 - Math.max(0, d) / r) ** p) ** (1 / p));
const FUNDO_DA_COSTURA = 7;
/* as frações da meia largura onde a seção de um banco tem ponto, juntas nos lados redondos */
const DE_LADO_A_LADO = Array.from({ length: 19 }, (_, i) => -Math.cos((Math.PI * i) / 18));
/* as estações de um estofado de comprimento L: juntas nas pontas redondas e em volta das costuras */
function estacoes(L, r, costuras, passo = 45) {
  const s = new Set([0.6, 0.04 * r, 0.12 * r, 0.24 * r, 0.4 * r, 0.65 * r, r].flatMap((d) => [d, L - d]));
  for (const c of costuras) for (const d of [-13, -5, 0, 5, 13]) s.add(c + d);
  for (let t = r; t < L - r; t += passo) if (![...s].some((q) => Math.abs(q - t) < 20)) s.add(t);
  return [...s].filter((t) => t > 0 && t < L).sort((a, b) => a - b);
}
/** Um estofado: a seção corre pelo comprimento `L`, com as pontas e os lados redondos. `largo(t)` é a meia largura, `cheio(u, t)` o quanto a face de
    cima passa da espessura em `u`, a fração da largura, `em(t, x, h)` põe o ponto no carro. A costura vai nos `trechos` de `u`, onde a face é
    lisa: sobre um relevo ela subiria e desceria com ele, e de lado pareceria torta. `quina` é o quanto o lado demora a cair. Devolve o sólido e onde
    ficou cada costura, `{ m, linhas: [[ponta, ponta]] }`, com as pontas no fundo dela. */
function estofado({ L, largo, grosso, r = 46, costuras = [], trechos = [[-0.6, 0.6]], cheio = () => 0, em, material = 'couro', us = DE_LADO_A_LADO, quina = 5 }) {
  const canto = (u) => Math.max(0, 1 - Math.abs(u) ** quina) ** (1 / 3);
  const linhas = costuras.flatMap((t) => trechos.map((trecho) => { const vao = us.filter((u) => u > trecho[0] && u < trecho[1]); return [vao[0], vao.at(-1)].map((u) => em(t, u * largo(t), ((grosso / 2) + cheio(u, t) - FUNDO_DA_COSTURA) * canto(u))); }));
  const m = porSecoes(estacoes(L, r, costuras).map((t) => {
    const ponta = semCanto(Math.min(t, L - t), r);
    const W = largo(t) - r * 0.8 * (1 - ponta);
    const costura = costuras.reduce((m, c) => Math.max(m, Math.exp(-(((t - c) / 6) ** 2))), 0);
    const lado = (u, cima) => { const h = (grosso / 2) * ponta * canto(u); return cima ? h + (cheio(u, t) - (trechos.some(([a, b]) => u > a && u < b) ? FUNDO_DA_COSTURA * costura : 0)) * ponta * canto(u) : -h; };
    return [...us.map((u) => em(t, u * W, lado(u, true))), ...us.slice(1, -1).reverse().map((u) => em(t, u * W, lado(u, false)))];
  }), cor(material));
  return { m, linhas };
}
const rampa = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const abas = (alta) => (u) => alta * rampa(0.56, 0.84, Math.abs(u));

/* um tubo de `a` a `b`, por raios ao longo dele */
function tubo(a, b, raios, material, lados = 16) {
  const d = b.map((v, k) => v - a[k]);
  const L = Math.hypot(...d);
  const w = d.map((v) => v / L);
  const base = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = [w[1] * base[2] - w[2] * base[1], w[2] * base[0] - w[0] * base[2], w[0] * base[1] - w[1] * base[0]];
  const lu = Math.hypot(...u); for (let k = 0; k < 3; k += 1) u[k] /= lu;
  const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  return porSecoes(raios.map(([t, r]) => circulo(r, lados).map(([p, q]) => [0, 1, 2].map((k) => a[k] + d[k] * t + u[k] * p + v[k] * q))), cor(material));
}
const pastilha = (r) => [[0, 0.7 * r], [0.03, 0.93 * r], [0.08, r], [0.92, r], [0.97, 0.93 * r], [1, 0.7 * r]];

/* um banco: o assento, o encosto e o apoio de cada cabeça. `quem` é o quadril; `apoios`, os x das cabeças; `forma`, os `us`, os `trechos` e a `quina` do
   estofado. Devolve os sólidos e as `costuras`, `{ linha, ao, fora }`, com a direção do comprimento do estofado e a de quem senta */
function banco(M, { quem, x, meia, abasDe, apoios, comprido, alto, afina, ...forma }) {
  const g = quem.deita * GRAU;
  const assento = quem.y - ATE_O_ASSENTO;
  const tras = quem.z - ATE_O_ENCOSTO - 78;
  const L = comprido + 78;
  /* a frente do assento sobe 9% e o estofado cai no joelho pela ponta redonda */
  const noAssento = (t, dx, h) => [x + dx, assento - GROSSO_DO_ASSENTO / 2 + 0.09 * (t - 200) + h, tras + t];
  const almofada = estofado({ L, largo: () => meia, grosso: GROSSO_DO_ASSENTO, r: 52, costuras: [0.42 * L, 0.6 * L, 0.78 * L], cheio: abasDe(26), ...forma, em: noAssento });
  /* o encosto nasce embaixo do assento e sobe pelo eixo deitado; a face da frente passa atrás do quadril */
  const [s, c] = [Math.sin(g), Math.cos(g)];
  const pe = [quem.y - 128, quem.z - ATE_O_ENCOSTO + 128 * Math.tan(g)];
  const noEncosto = (t, dx, h) => { const f = h - GROSSO_DO_ENCOSTO / 2 + 12 * Math.sin((Math.PI * Math.min(t, alto)) / alto); return [x + dx, pe[0] + t * c + f * s, pe[1] - t * s + f * c]; };
  const costuras = [0.4, 0.55, 0.7, 0.84].map((t) => t * alto);
  const encosto = estofado({ L: alto, largo: (t) => meia * entre(1, afina, rampa(0.45 * alto, alto, t)), grosso: GROSSO_DO_ENCOSTO, r: 50, costuras, cheio: abasDe(30), ...forma, em: noEncosto });
  const cabecas = apoios.flatMap((dx) => {
    const noApoio = (t, d, h) => noEncosto(alto + 26 + t, dx + d, h + 6);
    const haste = (d) => tubo(noEncosto(alto - 40, dx + d, 0), noEncosto(alto + 60, dx + d, 0), [[0, 6], [1, 6]], 'aro', 10);
    return [estofado({ L: 168, largo: (t) => 132 - 16 * rampa(90, 168, t), grosso: 88, r: 40, cheio: (u) => 10 * (1 - u * u), em: noApoio }).m, haste(-52), haste(52)];
  });
  const de = Math.hypot(1, 0.09);
  return {
    solidos: [almofada.m, encosto.m, ...cabecas],
    costuras: [...almofada.linhas.map((linha) => ({ linha, ao: [0, 0.09 / de, 1 / de], fora: [0, 1 / de, -0.09 / de] })), ...encosto.linhas.map((linha) => ({ linha, ao: [0, c, -s], fora: [0, s, c] }))],
  };
}

/** No SUV a caixa da roda corta um canto do assento de trás, solto do resto, de até 25 cm³: o que é menor que isto, em mm³, sai do banco. */
export const CANTO_DO_BANCO = 30_000;
function bancos(M, cabine) {
  const tapete = caixa([-3000, 3000], [0, M.pe], [-6000, 6000], cor('comando', 0));
  const { frente, tras } = M;
  const alto = Math.min(640, (M.teto(M.x, frente.z - 330) - frente.y) / Math.cos(frente.deita * GRAU) + 128 - 215);
  const daFrente = banco(M, { quem: frente, x: M.x, meia: M.meia, abasDe: abas, apoios: [0], comprido: 385, alto, afina: 0.86 });
  /* a saia do banco, com os dois trilhos */
  const y1 = frente.y - ATE_O_ASSENTO - GROSSO_DO_ASSENTO + 12;
  const saia = [[M.pe + 24, 0.8], [y1 - 10, 0.86], [y1 + 30, 0.86]].map(([y, k]) => arredondar([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * k * M.meia, b * 170]), 34, 4).map(([a, b]) => [M.x + a, y, frente.z + 30 + b]));
  const trilhos = [-1, 1].map((q) => caixa([M.x + q * 0.62 * M.meia - 16, M.x + q * 0.62 * M.meia + 16], [M.pe, M.pe + 30], [frente.z - 190, frente.z + 250], cor('comando', 0)));
  const oDaFrente = () => unir([...daFrente.solidos, porSecoes(saia, cor('plastico')), ...trilhos]).menos(tapete);
  if (M.semBancoDeTras) return { bancoDaFrente: oDaFrente(), bancoDeTras: null, costuras: { daFrente: daFrente.costuras } };
  /* o de trás vai de lado a lado, com dois lugares marcados e o meio mais raso */
  const larga = Math.min(...[0, 120, 240].map((d) => M.doLado(tras.y - 60, tras.z + d))) - 102;
  /* as costuras vão no liso de cada lugar, entre o meio, que é alto, e a aba do lado, como nos bancos da frente */
  const lugares = (alta) => (u) => { const x = Math.abs(u) * larga; return alta * 0.8 * (1 - rampa(70, 130, x)) + alta * rampa(M.x + 150, M.x + 250, x); };
  const altoDeTras = Math.min(600, (M.teto(M.x, tras.z - 330) - tras.y) / Math.cos(tras.deita * GRAU) + 128 - 215);
  const comprido = Math.min(385, 0.62 * M.uso.entreQuadris - 90);
  /* no carro de pneu grande a caixa da roda corta o canto do assento por cima da primeira costura, que então acaba antes dela */
  /* e, com o entre-eixos curto, o do encosto por cima da primeira dele, a 0,4 da altura */
  const doEncosto = [tras.deita * GRAU].map((g) => [tras.z - ATE_O_ENCOSTO + 128 * Math.tan(g) - 0.4 * altoDeTras * Math.sin(g) + GROSSO_DO_ENCOSTO * Math.cos(g), tras.y - 128 + 0.4 * altoDeTras * Math.cos(g)])[0];
  const encostoNaCaixa = Math.hypot(doEncosto[0] - M.roda.z, doEncosto[1] - M.roda.y) < M.roda.raio + 60;
  const naCaixa = Math.hypot(tras.z - ATE_O_ENCOSTO - 78 + 0.42 * (comprido + 78) - M.roda.z, tras.y - ATE_O_ASSENTO - M.roda.y) < M.roda.raio + 30 || encostoNaCaixa;
  const [liso, aba] = [[142, naCaixa ? Math.min(M.x + 138, M.xDaRoda - 16) : M.x + 138], M.x + 250];
  const pontos = [0, 40, 70, 85, 100, 115, 130, ...liso.flatMap((v) => [v - 6, v + 6]), M.x, M.x + 150, M.x + 175, M.x + 200, M.x + 225, aba].filter((v) => v < 0.9 * larga);
  const us = [...new Set([...pontos.map((v) => v / larga), 0.9, 0.94, 0.97, 0.988, 1].flatMap((u) => [u, -u || 0]))].sort((a, b) => a - b);
  const trechos = [liso, [-liso[1], -liso[0]]].map((t) => t.map((v) => v / larga));
  const deTrasCom = (alto) => banco(M, { quem: tras, x: 0, meia: larga, abasDe: lugares, apoios: [-M.x, M.x], comprido, alto, afina: 0.97, us, trechos, quina: (5 * larga) / M.meia });
  let deTras = deTrasCom(altoDeTras);
  /* o pé do banco de trás: do assento ao piso, recuado */
  const caixao = caixa([-larga, larga], [M.pe, tras.y - ATE_O_ASSENTO - GROSSO_DO_ASSENTO / 2], [M.parede, tras.z + comprido - ATE_O_ENCOSTO - 60], cor('couro', 0));
  const bancoDaFrente = oDaFrente();
  /* com o vidro de trás quase em pé o encosto subia por trás dele, e o corte da cabine deixava o apoio de cabeça solto no ar: o encosto baixa até o banco sair inteiro */
  const feitoCom = (b) => unir([...b.solidos, caixao]).comum(cabine).menos(tapete);
  let bancoDeTras = feitoCom(deTras);
  const partido = (b) => b.pedacos().filter((q) => q.volume() > CANTO_DO_BANCO).length > 1;
  for (let alto = altoDeTras - 30; alto > 380 && partido(bancoDeTras); alto -= 30) { deTras = deTrasCom(alto); bancoDeTras = feitoCom(deTras); }
  return { bancoDaFrente, bancoDeTras, costuras: { daFrente: daFrente.costuras, deTras: deTras.costuras } };
}

/* ------------------------------------------------------------ painel */

/* a face do painel que olha para trás, em [d atrás do pé do para-brisa, altura contada do alto do painel], e o quadro para pôr coisas nela */
const FACE = Object.freeze([[352, -52], [318, -188]]);
function naFace(M, [a, b] = FACE) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [w, n] = [[(b[0] - a[0]) / L, (b[1] - a[1]) / L], [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]];
  /* `v` desce pela face, `s` sai dela para trás */
  return (x, v, s) => [x, M.painel.y + a[1] + v * w[1] + s * n[1], M.painel.z - (a[0] + v * w[0] + s * n[0])];
}
const chapinha = (em, contorno, [s0, s1], material, liso = 40) => { const q = [s0, s1 - 2.5, s1]; return porSecoes(q.map((s, i) => { const k = i === 2 ? 2.5 : 0; const [cx, cv] = [0, 1].map((e) => contorno.reduce((m, p) => m + p[e], 0) / contorno.length); return contorno.map(([a, b]) => { const L = Math.hypot(a - cx, b - cv) || 1; return em(a - ((a - cx) / L) * k, b - ((b - cv) / L) * k, s); }); }), cor(material, liso)); };
const retangulo = (x, v, w, h, r) => arredondar([[x - w, v - h], [x + w, v - h], [x + w, v + h], [x - w, v + h]], r, 5);

function painel(M, cabine) {
  const { z, y } = M.painel;
  const em = naFace(M);
  const larga = M.fora + 200;
  const perfil = arredondar([[-90, -250], [-90, 60], [60, 14], [200, 2], [338, -6], ...FACE, [262, -236], [120, -262]].map(([d, h]) => [z - d, y + h]), 26, 6);
  const corpo = prisma('lado', perfil, [-larga, larga], cor('plastico'));
  /* o capuz dos mostradores: um arco que sai do alto do painel, oco por trás */
  const arco = (w, alto, baixo) => [...Array.from({ length: 19 }, (_, i) => { const g = (Math.PI * i) / 18; const k = (Math.abs(Math.cos(g)) ** 2.6 + Math.sin(g) ** 2.6) ** (-1 / 2.6); return [w * k * Math.cos(g), alto * k * Math.sin(g)]; }), [-w, baixo], [w, baixo]];
  const doCapuz = (d, w, alto, baixo) => arco(w, alto, baixo).map(([a, h]) => [M.x + a, y - 34 + h, z - d]);
  const capuz = porSecoes([doCapuz(150, 110, 30, -10), doCapuz(215, 150, 66, -20), doCapuz(300, 168, 88, -40), doCapuz(383, 172, 92, -60), doCapuz(389, 168, 88, -58)], cor('plastico'));
  const boca = porSecoes([doCapuz(318, 150, 72, -62), doCapuz(420, 162, 82, -64)], cor('comando'));
  /* o porta-luvas é um risco na face, do lado do passageiro */
  const daLuva = [122, M.bordaDoPainel - 74];
  const luva = (enc) => chapinha(em, retangulo(-(daLuva[0] + daLuva[1]) / 2, 88, (daLuva[1] - daLuva[0]) / 2 - enc, 40 - enc, 14), [-4, 20], 'bolsao');
  let feito = corpo.mais(capuz).menos(boca).menos(luva(0).menos(luva(4)));
  /* a consola: desce do meio do painel, corre entre os bancos e acaba no apoio de braço */
  const H = M.pe + 205;
  const zs = [[z - 60, y - 200, 118], [z - 235, y - 150, 118], [z - 322, y - 168, 116], [z - 372, y - 262, 108], [z - 430, Math.max(H + 14, Math.min(y - 330, H + 60)), 98], [z - 520, H, CONSOLE], [z - 700, H, CONSOLE], [z - 790, H, CONSOLE], [z - 812, H + 20, CONSOLE], [z - 830, H + 92, CONSOLE - 4], [z - 850, H + 108, CONSOLE - 6], [z - 1000, H + 108, CONSOLE - 6], [z - 1020, H + 98, CONSOLE - 10], [z - 1030, H + 70, CONSOLE - 14]];
  const consola = porSecoes(zs.map(([zc, h, w]) => [[-w, M.pe - 5], [w, M.pe - 5], [w, h - 20], [w - 6, h - 6], [w - 20, h], [-w + 20, h], [-w + 6, h - 6], [-w, h - 20]].map(([a, b]) => [a, b, zc])), cor('plastico', 40));
  const copos = [z - 640, z - 728].map((zc) => tubo([46, H - 60, zc], [46, H + 40, zc], [[0, 34], [1, 37]], 'bolsao', 24));
  feito = feito.mais(consola).menos(unir(copos));
  return { inteiro: feito.comum(cabine).menos(caixa([-3000, 3000], [0, M.pe], [-6000, 6000], cor('plastico', 0))), em, H };
}

/* a saída de ar: a moldura, o fundo escuro e as aletas, uma peça só */
function saidaDeAr(em, x, v, w, h) {
  const moldura = chapinha(em, retangulo(x, v, w, h, 12), [-6, 8], 'comando').menos(chapinha(em, retangulo(x, v, w - 7, h - 7, 7), [-1, 20], 'bolsao'));
  const aletas = [-0.5, 0, 0.5].map((t) => { const c = v + t * (h - 7) * 1.1; return porSecoes([-(w - 5), w - 5].map((a) => [[c - 2, -2], [c + 2, -3], [c + 5, 5], [c + 2, 6]].map(([q, s]) => em(x + a, q, s))), cor('plastico', 0)); });
  return unir([moldura, ...aletas]);
}

/* o volante no eixo dele: `s` para o motorista, `u` para cima no plano do aro, `v` para o lado */
function volante(M) {
  const { raio, tubo: r, inclinacao } = VOLANTE_DO_REALISTA;
  const [co, se] = [Math.cos(inclinacao * GRAU), Math.sin(inclinacao * GRAU)];
  const c = M.volante;
  const q = (s, u, v) => [c.x + v, c.y + s * se + u * co, c.z - s * co + u * se];
  const aro = porSecoes(Array.from({ length: 48 }, (_, i) => { const a = (2 * Math.PI * i) / 48; return circulo(1, 12).map(([p, t]) => { const R = raio + r * 0.92 * p; return q(r * 1.12 * t, R * Math.cos(a), R * Math.sin(a)); }); }), cor('comando'), true);
  const oval = (s, w, h, dy = 0) => Array.from({ length: 32 }, (_, i) => { const a = (2 * Math.PI * i) / 32; const k = (Math.abs(Math.cos(a)) ** 3 + Math.abs(Math.sin(a)) ** 3) ** (-1 / 3); return q(s, dy + h * k * Math.sin(a), w * k * Math.cos(a)); });
  const miolo = porSecoes([oval(-46, 42, 42), oval(-44, 62, 54, -4), oval(-30, 78, 64, -6), oval(-14, 80, 66, -6), oval(-6, 72, 58, -6), oval(-3, 50, 40, -6)], cor('comando'));
  const raios = [90, 270, 180].map((g) => {
    const [cu, cv] = [Math.cos(g * GRAU), Math.sin(g * GRAU)];
    const corte = (R, w, s) => arredondar([[-w, -5], [w, -5], [w, 5], [-w, 5]], 4, 3).map(([a, b]) => q(s + b, R * cu - a * cv, R * cv + a * cu));
    return porSecoes([corte(48, g === 180 ? 26 : 22, -22), corte(110, 17, -14), corte(raio - 3, 15, 0)], cor('aro', 40));
  });
  const coluna = tubo(q(-250, 0, 0), q(-40, 0, 0), [[0, 46], [0.6, 46], [0.94, 40], [1, 34]], 'plastico', 24);
  const hastes = [-1, 1].map((l) => tubo(q(-66, 6, l * 20), q(-58, 26, l * 150), [[0, 6], [0.65, 6], [0.68, 9], [0.95, 9], [1, 6]], 'comando', 12));
  return unir([aro, miolo, ...raios, coluna, ...hastes]);
}

function comandos(M, { em, H, corpo, cabine }) {
  const { z } = M.painel;
  const tira = (m) => m.menos(corpo);
  const saida = { volante: tira(volante(M)) };
  for (const [nome, x, w] of [['saidaDeArEsq', M.bordaDoPainel, 58], ['saidaDeArDir', -M.bordaDoPainel, 58], ['saidaDeArDoMeioEsq', 60, 50], ['saidaDeArDoMeioDir', -60, 50]]) saida[nome] = tira(saidaDeAr(em, x, 42, w, 24));
  const tela = chapinha(em, retangulo(0, 104, 104, 34, 8), [-6, 7], 'comando');
  const vidro = chapinha(em, retangulo(0, 104, 90, 27, 5), [0, 8.5], 'projetor');
  saida.radio = tira(unir([tela, vidro, ...[-97, 97].map((x) => tubo(em(x, 104, 0), em(x, 104, 17), pastilha(9), 'aro', 16))]));
  /* a alavanca de câmbio: a coifa, a haste e o pomo */
  const [xM, zM] = [0, z - 548];
  const coifa = porSecoes([[-6, 50], [3, 50], [10, 44], [30, 26], [52, 13], [60, 9]].map(([h, r]) => arredondar([[-r, -r], [r, -r], [r, r], [-r, r]], 0.45 * r, 4).map(([a, b]) => [xM + a, H + h, zM - 0.14 * Math.max(0, h) + b])), cor('couro'));
  const alto = (h) => [xM, H + h, zM - 0.14 * h];
  saida.cambio = tira(unir([coifa, tubo(alto(40), alto(125), [[0, 6.5], [1, 6]], 'aro', 14), tubo(alto(112), alto(168), [[0, 9], [0.12, 14], [0.4, 21], [0.65, 24], [0.85, 20], [0.96, 11], [1, 4]], 'comando', 20)]));
  const [pe, ponta] = [[-52, H + 4, z - 765], [-52, H + 74, z - 602]];
  const noFreio = (t) => pe.map((v, k) => entre(v, ponta[k], t));
  saida.freioDeMao = tira(unir([porSecoes([[-6, 20, 34], [6, 19, 33], [22, 12, 24]].map(([h, a, b]) => circulo(1, 20).map(([p, q]) => [-52 + p * a, H + h, z - 748 + q * b])), cor('couro')), tubo(noFreio(0), noFreio(1), [[0, 9], [0.36, 9], [0.42, 15], [0.6, 16], [0.94, 15], [1, 9]], 'comando', 16), tubo(noFreio(0.99), noFreio(1.06), [[0, 6], [0.8, 6], [1, 4]], 'aro', 12)]));
  /* os pedais: embreagem, freio e acelerador, da esquerda para a direita do motorista, pendurados na parede da frente */
  const doPedal = (dx, w, h, sobe, haste) => {
    const [c, g] = [[M.xDosPedais + dx, M.pe + sobe, M.pedais], 32 * GRAU];
    const noPedal = (a, b, s) => [c[0] + a, c[1] + b * Math.cos(g) + s * Math.sin(g), c[2] + b * Math.sin(g) - s * Math.cos(g)];
    const sola = chapinha(noPedal, retangulo(0, 0, w, h, 9), [-6, 6], 'comando');
    return unir([sola, ...haste.map(([a, b]) => tubo(noPedal(...a), [c[0] + b[0], M.pe + b[1], M.fogo + b[2]], [[0, 7], [1, 7]], 'aro', 10))]).comum(cabine);
  };
  const pendurado = [[[0, 8, -4], [0, 260, 10]]];
  for (const [nome, dx, w, h, sobe] of [['embreagem', 84, 32, 27, 118], ['freio', 0, 36, 27, 118]]) saida[nome] = doPedal(dx, w, h, sobe, pendurado);
  saida.acelerador = doPedal(-82, 23, 62, 92, [[[0, 30, -4], [0, 175, 10]]]);
  /* o espelho de dentro, pendurado no teto junto do alto do para-brisa */
  const zE = M.zEspelho;
  const yE = M.teto(0, zE) - 78;
  const vira = 14 * GRAU;
  const noEspelho = (a, b, s) => [a * Math.cos(vira) + s * Math.sin(vira), yE + b, zE - s * Math.cos(vira) + a * Math.sin(vira)];
  const casca = porSecoes([[-20, 0.6], [-14, 0.88], [0, 1], [9, 1], [11, 0.97]].map(([s, k]) => retangulo(0, 0, 122 * k, 33 * k, 26 * k).map(([a, b]) => noEspelho(a, b, s))), cor('comando'));
  const face = chapinha(noEspelho, retangulo(0, 0, 114, 26, 21), [4, 12], 'espelho', 30);
  saida.espelhoDeDentro = unir([casca, face, tubo([0, yE + 4, zE + 6], [0, yE + 140, zE + 20], [[0, 8], [1, 8]], 'comando', 12)]).comum(cabine);
  return saida;
}

function mostradores(M, { corpo }) {
  /* o fundo do capuz, a face onde os mostradores assentam */
  const noFundo = naFace(M, [[318, 38], [322, -96]]);
  const relogio = (x, v, r, ponteiro) => {
    const disco = (rr, [s0, s1], material, n = 40) => porSecoes([s0, s1].map((s) => circulo(rr, n).map(([a, b]) => noFundo(M.x + x + a, v + b, s))), cor(material, 30));
    const aro = disco(r, [-6, 9], 'aro').menos(disco(r - 4, [4, 20], 'mostrador'));
    const traco = (g, a, b, w, s, material) => { const [c, q] = [Math.cos(g * GRAU), Math.sin(g * GRAU)]; return porSecoes([a, b].map((t) => [[-w, 2], [w, 2], [w, s], [-w, s]].map(([l, h]) => noFundo(M.x + x + t * c - l * q, v + t * q + l * c, h))), cor(material, 0)); };
    return unir([aro, ...Array.from({ length: 9 }, (_, i) => traco(135 + i * 33.75, r - 14, r - 5, 1.3, 5, 'comando')), traco(ponteiro, -8, r - 13, 1.6, 6.5, 'luzVermelha'), disco(6, [2, 8], 'comando', 16)]);
  };
  return Object.fromEntries([['velocimetro', -70, 62, 48, 150], ['contaGiros', 70, 62, 48, 145], ['combustivel', 0, 38, 22, 230]].map(([nome, ...q]) => [nome, relogio(...q).menos(corpo)]));
}

/** As peças soltas da cabine, `[{ parte, nome, m, par? }]`: a de dois lados sai à esquerda, com o nome da outra em `par`, e a costurada diz onde as `costuras` ficam. Todas ficam dentro da
    `cabine`, o sólido que se tirou da carroceria, e por isso longe da chapa, dos vidros e do forro das portas. O painel e o
    banco de trás param na `recuada`, 5 mm antes das paredes curvas: duas malhas curvas que se tocam, enxutas cada uma por si, se cruzam. */
export function pecasDoInterior(M, cabine, recuada) {
  const p = painel(M, recuada);
  const assentos = bancos(M, solido(malhaDe(recuada), cor('couro')));
  const ligado = { em: p.em, H: p.H, corpo: p.inteiro, cabine };
  /* no hatch de piso curvo o tapete e o assoalho, enxutos cada um por si, se cruzavam: ele sobe um fio e se apoia nas paredes */
  const rente = cabine.comum(caixa([-3000, 3000], [M.piso - 5, M.pe], [-6000, 6000], cor('carpete', 0)));
  const tapete = M.semTampa ? rente.andar([0, 0.6, 0]).comum(rente) : rente;
  return [
    { parte: 'bancos', nome: 'bancoDaFrenteEsq', par: 'bancoDaFrenteDir', m: assentos.bancoDaFrente, costuras: assentos.costuras.daFrente },
    ...(assentos.bancoDeTras ? [{ parte: 'bancos', nome: 'bancoDeTras', m: assentos.bancoDeTras, costuras: assentos.costuras.deTras }] : []),
    { parte: 'painel', nome: 'painel', m: p.inteiro },
    ...Object.entries(comandos(M, ligado)).map(([nome, m]) => ({ parte: 'comandos', nome, m })),
    ...Object.entries(mostradores(M, ligado)).map(([nome, m]) => ({ parte: 'mostradores', nome, m })),
    { parte: 'tapetes', nome: 'tapete', m: tapete },
  ];
}

const RAIO_DO_FALANTE = 72;
/* a porta que a roda deixa curta dá um apoio de braço curto. Com menos de 150 mm a cava do puxador, de 96, o varava de lado a lado, e ele sai liso e reto; com menos
   de 60 não há lugar para apoio nenhum */
const [COM_PUXADOR, MENOR_APOIO] = [150, 60];
/** O forro de uma porta, para somar a ela: `base` é o painel liso que ela já tem; o apoio de braço, o puxador, a alavanca da maçaneta e o alto-falante
    vão nele. `z` é a faixa livre dele, de trás para a frente. */
export function forroDaPorta(M, { base, quem, z: [z0, z1], fundo, atras, yCintura }) {
  const y = Math.min(quem.y + 178, yCintura - 95);
  const antesDoPainel = M.painel.z - ATE_O_PAINEL - 45;
  /* onde a borda de trás da porta avança por cima da roda, o apoio começa depois dela, e a cabeça redonda dele fica longe da aba do vão */
  const [de, ate] = [Math.max(z0 + 26, quem.z - 90, ...[-76, 0].map((h) => atras(y + h) + 26)), Math.min(z1 - 60, quem.z + 330, antesDoPainel)];
  const noForro = (zc, h, d) => [M.doLado(h, zc) - fundo - d, h, zc];
  const L = ate - de;
  /* o apoio entra no forro e sai 46 mm dele; a frente sobe um pouco, onde fica o puxador */
  const secoes = [0.6, 6, 16, 34, 60, 0.3 * L, 0.5 * L, 0.7 * L, L - 60, L - 34, L - 16, L - 6, L - 0.6].filter((t) => L >= COM_PUXADOR || Math.min(t, L - t) <= 16 || t === 0.5 * L).map((t) => {
    const ponta = semCanto(Math.min(t, L - t), 48);
    const sobe = L < COM_PUXADOR ? 0 : 26 * rampa(0.5 * L, 0.95 * L, t);
    return circulo(1, 20).map(([a, b]) => { const k = (Math.abs(a) ** 3.4 + Math.abs(b) ** 3.4) ** (-1 / 3.4); return noForro(de + t, y - 30 + sobe + 30 * ponta * k * b, k * a * (a > 0 ? 46 * ponta : 14)); });
  });
  /* a ordem em que os sólidos nascem entra na assinatura do carro: a cava vem logo depois do apoio */
  const apoio = L >= MENOR_APOIO ? [porSecoes(secoes, cor('couro'))] : [];
  /* o puxador: a cava no alto do apoio, onde entram os dedos */
  /* no apoio curto a cava, de 48 mm para cada lado, chegava à ponta redonda e a varava num túnel: ela recua. No ainda mais curto ela sai aberta na
     ponta, como nos sedãs `baixo` e `grande` já aceitos */
  const ateAPonta = 0.24 * L;
  const zP = ateAPonta > 48 && ateAPonta < 66 ? ate - 80 : de + 0.76 * L;
  const cava = L < COM_PUXADOR ? null : porSecoes([-10, 40].map((h) => arredondar([[-13, -48], [13, -48], [13, 48], [-13, 48]], 12, 4).map(([a, b]) => { const p = noForro(zP + b, y, 22 + a); return [p[0], y + h, p[2]]; })), cor('bolsao', 40));
  const zM = Math.min(z1 - 70, zP + 70, antesDoPainel - 15);
  const yM = Math.min(y + 74, yCintura - 42);
  const espelho = (w, h, d0, d1, material, dz = 0) => porSecoes([d0, d1].map((d) => arredondar([[-w, -h], [w, -h], [w, h], [-w, h]], Math.min(w, h) * 0.8, 4).map(([a, b]) => noForro(zM + a + dz, yM + b, d))), cor(material, 40));
  const alavanca = [espelho(44, 17, -6, 4, 'plastico'), espelho(30, 8, 2, 11, 'aro', -6)];
  /* a porta curta embaixo, com a roda perto, não dá os 72 mm do alto-falante: ele encolhe no que sobra entre a borda de trás e a dobradiça, porque ao
     abrir a borda dele anda para trás e batia na aba do vão */
  const yF = M.pe + 150;
  const frente = Math.min(z1 - 95, quem.z + 330) + RAIO_DO_FALANTE;
  const daBorda = Math.max(...[-60, -30, 0, 30, 60].map((h) => atras(yF + h))) + 24;
  const rF = Math.min(RAIO_DO_FALANTE, (frente - daBorda) / 2);
  const zF = frente - rF;
  const falante = () => porSecoes([[-6, rF], [4, rF], [7, rF - 4]].map(([d, r]) => circulo(r, 32).map(([a, b]) => noForro(zF + a, yF + b, d))), cor('comando', 40));
  const forro = unir([base, ...apoio, ...alavanca, ...(rF > 40 && zF - rF - 3 > z0 ? [falante()] : [])]);
  return cava ? forro.menos(cava) : forro;
}
