/* realista-niveis.js — os níveis leves do robô realista, todos tirados da carcaça lisa pela redução de `realista-reducao.js`: o que muda nela chega a eles sem trabalho à parte.
 *   principal  o personagem visto de perto num jogo de computador: os 56 ossos, com os dedos que dobram, uma malha e quatro materiais;
 *   perto      o do pacote no computador: os 24 ossos comuns, uma malha e três materiais, com os dedos numa pose fixa;
 *   longe      o de celular, e de longe no computador: os 24 ossos e dois materiais, que o pacote junta num só.
 * Cada linha de `NIVEIS_LEVES` declara `flecha`, o quanto a superfície pode se afastar, em mm, e `por`, a flecha de algumas peças; `fora`, as peças que saem; `juntos`, as que viram um volume só; `lados`, os de cada
 * motor; `quina`, o ângulo abaixo do qual a luz é contínua; e `dedos`, a pose fixa. Os nomes são expressões sobre o nome da peça sem o lado. Milímetro no repouso; o lado direito é o espelho do esquerdo. */
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { cruz, girar, menos, soma, unitario, vezes, escalar } from '../../../modulos/movimento/src/vetor.js';
import { casca, espelhar } from './carcaca-solidos.js';
import { arvore, perto, voltas } from './realista-contato.js';
import { envolver, iluminar, reduzir } from './realista-reducao.js';
import { MODELO, noModelo, pecaNoPorte, porteDaFicha, soltarMenos } from './realista-porte.js';
import { comMaoRelaxada, montarRealista } from './realista.js';

/* as falanges que viram um volume: duas por dedo, ou uma só */
const QUATRO = ['indicador', 'medio', 'anelar', 'minimo'];
const DUAS_FALANGES = { ...Object.fromEntries(QUATRO.flatMap((d) => [[`${d}-1`, `${d}-1`], [`${d}-2`, `${d}-2|${d}-2-ponta`]])), 'polegar-2': 'polegar-2', 'polegar-3': 'polegar-3|polegar-3-ponta' };
const DEDO_INTEIRO = { ...Object.fromEntries(QUATRO.map((d) => [d, `${d}-1|${d}-2|${d}-2-ponta`])), polegar: 'polegar-[123]|polegar-3-ponta' };
/* o que não se vê a partir de uns três metros */
const MIUDO = 'pinos-.*|parafusos.*|pontos-da-coxa|botao-do-dorso|sensor-.*|emissor|lente.*|luz-da-bateria|luzes-.*|.*-por-baixo|.*-pinos|.*-almofada|.*-cabeca|.*-no|aro-d[ao]-tampa.*|tampa-de-fora-.*|tampa-do-(ombro|tornozelo|quadril).*|moldura-do-sensor|tomadas.*|tampas-.*|puxador.*|contorno-.*|aletas.*|mancal.*|moldura-de-tras.*|placa-da-bacia|saida-de-ar|painel-do-flanco|modulo.*|testa|fundo-do-pescoco|anel-da-coxa';

/** Por motor, sem o lado: os lados do disco, `fase`, a volta do primeiro canto em partes de lado, para o canto não furar a carcaça, as faces com chanfro (-1 a de menor posição no eixo, 1 a de maior, no lado esquerdo) e o rego do meio da borda, onde o realista os deixa à vista. */
const DISCOS_DO_PRINCIPAL = {
  tronco: { n: 24, rego: true }, 'quadril-inclinar': { n: 16, faces: [1] }, 'quadril-abrir': { n: 20, faces: [-1], rego: true }, coxa: { n: 16 }, canela: { n: 20, faces: [-1, 1], rego: true }, tornozelo: { n: 16, faces: [1] },
  pe: { n: 16, faces: [-1, 1] }, 'ombro-inclinar': { n: 16 }, 'ombro-abrir': { n: 20 }, braco: { n: 20 }, antebraco: { n: 20, rego: true }, mao: { n: 16 },
};

