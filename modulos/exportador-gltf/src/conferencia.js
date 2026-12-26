/* conferencia.js — as conferências e as transformações opcionais da exportação glTF para um destino com regras próprias (paleta fixa, orçamento,
   frente, origem, âncoras, manifesto). Núcleo puro: sem disco, sem relógio, sem acaso. Nenhuma peça é conhecida pelo nome; o que só serve a um
   destino chega por opção declarada. Sem opção, nada daqui roda e a exportação sai como sempre. */
import { normalizarMateriais } from '../../../src/autoria/material-da-receita.js';
import { ErroExportacaoGltf } from './gerar-gltf.js';

const COR_PADRAO = '#77817d';
const HEX = /^#[0-9a-fA-F]{6}$/;

/* A frente por eixo, como (x, z) do plano do chão; o giro em y que leva uma frente à outra é a diferença dos ângulos, sempre múltiplo de 90°. */
export const FRENTES = Object.freeze({ '+z': [0, 1], '-z': [0, -1], '+x': [1, 0], '-x': [-1, 0] });
const QUARTOS_DE_VOLTA = Object.freeze({ '+z': 0, '+x': 1, '-z': 2, '-x': 3 });
const SENO_E_COSSENO = Object.freeze([[0, 1], [1, 0], [0, -1], [-1, 0]]);
const SEN_METADE = Math.SQRT1_2;
const QUATERNIO_EM_Y = Object.freeze([[0, 0, 0, 1], [0, SEN_METADE, 0, SEN_METADE], [0, 1, 0, 0], [0, -SEN_METADE, 0, SEN_METADE]]);
/* Quaternio de um giro em y em graus (positivo leva +z a +x), exato nos múltiplos de 90. */
function quaternioEmY(graus) {
  if (graus % 90 === 0) return [...QUATERNIO_EM_Y[(graus / 90) % 4]];
  const r = (graus * Math.PI) / 360;
  return [0, Math.round(Math.sin(r) * 1e9) / 1e9, 0, Math.round(Math.cos(r) * 1e9) / 1e9];
}
const PADRAO_DA_ANCORA = /^ancora-[a-z0-9]+(-[a-z0-9]+)*$/;

export const COMO_DECLARAR_FRENTE = "declare na receita `TOPO: { ..., frenteDaPeca: '+z' }` (um de +z, -z, +x, -x: o eixo da receita para onde a frente da peça aponta)";
export const COMO_DECLARAR_ANCORA = 'declare em `TOPO` um ponto [x, y, z] em metro, no referencial da receita, com o nome `ancora-<uso>` ou `ancora-<uso>-<n>` (minúsculas, dígitos e hífen); um quarto número opcional [x, y, z, rotY] é o giro em y, em graus, que a peça encaixada deve receber (o nó do glTF grava essa rotação)';

const recusa = (codigo, mensagem, detalhes = {}) => new ErroExportacaoGltf(codigo, mensagem, detalhes);
const sRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/* ---------------- paleta ---------------- */

/* A paleta: uma lista de '#rrggbb' ou de { nome, cor, mistura?, opacidade? }; devolve [{ nome, cor, mistura, opacidade }] com a cor em
   maiúsculas. A mistura é 'opaco' quando não dita; a entrada 'transparente' exige opacidade maior que 0 e menor que 1. */
