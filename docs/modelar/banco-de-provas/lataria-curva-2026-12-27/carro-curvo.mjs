/* carro-curvo.mjs — o carro de chapa curva inteiro, como desenho (plano 2026-12-27-lataria-curva-no-gerador-de-carro, fatia 1).

   `carroCurvo(pedido, versao)` parte do mesmo pedido da família, lê o esqueleto dela e devolve `{ E, corpos: [{ nome, grupo, m, apoios }] }`, em
   mm. A chapa sai de `campo.mjs`; vidros, luzes, grade e para-choques são fatias da mesma chapa recuada, cortadas pelos contornos do
   esqueleto, e por isso seguem a curva; as frestas são uma seção que corre sobre ela. Nenhuma coordenada é escrita para um carro. */
import { solidoDoCarro } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { parametrosDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { VERSOES, campoDoCarro, noCaminho, normal } from './campo.mjs';
import { embrulhar } from './embrulho.mjs';
import { luzesDaRealista } from './farois.mjs';
import { arredondar, caixa, correr, espelhar, osDois, porSecoes, prisma, repartir, solido, torno, unir } from './solidos.mjs';

/* a malha e o acabamento de cada versão: `corda` e `giro` dizem até onde a chapa é repartida */
const ACABAMENTO = {
  suavizada: { corda: 2, giro: 26, reflexo: 4, celula: 150, menorLado: 20, lados: 24, fresta: 7, fundo: 9, cantoDaJanela: 14, cantoDaLuz: 8 },
  intermediaria: { corda: 0.9, giro: 22, reflexo: 1.8, celula: 110, menorLado: 10, lados: 48, fresta: 6, fundo: 10, cantoDaJanela: 34, cantoDaLuz: 22 },
  realista: { corda: 0.5, giro: 14, reflexo: 1, celula: 90, menorLado: 6, lados: 72, fresta: 4.5, fundo: 14, cantoDaJanela: 46, cantoDaLuz: 26 },
};
const FORA = 60;
const m2 = (a, b, t) => a + (b - a) * t;
const limitado = (t) => Math.min(1, Math.max(0, t));
const naReta = ([a, b], y) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);

