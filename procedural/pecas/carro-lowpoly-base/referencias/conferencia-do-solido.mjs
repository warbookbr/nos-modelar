/* conferencia-do-solido.mjs — a conferência do sólido do carro de base da família carro-lowpoly (camadas pelo ajudante
 * `solidoPelasVistas`, unidas) contra as folhas da prancha aprovada.
 *
 *   node procedural/pecas/carro-lowpoly-base/referencias/conferencia-do-solido.mjs [--json]
 *
 * Mede, sem gravar malha:
 *   - a sombra da carroceria nas três vistas contra os trechos de contorno das folhas lateral, frontal e superior, pelo
 *     relato de fidelidade (`fidelidadeDasVistas`, tools/modelar/prancha/prancha-contra-contornos.mjs), trecho a trecho e
 *     pela silhueta, com o limite do gate da ficha (5 mm);
 *   - por camada, a sombra de cada uma contra as vistas que a geraram (0 mm quando a interseção guarda as três);
 *   - as linhas de dentro da prancha que têm face de mesmo nome no sólido (o teto com os chanfros e os cantos, a face central
 *     do teto e cada chanfro do teto), pelo pior desvio entre a linha da folha e a borda das
 *     faces com aquele nome, vista de cima ou de frente;
 *   - os vidros (`conferenciaDosVidros`): a borda da face do vidro que fica na face da estufa (na placa, a de baixo; no
 *     rebaixado, a de fora, no fundo do recorte) contra a camada de vidro de mesmo nome das folhas (as janelas na lateral, o
 *     para-brisa na frontal e na superior, o vidro traseiro na traseira e na superior), e a sombra do vidro inteiro, que soma a
 *     espessura dele, no relato; a moldura entre a sombra
 *     de cada janela e o vão das portas da família (a `molduraDaJanela` ± 2 mm, fora da cintura), o fechamento e o volume
 *     comum com a carroceria;
 *   - as faces planas da carroceria mais estreitas que 60 mm (`facesEstreitas`), cada uma com o trecho de contorno de folha que a
 *     explica ou como degrau que nenhuma folha pede;
 *   - o arco de cada roda como a vista de lado o mostra (`arcoNaVistaDeLado`): a borda entre o bolsão da roda, que a receita pinta de
 *     escuro, e a lataria voltada para quem olha a folha lateral, contra o trecho do arco de mesmo eixo na folha, com a largura e o
 *     alto sobre o pneu de cada um; a sombra sem as caixas de roda, que a folha mede acima, não é o que a vista mostra;
 *   - as luzes e as calotas (`conferenciaDasLuzes`): a sombra de cada farol, da grade, de cada lanterna e de cada calota contra a camada
 *     de mesmo nome das folhas que a desenham (a frontal, a traseira e a lateral), e a borda de cima do afunilamento de cada canto contra
 *     a linha dele na folha de cima;
 *   - a sombra da carroceria com os vidros contra as mesmas folhas (`sombraComOsVidros`), e quanto cada vidro passa da sombra
 *     da carroceria em cada vista;
 *   - os triângulos, o fechamento da união e a impressão da malha.
 * A planta da folha de cima está em [z, x]; a sombra do sólido nela, em [x, z], e é trocada. */
import { vistasDaTampa, vistasDoFimDaPorta, vistasDoParaBrisa } from '../../../familias/carro-lowpoly/cabine-aberta.js';
import { solidoDoCarro } from '../../../familias/carro-lowpoly/solido.js';
import { manifoldCarregada } from '../../../nucleo/manifold.js';
import {
  LIMITES, amostrar, desvioEntreLinhas, distanciaALinha, fidelidadeDasVistas, linhaDaCamada,
} from '../../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { contornosDaFamilia } from '../../../familias/carro-lowpoly/contornos.js';
import { bolsoesDasRodas, noBolsao } from '../../../familias/carro-lowpoly/camadas.js';
import { CAMADAS_DAS_FRESTAS, LARGURA_DA_FRESTA, LINHAS_DA_PICAPE, PROFUNDIDADE_DA_FRESTA, cadeiasDasPortas } from '../../../familias/carro-lowpoly/detalhes.js';
import { FACES_DO_ARO, RAIO_DO_ARO, poligonoDaRoda } from '../../../familias/carro-lowpoly/roda.js';
import { deslocar } from '../../../familias/carro-lowpoly/vidros.js';
import { parametrosDoCarroDeBase } from './contornos-da-familia.mjs';
import { ESPEC as LATERAL, especDaFolha as lateralDa } from './lateral.prancha.mjs';
import { ESPEC as FRONTAL, especDaFolha as frontalDa } from './frontal.prancha.mjs';
import { ESPEC as SUPERIOR } from './superior.prancha.mjs';
import { ESPEC as TRASEIRA, especDaFolha as traseiraDa } from './traseira.prancha.mjs';

const troca = (pts) => pts.map(([a, b]) => [b, a]);
const fechar = (anel) => [...anel, anel[0]];
/* as folhas, com a vista do ajudante a que cada uma corresponde e se a sombra precisa ser trocada para o desenho dela */
export const FOLHAS = Object.freeze({
  lateral: { espec: LATERAL, vista: 'lado', trocar: false },
  frontal: { espec: FRONTAL, vista: 'frente', trocar: false },
  superior: { espec: SUPERIOR, vista: 'planta', trocar: true },
});

/** Os trechos de contorno de uma folha, por nome, nas coordenadas dela. */
export function trechosDaFolha(espec) {
  return Object.fromEntries(espec.camadas.filter((c) => c.contorno).map((c) => [c.nome, linhaDaCamada(c)]));
}

/** A sombra de um sólido do ajudante (ou da carroceria) contra as três folhas: { <folha>: relato de fidelidade }. */
export function sombraContraAsFolhas(solido, { limite = LIMITES.trecho } = {}) {
  return Object.fromEntries(Object.entries(FOLHAS).map(([folha, { espec, vista, trocar }]) => {
    const vistaDaFolha = Object.keys(espec.vistas)[0];
    const projecoes = { [vistaDaFolha]: solido.projecoes[vista].map((anel) => (trocar ? troca(anel) : anel)) };
    return [folha, fidelidadeDasVistas({ [vistaDaFolha]: { trechos: trechosDaFolha(espec) } }, projecoes, { limite })];
  }));
}

/** A sombra da carroceria com os vidros em cada vista: a união da sombra dela (a da borda de fora) com a de cada vidro, como
    `projecoes`, para `sombraContraAsFolhas`; e quanto cada vidro passa da sombra da carroceria em cada vista (`passa`: a área em mm²
    e a maior distância em mm, só dos que passam). O vidro que sai da silhueta (a placa de lado no para-brisa e de frente nas janelas)
    some da sombra da carroceria sozinha, que é o que a conferência das folhas mede. */
export function sombraComOsVidros(s) {
  const wasm = manifoldCarregada();
  const projecoes = {};
  const passa = {};
  for (const vista of ['lado', 'frente', 'planta']) {
    const aneis = s.carroceria.projecoes[vista];
    const corpo = new wasm.CrossSection(aneis, 'Positive');
    let tudo = corpo;
    for (const [nome, v] of Object.entries(s.vidros)) {
      const doVidro = new wasm.CrossSection(v.projecoes[vista], 'Positive');
      const fora = doVidro.subtract(corpo);
      const area = fora.area();
      if (area > 0.5) {
        const pts = fora.toPolygons().flat();
        const distancia = Math.max(...pts.map((p) => Math.min(...aneis.map((anel) => distanciaALinha(p, fechar(anel))))));
        passa[vista] ??= {};
        passa[vista][nome] = { area: Number(area.toFixed(1)), distancia: Number(distancia.toFixed(2)) };
      }
      const junto = tudo.add(doVidro);
      if (tudo !== corpo) tudo.delete();
      tudo = junto;
      doVidro.delete();
      fora.delete();
    }
    projecoes[vista] = tudo.toPolygons().map((anel) => anel.map(([a, b]) => [Number(a.toFixed(4)), Number(b.toFixed(4))]));
    if (tudo !== corpo) tudo.delete();
    corpo.delete();
  }
  return { projecoes, passa };
}

/* a borda de um conjunto de faces da malha, como segmentos [p, q] no desenho de eixos [i, j]; `fora` limita às arestas cuja
   outra face satisfaz o critério (a aresta entre o chanfro e o teto, e não a do chanfro com o vidro lateral) */