export function lerPaleta(dado, arquivo = 'paleta') {
  const conserto = `Conserto: escreva ${arquivo} como lista JSON de cores sRGB, por exemplo ["#F4E9D8", "#2E2E2E"] ou [{ "nome": "creme", "cor": "#F4E9D8" }], e a entrada transparente como { "nome": "tela", "cor": "#4A4A4A", "mistura": "transparente", "opacidade": 0.55 }.`;
  if (!Array.isArray(dado) || !dado.length) throw recusa('paleta-invalida', `--paleta: recebido ${JSON.stringify(dado)?.slice(0, 60)}; esperado uma lista não vazia de cores hexadecimais. ${conserto}`, { arquivo });
  const saida = dado.map((item, i) => {
    const cor = typeof item === 'string' ? item : item?.cor;
    if (typeof cor !== 'string' || !HEX.test(cor)) throw recusa('paleta-invalida', `--paleta: o item ${i} é ${JSON.stringify(item)}; esperado '#rrggbb' (seis dígitos hexadecimais). ${conserto}`, { arquivo, item: i });
    const mistura = typeof item === 'string' ? 'opaco' : (item.mistura ?? 'opaco');
    if (mistura !== 'opaco' && mistura !== 'transparente') throw recusa('paleta-invalida', `--paleta: o item ${i} tem mistura ${JSON.stringify(mistura)}; esperado 'opaco' ou 'transparente'. ${conserto}`, { arquivo, item: i });
    const opacidade = typeof item === 'string' ? null : (item.opacidade ?? null);
    if (mistura === 'transparente' && !(typeof opacidade === 'number' && opacidade > 0 && opacidade < 1)) {
      throw recusa('paleta-invalida', `--paleta: o item ${i} é transparente com opacidade ${JSON.stringify(opacidade)}; esperado um número maior que 0 e menor que 1. ${conserto}`, { arquivo, item: i });
    }
    if (mistura === 'opaco' && opacidade !== null && opacidade !== 1) throw recusa('paleta-invalida', `--paleta: o item ${i} é opaco com opacidade ${JSON.stringify(opacidade)}; esperado sem opacidade ou 1, ou mistura 'transparente'. ${conserto}`, { arquivo, item: i });
    return { nome: typeof item === 'string' ? null : (item.nome ?? null), cor: cor.toUpperCase(), mistura, opacidade: mistura === 'transparente' ? opacidade : null };
  });
  return saida;
}

function maisProxima(cor, paleta) {
  const [r, g, b] = sRgb(cor);
  let melhor = null;
  for (const p of paleta) {
    const [pr, pg, pb] = sRgb(p.cor);
    const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (melhor === null || d < melhor.d) melhor = { d, p };
  }
  return melhor.p;
}

const dizerCor = (p) => (p.nome ? `${p.cor} (${p.nome})` : p.cor);
const dizerMistura = (mistura, opacidade) => (mistura === 'transparente' ? `mistura 'transparente' com opacidade ${opacidade}` : "mistura 'opaco'");

/* Cada face com a parte, o material, a cor que o glTF vai gravar e a definição do material; `semMaterial` quando a face não nomeia material declarado. */
export function facesComMaterial(neutro, materiais) {
  const catalogo = normalizarMateriais(materiais ?? {});
  const saida = [];
  for (const [mapId, f] of neutro.F) {
    const nome = f?.material ?? null;
    const def = nome !== null && Object.hasOwn(catalogo, nome) ? catalogo[nome] : null;
    saida.push({ id: f?.id ?? mapId, parte: f?.parte ?? '(sem parte)', material: nome, def, cor: (def?.cor ?? f?.cor ?? COR_PADRAO).toUpperCase() });
  }
  return saida;
}