export const NIVEIS_LEVES = Object.freeze({
  principal: {
    ossos: 56, flecha: 0.84, quina: 32, materiais: { borracha: 'preto', vidro: 'preto' },
    por: { 'polegar-.*': 0.28, 'canela|casco|capa-do-ombro|coxa|quadril': 0.7, 'peito|costas': 0.5, gola: 1.1, [`(${QUATRO.join('|')}|polegar)-.*|aros-dos-motores|anel-do-braco`]: 0.34, 'colar-do-ombro|aro-.*|tampa-de-fora.*|tampa-do-(ombro|tornozelo|quadril).*|lente.*|camera|luz-do-rosto|moldura-do-rosto': 0.3 },
    fora: '.*-pinos|pontos-da-coxa|parafusos.*', juntos: {}, lados: DISCOS_DO_PRINCIPAL,
  },
  perto: {
    ossos: 24, flecha: 2.7, quina: 45, materiais: { borracha: 'preto', vidro: 'preto', usinado: 'prata' },
    por: { 'luz-do-rosto|moldura-do-rosto': 1.7, [`casco|vao-da-bateria|(${QUATRO.join('|')}|polegar).*|flange-do-quadril|aros-dos-motores`]: 2, gola: 2.2, 'miolo-do-peito': 5, 'saia-do-pescoco': 1, 'bacia|colar-do-ombro|anel-do-antebraco|sola|dorso-da-mao|lado-do-rosto|capa-do-ombro': 3.2, 'orelhas-do-pe': 3.4 },
    claro: 'miolo-do-peito', fora: MIUDO, juntos: { ...DUAS_FALANGES, 'disco-da-cintura': 'disco-.*', pescoco: '(coluna|faces|giro)-do-pescoco' },
    lados: { tronco: { n: 8 }, 'quadril-abrir': { n: 8 }, canela: { n: 10 }, antebraco: { n: 8 }, 'quadril-inclinar': { n: 6 }, 'ombro-abrir': { n: 6 }, braco: { n: 6 }, mao: { n: 6, fase: 0 }, coxa: { n: 6, fase: 0 }, resto: { n: 5 } },
    dedos: { indicador: [7, 19, 0], medio: [11, 23, 0], anelar: [14, 27, 0], minimo: [19, 32, 0], polegar: [0, 10, 15] },
  },
  longe: {
    ossos: 24, flecha: 7.4, quina: 70, materiais: { borracha: 'preto', vidro: 'preto', usinado: 'prata' },
    por: { [`(${QUATRO.join('|')}|polegar).*`]: 3.2, 'flange-do-ombro|sola': 4.5, 'casco|lado-do-rosto': 5.5, 'peito|costas': 9, 'capa-do-ombro': 6.4, quadril: 5.2, bacia: 8.5, gola: 9, 'miolo-do-peito': 30 },
    claro: 'miolo-do-peito', fora: `${MIUDO}|moldura-.*|luz-.*|vao-.*|tampa-.*|camera|lingua.*|cubo.*|orelhas.*|aro-.*|aros-.*|berco.*|flange-do-quadril`,
    juntos: { ...DEDO_INTEIRO, pescoco: '(coluna|faces|giro|saia)-do-pescoco|braco-do-queixo', 'colar-do-ombro': 'colar-do-ombro', 'disco-da-cintura': 'disco-.*|travessao-da-cintura', 'saia-da-cintura': 'saia-da-cintura', 'manga-do-punho': 'manga-do-punho', 'anel-do-antebraco': 'anel-do-antebraco' },
    lados: { tronco: { n: 6 }, canela: { n: 8 }, antebraco: { n: 6 }, 'quadril-abrir': { n: 6 }, 'ombro-inclinar': { n: 4 }, 'quadril-inclinar': { n: 4 }, pe: { n: 4 }, coxa: { n: 4 }, braco: { n: 4 }, 'ombro-abrir': { n: 4 }, mao: { n: 4 }, resto: { n: 5 } },
    dedos: { indicador: [3, 8, 0], medio: [11, 10, 0], anelar: [14, 20, 0], minimo: [19, 32, 0], polegar: [-4, 6, 8] },
  },
});
/** O que cabe no arquivo de cada nível. */
export const TETOS_DOS_NIVEIS = Object.freeze({
  principal: { triangulos: 20000, vertices: 22000, materiais: 4, malhas: 1 },
  perto: { triangulos: 4500, vertices: 5400, materiais: 3, malhas: 1 },
  longe: { triangulos: 1800, vertices: 2250, materiais: 2, malhas: 1 },
});

const semLado = (nome) => nome.replace(/\.[ED]$/, '');
const casa = (nomes, peca) => new RegExp(`^(${nomes})$`).test(semLado(peca.nome));
export const dobradas = (q) => arvore(q.faces.map((f) => f.map((i) => q.vertices[i])));
/* o que as medidas leem: a cor diz a densidade e quem é a sola */
const cor = (q) => (q.motor ? 'motor' : q.nome.startsWith('sola') ? 'sola' : 'carcaca');

