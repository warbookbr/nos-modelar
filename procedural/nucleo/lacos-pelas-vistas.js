/* lacos-pelas-vistas.js — os laços de `gaiolaPorLacos` tirados de três vistas (a silhueta de lado, a largura por altura e a planta), e o sólido de faces planas que é a interseção das três
 *
 * FICHA lacosPelasVistas
 * serve: laços horizontais de um corpo dado pela silhueta de lado, pela meia largura em cada altura (a vista de frente ou de trás) e
 *   pela planta; as pontas da planta acompanham a silhueta de lado em toda altura, e por isso o canto, o bico e a rampa da ponta
 *   seguem a curva da planta.
 * quando: casco de planta arredondada visto por três lados (carenagem, tampa, casco de máquina); o cruzamento das três extrusões
 *   (`extrusao` + `intersectar`) só mantém o perfil da ponta no centro, e para os lados a planta corta antes.
 * unidades: tudo em mm; espalhe `trechos`, `lacos` e `tampa` em `gaiolaPorLacos`, com `nome`, `eixo` (o da altura) e os `vincos`.
 * campos:
 *   lado: [[c, a], ...] polígono da silhueta de lado; c corre no comprimento e a é a altura. Cada altura corta um intervalo só.
 *   perfil: [[a, meia], ...] a meia largura em cada altura, em altura crescente; entre dois pontos vale a reta, e fora deles, a ponta.
 *   planta: [[l, c], ...] polígono da planta; l é a lateral e c o comprimento. Dela saem a meia largura máxima e o recuo de cada
 *     ponta em cada lateral (quanto a borda fica aquém do extremo da planta).
 *   estacoes: [a, ...] as alturas dos laços, em crescente; a primeira e a última são levadas para dentro da silhueta.
 *   pontos: quantos pontos têm o início e o fim de cada laço (padrão 9), e pontosDoLado, quantos tem cada lado (padrão 4).
 *   espessuraMinima: o menor comprimento do lado do laço, em mm (padrão 2); no laço curto, com curto 'encolhe', os recuos encolhem por igual até caber.
 *   centro: a lateral do eixo de simetria do corpo, em mm (padrão 0); a planta é lida em torno dela, o perfil continua sendo a
 *     meia largura e os laços saem deslocados; a planta que não é simétrica em torno dela entra em `avisos` com a medida.
 *   cantos: 'acompanham' (padrão) leva a ponta inteira da planta à silhueta, e o degrau da silhueta dá a volta com a mesma
 *     profundidade; 'fixos' deixa os cantos da planta onde estão e encolhe o recuo da ponta na altura em que a silhueta fica aquém
 *     do extremo dela, e o degrau some para os lados. extremos: { inicio?, fim? } troca o extremo a que 'fixos' se refere.
 *   curto: o que fazer no laço mais curto que os recuos. 'encolhe' (padrão) encolhe os dois recuos por igual e avisa; 'fim' dá ao fim o
 *     recuo inteiro da planta e faz o início a mesma curva, recuada do comprimento do intervalo (a aba ou a moldura de espessura
 *     constante que acompanha a ponta do fim), sem aviso; 'inicio' é o espelho.
 * devolve: { trechos, lacos, tampa, meiaPlanta, avisos }, com meiaPlanta medida do centro e os trechos `inicio`, `direita`, `fim` e `esquerda`; o ponto do laço é
 *   [l, c], o que em `gaiolaPorLacos` de eixo y é [x, z].
 * exemplo:
 *   lacosPelasVistas({ lado: [[0, 0], [600, 0], [640, 300], [560, 500], [0, 500]], perfil: [[0, 480], [380, 500], [500, 420]],
 *     planta: [[-500, 0], [500, 0], [500, 440], [300, 600], [0, 640], [-300, 600], [-500, 440]],
 *     estacoes: [0, 150, 300, 400, 480, 500] })
 * peça: procedural/pecas/empilhadeira/referencias/carcaca-traseira.esboco.mjs (três corpos e uma placa fina).
 * FIM DA FICHA
 *
 * FICHA solidoPelasVistas
 * serve: o sólido de faces planas que é a interseção dos três prismas de três vistas (lado, frente e planta), com cada face
 *   nomeada pelo trecho do desenho que a gerou, o número de triângulos e a sombra do sólido em cada vista, para medir quanto de
 *   cada trecho sobreviveu.
 * quando: corpo low poly que se desenha por três vistas e cujas faces devem coincidir com as linhas do desenho por construção
 *   (gabinete, móvel, carenagem facetada, casco). Para casco arredondado, os laços de `lacosPelasVistas`. O limite aceito: a
 *   interseção pura só mantém cada vista onde as outras duas a cobrem; a seção de frente vale no comprimento inteiro e a planta
 *   na altura inteira, sem afunilar com a outra vista.
 * unidades: mm. Eixos do sólido [x lateral, y altura, z comprimento]; lado em [c, a] = [z, y], frente em [l, a] = [x, y] e
 *   planta em [l, c] = [x, z], os mesmos de `lacosPelasVistas`.
 * campos:
 *   lado: { trechos: { <nome>: [[c, a], ...] } }, os trechos em sequência, cada um começando onde o anterior acaba (até 0,001 mm)
 *     e o último fechando no primeiro; o sentido do anel é livre.
 *   frente: { trechos: { <nome>: [[l, a], ...] } }, do mesmo jeito.
 *   planta: { trechos: { <nome>: [[l, c], ...] } }, do mesmo jeito.
 *   cortes: opcional, [{ nome, pontos: [[<nome>, [x, y, z]], [<nome>, [x, y, z]], [<nome>, [x, y, z]]] }, ...]. Cada corte tira
 *     do sólido o que fica do lado de fora do plano dos três pontos, pela `trimByPlane` da Manifold, e a face nova leva o nome
 *     `corte.<nome>`. Os pontos vão na ordem da lista, em sentido anti-horário vistos do lado que sai (o de uma face vista
 *     de fora): a normal (p2 − p1) × (p3 − p1) aponta para o lado tirado. É o canto que não é perpendicular a nenhuma das
 *     três vistas, dado pelos pontos em que as arestas dele chegam. Os cortes se aplicam na ordem da lista; o nome do corte é
 *     único, o de cada ponto é único no corte, e nenhum dos dois leva ponto. São recusados com a medida os três pontos numa
 *     reta, o plano que tira o sólido inteiro e o que deixa sem face um trecho (de vista ou de corte anterior) que tinha face
 *     antes dele, que é o sentido trocado ou o plano que passa do canto.
 *   quinas: opcional, [{ nome, entre: [<face>, <face>], raio, faces }, ...], as quinas que saem arredondadas, depois dos cortes, por faces
 *     planas tangentes a um cilindro de `raio` mm: a ficha `quinasArredondadas` (`npm run capacidade -- quinasArredondadas`). O resultado
 *     ganha o campo `quinas`, com a medida de cada uma.
 * devolve: { vertices, triangulos, faceDoTriangulo, faces, numeroDeTriangulos, volume, fechado, arestasAbertas, areaPorTrecho,
 *   semFace, projecoes }. Cada face é { nomes, area, triangulos }, com nomes `<vista>.<trecho>` na ordem lado, frente, planta e
 *   na ordem dos trechos. A face de encontro, a que fica no plano de trechos de duas vistas (o chão que o lado e a frente
 *   desenham na mesma altura), leva os nomes de todos os trechos cujo plano a contém e cujo segmento cobre a projeção dela
 *   (até 0,02 mm). `semFace` lista o trecho que só toca o sólido numa aresta, já antes dos cortes, e o corte que não tirou nada; `projecoes[vista]`
 *   são os anéis da sombra no desenho da vista, que `fidelidadeDasVistas` (tools/modelar/prancha/prancha-contra-contornos.mjs)
 *   mede contra a entrada, trecho a trecho. A sombra se simplifica a 0,01 mm (`sombrasNasVistas`, exportada para quem une
 *   sólidos do ajudante): faces que caem na mesma reta da vista, depois de um corte ou de uma união, deixavam um anel de
 *   largura quase nula ao lado da silhueta.
 * exemplo:
 *   solidoPelasVistas({ lado: { trechos: { base: [[0, 0], [800, 0]], fundo: [[800, 0], [800, 700]], tampa: [[800, 700], [0, 550]],
 *     frente: [[0, 550], [0, 0]] } }, frente: { trechos: { base: [[-250, 0], [250, 0]], dir: [[250, 0], [250, 700]],
 *     topo: [[250, 700], [-250, 700]], esq: [[-250, 700], [-250, 0]] } }, planta: { trechos: { frente: [[-190, 0], [190, 0]],
 *     chanfro: [[190, 0], [250, 60]], dir: [[250, 60], [250, 800]], fundo: [[250, 800], [-250, 800]], esq: [[-250, 800], [-250, 60]],
 *     chanfroEsq: [[-250, 60], [-190, 0]] } } })
 * peça: procedural/nucleo/lacos-pelas-vistas.test.mjs (os corpos de prova; numa família, `git grep solidoPelasVistas`).
 * FIM DA FICHA
 *
 * ONDE MORA E POR QUÊ. O ajudante fica ao lado de `lacosPelasVistas`, no mesmo arquivo, e não o estende: as duas funções leem as
 * mesmas três vistas nos mesmos eixos, mas uma devolve laços para uma gaiola subdividida e a outra um sólido de faces planas;
 * misturar as duas saídas numa função só faria cada opção valer para uma metade. O cálculo da interseção é o da Manifold, a
 * mesma das booleanas do núcleo: cada lado de cada anel entra como uma face com faceID próprio, e o faceID que sai nomeia a face.
 * A medida da fidelidade fica na ferramenta da prancha, que o núcleo não importa; o núcleo só devolve a sombra.
 *
 * Função pura, sem Three.js e sem domínio. EM CADA ALTURA a silhueta de lado dá o intervalo [c0, c1] do comprimento, o perfil dá a
 * meia largura w, e o laço é a planta recortada em |l - centro| <= w com a ponta do início levada a c0 e a do fim a c1: a borda do início
 * fica em c0 + recuoDoInicio(l) e a do fim em c1 - recuoDoFim(l), onde o recuo é o que a planta mede naquela lateral. O perfil da
 * ponta que a silhueta de lado traz (o canto arredondado, o degrau de um bico, a rampa) vale então em toda a largura, deslocado
 * pela curva da planta, em vez de valer só onde a planta chega ao extremo.
 *
 * OS CANTOS FIXOS. Com `cantos: 'fixos'`, o recuo de cada ponta é multiplicado por 1 - d / R, onde d é quanto a silhueta fica aquém
 * do extremo dela naquela altura e R é o recuo da planta no canto (na meia largura máxima); abaixo de zero vale zero, e a ponta
 * fica reta. O canto da planta fica então no mesmo lugar em toda altura, e só o meio da ponta acompanha a silhueta: o bico de um
 * capô morre nos cantos em vez de dar a volta com a profundidade do centro.
 *
 * O LAÇO CURTO. Onde o intervalo da altura mede menos que os dois recuos somados (a aba de uma tampa, a ponta de um bico), os
 * recuos encolhem por igual até o lado do laço medir `espessuraMinima`, e a altura entra em `avisos`. Com `curto: 'fim'` o fim fica
 * com o recuo inteiro da planta (com o fator dos cantos fixos) e o início é a mesma curva recuada de c1 - c0: o laço vira uma faixa
 * de espessura c1 - c0, medida no comprimento, em toda a lateral, e o início passa de c0 para trás nos lados, por onde a ponta da
 * planta recua. `curto: 'inicio'` faz o mesmo a partir do início. A altura que não é curta sai como no padrão.
 *
 * A SILHUETA NÃO É A SEÇÃO DO MEIO quando o corpo tem um vão no centro da ponta (a grade de um capô): acima da soleira do vão, o
 * que a vista de lado mostra é a borda dele, aquém da ponta pelo recuo da planta naquela largura. Dê em `lado` a seção do meio
 * (a silhueta mais esse recuo) e corte o vão depois; com a silhueta crua, o degrau da soleira vira um friso de lado a lado.
 *
 * SEM COMPENSAR. Com `compensar: true` em `gaiolaPorLacos`, a superfície de um capô de 1.190 mm passou de 10 a 30 mm do pedido e
 * ondulou depois de cada degrau da silhueta; sem ela, com um laço a cada 20 a 40 mm, a largura sai no pedido e a ponta fica 5 mm
 * para dentro, sem onda (medido em 2026-11-09, por faixa de altura da malha subdividida). Deixe `compensar` para o arco de cota.
 * A causa é a quina do laço entre a ponta e o lado: a compensação a leva para fora, e `gaiolaPorLacos` avisa (`compensacaoPassa`).
 *
 * AS RECUSAS. Silhueta que uma altura corta em mais de um intervalo, altura fora da silhueta, perfil fora de ordem e planta com
 * menos de três pontos são recusados com a medida. */

