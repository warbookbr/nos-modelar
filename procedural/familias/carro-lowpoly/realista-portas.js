/* realista-portas.js — a construção `portas` do carro realista: a lataria pronta, já com as frestas, vira a carroceria oca e as portas da esquerda, e
   cada porta ganha as duas dobradiças que a seguram. Fora da fresta nada muda: a porta e a carroceria são pedaços da mesma chapa do `inteiro`.

   Da chapa para dentro, em mm: a porta tem 40 de grossura, com a borda da chapa inteira nos primeiros 11 e, dali para dentro, 22 a menos na
   frente e atrás, para a quina de dentro passar pela vizinha ao abrir; embaixo da janela o forro sai mais 32. O batente fica a 58 ou mais, o que a
   borda da frente pede para girar por dentro dele até o fim do curso, com uma aba de 28 em volta do vão, e a cabine oca começa 22 depois.

   O eixo de cada porta é uma reta só para as duas dobradiças, no plano da borda da frente dela: a 15 mm da chapa na altura de cada uma e recuada da
   borda até a quina de fora, girando, não chegar à chapa vizinha. Medidas em mm; [x, y, z]. Função pura e determinística. */
import { rotacaoEmTorno } from '../../../src/autoria/pose-de-montagem.js';
import { circulo, cortesNaAltura, encolher, recuar, repartir } from './realista-contornos.js';
import { caixa, osDois, porSecoes, prisma, semLascas, unir } from './realista-solidos.js';

/** Até onde a porta abre, em graus. */
export const CURSO_DA_PORTA = 68;
/** As portas de um carro pelos `eixos` delas (ou por outro objeto com uma chave por porta da esquerda), na ordem em que o ângulo de cada uma se diz: quatro, ou duas no
    carro que só tem as da frente. */
export const portasDoCarro = (eixos) => ['dianteira', 'traseira'].filter((nome) => Object.hasOwn(eixos, nome)).flatMap((nome) => [`${nome}Esq`, `${nome}Dir`]);
const BORDA = 11;
/** A largura da fresta entre as peças da lataria. */
export const LARGURA_DA_FRESTA = 4.5;
const MEIA_FRESTA = LARGURA_DA_FRESTA / 2;
const GROSSURA = 40;
/** O quanto o miolo da porta fica para dentro da linha dela, na frente e atrás, em mm. */
export const MENOR = 22;
const DA_ALTURA = 10;
/* no carro com interior, a cor da chapa entra até aqui na borda da porta e na do vão */
export const ATE_ONDE_PINTA = 28;
const FIO = 0.25;
const DA_TIRA_NO_ALTO = 24;
const [VIRADA, DA_BORRACHA] = [3, 5];
const [FORRO, SAI_DO_FORRO] = [38, 72];
/* a aba em volta do vão; do lado das dobradiças ela é mais larga, para o suporte delas caber em cima, e volta a estreitar ao lado do vidro */
const [ABA, ABA_DA_DOBRADICA, ABA_NO_VIDRO] = [28, 74, 50];
/* a fita preta na borda da porta fechada: o que ela deixa de fresta livre e de que fundura a que fundura vai. É ela que escurece a linha da porta */
const [LIVRE_DA_FITA, DA_FITA] = [1.3, [0.6, 4.6]];
/* a folga da porta e da fita à carroceria, em mm, abaixo da qual elas cedem: a conferência reprova em 0,9 */
export const FALTA_AO_ABRIR = 0.92;
/* a grossura da aba do batente, e o que sobra entre ele e a borda da porta aberta */
const [GROSSURA_DA_ABA, SOBRA] = [22, 3];
/* o quanto a caixa das colunas vai além da linha da porta, e o quanto o fundo do batente se afasta do lado, além da fundura dele, na cintura e no alto,
   onde a chapa vira para o teto */
const ALEM_DA_LINHA = 18;
const [NA_CINTURA, NO_ALTO] = [8, 18];
/* a altura em que a borracha ao lado da janela sai da aba */
const RAMPA = 70;
/* os ângulos em que a borda de dentro da porta passa pela borracha acima da cintura, e o quanto a borracha baixa de cada vez, em mm, até a folga caber */
const [PASSA_PELA_BORRACHA, BAIXA_A_BORRACHA] = [[2, 4, 6, 8, 10, 11, 12, 13, 14, 15, 16, 18, 20, 24], [1.5, 3, 4.5]];
/* a dobradiça: quanto o eixo fica dentro da chapa, os raios do pino e do olhal, e as meias alturas do olhal, do garfo e da cava na porta */
const [NA_CHAPA, PINO, FURO, OLHAL] = [15, 3.5, 4, 7];
const [MEIO_OLHAL, MEIO_GARFO, MEIA_CAVA] = [11, 20, 28];
/* o quanto a quina de fora da porta pode avançar para a chapa vizinha; a fresta tem 4,5 */
const AVANCO = 3.4;
/* `liso` zero é face plana */
const cor = (material, liso = 30) => (liso ? { material, liso } : { material });
const GRAU = Math.PI / 180;