function bordaDasFaces(malha, faces, [i, j], fora = null) {
  const daFace = new Map();
  faces.forEach((f) => f.triangulos.forEach((t) => daFace.set(t, f)));
  const vizinho = new Map();
  malha.triangulos.forEach((tri, t) => {
    for (let k = 0; k < 3; k += 1) vizinho.set(`${tri[k]},${tri[(k + 1) % 3]}`, t);
  });
  const segmentos = [];
  for (const f of faces) for (const t of f.triangulos) {
    const tri = malha.triangulos[t];
    for (let k = 0; k < 3; k += 1) {
      const [a, b] = [tri[k], tri[(k + 1) % 3]];
      const outro = vizinho.get(`${b},${a}`);
      if (outro !== undefined && daFace.has(outro)) continue;
      if (fora && !(outro !== undefined && fora(malha.faces[malha.faceDoTriangulo[outro]]))) continue;
      segmentos.push([[malha.vertices[a][i], malha.vertices[a][j]], [malha.vertices[b][i], malha.vertices[b][j]]]);
    }
  }
  return segmentos;
}

/* pior desvio, nos dois sentidos, entre uma polilinha e um conjunto de segmentos */
function desvioContraSegmentos(linha, segmentos) {
  if (!segmentos.length) return { desvio: null };
  let pior = { desvio: 0, em: linha[0], linha: 'prancha' };
  for (const p of amostrar(linha)) {
    const d = Math.min(...segmentos.map((s) => distanciaALinha(p, s)));
    if (d > pior.desvio) pior = { desvio: d, em: p, linha: 'prancha' };
  }
  for (const s of segmentos) for (const p of amostrar(s)) {
    const d = distanciaALinha(p, linha);
    if (d > pior.desvio) pior = { desvio: d, em: p, linha: 'sólido' };
  }
  return { desvio: Number(pior.desvio.toFixed(2)), em: pior.em.map((v) => Number(v.toFixed(2))), linha: pior.linha };
}

/** As linhas de dentro da prancha contra a borda das faces de mesmo nome na carroceria. */
export function linhasDeDentro(carroceria) {
  const com = (...nomes) => carroceria.faces.filter((f) => f.nomes.some((n) => nomes.includes(n)));
  const TETO = ['estufa:lado.teto', 'estufa:frente.teto'];
  const CH = { Esq: 'estufa:frente.chanfroDoTetoEsq', Dir: 'estufa:frente.chanfroDoTetoDir' };
  /* o chanfro da prancha é a face do chanfro da seção mais os dois cantos do teto daquele lado, cortados pelo plano do canto */
  const CANTOS = { Esq: ['estufa:corte.cantoDoTetoDianteiroEsq', 'estufa:corte.cantoDoTetoTraseiroEsq'], Dir: ['estufa:corte.cantoDoTetoDianteiroDir', 'estufa:corte.cantoDoTetoTraseiroDir'] };
  /* a aresta do chanfro e dos cantos com o teto; a do canto com o para-brisa e com o vidro traseiro, cujas colunas ficam no plano
     deles, é do contorno do teto, e não do chanfro */
  const doTeto = (f) => f.nomes.some((n) => TETO.includes(n));
  const camada = (folha, nome) => folha.camadas.find((k) => k.nome === nome);
  const medir = (folha, nome, faces, eixos, rotulo, fora) => {
    const c = camada(folha, nome);
    let linha = linhaDaCamada(c);
    const r = desvioContraSegmentos(linha, bordaDasFaces(carroceria, faces, eixos, fora));
    return { vista: c.vista, camada: nome, faces: rotulo, ...r };
  };
  /* o para-brisa e o vidro traseiro saem da estufa numa face só com as colunas, e a linha deles nas folhas é a borda do vidro,
     medida em `conferenciaDosVidros` */
  return [
    medir(SUPERIOR, 'teto', com(...TETO, CH.Esq, CH.Dir, ...CANTOS.Esq, ...CANTOS.Dir), [2, 0], 'teto, chanfros e cantos do teto da estufa'),
    medir(SUPERIOR, 'faceCentralDoTeto', com('estufa:frente.teto'), [2, 0], 'estufa:frente.teto'),
    medir(SUPERIOR, 'chanfroDoTetoEsq', com(CH.Esq, ...CANTOS.Esq), [2, 0], `${CH.Esq} e os cantos, aresta com o teto`, doTeto),
    medir(SUPERIOR, 'chanfroDoTetoDir', com(CH.Dir, ...CANTOS.Dir), [2, 0], `${CH.Dir} e os cantos, aresta com o teto`, doTeto),
  ];
}

/* a camada de vidro de cada vidro da família nas folhas, com a vista do ajudante e se a sombra precisa ser trocada */
/* a janela fixa do SUV não está em folha nenhuma */
const VIDROS_NAS_FOLHAS = Object.freeze({
  janelaDianteiraEsq: [['lateral', 'janelaDianteira']],
  janelaDianteiraDir: [['lateral', 'janelaDianteira']],
  janelaTraseiraEsq: [['lateral', 'janelaTraseira']],
  janelaTraseiraDir: [['lateral', 'janelaTraseira']],
  paraBrisa: [['frontal', 'paraBrisa'], ['superior', 'paraBrisa']],
  vidroTraseiro: [['traseira', 'vidroTraseiro'], ['superior', 'vidroTraseiro']],
});
const FOLHAS_DOS_VIDROS = Object.freeze({ ...FOLHAS, traseira: { espec: TRASEIRA, vista: 'frente', trocar: false } });
/* os eixos do sólido no desenho de cada folha */
const EIXOS_DA_FOLHA = Object.freeze({ lateral: [2, 1], frontal: [0, 1], traseira: [0, 1], superior: [2, 0] });
/* a face do vidro que fica na face da estufa, pela técnica, e a vista do trecho que a gera: a frente nas janelas, o lado nos
   vidros de rampa (`procedural/familias/carro-lowpoly/vidros.js`) */
const FACE_NA_ESTUFA = Object.freeze({ placa: 'Fundo', rebaixado: 'Fora' });
/* a tolerância da moldura, a da faixa declarada na folha lateral */
export const TOLERANCIA_DA_MOLDURA = 2;

/** A moldura entre o contorno de uma janela e o vão: a menor e a maior distância dos lados da janela fora da base até o vão sem
    o lado da cintura, amostrados a cada mm. A base da janela é o lado mais baixo dela: na cintura, ou no pé da estufa quando a
    janela desce a ele (`janelaNoPe`, procedural/familias/carro-lowpoly/vidros.js), e esse lado não tem moldura. */
export function molduraEntre(janela, vao, yCintura) {
  const naCintura = (p) => Math.abs(p[1] - yCintura) < 0.5;
  const yBase = Math.min(...janela.map((p) => p[1]));
  const naBase = (p) => Math.abs(p[1] - yBase) < 0.5 || (yBase < yCintura && p[1] <= yCintura + 0.5);
  const k = vao.findIndex((p, i) => naCintura(p) && naCintura(vao[(i + 1) % vao.length]));
  const borda = [...vao.slice(k + 1), ...vao.slice(0, k + 1)];
  let [menor, maior] = [Infinity, -Infinity];
  janela.forEach((p, i) => {
    const q = janela[(i + 1) % janela.length];
    if (naBase(p) && naBase(q)) return;
    for (const a of amostrar([p, q])) {
      if (naBase(a)) continue;
      const d = distanciaALinha(a, borda);
      menor = Math.min(menor, d);
      maior = Math.max(maior, d);
    }
  });
  return { menor: Number(menor.toFixed(2)), maior: Number(maior.toFixed(2)) };
}

const manifoldDe = (wasm, c) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(c.vertices.flat()), triVerts: Uint32Array.from(c.triangulos.flat()) }));