/* Recusa material fora da paleta, com textura ou mapa, e face sem material. Junta tudo o que achar numa só mensagem. */
export function conferirPaleta({ neutro, materiais, paleta }) {
  const achados = [];
  const vistos = new Set();
  const uma = (chave, texto) => { if (!vistos.has(chave)) { vistos.add(chave); achados.push(texto); } };
  for (const f of facesComMaterial(neutro, materiais)) {
    if (f.def === null) {
      uma(`sem|${f.parte}|${f.material}`, f.material === null
        ? `a parte '${f.parte}' tem face sem material (face ${f.id}); esperado um material liso da paleta`
        : `a parte '${f.parte}' usa o material '${f.material}', que a receita não declara em MATERIAIS`);
      continue;
    }
    const mapas = [];
    if (f.def.tipo === 'madeira' || f.def.tipo === 'tecido') mapas.push(`tipo '${f.def.tipo}'`);
    if (f.def.relevo) mapas.push(`relevo ${[f.def.relevo].flat().map((r) => `'${r.tipo}'`).join(' e ')}`);
    if (f.def.flocos > 0) mapas.push('flocos');
    if (f.def.imagem) mapas.push(`imagem '${f.def.imagem.gerador}'`);
    if (mapas.length) uma(`mapa|${f.parte}|${f.material}`, `a parte '${f.parte}', material '${f.material}', pede textura ou mapa (${mapas.join(', ')}); esperado cor lisa sem mapa`);
    const mesmaCor = paleta.filter((p) => p.cor === f.cor);
    if (!mesmaCor.length) {
      uma(`cor|${f.parte}|${f.material}|${f.cor}`, `a parte '${f.parte}', material '${f.material}', tem a cor ${f.cor}, fora da paleta; a mais próxima é ${dizerCor(maisProxima(f.cor, paleta))}`);
      continue;
    }
    /* a transparência é da paleta: a receita repete a mistura e a opacidade de uma entrada de mesma cor, ou é recusada */
    const mistura = f.def.mistura === 'transparente' ? 'transparente' : 'opaco';
    const opacidade = mistura === 'transparente' ? f.def.opacidade : null;
    if (!mesmaCor.some((p) => p.mistura === mistura && p.opacidade === opacidade)) {
      const esperado = mesmaCor.map((p) => `${dizerMistura(p.mistura, p.opacidade)} (${dizerCor(p)})`).join(' ou ');
      uma(`mistura|${f.parte}|${f.material}`, `a parte '${f.parte}', material '${f.material}', tem ${dizerMistura(mistura, opacidade)}, divergente da paleta; esperado ${esperado}`);
    }
  }
  if (!achados.length) return;
  throw recusa('paleta-recusada', `--paleta: ${achados.length} recusa(s).\n${achados.map((a) => `  - ${a}`).join('\n')}\n`
    + 'Conserto: troque a cor do material por uma da paleta (a mais próxima está dita acima), copie a mistura e a opacidade da entrada da paleta para o material, tire o relevo, os flocos e o tipo madeira ou tecido do material, e dê material a toda face; depois rode de novo o mesmo comando.', { achados });
}

/* As cores de fato usadas (maiúsculas, sem repetição, em ordem), das faces com material. */
export function coresUsadas(neutro, materiais) {
  return [...new Set(facesComMaterial(neutro, materiais).map((f) => f.cor))].sort();
}

/* ---------------- orçamento ---------------- */

export function lerOrcamento(texto) {
  const partes = String(texto ?? '').split(',');
  const [tri, kb] = partes.map((p) => Number(p.trim()));
  if (partes.length !== 2 || partes.some((p) => p.trim() === '') || !(tri > 0) || !(kb > 0) || !Number.isFinite(tri) || !Number.isFinite(kb)) {
    throw recusa('orcamento-invalido', `--orcamento: recebido '${texto}'; esperado dois números positivos, triângulos e KB, como --orcamento=200,20. Conserto: escreva --orcamento=<triangulos>,<kb>.`, { texto });
  }
  return { triangulos: tri, kb };
}

/* O KB é bytes/1024, o mesmo que a saída do comando mostra. */
export function conferirOrcamento({ triangulos, bytes }, orcamento) {
  const kb = bytes / 1024;
  const excessos = [];
  if (triangulos > orcamento.triangulos) excessos.push(`${triangulos} triângulos, limite ${orcamento.triangulos}`);
  if (kb > orcamento.kb) excessos.push(`${kb.toFixed(2)} KB, limite ${orcamento.kb} KB`);
  if (!excessos.length) return;
  throw recusa('orcamento-estourado', `--orcamento=${orcamento.triangulos},${orcamento.kb}: o GLB tem ${excessos.join('; ')}. Conserto: reduza os lados e os chanfros da peça na receita, ou dê o orçamento da classe certa com --orcamento=<triangulos>,<kb>; o arquivo não foi gravado.`, { triangulos, kb, orcamento });
}

/* ---------------- frente, origem, âncoras ---------------- */