/** `luzes` é a opção de farol de `farois.mjs` (A, B ou C), só na versão realista; sem ela sai o farol do primeiro desenho. */
export function carroCurvo(pedido, versao, { luzes = null } = {}) {
  const E = solidoDoCarro(parametrosDoCarro({ ...pedido, detalhe: 'detalhado' })).esqueleto;
  const { A } = E;
  const C = campoDoCarro(E, VERSOES[versao]);
  const W = ACABAMENTO[versao.startsWith('realista') ? 'realista' : versao];
  const V3 = versao.startsWith('realista');
  const LISAS = Boolean(VERSOES[versao].ladoInteiro);
  const linhasDasPortas = {};
  const V1 = versao === 'suavizada';
  const X = A.meiaLargura;
  const e = C.e;
  const corpos = [];
  const por = (nome, grupo, m, apoios = []) => corpos.push({ nome, grupo, m, apoios });
  const nosDois = (nome, grupo, m, apoios = []) => { por(`${nome}Esq`, grupo, m, apoios.map((a) => a.replace('*', 'Esq'))); por(`${nome}Dir`, grupo, espelhar(m), apoios.map((a) => a.replace('*', 'Dir'))); };
  const chapa = (material, campo) => ({ material, campo });
  const plano = (material, liso = 0) => ({ material, liso });

  /* ---------------------------------------------------------------- as chapas: a de fora e as recuadas */
  const malhas = new Map();
  const pele = (campo, limites, recuo, material, fino = 1) => {
    const chave = `${campo === C.cabine ? 'cabine' : campo === C.corpo ? 'corpo' : 'carro'} ${recuo} ${fino}`;
    if (!malhas.has(chave)) malhas.set(chave, embrulhar(campo, limites, { ...W, corda: W.corda * fino, giro: Math.min(30, W.giro * (fino > 1 ? 1.5 : 1)), reflexo: W.reflexo * fino, nivel: -recuo }));
    return solido(malhas.get(chave), chapa(material, campo));
  };
  let lataria = pele(C.carro, C.limites, 0, 'lataria');
  const RECUO_DO_VIDRO = V1 ? 5 : V3 ? 2.5 : 4;
  const FUNDO_DO_VIDRO = 22;
  const FUNDO_DA_LUZ = 30;
  const [vidroFora, vidroFundo] = [RECUO_DO_VIDRO, FUNDO_DO_VIDRO].map((r, k) => pele(C.cabine, C.limitesDaCabine, r, k ? 'borracha' : 'vidro', k ? 3 : 0.5));
  const fundoDaLuz = pele(C.corpo, C.limites, FUNDO_DA_LUZ, 'bolsao', 3);
  const peleDaLuz = (recuo, material) => pele(C.corpo, C.limites, recuo, material, 1.5);

  /* onde uma linha cai na chapa, vista de lado, de cima ou de ponta */
  const doLado = (y, z) => noCaminho(C.carro, [X + 80, y, z], [0, y, z]);
  const deCima = (x, z) => noCaminho(C.carro, [x, A.altura + 80, z], [x, A.ySoleira, z], 0, 160);
  const dePonta = (q) => (x, y) => { const z = q > 0 ? C.limites.z[1] : C.limites.z[0]; return noCaminho(C.corpo, [x, y, z], [x, y, q > 0 ? A.zD * 0.4 : A.zT * 0.4], 0, 160); };
  /* a fresta: um rasgo de largura constante que corre pela chapa, com a boca aberta 1 mm de cada lado na versão mais fina */
  const [w, h] = [W.fresta / 2, W.fundo];
  const perfilDaFresta = V3 ? [[-w, -h], [w, -h], [w, -1.6], [w + 1.8, 0.4], [w + 1.8, 12], [-w - 1.8, 12], [-w - 1.8, 0.4], [-w, -1.6]] : [[-w, -h], [w, -h], [w, 12], [-w, 12]];
  const PASSO = V1 ? 60 : V3 ? 14 : 24;
  const fresta = (pontos, fechado = false) => { const limpos = pontos.filter(Boolean); return limpos.length > 1 ? correr(limpos, C.carro, perfilDaFresta, plano('bolsao', 30), fechado) : null; };
  const frestas = [];
  const riscar = (...linhas) => frestas.push(...linhas.filter(Boolean));

  /* ---------------------------------------------------------------- os arcos das rodas */
  const larguraDoPneu = X - E.p.recuoDaRoda - A.meiaBitola;
  const xDoFundo = A.meiaBitola - larguraDoPneu - 60;
  const circulo = (raio, n) => Array.from({ length: n }, (_, i) => { const g = (2 * Math.PI * i) / n; return [raio * Math.cos(g), raio * Math.sin(g)]; });
  const vaos = [A.zD, A.zT].map((zc) => prisma('lado', circulo(A.raioDoArco, W.lados * 2).map(([a, b]) => [zc + a, A.R + b]), [xDoFundo, X + 90], plano('bolsao', 20)));
  const tiras = [];
  tiras.push(...vaos.flatMap(osDois));

  /* ---------------------------------------------------------------- vidros: o contorno do esqueleto na chapa da cabine */
  const JUNTA = V1 ? 6 : 9;
  const vidro = (nome, vista, contorno, faixa, raio) => {
    const recorte = prisma(vista, arredondar(contorno, raio, V1 ? 3 : 8), faixa, plano('borracha', 30));
    tiras.push(recorte.subtract(vidroFundo));
    return prisma(vista, arredondar(encolher(contorno, JUNTA), Math.max(4, raio - JUNTA), V1 ? 3 : 8), faixa, plano('vidro', 30)).intersect(vidroFora).subtract(vidroFundo);
  };
  const JANELA = { dianteira: 'janelaDianteira', traseira: 'janelaTraseira', fixa: 'janelaFixa' };
  /* a janela sobe da linha do ombro o bastante para a chapa do pé dela aparecer, e fecha antes da coluna */
  const janelas = Object.fromEntries(Object.entries(E.janelas).map(([k, pts]) => [k, limparContorno(pts.map(([z, y]) => [z, Math.max(y, A.yCintura + 10)]))]));
  /* o triângulo do retrovisor: a ponta da frente da janela, até a divisa em pé onde começa o vidro */
  const triangulo = VERSOES[versao].espelhoNaJanela && janelas.dianteira ? trianguloDoRetrovisor(janelas.dianteira, e) : null;
  if (V3) {
    /* a faixa de vidro inteira: um contorno só, com as colunas de porta em preto atrás dos vidros */
    for (const grupo of [['dianteira', 'traseira'], ['fixa']]) {
      const daqui = grupo.filter((k) => janelas[k]);
      if (!daqui.length) continue;
      const contorno = daqui.length > 1 ? uniaoDeJanelas(janelas.dianteira, janelas.traseira) : janelas[daqui[0]];
      const raio = W.cantoDaJanela;
      const faixa = [0.35 * X, X + 40];
      tiras.push(...osDois(prisma('lado', arredondar(contorno, raio, 8), faixa, plano('borracha', 30)).subtract(vidroFundo)));
      const dentro = prisma('lado', arredondar(encolher(contorno, JUNTA), raio - JUNTA, 8), faixa, plano('vidro', 30));
      let inteiro = dentro.intersect(vidroFora).subtract(vidroFundo);
      if (triangulo && daqui.includes('dianteira')) {
        const daDivisa = (z) => caixa([0, X + 40], [0, A.altura + 90], [z, 4000], plano('borracha', 30));
        nosDois('triangulo do retrovisor ', 'vidros', dentro.intersect(daDivisa(triangulo.zDivisa)).intersect(pele(C.cabine, C.limitesDaCabine, RECUO_DO_VIDRO, 'borracha', 0.5)).subtract(vidroFundo), ['lataria']);
        inteiro = inteiro.subtract(daDivisa(triangulo.zDivisa - 5));
      }
      const colunas = [];
      if (daqui.length > 1) {
        const [zA, zB] = [Math.min(...janelas.dianteira.map((p) => p[0])), Math.max(...janelas.traseira.map((p) => p[0]))];
        const coluna = caixa([0, X + 40], [A.yCintura - 40, A.altura], [zB, zA], plano('borracha', 30));
        /* a coluna de porta, em preto e rente ao vidro, com a fresta das duas portas no meio */
        const fenda = caixa([0, X + 40], [A.yCintura - 40, A.altura], [(zA + zB) / 2 - w, (zA + zB) / 2 + w], plano('borracha'));
        nosDois('coluna', 'vidros', dentro.intersect(coluna).intersect(pele(C.cabine, C.limitesDaCabine, RECUO_DO_VIDRO, 'borracha', 0.5)).subtract(vidroFundo).subtract(fenda.subtract(pele(C.cabine, C.limitesDaCabine, 12, 'borracha', 3))), ['lataria']);
        colunas.push(caixa([0, X + 40], [A.yCintura - 40, A.altura], [zB - 5, zA + 5], plano('vidro')));
        const vidros = inteiro.subtract(unir(colunas));
        const naFrente = caixa([0, X + 40], [0, A.altura + 90], [(zA + zB) / 2, 4000], plano('vidro'));
        nosDois('janelaDianteira', 'vidros', vidros.intersect(naFrente), ['lataria']);
        nosDois('janelaTraseira', 'vidros', vidros.subtract(naFrente), ['lataria']);
      } else nosDois(JANELA[daqui[0]], 'vidros', inteiro, ['lataria']);
    }
  } else for (const [k, pts] of Object.entries(janelas)) {
    const antes = tiras.length;
    nosDois(JANELA[k], 'vidros', vidro(JANELA[k], 'lado', pts, [0.35 * X, X + 40], W.cantoDaJanela), ['lataria']);
    tiras.push(espelhar(tiras[antes]));
  }
  /* o para-brisa e o vidro de trás, de ponta: os lados seguem as colunas e o pé, a coroa do capô e da tampa */
  const daColuna = V1 ? 62 * e : 58 * e;
  const yTopo = Math.min(E.yTopoDasJanelas + 28, A.altura - 62);
  const pesDosVidros = {};
  for (const [nome, baixo, alto, q] of [['paraBrisa', E.basePB, E.topoD, 1], ['vidroTraseiro', E.baseTampa, E.topoT, -1]]) {
    const zEm = (y) => naReta([baixo, alto], y);
    /* a altura do pé em cada x: onde o vidro encontra a chapa, mais a folga da junta */
    const xPe = C.ladoDaCabine(baixo[1] + 40, zEm(baixo[1] + 40)) - daColuna;
    const peEm = (s) => { let [a, b] = [baixo[1] - 160, baixo[1] + 260]; const naCabine = (y) => noCaminho(C.cabine, [s, y, q * 5000], [s, y, 0], 0, 400); for (let i = 0; i < 24; i += 1) { const y = (a + b) / 2; const p = naCabine(y); if (p && C.corpo(...p) > 0) b = y; else a = y; } return b; };
    const folga = V1 ? 30 : 22;
    const curvaDoPe = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((t) => [t * xPe, peEm(Math.abs(t) * xPe) + folga]);
    pesDosVidros[nome] = { xPe, peEm };
    const yPe = curvaDoPe[0][1];
    const lado = [0.33, 0.66, 1].map((t) => { const y = m2(yPe, yTopo, t); return [C.ladoDaCabine(y, zEm(y)) - daColuna - (V1 ? 0 : 8 * e * t), y]; });
    const contorno = [...curvaDoPe, ...lado, ...lado.map(([x, y]) => [-x, y]).reverse()];
    const raios = contorno.map((_, i) => (i === 0 || i === 8 ? W.cantoDaJanela * 0.8 : i === 11 || i === 12 ? W.cantoDaJanela * 1.3 : 0));
    const zs = q > 0 ? [zEm(yTopo) - 330, 4000] : [-4000, zEm(yTopo) + 330];
    const forma = (enc, tag) => prisma('frente', arredondarPor(enc ? encolher(contorno, enc) : contorno, raios.map((r) => Math.max(0, r - enc)), V1 ? 3 : 8), zs, tag);
    tiras.push(forma(0, plano('borracha', 30)).subtract(vidroFundo));
    por(nome, 'vidros', forma(JUNTA, plano('vidro', 30)).intersect(vidroFora).subtract(vidroFundo), ['lataria']);
  }

  /* ---------------------------------------------------------------- luzes, grade e entrada de ar: fatias da chapa recuada */
  const lente = peleDaLuz(V1 ? 8 : 4, 'farol');
  const rente = peleDaLuz(V3 ? 1.5 : 1, 'grade');
  const naChapa = (sol, molde) => molde.intersect(sol).subtract(fundoDaLuz);
  const lentes = { farol: lente, lanterna: peleDaLuz(V1 ? 8 : 4, 'lanterna') };
  /* as linhas que cercam as luzes: a do capô, a da tampa e as duas do para-choque */
  const daLuz = (luz) => luz.pecas.find((p) => !p.centro);
  const yDoCapo = m2(E.luzes.frente.pecas[0].y[1], E.luzes.frente.yAte, V1 ? 0.4 : 0.52);
  const yDaCapa = [daLuz(E.luzes.frente).y[0] - 16, E.paraChoques.traseiro.yAte + 26];
  const voltasDasLentes = [];
  if (luzes) {
    const novas = luzesDaRealista(luzes, { E, C, yCapo: yDoCapo, yParaChoque: yDaCapa[0], yTampa: daLuz(E.luzes.traseira).y[1] + 24, yDeTras: yDaCapa[1] });
    for (const [lado, grupo] of [['frente', 'faróis e grade'], ['traseira', 'lanternas']]) {
      const { abertura, corpos: pecas, volta } = novas[lado];
      tiras.push(...osDois(abertura));
      voltasDasLentes.push([lado, volta]);
      for (const [nome, m] of pecas) nosDois(nome, grupo, m);
    }
  } else for (const luz of [E.luzes.frente, E.luzes.traseira]) {
    const q = luz.sentido;
    const { nome, x, y, dobra } = luz.pecas.find((p) => !p.centro);
    const [grupo, alt] = [q > 0 ? 'faróis e grade' : 'lanternas', y[1] - y[0]];
    /* o contorno de ponta: a peça do esqueleto, e nas versões curvas a de dentro mais baixa que a de fora */
    const pts = V1 ? [[x[0], y[0]], [X + FORA, y[0]], [X + FORA, y[1]], [x[0], y[1]]]
      : [[x[0] + alt * 0.12, y[0] + alt * 0.12], [X + FORA, y[0] + alt * 0.12], [X + FORA, y[1] + alt * 0.14], [x[0], y[1] - alt * 0.04]];
    const raios = pts.map((_, i) => (i === 0 || i === pts.length - 1 ? W.cantoDaLuz * (i && !V1 ? 1 : V1 ? 1 : 2.4) : 0));
    /* o fim na lateral: um corte em pé, deitado nas versões curvas */
    const deita = V1 ? 0 : 0.42;
    const zFim = (yy) => dobra.z + q * deita * (y[1] - yy) * 1 - q * (V1 ? 0 : 22);
    const longe = q * 4000;
    const molde = (enc, material) => {
      const deFrente = prisma('frente', arredondarPor(enc ? encolher(pts, enc) : pts, raios.map((r) => Math.max(3, r - enc)), V1 ? 2 : 6), q > 0 ? [0, 4000] : [-4000, 0], plano(material, 30));
      const [y0, y1] = [y[0] - 60, y[1] + 60];
      const doLadoDele = prisma('lado', [[zFim(y0) + q * enc, y0], [longe, y0], [longe, y1], [zFim(y1) + q * enc, y1]], [0, X + 80], plano(material, 30));
      return deFrente.intersect(doLadoDele);
    };
    const inteiro = molde(0, 'bolsao');
    tiras.push(...osDois(inteiro.subtract(fundoDaLuz)));
    const aro = V3 ? 5 : V1 ? 12 : 9;
    const dentro = molde(aro, 'grade');
    nosDois(`moldura do ${nome}`, grupo, naChapa(rente, molde(0, 'grade').subtract(dentro)), ['lataria']);
    if (!V3) { nosDois(nome, grupo, naChapa(lentes[nome], molde(aro, nome)), ['lataria']); continue; }
    /* a luz da versão realista: a lente recuada sobre a caixa escura, com os blocos ópticos em relevo e a tira de luz no alto ou no pé */
    const caixaEscura = peleDaLuz(12, 'bolsao');
    const total = molde(aro, 'bolsao');
    const faixaEm = (a, b) => caixa([0, X + 80], [m2(y[0], y[1], a), m2(y[0], y[1], b)], q > 0 ? [0, 4000] : [-4000, 0], plano(nome, 30));
    const folgado = molde(aro + 5, nome);
    if (q > 0) {
      /* a tira de luz no alto, que desce no canto de dentro, e dois blocos retos com um vão entre eles */
      const dentroX = m2(x[0], X, 0.045);
      const tira = folgado.intersect(faixaEm(0.84, 1.3).add(caixa([0, dentroX + 9], [y[0] - 40, y[1] + 40], [0, 4000], plano('farol', 30))));
      const [larg, vao0] = [m2(0, X - x[0], 0.24), 13];
      const blocos = [0, 1].map((k) => { const xa = dentroX + 24 + k * (larg + vao0); const [ya, yb] = [m2(y[0], y[1], 0.27), m2(y[0], y[1], 0.71)]; return prisma('frente', arredondar([[xa + 8, ya], [xa + larg, ya], [xa + larg, yb], [xa, yb]], 9, 5), [0, 4000], plano('farol', 30)); });
      const pecas = unir([tira, ...blocos.map((o) => o.intersect(folgado))]);
      nosDois('farol', grupo, naChapa(lente, pecas), ['lataria', 'caixa do farol*']);
      nosDois('caixa do farol', grupo, naChapa(caixaEscura, total).subtract(pecas), ['lataria']);
    } else {
      const re = folgado.intersect(caixa([0, m2(x[0], X, 0.3)], [m2(y[0], y[1], 0.12), m2(y[0], y[1], 0.42)], [-4000, 0], plano('farol', 30)));
      const vermelha = folgado.subtract(re.add(faixaEm(0.46, 0.5)).add(caixa([0, m2(x[0], X, 0.33)], [m2(y[0], y[1], 0), m2(y[0], y[1], 0.46)], [-4000, 0], plano('lanterna', 30))));
      nosDois('lanterna', grupo, naChapa(lentes.lanterna, vermelha), ['lataria']);
      nosDois('luz de ré', grupo, naChapa(lente, re), ['lataria']);
      nosDois('caixa da lanterna', grupo, naChapa(caixaEscura, total).subtract(unir([vermelha, re])), ['lataria']);
    }
  }
  /* o quanto a chapa recua do meio até um x: a barra fica atrás disso, e de lado não passa do contorno da ponta */
  const recuoAte = (L, y) => Math.abs(dePonta(1)(0, y)[2] - dePonta(1)(L, y)[2]);
  const fundoFundo = V3 ? pele(C.corpo, C.limites, 96, 'bolsao', 3) : fundoDaLuz;
  const barras = (molde, [y0, y1], quantas, altura, sol, nome, grupo) => {
    const vao = (y1 - y0 - quantas * altura) / (quantas + 1);
    for (let k = 0; k < quantas; k += 1) { const y = y0 + vao + k * (altura + vao); por(`barra ${k + 1} ${nome}`, grupo, molde.intersect(caixa([-X, X], [y, y + altura], [0, 4000], plano('aro', 30))).intersect(sol).subtract(fundoFundo), ['lataria']); }
  };
  {
    const { x, y } = E.luzes.frente.pecas.find((p) => p.centro);
    const alt = y[1] - y[0];
    /* com os faróis novos a grade vai da linha do para-choque à do capô, e o lado dela é paralelo ao do farol */
    const [gb, ga] = [yDaCapa[0] + 13, yDoCapo - 13];
    const lado = { A: [0.17, 0], B: [-0.1, 0], C: [0, 0] }[luzes];
    const g = daLuz(E.luzes.frente).x[0] - 24 * e;
    const novo = luzes && [[-g - lado[0] * (ga - gb), gb], [g + lado[0] * (ga - gb), gb], [g, m2(gb, ga, 0.95)], [-g, m2(gb, ga, 0.95)]];
    const pts = novo ? novo : V1 ? [[x[0], y[0]], [x[1], y[0]], [x[1], y[1]], [x[0], y[1]]] : [[x[0] + alt * 0.45, y[0] - alt * (V3 ? 0.16 : 0.05)], [x[1] - alt * 0.45, y[0] - alt * (V3 ? 0.16 : 0.05)], [x[1] - (V3 ? 0 : 6), y[1] - alt * 0.06], [x[0] + (V3 ? 0 : 6), y[1] - alt * 0.06]];
    const molde = (enc, mat) => prisma('frente', arredondar(enc ? encolher(pts, enc) : pts, Math.max(3, W.cantoDaLuz - enc), V1 ? 2 : 6), [A.zD * 0.5, 4000], plano(mat, 30));
    tiras.push(molde(0, 'bolsao').subtract(fundoFundo));
    const aro = V3 ? 9 : 12;
    por('moldura da grade', 'faróis e grade', naChapa(V3 ? peleDaLuz(-2.5, 'aro') : rente, molde(0, 'grade').subtract(molde(aro, 'grade'))), ['lataria']);
    barras(molde(aro, 'aro'), [pts[0][1] + aro, pts[2][1] - aro], V3 ? Math.round((pts[2][1] - pts[0][1]) / 22) : 3, V3 ? 7 : 13, peleDaLuz(V3 ? 8 + recuoAte(pts[2][0], pts[2][1]) : 7, V3 ? 'grade' : 'aro'), 'da grade', 'faróis e grade');
  }

  /* ---------------------------------------------------------------- para-choques, a entrada de ar e as placas */
  const pcs = E.paraChoques;
  const daPonta = { frente: dePonta(1), atras: dePonta(-1) };
  const paraChoques = {};
  if (!V3) {
    for (const [nome, qual] of [['paraChoqueDianteiro', 'dianteiro'], ['paraChoqueTraseiro', 'traseiro']]) {
      const pc = pcs[qual];
      const f = C.paraChoque(qual);
      const q = Math.sign(pc.zAte);
      const z = [pc.zDe - q * 170, pc.zAte + q * 40].sort((a, b) => a - b);
      const barra = solido(embrulhar(f, { x: X + 20, y: [pc.yDe - 20, pc.yAte + 20], z }, { ...W, celula: W.celula * 0.6, corda: W.corda * 0.7, reflexo: W.reflexo * 1.5, alisar: 3 }), chapa('paraChoque', f));
      paraChoques[nome] = barra.intersect(caixa([-X - 60, X + 60], [0, 2000], [pc.zDe, pc.zDe + q * 2000].sort((a, b) => a - b), plano('paraChoque')));
    }
  }
  {
    const pc = pcs.dianteiro;
    const largura = E.luzes.frente.pecas.find((p) => p.centro).x[1];
    const [pe, alto] = E.linhaFrente;
    const ys = V3 ? [pe[1] + 34, pc.yDe + 2] : [pe[1] + (V1 ? 28 : 30), alto[1] - 24];
    const L = V3 ? largura * 1.12 : largura;
    const pts = V1 ? [[-L, ys[0]], [L, ys[0]], [L, ys[1]], [-L, ys[1]]] : [[-L, ys[0]], [L, ys[0]], [L * 0.9, ys[1]], [-L * 0.9, ys[1]]];
    const forma = (enc, mat) => prisma('frente', arredondar(enc ? encolher(pts, enc) : pts, Math.max(3, W.cantoDaLuz * 0.8 - enc), V1 ? 2 : 6), [A.zD * 0.5, 4000], plano(mat, 30));
    tiras.push(forma(0, 'bolsao').subtract(fundoFundo));
    por('moldura da entrada de ar', 'entrada de ar', naChapa(rente, forma(0, 'grade').subtract(forma(8, 'grade'))), ['lataria']);
    barras(forma(8, 'grade'), [ys[0] + 8, ys[1] - 8], 2, V3 ? 8 : 11, peleDaLuz(V3 ? 8 + recuoAte(L, ys[0]) : 9, 'grade'), 'da entrada de ar', 'entrada de ar');
  }

  /* ---------------------------------------------------------------- frestas de porta, capô e tampa */
  for (const [nome, pts] of Object.entries(E.portas)) {
    const janela = janelas[nome === 'dianteira' ? 'dianteira' : 'traseira'];
    const yJ = Math.max(...(janela ?? pts).map((p) => p[1]));
    /* em volta da janela a linha da porta fica à mesma distância dela, para não cair na coluna */
    const DO_VIDRO = 21 * Math.max(1, e);
    const ultimaPorta = nome === 'traseira' || !E.portas.traseira;
    const contorno = limparContorno(pts).map(([z, y]) => {
      if (y < A.yCintura || !janela) return [z, y];
      const doVidro = [Math.min(...janela.map((p) => p[0])), Math.max(...janela.map((p) => p[0]))];
      const naBorda = (yy, lado) => { const zs = cortesNaAltura(janela, Math.min(yJ - 1, Math.max(Math.min(...janela.map((p) => p[1])) + 1, yy))); return lado > 0 ? Math.max(...zs) : Math.min(...zs); };
      const yy = Math.min(y, yJ + DO_VIDRO);
      if (z > (doVidro[0] + doVidro[1]) / 2 && nome === 'dianteira') return [naBorda(yy, 1) + DO_VIDRO, yy];
      if (z < (doVidro[0] + doVidro[1]) / 2 && ultimaPorta) return [Math.min(z, naBorda(yy, -1) - DO_VIDRO), yy];
      return [z, yy];
    });
    const raio = V1 ? 0 : contorno.map(([, y]) => (y > yJ ? 40 : y < A.ySoleira + 90 ? 46 : 400));
    const lisa = LISAS && (nome === 'dianteira' || E.portas.traseira) && janela && linhaDaPorta(nome, pts, janela, yJ + DO_VIDRO, DO_VIDRO, A);
    const linha = lisa ? lisa : arredondarPor(limparContorno(contorno), Array.isArray(raio) ? raio.slice(0, limparContorno(contorno).length) : contorno.map(() => 0), 7);
    const caminho = repartir(linha, PASSO, true).map(([z, y]) => doLado(y, z));
    linhasDasPortas[nome] = caminho.filter(Boolean);
    if (caminho.every(Boolean)) riscar(...osDois(fresta(caminho, true)));
    else { const bons = caminho.filter(Boolean); console.error(`${versao}: ${caminho.length - bons.length} pontos da porta ${nome} fora da chapa`); riscar(...osDois(fresta(bons, true))); }
  }
  {
    /* o capô: do pé do para-brisa ao nariz, por dentro da crista, e de través acima das luzes */
    const luz = E.luzes.frente;
    const yVolta = yDoCapo;
    const { peEm, xPe } = pesDosVidros.paraBrisa;
    const zDoPe = (s) => noCaminho(C.cabine, [s, peEm(s), 5000], [s, peEm(s), 0], 0, 400)[2];
    const xCapo = (z) => m2(xPe - 14 * e, luz.pecas.find((p) => !p.centro).x[0] + (X - luz.pecas.find((p) => !p.centro).x[0]) * 0.52, Math.min(1, Math.max(0, (z - E.basePB[0]) / (luz.zFace - E.basePB[0]))) ** 1.4);
    const linha = [];
    const z0 = zDoPe(Math.min(xPe, xCapo(E.basePB[0]))) + 34;
    let ultimo = null;
    for (let z = z0; z < luz.zFace + 60; z += Math.min(PASSO, 20)) { const p = deCima(xCapo(z), z); if (!p || p[1] < yVolta + 14) break; linha.push(p); ultimo = p; }
    /* do alto do nariz a linha desce de ponta e vira, com o canto redondo, para a volta de través */
    const volta = arredondarAberto([[ultimo[0], ultimo[1] - 6], [ultimo[0], yVolta], [0, yVolta]], V1 ? 0 : 34);
    const meia = [...linha, ...repartir(volta, Math.min(PASSO, 20)).map(([x, y]) => daPonta.frente(x, y))].filter(Boolean);
    riscar(fresta([...meia, ...meia.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]));
    /* de través no pé do para-brisa, à mesma distância dele */
    const xA = linha[0][0];
    const n = Math.ceil((2 * xA) / PASSO);
    riscar(fresta(Array.from({ length: n + 1 }, (_, i) => { const x = m2(-xA - w, xA + w, i / n); return deCima(x, zDoPe(Math.min(Math.abs(x), xPe)) + 34); })));
  }
  const xLuzDeTras = E.luzes.traseira.pecas[0].x[0];
  const yAltoDeTras = E.luzes.traseira.pecas[0].y[1];
  {
    const luz = E.luzes.traseira;
    const xDentro = xLuzDeTras - 40;
    const { peEm, xPe } = pesDosVidros.vidroTraseiro;
    const zDoPe = (s) => noCaminho(C.cabine, [s, peEm(s), -5000], [s, peEm(s), 0], 0, 400)[2];
    const yFim = V3 ? yDaCapa[1] : pcs.traseiro.yAte - 10;
    const desce = (x, de, ate) => { const l = []; for (let y = de; y > ate; y -= Math.min(PASSO, 24)) l.push(daPonta.atras(x, y)); l.push(daPonta.atras(x, ate)); return l; };
    if (C.semTampa) {
      /* a porta de trás leva o vidro: a linha desce ao lado dele, passa por dentro da lanterna e fecha no para-choque */
      const linha = [];
      for (let y = yTopo + 26; y > luz.yAte; y -= Math.min(PASSO, 24)) { const s = C.ladoDaCabine(y, E.baseTampa[0]) - 30 * e; const p = noCaminho(C.carro, [s, y, -5000], [s, y, 0], 0, 400); if (p) linha.push(p); }
      riscar(...osDois(fresta([...linha, ...desce(xDentro, luz.pecas[0].y[1] + 30, yFim)])));
    } else {
      const xB = (z) => Math.min(xPe + 34 * e, X - 95 * e) - 0 * z;
      const linha = [];
      const z0 = zDoPe(xPe) - 30;
      let ultimo = null;
      for (let z = z0; z > luz.zFace - 60; z -= Math.min(PASSO, 20)) { const p = deCima(xB(z), z); if (!p || p[1] < yAltoDeTras + 46) break; linha.push(p); ultimo = p; }
      const yV = yAltoDeTras + (V1 ? 26 : 24);
      const contorno = arredondarAberto([[ultimo[0], ultimo[1] - 6], [ultimo[0], yV], [xDentro, yV], [xDentro, yFim]], V1 ? 0 : 30);
      linha.push(...repartir(contorno, Math.min(PASSO, 20)).map(([x, y]) => daPonta.atras(x, y)));
      riscar(...osDois(fresta(linha)));
      const n2 = Math.ceil((2 * linha[0][0]) / PASSO);
      riscar(fresta(Array.from({ length: n2 + 1 }, (_, i) => { const x = m2(-linha[0][0] - w, linha[0][0] + w, i / n2); return deCima(x, zDoPe(Math.min(Math.abs(x), xPe)) - 30); })));
    }
    if (V3) {
      /* a capa do para-choque: a linha dá a volta na ponta, de arco a arco, embaixo das luzes */
      for (const [q, zc, y] of [[1, A.zD, yDaCapa[0]], [-1, A.zT, yFim]]) {
        const zCentro = zc;
        const volta = (g) => noCaminho(C.corpo, [2600 * Math.sin(g), y, zCentro + q * 2600 * Math.cos(g)], [0, y, zCentro], 0, 200);
        const l = [];
        for (let g = -Math.PI / 2; g <= Math.PI / 2; g += PASSO / 900) { const p = volta(g); if (p && Math.hypot(p[2] - zc, y - A.R) > A.raioDoArco - 8) l.push(p); }
        riscar(fresta(l));
      }
    }
  }

  /* ---------------------------------------------------------------- a lataria: os recortes de uma vez */
  lataria = lataria.subtract(unir([...tiras, ...frestas]));
  if (!V1) {
    /* a borda do arco: a chapa virada para dentro, um cordão fino que corre rente a ela */
    const r = V3 ? 5 : 6;
    for (const zc of [A.zD, A.zT]) {
      const linha = [];
      for (let g = -0.42; g <= Math.PI + 0.42; g += V3 ? 0.035 : 0.07) { const [z, y] = [zc + (A.raioDoArco + 1) * Math.cos(g), A.R + (A.raioDoArco + 1) * Math.sin(g)]; const p = doLado(y, z); if (p && y > A.ySoleira + 20 && p[0] > 0.8 * X) linha.push(p); }
      const cordao = correr(linha, C.corpo, circulo(r, V3 ? 10 : 6).map(([a, b]) => [a, b - r + (V3 ? 1.6 : 1.2)]), { material: 'lataria', liso: 60 });
      lataria = lataria.add(unir(osDois(cordao)).intersect(caixa([-X, X], [0, A.altura], [-6000, 6000], plano('lataria'))));
    }
  }
  const semLataria = (m) => m.subtract(lataria);

  /* ---------------------------------------------------------------- maçanetas */
  for (const [nome, pts] of Object.entries(E.portas)) {
    const y = Math.min(yAltoDeTras - 14, C.yLinha(0) - 42);
    const zs = cortesNaAltura(limparContorno(pts), y);
    const meio = (Math.min(...pts.map((p) => p[0])) + Math.max(...pts.map((p) => p[0]))) / 2;
    const zTras = Math.max(...zs.filter((z) => z < meio));
    const z0 = zTras + 42;
    const L = 165;
    const [a, b] = [doLado(y, z0), doLado(y, z0 + L)];
    /* a concha na chapa, atrás do meio da barra */
    const c = doLado(y, z0 + L * 0.5);
    const concha = V1 ? caixa([c[0] - 12, c[0] + 40], [y - 21, y + 21], [z0 + 22, z0 + L - 22], plano('bolsao')) : elipsoide([c[0] + 3, y - 2, c[2]], [V3 ? 25 : 23, 27, 62], V3 ? 36 : 24, plano('lataria', 50));
    lataria = lataria.subtract(unir(osDois(concha)));
    /* a barra arqueada: afina nas pontas e se afasta da chapa no meio */
    const n = normal(C.carro, c);
    const quantas = V1 ? 1 : 14;
    const secoes = Array.from({ length: quantas + 1 }, (_, i) => {
      const u = i / quantas;
      const p = a.map((v, k) => m2(v, b[k], u));
      const cheia = V1 ? 1 : Math.min(1, Math.sqrt(1 - (2 * u - 1) ** 8) + 0.12);
      const [alta, grossa, fora] = V1 ? [11, 8, 6] : [12 * cheia, 6 * cheia, 8 + 7 * (1 - (2 * u - 1) ** 2)];
      return (V1 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : circulo(1, 16)).map(([q, r]) => [p[0] + n[0] * (fora + r * grossa), p[1] + q * alta + n[1] * (fora + r * grossa), p[2]]);
    });
    /* a barra não passa da largura do carro: o que passaria entra na concha */
    const passa = Math.max(0, ...secoes.flat().map((q) => q[0] - (X - 0.5)));
    for (const q of secoes.flat()) q[0] -= passa;
    const pes = [z0 + 9, z0 + L - 9].map((z) => { const p = doLado(y, z); return porSecoes([-30, 10 - passa].map((d) => circulo(8, 12).map(([q, r]) => [p[0] + d, y + q, z + r])), plano(V3 ? 'lataria' : 'paraChoque', 40)); });
    nosDois(`macaneta ${nome} `, 'maçanetas', semLataria(unir([porSecoes(secoes, plano(V3 ? 'lataria' : 'paraChoque', V1 ? 0 : 50)), ...pes])), ['lataria']);
  }

  /* ---------------------------------------------------------------- retrovisores: a casca arredondada, o espelho e o pé no canto da janela */
  {
    const zJ = Math.max(...janelas.dianteira.filter(([, y]) => y < A.yCintura + 40).map((p) => p[0]));
    const yB = E.corpo.at(-1)[1];
    const meia = triangulo ? [92 * e, 62 * e, 66 * e] : [92, 62, 66];
    const noVidro = (y, z) => noCaminho(C.cabine, [X + 80, y, z], [0, y, z], -RECUO_DO_VIDRO)[0];
    /* no triângulo, a casca fica rente à base da janela e a 45 mm do vidro, no meio da altura dela */
    const yCasca = triangulo && triangulo.yBase + 12 * e + meia[1];
    const [cx, cy, cz] = triangulo ? [noVidro(yCasca, triangulo.pe[0]) + 45 * e + meia[0], yCasca, triangulo.pe[0]] : [X + 82, yB + 88, zJ - 66];
    const forma = V1 ? 6 : 3;
    /* a casca cheia, mais larga em cima e fina para a frente */
    const casca = (x, y, z) => { const t = (z - cz) / meia[2]; const afina = 1 - 0.2 * Math.max(0, t) ** 2; const [a, b, c] = [(x - cx) / (meia[0] * afina), (y - cy + 5 * t) / (meia[1] * afina), t]; const r = (Math.abs(a) ** forma + Math.abs(b) ** forma + Math.abs(c) ** (V1 ? 6 : 2.4)) ** (1 / forma); return (r - 1) * 60; };
    const cheia = solido(embrulharBola(casca, [cx, cy, cz], 1.5 * meia[0], V1 ? 3 : triangulo ? 20 : V3 ? 14 : 8), V1 ? plano('lataria', 25) : chapa('lataria', casca));
    const zE = cz - meia[2] * 0.42;
    const corte = caixa([cx - 200, cx + 200], [cy - 200, cy + 200], [cz - 400, zE], plano('grade'));
    const oval = (enc) => { const pts = []; for (let i = 0; i < (V1 ? 12 : 40); i += 1) { const g = (2 * Math.PI * i) / (V1 ? 12 : 40); let [a, b] = [0, 200]; for (let k = 0; k < 30; k += 1) { const m = (a + b) / 2; if (casca(cx + m * Math.cos(g), cy + m * Math.sin(g), zE) < 0) a = m; else b = m; } pts.push([cx + (a - enc) * Math.cos(g), cy + (a - enc) * Math.sin(g)]); } return pts; };
    const cava = prisma('frente', oval(7), [zE - 20, zE + 12], plano('grade', 30));
    const casco = cheia.subtract(corte).subtract(cava);
    if (triangulo) {
      /* o pé: do meio do triângulo até dentro da casca, curto e grosso, mais largo na raiz */
      const { pe: [zP, yP], raizDoPe } = triangulo;
      const xP = noVidro(yP, zP);
      const [xFim, yFim] = [cx - 0.5 * meia[0], cy - 0.3 * meia[1]];
      const secao = (x, y, z, a, b) => circulo(1, 40).map(([p, q]) => { const r = (Math.abs(p) ** 3 + Math.abs(q) ** 3) ** (-1 / 3); return [x, y + q * r * b, z + p * r * a]; });
      const haste = porSecoes(Array.from({ length: 13 }, (_, i) => { const t = i / 12; const s = t * t * (3 - 2 * t); const meio = (raizDoPe / 1.13) * (0.74 + 0.26 * (1 - t) ** 4); return secao(m2(xP - 10, xFim, t), m2(yP, yFim, s), zP + 10 * e * s, meio, meio); }), plano('paraChoque', 50));
      const tri = corpos.find((c) => c.nome === 'triangulo do retrovisor Esq').m;
      nosDois('retrovisor', 'retrovisores', casco, []);
      nosDois('pe do retrovisor', 'retrovisores', haste.subtract(cheia).subtract(tri), ['triangulo do retrovisor *', 'retrovisor*']);
      nosDois('espelho', 'retrovisores', prisma('frente', oval(7), [zE + 5, zE + 12], plano('espelho', 30)), ['retrovisor*']);
    } else {
    const p = [doLado(yB - 12, zJ - 34)[0], yB - 12, zJ - 34];
    const secoes = [[p[0] - 26, yB - 22, 15, 30], [p[0] + 14, yB - 2, 13, 27], [X + 20, cy - meia[1] * 0.72, 12, 25], [X + 48, cy - meia[1] * 0.3, 12, 25]].map(([x, y, ry, rz], i) => circulo(1, V1 ? 8 : 20).map(([a, b]) => [x - (i > 1 ? 0.55 : 0.2) * b * ry, y + b * ry * (i > 1 ? 0.6 : 1), zJ - 44 + a * rz]));
    nosDois('retrovisor', 'retrovisores', casco, []);
    nosDois('pe do retrovisor', 'retrovisores', semLataria(porSecoes(secoes, plano('paraChoque', V1 ? 0 : 60))).subtract(cheia).subtract(unir(corpos.filter((c) => c.nome === 'janelaDianteiraEsq').map((c) => c.m))), ['lataria', 'retrovisor*']);
    nosDois('espelho', 'retrovisores', prisma('frente', oval(7), [zE + 5, zE + 12], plano('espelho', 30)), ['retrovisor*']);
    }
  }

  /* ---------------------------------------------------------------- limpadores: a palheta corre sobre o vidro e o braço nasce no pé dele */
  {
    const noVidro = (x, y) => noCaminho(C.cabine, [x, y, 5000], [x, y, 0], -RECUO_DO_VIDRO, 400);
    const { peEm, xPe } = pesDosVidros.paraBrisa;
    for (const [k, x0, x1, xBraco] of [[1, 60, xPe * 0.86, xPe * 0.62], [2, -xPe * 0.72, -30, -xPe * 0.18]]) {
      const n = V1 ? 6 : 24;
      const sobe = 46;
      const linha = Array.from({ length: n + 1 }, (_, i) => { const x = m2(x0, x1, i / n); return noVidro(x, peEm(Math.abs(x)) + sobe - 10 * Math.sin((Math.PI * i) / n)); });
      const meio = linha[Math.round(n * 0.45)];
      const braco = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; const x = m2(xBraco, meio[0], t); return noVidro(x, m2(peEm(Math.abs(xBraco)) + 26, meio[1] + 2, t)); });
      const secao = (l, a, b) => [[-l, a], [l, a], [l * 0.6, b], [-l * 0.6, b]];
      por(`limpador ${k}`, 'limpadores', unir([correr(linha, C.cabine, secao(5, 0, 11), plano('grade', 30)), correr(braco, C.cabine, secao(8, 0, 15), plano('grade', 30))]).subtract(lataria), ['paraBrisa']);
    }
  }

  /* ---------------------------------------------------------------- placas, na cava rasa de cada ponta */
  {
    const [mx, chapaDaPlaca] = [200, 5];
    const cavar = (q, y, my) => {
      const f = !V3 && q > 0 ? C.paraChoque('dianteiro') : C.corpo;
      const zEm = (x, yy) => noCaminho(f, [x, yy, q * 5000], [x, yy, 0], 0, 500)?.[2];
      const cantos = [[mx + 6, y - my - 4], [mx + 6, y + my + 4]].map(([x, yy]) => q * zEm(x, yy));
      const fundo = Math.min(...cantos) - 3;
      const ret = (d) => arredondar([[-mx - d, y - my - d], [mx + d, y - my - d], [mx + d, y + my + d], [-mx - d, y + my + d]], V1 ? 0 : 8 + d, 4);
      const zs = (a, b) => [q * a, q * b].sort((s, t) => s - t);
      return { cava: prisma('frente', ret(6), zs(fundo, 6000), plano(V3 || q < 0 ? 'lataria' : 'paraChoque', 30)), placa: prisma('frente', ret(0), zs(fundo, fundo + chapaDaPlaca), plano('placa', 30)) };
    };
    const pc = pcs.dianteiro;
    const [yF, hF] = [(pc.yDe + pc.yAte) / 2 + (V3 ? 8 : 0), Math.min(46, (pc.yAte - pc.yDe) / 2 - 19)];
    const daFrente = cavar(1, yF, hF);
    if (V3) lataria = lataria.subtract(daFrente.cava); else paraChoques.paraChoqueDianteiro = paraChoques.paraChoqueDianteiro.subtract(daFrente.cava);
    por('placa da frente', 'placas', daFrente.placa, [V3 ? 'lataria' : 'paraChoqueDianteiro']);
    const yL = E.luzes.traseira.pecas[0].y;
    const deTras = cavar(-1, (yL[0] + yL[1]) / 2, Math.min(62, (yL[1] - yL[0]) / 2 - 8));
    lataria = lataria.subtract(deTras.cava);
    por('placa de tras', 'placas', deTras.placa, ['lataria']);
  }
  for (const [nome, m] of Object.entries(paraChoques)) por(nome, 'para-choques', m.subtract(unir(vaos.flatMap(osDois))).subtract(lataria.add(fundoDaLuz)), ['lataria']);

  /* ---------------------------------------------------------------- escapamento: o tubo sob o fundo de trás e o suporte dele */
  {
    const [zPe, yFundo] = E.linhaTraseira.at(-1);
    const r = 27;
    const y = yFundo - r - 6;
    const x = xLuzDeTras - 40;
    const n = V1 ? 12 : 32;
    const z0 = Math.max(E.paraChoques.traseiro.zAte + 14, zPe - 60);
    if (V3) {
      /* a ponteira curta: sai rente à capa do para-choque, anda pouco e sobe até o fundo, que a segura */
      const embaixo = (z) => noCaminho(C.corpo, [x, 0, z], [x, 900, z], 0, 400)?.[1];
      const zFim = noCaminho(C.corpo, [x, yFundo + 26, -5000], [x, yFundo + 26, 0], 0, 600)[2] + 22;
      const yT = embaixo(zFim + 90) - r - 9;
      const eixo = [[yT, zFim], [yT, zFim + 34], [yT, zFim + 62], [yT + 6, zFim + 80], [yT + 20, zFim + 96], [yT + 62, zFim + 118], [yT + 110, zFim + 143]];
      const secoes = eixo.map(([yy, z], i) => { const [a, b] = [eixo[Math.max(0, i - 1)], eixo[Math.min(eixo.length - 1, i + 1)]]; const g = i < 2 ? 0 : Math.atan2(b[0] - a[0], b[1] - a[1]); return circulo(r, n).map(([p, s]) => [x + p, yy + s * Math.cos(g), z - s * Math.sin(g)]); });
      const furo = porSecoes([-10, 46].map((d) => circulo(r - 4, n).map(([p, s]) => [x + p, yT + s, zFim + d])), plano('bolsao', 30));
      nosDois('escapamento', 'escapamento', semLataria(porSecoes(secoes, plano('aro', 40)).subtract(furo)), ['lataria']);
    } else {
    const tubo = torno([[0, r - 5], [0, r], [230, r], [230, 6], [70, 6], [70, r - 5]], [0, 0, 0], 1, n, plano('aro', 30)).rotate([0, -90, 0]).translate([x, y, z0]);
    const suporte = caixa([x - 9, x + 9], [y + r - 4, yFundo + 90], [z0 + 140, z0 + 165], plano('grade'));
    nosDois('escapamento', 'escapamento', semLataria(tubo.add(suporte)), ['lataria']);
    }
  }

  /* ---------------------------------------------------------------- rodas: as medidas da família, com o pneu e o aro de volta lisa */
  for (const [nome, zc] of [['dianteira', A.zD], ['traseira', A.zT]]) nosDois(`roda ${nome} `, 'rodas', roda([A.meiaBitola, A.R, zc], A.R, larguraDoPneu, W.lados, V1), []);

  corpos.unshift({ nome: 'lataria', grupo: 'lataria', m: lataria, apoios: [] });
  /* `pele` é a chapa de fora antes dos cortes, que é onde a ondulação se mede */
  return { E, C, corpos, pele: malhas.get('carro 0 1'), voltasDasLentes, linhasDasPortas, triangulo, janelas };
}

