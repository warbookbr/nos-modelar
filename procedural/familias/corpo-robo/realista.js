/* realista.js — o robô realista montado: os 24 ossos comuns mais os do pescoço e dos dedos, os motores do arranjo, as três partes, a mão relaxada como pose e o que as medidas
   dos movimentos precisam para ler as peças. */
import { lerClipe, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { validarEsqueleto } from '../../../modulos/movimento/src/validar.js';
import { GRAU, arredondar, giroNoEixo } from '../../../modulos/movimento/src/vetor.js';
import { arranjoDoRealista, pecasDosMotores } from './realista-arranjo.js';
import { bracos } from './realista-bracos.js';
import { DEDOS, SOLTA } from './realista-dedos.js';
import { pernas } from './realista-pernas.js';
import { tronco } from './realista-tronco.js';
import { PARTES_LISAS, arranjoLiso } from './realista-lisa.js';
import { FOLGA_DA_PALMA, cena, malhaDoObjeto, medidorNoAlto, palmaNaCaixa, pesoNosPes, reservaDeCurso } from './medidas.js';
import { LIMITE, entradas, entradasNoCorpo, instantesExtremos, prepararContato } from './realista-contato.js';
import { MODELO, arranjoNoPorte, noModelo, pecaNoPorte, porteDaFicha } from './realista-porte.js';
import { montarRobo } from './robo.js';

export const PARTES = Object.freeze({ pernas, bracos, tronco });
/** As carcaças que vestem os mesmos ossos: `placas` é a de sempre e `lisa`, a de volumes contínuos, com os quatro dedos em leque e as poses deles no arranjo. */
export const CARCACAS = Object.freeze({ placas: { arranjo: arranjoDoRealista, partes: PARTES }, lisa: { arranjo: arranjoLiso, partes: PARTES_LISAS } });
const EIXOS = new Map([[0, 'inclinar'], [1, 'girar']]);

/** O esqueleto de motores com os ossos a mais no fim; os 24 primeiros não mudam. */
export function esqueletoRealista(motores, arranjo) {
  return validarEsqueleto({
    ...motores,
    ossos: [...motores.ossos, ...arranjo.extras.map((o) => {
      const nome = EIXOS.get(o.eixo.findIndex((v) => Math.abs(v) === 1)) ?? 'dobrar';
      return { nome: o.nome, pai: o.pai, pivo: o.pivo.map((v) => v / 1000), eixos: { [nome]: o.eixo }, limites: { [nome]: o.limite } };
    })],
  });
}

const FECHA_EM = 0.3;

/* os dedos retos até o instante `de`, chegando à pose `FECHA_EM` segundos depois */
function comMaoQueFecha(clipe, esqueleto, de, pose) {
  const canais = esqueleto.ossos.flatMap((o) => {
    const [, dedo, i] = o.nome.match(/^(\w+)-(\d)\.[ED]/) ?? [];
    if (!pose[dedo]) return [];
    const q = (graus) => giroNoEixo(Object.values(o.eixos)[0], graus * GRAU).map((v) => arredondar(v));
    return [{ osso: o.nome, caminho: 'rotacao', interpolacao: 'linear', tempos: [0, de, de + FECHA_EM, clipe.duracao], valores: [q(0), q(0), q(pose[dedo][i - 1]), q(pose[dedo][i - 1])] }];
  });
  return { ...clipe, canais: [...clipe.canais, ...canais] };
}

/** O clipe com a mão em `solta` nos ossos dos dedos que ele não cita; `maos` troca a pose de um lado (`{ D: pose }`). */
export function comMaoRelaxada(clipe, esqueleto, maos = {}, solta = SOLTA) {
  const citados = new Set(clipe.canais.map((c) => c.osso));
  const canais = esqueleto.ossos.flatMap((o) => {
    const [, dedo, i, lado] = o.nome.match(/^(\w+)-(\d)\.([ED])/) ?? [], pose = maos[lado] ?? solta;
    if (!pose[dedo] || citados.has(o.nome)) return [];
    const q = giroNoEixo(Object.values(o.eixos)[0], pose[dedo][i - 1] * GRAU).map((v) => arredondar(v));
    return [{ osso: o.nome, caminho: 'rotacao', interpolacao: 'linear', tempos: [0, clipe.duracao], valores: [q, q] }];
  });
  return { ...clipe, canais: [...clipe.canais, ...canais] };
}

/** O clipe de um movimento com os dedos: no pegar ficam retos até as palmas apertarem e então abraçam a caixa, no medir a direita segura o medidor e no resto a mão fica solta. As poses são as que o movimento traz em `dedos`. */
export function clipeComDedos(mov, esqueleto) {
  const { solta, segura, abraca } = mov.dedos ?? DEDOS;
  return mov.palmas ? comMaoQueFecha(mov.clipe, esqueleto, mov.palmas.de, abraca) : comMaoRelaxada(mov.clipe, esqueleto, mov.medicao ? { D: segura } : {}, solta);
}

/* o que as medidas leem: a cor diz a densidade e quem é a sola */
const cor = (q) => (q.motor ? 'motor' : q.nome.startsWith('sola') ? 'sola' : 'carcaca');

/** As peças do realista: os motores e as três partes, cada uma num osso. */
export function pecasDoRealista(ficha, motores, arranjo = arranjoDoRealista(ficha), partes = PARTES) {
  return [...pecasDosMotores(arranjo, motores.ossos.slice(0, 24)), ...Object.values(partes).flatMap((parte) => parte(ficha, arranjo))].map((q) => ({ ...q, cor: cor(q) }));
}

/** O robô realista, no formato de `montarRobo`: `escala` é quanto as folgas e os encostos cresceram do modelo à ficha; `motores` é o esqueleto estendido e `blocos` são as peças. Os clipes são os mesmos, sem os ossos a mais. `carcaca` é um nome de `CARCACAS`. */
export function montarRealista(ficha, { carcaca = 'lisa' } = {}) {
  if (!Object.hasOwn(CARCACAS, carcaca)) throw new Error(`carcaça desconhecida "${carcaca}"; aceitas: ${Object.keys(CARCACAS).join(', ')}`);
  const { partes, arranjo: arranjar } = CARCACAS[carcaca], robo = montarRobo(ficha);
  /* as peças são desenhadas nas medidas do modelo; outra ficha as leva ao porte dela */
  const porte = noModelo(ficha) ? null : porteDaFicha(ficha), desenho = porte ? { ...ficha, ...MODELO } : ficha, doModelo = arranjar(desenho), arranjo = porte ? arranjoNoPorte(porte, ficha, doModelo) : doModelo;
  const motores = esqueletoRealista(robo.motores, arranjo), pecas = pecasDoRealista(desenho, motores, doModelo, partes), blocos = porte ? pecas.map((q) => pecaNoPorte(porte, q)) : pecas;
  /* a carcaça com poses próprias dos dedos as leva em cada movimento, que é o que toda medida e toda vista recebem; copiado pelos descritores, porque as medidas do movimento são preguiçosas e a cópia simples as faria na hora */
  const movimentos = arranjo.dedos ? robo.movimentos.map((m) => Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(m), dedos: { value: arranjo.dedos, enumerable: true } })) : robo.movimentos;
  return { ...robo, movimentos, motores, arranjo, escala: porte?.maior ?? 1, deMotores: robo.motores, blocos, materiais: true };
}