import { manifoldCarregada, erroDaCargaDaManifold } from './manifold.js';
import { arredondarQuinas } from './quinas-arredondadas.js';

const erro = (texto) => { throw new Error(`lacosPelasVistas: ${texto}`); };
/* a diferença, em mm, entre o quanto a planta vai para cada lado do centro a partir da qual ela entra em `avisos` */
const TOLERANCIA_DA_SIMETRIA = 0.5;
const br = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');

/* os cruzamentos de uma reta `coordenada[eixo] = valor` com as arestas do polígono, na outra coordenada, em crescente */
function cruzamentos(poligono, eixo, valor) {
  const outro = 1 - eixo;
  const cortes = [];
  for (let i = 0; i < poligono.length; i += 1) {
    const p = poligono[i];
    const q = poligono[(i + 1) % poligono.length];
    const dp = p[eixo] - valor;
    const dq = q[eixo] - valor;
    if (dp === 0 && dq === 0) { cortes.push(p[outro], q[outro]); continue; }
    if ((dp < 0 && dq < 0) || (dp > 0 && dq > 0)) continue;
    cortes.push(p[outro] + (q[outro] - p[outro]) * (dp / (dp - dq)));
  }
  return cortes.sort((a, b) => a - b);
}

function interpolar(tabela, valor) {
  if (valor <= tabela[0][0]) return tabela[0][1];
  for (let i = 1; i < tabela.length; i += 1) {
    const [a0, v0] = tabela[i - 1];
    const [a1, v1] = tabela[i];
    if (valor <= a1) return v0 + (v1 - v0) * ((valor - a0) / ((a1 - a0) || 1));
  }
  return tabela[tabela.length - 1][1];
}

