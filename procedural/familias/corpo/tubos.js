/* tubos.js — a malha de um corpo a partir de cadeias de ossos, em milímetro: um tubo por cadeia, com seções declaradas ao longo de cada osso, e a
   costura de cada ramo na parede ou na ponta do tubo de que ele sai. Não conhece humanoide: a cadeia, as seções e as ligações são dados do perfil.

   Um tubo é `{ id, ossos, ponta, lados, frente, lado, espelha?, raiz?, inicio, secoes }`. `ossos` dá o eixo pelos pivôs do esqueleto, e `ponta` é o fim do
   último osso; `de` troca o começo do eixo, no ramo que não sai do pivô. `frente` e `lado` são, no começo do tubo, as direções do ponto 0 da volta e do ponto a um quarto dela; o tubo que dobra leva as duas consigo.
   `espelha` faz também o tubo do outro lado, com os ossos do `par`. `raiz` é o osso de que o ramo sai, com que o começo dele divide o peso.

   Uma seção é `{ osso, em, largura, frente, tras, ... }`: `em` é a fração do osso, e as três medidas são meias larguras para o lado, para a frente e para trás.
   Opcionais: `desloca` [lado, frente]; `sobe`, `tomba` e `empina`, quanto o anel avança no eixo nos dois lados, no lado positivo e na frente; `quina`, de 2 (elipse)
   a 6 (quase um retângulo); `eixo`, a normal do anel; `zona`, o nome das faces dali à seção seguinte; `marca`, o nome com que uma janela a cita.
   `pesoDoLado`, `{ osso, de, tira, frente, tras }`, só em tubo que não se espelha, muda o peso dos pontos do anel fora do meio. Conta o quanto o ponto está de lado, de 0 no
   meio a 1 no ponto mais de lado: `tira` perde pouco peso perto do meio e todo no ponto mais de lado (a quarta potência desse tanto), e o resto de `tira` e de `de` vai inteiro para o `osso` do lado do ponto (no x negativo, o par dele) quando
   esse tanto, vezes `frente` na frente do anel ou `tras` atrás, chega a 0,5, e para `de` quando não chega. Com dois ossos por ponto, repartir entre três largaria o menor deles.
   `pesos` vale o mesmo no anel inteiro; este é o que acompanha um membro de um lado sem levar o outro junto.

   O começo do ramo: `{ janela: { tubo, aneis: [marca, marca], lados: [de, ate] } }` abre um vão retangular na parede do outro tubo, e o contorno do vão é o primeiro
   anel do ramo; `{ metade: { tubo } }` usa metade do anel de baixo de um tubo cujo `inicio` é `{ divide: { meio, desce } }`. Sem um nem outro, a ponta é tampada.
   Na janela, `boca` é opcional e desenha a emenda: move o contorno e o primeiro anel, muda o peso deles e põe entre os dois um laço que não dá a volta toda.
   Cada valor é `[constante, alto, frente, meio]` e vale em volta da boca como `c + alto·u + frente·f + meio·(u² − ½)`, com u de −1 embaixo a 1 no alto do anel e f
   de −1 atrás a 1 na frente. Os comprimentos são em raios do primeiro anel do ramo, para o desenho acompanhar a largura dele; x inverte no tubo espelhado.
   `{ osso, de, contorno: { desliza, x, y, paraOsso, paraAnel }, anel: { abre, avanca, paraOsso }, laco: { desde, em, paraAnel, estufa } }`: `desliza` é a fração
   do caminho até o anel. No `contorno`, `paraOsso` positivo é a fração do peso dos ossos `de` que vai para o `osso`, e negativo é a fração do peso que o ponto já tem no
   `osso` e que volta ao primeiro de `de`; no `anel`, é a fração de todo o peso que vai para o `osso`, e o negativo vale zero.
   `paraAnel` a fração que o ponto toma do peso do anel, `abre` afasta do eixo da boca e `avanca` vai ao longo dele. O laço existe onde o ponto está
   pelo menos `desde` abaixo do alto (0 no alto, 1 embaixo), na fração `em` do caminho, `estufa` para fora. O laço é opcional, e com `soPerto` sai da versão de longe.
   `suaviza` no tubo troca, na costura dele, o do perfil. O perfil declara em `esqueleto` o esqueleto para que foi medido, e outro é recusado.
   `feridas` são `{ aneis: [de, ate], lados: [de, ate], so?, ... }`, com as medidas de `ferida.js`: a ferida se abre dentro desse trecho da parede, e `beira` é a
   zona da pele em volta. `so` ('proprio' ou 'par') escolhe um lado do corpo no tubo que se espelha, e `meio` ({ osso, em }) põe o meio dela noutro ponto do trecho.
   `fim` divide a ponta do tubo em ramos, no lugar da tampa: `{ anel, meios?, ramos }`. `anel` diz onde fica cada ponto do último anel, em milímetro, e `meios`, `[{ em, ponto }]`,
   põe pontos no meio de um lado dele: `em` 2,5 é o que fica entre o 2 e o 3. Um ramo é `{ id, contorno, aneis, ponta, vinco? }`: `contorno` são os pontos do anel de que ele sai, na
   ordem da volta, `aneis` as voltas seguintes, cada uma com a mesma quantidade de pontos, e `ponta` o ponto que o fecha. Os ramos repartem o anel inteiro: cada lado da volta é
   de um só, e o corte entre dois é o mesmo par de pontos nos dois, em sentidos contrários. O que não fecha é recusado, com o lado que sobra. O peso é o do último anel.
   `vinco`, na seção ou no ramo, é o ângulo de sombreado das faces dali, em graus, quando não é o do corpo.
   Com `mapa` (`mapa-da-imagem.js`), cada canto de face leva também a coordenada dele na imagem, em `cantos`; a malha é a mesma com ele e sem ele.
   A quantidade de lados do ramo tem de ser a de pontos do contorno: assim a costura é ponto a ponto, só de quadriláteros, sem face sobrando nem faltando. */