/** As medidas dos movimentos que existem, sobre as peças do realista. A entrada de peça e de objeto é a de `realista-contato.js`. */
export function medirRealista(robo, mov) {
  const comDedos = Object.create(mov, { clipe: { value: clipeComDedos(mov, robo.motores), enumerable: true } });
  const m = { reserva: reservaDeCurso({ ...robo, motores: robo.deMotores }, mov) };
  if (!mov.clipe.velocidade[2]) m.peso = pesoNosPes(robo, comDedos);
  if (mov.palmas) m.palma = palmaNaCaixa(robo, comDedos);
  if (mov.medicao) m.medidor = medidorNoAlto(robo, comDedos);
  const recusas = [...new Set([...Object.keys(m).filter((k) => m[k].recusa), ...mov.medidas.recusas, ...mov.medidasDosMotores.recusas, ...mov.reparticao.recusas])];
  return { ...m, recusas };
}

/** Os vértices que a placa de vídeo recebe: cada ponto conta uma vez por normal diferente que as faces dele usam. */
export const verticesDoExportado = (pecas) => pecas.reduce((s, q) => s + new Set(q.faces.flatMap((f, i) => f.map((v, k) => `${v} ${q.normais[i][k].map((x) => x.toFixed(4))}`))).size, 0);

/** As peças de uma parte que saem da caixa do osso delas no repouso, com quantos milímetros; o lado direito é lido espelhado. */
export function foraDoVolume(ficha, arranjo, nome, pecas = PARTES[nome](ficha, arranjo)) {
  return pecas.flatMap((q) => {
    const osso = q.osso.replace(/\.[ED]$/, ''), caixa = arranjo.volumes[nome][/^(indicador|medio|anelar|minimo|polegar)-/.test(osso) ? 'dedos' : osso];
    if (!caixa) return [{ peca: q.nome, mm: Infinity }];
    /* o que é do meio do corpo não se espelha */
    const s = q.osso.endsWith('.D') ? -1 : 1, mm = Math.max(0, ...q.vertices.flatMap(([x, y, z]) => [s * x, y, z].flatMap((v, e) => [caixa[0][e] - v, v - caixa[1][e]])));
    return mm > 0.5 ? [{ peca: q.nome, mm }] : [];
  });
}