const poligonoValido = (p, nome) => {
  if (!Array.isArray(p) || p.length < 3 || !p.every((q) => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite))) {
    erro(`${nome} precisa ser um polígono de pelo menos três pontos [a, b] numéricos`);
  }
};

/**
 * Os laços horizontais de um corpo visto de lado, de frente ou de trás e de cima, para `gaiolaPorLacos`.
 * @param {{ lado: number[][], perfil: number[][], planta: number[][], estacoes: number[], pontos?: number, pontosDoLado?: number, espessuraMinima?: number, centro?: number, cantos?: 'acompanham' | 'fixos', extremos?: { inicio?: number, fim?: number }, curto?: 'encolhe' | 'fim' | 'inicio' }} o
 */
export function lacosPelasVistas(o) {
  if (o == null || typeof o !== 'object') erro('espera { lado, perfil, planta, estacoes }');
  poligonoValido(o.lado, 'lado');
  poligonoValido(o.planta, 'planta');
  if (!Array.isArray(o.perfil) || o.perfil.length < 1 || !o.perfil.every((q) => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite))) {
    erro('perfil precisa ser uma lista de [altura, meia largura]');
  }
  for (let i = 1; i < o.perfil.length; i += 1) {
    if (!(o.perfil[i][0] > o.perfil[i - 1][0])) erro(`perfil fora de ordem: a altura ${br(o.perfil[i][0])} vem depois de ${br(o.perfil[i - 1][0])}`);
  }
  if (!Array.isArray(o.estacoes) || o.estacoes.length < 2 || !o.estacoes.every(Number.isFinite)) erro('estacoes precisa ter pelo menos duas alturas');
  for (let i = 1; i < o.estacoes.length; i += 1) {
    if (!(o.estacoes[i] > o.estacoes[i - 1])) erro(`estacoes fora de ordem: ${br(o.estacoes[i])} vem depois de ${br(o.estacoes[i - 1])}`);
  }
  const pontos = o.pontos ?? 9;
  if (!Number.isInteger(pontos) || pontos < 3) erro('pontos precisa ser um inteiro a partir de 3');
  const pontosDoLado = o.pontosDoLado ?? 4;
  if (!Number.isInteger(pontosDoLado) || pontosDoLado < 2) erro('pontosDoLado precisa ser um inteiro a partir de 2');
  const espessura = o.espessuraMinima ?? 2;
  if (!(espessura > 0)) erro('espessuraMinima precisa ser maior que zero');
  const centro = o.centro ?? 0;
  if (!Number.isFinite(centro)) erro('centro precisa ser um número, a lateral do eixo de simetria em mm');
  /* a lateral absoluta de uma lateral medida do centro; com centro 0 o número passa intacto, e a saída é a de antes */
  const naPlanta = (l) => (centro === 0 ? l : centro + l);

  const alturas = o.lado.map((p) => p[1]);
  const aMin = Math.min(...alturas);
  const aMax = Math.max(...alturas);
  const folga = (aMax - aMin) * 1e-6;
  const cs = o.planta.map((p) => p[1]);
  const cMin = Math.min(...cs);
  const cMax = Math.max(...cs);
  const meiaPlanta = Math.max(...o.planta.map((p) => Math.abs(p[0] - centro)));
  const folgaDaPlanta = meiaPlanta * 1e-6;
  const avisos = [];
  /* a simetria em torno do centro: o quanto a planta vai para cada lado dele */
  const paraDireita = Math.max(...o.planta.map((p) => p[0])) - centro;
  const paraEsquerda = centro - Math.min(...o.planta.map((p) => p[0]));
  if (Math.abs(paraDireita - paraEsquerda) > TOLERANCIA_DA_SIMETRIA) {
    avisos.push(`a planta não é simétrica em torno do centro ${br(centro)} mm: vai ${br(paraDireita)} mm para um lado e ${br(paraEsquerda)} mm para o outro (o meio dela está em ${br(centro + (paraDireita - paraEsquerda) / 2)} mm); o laço vai do centro para os dois lados com a meia largura do perfil, e do lado mais curto a ponta fica a da borda da planta`);
  }

  /* o recuo de cada ponta da planta na lateral l, medida do centro; fora da planta vale o da borda dela daquele lado */
  const recuos = (l) => {
    const dentro = Math.max(-paraEsquerda + folgaDaPlanta, Math.min(paraDireita - folgaDaPlanta, l));
    const cortes = cruzamentos(o.planta, 0, naPlanta(dentro));
    if (cortes.length < 2) erro(`a planta não tem borda na lateral ${br(naPlanta(l))} mm`);
    return { inicio: cortes[0] - cMin, fim: cMax - cortes[cortes.length - 1] };
  };

  const cantos = o.cantos ?? 'acompanham';
  if (cantos !== 'acompanham' && cantos !== 'fixos') erro("cantos é 'acompanham' ou 'fixos'");
  const curto = o.curto ?? 'encolhe';
  if (curto !== 'encolhe' && curto !== 'fim' && curto !== 'inicio') erro("curto é 'encolhe', 'fim' ou 'inicio'");
  const csDoLado = o.lado.map((p) => p[0]);
  const extremos = { inicio: o.extremos?.inicio ?? Math.min(...csDoLado), fim: o.extremos?.fim ?? Math.max(...csDoLado) };
  if (!Number.isFinite(extremos.inicio) || !Number.isFinite(extremos.fim)) erro('extremos precisa ser { inicio?, fim? } com números');
  const noCantoDaPlanta = recuos(meiaPlanta);
  /* o fator do recuo de uma ponta quando os cantos são fixos: d é quanto a silhueta fica aquém do extremo naquela altura */
  const fator = (d, R) => (cantos === 'fixos' && R > 0 ? Math.max(0, 1 - Math.max(0, d) / R) : 1);

  const lacos = o.estacoes.map((a, r) => {
    if (a < aMin - folga || a > aMax + folga) erro(`a estação ${br(a)} mm está fora da silhueta de lado, que vai de ${br(aMin)} a ${br(aMax)} mm`);
    const corte = Math.max(aMin + folga, Math.min(aMax - folga, a));
    const cortes = cruzamentos(o.lado, 1, corte);
    if (cortes.length < 2) erro(`a silhueta de lado não tem intervalo na altura ${br(a)} mm`);
    if (cortes.length > 2 && cortes.slice(1, -1).some((c) => c - cortes[0] > 1e-6 && cortes[cortes.length - 1] - c > 1e-6)) {
      erro(`a altura ${br(a)} mm corta a silhueta de lado em mais de um intervalo (${cortes.map(br).join(', ')}); parta a parte em duas`);
    }
    const c0 = cortes[0];
    const c1 = cortes[cortes.length - 1];
    let w = interpolar(o.perfil, a);
    if (w > meiaPlanta) { avisos.push(`na altura ${br(a)} mm o perfil (${br(w)} mm) passa da planta (${br(meiaPlanta)} mm) e foi limitado a ela`); w = meiaPlanta; }
    if (!(w > 0)) erro(`a meia largura na altura ${br(a)} mm é ${br(w)}; precisa ser maior que zero`);
    const noCanto = recuos(w);
    const cabe = c1 - c0 - espessura;
    if (!(cabe > 0)) erro(`o intervalo da altura ${br(a)} mm mede ${br(c1 - c0)} mm, menos que a espessuraMinima`);
    const fI = fator(c0 - extremos.inicio, noCantoDaPlanta.inicio);
    const fF = fator(extremos.fim - c1, noCantoDaPlanta.fim);
    const soma = fI * noCanto.inicio + fF * noCanto.fim;
    const eCurto = soma > cabe;
    const k = eCurto && curto === 'encolhe' ? cabe / soma : 1;
    if (k < 1) avisos.push(`na altura ${br(a)} mm o intervalo (${br(c1 - c0)} mm) é curto para os recuos da planta (${br(soma)} mm), que encolheram a ${br(k * 100)}%`);
    const N = 24;
    const ls = Array.from({ length: N + 1 }, (_, i) => -w + (2 * w * i) / N);
    /* no laço curto com 'fim' ou 'inicio', a ponta escolhida leva o recuo inteiro e a outra é ela recuada do intervalo */
    const cInicio = eCurto && curto === 'fim' ? (l) => c0 - fF * recuos(l).fim : (l) => c0 + k * fI * recuos(l).inicio;
    const cFim = eCurto && curto === 'inicio' ? (l) => c1 + fI * recuos(l).inicio : (l) => c1 - k * fF * recuos(l).fim;
    const inicio = ls.map((l) => [naPlanta(l), cInicio(l)]);
    const fim = ls.map((l) => [naPlanta(l), cFim(l)]).reverse();
    return {
      nome: `e${r}`,
      em: a,
      trechos: { inicio, direita: [inicio[N], fim[0]], fim, esquerda: [fim[N], inicio[0]] },
    };
  });

  return {
    trechos: [{ nome: 'inicio', pontos }, { nome: 'direita', pontos: pontosDoLado }, { nome: 'fim', pontos }, { nome: 'esquerda', pontos: pontosDoLado }],
    lacos,
    tampa: { de: 'esquerda', ate: 'direita' },
    meiaPlanta,
    avisos,
  };
}

