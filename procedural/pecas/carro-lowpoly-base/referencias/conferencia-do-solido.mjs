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
 *   - as linhas de dentro da prancha que têm face de mesmo nome no sólido (o para-brisa, o vidro traseiro, o teto com os
 *     chanfros, a face central do teto e cada chanfro do teto), pelo pior desvio entre a linha da folha e a borda das
 *     faces com aquele nome, vista de cima ou de frente;
 *   - os vidros (`conferenciaDosVidros`): a borda da face do vidro que fica na face da estufa (na placa, a de baixo; no
 *     rebaixado, a de fora, no fundo do recorte) contra a camada de vidro de mesmo nome das folhas (as janelas na lateral, o
 *     para-brisa na frontal e na superior, o vidro traseiro na traseira e na superior), e a sombra do vidro inteiro, que soma a
 *     espessura dele, no relato; a moldura entre a sombra
 *     de cada janela e o vão das portas da família (a `molduraDaJanela` ± 2 mm, fora da cintura), o fechamento e o volume
 *     comum com a carroceria;
 *   - os triângulos, o fechamento da união e a impressão da malha.
 * A planta da folha de cima está em [z, x]; a sombra do sólido nela, em [x, z], e é trocada. */
import { solidoDoCarro } from '../../../familias/carro-lowpoly/solido.js';
import { manifoldCarregada } from '../../../nucleo/manifold.js';
import {
  LIMITES, amostrar, desvioEntreLinhas, distanciaALinha, fidelidadeDasVistas, linhaDaCamada,
} from '../../../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { parametrosDoCarroDeBase } from './contornos-da-familia.mjs';
import { ESPEC as LATERAL } from './lateral.prancha.mjs';
import { ESPEC as FRONTAL } from './frontal.prancha.mjs';
import { ESPEC as SUPERIOR } from './superior.prancha.mjs';
import { ESPEC as TRASEIRA } from './traseira.prancha.mjs';

const troca = (pts) => pts.map(([a, b]) => [b, a]);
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
  const PB = 'estufa:lado.paraBrisa';
  const VT = 'estufa:lado.vidroTraseiro';
  const TETO = ['estufa:lado.teto', 'estufa:frente.teto'];
  const CH = { Esq: 'estufa:frente.chanfroDoTetoEsq', Dir: 'estufa:frente.chanfroDoTetoDir' };
  /* o chanfro da prancha é a face do chanfro da seção mais os dois cantos do teto daquele lado, cortados pelo plano do canto */
  const CANTOS = { Esq: ['estufa:corte.cantoDoTetoDianteiroEsq', 'estufa:corte.cantoDoTetoTraseiroEsq'], Dir: ['estufa:corte.cantoDoTetoDianteiroDir', 'estufa:corte.cantoDoTetoTraseiroDir'] };
  const doTeto = (f) => f.nomes.some((n) => [...TETO, PB, VT].includes(n));
  const camada = (folha, nome) => folha.camadas.find((k) => k.nome === nome);
  const medir = (folha, nome, faces, eixos, rotulo, fora) => {
    const c = camada(folha, nome);
    let linha = linhaDaCamada(c);
    const r = desvioContraSegmentos(linha, bordaDasFaces(carroceria, faces, eixos, fora));
    return { vista: c.vista, camada: nome, faces: rotulo, ...r };
  };
  return [
    medir(SUPERIOR, 'paraBrisa', com(PB), [2, 0], PB),
    medir(FRONTAL, 'paraBrisa', com(PB), [0, 1], PB),
    medir(SUPERIOR, 'vidroTraseiro', com(VT), [2, 0], VT),
    medir(SUPERIOR, 'teto', com(...TETO, CH.Esq, CH.Dir, ...CANTOS.Esq, ...CANTOS.Dir), [2, 0], 'teto, chanfros e cantos do teto da estufa'),
    medir(SUPERIOR, 'faceCentralDoTeto', com('estufa:frente.teto'), [2, 0], 'estufa:frente.teto'),
    medir(SUPERIOR, 'chanfroDoTetoEsq', com(CH.Esq, ...CANTOS.Esq), [2, 0], `${CH.Esq} e os cantos, aresta com o teto e os vidros`, doTeto),
    medir(SUPERIOR, 'chanfroDoTetoDir', com(CH.Dir, ...CANTOS.Dir), [2, 0], `${CH.Dir} e os cantos, aresta com o teto e os vidros`, doTeto),
  ];
}

