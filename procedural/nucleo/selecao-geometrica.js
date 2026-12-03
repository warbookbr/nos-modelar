/* selecao-geometrica.js — o seletor `onde` de `sel`: face ou aresta por propriedade geométrica.

   `sel:{ onde: {...} }` não é uma gramática paralela. É a nona chave de `sel`, ao lado de `grupo`, `regiao`, `origem`,
   `porta` e `alias`, com UMA diferença deliberada: as outras chaves se UNEM, e `onde` FILTRA. Com outras chaves na mesma
   seleção, `onde` escolhe dentro do que elas selecionaram (a interseção: "as faces de cima desta origem"); sozinha,
   escolhe entre todas as faces vivas da malha. Quem quer a união escreve duas seleções.

   Critérios, aplicados nesta ordem (a ordem é parte do contrato, porque `extremo` mede entre os que sobraram):
     alvo     'face' (padrão) ou 'aresta'. Se `tipo` só existe para um alvo, o alvo se deduz dele.
     tipo     face: 'plana' | 'empenada'. aresta: 'viva' | 'lisa' | 'borda'.
              viva/lisa pedem `angulo` (graus entre as normais das duas faces: 0 é liso, 90 é a quina de uma caixa);
              viva é estritamente acima, lisa é até ele, com folga de 1e-6 graus para o ruído do acos. Aresta de uma
              face só é 'borda'; aresta de uma face ou de três ou mais não tem diedro e não é viva nem lisa.
     normal   {dir:[x,y,z], ate:graus}: a normal da face a até `ate` graus de `dir`. Numa aresta vale se alguma das
              faces vizinhas passa.
     radial   {eixo:'x'|'y'|'z', por?:[x,y,z], min?, max?}: o elemento cujo CENTRO fica a uma distância do eixo (a reta de direção `eixo` que passa
              por `por`, a origem se faltar) de pelo menos `min` e de no máximo `max`, um dos dois ao menos. É o recorte por raio de uma peça de
              revolução (as faces de um aro, de um cubo, de uma coroa), que `normal` e `extremo` não dizem. `por`, `min` e `max` são medidas.
     setor    {eixo:'x'|'y'|'z', por?:[x,y,z], de, ate}: o elemento cujo CENTRO fica, em torno do eixo (a mesma reta do radial), num ângulo entre `de` e `ate`, em graus. O
              ângulo é medido no plano perpendicular ao eixo a partir do primeiro eixo do plano, no sentido do segundo (eixo x: de +y para +z; eixo y: de +z para +x;
              eixo z: de +x para +y), de 0 a 360. O setor vai de `de` até `ate` no sentido crescente e passa por 360 quando `de` é maior que `ate` (de 350 a 10 é o
              setor de 20° em torno de 0); a largura não passa de 360, e o centro de uma face sobre o próprio eixo não tem ângulo e não passa. Combina com radial
              (o raio e a parede de UM raio da roda: radial para o aro, setor para o raio) e com grupo, origem e os demais critérios. `por` é medida; `de` e `ate`, graus.
     extremo  {eixo:'x'|'y'|'z', lado:'max'|'min', tol?}: o elemento cujo CENTRO (média dos cantos da face, ponto médio
              da aresta) está no maior ou menor valor do eixo entre os candidatos, e os que ficam a até `tol` dele
              (padrão 1e-6, em unidades do mundo).
     conexo   {de:[x,y,z], dir:[x,y,z], ate?}: só de face. O pedaço conexo (faces ligadas por aresta, entre as candidatas que
              sobraram dos critérios acima) que contém a primeira face que o raio de `de` na direção `dir` toca. É a
              semente de um pedaço: depois de uma booleana que parte uma chapa em várias, o ponto visto de uma vista
              nomeia o pedaço sem citar id. O raio que não toca nenhuma candidata grita, dizendo que a semente caiu fora
              ou num vão. Empate de distância vai para a face de menor id.
              `ate` é a distância máxima de `de` ao primeiro toque, na unidade do mundo: a semente salva guarda onde viu a chapa,
              e se a chapa ou a linha mudarem a ponto de o raio atravessar um vão e tocar a camada de trás, o primeiro toque passa
              de `ate` e a seleção grita em vez de nomear o pedaço errado. `de` e `ate` são medidas (o conversor de mm para metro
              converte as duas); `dir` é só direção.

   Uma aresta é a ligação entre dois cantos consecutivos de uma face, identificada pelo par de vértices (ordenado). Ela
   pertence à base quando alguma face vizinha está na base. A saída é determinística: faces por id e arestas pelo par
   de vértices, em ordem crescente. Nada aqui lê relógio nem sorteia. */

import { triangularFace } from './triangulacao-face.js';