/* ------------------------------------------------------------ a lataria em volta dos vidros de rampa */
const sub3 = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const cruz3 = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const esc3 = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const unit3 = (u) => { const L = Math.hypot(...u); return u.map((v) => v / L); };
const aoSegmento = (p, a, b) => {
  const ab = sub3(a, b);
  const t = Math.max(0, Math.min(1, esc3(sub3(a, p), ab) / esc3(ab, ab)));
  return Math.hypot(...sub3([a[0] + t * ab[0], a[1] + t * ab[1], a[2] + t * ab[2]], p));
};
/** A borda de fora de um vidro de rampa (a face dele no plano da rampa), em segmentos [p, q] de [x, y, z]. */
export function bordaDoVidroDeRampa(s, nome) {
  const v = s.vidros[nome];
  const E = s.esqueleto;
  const [pe, alto] = nome === 'paraBrisa' ? [E.basePB, E.topoD] : [E.baseTampa, E.topoT];
  let n = unit3(cruz3([1, 0, 0], unit3([0, alto[1] - pe[1], alto[0] - pe[0]])));
  /* para cima, ou, na parede em pé da picape, para trás */
  if (n[1] < -1e-9 || (Math.abs(n[1]) <= 1e-9 && n[2] > 0)) n = n.map((c) => -c);
  const d = esc3(n, [0, pe[1], pe[0]]);
  const conta = new Map();
  for (const t of v.triangulos) {
    const [a, b, c] = t.map((k) => v.vertices[k]);
    if (esc3(unit3(cruz3(sub3(a, b), sub3(a, c))), n) < 0.9999 || Math.abs(esc3(n, a) - d) > 0.05) continue;
    for (let k = 0; k < 3; k += 1) {
      const chave = [t[k], t[(k + 1) % 3]].sort((x, y) => x - y).join(',');
      conta.set(chave, (conta.get(chave) ?? 0) + 1);
    }
  }
  return { yPe: pe[1], segmentos: [...conta].filter(([, c]) => c === 1).map(([k]) => k.split(',').map((i) => v.vertices[Number(i)])) };
}

/** A largura da lataria em volta de um vidro de rampa, em mm: a menor e a maior, sobre os pontos amostrados da borda de fora dele (do
    lado esquerdo), da distância à aresta de dobra mais perto da carroceria, no todo e em cada lado (`lados.baixo`, `lados.lado` e
    `lados.cima`). Com `semOPe`, a borda de baixo e as dobras na altura do pé ficam de fora (o vidro do tres-faces encosta no pé). */
export function larguraDaLataria(s, nome, { semOPe = s.esqueleto.teto === 'tres-faces' } = {}) {
  const { yPe, segmentos } = bordaDoVidroDeRampa(s, nome);
  const ys = segmentos.flat().map((p) => p[1]);
  const [yBaixo, yCima] = [Math.min(...ys), Math.max(...ys)];
  const naBorda = (p) => segmentos.some(([a, b]) => aoSegmento(p, a, b) < 0.05);
  const { vertices: V, triangulos: T, faces, faceDoTriangulo } = s.carroceria;
  const daAresta = new Map();
  T.forEach((t, i) => t.forEach((k, j) => daAresta.set(`${k},${t[(j + 1) % 3]}`, i)));
  const normal = (t) => unit3(cruz3(sub3(V[t[0]], V[t[1]]), sub3(V[t[0]], V[t[2]])));
  const doRecorte = (i) => faces[faceDoTriangulo[i]].nomes.some((x) => x.startsWith('recorte:'));
  const dobras = [];
  T.forEach((t, i) => t.forEach((a, j) => {
    const b = t[(j + 1) % 3];
    const o = daAresta.get(`${b},${a}`);
    if (o === undefined || o < i || doRecorte(i) || doRecorte(o)) return;
    if (esc3(normal(t), normal(T[o])) > Math.cos(Math.PI / 180)) return;
    const [p, q] = [V[a], V[b]];
    if ((semOPe && Math.max(p[1], q[1]) < yPe + 1) || (naBorda(p) && naBorda(q))) return;
    dobras.push([p, q]);
  }));
  let [menor, maior] = [Infinity, -Infinity];
  const lados = {};
  const em = (a, b, y) => Math.abs(a[1] - y) < 0.5 && Math.abs(b[1] - y) < 0.5;
  for (const [a, b] of segmentos) {
    if (semOPe && em(a, b, yPe)) continue;
    const lado = em(a, b, yBaixo) ? 'baixo' : em(a, b, yCima) ? 'cima' : 'lado';
    for (let i = 0; i <= 40; i += 1) {
      const p = a.map((c, e) => c + ((b[e] - c) * i) / 40);
      if (p[0] < 0) continue;
      const d = Math.min(...dobras.map(([u, w]) => aoSegmento(p, u, w)));
      [menor, maior] = [Math.min(menor, d), Math.max(maior, d)];
      lados[lado] = { menor: Math.min(lados[lado]?.menor ?? Infinity, d), maior: Math.max(lados[lado]?.maior ?? -Infinity, d) };
    }
  }
  return { menor, maior, lados };
}

/* ------------------------------------------------------------ faces estreitas */
/* A face da carroceria mais estreita que isto, em mm, é degrau: só fica se for trecho de contorno de uma folha (o chanfro da seção, a
   face da tampa) e estiver em cima dele na vista dela. A prateleira de 15 mm e a parede de 55 mm que a estufa de 760 deixava sobre o
   corpo de 775, e os degraus de 25 mm do corpo, eram da técnica e nenhuma folha os pedia (2026-12-19). */
export const LARGURA_MINIMA_DA_FACE = 60;
/* as camadas de painel da folha lateral que a camada de detalhes desenha: as portas (as frestas), e as linhas da picape, que só a referência
   da família tem */
const CAMADAS_DOS_DETALHES = Object.freeze([...Object.values(CAMADAS_DAS_FRESTAS), ...Object.values(LINHAS_DA_PICAPE)]);
/* a folha de cada vista do nome da face, e a camada de folha de cada corte: o canto do teto é parte do chanfro na de cima */
const FOLHA_DA_VISTA = Object.freeze({ lado: 'lateral', frente: 'frontal', planta: 'superior' });
const CAMADA_DO_CORTE = (trecho) => {
  const m = /^cantoDoTeto(?:Dianteiro|Traseiro)(Esq|Dir)$/.exec(trecho);
  return m ? `chanfroDoTeto${m[1]}` : null;
};
/* As linhas que explicam uma face estreita, por folha e nome: os trechos de contorno e o chanfro do teto. A das folhas do carro de
   base é esta; a de outros parâmetros sai dos contornos da família, que têm os mesmos nomes (`referenciaDaFamilia`). */
const doContorno = (espec) => Object.fromEntries(espec.camadas.filter((c) => c.contorno || /^chanfroDoTeto(Esq|Dir)$/.test(c.nome)).map((c) => [c.nome, linhaDaCamada(c)]));
/* o afunilamento dos cantos acima dos para-choques, que a folha de cima desenha como painel: explica a face estreita que o corte dele deixa
   (atrás, o degrau entre o começo do afunilamento e o fim do retorno do para-choque, no alto do bloco), quando as luzes o trazem */
const AFUNILAMENTO_DO_TRECHO = /^afunilamentoDa(?:Frente|Traseira)(?:Esq|Dir)/;
const dosAfunilamentos = (espec) => Object.fromEntries(espec.camadas.filter((c) => AFUNILAMENTO_DO_TRECHO.test(c.nome)).map((c) => [c.nome, linhaDaCamada(c)]));
/* as linhas das portas da folha lateral ficam à parte, em `detalhes`: explicam a face estreita do sulco, mas não são contorno da sombra */
const dasPortas = (espec) => Object.fromEntries(espec.camadas.filter((c) => CAMADAS_DOS_DETALHES.includes(c.nome)).map((c) => [c.nome, linhaDaCamada(c)]));
export const REFERENCIA_DAS_FOLHAS = Object.freeze({ lateral: doContorno(LATERAL), frontal: doContorno(FRONTAL), superior: { ...doContorno(SUPERIOR), ...dosAfunilamentos(SUPERIOR) }, detalhes: dasPortas(LATERAL) });
/** A referência das faces estreitas para o sólido de outros parâmetros: os trechos dos contornos da família e o chanfro do teto do
    esqueleto, na planta, do canto do vidro na borda do teto ao canto da face central. */