/* a camada de vidro de cada vidro da família nas folhas, com a vista do ajudante e se a sombra precisa ser trocada */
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
const fechar = (anel) => [...anel, anel[0]];

/** A moldura entre o contorno de uma janela e o vão: a menor e a maior distância dos lados da janela fora da cintura até o
    vão sem o lado da cintura, amostrados a cada mm. */
export function molduraEntre(janela, vao, yCintura) {
  const naCintura = (p) => Math.abs(p[1] - yCintura) < 0.5;
  const k = vao.findIndex((p, i) => naCintura(p) && naCintura(vao[(i + 1) % vao.length]));
  const borda = [...vao.slice(k + 1), ...vao.slice(0, k + 1)];
  let [menor, maior] = [Infinity, -Infinity];
  janela.forEach((p, i) => {
    const q = janela[(i + 1) % janela.length];
    if (naCintura(p) && naCintura(q)) return;
    for (const a of amostrar([p, q])) {
      if (naCintura(a)) continue;
      const d = distanciaALinha(a, borda);
      menor = Math.min(menor, d);
      maior = Math.max(maior, d);
    }
  });
  return { menor: Number(menor.toFixed(2)), maior: Number(maior.toFixed(2)) };
}

const manifoldDe = (wasm, c) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(c.vertices.flat()), triVerts: Uint32Array.from(c.triangulos.flat()) }));

/** Os vidros do sólido do carro contra as folhas, a moldura e a carroceria. */
export function conferenciaDosVidros(s) {
  const wasm = manifoldCarregada();
  const carroceria = manifoldDe(wasm, s.carroceria);
  const { A, p, janelas, vaos } = s.esqueleto;
  try {
    return Object.fromEntries(Object.entries(s.vidros).map(([nome, v]) => {
      const vistaDoTrecho = nome.startsWith('janela') ? 'frente' : 'lado';
      const naEstufa = v.faces.filter((f) => f.nomes.some((n) => n.startsWith(`${vistaDoTrecho}.`) && n.endsWith(FACE_NA_ESTUFA[s.tecnicaDoVidro])));
      const contraAsFolhas = VIDROS_NAS_FOLHAS[nome].map(([folha, camada]) => {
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
      const janela = nome.startsWith('janela') ? (nome.includes('Dianteira') ? 'dianteira' : 'traseira') : null;
      const moldura = janela ? { esperada: p.molduraDaJanela, ...molduraEntre(v.projecoes.lado[0], vaos[janela], A.yCintura) } : null;
      if (moldura) moldura.ok = moldura.menor >= p.molduraDaJanela - TOLERANCIA_DA_MOLDURA && moldura.maior <= p.molduraDaJanela + TOLERANCIA_DA_MOLDURA;
      const doContorno = janela ? desvioEntreLinhas(fechar(janelas[janela]), fechar(v.projecoes.lado[0])).desvio : null;
      return [nome, { triangulos: v.numeroDeTriangulos, fechado: v.fechado, contraAsFolhas, moldura, doContorno, volumeComum }];
    }));
  } finally {
    carroceria.delete();
  }
}

export function conferencia(parametros = parametrosDoCarroDeBase(), { vidro } = {}) {
  const s = solidoDoCarro(parametros, vidro ? { vidro } : {});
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
    linhasDeDentro: linhasDeDentro(s.carroceria),
    vidros: conferenciaDosVidros(s),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const vidro = process.argv.find((a) => a.startsWith('--vidro='))?.slice('--vidro='.length);
  const r = conferencia(parametrosDoCarroDeBase(), { vidro });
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
    for (const [nome, v] of Object.entries(r.vidros)) {
      console.log(`vidro ${nome}: ${v.triangulos} triângulos, fechado ${v.fechado}, volume comum com a carroceria ${v.volumeComum} mm³; contra as folhas ${v.contraAsFolhas.map((c) => `${c.folha}.${c.camada} ${c.desvio} mm (sombra ${c.daSombra})`).join(', ')}${v.moldura ? `; moldura de ${v.moldura.menor} a ${v.moldura.maior} mm (${v.moldura.esperada} ± ${TOLERANCIA_DA_MOLDURA})${v.moldura.ok ? '' : ' FURA'}; contra o contorno da família ${v.doContorno} mm` : ''}`);
    }
    for (const l of r.linhasDeDentro) console.log(`linha ${l.vista}.${l.camada} contra ${l.faces}: ${l.desvio} mm${l.em ? ` em (${l.em}) da linha ${l.linha === 'prancha' ? 'da prancha' : 'do sólido'}` : ''}`);
  }
}