/** O eixo de cada porta da esquerda: `{ nome: { centro, eixo, recuo, alturas } }`, com o ponto da dobradiça de baixo, a direção para cima e a distância
    dele à linha da porta. `doLado(y, z)` é onde a chapa está. */
export function eixosDasPortas(portas, doLado, yCintura) {
  return Object.fromEntries(Object.entries(portas).map(([nome, linha]) => {
    const [y0, y1] = [Math.min(...linha.map((p) => p[1])), Math.max(...linha.map((p) => p[1]))];
    const zBorda = Math.max(...linha.map((p) => p[0]));
    const naBorda = (y) => { const z = Math.max(...cortesNaAltura(linha, y)); return { z, x: doLado(y, z)[0] }; };
    const alturas = [0.25, 0.66].map((t) => y0 + t * (yCintura - y0));
    const [a, b] = alturas.map((y) => naBorda(y).x - NA_CHAPA);
    const inclina = (b - a) / (alturas[1] - alturas[0]);
    const quinas = Array.from({ length: 40 }, (_, i) => { const y = y0 + 4 + ((y1 - y0 - 8) * i) / 39; const p = naBorda(y); return { dx: p.x - a - inclina * (y - alturas[0]), atras: zBorda - p.z }; });
    const avanca = (recuo) => Math.max(...quinas.map(({ dx, atras }) => { const dz = recuo - atras; let m = 0; for (let g = 1; g <= CURSO_DA_PORTA; g += 1) { const [c, n] = [Math.cos(g * GRAU), Math.sin(g * GRAU)]; if (dx * c - dz * n - dx < 2) m = Math.max(m, dz * c + dx * n - dz); } return m; }));
    /* a quina que já saiu 2 mm para fora da chapa não tem mais em que bater */
    let recuo = 30;
    while (recuo < 90 && avanca(recuo) > AVANCO) recuo += 1;
    /* aberta, a borda entra atrás da chapa vizinha: o quanto, contado da chapa na altura dela */
    const entra = Math.max(...quinas.map(({ dx, atras }) => dx + (recuo - atras) * Math.sin(CURSO_DA_PORTA * GRAU) - dx * Math.cos(CURSO_DA_PORTA * GRAU)));
    const L = Math.hypot(inclina, 1);
    return [nome, { centro: [a, alturas[0], zBorda - recuo], eixo: [inclina / L, 1 / L, 0], recuo, entra, alturas }];
  }));
}

/* as contas no quadro do eixo: `para` é para fora da chapa, `alto` ao longo do eixo e `frente` para a frente do carro, a partir da dobradiça na altura `y` */
function quadroDa({ centro, eixo }, y) {
  const t = (y - centro[1]) / eixo[1];
  const O = centro.map((v, k) => v + eixo[k] * t);
  const em = (para, alto, frente) => [O[0] + para * eixo[1] + alto * eixo[0], O[1] - para * eixo[0] + alto * eixo[1], O[2] + frente];
  return {
    bloco: ([p0, p1], [a0, a1], [f0, f1], material) => porSecoes([a0, a1].map((a) => [[p0, f0], [p1, f0], [p1, f1], [p0, f1]].map(([p, f]) => em(p, a, f))), cor(material)),
    cilindro: (raio, [a0, a1], material) => porSecoes([a0, a1].map((a) => circulo(raio, 24).map(([p, f]) => em(p, a, f))), cor(material, 45)),
  };
}

/* o que fica dentro da linha de uma porta, repartida pela fresta: no fundo dela, `BORDA` + 3 mm, a divisa segue a normal da chapa, como o sulco, e dali para
   dentro vai reta. Com a divisa reta desde a chapa, no alto da porta, onde a chapa se inclina, sobrava uma tira dela do lado da carroceria */