/* ------------------------------------------------------------ o sólido de faces planas pela interseção das três vistas */

const erroDoSolido = (texto) => { throw new Error(`solidoPelasVistas: ${texto}`); };
/* o quanto o fim de um trecho pode ficar do começo do seguinte, em mm */
const TOLERANCIA_DA_EMENDA = 1e-3;
/* a distância, em mm, até a qual um canto da face conta como no plano e no segmento de outro trecho (a malha sai em float32) */
const TOLERANCIA_DO_ENCONTRO = 0.02;
/* as três vistas: a ordem dos dois eixos do desenho e o eixo livre, em [x lateral, y altura, z comprimento] */
const VISTAS = Object.freeze({
  lado: Object.freeze({ eixos: [2, 1], livre: 0, desenho: 'comprimento × altura, [c, a]' }),
  frente: Object.freeze({ eixos: [0, 1], livre: 2, desenho: 'lateral × altura, [l, a]' }),
  planta: Object.freeze({ eixos: [0, 2], livre: 1, desenho: 'lateral × comprimento, [l, c]' }),
});
const r4 = (v) => Math.round(v * 1e4) / 1e4;
/* a simplificação da sombra, em mm: tira o anel de largura quase nula que faces na mesma reta da vista deixam */
const EPS_DA_SOMBRA = 0.01;
/* a matriz que leva cada vista ao plano xy da projeção, coluna a coluna; a frente já está nele */
const PERMUTA = Object.freeze({
  lado: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1],
  frente: null,
  planta: [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
});