export function lerFrente(texto, nome = '--frente') {
  if (!Object.hasOwn(FRENTES, texto)) throw recusa('frente-invalida', `${nome}: recebido '${texto}'; esperado um de ${Object.keys(FRENTES).join(', ')}. Conserto: escreva ${nome === '--frente' ? '--frente=+z' : "frenteDaPeca: '+z'"}.`, { texto });
  return texto;
}

/* A frente que a receita declara em `TOPO.frenteDaPeca`, ou null. */
export function frenteDeclarada(topo) {
  const dito = topo?.frenteDaPeca;
  return dito === undefined ? null : lerFrente(dito, 'TOPO.frenteDaPeca');
}

/* Quartos de volta em y (no sentido que leva +z a +x) que levam a frente `de` à frente `para`. */
export function quartosDeVolta(de, para) {
  return (QUARTOS_DE_VOLTA[para] - QUARTOS_DE_VOLTA[de] + 4) % 4;
}

const copiaComVertices = (neutro, V) => Object.assign(Object.create(Object.getPrototypeOf(neutro)), neutro, { V });

/* Gira a malha em torno de y pelos quartos de volta (exato, sem seno de ponto flutuante), em torno da origem da receita. */
export function girarEmY(neutro, quartos) {
  const q = ((quartos % 4) + 4) % 4;
  if (q === 0) return neutro;
  const [s, c] = SENO_E_COSSENO[q];
  const V = new Map();
  for (const [id, p] of neutro.V) V.set(id, [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c, ...p.slice(3)]);
  return copiaComVertices(neutro, V);
}

export function girarPontoEmY(p, quartos) {
  const q = ((quartos % 4) + 4) % 4;
  const [s, c] = SENO_E_COSSENO[q];
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}

/* A caixa envolvente dos vértices que alguma face usa. */
export function caixaDaMalha(neutro) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const f of neutro.F.values()) {
    for (const id of f.vs) {
      const p = neutro.V.get(id);
      if (!p) continue;
      for (let i = 0; i < 3; i += 1) { min[i] = Math.min(min[i], p[i]); max[i] = Math.max(max[i], p[i]); }
    }
  }
  return { min, max };
}

/* O deslocamento que põe a base da caixa em y = 0 e o centro dela em x e z no zero. */
export function deslocamentoParaOChao(neutro) {
  const { min, max } = caixaDaMalha(neutro);
  return [-(min[0] + max[0]) / 2, -min[1], -(min[2] + max[2]) / 2].map((v) => v + 0);
}

export function transladar(neutro, d) {
  if (d.every((v) => v === 0)) return neutro;
  const V = new Map();
  for (const [id, p] of neutro.V) V.set(id, [p[0] + d[0], p[1] + d[1], p[2] + d[2], ...p.slice(3)]);
  return copiaComVertices(neutro, V);
}

/* As âncoras que a receita declara em TOPO: { nome, posicao, rotY? }, a posição em metro e o giro em graus, em ordem de nome. */
export function ancorasDoTopo(topo) {
  const saida = [];
  for (const [nome, valor] of Object.entries(topo ?? {})) {
    if (!nome.startsWith('ancora-')) continue;
    if (!PADRAO_DA_ANCORA.test(nome)) throw recusa('ancora-invalida', `TOPO.${nome}: o nome não segue 'ancora-<uso>' nem 'ancora-<uso>-<n>'. Conserto: ${COMO_DECLARAR_ANCORA}.`, { nome });
    if (!Array.isArray(valor) || (valor.length !== 3 && valor.length !== 4) || valor.some((v) => !Number.isFinite(v))) throw recusa('ancora-invalida', `TOPO.${nome}: recebido ${JSON.stringify(valor)}; esperado [x, y, z] em metro, com um quarto número opcional de giro em y, em graus. Conserto: ${COMO_DECLARAR_ANCORA}.`, { nome });
    saida.push({ nome, posicao: valor.slice(0, 3), ...(valor.length === 4 ? { rotY: valor[3] } : {}) });
  }
  return saida.sort((a, b) => (a.nome < b.nome ? -1 : 1));
}