const pelaNormal = (pontos, normalEm, d) => pontos.map((p) => { const n = normalEm(p); return p.map((v, k) => v + d * n[k]); });
const noFundoDaFresta = (pontos, normalEm) => pelaNormal(pontos, normalEm, -BORDA - 3);
function dentroDaLinha(pontos, normalEm, [xDentro, xFora], material) {
  const aneis = [pelaNormal(pontos, normalEm, 3), noFundoDaFresta(pontos, normalEm)];
  return porSecoes([aneis[0].map(([, y, z]) => [xFora, y, z]), ...aneis, aneis[1].map(([, y, z]) => [xDentro, y, z])], cor(material));
}

/** Separa a lataria. Recebe a `lataria` já com os recortes; `daPorta`, a mesma por porta, com a parede da fresta na cor da chapa, de que a porta
    sai; `chapaA(d, material, fino)`, o sólido da chapa `d` mm para dentro; `ladoDaCabine(y, z)`, a meia largura da cabine; os `contornos` do lado, a folga da `junta` do vidro, as medidas `A` do carro, o quanto a `borracha` do pé da porta fica atrás dela, com a `borrachaNoAlto` acima da cintura, e
    a `malhaDoBatente` e a `malhaDaPintura`, o `fino` da chapa do batente e o das duas que separam a cor da chapa da do forro. Devolve `{ carroceria, portas: { nome: sólido }, fitas: { nome: sólido }, dobradicas: [{ porta, fixa, movel }], eixos }`; as
    portas e as dobradiças são as da esquerda. Com `interior`, `{ cabine, forro, portaMalas }`, a cabine é o sólido que ele diz, a porta fica forrada por dentro e, onde o carro não tem tampa, `portaMalas` diz até que altura e de que z para trás o corpo é maciço. */
