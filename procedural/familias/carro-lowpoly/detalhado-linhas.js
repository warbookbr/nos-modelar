/* detalhado-linhas.js — as linhas do capô e da tampa de trás do carro detalhado, no sulco das portas (`LARGURA_DA_FRESTA` por
   `PROFUNDIDADE_DA_FRESTA`), como recortes da lataria, em mm.

   - capô: de cada lado, a `MARGEM` da borda dele, do pé do para-brisa ao nariz, por onde dobra e desce a face da frente até o meio da faixa
     entre as luzes e o nariz, e ali a linha atravessa o carro. Essa tem 10 mm, ou mais no carro largo (`deTraves`), porque com 8 em metro e
     meio o fundo dela saía em face fina, como na tampa do conversível.
   - tampa: a do porta-malas sai do pé do vidro traseiro, à mesma distância da borda; a de quem não tem porta-malas leva o vidro, e a linha
     continua, reta, a borda dele para baixo; a do conversível continua o U que ele já tem no alto. Todas viram na dobra da face de trás, vão
     até `MARGEM` antes da lanterna e descem ao para-choque. A picape já tem a linha da tampa da caçamba, e não ganha outra (`tampaDeTras`).

   Função pura e determinística. */
import { LARGURA_DA_FRESTA } from './contornos.js';
import { PROFUNDIDADE_DA_FRESTA } from './detalhes.js';
import { cortesDoOmbro } from './camadas.js';
import { larguraDaTampa } from './cabine-aberta.js';
import { bordaDoVidroComMoldura, deslocar, espessuraDaRampa } from './vidros.js';
import { FORA, MARGEM, barraDeSecoes, caixa, entre, recorteDosDois } from './detalhado-solidos.js';

const W = LARGURA_DA_FRESTA / 2;
/* a largura e o fundo da linha que atravessa a frente, que crescem com o comprimento dela */
const deTraves = (comprimento) => Math.max(10, 0.0064 * comprimento);
/* o meio do sulco fica 5 mm além da margem da borda, com a parede de fora a 1 mm dela */
const DA_BORDA = MARGEM + 5;
/* onde a linha da tampa para antes do recorte do vidro que ela leva: aberta nele, ela deixava a borda de baixo do vidro à vista, num ponto
   escuro em cada canto. Ela some na chapa, porque a parede do fim dela lia como o mesmo ponto */
const DO_VIDRO = 12;
/* o degrau que não se faz, entre o canto de dentro da linha que sobe e a borda de cima da linha de través */
const DEGRAU = 2;
/* quanto o fundo da linha que some passa da chapa no fim dela */
const SAI = 2;

/* o sulco ao longo de um caminho do lado, em pontos [x, z, y]: a direita de quem o percorre é para dentro da lataria. O x pode ser uma
   função da altura, a do plano da parede que ele continua. `nivelar` é o ponto em que o canto de dentro, a menos de `DEGRAU` da altura do de
   fora, vai para ela. Com `someNoFim`, o fundo sobe no último trecho até sair da chapa, e a linha acaba sem parede */
function sulco(nome, pontos, { meia = W, fundo = PROFUNDIDADE_DA_FRESTA, nivelar = null, someNoFim = false } = {}) {
  const lado = pontos.map(([, z, y]) => [z, y]);
  const [fora, dentro] = [deslocar(lado, -FORA), deslocar(lado, fundo)];
  if (nivelar !== null && Math.abs(dentro[nivelar][1] - lado[nivelar][1]) < DEGRAU) dentro[nivelar][1] = lado[nivelar][1];
  if (someNoFim) dentro[dentro.length - 1] = deslocar(lado, -SAI).at(-1);
  const canto = (x, sx, [z, y]) => [(typeof x === 'function' ? x(y) : x) + sx * meia, y, z];
  return barraDeSecoes(nome, pontos.map(([x], k) => [canto(x, -1, dentro[k]), canto(x, 1, dentro[k]), canto(x, 1, fora[k]), canto(x, -1, fora[k])]));
}

/* o x da linha na altura y da seção: a `DA_BORDA` da borda de fora do corpo e, acima do pé da cabine, da reta dela */
function naBorda(E, y) {
  const [ombro, pe] = E.corpo.slice(-2);
  const [a, b] = y > pe[1] ? E.estufa : [ombro, pe];
  return Math.min(entre([a[0], b[0]], [a[1], b[1]], y), E.A.meiaLargura) - DA_BORDA;
}

/* o x do plano de três pontos [x, y, z], na altura y e na estação z */
function noPlano([a, b, c], y, z) {
  const [[ux, uy, uz], [vx, vy, vz]] = [b, c].map((p) => p.map((v, e) => v - a[e]));
  const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  return a[0] - (n[1] * (y - a[1]) + n[2] * (z - a[2])) / n[0];
}