/**
 * A sombra de um sólido da Manifold em cada vista, no desenho dela ([c, a] de lado, [l, a] de frente e [l, c] na planta), como
 * anéis arredondados a 0,0001 mm e simplificada a 0,01 mm. Quem une sólidos do ajudante mede a união por ela.
 * @param {object} solido um Manifold da instância carregada; não é liberado aqui
 */
export function sombrasNasVistas(solido) {
  const projecoes = {};
  for (const v of Object.keys(PERMUTA)) {
    const girado = PERMUTA[v] ? solido.transform(PERMUTA[v]) : solido;
    const crua = girado.project();
    const sombra = crua.simplify(EPS_DA_SOMBRA);
    projecoes[v] = sombra.toPolygons().map((anel) => anel.map(([a, b]) => [r4(a), r4(b)]));
    sombra.delete();
    crua.delete();
    if (girado !== solido) girado.delete();
  }
  return projecoes;
}

/* os cortes por plano: o nome, os três pontos nomeados e o plano { normal unitária, d }, com o lado de fora em normal·p > d. Os
   pontos vêm numa lista de pares [nome, [x, y, z]], cuja ordem é a que dá o sentido; o nome não leva ponto, que separa o nome
   da face (`corte.<nome>`). */
const NOME_SEM_PONTO = (nome) => typeof nome === 'string' && nome.length > 0 && !nome.includes('.');
function lerCortes(cortes) {
  if (cortes === undefined) return [];
  if (!Array.isArray(cortes)) erroDoSolido(`cortes: recebido ${typeof cortes}; esperada uma lista [{ nome, pontos: [[<nome>, [x, y, z]], ...] }]`);
  const vistos = new Set();
  return cortes.map((corte, k) => {
    const nome = corte?.nome;
    if (!NOME_SEM_PONTO(nome)) erroDoSolido(`cortes[${k}]: esperado um nome de texto sem ponto (o ponto separa o nome da face, corte.<nome>), recebido ${JSON.stringify(nome)}`);
    if (vistos.has(nome)) erroDoSolido(`cortes[${k}]: o nome ${nome} já foi usado; cada corte tem nome próprio, que vai à face nova`);
    vistos.add(nome);
    const pontos = corte.pontos;
    const parValido = (par) => Array.isArray(par) && par.length === 2 && typeof par[0] === 'string' && Array.isArray(par[1]) && par[1].length === 3 && par[1].every(Number.isFinite);
    if (!Array.isArray(pontos) || pontos.length !== 3 || !pontos.every(parValido)) {
      erroDoSolido(`corte ${nome}: esperados três pontos nomeados, na ordem do sentido, [[<nome>, [x, y, z]], [<nome>, [x, y, z]], [<nome>, [x, y, z]]], recebidos ${JSON.stringify(pontos)}`);
    }
    const nomes = pontos.map(([n]) => n);
    const semNome = nomes.find((n) => !NOME_SEM_PONTO(n));
    if (semNome !== undefined) erroDoSolido(`corte ${nome}: o ponto ${JSON.stringify(semNome)} precisa de nome de texto sem ponto`);
    const repetido = nomes.find((n, i) => nomes.indexOf(n) !== i);
    if (repetido !== undefined) erroDoSolido(`corte ${nome}: o nome de ponto ${repetido} aparece duas vezes; cada ponto tem nome próprio`);
    const [p, q, r] = pontos.map(([, ponto]) => ponto);
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const w = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const tamanho = Math.hypot(...n);
    const maior = Math.max(Math.hypot(...u), Math.hypot(...w), Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]));
    /* a altura do triângulo sobre o lado maior: abaixo de 0,001 mm os três pontos estão numa reta */
    const altura = maior > 0 ? tamanho / maior : 0;
    if (!(altura > TOLERANCIA_DA_EMENDA)) {
      erroDoSolido(`corte ${nome}: os pontos ${nomes.join(', ')} estão numa reta (o triângulo deles tem altura de ${br(altura)} mm, até ${br(TOLERANCIA_DA_EMENDA)}); dê três pontos que não estejam alinhados`);
    }
    const normal = n.map((c) => c / tamanho);
    return { nome, pontos: nomes, normal, d: normal[0] * p[0] + normal[1] * p[1] + normal[2] * p[2] };
  });
}

/* o anel de uma vista pelos trechos encadeados, com o nome do trecho de cada lado; os pontos colineares do meio de um
   trecho saem, e o anel fica no sentido anti-horário */