export function separarPortas({ lataria, daPorta, chapaA, doLado, ladoDaCabine, normalEm, contornos, junta, A, borracha = 2.5, borrachaNoAlto = 6, malhaDoBatente = 1.5, malhaDaPintura = [1.5, 4], interior = null }) {
  const { portas, faixas, triangulo, janelas } = contornos;
  const X = A.meiaLargura;
  const doForro = interior ? 'forro' : 'paraChoque';
  const linhas = Object.entries(portas);
  const eixos = eixosDasPortas(portas, doLado, A.yCintura);
  const deLado = [0.3 * X, X + 60];
  const doContorno = (pts, material) => prisma('lado', pts, deLado, cor(material));
  const batente = Math.max(58, ...Object.values(eixos).map(({ entra }) => Math.ceil(entra + SOBRA)));
  const daCabine = batente + GROSSURA_DA_ABA;
  const yBaixo = Math.min(...linhas.flatMap(([, l]) => l.map((p) => p[1])));
  const piso = Math.max(yBaixo + 16, A.ySoleira + daCabine + 4);
  /* o que está a mais de `d` mm do lado do carro, da coluna do para-brisa à de trás. A chapa recuada sozinha conta a fundura da chapa mais próxima, e na
     coluna do para-brisa a mais próxima é a da frente: o vão corria até 250 mm para dentro, atrás do vidro, e a coluna ficava sem batente */
  const [yLinhas, zLinhas] = [1, 0].map((k) => linhas.flatMap(([, l]) => l.map((p) => p[k])));
  const yDoLado = [A.yCintura - 160, Math.max(...yLinhas) + ALEM_DA_LINHA];
  const lado = (y, z) => (y < A.yCintura && doLado(y, z)?.[0]) || ladoDaCabine(y, z);
  const doLadoPara = (d, material = 'lataria', ateOLado = false) => {
    const [z0, z1] = [Math.min(...zLinhas) - 40, Math.max(...zLinhas) + 40];
    const n = Math.ceil((z1 - z0) / 50);
    const alturas = Array.from({ length: 13 }, (_, i) => yDoLado[0] + ((yDoLado[1] - yDoLado[0]) * i) / 12);
    const longe = (y) => d + NA_CINTURA + (NO_ALTO - NA_CINTURA) * Math.max(0, (y - A.yCintura) / (yDoLado[1] - A.yCintura)) ** 2;
    const deFora = ateOLado ? X + 60 : 0.25 * X;
    return porSecoes(Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [...alturas.map((y) => [lado(y, z) - longe(y), y, z]), [deFora, yDoLado[1], z], [deFora, yDoLado[0], z]]; }), cor(material));
  };
  /* perto do fundo a chapa recuada anda para o meio do carro, e a porta e o vão param antes */
  const soleira = (folga) => caixa([0, X - 130 + folga], [0, yBaixo + 80 + folga], [-6000, 6000], cor('lataria'));
  /* na soleira rente ao pé da porta, a chapa recuada da grossura da porta já é a do fundo do carro: ela ia até a caixa acima, e a quina de dentro raspava
     nela ao abrir. Ali a porta acaba na grossura dela, contada do lado */
  const rasa = yBaixo - A.ySoleira < GROSSURA;
  const pePorDentro = rasa ? Math.min(...linhas.flatMap(([, l]) => l.map((p) => doLado(yBaixo + 80, p[0])[0]))) - GROSSURA - NA_CINTURA : 0;
  const noPeDaPorta = () => (rasa ? caixa([0, pePorDentro], [0, yBaixo + 86], [-6000, 6000], cor(interior ? 'plastico' : 'lataria')) : soleira(6));
  const [naBorda, naGrossura, noBatente, naCabine] = [chapaA(BORDA, 'lataria'), chapaA(GROSSURA, interior ? 'plastico' : 'lataria'), chapaA(batente, 'lataria', malhaDoBatente).mais(doLadoPara(batente)), chapaA(daCabine, 'mascara')];
  const naVirada = chapaA(VIRADA, 'lataria', 1.5).menos(chapaA(BORDA + 1, 'borracha'));
  /* a chapa sobre a dobradiça tem 4,5 mm, siga ela a curva que seguir */
  const sobAChapa = chapaA(4.5, 'lataria');
  const pousada = (pts) => repartir(pts, 60, true).map(([z, y]) => doLado(y, z));
  /* com interior, a borda da porta e o nicho da dobradiça têm a cor da chapa até `ATE_ONDE_PINTA` e a do forro dali para dentro. Os dois pedaços
     se sobrepõem 2 mm, porque encostados numa face só a soma deixava lascas sem grossura, e o de dentro é um fio menor em volta: com as duas
     paredes no mesmo lugar, a soma escolhia a cor face a face, e a divisa ia e vinha entre os dois fundos. `fazer(material, fio)` dá o pedaço */
  const doFundo = (fazer) => (interior ? fazer('lataria', 0).menos(chapaA(ATE_ONDE_PINTA, 'plastico', malhaDaPintura[0])).mais(fazer('plastico', FIO).comum(chapaA(ATE_ONDE_PINTA - 2, 'plastico', malhaDaPintura[1]))) : fazer('lataria', 0));
  const partidas = linhas.map(([nome, linha]) => {
    const eixo = eixos[nome];
    const fora = dentroDaLinha(pousada(linha), normalEm, deLado, 'lataria');
    /* onde a volta do para-lama começa entre a linha da porta e a folga dela, a 6 mm, a normal da folga já é a da volta, e a parede do vão andava 5 mm para trás: ali vale a normal da linha */
    const daLinhaPousada = pousada(linha);
    const comoALinha = (p) => {
      const perto = daLinhaPousada.reduce((a, b) => (Math.hypot(b[1] - p[1], b[2] - p[2]) < Math.hypot(a[1] - p[1], a[2] - p[2]) ? b : a));
      const [n, m] = [normalEm(p), normalEm(perto)];
      return (BORDA + 3) * Math.hypot(n[1] - m[1], n[2] - m[2]) > 3 ? m : n;
    };
    const folgada = dentroDaLinha(pousada(encolher(linha, -6)), comoALinha, deLado, 'lataria');
    /* o miolo da porta, menor em volta que a chapa dela, e o vão da janela aberto por dentro do vidro */
    const daLinha = linha.map((p) => p[0]);
    const [zAtras, zNaFrente] = [Math.min(...daLinha), Math.max(...daLinha)];
    const miolo = (material, fio) => doContorno(recuar(noFundoDaFresta(pousada(linha), normalEm).map(([, y, z]) => [z, y]), DA_ALTURA + fio), material).comum(caixa([0, X + 60], [0, A.altura], [zAtras + MENOR + fio, zNaFrente - MENOR - fio], cor(material)));
    const beirada = naBorda.menos(doFundo(miolo));
    /* a virada da chapa tem 3 mm e a cor dela, e a borracha corre atrás, 5 mm para dentro */
    const aBorracha = naVirada.menos(doContorno(recuar(noFundoDaFresta(pousada(linha), normalEm).map(([, y, z]) => [z, y]), MEIA_FRESTA + DA_BORRACHA), 'borracha'));
    const { contorno, vaos: daFaixa } = faixas.find(({ vaos }) => vaos.includes(nome));
    const zs = janelas[nome].map((p) => p[0]);
    /* do lado da outra porta o vão acaba na coluna preta; a janela sozinha na faixa tem a junta dos dois lados */
    const vidro = [Math.min(...zs) + (nome === 'dianteira' && daFaixa.length > 1 ? 16 : junta + 10), (nome === 'dianteira' ? triangulo.zDivisa : Math.max(...zs)) - 16];
    const janela = prisma('lado', recuar(contorno, junta + 10), deLado, cor('borracha')).comum(caixa([0, X + 60], [0, A.altura], vidro, cor('borracha')));
    /* no canto do retrovisor a borda da porta corre rente ao vão da janela: atrás dele fica uma tira da chapa, senão o vão varava até a fresta */
    /* no hatch o pé da janela de trás chega à borda de trás da porta, e o mesmo rasgo se abria ali. A caixa nasce dentro da conta: a ordem em que os
       sólidos nascem decide a ordem dos vértices, e com ela a assinatura do carro */
    const aoPe = nome === 'traseira' && Math.min(...zs) < zAtras + MENOR + 8;
    const tira = (y0, y1) => caixa([0, X + 60], [y0, y1], [-6000, Math.min(...zs) + 10], cor('lataria'));
    const rente = () => { const m = caixa([0, X + 60], [0, A.altura], [triangulo.zDivisa - 10, 6000], cor('lataria')); return aoPe ? m.mais(tira(A.yCintura - 60, A.altura)) : m; };
    /* acima do pé da janela a tira é fina: com a grossura toda, a borda dela raspava na aba ao abrir */
    const ate = (d) => chapaA(d, 'lataria');
    const demais = () => ate(DA_TIRA_NO_ALTO).comum(tira(A.yCintura + 220, A.altura));
    const doCanto = doContorno(encolher(contorno, -8), 'lataria').comum(doContorno(recuar(linha, 3), 'lataria')).comum(rente()).menos(aoPe ? ate(interior ? ATE_ONDE_PINTA : 30).mais(demais()) : ate(interior ? ATE_ONDE_PINTA : 30));
    let porta = daPorta[nome].comum(fora).menos(noPeDaPorta()).menos(naGrossura).menos(beirada.menos(doCanto)).menos(aBorracha.menos(doCanto)).menos(janela);
    /* o forro, do pé da porta ao pé da janela, atrás das dobradiças */
    const painel = prisma('lado', recuar(linha, 46), deLado, cor(doForro)).comum(caixa([X - 330, X + 60], [piso + 16, A.yCintura - 14], [-6000, eixo.centro[2] - 34], cor(doForro, 0)));
    const liso = chapaA(FORRO, doForro).menos(chapaA(SAI_DO_FORRO, doForro)).comum(painel);
    porta = porta.mais(interior ? interior.forro(nome, liso, { z: [zAtras + 46, eixo.centro[2] - 34], fundo: SAI_DO_FORRO, atras: (y) => Math.min(...cortesNaAltura(linha, y)) + 46 }) : liso);
    const semNichos = porta;
    /* o nicho da dobradiça, com `d` mm a mais em volta */
    const nicho = (y, d = 0) => { const { bloco } = quadroDa(eixo, y); return doFundo((material, fio) => bloco([-70, NA_CHAPA], [fio - MEIA_CAVA - d, MEIA_CAVA + d - fio], [fio - 14, eixo.recuo - MENOR + 2 + d], material)).comum(sobAChapa); };
    const dobradicas = eixo.alturas.map((y) => {
      const { bloco, cilindro } = quadroDa(eixo, y);
      const ateOBatente = NA_CHAPA - batente;
      porta = porta.menos(nicho(y));
      const garfo = [[-MEIO_GARFO, -MEIO_OLHAL], [MEIO_OLHAL + 0.4, MEIO_GARFO]].flatMap((h) => [bloco([ateOBatente - 3, 0], h, [-OLHAL, OLHAL], 'aro'), cilindro(OLHAL, h, 'aro')]);
      return {
        porta: nome,
        suporte: bloco([NA_CHAPA - daCabine + 4, ateOBatente], [2 - MEIA_CAVA, MEIA_CAVA - 2], [-14, eixo.recuo - MENOR], 'lataria'),
        fixa: unir([...garfo, cilindro(PINO, [-MEIO_GARFO, MEIO_GARFO], 'aro')]),
        movel: unir([cilindro(OLHAL, [-MEIO_OLHAL, MEIO_OLHAL], 'aro'), bloco([-6, 3], [-MEIO_OLHAL, MEIO_OLHAL], [-34, 0], 'aro')]).menos(cilindro(FURO, [-40, 40], 'aro')),
      };
    });
    porta = semLascas(porta);
    /* a quina do nicho a um fio da borda do miolo deixava um túnel de décimos: com o nicho um pouco maior a parede entre os dois some */
    for (const d of [1, 2]) { if (porta.m.genus() < 2) break; const outra = semLascas(semNichos.menos(unir(eixo.alturas.map((y) => nicho(y, d))))); if (outra.m.genus() < porta.m.genus()) porta = outra; }
    /* o miolo mais recuado na borda inclinada de trás, acima da cintura */
    const comMenosMiolo = (d) => semLascas(porta.menos(naBorda.menos(doFundo((material, fio) => doContorno(recuar(noFundoDaFresta(pousada(linha), normalEm).map(([, y, z]) => [z, y]), d + fio), material))).comum(doFundo((material, fio) => caixa([0, X + 60], [A.yCintura + 120 + fio, A.altura], [-6000, eixo.centro[2] - 150 - fio], cor(material))))));
    /* a parede do vão tem a cor da chapa, e a linha da porta fechada sumia nela. A fita não vai na borda da dobradiça, que ao abrir entra na fresta,
       nem entre as duas portas */
    const semAsPontas = caixa([0, X + 60], [0, A.altura], nome === 'dianteira' ? [zAtras + 14, zNaFrente - 60] : [-6000, zNaFrente - 60], cor('borracha'));
    const fitaCom = (livre) => dentroDaLinha(pousada(encolher(linha, livre - MEIA_FRESTA)), normalEm, deLado, 'borracha').menos(dentroDaLinha(pousada(recuar(linha, MEIA_FRESTA + 2)), normalEm, deLado, 'borracha')).comum(chapaA(DA_FITA[0], 'borracha', 1.5).menos(chapaA(DA_FITA[1], 'borracha', 1.5))).comum(semAsPontas).menos(porta);
    return { nome, linha, folgada, porta, comMenosMiolo, fita: fitaCom(LIVRE_DA_FITA), fitaCom, dobradicas };
  });

  /* a carroceria: o vão até o batente, a abertura por dentro da aba e a cabine, longe das caixas de roda */
  const vaos = partidas.flatMap(({ linha, folgada }) => [dentroDaLinha(pousada(linha), normalEm, deLado, 'lataria').menos(soleira(0)).menos(noBatente), naBorda.menos(noBatente).comum(folgada).menos(soleira(0))]);
  /* no lado da dobradiça a aba é mais larga; no resto da volta uma borracha sobe dela até 2,5 mm da porta fechada. Sem as duas, de dentro da cabine se
     via a rua pela fresta */
  const atras = (linha, d) => Math.max(...linha.map((p) => p[0])) - d;
  /* por dentro da aba, `d` mm da linha da porta: a soleira e o lado da dobradiça são mais largos */
  const abertura = (linha, d, material) => doContorno(recuar(linha, d), material).comum(prisma('lado', [[-6000, piso + 8 + d - ABA], [atras(linha, ABA_DA_DOBRADICA + d - ABA), piso + 8 + d - ABA], [atras(linha, ABA_DA_DOBRADICA + d - ABA), A.yCintura - 110], [atras(linha, ABA_NO_VIDRO + d - ABA), A.yCintura - 20], [atras(linha, ABA_NO_VIDRO + d - ABA), A.altura], [-6000, A.altura]], deLado, cor(material)));
  /* sem porta-malas separado, a porta de trás passa do encosto e a abertura dela comia a prateleira por baixo do vidro: dali para trás ela só vai até o fundo
     da aba, onde fica o lado do porta-malas */
  const doPortaMalas = interior?.portaMalas && chapaA(daCabine, 'plastico').comum(caixa([0, X], [0, interior.portaMalas.y], [-6000, interior.portaMalas.z], cor('plastico', 0)));
  const aberturas = partidas.map(({ linha }) => abertura(linha, ABA, 'borracha')).map((m) => (doPortaMalas ? m.menos(doPortaMalas) : m));
  const daAba = (folga, onde) => partidas.map(({ linha }) => abertura(linha, ABA - 5, 'borracha').menos(abertura(linha, ABA, 'borracha')).comum(chapaA(GROSSURA + folga, 'borracha').menos(chapaA(batente + 1, 'borracha').mais(doLadoPara(batente + 1, 'borracha')))).comum(onde(linha)));
  const faixa = (linha, y0, y1, d) => caixa([0.4 * X, X + 60], [y0, y1], [-6000, atras(linha, d)], cor('borracha'));
  /* ela corre a volta inteira, menos no lado da dobradiça. Por cima da cintura a chapa se inclina, o alto da porta avança ao abrir, e a folga é maior */
  /* no pé da coluna do para-brisa a de cima nasce rente à aba e sobe em rampa: a ponta dela em degrau se via como um dente */
  const [y0, xDaAba] = [A.yCintura - 2, lado(A.yCintura, atras(portas.dianteira, ABA_NO_VIDRO)) - batente - 4];
  const rampa = prisma('frente', [[xDaAba, y0], [X + 60, y0], [X + 60, y0 + RAMPA], [xDaAba + batente - GROSSURA, y0 + RAMPA]], [atras(portas.dianteira, 200), 6000], cor('borracha'));
  /* na quina de trás da porta que passa da cintura a chapa se curva nos dois sentidos, as malhas das duas funduras se repartem em pontos diferentes, e a borracha
     chegava a 0,5 mm da porta: ali ela para mais atrás */
  const semEncostar = (m) => (partidas.some(({ porta }) => porta.m.minGap(m.m, 2) < FALTA_AO_ABRIR) ? m.menos(chapaA(GROSSURA, 'borracha').menos(chapaA(GROSSURA + borracha + 1, 'borracha', 1.5))) : m);
  const borrachas = [...daAba(borracha, (linha) => faixa(linha, 0, A.yCintura, 100)), ...daAba(borrachaNoAlto, (linha) => faixa(linha, A.yCintura - 1, A.altura, ABA_NO_VIDRO)).map((m) => m.menos(rampa))].map((m) => semEncostar(m));
  /* no pé da coluna do para-brisa a borda da porta desce inclinada, e ao abrir a quina de dentro dela passava a 0,7 mm da ponta da borracha: ali a borracha para mais atrás */
  const longeDoGiro = (m) => {
    const raspa = (b) => partidas.some(({ nome, porta }) => folgaAoAbrir([porta], eixos[nome], b, PASSA_PELA_BORRACHA) < FALTA_AO_ABRIR);
    if (!raspa(m)) return m;
    let baixa = m;
    for (const d of BAIXA_A_BORRACHA) { baixa = m.menos(chapaA(GROSSURA, 'borracha').menos(chapaA(GROSSURA + borrachaNoAlto + d, 'borracha', 1.5))); if (!raspa(baixa)) break; }
    return baixa;
  };
  borrachas.forEach((m, i) => { if (i >= partidas.length) borrachas[i] = longeDoGiro(m); });
  /* as colunas são caixas fechadas: em volta de cada vão, da chapa ao fundo da aba e um pouco além da linha da porta, nada se tira de dentro. Sem isto o
     recorte do para-brisa, que corre ao comprido do carro, passava por trás da parede do vão e deixava a aba solta. `recuo` engorda a caixa, para as
     peças que param antes dela */
  const caixaDasColunas = (recuo = 0) => {
    const dentro = interior ? 'plastico' : 'mascara';
    /* um fio para dentro da abertura: quem corta a beira da aba é ela, na cor da borracha */
    const miolo = unir([chapaA(daCabine + recuo, dentro, 2), ...partidas.map(({ linha }) => abertura(linha, ABA + FIO + recuo, dentro))]);
    return unir(osDois(unir(partidas.map(({ linha }) => doContorno(recuar(linha, -ALEM_DA_LINHA - recuo), dentro))).comum(doLadoPara(daCabine + recuo, dentro, true)).menos(miolo)));
  };
  const zs = linhas.flatMap(([, l]) => l.map((p) => p[0]));
  const larguraDoPneu = 2 * (X - A.meiaBitola);
  const rodas = [A.zD, A.zT].flatMap((zc) => osDois(prisma('lado', circulo(A.raioDoArco + 20, 48).map(([a, b]) => [zc + a, A.R + b]), [A.meiaBitola - larguraDoPneu - 80, X + 90], cor('mascara', 20))));
  const cabine = interior ? interior.cabine({ funda: daCabine, soleira: piso, caixaDasColunas }) : naCabine.comum(caixa([-X, X], [piso, A.altura], [Math.min(...zs) - 60, Math.max(...zs) + 30], cor('mascara', 0))).menos(unir(rodas));
  let carroceria = lataria.menos(unir([...vaos, ...aberturas].flatMap(osDois).concat(cabine)));
  const dobradicas = partidas.flatMap((p) => p.dobradicas);
  carroceria = carroceria.mais(unir([...dobradicas.map(({ suporte }) => suporte), ...borrachas].flatMap(osDois)));
  for (const p of partidas) {
    /* os 22 mm a menos do miolo valem na borda em pé. Na inclinada, junto do teto, ele só recua 10, e no carro alto o giro o leva 12 para trás antes de sair da chapa */
    const doMiolo = () => folgaAoAbrir([p.porta], eixos[p.nome], carroceria, [1, 1.5, 2, 3, 4, 5, 6, 8, 10]);
    if (doMiolo() < FALTA_AO_ABRIR) for (const d of [DA_ALTURA + 4, DA_ALTURA + 8]) { p.porta = p.comMenosMiolo(d); if (doMiolo() >= FALTA_AO_ABRIR) break; }
    /* na volta do pé da porta de trás a linha pousada e o sulco se repartem em pontos diferentes, e a fita chegava a 0,7 mm da carroceria: ali ela deixa mais fresta */
    for (const livre of [LIVRE_DA_FITA + 0.3, LIVRE_DA_FITA + 0.6]) { if (folgaAoAbrir([p.fita], eixos[p.nome], carroceria, [0, 0.5, 1, 1.5]) >= FALTA_AO_ABRIR) break; p.fita = p.fitaCom(livre); }
  }
  return {
    carroceria, eixos, vao: { batente },
    portas: Object.fromEntries(partidas.map(({ nome, porta }) => [nome, porta])),
    fitas: Object.fromEntries(partidas.map(({ nome, fita }) => [nome, fita])),
    dobradicas: dobradicas.map(({ porta, fixa, movel }) => { const dela = partidas.find((p) => p.nome === porta).porta; return { porta, fixa: fixa.menos(carroceria), movel: movel.menos(dela) }; }),
  };
}