/* o motor com poucos lados, no lugar e com as medidas dele; a luz é a do disco cheio */
const REGO = 1.6;
function disco(cheio, { n, faces = [], rego = false, fase = 0.5 }, quina) {
  const { eixo, centro, diametro, espessura } = cheio.motor, r = diametro / 2, h = espessura / 2, b = Math.min(3, h * 0.25);
  const perfil = [...(faces.includes(-1) ? [[r - b, -h], [r, -h + b]] : [[r, -h]]), ...(rego ? [[r, -REGO], [r - REGO, 0], [r, REGO]] : []), ...(faces.includes(1) ? [[r, h - b], [r - b, h]] : [[r, h]])];
  const malha = casca(perfil.map(([raio, ao]) => Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * (i + fase)) / n, p = [...centro];
    p[eixo] += ao; p[(eixo + 1) % 3] += raio * Math.cos(t); p[(eixo + 2) % 3] += raio * Math.sin(t);
    return p;
  })), 40);
  return { ...cheio, ...malha, normais: iluminar(malha, cheio, quina) };
}

/* A face coberta por outras peças do mesmo osso (a de motor, por qualquer peça) não se vê: o canto dela toma a normal que o ponto já tem, e não custa vértice no arquivo. */
function poupar(pecas) {
  const arvores = pecas.map(dobradas);
  return pecas.map((q, n) => {
    const vizinhas = arvores.filter((_, k) => k !== n && (q.motor || pecas[k].osso === q.osso));
    const coberta = q.faces.map((f) => {
      const P = f.map((v) => q.vertices[v]), meio = [0, 1, 2].map((e) => (P[0][e] + P[1][e] + P[2][e]) / 3), normal = unitario(cruz(menos(P[1], P[0]), menos(P[2], P[0])));
      /* o meio e os três cantos puxados para o meio, um passo à frente da face, todos dentro da mesma vizinha */
      const pontos = [meio, ...P.map((v) => v.map((x, e) => x + (meio[e] - x) * 0.05))].map((v) => v.map((x, e) => x + normal[e] * 0.2));
      return pontos.every((v) => vizinhas.some((a) => voltas(a, v) !== 0));
    });
    const de = new Map();
    for (const visivel of [true, false]) q.faces.forEach((f, i) => { if (coberta[i] !== visivel) f.forEach((v, k) => { if (!de.has(v)) de.set(v, q.normais[i][k]); }); });
    return { ...q, normais: q.normais.map((l, i) => (coberta[i] ? q.faces[i].map((v) => de.get(v)) : l)) };
  });
}

/* o canto cuja luz ficou do lado oposto ao da face toma a direção dela: noutro porte a face que estava coberta pode aparecer, e a que vai de uma zona a outra do corpo gira mais que a luz */
const aoLadoDaFace = (q) => ({ ...q, normais: q.faces.map((f, i) => {
  const [a, b, c] = f.map((v) => q.vertices[v]), n = unitario(cruz(menos(b, a), menos(c, a)));
  return q.normais[i].map((l) => (escalar(l, n) < 0 ? n : l));
}) });

/* as peças nos ossos do nível: a de um osso que ele não tem vai, na pose `dedos`, para o primeiro osso acima que ele tem */
function nosOssos(cheio, motores, dedos) {
  const tem = new Set(motores.ossos.map((o) => o.nome)), prep = prepararEsqueleto(cheio.motores), de = (nome) => cheio.motores.ossos[prep.indice.get(nome)];
  const corpo = cinematicaDireta(prep, lerClipe(prep, comMaoRelaxada({ duracao: 1, repete: false, canais: [] }, cheio.motores, {}, dedos)).postura(0));
  const acima = (nome) => (tem.has(nome) ? nome : acima(de(nome).pai));
  return (q) => {
    if (tem.has(q.osso)) return q;
    const i = prep.indice.get(q.osso), pivo = vezes(de(q.osso).pivo, 1000), giro = corpo.orientacoes[i], o = vezes(corpo.posicoes[i], 1000);
    return { ...q, osso: acima(q.osso), vertices: q.vertices.map((v) => soma(o, girar(giro, menos(v, pivo)))), normais: q.normais.map((l) => l.map((n) => girar(giro, n))) };
  };
}

function juntarPecas(pecas, nome, quais) {
  const l = pecas.filter((q) => casa(quais, q));
  if (!l.length || l.some((q) => q.osso !== l[0].osso)) throw new Error(`"${nome}" junta peças de ossos diferentes ou nenhuma: ${l.map((q) => `${q.nome} em ${q.osso}`).join(', ')}`);
  const material = l.some((q) => q.material === 'prata') ? 'prata' : l[0].material, lado = l.some((q) => q.nome.endsWith('.E')) ? '.E' : '';
  return [...pecas.filter((q) => !l.includes(q)), { nome: nome + lado, osso: l[0].osso, material, ...envolver(l) }];
}