export function referenciaDaFamilia(s) {
  const C = contornosDaFamilia(s.esqueleto.p);
  const trechos = (vista) => Object.fromEntries(Object.entries(vista.trechos));
  const { bordaD, bordaT, vidros: [, vAlto], estufa, frenteDaFaceCentral, trasDaFaceCentral, cortaCantos } = s.esqueleto;
  /* o chanfro do teto, nos tetos que o têm (`estufa` com a borda lateral): do canto do vidro na borda do teto ao canto da face central,
     com o corte do canto; no teto plano, a aresta dele com o teto, do alto do para-brisa ao do vidro traseiro */
  const alto = estufa.at(-1);
  const chanfro = (sx) => (cortaCantos
    ? [[bordaD[0], sx * vAlto[0]], [frenteDaFaceCentral[0], sx * alto[0]], [trasDaFaceCentral[0], sx * alto[0]], [bordaT[0], sx * vAlto[0]]]
    : [[frenteDaFaceCentral[0], sx * alto[0]], [trasDaFaceCentral[0], sx * alto[0]]]);
  const chanfros = estufa.length > 2 ? { chanfroDoTetoEsq: chanfro(1), chanfroDoTetoDir: chanfro(-1) } : {};
  const portas = { [CAMADAS_DAS_FRESTAS.dianteira]: fechar(s.esqueleto.portas.dianteira), ...(s.esqueleto.portas.traseira ? { [CAMADAS_DAS_FRESTAS.traseira]: s.esqueleto.portas.traseira } : {}) };
  /* as da picape: a da tampa corre na face de trás, e de lado o sulco dela é o anel entre a face e o fundo */
  const { cacamba } = s.esqueleto;
  const linhas = cacamba ? { [LINHAS_DA_PICAPE.linhaDaCabine]: cacamba.linhaDaCabine, [LINHAS_DA_PICAPE.linhaDaTampa]: fechar([...cacamba.linhaDaTampa.pts, ...deslocar(cacamba.linhaDaTampa.pts, PROFUNDIDADE_DA_FRESTA).reverse()]) } : {};
  /* o ombro que desce com o capô (`cortesDoOmbro`, na van): a borda de baixo de cada trecho dele, do pé do para-brisa ao nariz, de lado */
  const { corpo, A, basePB, daFrente, ombroNoNariz } = s.esqueleto;
  const doOmbro = ombroNoNariz === null ? [] : corpo.slice(corpo.findLastIndex(([x]) => Math.abs(x - A.meiaLargura) < 1e-6), -1);
  const ombros = Object.fromEntries(doOmbro.map(([, y], i) => [`ombro${i}`, [[basePB[0], y], [daFrente.nariz[0], y + ombroNoNariz - doOmbro[0][1]]]]));
  /* o afunilamento de cada canto com luz, em [z, x], do flanco ao canto da face */
  const afunilamentos = Object.fromEntries(Object.entries(s.esqueleto.luzes ?? {}).filter(([, luz]) => luz?.afunilamento).flatMap(([ponta, luz]) => [['Esq', 1], ['Dir', -1]].map(([lado, sx]) => [
    `afunilamentoDa${ponta === 'frente' ? 'Frente' : 'Traseira'}${lado}`, luz.afunilamento.map(([z, x]) => [z, sx * x]),
  ])));
  /* a cabine aberta: o vão no fim da porta, a espessura da moldura do para-brisa em volta da abertura e a linha da tampa do porta-malas. À
     parte dos contornos, porque nenhuma é borda da sombra */
  const E = s.esqueleto;
  const cabine = E.cabineAberta && {
    lateral: vistasDoFimDaPorta(E, 1, LARGURA_DA_FRESTA, -PROFUNDIDADE_DA_FRESTA, 1).lado.trechos,
    frontal: vistasDoParaBrisa(E, 1).recorte.frente.trechos,
    superior: Object.fromEntries(Object.entries(vistasDaTampa(E, PROFUNDIDADE_DA_FRESTA, 0).planta.trechos).map(([nome, pts]) => [nome, pts.map(([x, z]) => [z, x])])),
  };
  return { lateral: trechos(C.lateral), frontal: trechos(C.frontal), superior: { ...trechos(C.planta), ...chanfros, ...afunilamentos }, detalhes: { ...portas, ...linhas, ...ombros }, ...(cabine ? { cabine } : {}) };
}
/* a camada da folha lateral de um trecho da camada de detalhes (`detalhes.js`): o sulco da fresta, em qualquer vista, tem o nome que começa
   pelo da porta da folha lateral, e a linha dela explica a face estreita do sulco (as paredes e o fundo ficam a meia largura de fresta da
   linha, na vista de lado) */
const DETALHE_DO_TRECHO = (trecho) => CAMADAS_DOS_DETALHES.find((c) => trecho === c || (trecho.startsWith(c) && /^[A-Z0-9]/.test(trecho.slice(c.length))));
/* a folha, a camada e a linha que o nome `camada:vista.trecho` nomeia na referência */
function linhaDoNome(nome, referencia) {
  const [, vista, trecho] = /^[^:]+:([^.]+)\.(.+)$/.exec(nome) ?? [];
  const detalhe = trecho && DETALHE_DO_TRECHO(trecho);
  const afunilamento = trecho && AFUNILAMENTO_DO_TRECHO.exec(trecho)?.[0];
  const ombro = vista === 'corte' && /^ombro\d/.exec(trecho)?.[0];
  const [folha, camada] = detalhe || ombro ? ['lateral', detalhe || ombro] : afunilamento ? ['superior', afunilamento] : vista === 'corte' ? ['superior', CAMADA_DO_CORTE(trecho)] : [FOLHA_DA_VISTA[vista], trecho];
  const linha = folha && camada && (detalhe || ombro ? referencia.detalhes?.[camada] : referencia[folha][camada] ?? referencia.cabine?.[folha]?.[camada]);
  /* o sulco tem as bordas a meia largura de fresta da linha da porta, e o canto delas a meia largura em cada eixo (4√2 mm com 8 de fresta):
     a distância que explica a face é a que sobra da meia largura */
  return linha ? { folha, camada, linha, afastamento: detalhe ? LARGURA_DA_FRESTA / 2 : 0 } : null;
}