/* Os nós vazios das âncoras, já transformados (giro e deslocamento da peça). A frente da âncora é a da peça depois das opções: o nó leva o +z local nela. */
export function nosDasAncoras(ancoras, { quartos = 0, deslocamento = [0, 0, 0], frente = null }) {
  const arredonda = (v) => Math.round(v * 1e6) / 1e6;
  return ancoras.map(({ nome, posicao, rotY }) => {
    const girado = girarPontoEmY(posicao, quartos);
    const translation = girado.map((v, i) => arredonda(v + deslocamento[i]));
    /* Com `rotY` declarado, o nó leva o giro em y que a peça encaixada recebe (o da receita mais o giro da peça); sem ele, a frente da peça. */
    const graus = rotY === undefined ? null : arredonda((((rotY + 90 * quartos) % 360) + 360) % 360) % 360;
    const rotation = graus !== null ? quaternioEmY(graus) : frente ? [...QUATERNIO_EM_Y[QUARTOS_DE_VOLTA[frente]]] : null;
    return { name: nome, translation, ...(rotation ? { rotation } : {}), extras: { ancora: true, ...(frente ? { frente } : {}), ...(graus !== null ? { rotY: graus } : {}) } };
  });
}

/* ---------------- manifesto ---------------- */

/* Acrescenta ou troca a entrada da peça e devolve o manifesto com as peças em ordem de nome. */
export function atualizarManifesto(manifesto, entrada) {
  const atual = manifesto && typeof manifesto === 'object' ? manifesto : { versao: 1, pecas: [] };
  if (!Array.isArray(atual.pecas)) throw recusa('manifesto-invalido', `--manifesto: o arquivo existe mas não tem a lista 'pecas'. Conserto: apague o arquivo ou refaça-o com { "versao": 1, "pecas": [] }.`);
  const pecas = atual.pecas.filter((p) => p.peca !== entrada.peca).concat([entrada]).sort((a, b) => (a.peca < b.peca ? -1 : a.peca > b.peca ? 1 : 0));
  return { versao: 1, pecas };
}

/* ---------------- camadas transparentes sobrepostas ---------------- */

/* A vista oblíqua padrão da regra de uso: câmera a 45° de elevação e 45° de azimute (de +x para +z, olhando para baixo). */
export const VISTA_OBLIQUA_PADRAO = Object.freeze({ elevacao: 45, azimute: 45 });
export const PASSO_DA_GRADE_MM = 50;

export function lerTetoDeCamadas(texto) {
  const n = Number(texto);
  if (String(texto ?? '').trim() === '' || !Number.isInteger(n) || n < 1) {
    throw recusa('camadas-invalido', `--camadas: recebido '${texto}'; esperado um inteiro de 1 para cima, o teto de camadas transparentes que um raio pode atravessar. Conserto: escreva --camadas=2.`, { texto });
  }
  return n;
}

export function lerVistaObliqua(texto) {
  const partes = String(texto ?? '').split(',').map((v) => (v.trim() === '' ? NaN : Number(v)));
  const [elevacao, azimute] = partes;
  if (partes.length !== 2 || !Number.isFinite(elevacao) || !Number.isFinite(azimute) || elevacao <= 0 || elevacao > 90) {
    throw recusa('vista-obliqua-invalida', `--vista-obliqua: recebido '${texto}'; esperado elevação (maior que 0 e até 90) e azimute em graus, como --vista-obliqua=45,45. Conserto: escreva --vista-obliqua=<elevacao>,<azimute>.`, { texto });
  }
  return { elevacao, azimute };
}

/* A direção do raio da vista: da câmera para a peça. */
export function direcaoDaVista({ elevacao, azimute }) {
  const e = (elevacao * Math.PI) / 180;
  const a = (azimute * Math.PI) / 180;
  return [-Math.cos(e) * Math.sin(a), -Math.sin(e), -Math.cos(e) * Math.cos(a)];
}