function anelDaVista(vista, dado) {
  const trechos = dado?.trechos;
  if (!trechos || typeof trechos !== 'object' || Array.isArray(trechos) || Object.keys(trechos).length === 0) {
    erroDoSolido(`${vista}: esperado { trechos: { <nome>: [[a, b], ...] } }, ${VISTAS[vista].desenho}, trechos em sequência fechando o contorno`);
  }
  const nomes = Object.keys(trechos);
  for (const nome of nomes) {
    const pts = trechos[nome];
    if (!Array.isArray(pts) || pts.length < 2 || !pts.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))) {
      erroDoSolido(`${vista}.${nome}: esperada uma lista de ao menos dois pontos [a, b] finitos`);
    }
  }
  const pontos = [];
  const lados = [];
  nomes.forEach((nome, k) => {
    const pts = trechos[nome];
    const seguinte = trechos[nomes[(k + 1) % nomes.length]];
    const folga = Math.hypot(pts.at(-1)[0] - seguinte[0][0], pts.at(-1)[1] - seguinte[0][1]);
    if (folga > TOLERANCIA_DA_EMENDA) {
      erroDoSolido(`${vista}: o trecho ${nome} acaba a ${br(folga)} mm do começo de ${nomes[(k + 1) % nomes.length]} (até ${br(TOLERANCIA_DA_EMENDA)}); dê os trechos em sequência, cada um começando onde o anterior acaba, e o último fechando no primeiro`);
    }
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p = pts[i];
      const ultimo = pontos.at(-1);
      if (ultimo && Math.hypot(p[0] - ultimo[0], p[1] - ultimo[1]) <= TOLERANCIA_DA_EMENDA) continue;
      pontos.push([p[0], p[1]]);
      lados.push(nome);
    }
  });
  /* tira o ponto repetido no fechamento e o do meio de dois lados colineares do mesmo trecho */
  let mudou = true;
  while (mudou && pontos.length > 3) {
    mudou = false;
    for (let i = 0; i < pontos.length; i += 1) {
      const a = pontos[(i + pontos.length - 1) % pontos.length];
      const b = pontos[i];
      const c = pontos[(i + 1) % pontos.length];
      const repetido = Math.hypot(b[0] - a[0], b[1] - a[1]) <= TOLERANCIA_DA_EMENDA;
      const cruz = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      const colinear = lados[(i + lados.length - 1) % lados.length] === lados[i]
        && Math.abs(cruz) <= 1e-9 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1])
        && (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) > 0;
      if (repetido || colinear) {
        /* o lado que começa no ponto anterior passa a ir ao seguinte, com o nome do lado que saía do ponto tirado */
        const anterior = (i + lados.length - 1) % lados.length;
        if (repetido) lados[anterior] = lados[i];
        pontos.splice(i, 1);
        lados.splice(i, 1);
        mudou = true;
        break;
      }
    }
  }
  if (pontos.length < 3) erroDoSolido(`${vista}: o contorno tem ${pontos.length} pontos distintos; precisa de ao menos três`);
  let area2 = 0;
  for (let i = 0; i < pontos.length; i += 1) {
    const [p, q] = [pontos[i], pontos[(i + 1) % pontos.length]];
    area2 += p[0] * q[1] - q[0] * p[1];
  }
  if (!(Math.abs(area2) > 0)) erroDoSolido(`${vista}: o contorno não tem área`);
  if (area2 < 0) {
    /* o lado i vai do ponto i ao i+1; virado, o lado i vai do ponto n-1-i ao n-2-i, que era o lado n-2-i */
    const n = pontos.length;
    const virados = pontos.slice().reverse();
    const ladosVirados = virados.map((_, i) => lados[(2 * n - 2 - i) % n]);
    return { pontos: virados, lados: ladosVirados, nomes };
  }
  return { pontos, lados, nomes };
}

/* o ponto 3D de um ponto do desenho da vista, com o eixo livre em w */
function ponto3d(vista, [u, v], w) {
  const { eixos, livre } = VISTAS[vista];
  const p = [0, 0, 0];
  p[eixos[0]] = u;
  p[eixos[1]] = v;
  p[livre] = w;
  return p;
}

/* o plano de uma entrada, { normal unitária para fora, d }: o de um corte, ou o do lado de um anel, que é anti-horário no desenho */
function planoDaEntrada(e) {
  if (e.plano) return e.plano;
  const { eixos } = VISTAS[e.vista];
  const [du, dv] = [e.ate[0] - e.de[0], e.ate[1] - e.de[1]];
  const L = Math.hypot(du, dv);
  const normal = [0, 0, 0];
  normal[eixos[0]] = dv / L;
  normal[eixos[1]] = -du / L;
  return { normal, d: normal[eixos[0]] * e.de[0] + normal[eixos[1]] * e.de[1] };
}

/* as faces nomeadas da malha da Manifold: os cantos soldados, cada triângulo na entrada do faceID que entrou (ou na do corte que
   criou o trecho da malha dele), a área de cada face e a área de cada nome de trecho */
