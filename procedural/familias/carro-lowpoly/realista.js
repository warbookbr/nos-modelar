/* realista.js — o carro realista (`detalhe: 'realista'`): as medidas e as linhas do perfil, com a lataria de chapa curva. A pessoa escolheu a forma por
   desenho em 2026-12-28 (docs/modelar/banco-de-provas/lataria-curva-2026-12-27).

   A chapa é um campo (`realista-campo.js`) que vira malha (`realista-malha.js`); os vidros, as luzes, a grade e as molduras são fatias da mesma chapa
   recuada, cortadas pelos contornos (`realista-contornos.js`), e por isso seguem a curva; as frestas são uma seção que corre sobre ela. As luzes
   estão em `realista-luzes.js` e as peças pequenas em `realista-pecas.js`. Nenhuma coordenada é escrita para um carro: o que muda com o perfil sai do
   esqueleto. Quem confere a superfície é `conferencia-do-realista.js`. Medidas em mm; [x lateral, y altura, z comprimento], frente em +z. Função pura
   e determinística.

   A escolha `construcao` diz como o carro se divide. `inteiro` risca as portas na lataria, que é uma peça só; `portas` separa por essas linhas
   as quatro portas e deixa a carroceria oca (`realista-portas.js`), e tira dela os dois para-choques em peças (`realista-para-choques.js`); `interior` faz o mesmo, com os vidros transparentes, a cabine forrada e o que
   vai dentro dela (`realista-interior.js`). Saem também, no resultado, `contornos` (a linha de cada porta, os vãos
   dos vidros e o triângulo do retrovisor), `linhasDasPortas`, as mesmas linhas pousadas na chapa, e o campo, cujo nível `-d` é a chapa `d` mm para
   dentro. */
import { FUNDO_DA_LANTERNA, linhasDaCacamba, puxadorDaTampa, recorteDaCacamba } from './realista-cacamba.js';
import { campoDoCarro, noCaminho, normal } from './realista-campo.js';
import { CANTO_DA_JANELA, arredondar, arredondarAberto, circulo, contornosDoLado, cortesNaAltura, encolher, entre, limparContorno, longeDaLinha, recuar, repartir } from './realista-contornos.js';
import { TOLERANCIA_DE_ENCOSTO_DA_PECA, atravessamentoDeSolidos, prepararSolido } from '../../../src/autoria/contato-de-solidos.js';
import { enxugarMalha, semDobras, semFacesFinas, semMigalhas } from './realista-enxugar.js';
import { CANTO_DO_BANCO, cabineDoInterior, forroDaPorta, medidasDoInterior, pecasDoInterior } from './realista-interior.js';
import { luzesDoRealista } from './realista-luzes.js';
import { embrulhar, encostarNaChapa, piorFace } from './realista-malha.js';
import { ondulacaoAtras } from './realista-ondulacao.js';
import { TETO_DE_TRIANGULOS } from './realista-pedido.js';
import { FALTA_AO_ABRIR, LARGURA_DA_FRESTA, MENOR, folgaAoAbrir, separarPortas } from './realista-portas.js';
import { DO_PARA_CHOQUE, alturaDaDivisa, divisasDosParaChoques, frestaDaDivisa, separarParaChoques } from './realista-para-choques.js';
import { limpadores, macaneta, placa, ponteira, retrovisor, roda } from './realista-pecas.js';
import { caixa, correr, enxugar, espelhar, malhaDe, naOficina, osDois, prisma, semLascas, solido, unir } from './realista-solidos.js';
import { noVaoDosVidros, semForro, vistaDe } from './realista-vista.js';

/* até onde a chapa é repartida, e o quanto uma peça pode andar ao perder os triângulos que não mudam a forma, em mm e graus */
const MALHA = Object.freeze({ corda: 0.5, giro: 14, reflexo: 1, celula: 90, menorLado: 6 });
const REFLEXO_DA_CHAPA_GRANDE = 1.3;
/* no pé da coluna do SUV a cabine encontra o corpo numa dobra mais justa que 6 mm, e uma face ali fugia até 24 graus da chapa: a aresta curta que gira
   muito ainda se reparte. Com pouco alisamento os quadrados de partida se dobravam sobre a quina de trás do SUV curto */
const QUINA_DO_PE = Object.freeze({ lado: 3.5, giro: 20 });
/* na tampa e na quina de trás do SUV a chapa é quase plana, e nela um grau de fuga da malha já quebra o reflexo em blocos: ali a malha se reparte com um terço do pedido */
const MAIS_FINA_ATRAS = 0.35;
/* a face da chapa à vista que se afasta mais que isto, em mm e graus, se reparte: a aresta rente não segura o meio de uma face larga, que chegava a 2 mm */
const DA_FACE = Object.freeze({ longe: 1.4, noOmbro: 0.6, giro: 16 });
/* a linha do ombro corre quase reta de roda a roda, e nela uma face a 1 mm da chapa já é uma onda à vista. No carro baixo, com o volume do para-lama logo embaixo, isso acontecia */
const longeDaFace = ({ corpo, A, cacamba }) => {
  const y = corpo.at(-1)[1] - 50;
  /* na lateral da picape, reta em z de arco a arco, a face a 1,1 mm da chapa afundava a porta toda: ali vale o mesmo aperto, da volta da roda à cintura */
  const naLateral = (p, q, s, z) => cacamba && z > A.zT && z < A.zD && [p, q, s].every((a) => Math.abs(a[0]) > 0.7 * A.meiaLargura && a[1] < A.yCintura) && Math.max(p[1], q[1], s[1]) > A.R + A.raioDoArco;
  return (p, q, s) => { const z = (p[2] + q[2] + s[2]) / 3; return naLateral(p, q, s, z) ? DA_FACE.noOmbro : y > A.R + A.raioDoArco + 60 && Math.min(p[1], q[1], s[1]) <= y && Math.max(p[1], q[1], s[1]) >= y && z > A.zT && z < A.zD && Math.abs(p[0]) > 0.7 * A.meiaLargura ? DA_FACE.noOmbro : DA_FACE.longe; };
};
const DESVIO = 0.1;
/* com a cabine aberta o vidro só assenta numa borda de 10 mm, e perde menos triângulos para não a atravessar nos cantos */
const DESVIO_DO_VIDRO = 0.02;
/* a aresta mais curta que isto é lasca de corte, e some antes */
const LASCA = 0.02;
/* a grossura média de um pedaço que duas peças ocupam juntas, e a partir de quanto elas saem de novo, em mm: a conferência reprova em 0,4 */
const grossuraDe = (q) => (2 * q.volume()) / q.m.surfaceArea();
const SE_ATRAVESSAM = 0.35;
/* a fresta das portas e das tampas: a largura e a fundura */
const [LARGA, FUNDA] = [LARGURA_DA_FRESTA, 14];
/* a folga da coluna de porta no começo do curso, depois de recuar, em mm, e os ângulos em que ela aperta */
const [FOLGA_DA_COLUNA, COMECO_DO_CURSO] = [1.05, [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]];
const CANTO_DA_GRADE = 26;
/* o vidro fica 2,5 mm atrás da chapa, a 9 da borda do vão, e o vão tem 22 de fundo */
export const RECUO_DO_VIDRO = 2.5;
const FUNDO_DO_VIDRO = 22;
const JUNTA = 9;
const FUNDO_DA_GRADE = 96;
/* a parede da caixa da entrada de ar, no para-choque separado, e o quanto o reforço atrás da placa passa dela em volta e para trás */
const [PAREDE_DA_CAIXA, ATRAS_DA_PLACA] = [12, [12, 9]];
/* o que fica entre a divisa do para-choque da frente e a placa dele, no mínimo, e entre a divisa e o reforço dela */
const DA_DIVISA = Object.freeze({ placa: 24, reforco: 5 });
const PASSO = 14;
const cor = (material, liso = 30) => ({ material, liso });
/* o quanto uma face da chapa pronta pode girar, em graus, e se afastar dela, em mm: a conferência reprova em 18 e 1,5 */
const CHAPA_PRONTA = Object.freeze({ giro: 17.5, longe: 1.48 });
/* o quanto o alto de um vidro pode virar além do meio dele, em graus: a conferência reprova em 15 do pé ao alto */
const VIRA_NO_ALTO = 12;
/* o quanto a moldura da grade pode passar da chapa, em mm: a conferência reprova em 3,5 */
const MOLDURA_ATE = 3.4;
/* o quanto da vista de quem senta atrás pode ser a borda da porta da frente, vista por trás da coluna preta: a conferência reprova acima disto */
const BORDA_A_VISTA = 0.0012;
/* o carro acima do teto de triângulos perde mais nestas partes, uma volta de cada vez: na caixa das luzes e nos bancos a normal pode fugir isto da de antes, em graus */
const [ALIVIO, REFLEXO_DE_DENTRO] = [[['farois', 'lanternas'], ['bancos', 'painel', 'comandos'], ['colunas', 'dobradicas', 'rodas'], ['carroceria', 'portas', 'paraChoques'], ['lentes', 'macanetas', 'pesDosRetrovisores', 'limpadores']], 3];
/* o que só se vê com o para-choque fora do carro, as chapas de trás dele, e o quanto a normal foge, a face gira e a chapa anda ali ao perder triângulos, em
   graus e mm. A parede da fresta fica de fora: meio milímetro nela muda a largura */