/* ================================================================ os contornos */
/* sem ponto repetido nem ponto no meio de uma reta */
function limparContorno(pts) {
  const s = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 2; });
  return s.filter((p, i) => { const [a, b] = [s[(i + s.length - 1) % s.length], s[(i + 1) % s.length]]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L > 0.5; });
}
const area = (pts) => pts.reduce((t, [a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; return t + a * d - c * b; }, 0) / 2;
/* o contorno `d` mm para dentro, canto a canto */
function encolher(pts, d) {
  const s = Math.sign(area(pts));
  const n = pts.length;
  return pts.map((p, i) => {
    const [a, b] = [pts[(i + n - 1) % n], pts[(i + 1) % n]];
    const dir = (q, r) => { const L = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[0] - q[0]) / L, (r[1] - q[1]) / L]; };
    const [u, v] = [dir(a, p), dir(p, b)];
    const [m, k] = [[-u[1] * s, u[0] * s], [-v[1] * s, v[0] * s]];
    const c = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] + ((m[0] + k[0]) * d) / c, p[1] + ((m[1] + k[1]) * d) / c];
  });
}
/* o caminho aberto com os cantos do meio arredondados */
const arredondarAberto = (pts, raio) => arredondar(pts, pts.map((_, i) => (i === 0 || i === pts.length - 1 ? 0 : raio)), 6);
const arredondarPor = (pts, raios, passos) => arredondar(pts, raios, passos);
/* onde um contorno cruza uma altura */
function cortesNaAltura(pts, y) {
  return pts.flatMap((a, i) => { const b = pts[(i + 1) % pts.length]; return (a[1] <= y) !== (b[1] <= y) ? [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])] : []; });
}
/** O triângulo do retrovisor, pela janela da frente: ele vai da ponta dela até onde a borda inclinada chega a 0,38 da altura, e nunca passa de 0,3
    do comprimento. Numa janela de frente quase em pé essa conta daria uma lasca, e a peça vira uma faixa de 90 mm com a mesma divisa. O pé
    nasce no centro do maior círculo que cabe nela. */