export const ALVOS_DE_SELECAO = Object.freeze(['face', 'aresta']);
export const TIPOS_DE_FACE = Object.freeze(['plana', 'empenada']);
export const TIPOS_DE_ARESTA = Object.freeze(['viva', 'lisa', 'borda']);
const CHAVES_ONDE = ['alvo', 'tipo', 'angulo', 'normal', 'radial', 'setor', 'extremo', 'conexo'];
const EIXOS = { x: 0, y: 1, z: 2 };
const FOLGA_ANGULO = 1e-6;
const TOL_PADRAO = 1e-6;

const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const graus = (rad) => (rad * 180) / Math.PI;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* planaridade de uma face: o maior desvio dos cantos ao plano de Newell, contra o tamanho da própria face */
function desvioDoPlano(V, vs, n) {
  const pontos = vs.map((v) => V.get(v));
  const c = [0, 1, 2].map((e) => pontos.reduce((s, p) => s + p[e], 0) / pontos.length);
  let desvio = 0, diagonal = 0;
  for (const p of pontos) {
    desvio = Math.max(desvio, Math.abs(dot([p[0] - c[0], p[1] - c[1], p[2] - c[2]], n)));
    diagonal = Math.max(diagonal, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
  }
  return { desvio, limite: 1e-6 * diagonal + 1e-9 };
}

function lerNumero(st, valor, campo) {
  let n;
  try { n = st.num(valor); } catch (e) { return { erro: `${campo} não resolve: ${String(e.message).replace(/^oficina: /, '')}` }; }
  if (typeof n !== 'number' || !Number.isFinite(n)) return { erro: `${campo} precisa ser um número finito (recebido ${JSON.stringify(valor)})` };
  return { valor: n };
}

/* Valida e normaliza `onde` sem tocar a malha. { erro } fala o campo e o que estava errado. */
export function lerOnde(st, onde) {
  if (!ehObjeto(onde)) return { erro: `precisa ser um objeto com ${CHAVES_ONDE.join(', ')}` };
  for (const chave of Object.keys(onde)) if (!CHAVES_ONDE.includes(chave)) return { erro: `chave desconhecida '${chave}' (só ${CHAVES_ONDE.join(', ')})` };
  if (!Object.keys(onde).length) return { erro: `vazio: informe ao menos um entre ${CHAVES_ONDE.filter((c) => c !== 'alvo' && c !== 'angulo').join(', ')}` };

  let alvo = onde.alvo;
  if (alvo != null && !ALVOS_DE_SELECAO.includes(alvo)) return { erro: `alvo só aceita ${ALVOS_DE_SELECAO.map((a) => `'${a}'`).join(' ou ')}; recebido ${JSON.stringify(alvo)}` };
  const r = { alvo: null, tipo: null, angulo: null, normal: null, radial: null, setor: null, extremo: null, conexo: null };

  if (onde.tipo != null) {
    const daFace = TIPOS_DE_FACE.includes(onde.tipo), daAresta = TIPOS_DE_ARESTA.includes(onde.tipo);
    if (!daFace && !daAresta) return { erro: `tipo '${onde.tipo}' desconhecido (face: ${TIPOS_DE_FACE.join(', ')}; aresta: ${TIPOS_DE_ARESTA.join(', ')})` };
    const doTipo = daFace ? 'face' : 'aresta';
    if (alvo != null && alvo !== doTipo) return { erro: `tipo '${onde.tipo}' é de ${doTipo}, e alvo pediu '${alvo}'` };
    alvo = doTipo;
    r.tipo = onde.tipo;
  }
  r.alvo = alvo ?? 'face';

  const precisaAngulo = r.tipo === 'viva' || r.tipo === 'lisa';
  if (precisaAngulo) {
    if (onde.angulo == null) return { erro: `tipo '${r.tipo}' pede angulo (graus entre as normais das duas faces, de 0 a 180)` };
    const a = lerNumero(st, onde.angulo, 'angulo');
    if (a.erro) return a;
    if (a.valor < 0 || a.valor > 180) return { erro: `angulo precisa estar entre 0 e 180 graus; recebido ${a.valor}` };
    r.angulo = a.valor;
  } else if (onde.angulo != null) {
    return { erro: `angulo só acompanha tipo 'viva' ou 'lisa'` };
  }

  if (onde.normal != null) {
    const n = onde.normal;
    if (!ehObjeto(n) || Object.keys(n).some((k) => k !== 'dir' && k !== 'ate') || n.dir == null || n.ate == null) return { erro: `normal precisa ser {dir:[x,y,z], ate:graus}` };
    let dir;
    try { dir = st.vec(n.dir); } catch (e) { return { erro: `normal.dir não resolve: ${String(e.message).replace(/^oficina: /, '')}` }; }
    if (!Array.isArray(dir) || dir.length !== 3 || dir.some((x) => typeof x !== 'number' || !Number.isFinite(x))) return { erro: `normal.dir precisa ser [x,y,z] finito` };
    const len = Math.hypot(...dir);
    if (!(len > 1e-9)) return { erro: `normal.dir não pode ser o vetor nulo` };
    const ate = lerNumero(st, n.ate, 'normal.ate');
    if (ate.erro) return ate;
    if (ate.valor < 0 || ate.valor > 180) return { erro: `normal.ate precisa estar entre 0 e 180 graus; recebido ${ate.valor}` };
    r.normal = { dir: dir.map((x) => x / len), ate: ate.valor, pedido: { dir: [...dir], ate: ate.valor } };
  }

  if (onde.radial != null) {
    const q = onde.radial;
    if (!ehObjeto(q) || Object.keys(q).some((k) => !['eixo', 'por', 'min', 'max'].includes(k))) return { erro: `radial precisa ser {eixo:'x'|'y'|'z', por?:[x,y,z], min?, max?}` };
    if (!Object.hasOwn(EIXOS, q.eixo)) return { erro: `radial.eixo só aceita 'x', 'y' ou 'z'; recebido ${JSON.stringify(q.eixo)}` };
    if (q.min == null && q.max == null) return { erro: `radial pede min, max ou os dois: a distância do centro ao eixo entre eles` };
    let por = [0, 0, 0];
    if (q.por != null) {
      try { por = st.vec(q.por); } catch (e) { return { erro: `radial.por não resolve: ${String(e.message).replace(/^oficina: /, '')}` }; }
      if (!Array.isArray(por) || por.length !== 3 || por.some((x) => typeof x !== 'number' || !Number.isFinite(x))) return { erro: `radial.por precisa ser [x,y,z] finito` };
    }
    const lim = { min: -Infinity, max: Infinity };
    for (const campo of ['min', 'max']) {
      if (q[campo] == null) continue;
      const v = lerNumero(st, q[campo], `radial.${campo}`);
      if (v.erro) return v;
      if (v.valor < 0) return { erro: `radial.${campo} é uma distância e não pode ser negativa; recebido ${v.valor}` };
      lim[campo] = v.valor;
    }
    if (lim.min > lim.max) return { erro: `radial.min (${lim.min}) passa de radial.max (${lim.max})` };
    r.radial = { eixo: q.eixo, por, min: lim.min, max: lim.max };
  }

  if (onde.setor != null) {
    const q = onde.setor;
    if (!ehObjeto(q) || Object.keys(q).some((k) => !['eixo', 'por', 'de', 'ate'].includes(k))) return { erro: `setor precisa ser {eixo:'x'|'y'|'z', por?:[x,y,z], de, ate} (graus em torno do eixo)` };
    if (!Object.hasOwn(EIXOS, q.eixo)) return { erro: `setor.eixo só aceita 'x', 'y' ou 'z'; recebido ${JSON.stringify(q.eixo)}` };
    if (q.de == null || q.ate == null) return { erro: `setor pede de e ate, os dois ângulos em graus em torno do eixo` };
    let por = [0, 0, 0];
    if (q.por != null) {
      try { por = st.vec(q.por); } catch (e) { return { erro: `setor.por não resolve: ${String(e.message).replace(/^oficina: /, '')}` }; }
      if (!Array.isArray(por) || por.length !== 3 || por.some((x) => typeof x !== 'number' || !Number.isFinite(x))) return { erro: `setor.por precisa ser [x,y,z] finito` };
    }
    const de = lerNumero(st, q.de, 'setor.de'); if (de.erro) return de;
    const ate = lerNumero(st, q.ate, 'setor.ate'); if (ate.erro) return ate;
    const volta = (x) => ((x % 360) + 360) % 360;
    const largura = ate.valor >= de.valor ? ate.valor - de.valor : ate.valor + 360 - de.valor;
    if (ate.valor - de.valor > 360) return { erro: `setor de ${de.valor} a ${ate.valor} passa de 360 graus de largura` };
    r.setor = { eixo: q.eixo, por, de: volta(de.valor), largura };
  }

  if (onde.extremo != null) {
    const e = onde.extremo;
    if (!ehObjeto(e) || Object.keys(e).some((k) => k !== 'eixo' && k !== 'lado' && k !== 'tol')) return { erro: `extremo precisa ser {eixo:'x'|'y'|'z', lado:'max'|'min', tol?}` };
    if (!Object.hasOwn(EIXOS, e.eixo)) return { erro: `extremo.eixo só aceita 'x', 'y' ou 'z'; recebido ${JSON.stringify(e.eixo)}` };
    if (e.lado !== 'max' && e.lado !== 'min') return { erro: `extremo.lado só aceita 'max' ou 'min'; recebido ${JSON.stringify(e.lado)}` };
    let tol = TOL_PADRAO;
    if (e.tol != null) {
      const t = lerNumero(st, e.tol, 'extremo.tol');
      if (t.erro) return t;
      if (t.valor < 0) return { erro: `extremo.tol não pode ser negativa; recebido ${t.valor}` };
      tol = t.valor;
    }
    r.extremo = { eixo: e.eixo, lado: e.lado, tol };
  }

  if (onde.conexo != null) {
    const c = onde.conexo;
    if (!ehObjeto(c) || Object.keys(c).some((k) => k !== 'de' && k !== 'dir' && k !== 'ate') || c.de == null || c.dir == null) return { erro: `conexo precisa ser {de:[x,y,z], dir:[x,y,z], ate?}: o ponto de onde o raio sai, a direção dele e, se quiser, a distância máxima do primeiro toque` };
    if (r.alvo !== 'face') return { erro: `conexo escolhe o pedaço de faces ligadas por aresta e só vale para alvo 'face'` };
    const vetor = (valor, campo) => {
      let v;
      try { v = st.vec(valor); } catch (e) { return { erro: `${campo} não resolve: ${String(e.message).replace(/^oficina: /, '')}` }; }
      if (!Array.isArray(v) || v.length !== 3 || v.some((x) => typeof x !== 'number' || !Number.isFinite(x))) return { erro: `${campo} precisa ser [x,y,z] finito` };
      return { v };
    };
    const de = vetor(c.de, 'conexo.de');
    if (de.erro) return de;
    const dir = vetor(c.dir, 'conexo.dir');
    if (dir.erro) return dir;
    const len = Math.hypot(...dir.v);
    if (!(len > 1e-9)) return { erro: `conexo.dir não pode ser o vetor nulo` };
    r.conexo = { de: de.v, dir: dir.v.map((x) => x / len), ate: null };
    if (c.ate != null) {
      const ate = lerNumero(st, c.ate, 'conexo.ate');
      if (ate.erro) return ate;
      if (!(ate.valor > 0)) return { erro: `conexo.ate precisa ser maior que zero; recebido ${ate.valor}` };
      r.conexo.ate = ate.valor;
    }
  }

  if (!r.tipo && !r.normal && !r.radial && !r.setor && !r.extremo && !r.conexo) return { erro: `informe ao menos um critério entre tipo, normal, radial, setor, extremo e conexo (alvo e angulo sozinhos não escolhem nada)` };
  return { onde: r };
}

/* arestas da malha: par ordenado de vértices -> faces que a usam, em ordem de id */
function arestasDaMalha(F) {
  const mapa = new Map();
  for (const f of [...F.values()].sort((a, b) => a.id - b.id)) {
    for (let k = 0; k < f.vs.length; k++) {
      const p = f.vs[k], q = f.vs[(k + 1) % f.vs.length];
      if (p === q) continue;
      const a = Math.min(p, q), b = Math.max(p, q), chave = `${a}>${b}`;
      let e = mapa.get(chave);
      if (!e) { e = { a, b, faces: [] }; mapa.set(chave, e); }
      if (e.faces[e.faces.length - 1] !== f.id) e.faces.push(f.id);
    }
  }
  return [...mapa.values()].sort((x, y) => x.a - y.a || x.b - y.b);
}

function descreve(onde) {
  const partes = [];
  if (onde.tipo) partes.push(`tipo ${onde.tipo}${onde.angulo != null ? ` (angulo ${onde.angulo})` : ''}`);
  if (onde.normal) partes.push(`normal a ate ${onde.normal.ate}° de [${onde.normal.pedido.dir.join(', ')}]`);
  if (onde.radial) partes.push(`a ${onde.radial.min > -Infinity ? `${onde.radial.min} a ` : 'até '}${onde.radial.max < Infinity ? onde.radial.max : 'mais'} do eixo ${onde.radial.eixo} por [${onde.radial.por.join(', ')}]`);
  if (onde.setor) partes.push(`setor de ${onde.setor.de}° por ${onde.setor.largura}° em torno do eixo ${onde.setor.eixo} por [${onde.setor.por.join(', ')}]`);
  if (onde.extremo) partes.push(`${onde.extremo.lado} em ${onde.extremo.eixo} (tol ${onde.extremo.tol})`);
  if (onde.conexo) partes.push(`pedaço conexo tocado pelo raio de [${onde.conexo.de.join(', ')}] na direção [${onde.conexo.dir.map((x) => Math.round(x * 1e6) / 1e6).join(', ')}]`);
  return partes.join(' + ');
}

/* Resolve `onde` (já lido por lerOnde) sobre a malha. `base`: null (toda a malha viva) ou { faces:Set } com o que as
   outras chaves de `sel` escolheram. Devolve { faces:[ids], arestas:[[a,b]…], vertices:[ids] } ou { erro } de seleção
   vazia, dizendo quantos candidatos havia e quantos sobraram a cada critério. */
export function resolverOnde(st, onde, base, normalDaFace) {
  const { V, F } = st;
  const normais = new Map();
  for (const [id, f] of F) normais.set(id, f.vs.length >= 3 && f.vs.every((v) => V.has(v)) ? normalDaFace(V, f.vs) : [0, 0, 0]);
  const normalValida = (id) => Math.hypot(...normais.get(id)) > 0.5;
  const funil = [];

  const passaNormal = (id) => {
    if (!normalValida(id)) return false;
    const c = Math.max(-1, Math.min(1, dot(normais.get(id), onde.normal.dir)));
    return graus(Math.acos(c)) <= onde.normal.ate + FOLGA_ANGULO;
  };

  /* a distância do ponto à reta do eixo: a norma da parte do vetor (ponto - por) que não corre ao longo do eixo */
  const passaRadial = (c) => {
    const e = EIXOS[onde.radial.eixo];
    const d = Math.hypot(...[0, 1, 2].filter((k) => k !== e).map((k) => c[k] - onde.radial.por[k]));
    return d >= onde.radial.min - TOL_PADRAO && d <= onde.radial.max + TOL_PADRAO;
  };

  /* o ângulo do centro em torno do eixo, no plano perpendicular a ele (ver o cabeçalho); sobre o próprio eixo não há ângulo */
  const passaSetor = (c) => {
    const e = EIXOS[onde.setor.eixo], u = (e + 1) % 3, v = (e + 2) % 3;
    const du = c[u] - onde.setor.por[u], dv = c[v] - onde.setor.por[v];
    if (Math.hypot(du, dv) <= TOL_PADRAO) return false;
    let ang = graus(Math.atan2(dv, du)) - onde.setor.de;
    ang = ((ang % 360) + 360) % 360;
    const folga = 1e-9;
    return onde.setor.largura >= 360 || ang <= onde.setor.largura + folga || ang >= 360 - folga;
  };

  let itens;     // faces: ids; arestas: { a, b, faces }
  let centro;    // item -> [x,y,z]
  if (onde.alvo === 'face') {
    itens = [...F.keys()].filter((id) => !base || base.faces.has(id)).sort((x, y) => x - y);
    funil.push(`${itens.length} face(s) candidata(s)`);
    if (onde.tipo) {
      itens = itens.filter((id) => {
        const n = normais.get(id);
        if (!normalValida(id)) return onde.tipo === 'empenada';
        const { desvio, limite } = desvioDoPlano(V, F.get(id).vs, n);
        return (desvio <= limite) === (onde.tipo === 'plana');
      });
      funil.push(`${itens.length} após tipo ${onde.tipo}`);
    }
    if (onde.normal) { itens = itens.filter(passaNormal); funil.push(`${itens.length} após normal`); }
    centro = (id) => { const vs = F.get(id).vs; return [0, 1, 2].map((e) => vs.reduce((s, v) => s + V.get(v)[e], 0) / vs.length); };
    if (onde.radial) { itens = itens.filter((id) => passaRadial(centro(id))); funil.push(`${itens.length} após radial`); }
    if (onde.setor) { itens = itens.filter((id) => passaSetor(centro(id))); funil.push(`${itens.length} após setor`); }
  } else {
    itens = arestasDaMalha(F).filter((e) => e.faces.some((id) => !base || base.faces.has(id)));
    funil.push(`${itens.length} aresta(s) candidata(s)`);
    if (onde.tipo) {
      itens = itens.filter((e) => {
        if (onde.tipo === 'borda') return e.faces.length === 1;
        if (e.faces.length !== 2 || !e.faces.every(normalValida)) return false;
        const d = graus(Math.acos(Math.max(-1, Math.min(1, dot(normais.get(e.faces[0]), normais.get(e.faces[1]))))));
        return onde.tipo === 'viva' ? d > onde.angulo + FOLGA_ANGULO : d <= onde.angulo + FOLGA_ANGULO;
      });
      funil.push(`${itens.length} após tipo ${onde.tipo}`);
    }
    if (onde.normal) { itens = itens.filter((e) => e.faces.some(passaNormal)); funil.push(`${itens.length} após normal`); }
    centro = (e) => { const p = V.get(e.a), q = V.get(e.b); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; };
    if (onde.radial) { itens = itens.filter((e) => passaRadial(centro(e))); funil.push(`${itens.length} após radial`); }
    if (onde.setor) { itens = itens.filter((e) => passaSetor(centro(e))); funil.push(`${itens.length} após setor`); }
  }

  if (onde.extremo && itens.length) {
    const e = EIXOS[onde.extremo.eixo], sinal = onde.extremo.lado === 'max' ? 1 : -1;
    const valor = (item) => sinal * centro(item)[e];
    let melhor = -Infinity;
    for (const item of itens) melhor = Math.max(melhor, valor(item));
    itens = itens.filter((item) => valor(item) >= melhor - onde.extremo.tol);
    funil.push(`${itens.length} após extremo`);
  }

  if (onde.conexo && itens.length) {
    const raios = prepararRaios(V, F, itens);
    const acerto = raios.primeiro(onde.conexo.de, onde.conexo.dir);
    if (!acerto) {
      return { erro: `seleção onde vazia: o raio de [${onde.conexo.de.join(', ')}] na direção [${onde.conexo.dir.map((x) => Math.round(x * 1e6) / 1e6).join(', ')}] não toca nenhuma das ${itens.length} face(s) candidata(s) (${funil.join(' → ')}); a semente cai fora da peça ou num vão, e o ponto precisa estar na vista de um pedaço, com o raio vindo de fora dele` };
    }
    if (onde.conexo.ate != null && acerto.t > onde.conexo.ate) {
      return { erro: `seleção onde recusada: o primeiro toque do raio de [${onde.conexo.de.join(', ')}] está a ${Math.round(acerto.t * 1e6) / 1e6}, além de ate (${onde.conexo.ate}): a semente passou por um vão ou a chapa mudou desde que ela foi lida, e o raio tocaria a camada de trás; leve a semente para dentro do pedaço (ou reescreva o ate)` };
    }
    itens = componenteDe(F, itens, acerto.face);
    funil.push(`${itens.length} no pedaço da face ${acerto.face}`);
  }

  if (!itens.length) {
    return { erro: `seleção onde vazia: nenhuma ${onde.alvo} satisfaz ${descreve(onde)}${base ? ' dentro do que as outras chaves de sel escolheram' : ''} (${funil.join(' → ')})` };
  }
  if (onde.alvo === 'face') {
    const vertices = [...new Set(itens.flatMap((id) => F.get(id).vs))].sort((x, y) => x - y);
    return { faces: itens, arestas: [], vertices };
  }
  const vertices = [...new Set(itens.flatMap((e) => [e.a, e.b]))].sort((x, y) => x - y);
  return { faces: [], arestas: itens.map((e) => [e.a, e.b]), vertices };
}

/* Os pedaços conexos de um conjunto de faces: duas faces estão no mesmo pedaço quando dividem uma aresta (o par de vértices).
   Devolve os pedaços como listas de ids em crescente, ordenados pelo menor id. */
export function pedacosConexos(F, ids) {
  const lista = [...ids].sort((a, b) => a - b);
  const pai = new Map(lista.map((id) => [id, id]));
  const raiz = (x) => { while (pai.get(x) !== x) { pai.set(x, pai.get(pai.get(x))); x = pai.get(x); } return x; };
  const dono = new Map();
  for (const id of lista) {
    const vs = F.get(id).vs;
    for (let k = 0; k < vs.length; k++) {
      const p = vs[k], q = vs[(k + 1) % vs.length];
      if (p === q) continue;
      const chave = p < q ? `${p}>${q}` : `${q}>${p}`;
      if (dono.has(chave)) { const a = raiz(dono.get(chave)), b = raiz(id); if (a !== b) pai.set(Math.max(a, b), Math.min(a, b)); } else dono.set(chave, id);
    }
  }
  const grupos = new Map();
  for (const id of lista) { const r = raiz(id); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(id); }
  return [...grupos.values()].sort((x, y) => x[0] - y[0]);
}

function componenteDe(F, ids, face) {
  return pedacosConexos(F, ids).find((g) => g.includes(face)) ?? [face];
}

/* Raios contra um conjunto de faces, triangulando cada uma uma vez. `primeiro(de, dir)` devolve { face, t, ponto } da
   primeira face tocada à frente de `de` (t >= 0, dir unitária), ou null; empate de t, a face de menor id. O triângulo
   inclui a borda, com folga relativa de 1e-9.

   O ÍNDICE EM GRADE DE `primeiro` (plano da reconstrução rápida, fatia 2). O raio que corre ao longo de um eixo descarta pela
   caixa o triângulo que não cobre `de` nos eixos em que a direção é nula (|dir[e]| < 1e-12); a grade faz o mesmo descarte sem
   olhar triângulo por triângulo. Por conjunto de eixos nulos (o raio em x olha y e z; o raio [-nx, 0, -nz] olha só y), os
   triângulos vão para as células, numa grade sobre esses eixos, que a caixa deles alarga de MARGEM_DA_GRADE cobre, e a consulta
   percorre só os da célula de `de`, em ordem crescente de índice, com o MESMO teste de antes, caixa incluída. O resultado é o
   mesmo bit a bit, e não só o mesmo a menos de tolerância, por três razões: o triângulo que a caixa aceita está na célula (a
   folga da caixa, 1e-7 (1 + |de|), fica abaixo da margem, que é o dobro dela no maior |de| em que algum triângulo ainda passa,
   e o índice da célula, floor((x - origem) / lado) preso aos limites, cresce com x); o triângulo fora da célula seria descartado
   pela caixa sem tocar em `melhor`; e a ordem dos que sobram é a de antes, que importa porque o desempate com folga de 1e-9 não
   é transitivo. A grade de um conjunto de eixos só se monta na CONSULTAS_ANTES_DA_GRADE-ésima consulta com eles, para quem
   prepara as faces e dispara um raio só não pagar a montagem; antes disso, e no raio sem eixo nulo, a varredura é a inteira. */
const CONSULTAS_ANTES_DA_GRADE = 8;
const CELULAS_POR_TRIANGULO = 64;

function montarGrade(tris, eixos, margemFixa) {
  let R = 0;
  const lo = eixos.map(() => Infinity), hi = eixos.map(() => -Infinity);
  for (const T of tris) {
    eixos.forEach((e, k) => { if (T.min[e] < lo[k]) lo[k] = T.min[e]; if (T.max[e] > hi[k]) hi[k] = T.max[e]; });
  }
  for (let k = 0; k < eixos.length; k++) R = Math.max(R, Math.abs(lo[k]), Math.abs(hi[k]));
  /* o dobro da folga da caixa no maior |de| que ainda cabe na grade (ver o cabeçalho) */
  const margem = margemFixa ?? 2e-7 * (1 + R);
  const porEixo = eixos.length === 2 ? Math.max(1, Math.min(512, Math.ceil(Math.sqrt(tris.length / 2)))) : Math.max(1, Math.min(4096, Math.ceil(tris.length / 4)));
  const origem = lo.map((x) => x - margem);
  const lado = eixos.map((_, k) => (hi[k] + margem - origem[k]) / porEixo);
  const n = eixos.map((_, k) => (lado[k] > 0 && Number.isFinite(lado[k]) ? porEixo : 1));
  const indice = (x, k) => {
    if (n[k] === 1) return 0;
    const i = Math.floor((x - origem[k]) / lado[k]);
    return i < 0 ? 0 : i >= n[k] ? n[k] - 1 : i;
  };
  const celulas = Array.from({ length: n.reduce((a, b) => a * b, 1) }, () => []);
  const sempre = [];
  tris.forEach((T, t) => {
    const de = eixos.map((e, k) => indice(T.min[e] - margem, k)), ate = eixos.map((e, k) => indice(T.max[e] + margem, k));
    const cobre = de.reduce((s, x, k) => s * (ate[k] - x + 1), 1);
    if (!(cobre <= CELULAS_POR_TRIANGULO)) { sempre.push(t); return; }
    if (eixos.length === 1) { for (let i = de[0]; i <= ate[0]; i++) celulas[i].push(t); return; }
    for (let i = de[0]; i <= ate[0]; i++) for (let j = de[1]; j <= ate[1]; j++) celulas[i * n[1] + j].push(t);
  });
  /* os candidatos de `de`: a célula e os triângulos grandes, as duas listas em ordem crescente, juntas em ordem crescente */
  return (ponto) => {
    const c = eixos.length === 1 ? celulas[indice(ponto[eixos[0]], 0)] : celulas[indice(ponto[eixos[0]], 0) * n[1] + indice(ponto[eixos[1]], 1)];
    if (!sempre.length) return c;
    const saida = [];
    let a = 0, b = 0;
    while (a < c.length || b < sempre.length) saida.push(b >= sempre.length || (a < c.length && c[a] < sempre[b]) ? c[a++] : sempre[b++]);
    return saida;
  };
}

/* `opcoes` é só para o teste: `consultasAntesDaGrade` antecipa a grade, e `margemDaGrade` troca a margem (o defeito plantado). */
export function prepararRaios(V, F, ids, opcoes = {}) {
  const antesDaGrade = opcoes.consultasAntesDaGrade ?? CONSULTAS_ANTES_DA_GRADE;
  const tris = [];
  for (const id of [...ids].sort((a, b) => a - b)) {
    const f = F.get(id);
    const pts = f.vs.map((v) => V.get(v));
    if (pts.length < 3 || pts.some((p) => !p)) continue;
    for (const [i, j, k] of triangularFace(pts)) {
      const a = pts[i], b = pts[j], c = pts[k];
      tris.push({ face: id, a, e1: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2: [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
        min: [0, 1, 2].map((e) => Math.min(a[e], b[e], c[e])), max: [0, 1, 2].map((e) => Math.max(a[e], b[e], c[e])) });
    }
  }
  const EPS = 1e-9;
  const grades = new Map();
  const consultas = new Map();
  /* o teste de um triângulo, o mesmo de antes da grade, conta por conta: devolve o novo melhor */
  const testar = (T, de, dir, melhor) => {
    /* a caixa do triângulo contra o raio, eixo por eixo (o raio dos ajudantes corre ao longo de um eixo) */
    for (let e = 0; e < 3; e++) {
      if (Math.abs(dir[e]) < 1e-12 && (de[e] < T.min[e] - 1e-7 * (1 + Math.abs(de[e])) || de[e] > T.max[e] + 1e-7 * (1 + Math.abs(de[e])))) return melhor;
    }
    const h = [dir[1] * T.e2[2] - dir[2] * T.e2[1], dir[2] * T.e2[0] - dir[0] * T.e2[2], dir[0] * T.e2[1] - dir[1] * T.e2[0]];
    const det = T.e1[0] * h[0] + T.e1[1] * h[1] + T.e1[2] * h[2];
    if (Math.abs(det) < 1e-14) return melhor;
    const s = [de[0] - T.a[0], de[1] - T.a[1], de[2] - T.a[2]];
    const u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det;
    if (u < -EPS || u > 1 + EPS) return melhor;
    const q = [s[1] * T.e1[2] - s[2] * T.e1[1], s[2] * T.e1[0] - s[0] * T.e1[2], s[0] * T.e1[1] - s[1] * T.e1[0]];
    const v = (dir[0] * q[0] + dir[1] * q[1] + dir[2] * q[2]) / det;
    if (v < -EPS || u + v > 1 + EPS) return melhor;
    const t = (T.e2[0] * q[0] + T.e2[1] * q[1] + T.e2[2] * q[2]) / det;
    if (t < -1e-9) return melhor;
    if (!melhor || t < melhor.t - 1e-9 || (Math.abs(t - melhor.t) <= 1e-9 && T.face < melhor.face)) return { face: T.face, t, ponto: [de[0] + dir[0] * t, de[1] + dir[1] * t, de[2] + dir[2] * t] };
    return melhor;
  };
  const primeiro = (de, dir) => {
    const eixos = [0, 1, 2].filter((e) => Math.abs(dir[e]) < 1e-12);
    let melhor = null;
    /* `de` não finito passa na caixa de todo triângulo (a folga vira infinita ou a comparação com NaN é falsa): varredura inteira */
    if ((eixos.length === 1 || eixos.length === 2) && eixos.every((e) => Number.isFinite(de[e]))) {
      const chave = eixos.join();
      let grade = grades.get(chave);
      if (!grade) {
        const n = (consultas.get(chave) ?? 0) + 1;
        consultas.set(chave, n);
        if (n >= antesDaGrade) { grade = montarGrade(tris, eixos, opcoes.margemDaGrade); grades.set(chave, grade); }
      }
      if (grade) {
        for (const t of grade(de)) melhor = testar(tris[t], de, dir, melhor);
        return melhor;
      }
    }
    for (const T of tris) melhor = testar(T, de, dir, melhor);
    return melhor;
  };
  /* todos os acertos ao longo do raio, do mais perto ao mais longe, uma face por vez */
  const todos = (de, dir) => {
    const achados = new Map();
    for (const T of tris) {
      const h = [dir[1] * T.e2[2] - dir[2] * T.e2[1], dir[2] * T.e2[0] - dir[0] * T.e2[2], dir[0] * T.e2[1] - dir[1] * T.e2[0]];
      const det = T.e1[0] * h[0] + T.e1[1] * h[1] + T.e1[2] * h[2];
      if (Math.abs(det) < 1e-14) continue;
      const s = [de[0] - T.a[0], de[1] - T.a[1], de[2] - T.a[2]];
      const u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det;
      if (u < -EPS || u > 1 + EPS) continue;
      const q = [s[1] * T.e1[2] - s[2] * T.e1[1], s[2] * T.e1[0] - s[0] * T.e1[2], s[0] * T.e1[1] - s[1] * T.e1[0]];
      const v = (dir[0] * q[0] + dir[1] * q[1] + dir[2] * q[2]) / det;
      if (v < -EPS || u + v > 1 + EPS) continue;
      const t = (T.e2[0] * q[0] + T.e2[1] * q[1] + T.e2[2] * q[2]) / det;
      if (t < -1e-9) continue;
      if (!achados.has(T.face) || t < achados.get(T.face)) achados.set(T.face, t);
    }
    return [...achados].map(([face, t]) => ({ face, t })).sort((x, y) => x.t - y.t || x.face - y.face);
  };
  return { primeiro, todos };
}