const ATRAS_DO_PARA_CHOQUE = Object.freeze({ reflexo: 25, giro: 30, desvio: 0.5 });
/* na carroceria, nas portas e nos para-choques o alívio é só no vão, no batente, por dentro e nas partes escuras: a chapa de fora e a beira dela não perdem nada */
const FORA_DA_CHAPA = Object.freeze({ eh: ({ recuo, material }) => material !== 'lataria' || recuo > 11, reflexo: 3, giro: 15, desvio: 0.1, so: true });
const doParaChoqueParaTras = ({ recuo }) => recuo === DO_PARA_CHOQUE.casca || recuo === DO_PARA_CHOQUE.aba;
/* a onda da chapa pronta de trás que pede menos giro no enxugo, e o giro dali, em graus: a conferência reprova acima de 2,5 */
const ONDA_ATRAS = Object.freeze({ maxima: 2.3, giro: 2 });
/* o quanto uma peça pronta pode entrar na vizinha em que assenta, em mm: a bancada recusa acima disto. O para-brisa do SUV curto já aceito entra 0,3994 */
const ENTRA_DEMAIS = 0.4;
/* o quanto o pé do banco se afasta do lado do piso, e a beirada dele sobe da soleira, quando nem o corte nem o cuidado bastam, em mm */
const [DO_LADO, SOBRE_A_SOLEIRA] = [3, 0.5];
/* as partes que assentam na carroceria e perdem o que ainda ocupa o lugar dela */
const ASSENTAM = Object.freeze(['molduras', 'bancos', 'escapamento', 'lanternas', 'farois', 'vidros']);
/* o dobro da área da menor face que a bancada aceita, em mm², numa parte de meia diagonal de 1 m */
const FACE_SEM_AREA = 0.002;
const espelhada = ({ vertices, triangulos, etiquetas }) => ({ vertices: vertices.map(([x, y, z]) => [-x, y, z]), triangulos: triangulos.map(([a, b, c]) => [a, c, b]), etiquetas });
/* a carroceria se compara com uma dúzia de peças, e prepará-la leva mais que a conta */
const preparadas = new WeakMap();
const naBancada = (malha) => {
  if (!preparadas.has(malha)) preparadas.set(malha, prepararSolido({ V: new Map(malha.vertices.map((p, i) => [i, p.map((v) => v / 1000)])), F: new Map(malha.triangulos.map((vs, id) => [id, { id, vs }])) }));
  return preparadas.get(malha);
};
const quantoEntra = (a, daOutra) => 1000 * (atravessamentoDeSolidos(naBancada(a), daOutra, TOLERANCIA_DE_ENCOSTO_DA_PECA)?.profundidade ?? 0);
/* a distância de um ponto à chapa, em mm */
const ateOCampo = (f, p, h = 0.5) => f(...p) / Math.max(0.3, Math.hypot(...[0, 1, 2].map((k) => { const [a, b] = [[...p], [...p]]; a[k] += h; b[k] -= h; return f(...a) - f(...b); })) / (2 * h));
/* a normal da face que veio da chapa é a do campo dela; a das outras sai das faces */
const daChapa = (ponto, { campo }) => (campo ? normal(campo, ponto) : null);
const naReta = ([a, b], y) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);

/* o carro com janela atrás das portas tem um terço a mais de chapa, e só cabe nos 250 mil triângulos com a normal podendo fugir um pouco mais da média */
/* o SUV de três janelas e a picape saem com o que se aprendeu depois dos sedãs aceitos, cuja malha não muda */
const comCuidado = (E) => Boolean(E.janelas.fixa || E.cacamba);
const reflexoDaChapa = (E) => MALHA.reflexo * (comCuidado(E) ? REFLEXO_DA_CHAPA_GRANDE : 1);
/* o fundo do carro e a chapa que o arco da roda corta não se veem */
const folgaEscondida = ({ A, janelas, cacamba, luzes, paraChoques }, C) => ([, y, z]) => {
  /* a frente comprida do SUV mostra mais do fundo ao subir, e ali a chapa se afastava 1,7 mm */
  if (y < A.ySoleira + 4) return janelas.fixa || cacamba ? 3 : 6;
  if (C.umaFace && z < luzes.traseira.zFace + 260 && y > paraChoques.traseiro.yAte && y < A.yBaseTampa + 40) return MAIS_FINA_ATRAS;
  /* a tampa e a quina da picape também são quase planas; a chapa por cima do vão da caçamba sai com ele */
  if (cacamba && z < luzes.traseira.zFace + 260 && y > paraChoques.traseiro.yAte && y < cacamba.borda - 20) return MAIS_FINA_ATRAS;
  return y < A.R + A.raioDoArco && [A.zD, A.zT].some((zc) => Math.hypot(z - zc, y - A.R) < A.raioDoArco - 45) ? Infinity : 1;
};
/** A malha de uma chapa do carro, `recuo` mm para dentro: `qual` é `carro` ou `cabine`, e `fino` afrouxa a que ninguém vê. */
export const malhaDaChapa = (E, C, { qual = 'carro', recuo = 0, fino = 1, folga = folgaEscondida(E, C), partidas } = {}) => embrulhar(C[qual], qual === 'cabine' ? C.limitesDaCabine : C.limites, {
  ...MALHA, corda: MALHA.corda * fino * (C.semTampa && !recuo ? 0.8 : 1), giro: Math.min(30, MALHA.giro * (fino > 1 ? 1.5 : 1)), reflexo: reflexoDaChapa(E) * fino, nivel: -recuo,
  ...(comCuidado(E) && !recuo ? { quina: QUINA_DO_PE, alisar: 30 } : {}), ...(recuo ? {} : { daFace: { longe: longeDaFace(E), giro: DA_FACE.giro } }), folga: qual === 'cabine' ? undefined : folga, partidas,
});

/** O carro realista inteiro pelo esqueleto da família e pela opção de farol: `{ corpos, campo, contornos, linhasDasPortas, voltasDasLentes }`.
    `corpos` é uma lista de `{ parte, nome, vertices, triangulos, etiquetas }`, cada um um sólido fechado. Nas construções `portas` e `interior`, o que se move com
    uma porta traz o nome dela em `porta`, e `eixos` diz onde ela gira. Na `interior`, `usoDoInterior` traz as medidas de quem senta e o lugar das costuras. */
export const carroRealista = (E, { farol, construcao = 'inteiro' }) => naOficina(() => montar(E, farol, construcao !== 'inteiro', construcao === 'interior'));