/** O eixo de uma porta pelo nome completo (`dianteiraEsq`): a direita é o espelho, e o sentido é o que abre para fora com ângulo positivo. */
export function eixoDaPorta(eixos, porta) {
  const { centro: [x, y, z], eixo: [a, b, c] } = eixos[porta.slice(0, -3)];
  return porta.endsWith('Esq') ? { centro: [x, y, z], eixo: [-a, -b, -c] } : { centro: [-x, y, z], eixo: [-a, b, c] };
}
/** Os corpos com cada porta no ângulo dela, em graus, de 0, fechada, a `CURSO_DA_PORTA`. O corpo de porta traz o nome dela em `porta`; os outros ficam. */
export function abrirPortas(corpos, eixos, angulos = {}) {
  const portas = portasDoCarro(eixos);
  for (const [porta, g] of Object.entries(angulos)) {
    if (!portas.includes(porta)) throw new Error(`carro realista: não há porta '${porta}'; há ${portas.join(', ')}`);
    if (!(g >= 0 && g <= CURSO_DA_PORTA)) throw new Error(`carro realista: a porta ${porta} abre de 0 a ${CURSO_DA_PORTA} graus, e o pedido foi ${g}`);
  }
  return corpos.map((c) => (angulos[c.porta] ? girarCorpo(c, eixoDaPorta(eixos, c.porta), angulos[c.porta]) : c));
}
/** O sólido `m`, de uma porta da esquerda, com ela aberta a `graus`. */
export function solidoAberto(m, eixo, graus) {
  const { centro, eixo: u } = eixoDaPorta({ porta: eixo }, 'portaEsq');
  const R = rotacaoEmTorno(u, graus * GRAU);
  return m.levar([0, 1, 2].flatMap((c) => [R[0][c], R[1][c], R[2][c], 0]).concat(centro.map((v, k) => v - R[k][0] * centro[0] - R[k][1] * centro[1] - R[k][2] * centro[2]), 1));
}
/** A menor distância, em mm e até 2, entre as peças de uma porta da esquerda e a `carroceria`, nos ângulos dados. */
export const folgaAoAbrir = (pecas, eixo, carroceria, angulos) => Math.min(2, ...angulos.flatMap((g) => pecas.map((m) => solidoAberto(m, eixo, g).m.minGap(carroceria.m, 2))));
export function girarCorpo(corpo, { centro, eixo }, graus) {
  const R = rotacaoEmTorno(eixo, graus * GRAU);
  return { ...corpo, vertices: corpo.vertices.map((p) => { const d = p.map((v, k) => v - centro[k]); return R.map((l, k) => centro[k] + l[0] * d[0] + l[1] * d[1] + l[2] * d[2]); }) };
}