const menos = (a, b) => a.map((v, k) => v - b[k]);
const vetorial = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unitario = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
/* a menor largura de um conjunto de pontos do plano: a menor das alturas da envoltória convexa, sobre cada lado dela */
function larguraNoPlano(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const meia = (lista) => lista.reduce((h, q) => { while (h.length >= 2 && giro(h.at(-2), h.at(-1), q) <= 1e-9) h.pop(); h.push(q); return h; }, []);
  const env = [...meia(p).slice(0, -1), ...meia([...p].reverse()).slice(0, -1)];
  if (env.length < 3) return 0;
  return Math.min(...env.map((a, i) => {
    const b = env[(i + 1) % env.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return Math.max(...env.map((q) => Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / L));
  }));
}

/* a face da carroceria coberta por um vidro, que nenhuma vista mostra: cada ponto de amostra dela (o meio de cada triângulo e os
   cantos puxados um centésimo para ele) fica num triângulo do vidro, a menos de `PLANO_DA_COBERTURA` mm do plano dele e dentro dele
   com a mesma folga. É a parede do recorte do vidro rente, que o vidro enche; a parede que ele não enche (o recorte mais fundo que o
   vidro) fica com pontos fora e é degrau. */
const PLANO_DA_COBERTURA = 0.05;
function vidroQueCobre(V, tris, T, vidros) {
  const amostras = tris.flatMap((t) => {
    const cs = T[t].map((k) => V[k]);
    const meio = [0, 1, 2].map((e) => (cs[0][e] + cs[1][e] + cs[2][e]) / 3);
    return [meio, ...cs.map((c) => c.map((v, e) => v + (meio[e] - v) / 100))];
  });
  for (const [nome, v] of Object.entries(vidros)) {
    const planos = v.triangulos.map((tri) => {
      const [a, b, c] = tri.map((k) => v.vertices[k]);
      const n = unitario(vetorial(menos(b, a), menos(c, a)));
      return { a, b, c, n, d: escalar(n, a) };
    });
    /* o ponto no triângulo: perto do plano, e do lado de dentro de cada aresta, com a folga */
    const noTriangulo = (p, { a, b, c, n, d }) => {
      if (Math.abs(escalar(n, p) - d) > PLANO_DA_COBERTURA) return false;
      return [[a, b], [b, c], [c, a]].every(([u, w]) => {
        const lado = unitario(vetorial(n, menos(w, u)));
        return escalar(lado, menos(p, u)) >= -PLANO_DA_COBERTURA;
      });
    };
    if (amostras.every((p) => planos.some((g) => noTriangulo(p, g)))) return nome;
  }
  return null;
}

/** As faces planas da carroceria (os triângulos vizinhos no mesmo plano, de qualquer nome, juntos: a emenda entre faces coplanares
    não se vê) mais estreitas que `largura` mm, com a largura, os nomes e, para cada uma, o trecho de contorno de folha que a explica
    (`trecho`: o nome com a folha e a camada, quando alguma aresta da borda dela fica a até `LIMITES.trecho` da linha daquela camada
    na vista da folha) ou `null`, e o vidro que a cobre inteira (`coberta`, o nome dele, pelos `vidros` dados; a parede do recorte do
    vidro rente) ou `null`. Sem trecho e sem vidro, é degrau que nenhuma folha pede (`degrausDe`). `referencia` são as linhas de cada
    folha por nome: as das folhas do carro de base, ou `referenciaDaFamilia(s)` para outros parâmetros. */
export function facesEstreitas(carroceria, { largura = LARGURA_MINIMA_DA_FACE, referencia = REFERENCIA_DAS_FOLHAS, vidros = {} } = {}) {
  const { vertices: V, triangulos: T, faceDoTriangulo, faces } = carroceria;
  const planos = T.map((tri) => {
    const [a, b, c] = tri.map((k) => V[k]);
    const m = vetorial(menos(b, a), menos(c, a));
    const n = unitario(m);
    return { n, d: escalar(n, a), area: Math.hypot(...m) / 2 };
  });
  const pai = T.map((_, t) => t);
  const raiz = (t) => { while (pai[t] !== t) { pai[t] = pai[pai[t]]; t = pai[t]; } return t; };
  const daAresta = new Map();
  T.forEach((tri, t) => tri.forEach((k, i) => daAresta.set(`${k},${tri[(i + 1) % 3]}`, t)));
  /* dois vizinhos estão no mesmo plano quando o canto do menor fica a menos de `PLANO` mm do plano do maior: a normal do triângulo fino
     da união (lascas de décimos de mm) não serve de medida */
  const PLANO = 0.05;
  const mesmoPlano = (s, t) => {
    const [maior, menor] = planos[s].area >= planos[t].area ? [s, t] : [t, s];
    if (escalar(planos[s].n, planos[t].n) <= 0) return false;
    return T[menor].every((k) => Math.abs(escalar(planos[maior].n, V[k]) - planos[maior].d) < PLANO);
  };
  T.forEach((tri, t) => tri.forEach((k, i) => {
    const u = daAresta.get(`${tri[(i + 1) % 3]},${k}`);
    if (u !== undefined && mesmoPlano(t, u)) pai[raiz(t)] = raiz(u);
  }));
  const regioes = new Map();
  T.forEach((_, t) => { const r = raiz(t); if (!regioes.has(r)) regioes.set(r, []); regioes.get(r).push(t); });
  const achados = [];
  for (const tris of regioes.values()) {
    const { n } = planos[tris.reduce((m, t) => (planos[t].area > planos[m].area ? t : m), tris[0])];
    const u = unitario(Math.abs(n[0]) < 0.9 ? vetorial(n, [1, 0, 0]) : vetorial(n, [0, 1, 0]));
    const w = vetorial(n, u);
    const ks = [...new Set(tris.flatMap((t) => T[t]))];
    const l = larguraNoPlano(ks.map((k) => [escalar(V[k], u), escalar(V[k], w)]));
    if (l >= largura) continue;
    const nomes = [...new Set(tris.flatMap((t) => faces[faceDoTriangulo[t]].nomes))].sort();
    const naRegiao = new Set(tris);
    const borda = tris.flatMap((t) => T[t].map((k, i) => [k, T[t][(i + 1) % 3]]).filter(([a, b]) => !naRegiao.has(daAresta.get(`${b},${a}`))));
    let trecho = null;
    for (const nome of nomes) {
      const alvo = linhaDoNome(nome, referencia);
      if (!alvo) continue;
      const [i, j] = EIXOS_DA_FOLHA[alvo.folha];
      const naLinha = (k) => Math.max(0, distanciaALinha([V[k][i], V[k][j]], alvo.linha) - alvo.afastamento) <= LIMITES.trecho;
      if (borda.some(([a, b]) => naLinha(a) && naLinha(b))) { trecho = { nome, folha: alvo.folha, camada: alvo.camada }; break; }
    }
    const ys = ks.map((k) => V[k][1]);
    const coberta = trecho ? null : vidroQueCobre(V, tris, T, vidros);
    achados.push({ largura: Number(l.toFixed(2)), nomes, triangulos: tris.length, alturas: [Math.min(...ys), Math.max(...ys)].map((y) => Number(y.toFixed(1))), trecho, coberta });
  }
  return achados.sort((a, b) => a.largura - b.largura || a.nomes.join().localeCompare(b.nomes.join()));
}

/** Os degraus entre as faces estreitas: sem trecho de folha que as explique e sem vidro que as cubra. */
export const degrausDe = (achados) => achados.filter((f) => !f.trecho && !f.coberta);

/** Os vidros do sólido do carro contra as folhas, a moldura e a carroceria. */
export function conferenciaDosVidros(s) {
  const wasm = manifoldCarregada();
  const carroceria = manifoldDe(wasm, s.carroceria);
  const { A, p, janelas, vaos } = s.esqueleto;
  try {
    return Object.fromEntries(Object.entries(s.vidros).map(([nome, v]) => {
      const vistaDoTrecho = nome.startsWith('janela') ? 'frente' : 'lado';
      const naEstufa = v.faces.filter((f) => f.nomes.some((n) => n.startsWith(`${vistaDoTrecho}.`) && n.endsWith(FACE_NA_ESTUFA[s.tecnicaDoVidro])));
      const contraAsFolhas = (VIDROS_NAS_FOLHAS[nome] ?? []).map(([folha, camada]) => {
        const { espec, vista, trocar } = FOLHAS_DOS_VIDROS[folha];
        const sombra = v.projecoes[vista].map((anel) => (trocar ? troca(anel) : anel));
        const linha = linhaDaCamada(espec.camadas.find((c) => c.nome === camada));
        const desvio = desvioContraSegmentos(linha, bordaDasFaces(v, naEstufa, EIXOS_DA_FOLHA[folha])).desvio;
        const daSombra = Math.max(...sombra.map((anel) => desvioEntreLinhas(linha, fechar(anel)).desvio));
        return { folha, camada, desvio, daSombra, aneis: sombra.length, faces: naEstufa.length };
      });
      const m = manifoldDe(wasm, v);
      const comum = wasm.Manifold.intersection(m, carroceria);
      const volumeComum = Number(comum.volume().toFixed(1));
      comum.delete();
      m.delete();
      const janela = /^janela(.*)(?:Esq|Dir)$/.exec(nome)?.[1].toLowerCase() ?? null;
      const moldura = janela ? { esperada: p.molduraDaJanela, ...molduraEntre(v.projecoes.lado[0], vaos[janela], A.yCintura) } : null;
      if (moldura) moldura.ok = moldura.menor >= p.molduraDaJanela - TOLERANCIA_DA_MOLDURA && moldura.maior <= p.molduraDaJanela + TOLERANCIA_DA_MOLDURA;
      const doContorno = janela ? desvioEntreLinhas(fechar(janelas[janela]), fechar(v.projecoes.lado[0])).desvio : null;
      return [nome, { triangulos: v.numeroDeTriangulos, fechado: v.fechado, contraAsFolhas, moldura, doContorno, volumeComum }];
    }));
  } finally {
    carroceria.delete();
  }
}

/* ------------------------------------------------------------ o arco na vista de lado */
/* o trecho de arco da folha lateral de cada bolsão da família, na ordem de `bolsoesDasRodas` */
const ARCO_DO_BOLSAO = Object.freeze({ bolsaoDianteiro: 'arcoDianteiro', bolsaoTraseiro: 'arcoTraseiro' });
/* quem olha a folha lateral fica em -x (a vista esquerda da bancada, `CRITICA.referencias` da receita): vê a face cuja normal tem x
   abaixo disto, também o chanfro de baixo do corpo, que olha mais para o chão que para o lado (no perfil baixo, o pé do arco da
   frente fica nele); o fundo, de normal sem x, não */
const VOLTADA_PARA_A_FOLHA = -0.01;

/** O arco de cada roda como a vista de lado o mostra: as arestas entre uma face do bolsão (`bolsoesDasRodas`, as faces que a receita
    pinta de escuro) e uma face da lataria voltada para quem olha a folha lateral, em [z, y], contra o trecho do arco de mesmo eixo na
    folha (`trechos`, os da folha lateral; para outros parâmetros, os dos contornos da família). A sombra da carroceria mede o arco sem
    as caixas de roda, uma sombra que nenhuma vista mostra, porque a caixa enche o meio do carro; aqui se mede a linha que a vista
    mostra. Devolve `{ ok, arcos: { <trecho>: { arestas, desvio, em, linha, largura, larguraNaFolha, alto, altoNaFolha, ok } } }`,
    com `alto` o y mais alto do arco e `largura` a extensão em z, em mm; sem aresta, o arco não aparece de lado e reprova. */
export function arcoNaVistaDeLado(s, { trechos = trechosDaFolha(LATERAL), limite = LIMITES.trecho } = {}) {
  const { vertices: V, triangulos: T } = s.carroceria;
  const bolsoes = bolsoesDasRodas(s.esqueleto.A, s.esqueleto.cacamba);
  const centro = (t) => [0, 1, 2].map((e) => (V[t[0]][e] + V[t[1]][e] + V[t[2]][e]) / 3);
  const normal = (t) => unitario(vetorial(menos(V[t[1]], V[t[0]]), menos(V[t[2]], V[t[0]])));
  const doBolsao = T.map((t) => bolsoes.findIndex((b) => noBolsao(centro(t), [b])));
  const voltada = T.map((t) => normal(t)[0] < VOLTADA_PARA_A_FOLHA);
  const vizinho = new Map();
  T.forEach((t, k) => t.forEach((a, i) => vizinho.set(`${a},${t[(i + 1) % 3]}`, k)));
  const segmentos = bolsoes.map(() => []);
  T.forEach((t, k) => {
    if (doBolsao[k] < 0) return;
    t.forEach((a, i) => {
      const b = t[(i + 1) % 3];
      const outro = vizinho.get(`${b},${a}`);
      if (outro === undefined || doBolsao[outro] >= 0 || !voltada[outro]) return;
      segmentos[doBolsao[k]].push([[V[a][2], V[a][1]], [V[b][2], V[b][1]]]);
    });
  });
  const extensao = (pts) => {
    const zs = pts.map((p) => p[0]);
    return { largura: Number((Math.max(...zs) - Math.min(...zs)).toFixed(2)), alto: Number(Math.max(...pts.map((p) => p[1])).toFixed(2)) };
  };
  const arcos = Object.fromEntries(bolsoes.map(({ nome }, i) => {
    const trecho = ARCO_DO_BOLSAO[nome];
    const linha = trechos[trecho];
    const folha = extensao(linha);
    if (!segmentos[i].length) return [trecho, { arestas: 0, desvio: null, ok: false, larguraNaFolha: folha.largura, altoNaFolha: folha.alto }];
    const r = desvioContraSegmentos(linha, segmentos[i]);
    const modelo = extensao(segmentos[i].flat());
    return [trecho, { arestas: segmentos[i].length, ...r, ...modelo, larguraNaFolha: folha.largura, altoNaFolha: folha.alto, ok: r.desvio <= limite }];
  }));
  return { ok: Object.values(arcos).every((a) => a.ok), arcos };
}

/* ------------------------------------------------------------ os detalhes contra as folhas */
const vetorDe = (V, a, b) => menos(V[b], V[a]);
const normalDe = (V, t) => unitario(vetorial(vetorDe(V, t[0], t[1]), vetorDe(V, t[0], t[2])));

/** A borda do sulco de cada fresta na carroceria, vista de lado, do lado `sx` (1, o esquerdo, ou -1): as arestas entre uma face do
    sulco (o recorte de nome que começa pela camada da porta, `recorte:<vista>.<porta>...`) e uma face da lataria fora dele, em [z, y],
    por camada da folha lateral (`portaDianteira`, `portaTraseira`). Na `linha`, a tira enche o sulco e a borda é a mesma. */
export function bordaDasFrestas(carroceria, sx = 1) {
  const { vertices: V, triangulos: T, faceDoTriangulo, faces } = carroceria;
  const camadaDe = (t) => {
    const nome = faces[faceDoTriangulo[t]].nomes.find((n) => n.startsWith('recorte:'));
    const trecho = nome && /^[^:]+:[^.]+\.(.+)$/.exec(nome)[1];
    const camada = trecho && DETALHE_DO_TRECHO(trecho);
    /* só as das portas, que a folha lateral desenha; as linhas da picape têm a conferência delas em `picape.test.mjs` */
    return Object.values(CAMADAS_DAS_FRESTAS).includes(camada) ? camada : null;
  };
  const vizinho = new Map();
  T.forEach((t, k) => t.forEach((a, i) => vizinho.set(`${a},${t[(i + 1) % 3]}`, k)));
  const porCamada = Object.fromEntries(Object.values(CAMADAS_DAS_FRESTAS).map((c) => [c, []]));
  T.forEach((t, k) => {
    const camada = camadaDe(k);
    if (!camada) return;
    t.forEach((a, i) => {
      const b = t[(i + 1) % 3];
      const outro = vizinho.get(`${b},${a}`);
      if (outro === undefined || camadaDe(outro)) return;
      if (Math.sign(V[a][0]) !== sx || Math.sign(V[b][0]) !== sx) return;
      porCamada[camada].push([[V[a][2], V[a][1]], [V[b][2], V[b][1]]]);
    });
  });
  return porCamada;
}

/* o pior desvio, nos dois sentidos, entre uma linha da folha e a borda de um sulco centrado nela: a borda fica a meia largura `w` da
   linha, e o desvio é quanto a distância foge de `w` (o centro do sulco contra a linha) */
function desvioDoSulco(linha, segmentos, w) {
  if (!segmentos.length) return { desvio: null };
  let pior = { desvio: 0, em: linha[0], linha: 'prancha' };
  for (const p of amostrar(linha)) {
    const d = Math.abs(Math.min(...segmentos.map((g) => distanciaALinha(p, g))) - w);
    if (d > pior.desvio) pior = { desvio: d, em: p, linha: 'prancha' };
  }
  for (const g of segmentos) for (const p of amostrar(g)) {
    const d = Math.abs(distanciaALinha(p, linha) - w);
    if (d > pior.desvio) pior = { desvio: d, em: p, linha: 'sólido' };
  }
  return { desvio: Number(pior.desvio.toFixed(2)), em: pior.em.map((v) => Number(v.toFixed(2))), linha: pior.linha };
}

/** O contorno de cada para-choque na lateral, do lado `sx`: as arestas da face do flanco do para-choque (normal em x) com as faces de
    cima, de baixo e de trás dele, sem a do chanfro da ponta, que a folha não desenha no flanco, em [z, y], por camada da folha. */
export function contornoDosParaChoques(paraChoques, sx = 1) {
  return Object.fromEntries(Object.entries(paraChoques).map(([nome, pc]) => {
    const { vertices: V, triangulos: T } = pc;
    const n = T.map((t) => normalDe(V, t));
    const doFlanco = (k) => n[k][0] * sx > 0.999;
    const doChanfro = (k) => Math.abs(n[k][0]) > 0.05 && Math.abs(n[k][2]) > 0.05;
    const vizinho = new Map();
    T.forEach((t, k) => t.forEach((a, i) => vizinho.set(`${a},${t[(i + 1) % 3]}`, k)));
    const segmentos = [];
    T.forEach((t, k) => {
      if (!doFlanco(k)) return;
      t.forEach((a, i) => {
        const b = t[(i + 1) % 3];
        const outro = vizinho.get(`${b},${a}`);
        if (outro === undefined || doFlanco(outro) || doChanfro(outro)) return;
        segmentos.push([[V[a][2], V[a][1]], [V[b][2], V[b][1]]]);
      });
    });
    return [nome, segmentos];
  }));
}

/**
 * Cada detalhe contra o trecho da folha lateral de mesmo nome (`trechos`, os das camadas da folha; para outros parâmetros, os da
 * família pelo esqueleto), nos dois lados: a borda do sulco de cada porta, pelo centro dele (`desvioDoSulco`), e o contorno do flanco
 * de cada para-choque. Devolve `{ ok, detalhes: { <camada>: { Esq, Dir } } }` com o desvio de cada um, e `null` sem a aresta.
 */
export function conferenciaDosDetalhes(s, { trechos = trechosDosDetalhes(LATERAL), limite = LIMITES.trecho } = {}) {
  const detalhes = {};
  const lados = { Esq: 1, Dir: -1 };
  if (s.esqueleto.fresta !== 'nenhuma') {
    for (const [lado, sx] of Object.entries(lados)) {
      for (const [camada, segmentos] of Object.entries(bordaDasFrestas(s.carroceria, sx))) {
        /* o carro sem a porta não tem a linha nem o sulco dela; o sulco sem linha reprova */
        if (!trechos[camada] && !segmentos.length) continue;
        detalhes[camada] ??= {};
        detalhes[camada][lado] = trechos[camada] ? desvioDoSulco(trechos[camada], segmentos, LARGURA_DA_FRESTA / 2) : { desvio: null };
      }
    }
  }
  if (Object.keys(s.paraChoques).length) {
    for (const [lado, sx] of Object.entries(lados)) {
      for (const [camada, segmentos] of Object.entries(contornoDosParaChoques(s.paraChoques, sx))) {
        detalhes[camada] ??= {};
        detalhes[camada][lado] = desvioContraSegmentos(trechos[camada], segmentos);
      }
    }
  }
  const ok = Object.values(detalhes).every((porLado) => Object.values(porLado).every((r) => r.desvio !== null && r.desvio <= limite));
  return { ok, detalhes };
}
/** As linhas das camadas de detalhe de uma folha lateral: as portas e os para-choques. */
export function trechosDosDetalhes(espec) {
  return Object.fromEntries(espec.camadas.filter((c) => [...CAMADAS_DOS_DETALHES, 'paraChoqueDianteiro', 'paraChoqueTraseiro'].includes(c.nome)).map((c) => [c.nome, linhaDaCamada(c)]));
}
/** As mesmas linhas pelo esqueleto da família, para outros parâmetros: as portas e o contorno do retorno de cada para-choque, do canto
    da ponta na lataria ao fim do retorno e de volta, como a folha os desenha. */
export function trechosDosDetalhesDaFamilia(s) {
  const { portas, paraChoques, zCantoD, zCantoT } = s.esqueleto;
  const retorno = (pc, zCanto) => [[zCanto, pc.yAte], [pc.zDe, pc.yAte], [pc.zDe, pc.yDe], [zCanto, pc.yDe]];
  return {
    /* a porta do conversível acaba na borda do vão, e a linha dela é aberta em cima */
    [CAMADAS_DAS_FRESTAS.dianteira]: s.esqueleto.cabineAberta ? cadeiasDasPortas(s.esqueleto)[0].pts : fechar(portas.dianteira),
    /* o carro de duas portas não tem a de trás */
    ...(portas.traseira ? { [CAMADAS_DAS_FRESTAS.traseira]: portas.traseira } : {}),
    paraChoqueDianteiro: retorno(paraChoques.dianteiro, zCantoD),
    paraChoqueTraseiro: retorno(paraChoques.traseiro, zCantoT),
  };
}

/* ------------------------------------------------------------ as luzes e as calotas contra as folhas */
const PONTA_DA_FACE = Object.freeze({ frente: 'Frente', traseira: 'Traseira' });
/* a vista de frente de cada ponta: a frontal, que olha a frente, e a traseira, que olha de trás (o x dela é o do carro, como na frontal) */
const FOLHA_DE_FRENTE = Object.freeze({ frente: 'frontal', traseira: 'traseira' });

/* a borda do aro com o flanco do pneu, na lateral, pelo perfil da roda (`roda.js`). A folha lateral, de antes da escolha da roda pela pessoa
   em 2026-12-24, ainda desenha a calota de antes, de 10 lados e 175 mm, e não serve de medida para ela. */
const arosDaFamilia = ({ aro, A, p }) => (aro === 'calota'
  ? Object.fromEntries([['calotaDianteira', A.zD], ['calotaTraseira', A.zT]].map(([nome, z]) => [nome, fechar(poligonoDaRoda([z, A.R], RAIO_DO_ARO * A.R, p.ladosDoPneu))]))
  : {});
/** As linhas das luzes e das calotas nas folhas da peça, pelas escolhas do sólido: `{ <folha>: { <camada>: linha } }`, com a frontal (os
    faróis e a grade), a traseira (as lanternas), a lateral (o que dobra o canto, com o nome do lado esquerdo, e as calotas) e a de cima
    (o afunilamento de cada canto, como a folha o desenha). */
export function trechosDasLuzes(s) {
  const E = s.esqueleto;
  const comLuzes = { farois: E.farois, lanternas: E.lanternas, cantos: E.cantos };
  const camadas = (espec, filtro) => Object.fromEntries(espec.camadas.filter((c) => c.fechado && filtro(c.nome)).map((c) => [c.nome, linhaDaCamada(c)]));
  const pecas = (luz) => (luz ? luz.pecas.flatMap((p) => (p.centro ? [p.nome] : [`${p.nome}Esq`, `${p.nome}Dir`])) : []);
  const daFrente = pecas(E.luzes.frente);
  const deTras = pecas(E.luzes.traseira);
  return {
    frontal: camadas(frontalDa(comLuzes), (n) => daFrente.includes(n)),
    traseira: camadas(traseiraDa(comLuzes), (n) => deTras.includes(n)),
    lateral: { ...camadas(lateralDa(comLuzes), (n) => [...daFrente, ...deTras].includes(n)), ...arosDaFamilia(E) },
    superior: Object.fromEntries(SUPERIOR.camadas.filter((c) => AFUNILAMENTO_DO_TRECHO.test(c.nome) && E.luzes[c.nome.includes('Frente') ? 'frente' : 'traseira']?.afunilamento).map((c) => [c.nome, linhaDaCamada(c)])),
  };
}

/** As mesmas linhas pelo esqueleto da família, para outros parâmetros: o retângulo de cada peça de luz na vista de frente e, na que dobra
    o canto, na lateral, do fim da dobra à face; o polígono da calota na lateral; e a reta do afunilamento de cada canto, em [z, x]. */
export function trechosDasLuzesDaFamilia(s) {
  const E = s.esqueleto;
  const ret = ([u0, u1], [v0, v1]) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1], [u0, v0]];
  const r = { frontal: {}, traseira: {}, lateral: {}, superior: {} };
  for (const [ponta, luz] of Object.entries(E.luzes)) {
    if (!luz) continue;
    const deFrente = r[FOLHA_DE_FRENTE[ponta]];
    for (const p of luz.pecas) {
      if (p.centro) { deFrente[p.nome] = ret(p.x, p.y); continue; }
      deFrente[`${p.nome}Esq`] = ret(p.x, p.y);
      deFrente[`${p.nome}Dir`] = ret([-p.x[1], -p.x[0]], p.y);
      if (p.dobra) r.lateral[`${p.nome}Esq`] = ret([p.dobra.z, luz.zFace].sort((a, b) => a - b), p.y);
    }
    if (luz.afunilamento) for (const [lado, sx] of [['Esq', 1], ['Dir', -1]]) r.superior[`afunilamentoDa${PONTA_DA_FACE[ponta]}${lado}`] = luz.afunilamento.map(([z, x]) => [z, sx * x]);
  }
  Object.assign(r.lateral, arosDaFamilia(E));
  return r;
}