function doCapo(E) {
  const [quebra, nariz] = [E.linhaFrente.at(-1), E.linhaFrente.at(-2)];
  const pe = E.basePB;
  const yPe = E.corpo.at(-1)[1];
  /* na van, a linha do ombro desce com o capô, e a borda dele fica no plano que corta o ombro (`cortesDoOmbro`, camadas.js) */
  const corte = cortesDoOmbro(E).filter(({ nome }) => nome.endsWith('Esq')).at(-1)?.pontos.map(([, p]) => p);
  const x = ([z, y]) => (corte ? noPlano(corte, y, z) - DA_BORDA : naBorda(E, y));
  const pontos = [pe, ...(quebra[1] < yPe ? [[entre([pe[0], quebra[0]], [pe[1], quebra[1]], yPe), yPe]] : []), quebra, nariz];
  const yVolta = (E.luzes.frente.pecas[0].y[1] + nariz[1]) / 2;
  const xVolta = x(nariz);
  const largo = deTraves(2 * (xVolta + W));
  return {
    capo: { x: xVolta, y: yVolta },
    recortes: [
      ...recorteDosDois('linhaDoCapo', sulco('linhaDoCapo', [...pontos.map((q) => [x(q), ...q]), [xVolta, nariz[0], yVolta - largo / 2]], { fundo: largo })),
      ['linhaDoCapoDeTraves', caixa('linhaDoCapoDeTraves', [-xVolta - W, xVolta + W], [yVolta - largo / 2, yVolta + largo / 2], [nariz[0] - largo, nariz[0] + FORA])],
    ],
  };
}

/** De onde a linha da tampa sai: `null` na picape, que já tem a dela, `alto` no conversível, `vidro` em quem leva o vidro na tampa e
    `portaMalas` no três volumes. */
export const tampaDeTras = (E) => (E.cacamba ? null : E.cabineAberta ? 'alto' : E.deTras.cauda ? 'portaMalas' : 'vidro');

/** O x da linha que desce à frente do para-choque de trás, entre a placa e a lanterna. */
export const xDaTampa = (E) => E.luzes.traseira.pecas[0].x[0] - MARGEM;

function daTampa(E) {
  const de = tampaDeTras(E);
  if (!de) return { tampa: null, recortes: [] };
  const dobra = E.deTras.altoDaFaceTraseira;
  const baixo = [dobra[0], E.paraChoques.traseiro.yAte];
  let x;
  let acima;
  let meia = W;
  let fundo = PROFUNDIDADE_DA_FRESTA;
  if (de === 'portaMalas') {
    x = naBorda(E, E.corpo.at(-1)[1]);
    acima = [E.deTras.cauda, E.baseTampa];
  } else if (de === 'alto') {
    ({ x } = E.cabineAberta.tampa);
    meia = larguraDaTampa(E.cabineAberta) / 2;
    acima = [[dobra[0], E.cabineAberta.borda + FORA]];
  } else {
    /* a parede de fora do sulco é a do recorte do vidro, estendida para baixo: um plano que só depende da altura.
       O fundo dele é o do recorte, para um não deixar degrau no outro */
    const [pe, topo] = [E.baseTampa, E.topoT];
    const L = Math.hypot(topo[0] - pe[0], topo[1] - pe[1]);
    const sobe = (s) => pe.map((v, e) => v + ((topo[e] - v) * s) / L);
    const m = E.p.molduraDaJanela;
    fundo = espessuraDaRampa(E, pe);
    const [a, b] = bordaDoVidroComMoldura(E, pe[1], topo[1], L, m);
    x = (y) => entre([a[0], b[0]], [a[1], b[1]], y) - W;
    acima = [pe, sobe(m - DO_VIDRO)];
  }
  /* a linha de través corre na face de trás, com a borda de cima na dobra: a cavalo dela, a parede do sulco deixava uma aresta de 4 mm no fim
     de faces de um metro, que saíam finas */
  const doTraves = [dobra[1] - LARGURA_DA_FRESTA, dobra[1]];
  const caminho = [[dobra[0], doTraves[0]], dobra, ...acima];
  const xTampa = xDaTampa(E);
  const xNaDobra = typeof x === 'function' ? x(dobra[1]) : x;
  const zs = [dobra[0] - FORA, dobra[0] + fundo];
  return {
    tampa: { x: xTampa, xAlto: xNaDobra, y: (doTraves[0] + doTraves[1]) / 2, de },
    recortes: [
      ...recorteDosDois('linhaDaTampaDeTras', sulco('linhaDaTampaDeTras', caminho.map((q) => [x, ...q]), { meia, fundo, nivelar: 1, someNoFim: de === 'vidro' })),
      ...recorteDosDois('linhaDaTampaDeTraves', caixa('linhaDaTampaDeTraves', [xTampa - W, xNaDobra], doTraves, zs)),
      ...recorteDosDois('linhaDaTampaQueDesce', caixa('linhaDaTampaQueDesce', [xTampa - W, xTampa + W], [baixo[1], dobra[1]], zs)),
    ],
  };
}

/** As linhas do capô e da tampa: os `recortes` da lataria, em pares [nome, sólido], e onde cada uma ficou. */
export function linhasDosPaineis(E) {
  const [capo, tampa] = [doCapo(E), daTampa(E)];
  return { capo: capo.capo, tampa: tampa.tampa, recortes: [...capo.recortes, ...tampa.recortes] };
}