export function trianguloDoRetrovisor(janela, e) {
  const [zs, ys] = [janela.map((p) => p[0]), janela.map((p) => p[1])];
  const [zPonta, yBase, alto] = [Math.max(...zs), Math.min(...ys), Math.max(...ys) - Math.min(...ys)];
  const h = 0.38 * alto;
  const pelaAltura = zPonta - Math.max(...cortesNaAltura(janela, yBase + h));
  const faixa = pelaAltura < 90 * e;
  const comprido = Math.min(Math.max(pelaAltura, 90 * e), 0.3 * (zPonta - Math.min(...zs)));
  const zDivisa = zPonta - comprido;
  /* o maior círculo que cabe na peça, o mais baixo se houver mais de um */
  const lados = janela.map((a, i) => [a, janela[(i + 1) % janela.length]]);
  const ate = ([z, y]) => Math.min(z - zDivisa, ...lados.map(([a, b]) => { const [u, w] = [b[0] - a[0], b[1] - a[1]]; const t = limitado(((z - a[0]) * u + (y - a[1]) * w) / (u * u + w * w)); return Math.hypot(z - a[0] - u * t, y - a[1] - w * t); }));
  let [raio, pe] = [0, null];
  for (let y = yBase + 10; y <= yBase + h; y += 1) { const borda = Math.max(...cortesNaAltura(janela, y)); for (let z = zDivisa + 1; z < borda; z += 1) { const r = ate([z, y]); if (r > raio + 0.01) [raio, pe] = [r, [z, y]]; } }
  /* na raiz o pé fica a 14 mm da moldura, 5 além da folga do vidro */
  return { zDivisa, zPonta, yBase, comprido, faixa, pe, raizDoPe: raio - 14 * Math.max(1, e) };
}
/* o contorno de uma porta por retas e arcos tangentes, em [z, y]: em cima e na coluna, à distância `d` da janela; na porta de trás, uma volta só
   sai da janela e pousa no arco, a que a linha segue com folga constante até a soleira */