/* Os triângulos (leque de cada face) das faces com material transparente, com a parte. */
export function triangulosTransparentes(neutro, materiais) {
  const transparentes = new Set();
  for (const f of facesComMaterial(neutro, materiais)) if (f.def?.mistura === 'transparente') transparentes.add(f.id);
  const saida = [];
  for (const [mapId, f] of neutro.F) {
    if (!transparentes.has(f?.id ?? mapId)) continue;
    const pts = f.vs.map((id) => neutro.V.get(id)).filter(Boolean);
    for (let i = 1; i + 1 < pts.length; i += 1) saida.push({ parte: f.parte ?? '(sem parte)', a: pts[0], b: pts[i], c: pts[i + 1] });
  }
  return saida;
}

const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const vet = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const esc = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];

/* A reta (infinita nos dois sentidos) cruza o triângulo? Möller–Trumbore, sem limite em t. */
function retaCruza(origem, d, { a, b, c }) {
  const e1 = sub(b, a); const e2 = sub(c, a);
  const p = vet(d, e2);
  const det = esc(e1, p);
  if (Math.abs(det) < 1e-12) return false;
  const s = sub(origem, a);
  const u = esc(s, p) / det;
  if (u < 0 || u > 1) return false;
  const v = esc(d, vet(s, e1)) / det;
  return v >= 0 && u + v <= 1;
}

/* Quantas partes transparentes distintas a reta atravessa (uma placa fechada conta uma camada, não as duas faces dela). */
export function camadasNaReta(triangulos, origem, direcao) {
  const partes = new Set();
  for (const t of triangulos) if (!partes.has(t.parte) && retaCruza(origem, direcao, t)) partes.add(t.parte);
  return partes.size;
}

/* Conta as camadas transparentes atravessadas por retas verticais e pela vista oblíqua, uma por ponto de uma grade de 50 mm sobre a
   pegada (a caixa da malha em x e z, com a grade centrada nela), cada reta passando pelo ponto na meia altura da caixa. Devolve o máximo
   de cada direção e o ponto (mm) onde ele ocorre; com `teto`, recusa quando um máximo passa dele. */
export function conferirCamadasTransparentes({ neutro, materiais, teto = null, vista = VISTA_OBLIQUA_PADRAO, passoMm = PASSO_DA_GRADE_MM }) {
  const triangulos = triangulosTransparentes(neutro, materiais);
  const { min, max } = caixaDaMalha(neutro);
  const passo = passoMm / 1000;
  const eixo = (k) => {
    const n = Math.floor((max[k] - min[k]) / passo + 1e-9) + 1;
    const inicio = (min[k] + max[k]) / 2 - ((n - 1) * passo) / 2;
    return Array.from({ length: n }, (_, i) => inicio + i * passo);
  };
  const xs = eixo(0); const zs = eixo(2);
  const yMeio = (min[1] + max[1]) / 2;
  const medir = (direcao) => {
    let maximo = 0; let ponto = null;
    for (const x of xs) for (const z of zs) {
      const n = camadasNaReta(triangulos, [x, yMeio, z], direcao);
      if (n > maximo) { maximo = n; ponto = [x, z].map((v) => Math.round(v * 1000)); }
    }
    return { maximo, ponto };
  };
  const vertical = medir([0, -1, 0]);
  const obliqua = { ...medir(direcaoDaVista(vista)), elevacao: vista.elevacao, azimute: vista.azimute };
  const resultado = { teto, passoMm, raios: xs.length * zs.length, vertical, obliqua };
  if (teto !== null) {
    const excessos = [['vertical', vertical], [`vista oblíqua ${vista.elevacao}°/${vista.azimute}°`, obliqua]]
      .filter(([, m]) => m.maximo > teto).map(([nome, m]) => `${nome}: ${m.maximo} camadas no ponto x=${m.ponto[0]} mm, z=${m.ponto[1]} mm`);
    if (excessos.length) {
      throw recusa('camadas-excedidas', `--camadas=${teto}: ${excessos.join('; ')}, acima do teto de ${teto}. Conserto: afaste ou tire uma das peças transparentes que se sobrepõem, ou troque uma delas por material opaco da paleta; o arquivo não foi gravado.`, resultado);
    }
  }
  return resultado;
}