/**
 * Cada luz e cada calota do sólido contra as folhas (`trechos`, os de `trechosDasLuzes` ou, para outros parâmetros, os de
 * `trechosDasLuzesDaFamilia`): a sombra de cada peça na vista de frente (a frontal na frente, a traseira atrás) contra a camada de mesmo
 * nome; na lateral, a sombra das peças do lado esquerdo e do direito contra a camada de nome do lado esquerdo, e a de cada calota contra
 * a do eixo dela; na de cima, a borda de cima da face do afunilamento de cada canto contra a linha da folha. O desvio é o pior nos dois
 * sentidos, em mm. Devolve `{ ok, luzes: { <folha>: { <camada>: { <peça>: desvio } } } }`, com `null` sem a peça ou a face.
 */
export function conferenciaDasLuzes(s, { trechos = trechosDasLuzes(s), limite = LIMITES.trecho } = {}) {
  const pecas = { ...s.farois, ...s.grade, ...s.lanternas };
  const luzes = {};
  const medir = (folha, camada, nome, desvio) => { ((luzes[folha] ??= {})[camada] ??= {})[nome] = desvio; };
  const contra = (linha, corpo, vista) => (corpo ? Math.max(...corpo.projecoes[vista].map((anel) => desvioEntreLinhas(linha, fechar(anel)).desvio)) : null);
  for (const folha of ['frontal', 'traseira']) {
    for (const [camada, linha] of Object.entries(trechos[folha] ?? {})) medir(folha, camada, camada, contra(linha, pecas[camada], 'frente'));
  }
  for (const [camada, linha] of Object.entries(trechos.lateral ?? {})) {
    const calota = /^calota(Dianteira|Traseira)$/.exec(camada);
    if (calota) {
      for (const lado of ['Esq', 'Dir']) {
        const roda = s.rodas[`${calota[1].toLowerCase()}${lado}`];
        const segmentos = bordaDasFaces(roda, roda.faces.filter(({ nomes }) => nomes.some((n) => FACES_DO_ARO.includes(n.split(':').at(-1)))), [2, 1]);
        medir('lateral', camada, `${camada}${lado}`, segmentos.length ? desvioContraSegmentos(linha, segmentos).desvio : null);
      }
      continue;
    }
    for (const nome of [camada, camada.replace(/Esq$/, 'Dir')]) medir('lateral', camada, nome, contra(linha, pecas[nome], 'lado'));
  }
  for (const [camada, linha] of Object.entries(trechos.superior ?? {})) {
    /* a borda da face do afunilamento com a lataria de cima (o capô, a tampa e o chanfro do ombro), vista de cima, em [z, x]; com o corte
       que para abaixo do alto (a escolha `cantos`), com a face de cima do corte, a prateleira que ele deixa (`<camada>U1`) */
    const faces = s.carroceria.faces.filter((f) => f.nomes.includes(`recorte:planta.${camada}Reta`));
    const prateleira = `recorte:lado.${camada}U1`;
    const deCima = (f) => !f.nomes.some((n) => n.startsWith('recorte:')) || f.nomes.includes(prateleira);
    /* e a borda da prateleira com os recortes, que no chanfro só nas luzes passa também sobre a luz, cujo alto é o do corte */
    const naPrateleira = s.carroceria.faces.filter((f) => f.nomes.includes(prateleira));
    const comRecorte = (f) => f.nomes.some((n) => n.startsWith('recorte:')) && !f.nomes.includes(prateleira);
    const segmentos = [...bordaDasFaces(s.carroceria, faces, [2, 0], deCima), ...bordaDasFaces(s.carroceria, naPrateleira, [2, 0], comRecorte)];
    medir('superior', camada, camada, segmentos.length ? desvioContraSegmentos(linha, segmentos).desvio : null);
  }
  const ok = Object.values(luzes).every((porCamada) => Object.values(porCamada).every((porPeca) => Object.values(porPeca).every((d) => d !== null && d <= limite)));
  return { ok, luzes };
}