export function linhaDaPorta(nome, pts, janela, yAlto, d, A) {
  const frente = nome === 'dianteira';
  const q = frente ? 1 : -1;
  const yBaixo = Math.min(...pts.map((p) => p[1]));
  const zMeio = frente ? Math.min(...pts.map((p) => p[0])) : Math.max(...pts.map((p) => p[0]));
  /* a borda da janela do lado da coluna: a que fica mais longe da outra porta */
  const lados = janela.map((a, i) => [a, janela[(i + 1) % janela.length]]).filter(([a, b]) => Math.abs(a[1] - b[1]) > 60).map(([a, b]) => (a[1] > b[1] ? [a, b] : [b, a]));
  const [alto, baixo] = lados.sort((s, t) => q * (t[0][0] + t[1][0] - s[0][0] - s[1][0]))[0];
  const L = Math.hypot(baixo[0] - alto[0], baixo[1] - alto[1]);
  const u = [(baixo[0] - alto[0]) / L, (baixo[1] - alto[1]) / L];
  const paraFora = [-q * u[1], q * u[0]];
  const p0 = [alto[0] + paraFora[0] * d, alto[1] + paraFora[1] * d];
  const na = (y) => [p0[0] + (u[0] * (y - p0[1])) / u[1], y];
  if (frente) {
    const zF = Math.max(...pts.map((p) => p[0]));
    const yQ = p0[1] + ((zF - p0[0]) * u[1]) / u[0];
    return arredondarPor([[zF, yBaixo], [zF, yQ], na(yAlto), [zMeio, yAlto], [zMeio, yBaixo]], [46, 260, 40, 40, 46], 14);
  }
  /* a porta reta, como a da van, fica longe do arco e não o contorna */
  const zReta = Math.min(...pts.map((p) => p[0]));
  if (pts.filter((p) => p[0] < zMeio - 1).every((p) => p[0] < zReta + 1)) return arredondarPor([[zMeio, yBaixo], [zMeio, yAlto], [zReta, yAlto], [zReta, yBaixo]], [46, 40, 40, 46], 14);
  const roda = [A.zT, A.R];
  const rho = Math.hypot(pts.reduce((m, p) => (p[1] < yBaixo + 1 && p[0] < m ? p[0] : m), Infinity) - roda[0], yBaixo - roda[1]);
  /* a volta: o círculo que toca a borda da janela em P e, por fora, o arco de raio `rho` em torno da roda */
  const P = na(baixo[1] + 30);
  const n = [-paraFora[0], -paraFora[1]];
  const v = [P[0] - roda[0], P[1] - roda[1]];
  const r = (v[0] ** 2 + v[1] ** 2 - rho ** 2) / (2 * (rho - n[0] * v[0] - n[1] * v[1]));
  const c = [P[0] + n[0] * r, P[1] + n[1] * r];
  const g0 = Math.atan2(P[1] - c[1], P[0] - c[0]);
  let g1 = Math.atan2(roda[1] - c[1], roda[0] - c[0]);
  while (g1 < g0) g1 += 2 * Math.PI;
  const volta = Array.from({ length: 25 }, (_, i) => { const g = g0 + ((g1 - g0) * i) / 24; return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; });
  const h0 = Math.atan2(c[1] - roda[1], c[0] - roda[0]);
  const noRaio = (y) => [roda[0] + Math.sqrt(rho ** 2 - (y - roda[1]) ** 2), y];
  const h1 = Math.asin((yBaixo + 70 - roda[1]) / rho);
  const arco = Array.from({ length: 25 }, (_, i) => { const h = h0 + ((h1 - h0) * (i + 1)) / 25; return [roda[0] + rho * Math.cos(h), roda[1] + rho * Math.sin(h)]; });
  const cantos = [[zMeio, yBaixo], [zMeio, yAlto], na(yAlto), ...volta, ...arco, noRaio(yBaixo)];
  return arredondarPor(cantos, cantos.map((_, i) => (i === cantos.length - 1 || i === 0 ? 46 : i < 3 ? 40 : 0)), 8);
}
/* a janela da frente e a de trás num contorno só */
function uniaoDeJanelas(d, t) {
  const [zA, zB] = [Math.min(...d.map((p) => p[0])), Math.max(...t.map((p) => p[0]))];
  const s = [d, t].map((c) => (area(c) > 0 ? c : [...c].reverse()));
  const roda = (c, lado) => { const k = c.findIndex((p, i) => { const q = c[(i + 1) % c.length]; return Math.abs(p[0] - lado) < 2 && Math.abs(q[0] - lado) < 2; }); return [...c.slice(k + 1), ...c.slice(0, k + 1)]; };
  return limparContorno([...roda(s[0], zA).slice(1, -1), ...roda(s[1], zB).slice(1, -1)]);
}