function montar(E, farol, comPortas, comInterior) {
  const { A } = E;
  const X = A.meiaLargura;
  const C = campoDoCarro(E);
  const { e } = C;
  const contornos = contornosDoLado(E, e);
  const corpos = [];
  /* com as peças separadas, `paraChoque` diz de qual dos dois o corpo é */
  const por = (parte, nome, m, paraChoque) => corpos.push({ parte, nome, m, ...(comPortas && paraChoque ? { paraChoque } : {}) });
  const reforcos = { dianteiro: [], traseiro: [] };
  /* a peça dos dois lados se faz à esquerda, e a da direita é o espelho da malha pronta */
  const nosDois = (parte, nome, m, porta) => corpos.push({ parte, nome: `${nome}Esq`, m, par: `${nome}Dir`, porta });

  /* ---------------------------------------------------------------- as chapas: a de fora e as recuadas */
  const [malhas, partidas] = [new Map(), { carro: new Map(), cabine: new Map() }];
  const reflexo = reflexoDaChapa(E);
  /* `fino` afrouxa a malha da chapa que ninguém vê */
  const pele = (qual, recuo, material, fino = 1, folga = undefined) => {
    const chave = `${qual} ${recuo} ${fino}`;
    if (!malhas.has(chave)) malhas.set(chave, malhaDaChapa(E, C, { qual, recuo, fino, folga, partidas: partidas[qual] }));
    return solido(malhas.get(chave), { material, liso: 30, campo: C[qual], recuo });
  };
  let lataria = pele('carro', 0, 'lataria');
  const chapa = malhas.get('carro 0 1');
  const vidroFundo = pele('cabine', FUNDO_DO_VIDRO, 'borracha', 3);
  const vidroFora = (material) => pele('cabine', RECUO_DO_VIDRO, material);

  /* onde uma linha cai na chapa, vista de lado, de cima ou de ponta */
  const doLado = (y, z) => noCaminho(C.carro, [X + 80, y, z], [0, y, z]);
  const deCima = (x, z) => noCaminho(C.carro, [x, A.altura + 80, z], [x, A.ySoleira, z], 0, 160);
  const dePonta = (q) => (x, y) => noCaminho(C.corpo, [x, y, C.limites.z[q > 0 ? 1 : 0]], [x, y, q > 0 ? A.zD * 0.4 : A.zT * 0.4], 0, 160);
  /* a fresta: um rasgo de largura constante que corre pela chapa, com a boca quebrada de cada lado */
  const w = LARGA / 2;
  const perfilDaFresta = [[-w, -FUNDA], [w, -FUNDA], [w, -1.6], [w + 1.8, 0.4], [w + 1.8, 12], [-w - 1.8, 12], [-w - 1.8, 0.4], [-w, -1.6]];
  const tiras = [];
  const riscar = (pontos, { fechado = false, dosDois = false, perfil = perfilDaFresta, material = 'bolsao', em = tiras } = {}) => {
    const limpos = pontos.filter(Boolean);
    const caminho = enxugar(fechado ? [...limpos, limpos[0]] : limpos, C.carro);
    const m = correr(fechado ? caminho.slice(0, -1) : caminho, C.carro, perfil, cor(material), fechado);
    em.push(...(dosDois ? osDois(m) : [m]));
  };

  /* ---------------------------------------------------------------- os vãos das rodas */
  const larguraDoPneu = X - E.p.recuoDaRoda - A.meiaBitola;
  for (const zc of [A.zD, A.zT]) tiras.push(...osDois(prisma('lado', circulo(A.raioDoArco, 96).map(([a, b]) => [zc + a, A.R + b]), [A.meiaBitola - larguraDoPneu - 60, X + 90], cor('bolsao', 20))));

  /* com a cabine à vista o vidro é transparente */
  const doVidro = comInterior ? 'vidroClaro' : 'vidro';
  const aTrasDoVidro = comInterior ? pele('cabine', FUNDO_DO_VIDRO, doVidro, 3) : vidroFundo;

  /* ---------------------------------------------------------------- vidros do lado: a faixa inteira, com as colunas de porta em preto */
  const { janelas, faixas, triangulo } = contornos;
  const NOME_DA_JANELA = { dianteira: 'janelaDianteira', traseira: 'janelaTraseira', fixa: 'janelaFixa' };
  /* com as portas em peças o vão da janela é da porta: na carroceria ele mordia, em preto, a chapa em volta do vão da porta */
  const nasJanelas = [];
  /* o recorte de um vidro por dentro da cabine, com os dois moldes dele, que nascem na hora do corte: a ordem em que os sólidos nascem entra na assinatura. A borracha acaba a 30 mm da chapa, e dali para dentro ele é do forro: preto até o fim, manchava o forro
     junto da porta. Os dois pedaços se sobrepõem 2 mm, e o de dentro é um fio menor, como na borda da porta */
  const aberturasDosVidros = [];
  /* o miolo do vão de cada vidro fixo, à volta da face de dentro dele: ali não há nada */
  const mioloDoVao = [];
  const soMiolo = (m) => m.comum(pele('cabine', FUNDO_DO_VIDRO - 4, 'borracha', 3)).menos(pele('cabine', 32, 'borracha', 3));
  const doRecorte = (naBorracha, noForro) => naBorracha().comum(pele('cabine', FUNDO_DO_VIDRO - 1, 'borracha', 3)).menos(pele('cabine', 30, 'plastico', 3)).mais(noForro().comum(pele('cabine', 28, 'plastico', 3)));
  for (const { vaos, contorno } of faixas) {
    const deLado = [0.35 * X, X + 40];
    (comPortas && !vaos.includes('fixa') ? nasJanelas : tiras).push(...osDois(prisma('lado', arredondar(contorno, CANTO_DA_JANELA, 8), deLado, cor('borracha')).menos(vidroFundo)));
    const dentro = prisma('lado', arredondar(encolher(contorno, JUNTA), CANTO_DA_JANELA - JUNTA, 8), deLado, cor(doVidro));
    const preto = (molde) => dentro.comum(molde).comum(vidroFora('borracha')).menos(vidroFundo);
    const alto = [A.yCintura - 40, A.altura];
    let vidro = dentro.comum(vidroFora(doVidro)).menos(aTrasDoVidro);
    if (vaos.includes('dianteira')) {
      const daDivisa = (z) => caixa([0, X + 40], [0, A.altura + 90], [z, 4000], cor('borracha'));
      nosDois('colunas', 'triangulo', preto(daDivisa(triangulo.zDivisa)), 'dianteira');
      vidro = vidro.menos(daDivisa(triangulo.zDivisa - 5));
    }
    if (vaos.length > 1) {
      /* a coluna de porta, rente ao vidro, com a fresta das duas portas no meio */
      const [zA, zB] = [Math.min(...janelas.dianteira.map((p) => p[0])), Math.max(...janelas.traseira.map((p) => p[0]))];
      const fenda = caixa([0, X + 40], alto, [(zA + zB) / 2 - w, (zA + zB) / 2 + w], cor('borracha'));
      /* no SUV os 25 mm de cima da coluna acabam 0,5 mm antes da borda da porta: com o para-brisa muito deitado eles chegavam a 0,7 mm da
         coluna do carro ao abrir */
      const yDaDobra = Math.max(...contorno.map((p) => p[1])) - 25;
      const semOAlto = (m, porta) => (comCuidado(E) ? m.comum(prisma('lado', recuar(contornos.portas[porta], w + 0.5), deLado, cor('borracha')).mais(caixa([0, X + 60], [0, yDaDobra], [-6000, 6000], cor('borracha')))) : m);
      /* com as portas em peças ela enche o vão de alto a baixo: a borda da porta aberta mostra a coluna de topo, e a junta ali seria um degrau */
      const noMolde = caixa([0, X + 40], alto, [zB, zA], cor('borracha'));
      const coluna = comPortas ? prisma('lado', arredondar(contorno, CANTO_DA_JANELA, 8), deLado, cor('borracha')).comum(noMolde).comum(vidroFora('borracha')).menos(vidroFundo) : preto(noMolde);
      if (comPortas) for (const [porta, zs] of [['dianteira', [(zA + zB) / 2 + w, 4000]], ['traseira', [-4000, (zA + zB) / 2 - w]]]) nosDois('colunas', `coluna${porta[0].toUpperCase()}${porta.slice(1)}`, semOAlto(coluna.comum(caixa([0, X + 40], alto, zs, cor('borracha'))).comum(prisma('lado', recuar(contornos.portas[porta], w), deLado, cor('borracha'))), porta), porta);
      else nosDois('colunas', 'coluna', coluna.menos(fenda.menos(pele('cabine', 12, 'borracha', 3))));
      vidro = vidro.menos(caixa([0, X + 40], alto, [zB - 5, zA + 5], cor(doVidro)));
      const naFrente = caixa([0, X + 40], [0, A.altura + 90], [(zA + zB) / 2, 4000], cor(doVidro));
      nosDois('vidros', NOME_DA_JANELA.dianteira, vidro.comum(naFrente), 'dianteira');
      nosDois('vidros', NOME_DA_JANELA.traseira, vidro.menos(naFrente), 'traseira');
    } else nosDois('vidros', NOME_DA_JANELA[vaos[0]], vidro, vaos[0] === 'fixa' ? undefined : vaos[0]);
    /* a janela que não é de porta atravessa a parede da cabine, como o para-brisa */
    if (vaos.includes('fixa')) aberturasDosVidros.push(() => {
      const vao = (enc, material) => unir(osDois(prisma('lado', arredondar(encolher(contorno, enc), CANTO_DA_JANELA - enc, 8), deLado, cor(material))));
      return doRecorte(() => vao(JUNTA + 10, 'borracha'), () => vao(JUNTA + 10.25, 'plastico'));
    });
  }

  /* ---------------------------------------------------------------- o para-brisa e o vidro de trás, de ponta: os lados seguem as colunas e o pé, a
     coroa do capô e da tampa */
  const yDasJanelas = Math.min(E.yTopoDasJanelas + 28, A.altura - 62);
  /* com o vidro quase em pé a volta do teto desce por ele, e o alto virava até 19 graus: o vidro acaba onde a chapa ainda é a do meio dele */
  const topoDoVidro = (pe, q) => {
    const deita = (y) => { const p = noCaminho(C.cabine, [0, y, C.limites.z[q > 0 ? 1 : 0]], [0, y, 0]); const n = normal(C.cabine, p, 1); return Math.atan2(n[1], n[2] * q); };
    const doMeio = deita((pe + yDasJanelas) / 2);
    let y = yDasJanelas;
    while (y > yDasJanelas - 120 && (deita(y) - doMeio) * (180 / Math.PI) > VIRA_NO_ALTO) y -= 5;
    return y;
  };
  const pesDosVidros = {};
  for (const [nome, baixo, alto, q] of [['paraBrisa', E.basePB, E.topoD, 1], ['vidroTraseiro', E.baseTampa, E.topoT, -1]]) {
    const zEm = (y) => naReta([baixo, alto], y);
    const yTopo = topoDoVidro(baixo[1], q);
    /* na traseira de uma face o canto de baixo do vidro fica na linha do lado dele, na altura em que ele acaba: 40 mm acima da cintura ele caía para fora dela, e o lado saía dobrado */
    const yDoCanto = q < 0 && C.umaFace ? A.yBaseTampa : baixo[1] + 40;
    const xPe = C.ladoDaCabine(yDoCanto, zEm(yDoCanto)) - 58 * e;
    /* a altura do pé em cada x: onde o vidro encontra a chapa */
    const pes = new Map();
    const peEm = (s) => {
      if (pes.has(s)) return pes.get(s);
      let [a, b] = [baixo[1] - 160, baixo[1] + 260];
      for (let i = 0; i < 20; i += 1) { const y = (a + b) / 2; const p = noCaminho(C.cabine, [s, y, C.limites.z[q > 0 ? 1 : 0]], [s, y, 0], 0, 60); if (p && C.corpo(...p) > 0) b = y; else a = y; }
      pes.set(s, b);
      return b;
    };
    pesDosVidros[nome] = { xPe, peEm, yTopo };
    /* no carro sem tampa o vidro de trás acaba onde o do perfil acaba: abaixo dali a chapa vira para a face de trás, e ele sairia dobrado */
    const pePedido = q < 0 && (C.semTampa || E.cacamba) ? A.yBaseTampa : 0;
    const curvaDoPe = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((t) => [t * xPe, Math.max(pePedido, peEm(Math.abs(t) * xPe) + 22)]);
    const lado = [0.33, 0.66, 1].map((t) => { const y = entre(curvaDoPe[0][1], yTopo, t); return [C.ladoDaCabine(y, zEm(y)) - 58 * e - 8 * e * t, y]; });
    const contorno = [...curvaDoPe, ...lado, ...lado.map(([x, y]) => [-x, y]).reverse()];
    const raios = contorno.map((_, i) => (i === 0 || i === 8 ? CANTO_DA_JANELA * 0.8 : i === 11 || i === 12 ? CANTO_DA_JANELA * 1.3 : 0));
    const zs = q > 0 ? [zEm(yTopo) - 330, 4000] : [-4000, zEm(yTopo) + 330];
    const forma = (enc, etiqueta, ate = zs) => prisma('frente', arredondar(enc ? encolher(contorno, enc) : contorno, raios.map((r) => Math.max(0, r - enc)), 8), ate, etiqueta);
    tiras.push(forma(0, cor('borracha')).menos(vidroFundo));
    por('vidros', nome, forma(JUNTA, cor(doVidro)).comum(vidroFora(doVidro)).menos(aTrasDoVidro));
    /* o pedaço do forro vai de ponta a ponta da cabine: acabando no meio, deixava um degrau à vista por cima da janela */
    aberturasDosVidros.push(() => doRecorte(() => forma(JUNTA + 10, cor('borracha')), () => forma(JUNTA + 10.25, cor('plastico'), q > 0 ? [-900, 4000] : [-4000, 900])));
    mioloDoVao.push(() => soMiolo(forma(JUNTA + 10.25, cor('borracha'))));
  }

  /* ---------------------------------------------------------------- faróis e lanternas, entre a linha do capô, a da tampa e as duas do para-choque */
  const daLuz = (luz) => luz.pecas.find((p) => !p.centro);
  const yDoCapo = entre(E.luzes.frente.pecas[0].y[1], E.luzes.frente.yAte, 0.52);
  const yDaCapa = [daLuz(E.luzes.frente).y[0] - 16, E.paraChoques.traseiro.yAte + 26];
  const voltasDasLentes = {};
  const luzes = luzesDoRealista(farol, { E, C, yCapo: yDoCapo, yParaChoque: yDaCapa[0], yTampa: daLuz(E.luzes.traseira).y[1] + 24, yDeTras: yDaCapa[1], ...(E.cacamba ? { fundoDeTras: FUNDO_DA_LANTERNA } : {}) });
  for (const [parte, lado] of [['farois', 'frente'], ['lanternas', 'traseira']]) {
    const { abertura, corpos: pecas, volta } = luzes[lado];
    tiras.push(...osDois(abertura));
    voltasDasLentes[parte] = volta;
    for (const { nome, lente, m } of pecas) nosDois(lente ? 'lentes' : parte, nome, m);
  }

  /* ---------------------------------------------------------------- a grade e a entrada de ar: a moldura rente à chapa, as barras atrás e o fundo */
  {
    /* o miolo do carro até `recuo` mm da chapa, só no pedaço da frente que o molde ocupa */
    /* o quanto o miolo pode recuar de uma altura à de baixo, em mm */
    const DEGRAU_DO_MIOLO = 90;
    const daFrente = (L, [y0, y1], recuo, material, passo = 24, degrau = Infinity) => {
      const [n, m] = [2 * Math.ceil(L / passo), Math.max(2, Math.ceil((y1 - y0) / passo))];
      const zDentro = A.zD * 0.4;
      const k = (lado, i, j) => (lado * (n + 1) + i) * (m + 1) + j;
      /* onde o miolo não chega, perto do fundo do carro, ou só chega lá atrás, vale a profundidade do ponto de cima dele */
      const fundura = Array.from({ length: n + 1 }, (_, i) => { let z = null; return Array.from({ length: m + 1 }, (__, j) => { const [x, y] = [entre(-L, L, i / n), entre(y1, y0, j / m)]; const p = noCaminho(C.corpo, [x, y, C.limites.z[1]], [x, y, zDentro], -recuo)?.[2]; if (p !== undefined && (z === null || p > z - degrau)) z = p; return [x, y, z ?? zDentro + 1]; }).reverse(); });
      const vertices = [...fundura.flat(), ...fundura.flat().map(([x, y]) => [x, y, zDentro])];
      const triangulos = [];
      const quadro = (a, b, c, d) => triangulos.push([a, b, c], [a, c, d]);
      for (let i = 0; i < n; i += 1) for (let j = 0; j < m; j += 1) { quadro(k(0, i, j), k(0, i + 1, j), k(0, i + 1, j + 1), k(0, i, j + 1)); quadro(k(1, i, j), k(1, i, j + 1), k(1, i + 1, j + 1), k(1, i + 1, j)); }
      for (let i = 0; i < n; i += 1) { quadro(k(0, i, 0), k(1, i, 0), k(1, i + 1, 0), k(0, i + 1, 0)); quadro(k(0, i, m), k(0, i + 1, m), k(1, i + 1, m), k(1, i, m)); }
      for (let j = 0; j < m; j += 1) { quadro(k(0, 0, j), k(0, 0, j + 1), k(1, 0, j + 1), k(1, 0, j)); quadro(k(0, n, j), k(1, n, j), k(1, n, j + 1), k(0, n, j + 1)); }
      return solido({ vertices, triangulos }, { material, liso: 30, campo: C.corpo });
    };
    /* o quanto a chapa recua do meio até um x: a barra fica atrás disso, e de lado não passa do contorno da ponta */
    const recuoAte = (L, y) => Math.abs(dePonta(1)(0, y)[2] - dePonta(1)(L, y)[2]);
    const abertura = (nome, pts, canto, aro, { quantas, alta, sai, material }) => {
      const [L, ys] = [Math.max(...pts.map((p) => p[0])) + 20, [pts[0][1] - 20, pts[2][1] + 20]];
      const molde = (enc, mat) => prisma('frente', arredondar(enc ? encolher(pts, enc) : pts, Math.max(3, canto - enc), 6), [A.zD * 0.5, 4000], cor(mat));
      /* a entrada de ar é do para-choque separado, e o fundo dela não pode seguir para trás por baixo do carro, onde a chapa do fundo fica perto */
      const dono = comPortas && nome === 'DaEntradaDeAr' ? 'dianteiro' : undefined;
      const degrau = dono ? DEGRAU_DO_MIOLO : Infinity;
      const fundo = daFrente(L, ys, FUNDO_DA_GRADE, 'bolsao', 60, degrau);
      tiras.push(molde(0, 'bolsao').menos(fundo));
      const aBarra = 8 + (nome === 'DaGrade' ? recuoAte(pts[2][0], pts[2][1]) : recuoAte(pts[1][0], pts[0][1]));
      /* a moldura vai pelo menos 4 mm atrás da face da barra, para as duas se tocarem no carro largo */
      const doFundoDaMoldura = daFrente(L, ys, Math.max(30, aBarra + 4), 'bolsao', 40, degrau);
      const oco = molde(aro, 'grade');
      let paraFora = sai;
      const moldura = (atras, folga = 0) => daFrente(L, ys, -paraFora, material).comum(molde(folga, 'grade').menos(oco)).menos(atras);
      let inteira = moldura(doFundoDaMoldura);
      /* perto da linha do para-choque o nível do campo fica mais longe da chapa do que ele diz, e no carro baixo a moldura passava 3,6 mm dela: ali ela sai menos */
      const passa = Math.max(...malhaDe(inteira).vertices.map((p) => ateOCampo(C.carro, p)));
      if (passa > MOLDURA_ATE) { paraFora = (sai * (MOLDURA_ATE - 0.2)) / passa; inteira = moldura(doFundoDaMoldura); }
      /* com a entrada de ar rente ao pé do para-choque, o fundo da moldura caía para trás do recorte dela, dentro da lataria. A medida usa sólidos só
         dela, para não mudar a malha do carro em que isso não acontece */
      const cruza = (m) => m.comum(daFrente(L, ys, FUNDO_DA_GRADE, 'bolsao', 60, degrau)).volume() > 20;
      const curta = () => { const m = moldura(daFrente(L, ys, Math.max(30, aBarra + 4), 'bolsao', 40, DEGRAU_DO_MIOLO), 0.6); return cruza(m) ? m.menos(fundo) : m; };
      if (dono) {
        /* a caixa da entrada de ar: a parede em volta do recorte e o fundo atrás dele, e embaixo ela desce até a casca */
        const atras = fundo.andar([0, 0, -PAREDE_DA_CAIXA]);
        const caixaDela = molde(-PAREDE_DA_CAIXA, 'mascara').menos(atras);
        const meia = L - 20 + PAREDE_DA_CAIXA;
        reforcos.dianteiro.push({ m: caixaDela.mais(caixa([-meia, meia], [0, pts[0][1] - 4], [caixaDela.caixa().min[2], 6000], cor('mascara'))), entra: true });
      }
      por('molduras', `moldura${nome}`, cruza(moldura(daFrente(L, ys, Math.max(30, aBarra + 4), 'bolsao', 40, degrau))) ? curta() : inteira, dono);
      const [y0, y1] = [pts[0][1] + aro, pts[2][1] - aro];
      const vao = (y1 - y0 - quantas * alta) / (quantas + 1);
      const barras = daFrente(L, ys, aBarra, 'grade', 32, degrau);
      for (let i = 0; i < quantas; i += 1) { const y = y0 + vao + i * (alta + vao); por('barras', `barra${i + 1}${nome}`, oco.comum(caixa([-X, X], [y, y + alta], [0, 4000], cor('aro'))).comum(barras).menos(fundo), dono); }
    };
    /* a grade vai da linha do para-choque à do capô, e o lado dela é paralelo ao do farol */
    const [gb, ga] = [yDaCapa[0] + 13, yDoCapo - 13];
    const abre = { projetores: 0.17, regua: -0.1, refletor: 0 }[farol] * (ga - gb);
    const g = daLuz(E.luzes.frente).x[0] - 24 * e;
    const yAlto = entre(gb, ga, 0.95);
    abertura('DaGrade', [[-g - abre, gb], [g + abre, gb], [g, yAlto], [-g, yAlto]], CANTO_DA_GRADE, 9, { quantas: Math.round((yAlto - gb) / 22), alta: 7, sai: 2.5, material: 'aro' });
    const L = E.luzes.frente.pecas.find((p) => p.centro).x[1] * 1.12;
    const ys = [E.linhaFrente[0][1] + 34, E.paraChoques.dianteiro.yDe + 2];
    abertura('DaEntradaDeAr', [[-L, ys[0]], [L, ys[0]], [L * 0.9, ys[1]], [-L * 0.9, ys[1]]], CANTO_DA_GRADE * 0.8, 8, { quantas: 2, alta: 8, sai: -1.5, material: 'grade' });
  }

  /* ---------------------------------------------------------------- frestas de porta, capô, tampa e para-choques */
  const linhasDasPortas = Object.fromEntries(Object.entries(contornos.portas).map(([nome, linha]) => [nome, repartir(linha, PASSO, true).map(([z, y]) => doLado(y, z))]));
  /* na porta em peça a virada da chapa tem a cor da lataria, menos na borda da dobradiça, que a porta aberta esconde. A boca quebrada fica escura: é ela
     que se lê como a linha da porta fechada */
  const [noVao, naPorta] = [comPortas ? [] : tiras, {}];
  for (const [nome, linha] of Object.entries(linhasDasPortas)) {
    riscar(linha, { fechado: true, dosDois: true, em: noVao, ...(comPortas ? { material: 'lataria' } : {}) });
    if (!comPortas) continue;
    const [escura, virada] = [[], []];
    riscar(linha, { fechado: true, em: escura });
    riscar(linha, { fechado: true, perfil: perfilDaFresta.slice(2, 8), em: escura });
    riscar(linha, { fechado: true, perfil: [[-w, -FUNDA], [w, -FUNDA], [w, -1.5], [-w, -1.5]], material: 'lataria', em: virada });
    const daDobradica = caixa([0, X + 60], [0, A.yCintura], [Math.max(...linha.map((p) => p[2])) - 40, 6000], cor('bolsao'));
    naPorta[nome] = [escura[0].comum(daDobradica), escura[1], virada[0].menos(daDobradica)];
  }
  {
    /* o capô: do pé do para-brisa ao nariz, por dentro da crista, e de través acima das luzes */
    const luz = E.luzes.frente;
    const { peEm, xPe } = pesDosVidros.paraBrisa;
    const zDoPe = (s) => noCaminho(C.cabine, [s, peEm(s), 5000], [s, peEm(s), 0], 0, 400)[2];
    const xDaLuz = daLuz(luz).x[0];
    const xCapo = (z) => entre(xPe - 14 * e, xDaLuz + (X - xDaLuz) * 0.52, Math.min(1, Math.max(0, (z - E.basePB[0]) / (luz.zFace - E.basePB[0]))) ** 1.4);
    const linha = [];
    for (let z = zDoPe(Math.min(xPe, xCapo(E.basePB[0]))) + 34; z < luz.zFace + 60; z += PASSO) { const p = deCima(xCapo(z), z); if (!p || p[1] < yDoCapo + 14) break; linha.push(p); }
    const fim = linha.at(-1);
    /* do alto do nariz a linha desce de ponta e vira, com o canto redondo, para a volta de través */
    const volta = arredondarAberto([[fim[0], fim[1] - 6], [fim[0], yDoCapo], [0, yDoCapo]], 34);
    const meia = [...linha, ...repartir(volta, PASSO).map(([x, y]) => dePonta(1)(x, y))].filter(Boolean);
    riscar([...meia, ...meia.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]);
    /* de través no pé do para-brisa, à mesma distância dele */
    const xA = linha[0][0];
    const n = Math.ceil((2 * xA) / PASSO);
    riscar(Array.from({ length: n + 1 }, (_, i) => { const x = entre(-xA - w, xA + w, i / n); return deCima(x, zDoPe(Math.min(Math.abs(x), xPe)) + 34); }));
  }
  const yAltoDeTras = E.luzes.traseira.pecas[0].y[1];
  const xDentro = E.luzes.traseira.pecas[0].x[0] - 40;
  if (E.cacamba) {
    /* a caçamba: o vão dela, a volta que a separa da cabine e a linha da tampa, da capa do para-choque ao piso de dentro */
    const { vao: aberto, sulcos, zDaTampa } = recorteDaCacamba(E, C, { largura: LARGA, funda: FUNDA, xDaLinha: xDentro });
    tiras.push(aberto, ...sulcos, puxadorDaTampa(E, C, yAltoDeTras + 66));
    const linhas = linhasDaCacamba(E, C, { pousado: (de, ate) => noCaminho(C.carro, de, ate, 0, 160), yDaCapa: yDaCapa[1], xDaLinha: xDentro, zDaTampa, passo: PASSO });
    riscar(linhas.cabine);
    riscar(linhas.tampa, { dosDois: true });
  }
  {
    const luz = E.luzes.traseira;
    const { peEm, xPe } = pesDosVidros.vidroTraseiro;
    const zDoPe = (s) => noCaminho(C.cabine, [s, peEm(s), -5000], [s, peEm(s), 0], 0, 400)[2];
    if (C.semTampa) {
      /* a porta de trás leva o vidro: a linha desce ao lado dele, passa por dentro da lanterna e fecha no para-choque */
      const linha = [];
      for (let y = pesDosVidros.vidroTraseiro.yTopo + 26; y > luz.yAte; y -= PASSO) { const s = C.ladoDaCabine(y, E.baseTampa[0]) - 30 * e; linha.push(noCaminho(C.carro, [s, y, -5000], [s, y, 0], 0, 400)); }
      riscar([...linha, ...repartir([[xDentro, luz.pecas[0].y[1] + 30], [xDentro, yDaCapa[1]]], PASSO).map(([x, y]) => dePonta(-1)(x, y))], { dosDois: true });
    } else if (!E.cacamba) {
      const x = Math.min(xPe + 34 * e, X - 95 * e);
      const linha = [];
      for (let z = zDoPe(xPe) - 30; z > luz.zFace - 60; z -= PASSO) { const p = deCima(x, z); if (!p || p[1] < yAltoDeTras + 46) break; linha.push(p); }
      const fim = linha.at(-1);
      const yV = yAltoDeTras + 24;
      linha.push(...repartir(arredondarAberto([[fim[0], fim[1] - 6], [fim[0], yV], [xDentro, yV], [xDentro, yDaCapa[1]]], 30), PASSO).map(([a, b]) => dePonta(-1)(a, b)));
      riscar(linha, { dosDois: true });
      const n = Math.ceil((2 * x) / PASSO);
      riscar(Array.from({ length: n + 1 }, (_, i) => { const s = entre(-x - w, x + w, i / n); return deCima(s, zDoPe(Math.min(Math.abs(s), xPe)) - 30); }));
    }
    /* a capa de cada para-choque: a linha dá a volta na ponta, de arco a arco, embaixo das luzes */
    if (!comPortas) for (const [q, zc, y] of [[1, A.zD, yDaCapa[0]], [-1, A.zT, yDaCapa[1]]]) {
      const linha = [];
      for (let g = -Math.PI / 2; g <= Math.PI / 2; g += PASSO / 900) { const p = noCaminho(C.corpo, [2600 * Math.sin(g), y, zc + q * 2600 * Math.cos(g)], [0, y, zc], 0, 200); if (p && Math.hypot(p[2] - zc, y - A.R) > A.raioDoArco - 8) linha.push(p); }
      riscar(linha);
    }
  }

  /* ---------------------------------------------------------------- as cavas das maçanetas e das placas, e a lataria com os recortes de uma vez */
  /* a maçaneta sai do contorno do perfil, e não da linha já arredondada, para o raio da linha não a mover */
  for (const [nome, contorno] of Object.entries(E.portas)) {
    const pts = limparContorno(contorno);
    const y = Math.min(yAltoDeTras - 14, C.yLinha(0) - 42);
    const meio = (Math.min(...pts.map((p) => p[0])) + Math.max(...pts.map((p) => p[0]))) / 2;
    const { concha, barra } = macaneta(C, doLado, y, longeDaLinha(contornos.portas[nome], y, Math.max(...cortesNaAltura(pts, y).filter((z) => z < meio)) + 42));
    tiras.push(...osDois(concha));
    nosDois('macanetas', `macaneta${nome[0].toUpperCase()}${nome.slice(1)}`, barra, nome);
  }
  const pc = E.paraChoques.dianteiro;
  const yL = daLuz(E.luzes.traseira).y;
  for (const [nome, q, y, meia] of [['placaDianteira', 1, (pc.yDe + pc.yAte) / 2 + 8, Math.min(46, (pc.yAte - pc.yDe) / 2 - 19)], ['placaTraseira', -1, (yL[0] + yL[1]) / 2, Math.min(62, (yL[1] - yL[0]) / 2 - 8)]]) {
    const divisa = alturaDaDivisa(A, yDaCapa[q > 0 ? 0 : 1]);
    /* com as peças separadas a placa da frente desce o que faltar para caber no para-choque */
    const { cava, placa: chapaDela } = placa(C, q, comPortas && q > 0 ? Math.min(y, divisa - DA_DIVISA.placa - meia) : y, meia);
    tiras.push(cava);
    /* a placa abaixo da linha do para-choque é dele, e a cava dela é mais funda que a casca: a peça engrossa atrás */
    const dono = q > 0 ? 'dianteiro' : 'traseiro';
    const { min, max } = chapaDela.caixa();
    const noParaChoque = max[1] < (comPortas ? divisa : yDaCapa[q > 0 ? 0 : 1]);
    if (comPortas && noParaChoque) { const [d, f] = ATRAS_DA_PLACA; reforcos[dono].push({ m: caixa([min[0] - d, max[0] + d], [min[1] - d, Math.min(max[1] + d, divisa - DA_DIVISA.reforco)], q > 0 ? [min[2] - f, 6000] : [-6000, max[2] + f], cor('mascara')) }); }
    por('placas', nome, chapaDela, noParaChoque ? dono : undefined);
  }
  const daPorta = Object.fromEntries(Object.entries(naPorta).map(([nome, dela]) => [nome, lataria.menos(unir([...tiras, ...nasJanelas, ...dela]))]));
  lataria = semLascas(lataria.menos(unir(comPortas ? [...tiras, ...noVao] : tiras)));
  /* a borda do arco: a chapa virada para dentro, um cordão fino que corre rente a ela */
  for (const zc of [A.zD, A.zT]) {
    const linha = [];
    for (let g = -0.42; g <= Math.PI + 0.42; g += 0.05) { const [z, y] = [zc + (A.raioDoArco + 1) * Math.cos(g), A.R + (A.raioDoArco + 1) * Math.sin(g)]; const p = doLado(y, z); if (p && y > A.ySoleira + 20 && p[0] > 0.8 * X) linha.push(p); }
    const cordao = correr(linha, C.corpo, circulo(5, 8).map(([a, b]) => [a, b - 3.4]), cor('lataria', 60));
    lataria = lataria.mais(unir(osDois(cordao)).comum(caixa([-X, X], [0, A.altura], [-6000, 6000], cor('lataria'))));
  }

  /* a linha de cada para-choque separado se corta depois da borda do arco, para a fresta passar também por ela */
  const divisas = comPortas ? divisasDosParaChoques(E, C, yDaCapa) : null;
  if (divisas) lataria = lataria.menos(unir(Object.values(divisas).map((d) => frestaDaDivisa(d, C, perfilDaFresta))));

  /* ---------------------------------------------------------------- as portas em peças, e a carroceria oca */
  let eixos = null;
  let usoDoInterior = null;
  let vao = null;
  const inteira = lataria;
  if (comPortas) {
    const zs = Object.values(contornos.portas).flatMap((l) => l.map((p) => p[0]));
    /* as chapas de dentro só se veem no vão das portas e, no carro sem tampa com interior, também pelo vidro de trás */
    const M = comInterior ? medidasDoInterior(E, C) : null;
    const [zDe, zAte] = [Math.min(...zs, ...(M ? [C.semTampa ? A.zTras : M.parede] : [])) - 60, Math.max(...zs, ...(M ? [M.fogo] : [])) + 60];
    const noTrecho = ([, , z]) => (z < zDe || z > zAte ? Infinity : 1);
    const chapaA = (d, material, fino = 4) => pele('carro', d, material, fino, noTrecho);
    let [cabine, recuada] = [null, null];
    const interior = M && {
      cabine: ({ caixaDasColunas, ...medidas }) => {
        const folga = C.semTampa ? 8 : 5;
        const [colunas, folgadas] = [0, folga].map(caixaDasColunas);
        [cabine, recuada] = [colunas, folgadas].map((c, i) => cabineDoInterior(M, { ...medidas, recuo: folga * i, xDoVidro: C.semTampa ? pesDosVidros.vidroTraseiro.xPe : 0, A, contornos, chapaA, daCabine: (d, material, fino) => pele('cabine', d, material, fino) }).menos(c));
        return unir([cabine, ...aberturasDosVidros.map((f) => f().menos(colunas))]);
      },
      portaMalas: C.semTampa ? { y: M.prateleira - 1, z: M.parede } : null,
      forro: (nome, base, livre) => forroDaPorta(M, { ...livre, base, quem: nome === 'dianteira' ? M.frente : M.tras, yCintura: A.yCintura }),
    };
    const separada = separarPortas({ lataria, daPorta, chapaA, interior, doLado, ladoDaCabine: C.ladoDaCabine, normalEm: (q) => normal(C.carro, q, 1), contornos, junta: JUNTA, A, borracha: C.semTampa ? 3.2 : 2.5, malhaDaPintura: [0.8, 1.5], ...(comCuidado(E) ? { borrachaNoAlto: 7, malhaDoBatente: 0.7 } : {}) });
    ({ carroceria: lataria, eixos, vao } = separada);
    /* onde o alto da coluna de porta, ao abrir, chega à carroceria, ele acaba antes: o vidro inclinado o leva para dentro da fresta. Só recua o carro em que a folga falta */
    for (const c of corpos.filter((q) => q.parte === 'colunas' && q.nome.startsWith('coluna') && q.porta)) {
      const folga = () => folgaAoAbrir([c.m], eixos[c.porta], lataria, COMECO_DO_CURSO);
      if (folga() >= FALTA_AO_ABRIR) continue;
      const era = c.m;
      const yDaDobra = era.caixa().max[1] - 25;
      for (const recua of [0.3, 0.5, 0.8, 1]) { c.m = era.comum(prisma('lado', recuar(contornos.portas[c.porta], w + recua), [0.35 * X, X + 40], cor('borracha')).mais(caixa([0, X + 60], [0, yDaDobra], [-6000, 6000], cor('borracha')))); if (folga() >= FOLGA_DA_COLUNA) break; }
    }
    if (M) { usoDoInterior = { ...M.uso, costuras: {}, ...(C.semTampa ? { prateleira: { y: M.prateleira - 1, z: M.parede } } : {}) }; for (const { parte, nome, par, m, costuras } of pecasDoInterior(M, cabine, recuada)) { corpos.push({ parte, nome, m, par }); if (costuras) usoDoInterior.costuras[nome] = costuras; } }
    for (const [nome, m] of Object.entries(separada.portas)) nosDois('portas', `porta${nome[0].toUpperCase()}${nome.slice(1)}`, m, nome);
    for (const [nome, m] of Object.entries(separada.fitas)) nosDois('colunas', `fita${nome[0].toUpperCase()}${nome.slice(1)}`, m, nome);
    separada.dobradicas.forEach(({ porta, fixa, movel }, i) => {
      const nome = `${porta[0].toUpperCase()}${porta.slice(1)}${i % 2 ? 'DeCima' : 'DeBaixo'}`;
      nosDois('dobradicas', `dobradicaFixa${nome}`, fixa);
      nosDois('dobradicas', `dobradicaMovel${nome}`, movel, porta);
    });
  }

  /* ---------------------------------------------------------------- os para-choques em peças */
  if (divisas) {
    const nasPontas = ([, y, z]) => ((z > A.zD - 60 && y < yDaCapa[0] + 60) || (z < A.zT + 60 && y < yDaCapa[1] + 60) ? 1 : Infinity);
    const separada = separarParaChoques({ lataria, divisas, E, C, reforcos, chapaA: (d, material, fino) => pele('carro', d, material, fino, nasPontas) });
    lataria = separada.carroceria;
    for (const [nome, m] of Object.entries(separada.pecas)) por('paraChoques', `paraChoque${nome[0].toUpperCase()}${nome.slice(1)}`, m, nome);
  }

  /* ---------------------------------------------------------------- as peças que assentam na lataria pronta */
  const semLataria = (m) => m.menos(inteira);
  /* no SUV a ponteira e o pé do retrovisor entram 0,2 mm em quem os segura: cada peça perde triângulos por si, e com as duas faces no mesmo lugar o contato
     de alguns tamanhos acabava com 0,01 mm de vão */
  const entra = C.umaFace || E.cacamba || comPortas ? 0.2 : 0;
  for (const c of corpos) if (c.parte === 'macanetas') c.m = semLataria(c.m);
  {
    const { casco, espelho, pe } = retrovisor(e, triangulo, (y, z) => noCaminho(C.cabine, [X + 80, y, z], [0, y, z], -RECUO_DO_VIDRO)[0]);
    nosDois('retrovisores', 'retrovisor', casco, 'dianteira');
    /* onde o vidro é muito inclinado a beira de baixo da raiz do pé varava a peça e encostava na porta atrás dela: só fica o que está para fora */
    const deFora = (m) => { const p = m.pedacos(); return p.length > 1 ? p.reduce((a, b) => (b.volume() > a.volume() ? b : a)) : m; };
    nosDois('pesDosRetrovisores', 'peDoRetrovisor', deFora(pe.menos(corpos.find((c) => c.nome === 'trianguloEsq').m.andar([-entra, 0, 0]))), 'dianteira');
    nosDois('espelhos', 'espelho', espelho, 'dianteira');
  }
  limpadores(C, RECUO_DO_VIDRO, pesDosVidros.paraBrisa).forEach((m, i) => por('limpadores', `limpador${i + 1}`, semLataria(m)));
  nosDois('escapamento', 'escapamento', ponteira(C, E, xDentro).menos(inteira.andar([0, entra, 0])));
  for (const [nome, zc] of [['dianteira', A.zD], ['traseira', A.zT]]) nosDois('rodas', nome, roda([A.meiaBitola, A.R, zc], A.R, larguraDoPneu, 60));

  corpos.unshift({ parte: 'carroceria', nome: 'carroceria', m: lataria });
  /* cada corpo perde triângulos por si. `cuidado` é o de quem, assim, atravessou a vizinha: a malha inteira, sem o enxugo da biblioteca, e o meio de cada aresta preso à
     forma que havia. Com `cuidado` em `'mais'` o que ela pode se afastar da forma cai a um quinto. `giro` é o quanto uma face pode girar no enxugo, em graus */
  let naTampa = null;
  const maisLeve = ({ parte, nome, m }, cuidado = false, giro = undefined) => {
    /* o enxugo pode fechar uma bolha dentro da porta, entre a concha da maçaneta e o miolo: ela sai como as outras lascas. */
    const deUma = m.enxuto(LASCA);
    /* na caixa das luzes o enxugo da biblioteca às vezes troca a dobra de um fundo por outra, até 1 mm fora do lugar: ali vale a malha inteira, que o
       enxugo seguinte ainda reduz. Os carros já aceitos não têm essa troca à vista, e a malha deles não muda */
    const dobrou = cuidado || (comCuidado(E) && (parte === 'farois' || parte === 'lanternas') && [deUma.menos(m), m.menos(deUma)].some((d) => d.pedacos().some((q) => q.volume() > 20 && grossuraDe(q) > 0.2)));
    /* a caixa da roda corta um canto do assento de trás e o vidro, a ponta do apoio de cabeça; no SUV a porta corta um fio da saída de ar */
    const lasca = { bancos: CANTO_DO_BANCO, ...(comCuidado(E) ? { comandos: 1 } : {}) }[parte];
    const enxuta = parte === 'portas' || parte === 'paraChoques' ? semLascas(deUma) : lasca ? semLascas(deUma, lasca) : dobrou ? m : deUma;
    /* no SUV a caixa da lanterna e a lente dela se atravessavam até 0,43 mm no canto de cima, com 0,4 de limite: a lente perde menos triângulos */
    const lenteDeTras = (C.umaFace || E.cacamba) && parte === 'lentes' && nome.includes('Lanterna');
    return semMigalhas(enxugarMalha(malhaDe(enxuta), { desvio: cuidado === 'mais' ? DESVIO / 5 : comInterior && parte === 'vidros' ? DESVIO_DO_VIDRO : lenteDeTras ? DESVIO / 2 : DESVIO, reflexo, giro, normalEm: daChapa, peloMeio: cuidado === 'mais' ? DESVIO / 2.5 : cuidado || (comCuidado(E) && ['farois', 'lanternas', 'carroceria', 'paraChoques'].includes(parte)) ? 2 * DESVIO : undefined, girarMenos: parte === 'carroceria' ? naTampa : null, escondida: divisas && (parte === 'carroceria' || parte === 'paraChoques') ? { eh: doParaChoqueParaTras, ...ATRAS_DO_PARA_CHOQUE } : null }));
  };
  const leves = corpos.map((c) => maisLeve(c));
  /* a face de dentro do vidro e o corte da borracha seguem a mesma chapa em malhas diferentes, e em alguns tamanhos sobrava entre elas um filme de borracha colado no vidro, de
     até 30 mm: ele sai */
  if (comInterior && noVaoDosVidros(corpos.flatMap((c, i) => (c.nome === 'carroceria' || c.nome === 'paraBrisa' || c.nome === 'vidroTraseiro' ? [{ ...c, ...leves[i] }] : []))).length) {
    corpos[0].m = corpos[0].m.menos(unir(mioloDoVao.map((f) => f())));
    leves[0] = maisLeve(corpos[0]);
  }
  /* os corpos do carro, com o espelho de cada um que tem par */
  const prontos = () => corpos.flatMap(({ parte, nome, par, porta, paraChoque }, i) => {
    const malha = leves[i];
    const da = (lado) => (porta && comPortas ? { porta: `${porta}${lado}` } : {});
    return [{ parte, nome, ...da('Esq'), ...(paraChoque ? { paraChoque } : {}), ...malha }, ...(par ? [{ parte, nome: par, ...da('Dir'), ...espelhada(malha) }] : [])];
  });
  /* pelo vão entre a coluna do carro e a porta de trás, quem senta atrás vê a borda da porta da frente, com 6 mm da cor da chapa por trás da coluna preta. No tamanho em que isso
     passa do limite a borda ganha, atrás da coluna, a cor dela: meio milímetro sai, e a face que fica é de borracha */
  if (usoDoInterior && eixos.traseira) {
    const daqui = prontos();
    const parcela = (olho) => { const v = vistaDe(olho, daqui); return v.filter(semForro).length / v.length; };
    if (['trás à esquerda', 'trás à direita'].some((lugar) => parcela(usoDoInterior.olhos[lugar]) > BORDA_A_VISTA)) {
      const i = corpos.findIndex((c) => c.nome === 'portaDianteiraEsq');
      const zDaBorda = Math.min(...contornos.portas.dianteira.map((p) => p[0])) + MENOR;
      corpos[i].m = corpos[i].m.menos(caixa([0.3 * X, X + 60], [A.yCintura - 40, A.altura], [zDaBorda - 6, zDaBorda + 0.5], cor('borracha')).comum(pele('carro', 12, 'borracha', 4)));
      leves[i] = maisLeve(corpos[i]);
    }
  }
  /* na tampa do SUV, que é quase plana, sobrava em alguns tamanhos uma face comprida que ia da curva do para-choque, ou da borda da lanterna, até o meio da chapa, e a sombra
     voltava até 2,9 graus nela: ali a malha se enxuga de novo, com menos giro */
  if (C.umaFace && Math.max(...Object.values(ondulacaoAtras({ esqueleto: E, campo: C, corpos: [{ ...corpos[0], ...leves[0] }] }))) > ONDA_ATRAS.maxima) {
    const [z, y] = [A.zTras + 420, [E.paraChoques.traseiro.yAte - 20, A.yBaseTampa + 40]];
    naTampa = { em: (p) => p[2] < z && p[1] > y[0] && p[1] < y[1], giro: ONDA_ATRAS.giro };
    leves[0] = maisLeve(corpos[0]);
  }
  /* o corte e o enxugo mexem nas faces da chapa depois de ela pronta: onde uma acaba girada ou longe dela o enxugo gira menos, e a que continua longe se reparte */
  const daChapaDeFora = (etiqueta) => etiqueta?.campo === C.carro && !etiqueta.recuo && etiqueta.material === 'lataria';
  const foraDaChapa = (c, i) => { if (!['carroceria', 'portas', 'paraChoques'].includes(c.parte)) return false; const { giro, longe } = piorFace(leves[i], C.carro, daChapaDeFora); return giro > CHAPA_PRONTA.giro || longe > CHAPA_PRONTA.longe; };
  corpos.forEach((c, i) => {
    const ruim = () => foraDaChapa(c, i);
    if (!ruim()) return;
    leves[i] = semDobras(leves[i]);
    if (!ruim()) return;
    leves[i] = semDobras(maisLeve(c, false, 4));
    if (ruim()) leves[i] = encostarNaChapa(leves[i], C.carro, daChapaDeFora, CHAPA_PRONTA);
  });
  /* duas peças de uma caixa de luz, cortadas uma pela outra, que prontas ainda ocupam o mesmo lugar saem de novo, com cuidado */
  const daParte = (parte) => corpos.flatMap((c, i) => (c.parte === parte ? [i] : []));
  const solidos = new WeakMap();
  const solidoPronto = (k) => { if (!solidos.has(leves[k])) solidos.set(leves[k], solido(leves[k], cor(corpos[k].parte))); return solidos.get(leves[k]); };
  const seAtravessam = ([i, j]) => { const [a, b] = [i, j].map(solidoPronto); return a.comum(b).pedacos().some((q) => q.volume() > 20 && grossuraDe(q) > SE_ATRAVESSAM); };
  for (const par of [daParte('farois'), daParte('lanternas')]) {
    if (par.length !== 2 || !seAtravessam(par)) continue;
    for (const i of par) leves[i] = maisLeve(corpos[i], true);
    if (!seAtravessam(par)) continue;
    /* o corte da biblioteca deixou na caixa um canto da óptica: o pedaço comum, tirado das malhas prontas, sai dela */
    const [caixaDaLuz, optica] = par.map((i) => solido(leves[i], cor('mascara')));
    corpos[par[0]].m = corpos[par[0]].m.menos(caixaDaLuz.comum(optica));
    leves[par[0]] = maisLeve(corpos[par[0]], true);
  }
  /* o vidro de trás curvo, pousado na borda dele, perdia o ponto do meio e entrava na chapa */
  const deTras = corpos.findIndex((c) => c.nome === 'vidroTraseiro');
  if (seAtravessam([deTras, 0])) leves[deTras] = maisLeve(corpos[deTras], 'mais');
  /* a carroceria e as peças de alguns tamanhos do SUV longo, com o farol de mais facetas, passavam de 250 mil triângulos: o que falta tirar sai de dentro das luzes e da cabine */
  const contar = () => corpos.reduce((n, { par }, i) => n + leves[i].triangulos.length * (par ? 2 : 1), 0);
  if (comPortas) for (const partes of ALIVIO) {
    if (contar() <= TETO_DE_TRIANGULOS[comInterior ? 'interior' : 'portas']) break;
    const eram = [...leves];
    corpos.forEach(({ parte }, i) => { if (partes.includes(parte)) leves[i] = enxugarMalha(leves[i], { desvio: DESVIO, normalEm: daChapa, peloMeio: 2 * DESVIO, ...(['carroceria', 'portas', 'paraChoques'].includes(parte) ? { escondida: FORA_DA_CHAPA } : { reflexo: REFLEXO_DE_DENTRO }) }); });
    for (const parte of partes) { const par = daParte(parte); if ((parte === 'farois' || parte === 'lanternas') && seAtravessam(par)) for (const i of par) leves[i] = eram[i]; }
  }
  /* a bancada recusa a parte que tem uma face de área menor que a do tamanho dela, contado na meia diagonal, em metro, com os dois lados do carro */
  const semFinas = () => {
    for (const parte of new Set(corpos.map((c) => c.parte))) {
      const caixas = daParte(parte).map((i) => [0, 1, 2].map((k) => leves[i].vertices.reduce(([a, b], p) => [Math.min(a, p[k]), Math.max(b, p[k])], [Infinity, -Infinity])).map(([a, b], k) => (k === 0 && corpos[i].par ? [Math.min(a, -b), Math.max(b, -a)] : [a, b])));
      const meia = Math.hypot(...[0, 1, 2].map((k) => Math.max(...caixas.map((q) => q[k][1])) - Math.min(...caixas.map((q) => q[k][0])))) / 2000;
      for (const i of daParte(parte)) leves[i] = semFacesFinas(leves[i], FACE_SEM_AREA * meia * meia);
    }
  };
  semFinas();
  /* cada peça perde triângulos por si, e a que assenta na vizinha acabava, em alguns tamanhos, mais funda nela do que a bancada aceita */
  const carroceria = naBancada(leves[corpos.findIndex((c) => c.nome === 'carroceria')]);
  const entraNela = (i) => (corpos[i].par ? [1, -1] : [1]).some((lado) => quantoEntra(lado > 0 ? leves[i] : espelhada(leves[i]), carroceria) > ENTRA_DEMAIS);
  const ponta = corpos.findIndex((c) => c.parte === 'escapamento');
  if (entraNela(ponta)) { corpos[ponta].m = ponteira(C, E, xDentro).menos(inteira.andar([0, entra / 4, 0])); leves[ponta] = maisLeve(corpos[ponta], true); }
  corpos.forEach((c, i) => { if (c.parte === 'vidros' && !(comPortas && c.porta) && entraNela(i)) leves[i] = maisLeve(c, 'mais'); });
  /* a moldura da entrada de ar, em dois tamanhos do SUV curto, tinha uma lâmina de 250 mm rente ao pé do para-choque dentro da lataria, que nenhum cuidado no enxugo tira: ela sai */
  const daEntrada = corpos.findIndex((c) => c.nome === 'molduraDaEntradaDeAr');
  if (!comPortas && daEntrada >= 0 && entraNela(daEntrada)) { corpos[daEntrada].m = semLascas(corpos[daEntrada].m.menos(solido(leves[0], cor('molduras')))); leves[daEntrada] = maisLeve(corpos[daEntrada], true); }
  if (comPortas) corpos.forEach(({ parte, porta }, i) => {
    if (parte !== 'vidros' || !porta) return;
    const dela = corpos.findIndex((c) => c.parte === 'portas' && c.porta === porta);
    for (const [k, cuidado] of [[i, true], [dela, true], [i, 'mais']]) { if (quantoEntra(leves[i], naBancada(leves[dela])) <= ENTRA_DEMAIS) break; leves[k] = maisLeve(corpos[k], cuidado); }
  });
  /* com as peças separadas a mesma regra vale para toda peça que assenta em outra: o que ainda ocupa o lugar de quem a segura sai dela, medido nas malhas prontas. O garfo da dobradiça
     fica ao lado da porta que gira nele */
  const donoDe = (c) => {
    if (c.parte === 'dobradicas' && !c.porta) return corpos.findIndex((o) => o.parte === 'portas' && c.nome.toLowerCase().includes(o.porta));
    if (['colunas', 'vidros'].includes(c.parte) && c.porta) return corpos.findIndex((o) => o.parte === 'portas' && o.porta === c.porta);
    if (c.parte === 'molduras' && c.paraChoque) return corpos.findIndex((o) => o.parte === 'paraChoques' && o.paraChoque === c.paraChoque);
    return ASSENTAM.includes(c.parte) ? corpos.findIndex((o) => o.nome === 'carroceria') : -1;
  };
  if (comPortas) corpos.forEach((c, i) => {
    const dono = donoDe(c);
    if (dono < 0) return;
    /* a peça dos dois lados que assenta na carroceria se mede contra os dois lados dela */
    const dosDois = c.par && !corpos[dono].par;
    const entraNoDono = () => seAtravessam([i, dono]) || (dosDois ? [leves[i], espelhada(leves[i])] : [leves[i]]).some((m) => quantoEntra(m, naBancada(leves[dono])) > ENTRA_DEMAIS);
    if (!entraNoDono()) return;
    const doDono = solido(leves[dono], cor(c.parte));
    c.m = semLascas(dosDois ? c.m.menos(doDono).menos(espelhar(doDono)) : c.m.menos(doDono));
    for (const cuidado of [true, 'mais']) { leves[i] = maisLeve(c, cuidado); if (!entraNoDono()) return; }
    if (c.parte !== 'bancos') return;
    /* o banco passa por cima da soleira com 1 mm de beirada, que o enxugo troca por uma rampa dentro dela: o pé dele se afasta dos lados */
    c.m = semLascas([-1, 1].reduce((m, q) => m.menos(doDono.andar([q * DO_LADO, SOBRE_A_SOLEIRA, 0])), c.m));
    leves[i] = maisLeve(c, 'mais');
  });
  semFinas();
  /* o alívio pode dobrar uma face da chapa sobre a vizinha, ou afastá-la até a beira do limite */
  if (comPortas) {
    corpos.forEach((c, i) => {
      if (!foraDaChapa(c, i)) return;
      leves[i] = semDobras(leves[i]);
      if (foraDaChapa(c, i)) leves[i] = encostarNaChapa(leves[i], C.carro, daChapaDeFora, CHAPA_PRONTA);
    });
    semFinas();
  }
  return { campo: C, contornos, linhasDasPortas, ...(divisas ? { divisas } : {}), voltasDasLentes, chapa, eixos, vao, usoDoInterior, corpos: prontos() };
}