/** A pior entrada por par de peças no repouso e em `quadros` instantes de cada um dos oito movimentos, com a mão solta; com `extremos`, também no fim do giro de cada junta; no pegar os dedos abraçam a caixa, e ela e o suporte entram na conta. `parte: [i, n]` mede só um a cada `n` instantes, a partir do `i`, para repartir um movimento caro entre arquivos de teste. */
export function contatoDoRealista(robo, { quadros = 20, extremos = false, movimentos = robo.movimentos.map((m) => m.id), pecas = robo.blocos, parte: [de, cada] = [0, 1] } = {}) {
  const prep = prepararEsqueleto(robo.motores), preparadas = prepararContato(robo.motores.ossos, pecas), pior = new Map();
  const juntar = (onde, lista) => { for (const x of lista) { const k = `${x.a} | ${x.b}`, antes = pior.get(k); if (!antes || x.mm > antes.mm) pior.set(k, { ...x, onde }); } };
  const solto = lerClipe(prep, comMaoRelaxada({ duracao: 1, repete: false, canais: [] }, robo.motores, {}, robo.arranjo?.dedos?.solta));
  juntar('repouso', entradas(preparadas, prep, null));
  juntar('mão solta', entradas(preparadas, prep, solto.postura(0)));
  for (const id of movimentos) {
    const mov = robo.movimentos.find((m) => m.id === id), clipe = clipeComDedos(mov, robo.motores);
    const leitor = lerClipe(prep, clipe), n = id === 'parado' ? 1 : quadros, posta = mov.objetos?.length ? cena({ ...robo, blocos: [] }, mov) : null;
    const instantes = Array.from({ length: n }, (_, i) => (mov.clipe.repete || n === 1 ? (clipe.duracao * i) / n : (clipe.duracao * i) / (n - 1)));
    for (const t of [...instantes, ...(extremos ? instantesExtremos(mov.clipe) : [])].filter((_, i) => i % cada === de)) {
      const corpo = leitor.corpo(t), onde = `${id}@${t.toFixed(2)}`;
      juntar(onde, entradasNoCorpo(preparadas, corpo));
      /* o que se pega ou mede, contra cada peça; a mão pode apertar até a folga da palma */
      for (const o of posta?.em(t).objetos ?? []) {
        const caixa = { nome: o.nome, osso: 'bacia', ...malhaDoObjeto(o) };
        const [alvo] = prepararContato(robo.motores.ossos, [caixa]);
        const deMao = (p) => p.nome.startsWith('mao.') || /^(indicador|medio|anelar|minimo|polegar)-/.test(p.nome) && mov.palmas;
        juntar(onde, preparadas.flatMap((p) => {
          const posto = { ...alvo, i: -1, pivo: [0, 0, 0], lembrado: new Map() }, q = [...corpo.orientacoes, [0, 0, 0, 1]], pos = [...corpo.posicoes, [0, 0, 0]];
          const achado = entradasNoCorpo([{ ...p, lembrado: new Map() }, { ...posto, i: q.length - 1 }], { orientacoes: q, posicoes: pos }, deMao(p) || (o.preso?.repouso && p.nome === `mao.${o.preso.mao}`) ? FOLGA_DA_PALMA : LIMITE);
          return achado;
        }));
      }
    }
  }
  return [...pior.values()].sort((a, b) => b.mm - a.mm);
}