/* ================================================================ as malhas das peças pequenas */
/* uma bola de cubo pousada numa forma pequena em volta de um centro */
function embrulharBola(f, c, R, n) {
  const vertices = []; const de = new Map(); const triangulos = [];
  const v = (i, j, k) => { const ch = `${i},${j},${k}`; if (de.has(ch)) return de.get(ch); const d = [i, j, k].map((t) => Math.tan(((2 * t) / n - 1) * (Math.PI / 4))); const L = Math.hypot(...d); de.set(ch, vertices.push(noCaminho(f, c.map((x, q) => x + (d[q] / L) * R), c)) - 1); return vertices.length - 1; };
  const face = (p) => { for (let a = 0; a < n; a += 1) for (let b = 0; b < n; b += 1) { const q = [p(a, b), p(a + 1, b), p(a + 1, b + 1), p(a, b + 1)].map((t) => v(...t)); triangulos.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); } };
  face((a, b) => [n, a, b]); face((a, b) => [0, b, a]); face((a, b) => [b, n, a]); face((a, b) => [a, 0, b]); face((a, b) => [a, b, n]); face((a, b) => [b, a, 0]);
  return { vertices, triangulos };
}
const elipsoide = (c, r, n, tag) => { const f = (x, y, z) => Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1; return solido(embrulharBola(f, c, 2 * Math.max(...r), Math.round(n / 4)), tag); };
/* a roda: o pneu e o aro de volta lisa e cinco raios, nas razões da roda da família */
function roda(centro, R, meia, lados, simples) {
  const n = lados;
  const perfil = [[-1, 0.62], [-1, 0.93], [-0.93, 0.975], [-0.8, 1], [0.8, 1], [0.93, 0.975], [0.99, 0.93], [1, 0.84], [0.95, 0.72], [0.9, 0.68], [0.9, 0.62]].map(([x, r]) => [x * meia, r * R]);
  const pneu = torno([...perfil, [0.2 * meia, 0.62 * R]], centro, 1, n, { material: 'pneu', liso: 34 });
  const aro = torno([[-0.6, 0.63], [0.88, 0.63], [0.93, 0.665], [0.97, 0.66], [0.97, 0.635], [0.86, 0.595], [0.3, 0.57], [0.3, 0.02], [-0.6, 0.02]].map(([x, r]) => [x * meia, r * R]), centro, 1, n, { material: 'aro', liso: 34 });
  const fundo = torno([[0.2, 0.01], [0.31, 0.01], [0.31, 0.572], [0.2, 0.572]].map(([x, r]) => [x * meia, r * R]), centro, 1, n, { material: 'bolsao', liso: 30 });
  const raios = Array.from({ length: 5 }, (_, k) => {
    const g = Math.PI / 2 + (2 * Math.PI * k) / 5;
    const ponto = (r, l, x) => [centro[0] + x * meia, centro[1] + R * (r * Math.sin(g) + l * Math.cos(g)), centro[2] + R * (r * Math.cos(g) - l * Math.sin(g))];
    /* de dentro para fora o raio alarga e a face dele afunda para o miolo; a frente é arredondada */
    const secoes = [[0.05, 0.075, 0.70], [0.2, 0.07, 0.74], [0.4, 0.078, 0.80], [0.6, 0.1, 0.87]].map(([r, w, x]) => (simples ? [[-1, 0.28], [1, 0.28], [0.8, x], [-0.8, x]] : [[-1, 0.28], [1, 0.28], [1, x - 0.1], [0.86, x - 0.03], [0.6, x], [-0.6, x], [-0.86, x - 0.03], [-1, x - 0.1]]).map(([l, h]) => ponto(r, l * w, h)));
    return porSecoes(secoes, { material: 'aro', liso: 40 });
  });
  const cubo = torno([[0.28, 0.005], [0.28, 0.16], [0.74, 0.15], [0.8, 0.125], [0.8, 0.005]].map(([x, r]) => [x * meia, r * R]), centro, 1, Math.max(16, n / 2), { material: 'aro', liso: 34 });
  return unir([pneu, aro, fundo, ...raios, cubo]);
}