import { FERIDA_DO_CORPO, abrirNaPele } from './ferida.js';
import { conferirPele } from './medidas.js';
import { cruz, deMatriz, escalar, girar, menos, perpendicular, soma, tamanho, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';

export class ErroDosTubos extends Error { constructor(m) { super(`corpo: ${m}`); this.name = 'ErroDosTubos'; } }
const nao = (m) => { throw new ErroDosTubos(m); };
const degrau = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
const espelhado = (p) => [p[0] === 0 ? 0 : -p[0], p[1], p[2]];
/* quatro casas, passando por sete: o valor que cai em cima do meio não muda com o último bit do seno */
const quatroCasas = (c) => Math.round(Math.round(c * 1e7) / 1e3) / 1e4 + 0;
const misturar = (a, b, u) => a + (b - a) * u;

/* o menor giro que leva uma direção a outra */
function giroEntre(a, b) {
  const eixo = cruz(a, b); const s = tamanho(eixo);
  if (s < 1e-9) return [0, 0, 0, 1];
  const [x, y, z] = vezes(eixo, 1 / s); const c = escalar(a, b); const t = 1 - c;
  return deMatriz([[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]);
}

const BOCA = { contorno: ['desliza', 'x', 'y', 'paraOsso', 'paraAnel'], anel: ['abre', 'avanca', 'paraOsso'], laco: ['em', 'paraAnel', 'estufa'] };
function conferirBoca(boca, onde, dado) {
  const { osso, de, contorno, anel, laco, ...resto } = boca; const q = `${onde}: a boca da janela`;
  const estranho = Object.keys(resto)[0] ?? Object.entries(BOCA).flatMap(([g, l]) => Object.keys(boca[g] ?? {}).filter((c) => !l.includes(c) && !(g === 'laco' && (c === 'desde' || c === 'soPerto'))).map((c) => `${g}.${c}`))[0];
  if (estranho) nao(`${q} tem '${estranho}', que não existe`);
  if (!dado.has(osso) || !Array.isArray(de) || !de.length || !de.every((n) => dado.has(n))) nao(`${q} cita osso que o esqueleto não tem (osso '${osso}', de ${JSON.stringify(de)})`);
  for (const [g, l] of Object.entries(BOCA)) for (const c of g === 'laco' && laco === undefined ? [] : l) { const a = boca[g]?.[c]; if (!(Array.isArray(a) && a.length === 4 && a.every(Number.isFinite))) nao(`${q} precisa de ${g}.${c} como [constante, alto, frente, meio]; veio ${JSON.stringify(a)}`); }
  if (laco && !(laco.desde >= 0 && laco.desde <= 1)) nao(`${q} tem laco.desde ${laco.desde}; use uma fração de 0 a 1`);
}

/* a volta do último anel com os pontos do meio, e o que os ramos fazem de cada lado dela */
const voltaDoFim = (lados, meios) => [...Array.from({ length: lados }, (_, k) => k), ...meios.map((m) => m.em)].sort((a, b) => a - b);
function conferirFim({ anel, meios = [], ramos, ...resto }, onde, lados) {
  const q = `${onde}: o fim`; const ponto = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
  const estranho = Object.keys(resto)[0]; if (estranho) nao(`${q} tem '${estranho}', que não existe; existem: anel, meios, ramos`);
  if (!(Array.isArray(anel) && anel.length === lados && anel.every(ponto))) nao(`${q} precisa do lugar dos ${lados} pontos do último anel, [x, y, z] em milímetro; veio com ${anel?.length ?? 'nenhum'}`);
  meios.forEach((m, k) => { if (!(ponto(m.ponto) && m.em > 0 && m.em < lados && m.em % 1 === 0.5 && meios.findIndex((o) => o.em === m.em) === k)) nao(`${q} tem um ponto do meio em ${m.em}; use uma vez cada meio de lado, de 0.5 a ${lados - 0.5}, com o lugar dele`); });
  if (!Array.isArray(ramos) || !ramos.length) nao(`${q} não tem ramos; sem eles, tire o \`fim\` e a ponta é tampada`);
  const volta = voltaDoFim(lados, meios), dono = new Map();
  ramos.forEach((r, k) => {
    const { id, contorno, aneis, ponta, vinco, ...mais } = r; const w = `${q}, ramo '${id}'`; const outro = Object.keys(mais)[0]; if (outro) nao(`${w} tem '${outro}', que não existe`);
    if (typeof id !== 'string' || !id || ramos.findIndex((o) => o.id === id) !== k) nao(`${w}: dê a cada ramo um nome, uma vez só`);
    if (!(Array.isArray(contorno) && contorno.length >= 3 && contorno.every((c) => volta.includes(c)))) nao(`${w} sai dos pontos ${JSON.stringify(contorno)}; use três ou mais dos que o anel tem: ${volta.join(', ')}`);
    if (!(Array.isArray(aneis) && aneis.length && aneis.every((a) => a.length === contorno.length && a.every(ponto)) && ponto(ponta))) nao(`${w} precisa de um anel ou mais, com ${contorno.length} pontos cada, e do lugar da ponta`);
    if (vinco !== undefined && !(vinco > 0 && vinco <= 180)) nao(`${w} tem vinco ${vinco}; use graus, acima de 0 até 180`);
    contorno.forEach((a, i) => { const lado = `${a}>${contorno[(i + 1) % contorno.length]}`; if (dono.has(lado)) nao(`${w} usa o lado ${lado.replace('>', ' a ')}, que já é do ramo '${dono.get(lado)}'`); dono.set(lado, id); });
  });
  const daVolta = new Set(volta.map((a, i) => `${a}>${volta[(i + 1) % volta.length]}`));
  for (const l of daVolta) if (!dono.has(l)) nao(`${q} fica aberto: o lado ${l.replace('>', ' a ')} do último anel não é de nenhum ramo`);
  for (const [l, id] of dono) if (!daVolta.has(l) && !dono.has(l.split('>').reverse().join('>'))) nao(`${q} fica aberto: o corte ${l.replace('>', ' a ')} do ramo '${id}' não tem ramo do outro lado`);
}

/* ---- as opções do gerador e os campos do perfil, recusados com o nome ---- */
const inteiro = (v, de, ate = Infinity) => Number.isInteger(v) && v >= de && v <= ate;
const OPCOES = {
  transicao: [(v) => Number.isFinite(v) && v > 0, 'um número maior que zero, em raios da junta'], ossosPorVertice: [(v) => inteiro(v, 1, 4), 'um inteiro de 1 a 4'], suaviza: [(v) => inteiro(v, 0), 'um inteiro de 0 para cima'],
  feridasPintadas: [(v) => typeof v === 'boolean', 'true ou false'], imagem: [(v) => typeof v === 'boolean', 'true ou false'], detalhe: [(v) => v === 'perto' || v === 'longe', 'perto ou longe'], mapa: [() => true, ''],
  ladosRigidos: [(v) => inteiro(v, 3), 'um inteiro de 3 para cima'], aneisRigidos: [(v) => inteiro(v, 2), 'um inteiro de 2 para cima'],
};
/** O que há de errado nas opções, contra os nomes que quem chama aceita, ou `null`. A opção `undefined` vale o padrão. */
export function defeitoDasOpcoes(opcoes, aceitas) {
  for (const [k, v] of Object.entries(opcoes)) {
    if (!aceitas.includes(k)) return `a opção '${k}' não existe; existem: ${aceitas.join(', ')}`;
    if (v !== undefined && OPCOES[k] && !OPCOES[k][0](v)) return `${k} é ${typeof v === 'number' ? v : JSON.stringify(v)}; use ${OPCOES[k][1]}`;
  }
  return null;
}
/* os campos que o gerador lê em cada parte do perfil: o de nome errado seria ignorado calado */
const CAMPOS = {
  perfil: ['esqueleto', 'suaviza', 'tubos', 'relevos', 'rosto'],
  tubo: ['id', 'ossos', 'ponta', 'de', 'lados', 'frente', 'lado', 'espelha', 'raiz', 'inicio', 'secoes', 'incha', 'rigidoInteiro', 'suaviza', 'transicoes', 'soPerto', 'dePerto', 'fim', 'feridas', 'pintas'],
  secao: ['ponto', 'osso', 'em', 'largura', 'frente', 'tras', 'desloca', 'sobe', 'tomba', 'empina', 'quina', 'eixo', 'zona', 'marca', 'soPerto', 'vinco', 'pesos', 'pesoDoLado', 'fator'],
  inicio: ['janela', 'metade', 'divide'], janela: ['tubo', 'aneis', 'lados', 'boca'], metade: ['tubo'], divide: ['meio', 'desce'],
};
function conferirCampos(o, parte, onde) {
  const estranho = Object.keys(o ?? {}).find((c) => !CAMPOS[parte].includes(c)); if (estranho) nao(`${onde} tem '${estranho}', que não existe; existem: ${CAMPOS[parte].join(', ')}`);
}
const vetor = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);
/* o número opcional que entra na conta dos anéis: o que não serve viraria um vértice sem lugar, sem dizer de onde */
function conferirNumeros(o, onde, regras) {
  for (const [c, serve, quer] of regras) if (o[c] !== undefined && !serve(o[c])) nao(`${onde} tem ${c} ${typeof o[c] === 'number' ? o[c] : JSON.stringify(o[c])}; use ${quer}`);
}
const NUMEROS_DA_SECAO = [['desloca', (v) => vetor(v, 2), 'dois números, em milímetro'], ['eixo', (v) => vetor(v, 3), 'três números'], ['quina', (v) => Number.isFinite(v) && v > 0, 'um número maior que zero'], ['fator', (v) => Number.isFinite(v) && v > 0, 'um número maior que zero'],
  ...['sobe', 'tomba', 'empina'].map((c) => [c, Number.isFinite, 'um número, em milímetro'])];
const NUMEROS_DO_TUBO = [['suaviza', (v) => inteiro(v, 0), 'um inteiro de 0 para cima'], ['incha', Number.isFinite, 'um número, em milímetro'], ...['ponta', 'de', 'frente', 'lado'].map((c) => [c, (v) => vetor(v, 3), 'três números']),
  ['transicoes', (v) => Object.values(v).every((x) => Number.isFinite(x) && x > 0), 'um número maior que zero para cada osso']];

/* o que se recusa antes de fazer qualquer vértice, com o que consertar */
function conferirPerfil(perfil, esqueleto) {
  const dado = new Map((esqueleto?.ossos ?? []).map((o) => [o.nome, o])); const quer = perfil?.esqueleto;
  if (!quer?.ossos) nao('o perfil não diz em `esqueleto` para que esqueleto foi medido');
  if (quer.id !== esqueleto.id) nao(`o perfil é do esqueleto '${quer.id}', e veio '${esqueleto.id}'; faça um perfil para ele`);
  const difere = quer.ossos.find((o) => !dado.has(o.nome) || dado.get(o.nome).pivo.some((x, e) => Math.abs(x - o.pivo[e]) > 1e-6));
  if (difere) nao(`o osso '${difere.nome}' não está no lugar em que o perfil foi medido (${difere.pivo.join(' ')}); use o esqueleto do perfil, ou meça outro perfil`);
  if (!Array.isArray(perfil.tubos) || !perfil.tubos.length) nao('o perfil não tem tubos');
  conferirCampos(perfil, 'perfil', 'o perfil'); conferirNumeros(perfil, 'o perfil', [NUMEROS_DO_TUBO[0]]);
  const vistos = new Map();
  for (const t of perfil.tubos) {
    const onde = `o tubo '${t.id}'`; if (vistos.has(t.id)) nao(`${onde} aparece duas vezes`);
    if (!Number.isInteger(t.lados) || t.lados < 3) nao(`${onde} tem ${t.lados} lados; use um inteiro de 3 para cima`);
    for (const n of [...t.ossos, ...(t.raiz ? [t.raiz] : [])]) if (!dado.has(n)) nao(`${onde} cita o osso '${n}', que o esqueleto não tem`);
    const liga = t.inicio?.janela ?? t.inicio?.metade;
    if (liga && !vistos.has(liga.tubo)) nao(`${onde} sai do tubo '${liga.tubo}', que ${perfil.tubos.some((q) => q.id === liga.tubo) ? 'vem depois dele; troque a ordem' : 'não existe'}`);
    if (t.inicio?.janela) { const [a, b] = t.inicio.janela.lados; if (!(Number.isInteger(a) && Number.isInteger(b) && a < b && b - a < vistos.get(liga.tubo).lados)) nao(`${onde}: a janela vai do lado ${a} ao ${b}; use dois inteiros, o menor antes`); }
    if (t.inicio?.janela?.boca !== undefined) conferirBoca(t.inicio.janela.boca, onde, dado);
    conferirCampos(t, 'tubo', onde); conferirNumeros(t, onde, NUMEROS_DO_TUBO); conferirCampos(t.inicio, 'inicio', `${onde}: o início`);
    for (const c of ['janela', 'metade', 'divide']) if (t.inicio?.[c]) conferirCampos(t.inicio[c], c, `${onde}: o início, em ${c},`);
    if (!t.secoes?.length) nao(`${onde} não tem seções`);
    if (t.fim !== undefined) conferirFim(t.fim, onde, t.lados);
    t.secoes.forEach((s, k) => {
      const q = `a seção ${k} do tubo '${t.id}'`;
      for (const c of ['largura', 'frente', 'tras']) if (!(c === 'tras' && s.tras === undefined) && !(Number.isFinite(s[c]) && s[c] > 0)) nao(`${q} tem ${c} ${s[c]}; use um número maior que zero, em milímetro`);
      if (!Number.isFinite(s.em)) nao(`${q} não diz em que fração do osso está (em: ${s.em})`);
      if (typeof s.zona !== 'string' || !s.zona) nao(`${q} não tem zona; dê o nome da faixa de aparência`);
      if (s.vinco !== undefined && !(s.vinco > 0 && s.vinco <= 180)) nao(`${q} tem vinco ${s.vinco}; use graus, acima de 0 até 180`);
      if (s.pesoDoLado) {
        const { osso, de, tira, frente, tras, ...resto } = s.pesoDoLado;
        if (t.espelha || Object.keys(resto).length || ![osso, de, tira].every((n) => dado.has(n)) || !dado.get(osso).par || ![frente, tras].every((x) => x >= 0 && x <= 1)) nao(`${q} tem pesoDoLado ${JSON.stringify(s.pesoDoLado)}; use { osso, de, tira, frente, tras }, com osso que tem par, as frações de 0 a 1, em tubo que não se espelha`);
      }
      for (const [n, w] of Object.entries(s.pesos ?? {})) if (!dado.has(n) || !(Number.isFinite(w) && w > 0)) nao(`${q} dá peso ${w} ao osso '${n}'; use ossos do esqueleto e pesos maiores que zero`);
      if (s.pesos) { const soma1 = Object.values(s.pesos).reduce((a, b) => a + b, 0); if (Math.abs(soma1 - 1) > 1e-6) nao(`${q} tem pesos que somam ${+soma1.toFixed(6)}; os pesos de um ponto somam 1`); }
      conferirCampos(s, 'secao', q); conferirNumeros(s, q, NUMEROS_DA_SECAO);
    });
    (t.feridas ?? []).forEach((f, k) => {
      const q = `a ferida ${k} do tubo '${t.id}'`; const { aneis, lados, so, meio, ...medidas } = f; const estranho = Object.keys(medidas).find((c) => !Object.hasOwn(FERIDA_DO_CORPO, c)); if (estranho) nao(`${q} tem '${estranho}', que não existe; existem: aneis, lados, so, meio, ${Object.keys(FERIDA_DO_CORPO).join(', ')}`);
      if (meio !== undefined && !(t.ossos.includes(meio.osso) && Number.isFinite(meio.em))) nao(`${q} tem o meio em ${JSON.stringify(meio)}; use um osso do tubo e a fração dele`);
      if (so !== undefined && !['proprio', 'par'].includes(so)) nao(`${q} tem so '${so}'; use proprio ou par`);
      const faixa = ([a, b] = [], ate) => Number.isInteger(a) && Number.isInteger(b) && a < b && b - a < ate; if (!faixa(aneis, t.secoes.length) || aneis[0] < 0 || aneis[1] >= t.secoes.length || !faixa(lados, t.lados)) nao(`${q} vai dos anéis ${aneis} e dos lados ${lados}; use dois inteiros em cada, o menor antes, dentro do tubo`);
    });
    vistos.set(t.id, t);
  }
}

/* o tubo com o eixo medido: onde cada osso começa, ao longo do eixo, e cada seção no lugar */
function prepararTubo(tubo, ossos) {
  const pivo = (n) => { const o = ossos.get(n); if (!o) nao(`o tubo '${tubo.id}' cita o osso '${n}', que o esqueleto não tem`); return vezes(o.pivo, 1000); };
  const P = [...tubo.ossos.map(pivo), tubo.ponta]; if (tubo.de) P[0] = tubo.de; const L = [0];
  for (let i = 1; i < P.length; i += 1) L.push(L[i - 1] + tamanho(menos(P[i], P[i - 1])));
  const dir = P.slice(1).map((p, i) => unitario(menos(p, P[i])));
  const primeira = tubo.ossos.indexOf(tubo.secoes[0].osso); const e0 = dir[Math.max(0, primeira)];
  if (tamanho(cruz(tubo.frente, e0)) < 1e-3 * tamanho(tubo.frente)) nao(`a frente do tubo '${tubo.id}' está ao longo do eixo dele; use uma direção para o lado`);
  const frente0 = perpendicular(tubo.frente, e0); const sinal = escalar(cruz(frente0, e0), tubo.lado) >= 0 ? 1 : -1;
  const secoes = tubo.secoes.map((s, k) => {
    const j = tubo.ossos.indexOf(s.osso); if (j < 0) nao(`a seção ${k} do tubo '${tubo.id}' cita o osso '${s.osso}', que não é da cadeia dele`);
    const eixo = s.eixo ? unitario(s.eixo) : s.em <= 0 && j > 0 ? unitario(soma(dir[j - 1], dir[j])) : dir[j];
    return { quina: 2, desloca: [0, 0], sobe: 0, tomba: 0, empina: 0, ...s, tras: s.tras ?? s.frente, eixo, centro: soma(P[j], vezes(menos(P[j + 1], P[j]), s.em)), s: L[j] + s.em * (L[j + 1] - L[j]) };
  });
  for (let k = 1; k < secoes.length; k += 1) if (secoes[k].s < secoes[k - 1].s) nao(`as seções ${k - 1} e ${k} do tubo '${tubo.id}' estão fora de ordem no eixo`);
  return { ...tubo, P, L, dir, e0, frente0, sinal, secoes };
}

/* os pontos de um anel: { pontos, avanco }, com o avanço de cada ponto ao longo do eixo */
function anelDe(T, s, lados, escala = 1) {
  const frente = perpendicular(girar(giroEntre(T.e0, s.eixo), T.frente0), s.eixo); const lado = vezes(cruz(frente, s.eixo), T.sinal);
  const pot = (c) => Math.sign(c) * Math.abs(c) ** (2 / s.quina); const pontos = []; const avanco = [];
  for (let k = 0; k < lados; k += 1) {
    const w = 2 * Math.PI * k / lados; let [c, l] = [Math.cos(w), Math.sin(w)]; if (Math.abs(c) < 1e-12) c = 0; if (Math.abs(l) < 1e-12) l = 0; c = pot(c); l = pot(l);
    const a = s.sobe * l * l + s.tomba * l + s.empina * c;
    pontos.push(soma(soma(soma(s.centro, vezes(frente, escala * c * (c > 0 ? s.frente : s.tras) + s.desloca[1])), vezes(lado, escala * l * s.largura + s.desloca[0])), vezes(s.eixo, a))); avanco.push(a);
  }
  return { pontos, avanco };
}

/* a seção do tubo em qualquer lugar do eixo, entre as declaradas; fora delas, a da ponta */
function secaoEm(T, onde, eixo) {
  const l = T.secoes; const i = l.findIndex((s) => s.s >= onde); const b = i < 0 ? l.at(-1) : l[i]; const a = i < 0 ? l.at(-1) : l[Math.max(0, i - 1)];
  const u = b.s > a.s ? (onde - a.s) / (b.s - a.s) : 0; let j = T.L.findIndex((x) => x > onde + 1e-9) - 1; if (j < 0) j = onde < 0 ? 0 : T.dir.length - 1;
  const n = (c) => misturar(a[c], b[c], Math.max(0, u));
  return { ...a, largura: n('largura'), frente: n('frente'), tras: n('tras'), quina: n('quina'), desloca: [0, 1].map((e) => misturar(a.desloca[e], b.desloca[e], Math.max(0, u))), sobe: 0, tomba: 0, empina: 0, eixo: eixo ?? T.dir[j], centro: soma(T.P[j], vezes(T.dir[j], onde - T.L[j])), s: onde };
}

/* o peso de cada osso em um lugar do eixo: um degrau suave em cada junta, com meia largura `transicao` vezes o raio do tubo ali */
function pesosEm(T, onde, transicao) {
  const passou = T.ossos.map((n, j) => {
    if (j === 0 && !T.raiz) return 1;
    const s = secaoEm(T, T.L[j]); const h = Math.max(1, (T.transicoes?.[n] ?? 1) * transicao * (s.largura + (s.frente + s.tras) / 2) / 2);
    return degrau((onde - T.L[j] + h) / (2 * h));
  });
  const p = new Map(); if (T.raiz && passou[0] < 1) p.set(T.raiz, 1 - passou[0]);
  let falta = 1; T.ossos.forEach((n, j) => { falta *= passou[j]; const w = falta * (1 - (passou[j + 1] ?? 0)); if (w > 1e-9) p.set(n, (p.get(n) ?? 0) + w); });
  return p;
}

/** Os `maximo` maiores pesos, com quatro casas e soma 1. O empate fica com o osso que vem antes no esqueleto. */
export function limitarPesos(p, maximo, ordem) {
  const l = [...p].filter(([, w]) => w > 1e-6).sort((a, b) => (Math.abs(b[1] - a[1]) > 1e-9 ? b[1] - a[1] : ordem.get(a[0]) - ordem.get(b[0]))).slice(0, maximo);
  const total = l.reduce((s, [, w]) => s + w, 0); const q = l.map(([n, w]) => [n, Math.round(quatroCasas(w / total) * 1e4)]).filter(([, w]) => w > 0);
  q[0][1] += 1e4 - q.reduce((s, [, w]) => s + w, 0); return new Map(q.map(([n, w]) => [n, w / 1e4]));
}

/* o tubo e, quando ele se espelha, o do outro lado, que é o mesmo com os pontos espelhados e os ossos do par */
function comOsPares(tubos) {
  const espelha = new Map(tubos.map((t) => [t.id, Boolean(t.espelha)])); const id = (n) => (espelha.get(n) ? `${n}*` : n);
  return tubos.flatMap((t) => {
    if (!t.espelha) return [t]; const inicio = { ...t.inicio };
    if (inicio.janela) { const pai = tubos.find((q) => q.id === inicio.janela.tubo); const [a, b] = inicio.janela.lados; inicio.janela = { ...inicio.janela, tubo: id(pai.id), ...(pai.espelha ? {} : { lados: [pai.lados - b, pai.lados - a] }) }; }
    if (inicio.metade) inicio.metade = { ...inicio.metade, outra: true };
    return [t, { ...t, id: `${t.id}*`, reflexo: true, inicio }];
  });
}

class Malha {
  constructor() { this.V = []; this.pesos = []; this.F = []; }

  ponto(p, w) { this.V.push(p); this.pesos.push(w); return this.V.length - 1; }

  face(vs, zona, osso, uv) { if (new Set(vs).size === 3) this.F.push({ vs, zona, osso, uv }); }

  /* o quadrilátero corta na diagonal menor; no empate, `desempate` diz qual, para os dois lados do corpo cortarem igual */
  quadro([a, b, c, d], zona, osso, desempate, uv) {
    const [x, y] = [[a, c], [b, d]].map(([i, j]) => tamanho(menos(this.V[i], this.V[j]))); const primeira = Math.abs(x - y) < 1e-6 ? desempate : x < y;
    for (const t of primeira ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) this.face(t.map((i) => [a, b, c, d][i]), zona, osso, uv && t.map((i) => uv[i]));
  }
}

const virado = (T) => (T.sinal > 0) !== Boolean(T.reflexo);
const ordemDaFace = (T, vs) => (virado(T) ? [...vs].reverse() : vs);
function tampar(M, T, anel, noFim, zona, osso, incha = 0, uv = null) {
  const n = anel.length; const meio = vezes(anel.map((k) => M.V[k]).reduce(soma), 1 / n); const s = noFim ? T.secoes.at(-1) : T.secoes[0]; const eixo = T.reflexo ? espelhado(s.eixo) : s.eixo;
  const c = M.ponto(soma(meio, vezes(eixo, noFim ? incha : -incha)), new Map(M.pesos[anel[0]]));
  anel.forEach((k, i) => { const p = anel[(i + 1) % n]; const l = (x, y, z) => ordemDaFace(T, noFim ? [x, y, z] : [y, x, z]); M.face(l(k, p, c), zona, osso, uv && l(uv[i], uv[(i + 1) % n], uv[n])); });
}

/* os ramos em que a ponta do tubo se divide. Cada um começa nos pontos do último anel, que ele divide com os vizinhos, e acaba num ponto só */
function ramificar(M, T, anel, meios, lugar, zona, osso, mapa) {
  const no = (c) => (Number.isInteger(c) ? anel[c] : meios.get(c)); const peso = M.pesos[anel[0]], feitos = []; const poe = (p) => M.ponto(lugar(p), new Map(peso)); const s0 = T.secoes.at(-1).s;
  const meio = (vs) => vezes(vs.map((v) => M.V[v]).reduce(soma), 1 / vs.length);
  for (const r of T.fim.ramos) {
    const n = r.contorno.length; let A = r.contorno.map(no), s = s0; const de = M.F.length; const nome = `${T.id}/${r.id}`; feitos.push({ tubo: nome, s, osso, vs: A });
    r.aneis.forEach((pontos, j) => {
      const B = pontos.map(poe); s += tamanho(menos(meio(B), meio(A))); feitos.push({ tubo: nome, s, osso, vs: B });
      for (let i = 0; i < n; i += 1) { const p = (i + 1) % n; M.quadro(ordemDaFace(T, [A[i], A[p], B[p], B[i]]), zona, null, virado(T), mapa && ordemDaFace(T, mapa.ramo(T.id, r.id, j, i))); }
      A = B;
    });
    const c = poe(r.ponta); feitos.at(-1).ponta = c;
    for (let i = 0; i < n; i += 1) M.face(ordemDaFace(T, [A[i], A[(i + 1) % n], c]), zona, null, mapa && ordemDaFace(T, mapa.pontaDoRamo(T.id, r.id, r.aneis.length, i)));
    for (const f of M.F.slice(de)) f.vinco = r.vinco;
  }
  return feitos;
}
/* o ponto do meio de um lado do último anel: a face que tem o lado se parte em duas */
function partirLado(M, a, b, v, mapa, listas) {
  const k = M.F.findIndex(({ vs }) => vs.includes(a) && vs.includes(b)), f = M.F[k]; const i = f.vs.findIndex((x, j) => [a, b].includes(x) && [a, b].includes(f.vs[(j + 1) % 3])), [p, q, t] = [i, (i + 1) % 3, (i + 2) % 3];
  /* o mapa do molde não sabe repartir um lado, e a ilha em que este cai não é aberta por ele */
  const uv = f.uv && (mapa.entre ? mapa.entre(f.uv[p], f.uv[q], 0.5) : f.uv[p]);
  const duas = [{ ...f, vs: [f.vs[p], v, f.vs[t]], uv: f.uv && [f.uv[p], uv, f.uv[t]] }, { ...f, vs: [v, f.vs[q], f.vs[t]], uv: f.uv && [uv, f.uv[q], f.uv[t]] }];
  /* a face que se parte pode ser do trecho de uma ferida, que guarda as dela */
  for (const l of [M.F, ...listas]) { const j = l.indexOf(f); if (j >= 0) l.splice(j, 1, ...duas); }
}

/* o contorno do ramo, começando no ponto que mais se aproxima do primeiro anel dele, e no sentido dele */
function alinhar(M, contorno, anel) {
  const n = anel.length; let melhor = null;
  for (const passo of [1, -1]) for (let de = 0; de < n; de += 1) {
    const l = anel.map((_, k) => contorno[(((de + passo * k) % n) + n) % n]); const d = l.reduce((s, v, k) => { const q = menos(M.V[v], anel[k]); return s + escalar(q, q); }, 0);
    if (melhor === null || d < melhor.d - 1e-6) melhor = { d, l };
  }
  return melhor.l;
}

/* a boca desenhada: move o contorno e o primeiro anel, cria os pontos do laço e guarda o que o peso deles precisa. Vem antes das faces, que se cortam pelas posições */
function moverBoca(M, boca, contorno, anel, lado, raio) {
  const n = anel.length; const media = (l) => vezes(l.map((v) => M.V[v]).reduce(soma), 1 / l.length); const cC = media(contorno), cR = media(anel), eixo = unitario(menos(cR, cC));
  const fora = anel.map((v) => menos(M.V[v], cR)); const [alto, fundo] = [1, 2].map((e) => Math.max(...fora.map((p) => Math.abs(p[e]))));
  const volta = fora.map((p) => ({ u: p[1] / alto, f: p[2] / fundo }));
  const em = (a, k) => { const { u, f } = volta[k]; return a[0] + a[1] * u + a[2] * f + a[3] * (u * u - 0.5); };
  const { contorno: C, anel: R, laco: L } = boca;
  contorno.forEach((v, k) => { M.V[v] = soma(soma(M.V[v], vezes(menos(M.V[anel[k]], M.V[v]), em(C.desliza, k))), [lado * raio * em(C.x, k), raio * em(C.y, k), 0]); });
  anel.forEach((v, k) => { const d = menos(M.V[v], cR); const radial = unitario(menos(d, vezes(eixo, escalar(d, eixo)))); M.V[v] = soma(soma(M.V[v], vezes(radial, raio * em(R.abre, k))), vezes(eixo, raio * em(R.avanca, k))); });
  const laco = Array.from({ length: n }, (_, k) => {
    if (!L || (1 - volta[k].u) / 2 < L.desde) return null;
    const t = Math.min(1, Math.max(0, em(L.em, k))); const a = M.V[contorno[k]], b = M.V[anel[k]]; let p = soma(a, vezes(menos(b, a), t));
    p = soma(p, vezes(unitario(menos(p, soma(cC, vezes(menos(cR, cC), t)))), raio * em(L.estufa, k)));
    return { v: M.ponto(p, new Map(M.pesos[contorno[k]])), t };
  });
  return { boca, contorno, anel, laco, em };
}

/* a faixa da boca com o laço: quadrilátero onde os dois lados têm ponto dele ou nenhum tem, e três triângulos onde só um tem */
function faixaDaBoca(M, T, { laco }, A, B, zona, uv, mapa) {
  const n = A.length;
  for (let k = 0; k < n; k += 1) {
    const p = (k + 1) % n; const desempate = virado(T) !== (k < n / 2); const c = uv?.(k);
    const meio = (i, j) => c && mapa.entre(c[i], c[j], laco[i === 0 ? k : p].t);
    const um = laco[k] && { v: laco[k].v, uv: meio(0, 3) }, dois = laco[p] && { v: laco[p].v, uv: meio(1, 2) };
    const [a, b, d, e] = [[A[k], 0], [A[p], 1], [B[p], 2], [B[k], 3]].map(([v, i]) => ({ v, uv: c?.[i] }));
    const quadro = (l) => { const q = ordemDaFace(T, l); M.quadro(q.map((x) => x.v), zona, null, desempate, c && q.map((x) => x.uv)); };
    const tres = (l) => { const q = ordemDaFace(T, l); M.face(q.map((x) => x.v), zona, null, c && q.map((x) => x.uv)); };
    if (!um && !dois) quadro([a, b, d, e]);
    else if (um && dois) { quadro([a, b, dois, um]); quadro([um, dois, d, e]); }
    else if (um) { tres([a, b, um]); tres([b, d, um]); tres([um, d, e]); }
    else { tres([a, b, dois]); tres([a, dois, e]); tres([dois, d, e]); }
  }
}

/* o peso dos pontos da boca, sobre o peso acabado de cada um */
function pesosDaBoca(M, bocas, acabado, limitar) {
  const l = new Map(); const trava = (x, a, b) => Math.min(b, Math.max(a, x));
  const misto = (a, b, g) => { if (g <= 0) return a; const w = new Map(); for (const [n, x] of a) w.set(n, x * (1 - g)); for (const [n, x] of b) w.set(n, (w.get(n) ?? 0) + x * g); return limitar(w); };
  for (const { boca, contorno, anel, laco, em, nome } of bocas) {
    const osso = nome(boca.osso), de = boca.de.map(nome);
    const paraOsso = (w0, s) => {
      const w = new Map(w0);
      if (s > 0) { let vai = 0; for (const n of de) if (w.has(n)) { vai += w.get(n) * s; w.set(n, w.get(n) * (1 - s)); } if (vai) w.set(osso, (w.get(osso) ?? 0) + vai); }
      else if (s < 0 && w.has(osso)) { const vai = w.get(osso) * -s; w.set(osso, w.get(osso) - vai); w.set(de[0], (w.get(de[0]) ?? 0) + vai); }
      return limitar(w);
    };
    const doAnel = anel.map((v) => acabado(v));
    contorno.forEach((v, k) => l.set(v, misto(paraOsso(acabado(v), trava(em(boca.contorno.paraOsso, k), -1, 1)), doAnel[k], trava(em(boca.contorno.paraAnel, k), 0, 1))));
    anel.forEach((v, k) => l.set(v, misto(doAnel[k], new Map([[osso, 1]]), trava(em(boca.anel.paraOsso, k), 0, 1))));
    laco.forEach((q, k) => { if (q) l.set(q.v, misto(l.get(contorno[k]), l.get(anel[k]), trava(em(boca.laco.paraAnel, k), 0, 1))); });
  }
  return l;
}

function empurrar(M, relevos) {
  for (const r of relevos.flatMap((q) => (q.espelha ? [q, { ...q, em: espelhado(q.em), move: espelhado(q.move) }] : [q]))) {
    M.V = M.V.map((p) => { const d = tamanho(menos(p, r.em)) / r.raio; return d < 1 ? soma(p, vezes(r.move, (1 - d * d) ** 2)) : p; });
  }
}

/**
 * O corpo contínuo: `{ vertices, faces, pesos, zonas, aneis }`. `faces` são triângulos virados para fora, `zonas[i]` é a zona da face i, `pesos[v]` um Map de osso a peso
 * e `aneis` as voltas da malha, com a posição no eixo do tubo e, nas seções, o `fator` de largura pedido pela ficha, para as medidas; o ramo do fim de um tubo é `<tubo>/<ramo>`, e a última volta dele diz a `ponta`. O anel em
 * que uma ferida se abre sai da lista: quem procura um anel o acha pelo osso ou pelo fim, e nunca pela conta desde o começo. `vincos`, quando há, é o ângulo que a seção ou o ramo pediu. `transicao` é a meia largura da troca de peso em cada junta, em raios do tubo ali;
 * `ossosPorVertice` é o teto, e `suaviza` quantas passadas misturam os pesos em volta de cada costura. `feridasPintadas` deixa só a mancha de cada ferida, sem relevo.
 */
export function corpoContinuo(perfil, esqueleto, opcoes = {}) {
  const defeito = defeitoDasOpcoes(opcoes, ['transicao', 'ossosPorVertice', 'suaviza', 'feridasPintadas', 'mapa']); if (defeito) nao(defeito);
  conferirPerfil(perfil, esqueleto); const { transicao = 1, ossosPorVertice = 2, suaviza = perfil.suaviza ?? 3, feridasPintadas = false, mapa = null } = opcoes;
  const ossos = new Map(esqueleto.ossos.map((o) => [o.nome, o])); const ordem = new Map(esqueleto.ossos.map((o, i) => [o.nome, i]));
  const M = new Malha(); const prontos = new Map(); const abertas = []; const costuras = []; const aneis = []; const deLado = []; const bocas = [];
  const tubos = comOsPares(perfil.tubos).map((t) => prepararTubo(t, ossos));
  const par = (n) => ossos.get(n)?.par ?? n;
  for (const T of tubos) {
    const n = T.lados; const nome = T.reflexo ? par : (x) => x; const lugar = T.reflexo ? espelhado : (p) => p; let primeiro = null;
    const novo = (s) => {
      const { pontos, avanco } = anelDe(T, s, n);
      const vs = pontos.map((p, k) => { const w = s.pesos ? new Map(Object.entries(s.pesos)) : pesosEm(T, s.s + avanco[k], transicao); return M.ponto(lugar(p), new Map([...w].map(([o, x]) => [nome(o), x]))); });
      aneis.push({ tubo: T.id, s: s.s, fator: s.fator ?? 1, osso: nome(s.osso), vs }); if (s.pesoDoLado) deLado.push({ vs, regra: s.pesoDoLado }); return vs;
    };
    if (T.inicio?.janela || T.inicio?.metade) {
      const { janela, metade } = T.inicio; const pai = prontos.get((janela ?? metade).tubo) ?? nao(`o tubo '${T.id}' sai de '${(janela ?? metade).tubo}', que não veio antes dele`);
      let contorno;
      if (janela) {
        const [i, j] = janela.aneis.map((m) => { const k = pai.T.secoes.findIndex((s) => s.marca === m); return k < 0 ? nao(`o tubo '${janela.tubo}' não tem seção com a marca '${m}'`) : k; });
        const [a, b] = janela.lados; const col = (k) => ((k % pai.T.lados) + pai.T.lados) % pai.T.lados;
        contorno = [...Array.from({ length: b - a }, (_, k) => pai.aneis[i][col(a + k)]), ...Array.from({ length: j - i }, (_, k) => pai.aneis[i + k][col(b)]), ...Array.from({ length: b - a }, (_, k) => pai.aneis[j][col(b - k)]), ...Array.from({ length: j - i }, (_, k) => pai.aneis[j - k][col(a)])];
      } else {
        const m = pai.T.lados / 2; const A = pai.aneis[0]; if (!pai.meio) nao(`o tubo '${T.id}' usa metade de '${metade.tubo}', que não se divide`);
        contorno = metade.outra ? [...Array.from({ length: m + 1 }, (_, k) => A[(m + k) % A.length]), ...pai.meio] : [...A.slice(0, m + 1), ...[...pai.meio].reverse()];
      }
      if (contorno.length !== n) nao(`o tubo '${T.id}' tem ${n} lados, e o contorno de que ele sai tem ${contorno.length} pontos; use ${contorno.length} lados ou mude a janela`);
      primeiro = alinhar(M, contorno, anelDe(T, T.secoes[0], n).pontos.map(lugar)); costuras.push({ vs: primeiro, passadas: T.suaviza ?? suaviza }); aneis.push({ tubo: T.id, costura: true, s: T.secoes[0].s, osso: nome(T.raiz ?? T.ossos[0]), vs: primeiro });
    }
    const meus = T.secoes.map(novo); T.fim?.anel.forEach((p, k) => { M.V[meus.at(-1)[k]] = lugar(p); }); prontos.set(T.id, { T, aneis: meus });
    const vaos = tubos.filter((q) => q.inicio?.janela?.tubo === T.id).map(({ inicio: { janela } }) => ({ i: janela.aneis.map((m) => T.secoes.findIndex((s) => s.marca === m)), l: janela.lados }));
    const desenho = T.inicio?.janela?.boca; let boca = null;
    if (desenho) { const s = T.secoes[0]; boca = { ...moverBoca(M, desenho, primeiro, meus[0], T.reflexo ? -1 : 1, (s.largura + (s.frente + s.tras) / 2) / 2), nome }; bocas.push(boca); }
    const entre = (k, [a, b]) => [k, k - n, k + n].some((c) => c >= a && c < b);
    const zonaDe = (i, k) => { const p = (T.pintas ?? []).filter((q) => (q.so === undefined || q.so === (T.reflexo ? 'par' : 'proprio')) && i >= q.aneis[0] && i < q.aneis[1] && (q.lados === undefined || entre(k, q.lados))).at(-1); return p ? p.zona : T.secoes[Math.max(0, i)].zona; };
    const feridas = (T.feridas ?? []).filter((f) => f.so === undefined || f.so === (T.reflexo ? 'par' : 'proprio')).map((f) => ({ f, faces: [], anda: lugar(ateOMeio(T, f)) })); abertas.push(...feridas);
    const faixa = (A, B, i) => {
      for (let k = 0; k < n; k += 1) {
        if (vaos.some((v) => i >= v.i[0] && i < v.i[1] && entre(k, v.l))) continue;
        const p = (k + 1) % n; const f = feridas.find((q) => i >= q.f.aneis[0] && i < q.f.aneis[1] && entre(k, q.f.lados)); const de = M.F.length, { vinco } = T.secoes[Math.max(0, i)];
        M.quadro(ordemDaFace(T, [A[k], A[p], B[p], B[k]]), zonaDe(i, k), null, virado(T) !== (k < n / 2), mapa && ordemDaFace(T, mapa.quadro(T.id, i, k))); if (vinco) for (const x of M.F.slice(de)) x.vinco = vinco; if (f) f.faces.push(...M.F.slice(de));
      }
    };
    if (T.inicio?.janela && !(prontos.get(T.inicio.janela.tubo).T.secoes.findIndex((s) => s.marca === T.inicio.janela.aneis[0]) < prontos.get(T.inicio.janela.tubo).T.secoes.findIndex((s) => s.marca === T.inicio.janela.aneis[1]))) nao(`a janela do tubo '${T.id}' vai de '${T.inicio.janela.aneis.join("' a '")}'; ponha primeiro a marca que vem antes no eixo`);
    /* o mapa que não sabe repartir um lado (o do molde da imagem) vê a emenda sem o laço, e o laço cai dentro da placa dela */
    if (boca && (!mapa || mapa.entre)) faixaDaBoca(M, T, boca, primeiro, meus[0], zonaDe(-1, 0), mapa && ((k) => mapa.quadro(T.id, -1, k)), mapa);
    else if (primeiro) faixa(primeiro, meus[0], -1);
    for (let i = 0; i + 1 < meus.length; i += 1) faixa(meus[i], meus[i + 1], i);
    const divide = T.inicio?.divide;
    if (divide) {
      if (n % 2) nao(`o tubo '${T.id}' se divide em dois e precisa de lados em número par; tem ${n}`);
      const [a, b] = [meus[0][0], meus[0][n / 2]]; const e = T.secoes[0].eixo;
      prontos.get(T.id).meio = Array.from({ length: divide.meio }, (_, k) => { const u = (k + 1) / (divide.meio + 1); return M.ponto(soma([0, 1, 2].map((x) => misturar(M.V[a][x], M.V[b][x], u)), vezes(e, -4 * u * (1 - u) * divide.desce)), new Map(M.pesos[a])); });
    } else if (!primeiro) tampar(M, T, meus[0], false, zonaDe(0, 0), null, T.incha ?? 0);
    if (T.fim) {
      const ultimo = meus.at(-1), meios = new Map();
      for (const { em, ponto } of T.fim.meios ?? []) { const v = M.ponto(lugar(ponto), new Map(M.pesos[ultimo[0]])); meios.set(em, v); partirLado(M, ultimo[em - 0.5], ultimo[(em + 0.5) % n], v, mapa, feridas.map((f) => f.faces)); }
      aneis.push(...ramificar(M, T, ultimo, meios, lugar, zonaDe(meus.length - 1, 0), nome(T.secoes.at(-1).osso), mapa));
    } else { const de = M.F.length; tampar(M, T, meus.at(-1), true, zonaDe(meus.length - 1, 0), null, T.incha ?? 0, mapa && mapa.tampa(T.id, n)); for (const f of M.F.slice(de)) f.vinco = T.secoes.at(-1).vinco; }
  }
  empurrar(M, perfil.relevos ?? []);
  for (const passadas of [...new Set(costuras.map((c) => c.passadas))].sort((a, b) => a - b)) suavizarCosturas(M, costuras.filter((c) => c.passadas === passadas).map((c) => c.vs), passadas);
  /* depois dos relevos e da mistura dos pesos, para a ferida nascer da pele como ela ficou */
  for (const [k, { f, faces, anda }] of abertas.entries()) { if (!faces.length) nao(`a ferida dos anéis ${f.aneis} e dos lados ${f.lados} não tem parede: está em cima de outra ferida ou da janela de um ramo`); ferirParede(M, f, faces, anda, feridasPintadas, mapa?.ferida(k)); }
  const doLado = pesosDeLado(M, deLado, par); const limitar = (w) => limitarPesos(w, ossosPorVertice, ordem);
  const acabar = (w, v) => (doLado.has(v) ? limitar(doLado.get(v)(limitar(w))) : limitar(w));
  const daBoca = pesosDaBoca(M, bocas, (v) => acabar(M.pesos[v], v), limitar);
  const pronta = compactar(M, aneis, (w, v) => daBoca.get(v) ?? acabar(w, v)); conferirPele(pronta, esqueleto); return pronta;
}

/* por vértice dos anéis com `pesoDoLado`, a troca do peso dele. Ela vale sobre o peso já limitado, e o resultado é limitado de novo */
function pesosDeLado(M, aneis, par) {
  const l = new Map();
  for (const { vs, regra } of aneis) {
    const P = vs.map((v) => M.V[v].map(quatroCasas)); const largo = Math.max(...P.map((p) => Math.abs(p[0]))); const meio = P.reduce((a, p) => a + p[2], 0) / P.length;
    vs.forEach((v, i) => {
      const [x, , z] = P[i]; if (Math.abs(x) < 1) return; const u = degrau(Math.abs(x) / largo), k = (z > meio + 1 ? regra.frente : z < meio - 1 ? regra.tras : (regra.frente + regra.tras) / 2) * u;
      l.set(v, (w) => {
        const p = new Map(w), antes = p.get(regra.tira) ?? 0, fica = antes * (1 - u ** 4), vai = antes - fica + (p.get(regra.de) ?? 0);
        p.delete(regra.de); p.set(regra.tira, fica); p.set(k >= 0.5 ? (x > 0 ? regra.osso : par(regra.osso)) : regra.de, vai); return p;
      });
    });
  }
  return l;
}

/* quanto a ferida anda ao longo do eixo, do meio do trecho dela até o ponto que `meio` dá, sem chegar a menos disto da beira do trecho, em fração dele */
const BEIRA_DO_TRECHO = 0.3;
function ateOMeio(T, { aneis, meio }) {
  if (!meio) return [0, 0, 0]; const j = T.ossos.indexOf(meio.osso), [de, ate] = aneis.map((i) => T.secoes[i].s), folga = BEIRA_DO_TRECHO * (ate - de);
  return vezes(T.dir[j], Math.min(ate - folga, Math.max(de + folga, T.L[j] + meio.em * (T.L[j + 1] - T.L[j]))) - (de + ate) / 2);
}
/* troca as faces de um trecho da parede pela ferida. O peso de cada ponto novo é o da pele no lugar dela mais perto dele, e por isso a ferida dobra com a pele */
function ferirParede(M, { aneis, lados, so, meio, ...medidas }, faces, anda, pintada, lugarNaImagem) {
  const tira = new Set(faces); M.F = M.F.filter((f) => !tira.has(f));
  const segue = new Map(); const arestas = faces.flatMap(({ vs }) => vs.map((a, i) => [a, vs[(i + 1) % 3]])); const tem = new Set(arestas.map(([a, b]) => `${a}>${b}`));
  for (const [a, b] of arestas) if (!tem.has(`${b}>${a}`)) segue.set(a, b); const volta = [faces[0].vs.find((v) => segue.has(v))]; while (segue.get(volta.at(-1)) !== volta[0]) { volta.push(segue.get(volta.at(-1))); if (volta.length > segue.size) nao('o trecho de uma ferida não tem uma volta só'); }
  if (lugarNaImagem) lugarNaImagem.abrir(faces.flatMap(({ vs, uv }) => vs.map((v, i) => [v, uv[i]])), (m) => nao(`a ferida dos anéis ${aneis} e dos lados ${lados} ${m}`));
  const pele = faces.map(({ vs }) => ({ vs, P: vs.map((v) => M.V[v]) }));
  const naPele = (p) => {
    let melhor = null; for (const { vs, P } of pele) { const q = maisPerto(p, P), d = tamanho(menos(p, P.map((c, i) => vezes(c, q[i])).reduce(soma))); if (!melhor || d < melhor.d - 1e-6) melhor = { d, vs, q }; }
    const w = new Map(); melhor.vs.forEach((v, i) => { for (const [n, x] of M.pesos[v]) w.set(n, (w.get(n) ?? 0) + x * melhor.q[i]); }); return w;
  };
  abrirNaPele({ lugar: (v) => M.V[v], volta, anda, pele: pele.map((t) => t.P), ponto: (p) => M.ponto(p, naPele(p)), face: (vs, z, parte) => M.face(vs, z, null, lugarNaImagem?.face(vs, parte)), imagem: lugarNaImagem, naImagem: lugarNaImagem && faces.map((f) => f.uv) }, { beira: faces[0].zona, ...medidas }, { pintada });
}
/* os pesos dos três cantos no ponto do triângulo mais perto de p */
function maisPerto(p, [a, b, c]) {
  const ab = menos(b, a), ac = menos(c, a), n = cruz(ab, ac), t = escalar(n, n), q = menos(p, a); const v = escalar(cruz(q, ac), n) / t, w = escalar(cruz(ab, q), n) / t; if (v >= 0 && w >= 0 && v + w <= 1) return [1 - v - w, v, w];
  const beira = (i, j, P, Q) => { const e = menos(Q, P), u = Math.min(1, Math.max(0, escalar(menos(p, P), e) / escalar(e, e))); const r = [0, 0, 0]; r[i] = 1 - u; r[j] = u; return { r, d: tamanho(menos(p, soma(P, vezes(e, u)))) }; };
  return [beira(0, 1, a, b), beira(1, 2, b, c), beira(2, 0, c, a)].reduce((x, y) => (y.d < x.d - 1e-6 ? y : x)).r;
}

/* mistura os pesos dos vértices a até duas arestas de cada costura com os dos vizinhos, um número fixo de vezes */
function suavizarCosturas(M, costuras, passadas) {
  const viz = M.V.map(() => new Set()); for (const { vs } of M.F) for (let i = 0; i < 3; i += 1) { viz[vs[i]].add(vs[(i + 1) % 3]); viz[vs[(i + 1) % 3]].add(vs[i]); }
  let zona = new Set(costuras.flat()); for (let i = 0; i < 2; i += 1) zona = new Set([...zona, ...[...zona].flatMap((v) => [...viz[v]])]);
  for (let p = 0; p < passadas; p += 1) {
    const antes = M.pesos.slice();
    for (const v of [...zona].sort((a, b) => a - b)) {
      const w = new Map([...antes[v]].map(([n, x]) => [n, x / 2])); const l = [...viz[v]].sort((a, b) => a - b);
      for (const q of l) for (const [n, x] of antes[q]) w.set(n, (w.get(n) ?? 0) + x / 2 / l.length);
      M.pesos[v] = w;
    }
  }
}

/* só os vértices que alguma face usa, na ordem em que nasceram */
function compactar(M, aneis, acabar) {
  const usados = new Set(M.F.flatMap((f) => f.vs)); const novo = new Map(); const vertices = []; const pesos = [];
  M.V.forEach((p, v) => { if (usados.has(v)) { novo.set(v, vertices.length); vertices.push(p.map(quatroCasas)); pesos.push(acabar(M.pesos[v], v)); } });
  return { vertices, pesos, faces: M.F.map((f) => f.vs.map((v) => novo.get(v))), zonas: M.F.map((f) => f.zona), ossosDasFaces: M.F.map((f) => f.osso), ...(M.F.some((f) => f.vinco) ? { vincos: M.F.map((f) => f.vinco ?? null) } : {}), ...(M.F.some((f) => f.uv) ? { cantos: M.F.map((f) => f.uv) } : {}), aneis: aneis.filter((a) => a.vs.every((v) => novo.has(v))).map((a) => ({ ...a, vs: a.vs.map((v) => novo.get(v)), ...(a.ponta === undefined ? {} : { ponta: novo.get(a.ponta) }) })) };
}

/**
 * O corpo de partes rígidas: cada osso leva o trecho do tubo que é dele, fechado nas duas pontas e com peso 1. O começo entra na peça anterior, para a junta
 * dobrada não abrir vão. Sem costura: as peças só se encostam. `ladosRigidos` e `aneisRigidos` são o teto de lados e de anéis de cada uma.
 */
export function corpoRigido(perfil, esqueleto, opcoes = {}) {
  const defeito = defeitoDasOpcoes(opcoes, ['ladosRigidos', 'aneisRigidos']); if (defeito) nao(defeito);
  conferirPerfil(perfil, esqueleto); const { ladosRigidos = 8, aneisRigidos = 4 } = opcoes;
  const comRamos = perfil.tubos.find((t) => t.fim); if (comRamos) nao(`o tubo '${comRamos.id}' acaba em ramos, e o corpo de partes rígidas não os faz; dê a ele o tubo sem \`fim\``);
  const ossos = new Map(esqueleto.ossos.map((o) => [o.nome, o])); const M = new Malha(); const par = (n) => ossos.get(n)?.par ?? n;
  for (const T of comOsPares(perfil.tubos).map((t) => prepararTubo(t, ossos))) {
    const lados = Math.min(T.lados, ladosRigidos); const nome = T.reflexo ? par : (x) => x; const lugar = T.reflexo ? espelhado : (p) => p; const solto = T.ossos.length === 1;
    T.ossos.forEach((osso, j) => {
      const dele = T.secoes.filter((s) => s.osso === osso); const a = solto || (j === 0 && T.secoes[0].s < 0) ? T.secoes[0].s : T.L[j]; const b = j === T.ossos.length - 1 ? T.secoes.at(-1).s : T.L[j + 1];
      const inteiro = solto || (T.rigidoInteiro ?? []).includes(osso); const meio = inteiro ? dele : dele.filter((s) => s.s > a + 0.12 * (b - a) && s.s < b - 0.12 * (b - a));
      const salto = Math.max(1, Math.ceil(meio.length / Math.max(1, aneisRigidos - 2))); const usa = inteiro ? meio : meio.filter((_, k) => k % salto === (salto >> 1));
      const pa = secaoEm(T, a, T.dir[j]); const raio = (pa.largura + (pa.frente + pa.tras) / 2) / 2; const topo = inteiro ? 0 : j || T.raiz ? 0.4 : 0;
      const zona = (s) => (dele.filter((q) => q.s <= s + 1e-6).at(-1) ?? dele[0] ?? T.secoes[0]).zona; const lista = [];
      if (topo) lista.push([{ ...pa, centro: soma(pa.centro, vezes(T.dir[j], -topo * raio)) }, 0.72]);
      if (!inteiro) lista.push([pa, 1]);
      usa.forEach((s) => lista.push([s, 1])); if (!inteiro) lista.push([secaoEm(T, b, T.dir[j]), 0.94]);
      const vs = lista.map(([s, e]) => anelDe(T, s, lados, e).pontos.map((p) => M.ponto(lugar(p), new Map([[nome(osso), 1]]))));
      for (let i = 0; i + 1 < vs.length; i += 1) for (let k = 0; k < lados; k += 1) { const p = (k + 1) % lados; M.quadro(ordemDaFace(T, [vs[i][k], vs[i][p], vs[i + 1][p], vs[i + 1][k]]), zona(lista[i][0].s), nome(osso), virado(T) !== (k < lados / 2)); }
      for (const [A, fim, z] of [[vs[0], false, zona(a)], [vs.at(-1), true, zona(b)]]) for (let k = 1; k + 1 < lados; k += 1) M.face(ordemDaFace(T, fim ? [A[0], A[k], A[k + 1]] : [A[0], A[k + 1], A[k]]), z, nome(osso));
    });
  }
  const pronta = compactar(M, [], (w) => w); conferirPele(pronta, esqueleto, { encaixes: true }); return pronta;
}