function lerFaces(resultado, entradas, origensDosCortes) {
  /* a malha: os cantos soldados, as faces pelo faceID que entrou */
  const malha = resultado.getMesh();
  const nP = malha.numProp;
  const nV = malha.vertProperties.length / nP;
  const pai = Array.from({ length: nV }, (_, k) => k);
  const raiz = (k) => { while (pai[k] !== k) { pai[k] = pai[pai[k]]; k = pai[k]; } return k; };
  for (let k = 0; k < (malha.mergeFromVert?.length ?? 0); k += 1) {
    const [a, b] = [raiz(malha.mergeFromVert[k]), raiz(malha.mergeToVert[k])];
    if (a !== b) pai[Math.max(a, b)] = Math.min(a, b);
  }
  const indiceNovo = new Map();
  const vertices = [];
  const indiceDe = (k) => {
    const r = raiz(k);
    if (!indiceNovo.has(r)) { indiceNovo.set(r, vertices.length); vertices.push([0, 1, 2].map((c) => r4(malha.vertProperties[r * nP + c]))); }
    return indiceNovo.get(r);
  };
  const porFace = new Map();
  const triangulos = [];
  const faceDoTriangulo = [];
  /* a entrada de cada triângulo: a do faceID, ou a do corte que criou o trecho da malha dele */
  let corrida = 0;
  for (let t = 0; t < malha.triVerts.length / 3; t += 1) {
    const tri = [0, 1, 2].map((c) => indiceDe(malha.triVerts[3 * t + c]));
    while (3 * t >= malha.runIndex[corrida + 1]) corrida += 1;
    const id = origensDosCortes.get(malha.runOriginalID[corrida]) ?? malha.faceID[t];
    if (!entradas[id]?.trecho && !entradas[id]?.corte && !entradas[id]?.nomes) { resultado.delete(); erroDoSolido('sobrou face da tampa de um prisma: uma vista passa do alcance das outras'); }
    if (!porFace.has(id)) porFace.set(id, []);
    porFace.get(id).push(triangulos.length);
    triangulos.push(tri);
    faceDoTriangulo.push(id);
  }
  /* as faces, na ordem das entradas; cada uma leva o nome do trecho que a gerou e o de todo trecho de outra vista (ou da mesma)
     cujo plano a contém e cujo segmento cobre a projeção dela, como o chão que o lado e a frente desenham na mesma altura */
  const faces = [...porFace.keys()].sort((a, b) => a - b).map((id) => {
    const e = entradas[id];
    const tris = porFace.get(id);
    const cantos = [...new Set(tris.flatMap((t) => triangulos[t]))].map((k) => vertices[k]);
    let area = 0;
    for (const t of tris) {
      const [a, b, c] = triangulos[t].map((k) => vertices[k]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      area += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
    }
    const nomes = e.nomes ? [...e.nomes] : e.corte ? [`corte.${e.corte}`] : [];
    for (const outra of entradas) {
      if (!outra.trecho) continue;
      const nome = `${outra.vista}.${outra.trecho}`;
      if (nomes.includes(nome)) continue;
      if (outra === e) { nomes.push(nome); continue; }
      const { eixos } = VISTAS[outra.vista];
      const [a, b] = [outra.de, outra.ate];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const noSegmento = cantos.every((p) => {
        const q = [p[eixos[0]], p[eixos[1]]];
        const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (L * L)));
        return Math.hypot(q[0] - a[0] - t * (b[0] - a[0]), q[1] - a[1] - t * (b[1] - a[1])) <= TOLERANCIA_DO_ENCONTRO;
      });
      if (noSegmento) nomes.push(nome);
    }
    return { nomes, area: r4(area), triangulos: tris };
  });
  const areaPorTrecho = {};
  for (const f of faces) for (const nome of f.nomes) areaPorTrecho[nome] = r4((areaPorTrecho[nome] ?? 0) + f.area);
  return { vertices, triangulos, faceDoTriangulo, porFace, faces, areaPorTrecho };
}

/**
 * O sólido de faces planas que três vistas dão pela interseção dos prismas delas, com cada face nomeada pelo trecho que a gerou.
 * @param {{ lado: { trechos: Record<string, number[][]> }, frente: { trechos: Record<string, number[][]> }, planta: { trechos: Record<string, number[][]> } }} o
 */