export function conferencia(parametros = parametrosDoCarroDeBase(), { vidro } = {}) {
  const s = solidoDoCarro(parametros, vidro ? { vidro } : {});
  const comOsVidros = sombraComOsVidros(s);
  const porCamada = Object.fromEntries(Object.entries(s.camadas).map(([nome, solido]) => [nome, {
    triangulos: solido.numeroDeTriangulos,
    fechado: solido.fechado,
    semFace: solido.semFace,
    /* só as três vistas: os cortes da camada não são vista */
    fidelidade: fidelidadeDasVistas({ lado: s.vistas[nome].lado, frente: s.vistas[nome].frente, planta: s.vistas[nome].planta }, solido.projecoes),
  }]));
  return {
    tecnicaDoVidro: s.tecnicaDoVidro,
    triangulos: {
      carroceria: s.carroceria.numeroDeTriangulos,
      rodas: Object.values(s.rodas).reduce((soma, r) => soma + r.numeroDeTriangulos, 0),
      vidros: Object.values(s.vidros).reduce((soma, v) => soma + v.numeroDeTriangulos, 0),
      total: s.numeroDeTriangulos,
    },
    fechada: s.carroceria.fechado,
    aneis: Object.fromEntries(Object.entries(s.carroceria.projecoes).map(([v, a]) => [v, a.length])),
    impressao: s.impressao,
    porCamada,
    folhas: sombraContraAsFolhas(s.carroceria),
    folhasComOsVidros: sombraContraAsFolhas(comOsVidros),
    vidrosForaDaSombra: comOsVidros.passa,
    linhasDeDentro: linhasDeDentro(s.carroceria),
    facesEstreitas: facesEstreitas(s.carroceria, { vidros: { ...s.vidros, ...s.paraChoques, ...s.frestas, ...s.farois, ...s.grade, ...s.lanternas } }),
    vidros: conferenciaDosVidros(s),
    arcoDeLado: arcoNaVistaDeLado(s),
    detalhes: conferenciaDosDetalhes(s),
    luzes: conferenciaDasLuzes(s),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const opcao = (nome) => process.argv.find((a) => a.startsWith(`--${nome}=`))?.slice(nome.length + 3);
  const vidro = opcao('vidro');
  /* a camada de detalhes, que a prancha desenha e o carro de base da família não tem: `--fresta=vinco|linha` e `--paraChoque=peca` */
  const detalhes = Object.fromEntries(['fresta', 'paraChoque', 'farois', 'lanternas', 'aro'].map((nome) => [nome, opcao(nome)]).filter(([, v]) => v));
  const r = conferencia({ ...parametrosDoCarroDeBase(), ...detalhes }, { vidro });
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`vidros: ${r.tecnicaDoVidro}; triângulos: carroceria ${r.triangulos.carroceria}, rodas ${r.triangulos.rodas}, vidros ${r.triangulos.vidros}, total ${r.triangulos.total}; união fechada ${r.fechada}; anéis da sombra ${JSON.stringify(r.aneis)}`);
    console.log(`impressão ${r.impressao}`);
    for (const [nome, c] of Object.entries(r.porCamada)) {
      console.log(`camada ${nome}: ${c.triangulos} triângulos, fechada ${c.fechado}, sem face ${c.semFace.join(', ') || 'nenhum'}; contra as próprias vistas: ${c.fidelidade.vistas.map((v) => `${v.vista} pior ${Math.max(...v.trechos.map((t) => t.desvio))} mm, silhueta ${v.silhueta?.sobreposicao}`).join('; ')}`);
    }
    for (const [folha, f] of Object.entries(r.folhas)) {
      const v = f.vistas[0];
      console.log(`folha ${folha}: silhueta ${v.silhueta?.sobreposicao} (${v.silhueta?.aneis} anel), trechos ${v.trechos.map((t) => `${t.nome} ${t.desvio}`).join(', ')}${f.ok ? '' : '  FURA'}`);
    }
    for (const [folha, f] of Object.entries(r.folhasComOsVidros)) {
      const v = f.vistas[0];
      console.log(`folha ${folha} com os vidros: silhueta ${v.silhueta?.sobreposicao} (${v.silhueta?.aneis} anel), pior trecho ${Math.max(...v.trechos.map((t) => t.desvio))} mm${f.ok ? '' : '  FURA'}`);
    }
    for (const [vista, vs] of Object.entries(r.vidrosForaDaSombra)) for (const [nome, x] of Object.entries(vs)) console.log(`vidro ${nome} fora da sombra da carroceria na vista ${vista}: ${x.area} mm², até ${x.distancia} mm`);
    for (const [nome, v] of Object.entries(r.vidros)) {
      console.log(`vidro ${nome}: ${v.triangulos} triângulos, fechado ${v.fechado}, volume comum com a carroceria ${v.volumeComum} mm³; contra as folhas ${v.contraAsFolhas.map((c) => `${c.folha}.${c.camada} ${c.desvio} mm (sombra ${c.daSombra})`).join(', ')}${v.moldura ? `; moldura de ${v.moldura.menor} a ${v.moldura.maior} mm (${v.moldura.esperada} ± ${TOLERANCIA_DA_MOLDURA})${v.moldura.ok ? '' : ' FURA'}; contra o contorno da família ${v.doContorno} mm` : ''}`);
    }
    for (const f of r.facesEstreitas) console.log(`face estreita ${f.largura} mm (${f.nomes.join(', ')}, y ${f.alturas.join(' a ')}): ${f.trecho ? `trecho ${f.trecho.folha}.${f.trecho.camada}` : f.coberta ? `coberta pelo vidro ${f.coberta}` : 'DEGRAU, nenhuma folha o pede'}`);
    for (const [trecho, a] of Object.entries(r.arcoDeLado.arcos)) console.log(`arco de lado ${trecho}: ${a.arestas} arestas entre o bolsão e a lataria, ${a.desvio === null ? 'NÃO APARECE' : `${a.desvio} mm do trecho da folha em (${a.em}) da linha ${a.linha === 'prancha' ? 'da prancha' : 'do sólido'}, largura ${a.largura} mm (folha ${a.larguraNaFolha}), alto em y ${a.alto} (folha ${a.altoNaFolha})`}${a.ok ? '' : '  FURA'}`);
    for (const [camada, porLado] of Object.entries(r.detalhes.detalhes)) console.log(`detalhe ${camada} contra a folha lateral: ${Object.entries(porLado).map(([lado, d]) => `${lado} ${d.desvio === null ? 'SEM ARESTA' : `${d.desvio} mm`}`).join(', ')}${Object.values(porLado).every((d) => d.desvio !== null && d.desvio <= LIMITES.trecho) ? '' : '  FURA'}`);
    for (const [folha, porCamada] of Object.entries(r.luzes.luzes)) for (const [camada, porPeca] of Object.entries(porCamada)) console.log(`luz ${folha}.${camada}: ${Object.entries(porPeca).map(([nome, d]) => `${nome} ${d === null ? 'SEM PEÇA' : `${d} mm`}`).join(', ')}${Object.values(porPeca).every((d) => d !== null && d <= LIMITES.trecho) ? '' : '  FURA'}`);
    for (const l of r.linhasDeDentro) console.log(`linha ${l.vista}.${l.camada} contra ${l.faces}: ${l.desvio} mm${l.em ? ` em (${l.em}) da linha ${l.linha === 'prancha' ? 'da prancha' : 'do sólido'}` : ''}`);
  }
}