/** As peças do nível, cada uma num osso de `motores`, tiradas de `cheio`, o robô de `montarRealista`. */
export function pecasDoNivel(cheio, motores, { flecha, quina, por, fora, juntos, lados, materiais, dedos, claro }) {
  const esquerdas = cheio.blocos.filter((q) => !q.nome.endsWith('.D') && !casa(fora, q)).map(nosOssos(cheio, motores, dedos));
  const pecas = Object.entries(juntos).reduce((l, [nome, quais]) => juntarPecas(l, nome, quais), esquerdas), arvores = new Map(pecas.map((q) => [q, dobradas(q)]));
  const prontas = pecas.flatMap((q) => {
    if (q.motor) return [disco(q, lados[q.motor.osso.replace(/\.E$/, '')] ?? lados.resto, quina)];
    /* quanto o ponto está fundo na peça do mesmo osso que o esconde; a peça toda escondida sai */
    const vizinhas = pecas.filter((o) => o !== q && o.osso === q.osso).map((o) => arvores.get(o));
    const folga = (v) => vizinhas.reduce((m, a) => (voltas(a, v) === 0 ? m : Math.max(m, Math.sqrt(perto(a, v, 1e12)))), 0);
    if (q.vertices.every((v) => folga(v) > flecha)) return [];
    return [{ ...q, ...reduzir(q, Object.entries(por).find(([nomes]) => casa(nomes, q))?.[1] ?? flecha, { folga, quina }) }];
  });
  const direita = (q) => ({ ...q, ...espelhar(q), nome: q.nome.replace(/\.E$/, '.D'), osso: q.osso.replace(/\.E$/, '.D'), ...(q.motor ? { motor: cheio.blocos.find((o) => o.nome === q.nome.replace(/\.E$/, '.D')).motor } : {}) });
  return poupar(prontas.flatMap((q) => (q.nome.endsWith('.E') ? [q, direita(q)] : [q]))).map((q) => ({ ...q, material: claro && casa(claro, q) ? 'prata' : materiais[q.material] ?? q.material, cor: cor(q) }));
}

/* A pose fixa serve ao braço caído e à caixa na mão, e no robô de referência o indicador fica rente a ela: nos outros portes os dedos fecham 15% menos, para não raspar. */
const DEDOS_FIXOS = 0.85;
/* A pose dos dedos fixos muda com o lugar que a mão tem, e com ela a conta de triângulos: quando passa do teto, a flecha cresce de 1 em 1% até caber. */
function noTeto(nome, desenho, nivel) {
  const motores = nivel.ossos === 24 ? desenho.deMotores : desenho.motores;
  for (let n = 0; ; n += 1) {
    const pecas = pecasDoNivel(desenho, motores, { ...nivel, flecha: nivel.flecha * (1 + n / 100) });
    if (n === 10 || pecas.reduce((s, q) => s + q.faces.length, 0) <= TETOS_DOS_NIVEIS[nome].triangulos) return pecas;
  }
}

/** O robô no nível `nome` de `NIVEIS_LEVES`, no formato de `montarRealista`, que as medidas e o exportador aceitam; `cheio` é o completo da mesma ficha, para quem já o montou. */
export function montarNivel(ficha, nome, cheio = montarRealista(ficha)) {
  if (!Object.hasOwn(NIVEIS_LEVES, nome)) throw new Error(`nível desconhecido "${nome}"; aceitos: ${Object.keys(NIVEIS_LEVES).join(', ')}`);
  const nivel = NIVEIS_LEVES[nome];
  /* a redução se faz uma vez, nas medidas em que as peças foram desenhadas, e o resultado vai ao porte da ficha: os triângulos são os mesmos em todo robô */
  const porte = noModelo(ficha) ? null : porteDaFicha(ficha), desenho = porte ? montarRealista({ ...ficha, ...MODELO }) : cheio;
  /* o esqueleto de 24 ossos não tem os dos dedos, e a pose que o movimento traz para eles não faz nada */
  const motores = nivel.ossos === 24 ? cheio.deMotores : cheio.motores;
  return { ...cheio, motores, blocos: porte ? noTeto(nome, desenho, { ...nivel, dedos: nivel.dedos && soltarMenos(porte, nivel.dedos, DEDOS_FIXOS) }).map((q) => aoLadoDaFace(pecaNoPorte(porte, q))) : noTeto(nome, cheio, nivel) };
}