export function solidoPelasVistas(o) {
  if (o == null || typeof o !== 'object') erroDoSolido('espera { lado, frente, planta }, cada uma { trechos }');
  const wasm = manifoldCarregada();
  if (!wasm) erroDoSolido(`a Manifold não carregou (${erroDaCargaDaManifold()?.message ?? 'sem causa registrada'}); a interseção precisa dela`);
  const vistas = Object.keys(VISTAS);
  const aneis = Object.fromEntries(vistas.map((v) => [v, anelDaVista(v, o[v])]));
  const cortes = lerCortes(o.cortes);

  /* a caixa de cada eixo, das vistas que o desenham, e o prisma vai além dela pelo eixo livre */
  const caixa = [[Infinity, -Infinity], [Infinity, -Infinity], [Infinity, -Infinity]];
  for (const v of vistas) {
    for (const p of aneis[v].pontos) {
      VISTAS[v].eixos.forEach((e, k) => { caixa[e][0] = Math.min(caixa[e][0], p[k]); caixa[e][1] = Math.max(caixa[e][1], p[k]); });
    }
  }
  const alem = caixa.map(([a, b]) => [a - (b - a) * 0.1 - 1, b + (b - a) * 0.1 + 1]);

  /* as faces de entrada: um lado de uma vista é uma face; as tampas dos prismas ficam fora das outras vistas e somem */
  const entradas = [];
  const manifolds = [];
  const liberar = () => { for (const m of manifolds) m.delete(); };
  for (const v of vistas) {
    const { pontos, lados } = aneis[v];
    const n = pontos.length;
    const [w0, w1] = alem[VISTAS[v].livre];
    const props = [];
    for (const w of [w0, w1]) for (const p of pontos) props.push(...ponto3d(v, p, w));
    const tris = [];
    const ids = [];
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n;
      const id = entradas.length;
      entradas.push({ vista: v, trecho: lados[i], de: pontos[i], ate: pontos[j] });
      tris.push(i, j, n + j, i, n + j, n + i);
      ids.push(id, id);
    }
    const idTampa = entradas.length;
    entradas.push({ vista: v, trecho: null });
    for (const [a, b, c] of wasm.triangulate([pontos], 1e-9)) {
      tris.push(a, c, b, n + a, n + b, n + c);
      ids.push(idTampa, idTampa);
    }
    /* o sentido: o volume com sinal sai positivo, ou todos os triângulos viram */
    let vol = 0;
    for (let t = 0; t < tris.length; t += 3) {
      const [a, b, c] = [tris[t], tris[t + 1], tris[t + 2]].map((k) => props.slice(3 * k, 3 * k + 3));
      vol += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
    if (vol < 0) for (let t = 0; t < tris.length; t += 3) [tris[t + 1], tris[t + 2]] = [tris[t + 2], tris[t + 1]];
    try {
      const m = new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(props), triVerts: Uint32Array.from(tris), faceID: Uint32Array.from(ids) }));
      manifolds.push(m);
      if (m.status() !== 'NoError') { liberar(); erroDoSolido(`o prisma da vista ${v} não fechou (${m.status()}); confira se o contorno cruza a si mesmo`); }
    } catch (e) {
      liberar();
      if (String(e?.message ?? '').startsWith('solidoPelasVistas')) throw e;
      erroDoSolido(`o prisma da vista ${v} foi recusado pela Manifold: ${e?.message ?? e}; confira se o contorno cruza a si mesmo`);
    }
  }
  let resultado = wasm.Manifold.intersection(manifolds);
  liberar();
  if (resultado.isEmpty() || !(resultado.volume() > 0)) {
    resultado.delete();
    erroDoSolido('as três vistas não têm volume em comum; confira se usam os mesmos eixos e a mesma origem');
  }

  /* os cortes, na ordem: a Manifold guarda o lado para onde a normal aponta, e o plano entra com a normal virada. A face que o
     corte cria vem num trecho da malha de origem nova (runOriginalID), e é por ela que a face leva o nome do corte. O corte que
     deixa sem face um trecho que tinha face antes dele é recusado: o plano passou do canto que devia tirar. O que só toca o
     sólido numa aresta, antes de qualquer corte, segue em `semFace`. */
  const origensDosCortes = new Map();
  const origensVistas = new Set(resultado.getMesh().runOriginalID);
  let antes = cortes.length ? lerFaces(resultado, entradas, origensDosCortes) : null;
  for (const corte of cortes) {
    const volumeAntes = resultado.volume();
    const cortado = resultado.trimByPlane(corte.normal.map((c) => -c), -corte.d);
    resultado.delete();
    resultado = cortado;
    if (resultado.isEmpty() || !(resultado.volume() > 0)) {
      resultado.delete();
      erroDoSolido(`corte ${corte.nome}: o plano de ${corte.pontos.join(', ')} tira o sólido inteiro (${br(volumeAntes / 1e6)} L); confira o sentido dos pontos, anti-horário vistos do lado que sai`);
    }
    const id = entradas.length;
    entradas.push({ corte: corte.nome, plano: corte });
    for (const origem of resultado.getMesh().runOriginalID) {
      if (!origensVistas.has(origem)) { origensVistas.add(origem); origensDosCortes.set(origem, id); }
    }
    const depois = lerFaces(resultado, entradas, origensDosCortes);
    const perdidos = Object.keys(antes.areaPorTrecho).filter((nome) => !(nome in depois.areaPorTrecho));
    if (perdidos.length) {
      const volumeDepois = resultado.volume();
      resultado.delete();
      erroDoSolido(`corte ${corte.nome}: o plano de ${corte.pontos.join(', ')} deixa sem face ${perdidos.map((nome) => `o trecho ${nome} (${br(antes.areaPorTrecho[nome])} mm² antes do corte)`).join(', ')} e fica com ${br((100 * volumeDepois) / volumeAntes)}% do volume; confira o sentido dos pontos, anti-horário vistos do lado que sai, e se o plano não passa do canto que devia tirar`);
    }
    antes = depois;
  }

  /* as quinas arredondadas, sobre o corpo já cortado: as faces novas entram como as dos cortes, pela origem que o plano cria */
  let arredondadas = null;
  if (o.quinas !== undefined) {
    const ler = (solido) => {
      const lido = lerFaces(solido, entradas, origensDosCortes);
      const ids = [...lido.porFace.keys()].sort((a, b) => a - b);
      return { vertices: lido.vertices, triangulos: lido.triangulos, ids: lido.faceDoTriangulo, nomes: Object.fromEntries(ids.map((id, k) => [id, lido.faces[k].nomes])) };
    };
    const planos = (id) => planoDaEntrada(entradas[id]);
    const entrada = (nomes, plano) => entradas.push({ nomes, plano }) - 1;
    const marcar = (solido, id) => { for (const origem of solido.getMesh().runOriginalID) if (!origensVistas.has(origem)) { origensVistas.add(origem); origensDosCortes.set(origem, id); } };
    try {
      ({ solido: resultado, quinas: arredondadas } = arredondarQuinas({ solido: resultado, quinas: o.quinas, ler, planos, entrada, marcar }));
    } catch (e) {
      if (!resultado.isDeleted()) resultado.delete();
      throw e;
    }
    antes = null;
  }

  const { vertices, triangulos, faceDoTriangulo, porFace, faces, areaPorTrecho } = antes ?? lerFaces(resultado, entradas, origensDosCortes);

  /* a projeção do sólido em cada vista, no desenho dela */
  const projecoes = sombrasNasVistas(resultado);
  const volume = resultado.volume();
  resultado.delete();

  const indiceDaFace = new Map([...porFace.keys()].sort((a, b) => a - b).map((id, k) => [id, k]));

  /* fechado: cada aresta em dois triângulos, em sentidos opostos */
  const arestas = new Map();
  for (const t of triangulos) for (let k = 0; k < 3; k += 1) {
    const chave = `${t[k]},${t[(k + 1) % 3]}`;
    arestas.set(chave, (arestas.get(chave) ?? 0) + 1);
  }
  let abertas = 0;
  for (const [chave, n] of arestas) {
    const [a, b] = chave.split(',');
    if (n !== 1 || arestas.get(`${b},${a}`) !== 1) abertas += 1;
  }

  /* o trecho sem face só toca o sólido numa aresta ou num canto, e o corte sem face não alcançou o sólido */
  const semFace = [
    ...vistas.flatMap((v) => aneis[v].nomes.filter((nome) => !(`${v}.${nome}` in areaPorTrecho)).map((nome) => `${v}.${nome}`)),
    ...cortes.filter((c) => !(`corte.${c.nome}` in areaPorTrecho)).map((c) => `corte.${c.nome}`),
  ];

  return {
    vertices,
    triangulos,
    faceDoTriangulo: faceDoTriangulo.map((id) => indiceDaFace.get(id)),
    faces,
    numeroDeTriangulos: triangulos.length,
    volume: r4(volume),
    fechado: abertas === 0,
    arestasAbertas: abertas,
    areaPorTrecho,
    semFace,
    projecoes,
    ...(arredondadas ? { quinas: arredondadas } : {}),
  };
}
