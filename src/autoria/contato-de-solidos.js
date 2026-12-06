import earcut from 'earcut';
import { construirArvore, visitarPorCaixa, visitarPorRaio } from './arvore-de-caixas.js';
import { lembrar, ligarArmazem, numeroNaChave } from './memoria-das-medidas.js';

/* contato-de-solidos — o núcleo geométrico que decide se dois sólidos se
 * separam, se encostam ou se invadem. Serviço neutro, sem Three.js.
 *
 * POR QUE ELE EXISTE COMO MÓDULO PRÓPRIO. Este código nasceu dentro de
 * `auditar-intersecoes-montagem.js` e respondia só sobre instâncias de
 * MONTAGEM. A mesma pergunta vale para as PARTES de uma peça — o pneu que
 * engoliu o aro e o tubo que atravessa a roda são o mesmo defeito medido pela
 * mesma régua — e a resposta estava trancada atrás de um formato de montagem.
 * Extrair foi reusar o mecanismo em vez de escrever um segundo; duas
 * implementações da mesma pergunta é o defeito, não a cura.
 *
 * A CAIXA É SOMENTE A FASE AMPLA. O resultado geométrico vem da malha: teste de
 * contenção por ponto e cruzamento de triângulos. Malha que não permite
 * concluir sobre um sólido é marcada como INCONCLUSIVA, nunca como livre —
 * responder "separadas" sobre uma malha aberta seria inventar garantia.
 *
 * O que mudou na extração: `prepararSolido` recebe `neutro` e `pose` em vez de
 * uma instância de montagem. Nada mais. O corpo das funções veio verbatim, para
 * que a auditoria de montagem, que quatro suítes já provam, siga idêntica.
 */

export const TOLERANCIA_CONTATO_SOLIDO = 1e-9;

/**
 * A tolerância de "encosta" do contato que a peça DECLARA (um micrômetro, em metro), a mesma no relato de contatos do esboço (`TOLERANCIA_DO_RELATO_M`) e nos contatos
 * declarados que o `descrever` confirma. Eram três: 1 µm no relato, 1 nm no `descrever` e, para a declaração, no máximo 0,1 µm; o lábio do arco da frente do sedã assenta
 * na caixa de roda a 0,315 µm, e o par passava como `encosta` no esboço e saía como "declarado que não acontece" na receita (atrito 5 do RECEITA.md do sedã).
 * A razão do micrômetro: a malha que a booleana devolve é de Float32, e numa peça de 1 m a unidade de arredondamento é 0,12 µm, de modo que duas superfícies desenhadas
 * para coincidir saem a algumas unidades dela uma da outra; abaixo de 1 µm não há folga de forma que o desenho possa ter querido. O contato NÃO declarado segue
 * detectado a `TOLERANCIA_CONTATO_SOLIDO` (1 nm): subir a global para 2e-8 mudava 99 dos 2265 pares do acervo e criava dez contatos não declarados em peças prontas
 * (plano de ajustes no núcleo dos veículos, decisão 3), e subi-la a 1 µm é decisão da pessoa, com as peças do acervo à mão. A auditoria de montagem, as articulações e o
 * apoio no chão medem instâncias e também ficam em `TOLERANCIA_CONTATO_SOLIDO`.
 */
export const TOLERANCIA_DE_ENCOSTO_DA_PECA = 1e-6;

const DIRECAO_RAIO = [1, 0.3713906763541037, 0.1932731453127433];
const EPS = 1e-12;

function compararTexto(a, b) { return a < b ? -1 : a > b ? 1 : 0; }

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function mult(a, n) { return [a[0] * n, a[1] * n, a[2] * n]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function comprimento2(a) { return dot(a, a); }

export function transformar(ponto, pose) {
  const escala = pose?.escala ?? 1;
  return add(pose?.deslocamento ?? [0, 0, 0], mult([
    dot(pose?.rotacao?.[0] ?? [1, 0, 0], ponto),
    dot(pose?.rotacao?.[1] ?? [0, 1, 0], ponto),
    dot(pose?.rotacao?.[2] ?? [0, 0, 1], ponto),
  ], escala));
}

export function exigirToleranciaDeContato(valor, quem = 'contato de sólidos') {
  if (!Number.isFinite(valor) || valor < 0) throw new Error(`${quem}: tolerância precisa ser finita e >= 0.`);
  return Object.is(valor, -0) ? 0 : valor;
}

function exigirPonto(ponto, caminho) {
  if (!Array.isArray(ponto) || ponto.length !== 3 || ponto.some((n) => !Number.isFinite(n))) {
    throw new Error(`${caminho}: vértice precisa ser [x,y,z] finito.`);
  }
}

function caixaDosPontos(pontos) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const ponto of pontos) for (let eixo = 0; eixo < 3; eixo += 1) {
    min[eixo] = Math.min(min[eixo], ponto[eixo]);
    max[eixo] = Math.max(max[eixo], ponto[eixo]);
  }
  return { min, max };
}

export function caixasSeparadas(a, b, tolerancia) {
  return [0, 1, 2].some((eixo) => a.max[eixo] < b.min[eixo] - tolerancia
    || b.max[eixo] < a.min[eixo] - tolerancia);
}

function normalDaFace(pontos) {
  const normal = [0, 0, 0];
  for (let i = 0; i < pontos.length; i += 1) {
    const atual = pontos[i];
    const proximo = pontos[(i + 1) % pontos.length];
    normal[0] += (atual[1] - proximo[1]) * (atual[2] + proximo[2]);
    normal[1] += (atual[2] - proximo[2]) * (atual[0] + proximo[0]);
    normal[2] += (atual[0] - proximo[0]) * (atual[1] + proximo[1]);
  }
  return normal;
}

function triangulacaoDaFace(pontos, caminho, piso2 = EPS) {
  if (pontos.length === 3) return [[pontos[0], pontos[1], pontos[2]]];
  const normal = normalDaFace(pontos);
  const eixo = normal.reduce((melhor, valor, indice) => (
    Math.abs(normal[indice]) > Math.abs(normal[melhor]) ? indice : melhor
  ), 0);
  if (comprimento2(normal) <= piso2) {
    /* o relato de contatos repete esta mensagem como motivo do sólido inconclusivo: a face, os cantos e a área dizem onde olhar */
    const ponto = pontos[0].map((x) => Number(x.toPrecision(7)));
    throw new Error(`${caminho}: face degenerada não permite triangulação (${pontos.length} cantos, área ${Number((Math.sqrt(comprimento2(normal)) / 2).toPrecision(3))} na unidade da peça, primeiro canto em ${JSON.stringify(ponto)}).`);
  }
  const eixos = [[1, 2], [0, 2], [0, 1]][eixo];
  const plano = pontos.flatMap((ponto) => [ponto[eixos[0]], ponto[eixos[1]]]);
  /* Earcut já é dependência direta e neutra do projeto; esta é a mesma porta
     de triangulação usada pelo núcleo, sem importar o núcleo ou Three.js. */
  const indices = earcut(plano, null, 2);
  if (!Array.isArray(indices) || indices.length < 3 || indices.length % 3 !== 0) {
    throw new Error(`${caminho}: triangulação não produziu triângulos.`);
  }
  const saida = [];
  for (let i = 0; i < indices.length; i += 3) {
    saida.push([pontos[indices[i]], pontos[indices[i + 1]], pontos[indices[i + 2]]]);
  }
  /* FACE COM CANTO COLINEAR. O polígono plano com três cantos seguidos na mesma reta (o vértice que a booleana deixa no meio
     de uma aresta, fatia 10 do plano de ajustes no núcleo) sai do earcut com um triângulo de área nula entre eles. Esse
     triângulo não cobre superfície nenhuma, e os outros já cobrem a face inteira; deixá-lo marcava a parte inteira como
     triângulo degenerado e todo par dela como inconclusivo. Só sai o que não tem área; a face que nenhum triângulo serve
     fica como veio, e o preparo a recusa como antes. */
  const comArea = saida.filter(([a, b, c]) => comprimento2(cross(sub(b, a), sub(c, a))) > piso2);
  return comArea.length > 0 ? comArea : saida;
}

function chaveAresta(a, b) {
  const primeiro = JSON.stringify(a) < JSON.stringify(b) ? a : b;
  const segundo = primeiro === a ? b : a;
  return `${primeiro}|${segundo}`;
}

/**
 * Prepara um sólido para o teste de contato: triângulos no mundo, caixa e se a
 * malha é FECHADA. `neutro` é `{V, F}`; `pose` é opcional e, ausente, vale
 * identidade. `rotulo` só nomeia o sólido nos diagnósticos.
 *
 * Malha aberta, não-manifold ou degenerada não vira erro: vira sólido marcado,
 * e quem audita devolve `inconclusivo` em vez de fingir resposta.
 */
export function prepararSolido(neutro, pose, rotulo) {
  const nome = Array.isArray(rotulo) ? rotulo.join('/') : String(rotulo ?? '');
  if (!neutro?.V || !neutro?.F || typeof neutro.V.values !== 'function' || typeof neutro.F.values !== 'function') {
    return { rotulo, inconclusivo: 'geometria-resolvida-ausente' };
  }
  const vertices = new Map();
  for (const [id, ponto] of neutro.V.entries()) {
    exigirPonto(ponto, `${nome}.V[${id}]`);
    vertices.set(id, transformar(ponto, pose));
  }
  /* PISO DE ÁREA RELATIVO AO TAMANHO. O piso era 1e-12 no quadrado do
     produto vetorial, absoluto: numa peça em metros ele chama de degenerado
     todo triângulo com menos de 0,5 mm² de área. A união de sólidos deixa
     triângulos assim, legítimos, junto da costura, e o ombro unido saía
     "inconclusivo" em todo par (achado da rodada do ombro, 2026-09-29). O
     piso passa a ser o da guarda de malha, 1e-9·escala² de área, com a
     escala medida pela meia diagonal da caixa do sólido; numa peça de escala 1
     ele é mais fino que o antigo, e nunca mais grosso. */
  const caixaDoSolido = caixaDosPontos([...vertices.values()]);
  const escalaDoSolido = Math.hypot(...[0, 1, 2].map((e) => caixaDoSolido.max[e] - caixaDoSolido.min[e]));
  /* meia diagonal: a mesma ordem de grandeza do |p| máximo da guarda de
     malha numa peça centrada, para as duas medidas não discordarem sobre o
     mesmo triângulo (o ombro arredondado tinha um de 1,7e-10 que a guarda
     aceitava e o contato recusava) */
  const meiaDiagonal = escalaDoSolido / 2;
  const piso2 = Math.min(EPS, (2e-9 * meiaDiagonal * meiaDiagonal) ** 2);
  const triangulos = [];
  const arestas = new Map();
  const vizinhancaDosVertices = new Map();
  const verticesUsados = new Set();
  let invalida = null;
  const donoDoTriangulo = new Map();
  const faces = [...neutro.F.values()].sort((a, b) => compararTexto(String(a.id), String(b.id)));
  for (const face of faces) {
    if (!Array.isArray(face.vs) || face.vs.length < 3) { invalida = 'face-sem-tres-vertices'; break; }
    const pontos = face.vs.map((id) => vertices.get(id));
    if (pontos.some((ponto) => !ponto)) { invalida = 'face-referencia-vertice-ausente'; break; }
    for (let i = 0; i < face.vs.length; i += 1) {
      const a = face.vs[i]; const b = face.vs[(i + 1) % face.vs.length];
      const chave = chaveAresta(a, b); arestas.set(chave, (arestas.get(chave) ?? 0) + 1);
      verticesUsados.add(a);
      if (!vizinhancaDosVertices.has(a)) vizinhancaDosVertices.set(a, new Map());
      const vizinhos = vizinhancaDosVertices.get(a);
      const anterior = face.vs[(i + face.vs.length - 1) % face.vs.length];
      if (!vizinhos.has(anterior)) vizinhos.set(anterior, new Set());
      if (!vizinhos.has(b)) vizinhos.set(b, new Set());
      vizinhos.get(anterior).add(b);
      vizinhos.get(b).add(anterior);
    }
    try { const novos = triangulacaoDaFace(pontos, `${nome}.F[${face.id}]`, piso2); for (const t of novos) donoDoTriangulo.set(t, { id: face.id, cantos: pontos.length }); triangulos.push(...novos); }
    catch (erro) { invalida = erro.message; break; }
  }
  if (invalida || triangulos.length === 0) return { rotulo, inconclusivo: invalida ?? 'malha-vazia' };
  const degenerada = triangulos.some(([a, b, c]) => comprimento2(cross(sub(b, a), sub(c, a))) <= piso2);
  const arestasFechadas = [...arestas.values()].every((contagem) => contagem === 2);
  const verticesSemUso = [...vertices.keys()].some((id) => !verticesUsados.has(id));
  const linksDeVerticeValidos = [...vizinhancaDosVertices.values()].every((vizinhos) => {
    if (vizinhos.size < 3 || [...vizinhos.values()].some((ligacoes) => ligacoes.size !== 2)) return false;
    const visitados = new Set(); const fila = [vizinhos.keys().next().value];
    while (fila.length) {
      const atual = fila.pop();
      if (visitados.has(atual)) continue;
      visitados.add(atual);
      for (const proximo of vizinhos.get(atual) ?? []) if (!visitados.has(proximo)) fila.push(proximo);
    }
    return visitados.size === vizinhos.size;
  });
  const fechada = !degenerada && !verticesSemUso && arestasFechadas && linksDeVerticeValidos;
  return {
    rotulo,
    triangulos,
    caixa: caixaDosPontos([...vertices.values()]),
    fechada,
    ...(degenerada ? { inconclusivo: `triangulo-degenerado: ${(() => {
      /* a face que deixou o triângulo sem área, para o relato dizer onde olhar */
      const t = triangulos.find(([a, b, c]) => comprimento2(cross(sub(b, a), sub(c, a))) <= piso2);
      const dono = donoDoTriangulo.get(t);
      return dono ? `a face ${nome}.F[${dono.id}] tem ${dono.cantos} cantos e um triângulo de área nula (cantos alinhados ou repetidos)` : 'um triângulo de área nula';
    })()}` } : {}),
    ...(fechada ? {} : { diagnosticoTopologia: 'malha-aberta-ou-nao-manifold' }),
  };
}

export function sobreposicaoTriangulo(a, b, tolerancia) {
  const eixos = [];
  /* O eixo é o produto vetorial de dois vetores e só é descartado quando é nulo diante deles (vetores paralelos): a
     comparação é relativa ao tamanho dos dois, porque o piso absoluto de 1e-12 sobre o quadrado do eixo jogava fora os
     eixos de qualquer triângulo de milímetros (a metro por unidade), e com eles a separação. */
  const adicionar = (u, v) => {
    const eixo = cross(u, v);
    if (comprimento2(eixo) > 1e-18 * comprimento2(u) * comprimento2(v)) eixos.push(eixo);
  };
  const arestasA = [sub(a[1], a[0]), sub(a[2], a[1]), sub(a[0], a[2])];
  const arestasB = [sub(b[1], b[0]), sub(b[2], b[1]), sub(b[0], b[2])];
  const normalA = cross(arestasA[0], sub(a[2], a[0]));
  const normalB = cross(arestasB[0], sub(b[2], b[0]));
  adicionar(arestasA[0], sub(a[2], a[0])); adicionar(arestasB[0], sub(b[2], b[0]));
  for (const arestaA of arestasA) {
    for (const arestaB of arestasB) adicionar(arestaA, arestaB);
  }
  /* DOIS TRIÂNGULOS NO MESMO PLANO. As arestas de um e de outro são paralelas ao plano, então todos os produtos acima
     dão a normal, e nenhum eixo enxerga a separação dentro do plano: dois triângulos coplanares e afastados saíam como
     "se cruzam". O eixo que separa é a perpendicular de cada aresta dentro do plano do próprio triângulo. */
  for (const [normal, arestas] of [[normalA, arestasA], [normalB, arestasB]]) {
    if (comprimento2(normal) > 0) for (const aresta of arestas) adicionar(normal, aresta);
  }
  for (const eixo of eixos) {
    /* o eixo vai normalizado para a tolerância ser uma distância, e não depender do tamanho do triângulo */
    const norma = Math.sqrt(comprimento2(eixo));
    const valoresA = a.map((ponto) => dot(eixo, ponto) / norma);
    const valoresB = b.map((ponto) => dot(eixo, ponto) / norma);
    if (Math.max(...valoresA) < Math.min(...valoresB) - tolerancia
      || Math.max(...valoresB) < Math.min(...valoresA) - tolerancia) return false;
  }
  return true;
}

/* O PONTO NO TRIÂNGULO MEDE DISTÂNCIA. Os três testes de lado comparavam a tolerância com o produto de dois vetores e da
   normal, que escala com o tamanho do triângulo ao cubo: num triângulo de milímetros (a metro por unidade) esse produto
   fica abaixo de 1e-9 e qualquer ponto coplanar com a face passava por "dentro" dela, longe que estivesse. Aqui cada
   lado é a distância do ponto à reta da aresta, em unidade de mundo, e a tolerância é a mesma do plano. */
function pontoNoTriangulo(ponto, triangulo, tolerancia) {
  const [a, b, c] = triangulo;
  const normal = cross(sub(b, a), sub(c, a));
  const tamanhoDaNormal = Math.sqrt(comprimento2(normal));
  const distancia = Math.abs(dot(normal, sub(ponto, a))) / tamanhoDaNormal;
  if (distancia > tolerancia) return false;
  const doLado = (de, para) => {
    const aresta = sub(para, de);
    const tamanho = Math.sqrt(comprimento2(aresta));
    return tamanho > 0 ? dot(cross(aresta, sub(ponto, de)), normal) / (tamanhoDaNormal * tamanho) : 0;
  };
  return doLado(a, b) >= -tolerancia && doLado(b, c) >= -tolerancia && doLado(c, a) >= -tolerancia;
}

function raioAtravessaTriangulo(origem, triangulo, tolerancia) {
  const [a, b, c] = triangulo;
  const direcao = DIRECAO_RAIO;
  const aresta1 = sub(b, a); const aresta2 = sub(c, a);
  const h = cross(direcao, aresta2); const determinante = dot(aresta1, h);
  /* raio paralelo ao plano do triângulo: o determinante é adimensional só depois de dividido pelo tamanho dos dois
     vetores. Comparado direto com a tolerância (uma distância), ele jogava fora todo triângulo de poucos milímetros
     quadrados como "paralelo", e a contagem de cruzamentos do raio perdia faces. */
  if (Math.abs(determinante) <= 1e-12 * Math.sqrt(comprimento2(aresta1) * comprimento2(h))) return null;
  const inverso = 1 / determinante;
  const s = sub(origem, a); const u = inverso * dot(s, h);
  if (u < -tolerancia || u > 1 + tolerancia) return null;
  const q = cross(s, aresta1); const v = inverso * dot(direcao, q);
  if (v < -tolerancia || u + v > 1 + tolerancia) return null;
  const t = inverso * dot(aresta2, q);
  return t > tolerancia ? t : null;
}

/* O PONTO FORA DA CAIXA NÃO PRECISA DO RAIO. Cada ponto de amostragem custa um
   percurso por todos os triângulos da outra malha, e na montagem do avião, com
   dezenas de milhares de triângulos por peça, o par asa e fuselagem levava 79 s
   quase todo em pontos que nem estão perto da fuselagem. Numa malha FECHADA, um
   ponto fora da caixa dela, com a folga abaixo, não está dentro e não está a
   menos de uma tolerância de triângulo nenhum, então a resposta do percurso é
   "fora". A folga é a do pior triângulo: a região que `pontoNoTriangulo` aceita
   é o triângulo alargado de uma tolerância por lado e uma no plano, e num
   vértice de ângulo θ ela passa do vértice por `tolerância / sen(θ/2)`. Malha
   aberta não usa o atalho, para o veredito dela seguir idêntico. */
function folgaDaCaixa(malha, tolerancia) {
  const { menorSenoDaMetade } = indiceDaMalha(malha);
  return menorSenoDaMetade > 0 ? tolerancia * (1 + 1 / menorSenoDaMetade) : Infinity;
}

/* OS DADOS DE CADA TRIÂNGULO SAEM UMA VEZ POR MALHA. A contenção de um ponto percorre todos os triângulos da outra malha, e a
   conta de cada triângulo (arestas, normal, comprimentos, o determinante do raio) não depende do ponto: refazê-la para cada
   um dos milhares de pontos amostrados era a maior parte do tempo da varredura do acervo (2026-10-28). As funções abaixo
   fazem as MESMAS operações de ponto flutuante, na mesma ordem, de `pontoNoTriangulo` e `raioAtravessaTriangulo`, só que
   sobre os valores já calculados e sem alocar vetor por ponto; o teste de equivalência compara o resultado delas com o das
   originais, bit a bit, sobre malhas sorteadas. */
const CAMPOS = 36;
const dadosDasMalhas = new WeakMap();

function dadosDaMalha(malha) {
  const triangulos = malha.triangulos;
  const guardado = dadosDasMalhas.get(triangulos);
  if (guardado && guardado.quantidade === triangulos.length) return guardado.dados;
  const dados = new Float64Array(triangulos.length * CAMPOS);
  triangulos.forEach(([a, b, c], indice) => {
    const aresta1 = sub(b, a); const aresta2 = sub(c, a);
    const normal = cross(aresta1, aresta2);
    const tamanhoDaNormal = Math.sqrt(comprimento2(normal));
    const h = cross(DIRECAO_RAIO, aresta2);
    const determinante = dot(aresta1, h);
    const paralelo = Math.abs(determinante) <= 1e-12 * Math.sqrt(comprimento2(aresta1) * comprimento2(h));
    const bc = sub(c, b); const ca = sub(a, c);
    const base = indice * CAMPOS;
    dados.set(a, base); dados.set(b, base + 3); dados.set(c, base + 6);
    dados.set(aresta1, base + 9); dados.set(aresta2, base + 12);
    dados.set(normal, base + 15);
    dados[base + 18] = tamanhoDaNormal;
    dados.set(h, base + 19);
    dados[base + 22] = paralelo ? 1 : 0;
    dados[base + 23] = 1 / determinante;
    dados.set(bc, base + 24); dados.set(ca, base + 27);
    dados[base + 30] = Math.sqrt(comprimento2(aresta1));
    dados[base + 31] = Math.sqrt(comprimento2(bc));
    dados[base + 32] = Math.sqrt(comprimento2(ca));
  });
  dadosDasMalhas.set(triangulos, { quantidade: triangulos.length, dados });
  return dados;
}

/* a distância do ponto à reta de uma aresta, com o sinal da normal, igual ao `doLado` de `pontoNoTriangulo` */
function ladoDoPonto(d, base, deslocamentoAresta, tamanhoDaAresta, px, py, pz, ox, oy, oz) {
  if (!(tamanhoDaAresta > 0)) return 0;
  const e0 = d[base + deslocamentoAresta]; const e1 = d[base + deslocamentoAresta + 1]; const e2 = d[base + deslocamentoAresta + 2];
  const s0 = px - ox; const s1 = py - oy; const s2 = pz - oz;
  const c0 = e1 * s2 - e2 * s1; const c1 = e2 * s0 - e0 * s2; const c2 = e0 * s1 - e1 * s0;
  return (c0 * d[base + 15] + c1 * d[base + 16] + c2 * d[base + 17]) / (d[base + 18] * tamanhoDaAresta);
}

/* A ÁRVORE DE CAIXAS É A FASE AMPLA, E A CONTA É A MESMA. Percorrer todos os triângulos da outra malha para cada ponto
   amostrado custava 90,5% do `descrever` do furgão realista (780 de 862 s, 160 mil faces em 25 partes, medido em
   2026-11-03). A malha ganha, uma vez e guardada junto dela, uma árvore de caixas (`arvore-de-caixas.js`); cada ponto
   consulta só os triângulos cuja caixa, alargada pela margem abaixo, o raio do ponto toca, e cada candidato passa pela MESMA
   conta exata de antes (`classificarTriangulo`, a aritmética do laço original, na mesma ordem de operações). A árvore nunca
   decide: só descarta o triângulo que a conta não aceitaria de qualquer jeito. A resposta não depende da ordem dos
   candidatos, porque "algum triângulo tem o ponto na superfície" e a paridade da contagem de cruzamentos não dependem dela.

   A MARGEM COBRE TUDO O QUE A CONTA ACEITA. A conta aceita um triângulo de dois jeitos: o ponto está na superfície dele, que é
   o triângulo alargado de uma tolerância por lado e no plano (o canto vai a `tolerância / sen(θ/2)`, a mesma folga do atalho
   da caixa), ou o raio o atravessa, com as coordenadas baricêntricas toleradas em `-tolerância` e `1 + tolerância`, o que
   alarga o triângulo em até `tolerância × (|aresta1| + |aresta2|)` por lado (três vezes isso, com folga). A margem é o maior
   dos dois, mais uma folga de arredondamento de 1e-9 do tamanho da malha. Casos em que a margem não vale ficam FORA da
   árvore e passam sempre pela conta: malha com ângulo nulo (a margem é infinita) e o triângulo quase paralelo ao raio, onde
   o determinante pequeno amplifica o erro de arredondamento das coordenadas baricêntricas. */
export const LIMITE_PARA_ARVORE = 32;
const FOLGA_DE_ARREDONDAMENTO = 1e-9;
const FOLGA_RELATIVA_DE_PARES = 1e-5;
const PARALELO_RELATIVO_PARA_ARVORE = 1e-6;
/* O CANTO AGUDO TEM ÁRVORE PRÓPRIA. A folga do plano é `tolerância × (1 + 1 / sen(θ/2))` do canto mais agudo, e com o menor seno da malha INTEIRA uma lasca só
   alargava a margem de todos os triângulos: no furgão, com o contato declarado a 1 µm no lugar de 1 nm, cada ponto passou a visitar oito vezes mais caixas, e o
   `descrever` dele ganhou 50 s (CI de 2026-11-12, `guarda:tempo`). O triângulo de canto mais agudo que `SENO_DO_CANTO_AGUDO` (meio ângulo de 2,9 graus) vai para uma
   segunda árvore, consultada com a margem do mais agudo dela, e a árvore dos outros usa o menor seno dos que ficaram nela, que nunca passa de vinte e uma
   tolerâncias. O de canto nulo ou quase (abaixo de `SENO_DO_CANTO_NULO`, onde a margem não tem medida) passa sempre pela conta, como o quase paralelo ao raio. A
   resposta é a mesma: as árvores só descartam, e todo triângulo está numa delas ou na lista dos que são sempre conferidos. */
const SENO_DO_CANTO_AGUDO = 0.05;
const SENO_DO_CANTO_NULO = 1e-6;
const indicesDasMalhas = new WeakMap();

function quantidadeDeEixosProprios([a, b, c]) {
  const aresta0 = sub(b, a); const aresta1 = sub(c, b); const aresta2 = sub(a, c); const ac = sub(c, a);
  const normal = cross(aresta0, ac);
  let quantidade = 0;
  const registrar = (u, v) => {
    if (comprimento2(cross(u, v)) > 1e-18 * comprimento2(u) * comprimento2(v)) quantidade += 1;
  };
  registrar(aresta0, ac);
  if (comprimento2(normal) > 0) { registrar(normal, aresta0); registrar(normal, aresta1); registrar(normal, aresta2); }
  return quantidade;
}

/* O que se mede uma vez por malha e fica guardado junto da lista de triângulos dela: o menor seno da metade dos ângulos, as
   caixas dos triângulos, a árvore (só acima de `LIMITE_PARA_ARVORE`), os triângulos que a árvore não cobre e a folga de
   arredondamento. */
function indiceDaMalha(malha) {
  const triangulos = malha.triangulos;
  const guardado = indicesDasMalhas.get(triangulos);
  if (guardado && guardado.quantidade === triangulos.length) return guardado;
  const quantidade = triangulos.length;
  const caixas = new Float64Array(quantidade * 6);
  const ehSempre = new Uint8Array(quantidade);
  const ehPobre = new Uint8Array(quantidade);
  const sempre = []; const pobres = [];
  const senoDoTriangulo = new Float64Array(quantidade).fill(1);
  let menorSenoDaMetade = 1; let maiorSoma = 0; let maiorCoordenada = 0;
  const minimo = [Infinity, Infinity, Infinity]; const maximo = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < quantidade; i += 1) {
    const [a, b, c] = triangulos[i];
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]]) {
      const u = sub(q, p); const v = sub(r, p);
      const tamanhos = Math.sqrt(comprimento2(u) * comprimento2(v));
      const seno = tamanhos > 0 ? Math.sqrt(Math.max(0, (1 - dot(u, v) / tamanhos) / 2)) : 0;
      if (seno < menorSenoDaMetade) menorSenoDaMetade = seno;
      if (seno < senoDoTriangulo[i]) senoDoTriangulo[i] = seno;
    }
    for (let e = 0; e < 3; e += 1) {
      const baixo = Math.min(a[e], b[e], c[e]); const alto = Math.max(a[e], b[e], c[e]);
      caixas[i * 6 + e] = baixo; caixas[i * 6 + 3 + e] = alto;
      if (baixo < minimo[e]) minimo[e] = baixo;
      if (alto > maximo[e]) maximo[e] = alto;
      maiorCoordenada = Math.max(maiorCoordenada, Math.abs(baixo), Math.abs(alto));
    }
    const aresta1 = sub(b, a); const aresta2 = sub(c, a);
    maiorSoma = Math.max(maiorSoma, Math.sqrt(comprimento2(aresta1)) + Math.sqrt(comprimento2(aresta2)));
    const h = cross(DIRECAO_RAIO, aresta2);
    const quaseParalelo = !(Math.abs(dot(aresta1, h)) > PARALELO_RELATIVO_PARA_ARVORE * Math.sqrt(comprimento2(aresta1) * comprimento2(h)));
    if (quaseParalelo) { ehSempre[i] = 1; sempre.push(i); }
    if (quantidadeDeEixosProprios(triangulos[i]) < 4) { ehPobre[i] = 1; pobres.push(i); }
  }
  /* os de canto agudo saem da árvore dos outros: o de canto nulo passa sempre pela conta, e os demais ganham a árvore deles, com a caixa de cada um */
  const ehAgudo = new Uint8Array(quantidade);
  const agudos = [];
  let menorSenoDaArvore = 1; let menorSenoDosAgudos = 1;
  for (let i = 0; i < quantidade; i += 1) {
    if (ehSempre[i] === 1) continue;
    const seno = senoDoTriangulo[i];
    if (seno < SENO_DO_CANTO_NULO) { ehSempre[i] = 1; sempre.push(i); }
    else if (seno < SENO_DO_CANTO_AGUDO) { ehAgudo[i] = 1; agudos.push(i); if (seno < menorSenoDosAgudos) menorSenoDosAgudos = seno; }
    else if (seno < menorSenoDaArvore) menorSenoDaArvore = seno;
  }
  const caixasDosAgudos = new Float64Array(agudos.length * 6);
  agudos.forEach((i, k) => { for (let e = 0; e < 6; e += 1) caixasDosAgudos[k * 6 + e] = caixas[i * 6 + e]; });
  const escala = quantidade > 0 ? Math.hypot(...[0, 1, 2].map((e) => maximo[e] - minimo[e])) : 0;
  const indice = {
    quantidade,
    menorSenoDaMetade,
    menorSenoDaArvore,
    menorSenoDosAgudos,
    ehAgudo,
    agudos,
    arvoreDosAgudos: quantidade > LIMITE_PARA_ARVORE && agudos.length > LIMITE_PARA_ARVORE ? construirArvore(caixasDosAgudos, agudos.length) : null,
    maiorSoma,
    caixas,
    caixa: { min: minimo, max: maximo },
    escala,
    folgaDeArredondamento: FOLGA_DE_ARREDONDAMENTO * (escala + maiorCoordenada),
    ehSempre,
    sempre,
    ehPobre,
    pobres,
    arvore: quantidade > LIMITE_PARA_ARVORE ? construirArvore(caixas, quantidade) : null,
  };
  indicesDasMalhas.set(triangulos, indice);
  return indice;
}

/* A conta exata de UM triângulo contra o ponto: -1 se o ponto está na superfície dele, 1 se o raio o atravessa (e conta um
   cruzamento), 0 se nada. É o corpo do laço original de `pontoDentroMalha`, operação por operação. */
function classificarTriangulo(d, base, px, py, pz, tolerancia) {
  const ax = d[base]; const ay = d[base + 1]; const az = d[base + 2];
  const s0 = px - ax; const s1 = py - ay; const s2 = pz - az;
  const distancia = Math.abs(d[base + 15] * s0 + d[base + 16] * s1 + d[base + 17] * s2) / d[base + 18];
  if (!(distancia > tolerancia)
    && ladoDoPonto(d, base, 9, d[base + 30], px, py, pz, ax, ay, az) >= -tolerancia
    && ladoDoPonto(d, base, 24, d[base + 31], px, py, pz, d[base + 3], d[base + 4], d[base + 5]) >= -tolerancia
    && ladoDoPonto(d, base, 27, d[base + 32], px, py, pz, d[base + 6], d[base + 7], d[base + 8]) >= -tolerancia) return -1;
  if (d[base + 22] === 1) return 0;
  const inverso = d[base + 23];
  const u = inverso * (s0 * d[base + 19] + s1 * d[base + 20] + s2 * d[base + 21]);
  if (u < -tolerancia || u > 1 + tolerancia) return 0;
  const e0 = d[base + 9]; const e1 = d[base + 10]; const e2 = d[base + 11];
  const q0 = s1 * e2 - s2 * e1; const q1 = s2 * e0 - s0 * e2; const q2 = s0 * e1 - s1 * e0;
  const v = inverso * (DIRECAO_RAIO[0] * q0 + DIRECAO_RAIO[1] * q1 + DIRECAO_RAIO[2] * q2);
  if (v < -tolerancia || u + v > 1 + tolerancia) return 0;
  const t = inverso * (d[base + 12] * q0 + d[base + 13] * q1 + d[base + 14] * q2);
  if (!(t > tolerancia)) return 0;
  /* o raio que acerta a aresta, ou o canto, que dois triângulos dividem passa pela tolerância nos dois e contava o cruzamento duas vezes: a paridade
     virava e o ponto de fora saía dentro. O cruzamento junto da aresta é marcado (2), e quem conta o refaz noutra direção. */
  return u < FAIXA_DA_ARESTA(tolerancia) || v < FAIXA_DA_ARESTA(tolerancia) || 1 - u - v < FAIXA_DA_ARESTA(tolerancia) ? 2 : 1;
}

/* a distância baricêntrica da aresta abaixo da qual o cruzamento do raio é ambíguo: a tolerância, e nunca menos que o ruído de arredondamento */
const FAIXA_DA_ARESTA = (tolerancia) => Math.max(tolerancia, 1e-9);

/* DIREÇÕES DE REPETIÇÃO. Quando o raio de `DIRECAO_RAIO` acerta uma aresta ou um canto, a contagem é refeita, por todos os triângulos e sem a
   árvore, com estas direções, até uma que não acerte nenhuma aresta; se nenhuma escapar, vale a paridade que a maioria deu. Nenhuma é paralela a
   um eixo nem a uma diagonal de face, onde as arestas de uma malha de quadras e prismas costumam estar. */
const DIRECOES_DE_REPETICAO = [[0.2672612419124244, 0.5345224838248488, 0.8017837257372732], [-0.4082482904638631, 0.8164965809277261, 0.4082482904638631],
  [0.6, -0.48, 0.64], [0.1, 0.3, -0.9486832980505138], [-0.7, -0.3, 0.6480740698407860], [0.3713906763541037, -0.1932731453127433, -0.9071173]].map((d) => {
  const n = Math.hypot(...d); return d.map((x) => x / n);
});

function cruzamentosPorOutroRaio(ponto, triangulos, direcao, tolerancia) {
  const faixa = FAIXA_DA_ARESTA(tolerancia);
  let contagem = 0; let ambiguo = false;
  for (const [a, b, c] of triangulos) {
    const aresta1 = sub(b, a); const aresta2 = sub(c, a);
    const h = cross(direcao, aresta2); const determinante = dot(aresta1, h);
    if (Math.abs(determinante) <= 1e-12 * Math.sqrt(comprimento2(aresta1) * comprimento2(h))) continue;
    const inverso = 1 / determinante; const s = sub(ponto, a);
    const u = inverso * dot(s, h);
    if (u < -faixa || u > 1 + faixa) continue;
    const q = cross(s, aresta1); const v = inverso * dot(direcao, q);
    if (v < -faixa || u + v > 1 + faixa) continue;
    if (!(inverso * dot(aresta2, q) > tolerancia)) continue;
    if (u < faixa || v < faixa || 1 - u - v < faixa) { ambiguo = true; continue; }
    contagem += 1;
  }
  return { contagem, ambiguo };
}

/* a paridade do ponto contra a malha FECHADA pelas direções de repetição, quando o raio principal acertou uma aresta; a malha aberta não tem
   paridade que valha, e o veredito dela segue o do raio principal */
function dentroPorOutroRaio(ponto, malha, tolerancia) {
  let pares = 0; let impares = 0;
  for (const direcao of DIRECOES_DE_REPETICAO) {
    const { contagem, ambiguo } = cruzamentosPorOutroRaio(ponto, malha.triangulos, direcao, tolerancia);
    if (!ambiguo) return contagem % 2 === 1;
    if (contagem % 2 === 1) impares += 1; else pares += 1;
  }
  return impares > pares;
}

/* O atalho da caixa de uma malha FECHADA, que não mudou: fora da caixa alargada pela folga do pior ângulo o ponto não está
   dentro nem na superfície. Devolve `false` quando o atalho responde, e `undefined` quando é preciso percorrer a malha. */
function foraDaCaixaDaMalha(ponto, malha, tolerancia) {
  if (!(malha.fechada && malha.caixa)) return undefined;
  const folga = folgaDaCaixa(malha, tolerancia);
  return [0, 1, 2].some((eixo) => ponto[eixo] < malha.caixa.min[eixo] - folga || ponto[eixo] > malha.caixa.max[eixo] + folga) ? false : undefined;
}

function percorrerTodosOsTriangulos(ponto, malha, tolerancia) {
  const d = dadosDaMalha(malha);
  const quantidade = malha.triangulos.length;
  const px = ponto[0]; const py = ponto[1]; const pz = ponto[2];
  let contagem = 0; let naAresta = false;
  for (let indice = 0; indice < quantidade; indice += 1) {
    const r = classificarTriangulo(d, indice * CAMPOS, px, py, pz, tolerancia);
    if (r < 0) return null;
    if (r === 2) naAresta = true;
    contagem += r === 2 ? 1 : r;
  }
  return naAresta && malha.fechada ? dentroPorOutroRaio(ponto, malha, tolerancia) : contagem % 2 === 1;
}

/* Percorre TODOS os triângulos, sem fase ampla (o atalho da caixa fica, porque ele é da definição da resposta). É a
   referência do teste de equivalência; `pontoDentroMalha` só cai aqui quando a margem da árvore não vale (ângulo nulo). */
export function pontoDentroMalhaPorForcaBruta(ponto, malha, tolerancia) {
  return foraDaCaixaDaMalha(ponto, malha, tolerancia) ?? percorrerTodosOsTriangulos(ponto, malha, tolerancia);
}

export function pontoDentroMalha(ponto, malha, tolerancia) {
  const atalho = foraDaCaixaDaMalha(ponto, malha, tolerancia);
  if (atalho !== undefined) return atalho;
  const indice = indiceDaMalha(malha);
  if (indice.arvore === null) return percorrerTodosOsTriangulos(ponto, malha, tolerancia);
  const folgaDoPlano = indice.menorSenoDaArvore > 0 ? tolerancia * (1 + 1 / indice.menorSenoDaArvore) : Infinity;
  const margem = Math.max(folgaDoPlano, 3 * tolerancia * indice.maiorSoma) + indice.folgaDeArredondamento;
  if (!Number.isFinite(margem)) return percorrerTodosOsTriangulos(ponto, malha, tolerancia);
  const d = dadosDaMalha(malha);
  const px = ponto[0]; const py = ponto[1]; const pz = ponto[2];
  let contagem = 0; let naAresta = false;
  for (const i of indice.sempre) {
    const r = classificarTriangulo(d, i * CAMPOS, px, py, pz, tolerancia);
    if (r < 0) return null;
    if (r === 2) naAresta = true;
    contagem += r === 2 ? 1 : r;
  }
  const conferir = (i) => {
    const r = classificarTriangulo(d, i * CAMPOS, px, py, pz, tolerancia);
    if (r < 0) return true;
    if (r === 2) naAresta = true;
    contagem += r === 2 ? 1 : r;
    return false;
  };
  /* os de canto agudo: pela árvore deles, com a margem do mais agudo, ou um a um quando são poucos */
  if (indice.arvoreDosAgudos === null) { for (const i of indice.agudos) if (conferir(i)) return null; }
  else {
    const margemDosAgudos = Math.max(tolerancia * (1 + 1 / indice.menorSenoDosAgudos), 3 * tolerancia * indice.maiorSoma) + indice.folgaDeArredondamento;
    if (visitarPorRaio(indice.arvoreDosAgudos, px, py, pz, DIRECAO_RAIO[0], DIRECAO_RAIO[1], DIRECAO_RAIO[2], margemDosAgudos, (k) => conferir(indice.agudos[k]))) return null;
  }
  const naSuperficie = visitarPorRaio(indice.arvore, px, py, pz, DIRECAO_RAIO[0], DIRECAO_RAIO[1], DIRECAO_RAIO[2], margem, (i) => (
    indice.ehSempre[i] === 1 || indice.ehAgudo[i] === 1 ? false : conferir(i)));
  if (naSuperficie) return null;
  return naAresta && malha.fechada ? dentroPorOutroRaio(ponto, malha, tolerancia) : contagem % 2 === 1;
}

/* OS EIXOS PRÓPRIOS DE CADA TRIÂNGULO TAMBÉM SAEM UMA VEZ. `sobreposicaoTriangulo` separa por até dezessete eixos, e os
   quatro de cada triângulo (a normal e as perpendiculares às arestas no plano dele) não dependem do outro triângulo. A
   maioria dos pares que a varredura compara está longe, e um desses oito eixos já os separa; o par que sobrevive a eles
   segue para `sobreposicaoTriangulo`, que refaz todos os eixos, de modo que o veredito é o mesmo de antes (quem separa
   pelos eixos pré-calculados separa também lá, pela mesma conta). */
const eixosDasMalhas = new WeakMap();

function eixosDoTriangulo([a, b, c]) {
  const arestas = [sub(b, a), sub(c, b), sub(a, c)];
  const normal = cross(arestas[0], sub(c, a));
  const candidatos = [];
  const registrar = (u, v) => {
    const eixo = cross(u, v);
    if (comprimento2(eixo) > 1e-18 * comprimento2(u) * comprimento2(v)) candidatos.push(eixo);
  };
  registrar(arestas[0], sub(c, a));
  if (comprimento2(normal) > 0) for (const aresta of arestas) registrar(normal, aresta);
  return candidatos.map((eixo) => {
    const norma = Math.sqrt(comprimento2(eixo));
    const valores = [a, b, c].map((ponto) => dot(eixo, ponto) / norma);
    return { e0: eixo[0], e1: eixo[1], e2: eixo[2], norma, min: Math.min(...valores), max: Math.max(...valores) };
  });
}

/* os eixos de um triângulo, calculados na primeira vez que alguém os pede e guardados por malha */
function eixosDoTrianguloDaMalha(malha, i) {
  const triangulos = malha.triangulos;
  let guardado = eixosDasMalhas.get(triangulos);
  if (!guardado || guardado.quantidade !== triangulos.length) {
    guardado = { quantidade: triangulos.length, eixos: new Array(triangulos.length) };
    eixosDasMalhas.set(triangulos, guardado);
  }
  if (guardado.eixos[i] === undefined) guardado.eixos[i] = eixosDoTriangulo(triangulos[i]);
  return guardado.eixos[i];
}

function eixosDaMalha(malha) {
  const eixos = [];
  for (let i = 0; i < malha.triangulos.length; i += 1) eixos.push(eixosDoTrianguloDaMalha(malha, i));
  return eixos;
}

function separadoPor(eixos, [p, q, r], tolerancia) {
  for (const eixo of eixos) {
    const v0 = (eixo.e0 * p[0] + eixo.e1 * p[1] + eixo.e2 * p[2]) / eixo.norma;
    const v1 = (eixo.e0 * q[0] + eixo.e1 * q[1] + eixo.e2 * q[2]) / eixo.norma;
    const v2 = (eixo.e0 * r[0] + eixo.e1 * r[1] + eixo.e2 * r[2]) / eixo.norma;
    if (eixo.max < Math.min(v0, v1, v2) - tolerancia || Math.max(v0, v1, v2) < eixo.min - tolerancia) return true;
  }
  return false;
}

/* Todos os pares de triângulos, sem fase ampla: a referência do teste de equivalência, e a resposta quando a malha de
   consulta é pequena demais para valer uma árvore. */
export function malhasSeInterseccionamPorForcaBruta(a, b, tolerancia) {
  const eixosA = eixosDaMalha(a); const eixosB = eixosDaMalha(b);
  for (let i = 0; i < a.triangulos.length; i += 1) {
    const trianguloA = a.triangulos[i];
    for (let j = 0; j < b.triangulos.length; j += 1) {
      const trianguloB = b.triangulos[j];
      if (separadoPor(eixosA[i], trianguloB, tolerancia) || separadoPor(eixosB[j], trianguloA, tolerancia)) continue;
      if (sobreposicaoTriangulo(trianguloA, trianguloB, tolerancia)) return true;
    }
  }
  return false;
}

/* A FASE AMPLA DOS PARES. Cada triângulo de `a` consulta a árvore de `b` com a caixa dele alargada por `tolerância` e por
   `FOLGA_RELATIVA_DE_PARES` do tamanho das malhas. A tolerância sozinha não bastaria, porque a separação testada vale por
   eixo de triângulo e não é a distância entre eles: dois triângulos agudos podem passar por "se cruzam" com as caixas um pouco
   afastadas. A folga relativa (1e-5 do tamanho, ordens de grandeza acima da tolerância de 1e-9) cobre esse caso, e o teste de
   equivalência o sorteia com triângulos agudos. O triângulo que tem menos de quatro eixos próprios (quase colinear) não
   separa por distância nenhuma, e fica sempre candidato, nos dois lados. */
export function malhasSeInterseccionam(a, b, tolerancia) {
  const indiceA = indiceDaMalha(a); const indiceB = indiceDaMalha(b);
  if (indiceB.arvore === null || indiceA.quantidade === 0) return malhasSeInterseccionamPorForcaBruta(a, b, tolerancia);
  const margem = tolerancia + FOLGA_RELATIVA_DE_PARES * Math.max(indiceA.escala, indiceB.escala) + indiceB.folgaDeArredondamento + indiceA.folgaDeArredondamento;
  if (!Number.isFinite(margem)) return malhasSeInterseccionamPorForcaBruta(a, b, tolerancia);
  if (indiceA.pobres.length === 0 && indiceB.pobres.length === 0
    && [0, 1, 2].some((e) => indiceA.caixa.max[e] < indiceB.caixa.min[e] - margem || indiceB.caixa.max[e] < indiceA.caixa.min[e] - margem)) return false;
  const testar = (i, j) => {
    const trianguloA = a.triangulos[i]; const trianguloB = b.triangulos[j];
    if (separadoPor(eixosDoTrianguloDaMalha(a, i), trianguloB, tolerancia) || separadoPor(eixosDoTrianguloDaMalha(b, j), trianguloA, tolerancia)) return false;
    return sobreposicaoTriangulo(trianguloA, trianguloB, tolerancia);
  };
  let atual = 0;
  const visitar = (j) => testar(atual, j);
  const caixas = indiceA.caixas;
  for (let i = 0; i < indiceA.quantidade; i += 1) {
    if (indiceA.ehPobre[i] === 1) {
      for (let j = 0; j < indiceB.quantidade; j += 1) if (testar(i, j)) return true;
      continue;
    }
    atual = i;
    const k = i * 6;
    if (visitarPorCaixa(indiceB.arvore, caixas[k] - margem, caixas[k + 1] - margem, caixas[k + 2] - margem,
      caixas[k + 3] + margem, caixas[k + 4] + margem, caixas[k + 5] + margem, visitar)) return true;
    for (const j of indiceB.pobres) if (testar(i, j)) return true;
  }
  return false;
}

/* MEMÓRIA DE UMA EXECUÇÃO. O `descrever` audita os mesmos pares de partes duas vezes, uma em `descreverPeca` (a relação de
   cada par que as caixas dizem invadir) e outra em `contatosDaPeca` (o contato de cada par), cada uma preparando os sólidos
   do zero. `criarMemoriaDeAuditoria(neutro)` guarda, para ESTE `neutro` e esta execução, o sólido pronto de cada parte e o
   resultado de cada par e tolerância; as duas passagens passam a ser uma. Ela vive na memória do processo e morre com a
   execução: nenhum arquivo, nenhuma variável do módulo. Um par é resolvido por uma função pura dos triângulos e da
   tolerância, então quem audita primeiro não muda a resposta de quem audita depois. */
export function criarMemoriaDeAuditoria(neutro, { armazem = null } = {}) {
  const identidades = new WeakMap();
  let proxima = 0;
  /* com `armazem`, as medidas por parte e por par ficam guardadas sob a chave do conteúdo de cada parte (`memoria-das-medidas.js`) */
  return ligarArmazem({
    neutro,
    solidos: new Map(),
    pares: new Map(),
    identidade(triangulos) {
      if (!identidades.has(triangulos)) { identidades.set(triangulos, proxima); proxima += 1; }
      return identidades.get(triangulos);
    },
  }, armazem);
}

export function exigirMemoriaDoNeutro(memoria, neutro, quem) {
  if (memoria !== null && memoria !== undefined && memoria.neutro !== neutro) {
    throw new Error(`${quem}: a memória de auditoria foi criada para outro neutro; crie uma por execução.`);
  }
}

/* O sólido preparado da parte `nome`, uma vez por memória. `preparar` só roda na primeira; sem memória, roda sempre. Memória
   de outro `neutro` é recusada: uma resposta guardada para outra geometria seria a resposta errada. */
export function solidoEmMemoria(memoria, neutro, nome, preparar) {
  if (!memoria) return preparar();
  if (memoria.neutro !== neutro) throw new Error('memória de auditoria criada para outro neutro: crie uma por execução.');
  if (!memoria.solidos.has(nome)) memoria.solidos.set(nome, memoria.armazem ? solidoGuardado(memoria, nome, preparar) : preparar());
  return memoria.solidos.get(nome);
}

/* O SÓLIDO PELA CHAVE DA PARTE (memória das medidas, `memoria-das-medidas.js`). Com o armazém, o resumo do sólido (a caixa, se fecha, o
   motivo de ser inconclusivo) fica guardado sob a chave do conteúdo da parte, e o sólido sai com os triângulos preparados só quando
   alguém os pede: o par cujas medidas já estão guardadas não prepara nada. Cada sólido leva a etiqueta `MEDIDA_DO_SOLIDO` com o armazém e a
   chave, que as medidas de par (`auditarParDeSolidos`, `atravessamentoDeSolidos`, `distanciaEntreSolidos`) usam para guardar o resultado
   sob as chaves dos dois. A etiqueta não é enumerável: a cópia rasa do sólido (`{ ...solido }`), que pode ganhar outra geometria, não leva
   a medida guardada (revisão adversarial das fatias 4 e 7); quem copia o sólido de propósito com ela copia os descritores, como
   `solidosPorParte`. */
export const MEDIDA_DO_SOLIDO = Symbol('medida-do-solido');
const CAMPOS_DO_RESUMO = ['rotulo', 'caixa', 'fechada', 'inconclusivo', 'diagnosticoTopologia'];
function solidoGuardado(memoria, nome, preparar) {
  const chave = memoria.chaveDoRotulo(nome);
  if (!chave) return preparar();
  const etiqueta = { armazem: memoria.armazem, chave };
  let pronto = null;
  const real = () => {
    if (pronto) return pronto;
    pronto = preparar();
    return pronto;
  };
  const resumo = lembrar(memoria.armazem, `solido|${chave}|${nome}`, () => {
    const s = real();
    const r = { temTriangulos: Array.isArray(s.triangulos) };
    for (const campo of CAMPOS_DO_RESUMO) if (Object.hasOwn(s, campo)) r[campo] = s[campo];
    return r;
  });
  const etiquetar = (s) => Object.defineProperty(s, MEDIDA_DO_SOLIDO, { value: etiqueta, enumerable: false, configurable: true });
  if (pronto) return etiquetar(pronto);
  const solido = etiquetar({});
  for (const campo of CAMPOS_DO_RESUMO) if (Object.hasOwn(resumo, campo)) solido[campo] = resumo[campo];
  if (resumo.temTriangulos) {
    Object.defineProperty(solido, 'triangulos', {
      enumerable: true,
      get() {
        const s = real();
        /* o resumo guardado tem de ser o do sólido preparado agora: a chave leva a versão do código, e a diferença é defeito */
        if (s.fechada !== resumo.fechada || (s.inconclusivo ?? null) !== (resumo.inconclusivo ?? null)) throw new Error(`memória das medidas: o sólido '${nome}' preparado agora não é o resumo guardado`);
        return s.triangulos;
      },
    });
  }
  return solido;
}

/* a medida de par guardada sob as chaves dos dois sólidos, ou só calculada quando algum não tem etiqueta */
function medidaDoPar(operacao, a, b, extra, calcular) {
  const ea = a?.[MEDIDA_DO_SOLIDO]; const eb = b?.[MEDIDA_DO_SOLIDO];
  if (!ea || !eb || ea.armazem !== eb.armazem) return calcular();
  const nomeA = a.nome === undefined ? '' : String(a.nome); const nomeB = b.nome === undefined ? '' : String(b.nome);
  return lembrar(ea.armazem, `${operacao}|${ea.chave}|${eb.chave}|${nomeA}\u0000${nomeB}|${extra}`, calcular);
}

/**
 * Estado geométrico entre dois sólidos preparados: `separadas`, `encostam`,
 * `interpenetram` ou `inconclusivo`. Sólido de malha aberta nunca recebe
 * veredito de separação nem de invasão — recebe `inconclusivo` com o motivo.
 */
/* O CENTROIDE ENTRA PORQUE O VÉRTICE É JUSTAMENTE ONDE AS MALHAS EMPATAM.
   A contenção amostrava só os vértices dos triângulos. Com dois sólidos de lado
   igual e eixos alinhados, todo vértice de um cai EXATAMENTE na superfície do
   outro, nenhum ponto fica estritamente dentro, e sobreposição real de metade
   do volume era rebaixada de `interpenetram` para `encostam` — a acusação
   continuava, só a gravidade mentia.

   Medido antes de escolher, no caso do empate: dos 36 vértices, nenhum cai
   dentro; o ponto médio de aresta acerta 2 de 36 e o centroide 2 de 12. Os dois
   resolvem, e o centroide resolve com um terço dos pontos, que é o que importa
   porque cada ponto custa um lançamento de raio contra a malha inteira.

   Impacto medido no acervo antes de entrar: nenhuma peça mudou de código de
   saída nem de quantidade de pares acusados. Só a `barricada-de-sucata` mudou o
   estado de três pares, de `encostam` para `interpenetram`, e ela é a peça com
   defeito real de posicionamento. Custo do acervo inteiro: de 6,23 para 7,02
   segundos.

   Uma sonda adversarial tentou cinco ataques com esta amostragem e nenhum
   passou como livre. Ela também mostrou que refinar a malha não abre brecha: o
   cruzamento é testado triângulo contra triângulo, e só a contenção depende de
   amostragem. */
/* A AMOSTRAGEM SAI UMA VEZ POR SÓLIDO, E CADA CANTO UMA VEZ. O sólido é auditado contra cada vizinho, e o par declarado duas vezes (na tolerância global e na de
   encosto da peça); a lista era refeita a cada auditoria, com o mesmo canto repetido em cada triângulo que o divide, e cada repetição pagava a contenção de novo. O
   canto repetido é o mesmo objeto (a posição do vértice no sólido preparado), então o conjunto por identidade tira só a repetição; quem lê a lista pergunta se
   algum ponto está dentro ou na superfície e qual o maior afundamento, e nenhuma das três respostas depende de ordem nem de repetição. */
const amostragens = new WeakMap();
function pontosDeAmostragem(solido) {
  const guardada = amostragens.get(solido.triangulos);
  if (guardada && guardada.quantidade === solido.triangulos.length) return guardada.pontos;
  const centroide = (t) => [0, 1, 2].map((i) => (t[0][i] + t[1][i] + t[2][i]) / 3);
  const cantos = new Set();
  for (const t of solido.triangulos) { cantos.add(t[0]); cantos.add(t[1]); cantos.add(t[2]); }
  const pontos = [...cantos, ...solido.triangulos.map(centroide)];
  amostragens.set(solido.triangulos, { quantidade: solido.triangulos.length, pontos });
  return pontos;
}

/* O maior afundamento, na superfície de `malha`, dos pontos que a contenção já
   acusou dentro dela. Quem já tem os estados da contenção não a refaz. */
function maiorAfundamento(pontos, estados, malha) { return maiorAfundamentoComPonto(pontos, estados, malha)?.profundidade ?? null; }

/* O mesmo afundamento, com o ponto de amostragem em que ele acontece: `{ profundidade, ponto }`, ou null quando nenhum ponto está dentro. */
function maiorAfundamentoComPonto(pontos, estados, malha) {
  let maior = null;
  pontos.forEach((ponto, indice) => {
    if (estados[indice] !== true) return;
    let menor = Infinity;
    for (const triangulo of malha.triangulos) menor = Math.min(menor, distancia2PontoTriangulo(ponto, triangulo));
    const profundidade = Math.sqrt(menor);
    if (maior === null || profundidade > maior.profundidade) maior = { profundidade, ponto };
  });
  return maior;
}

const maiorDosDois = (x, y) => (x === null ? y : y === null ? x : Math.max(x, y));

/* Com `{ profundidade: true }` o par que se invade traz `profundidade`, no
   mesmo sentido de `profundidadeDeInterpenetracao` (um piso, porque só amostra
   pontos; `null` quando nenhum ponto cai dentro e as malhas só se cruzam por
   arestas), reaproveitando a contenção que o estado já mediu. */
export function auditarParDeSolidos(a, b, tolerancia, opcoes = {}) {
  return medidaDoPar('par', a, b, `${numeroNaChave(tolerancia)}|${opcoes.profundidade === true}`, () => auditarParNaExecucao(a, b, tolerancia, opcoes));
}
function auditarParNaExecucao(a, b, tolerancia, { profundidade = false, memoria = null } = {}) {
  /* Com memória, o par já auditado nesta execução, com os MESMOS triângulos e a mesma tolerância, devolve a resposta guardada.
     A profundidade não é guardada: quem a pede mede de novo. */
  const lembrar = memoria !== null && !profundidade && !a.inconclusivo && !b.inconclusivo && a.triangulos && b.triangulos;
  if (!lembrar) return auditarParSemMemoria(a, b, tolerancia, { profundidade });
  const chave = `${memoria.identidade(a.triangulos)} ${memoria.identidade(b.triangulos)} ${tolerancia}`;
  if (!memoria.pares.has(chave)) memoria.pares.set(chave, auditarParSemMemoria(a, b, tolerancia, { profundidade }));
  const guardado = memoria.pares.get(chave);
  return { ...guardado, ...(guardado.diagnosticos ? { diagnosticos: [...guardado.diagnosticos] } : {}) };
}

function auditarParSemMemoria(a, b, tolerancia, { profundidade }) {
  if (a.inconclusivo || b.inconclusivo) return { estado: 'inconclusivo', diagnosticos: [a.inconclusivo, b.inconclusivo].filter(Boolean) };
  if (caixasSeparadas(a.caixa, b.caixa, tolerancia)) return { estado: 'separadas', metodo: 'caixa-mundo' };
  const pontosA = pontosDeAmostragem(a);
  const pontosB = pontosDeAmostragem(b);
  const estadosA = pontosA.map((ponto) => pontoDentroMalha(ponto, b, tolerancia));
  const estadosB = pontosB.map((ponto) => pontoDentroMalha(ponto, a, tolerancia));
  if (estadosA.includes(true) || estadosB.includes(true)) {
    return a.fechada && b.fechada
      ? {
        estado: 'interpenetram',
        metodo: 'contencao-e-malha',
        ...(profundidade ? { profundidade: maiorDosDois(maiorAfundamento(pontosA, estadosA, b), maiorAfundamento(pontosB, estadosB, a)) } : {}),
      }
      : { estado: 'inconclusivo', diagnosticos: ['contencao-em-malha-aberta'] };
  }
  const superficie = estadosA.includes(null) || estadosB.includes(null);
  if (!malhasSeInterseccionam(a, b, tolerancia)) {
    return a.fechada && b.fechada
      ? { estado: 'separadas', metodo: 'malha-canonica' }
      : { estado: 'inconclusivo', diagnosticos: ['malha-aberta-sem-intersecao-superficial'] };
  }
  if (superficie) {
    return a.fechada && b.fechada
      ? { estado: 'encostam', metodo: 'superficie-na-tolerancia' }
      : { estado: 'inconclusivo', diagnosticos: ['contato-em-malha-aberta'] };
  }
  return a.fechada && b.fechada
    ? { estado: 'interpenetram', metodo: 'intersecao-de-superficies', ...(profundidade ? { profundidade: null } : {}) }
    : { estado: 'inconclusivo', diagnosticos: ['intersecao-em-malha-aberta'] };
}

/* DISTÂNCIA DE UM PONTO A UM TRIÂNGULO — o ponto mais próximo do triângulo
   fechado, pelas regiões de Voronoi do triângulo. Só a profundidade de
   interpenetração precisa dela; o estado do par segue vindo de
   `auditarParDeSolidos`. */
function distancia2PontoTriangulo(p, [a, b, c]) {
  const ab = sub(b, a); const ac = sub(c, a); const ap = sub(p, a);
  const d1 = dot(ab, ap); const d2 = dot(ac, ap);
  if (d1 <= 0 && d2 <= 0) return comprimento2(ap);
  const bp = sub(p, b); const d3 = dot(ab, bp); const d4 = dot(ac, bp);
  if (d3 >= 0 && d4 <= d3) return comprimento2(bp);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return comprimento2(sub(p, add(a, mult(ab, d1 / (d1 - d3)))));
  const cp = sub(p, c); const d5 = dot(ab, cp); const d6 = dot(ac, cp);
  if (d6 >= 0 && d5 <= d6) return comprimento2(cp);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return comprimento2(sub(p, add(a, mult(ac, d2 / (d2 - d6)))));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    return comprimento2(sub(p, add(b, mult(sub(c, b), (d4 - d3) / ((d4 - d3) + (d5 - d6))))));
  }
  const soma = 1 / (va + vb + vc);
  return comprimento2(sub(p, add(a, add(mult(ab, vb * soma), mult(ac, vc * soma)))));
}

/* Quadrado da menor distância entre os segmentos p1-q1 e p2-q2 (Ericson, "Real-Time Collision Detection", 5.1.9). */
function distancia2SegmentoSegmento(p1, q1, p2, q2) {
  const d1 = sub(q1, p1); const d2 = sub(q2, p2); const r = sub(p1, p2);
  const a = dot(d1, d1); const e = dot(d2, d2); const f = dot(d2, r);
  const limita = (x) => Math.min(1, Math.max(0, x));
  let s; let t;
  if (a <= 1e-30 && e <= 1e-30) return comprimento2(r);
  if (a <= 1e-30) { s = 0; t = limita(f / e); } else {
    const c = dot(d1, r);
    if (e <= 1e-30) { t = 0; s = limita(-c / a); } else {
      const b = dot(d1, d2); const den = a * e - b * b;
      s = den > 1e-30 ? limita((b * f - c * e) / den) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = limita(-c / a); } else if (t > 1) { t = 1; s = limita((b - c) / a); }
    }
  }
  return comprimento2(sub(add(p1, mult(d1, s)), add(p2, mult(d2, t))));
}

const LIMITE_DE_PARES_DA_DISTANCIA = 4e8;

/**
 * A menor distância entre as malhas de dois sólidos preparados, em unidade de mundo, olhando só até `limite`: dos vértices de cada um aos triângulos do outro e de cada aresta às arestas do outro, o que pega duas arestas cruzadas sem vértice próximo. Só entram os triângulos que tocam
 * a região comum das duas caixas, e o par de malhas com mais de 4e8 pares de triângulo nela fica sem medida. Devolve `null` quando nenhum par fica a menos de `limite`, e `undefined` quando não mediu (sólido inconclusivo ou pares demais). É a distância que a
 * mensagem do contato declarado que não acontece diz.
 */
export function distanciaEntreSolidos(a, b, limite) {
  return medidaDoPar('distancia', a, b, numeroNaChave(limite), () => distanciaSemMemoria(a, b, limite));
}
function distanciaSemMemoria(a, b, limite) {
  if (a.inconclusivo || b.inconclusivo || !a.triangulos || !b.triangulos || !(limite > 0)) return undefined;
  if (caixasSeparadas(a.caixa, b.caixa, limite)) return null;
  /* só conta o triângulo que toca a região onde as duas caixas se sobrepõem, alargada de `limite`: o resto está longe do outro sólido */
  const lo = [0, 1, 2].map((e) => Math.max(a.caixa.min[e], b.caixa.min[e]) - limite); const hi = [0, 1, 2].map((e) => Math.min(a.caixa.max[e], b.caixa.max[e]) + limite);
  const naRegiao = (t) => [0, 1, 2].every((e) => Math.max(t[0][e], t[1][e], t[2][e]) >= lo[e] && Math.min(t[0][e], t[1][e], t[2][e]) <= hi[e]);
  const ta = a.triangulos.filter(naRegiao); const tb = b.triangulos.filter(naRegiao);
  if (ta.length * tb.length > LIMITE_DE_PARES_DA_DISTANCIA) return undefined;
  const caixaDe = (t) => [0, 1, 2].map((e) => [Math.min(t[0][e], t[1][e], t[2][e]), Math.max(t[0][e], t[1][e], t[2][e])]);
  const cb = tb.map(caixaDe);
  let menor2 = limite * limite;
  /* dos vértices de um aos triângulos do outro, com o triângulo descartado quando o vértice está a mais da menor distância achada da caixa dele */
  const olha = (de, em, caixas) => {
    const vistos = new Set();
    for (const t of de) for (const p of t) {
      const id = `${Math.round(p[0] / 1e-9)},${Math.round(p[1] / 1e-9)},${Math.round(p[2] / 1e-9)}`;
      if (vistos.has(id)) continue;
      vistos.add(id);
      const r = Math.sqrt(menor2);
      for (let k = 0; k < em.length; k += 1) {
        const c = caixas[k];
        if (p[0] < c[0][0] - r || p[0] > c[0][1] + r || p[1] < c[1][0] - r || p[1] > c[1][1] + r || p[2] < c[2][0] - r || p[2] > c[2][1] + r) continue;
        const d2 = distancia2PontoTriangulo(p, em[k]);
        if (d2 < menor2) menor2 = d2;
      }
    }
  };
  const antes = menor2;
  olha(ta, tb, cb);
  olha(tb, ta, ta.map(caixaDe));
  /* aresta contra aresta: duas arestas cruzadas passam mais perto uma da outra que qualquer vértice do triângulo vizinho; só os pares de triângulos cujas caixas ficam a menos da menor distância achada */
  for (const t of ta) {
    const c = caixaDe(t); const r = Math.sqrt(menor2);
    for (let k = 0; k < tb.length; k += 1) {
      const o = cb[k];
      if (c[0][0] > o[0][1] + r || c[0][1] < o[0][0] - r || c[1][0] > o[1][1] + r || c[1][1] < o[1][0] - r || c[2][0] > o[2][1] + r || c[2][1] < o[2][0] - r) continue;
      for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) {
        const d2 = distancia2SegmentoSegmento(t[i], t[(i + 1) % 3], tb[k][j], tb[k][(j + 1) % 3]);
        if (d2 < menor2) menor2 = d2;
      }
    }
  }
  return menor2 < antes ? Math.sqrt(menor2) : null;
}

/**
 * Profundidade de interpenetração entre dois sólidos preparados, em unidade de
 * mundo: o maior afundamento, na superfície do outro sólido, de um dos pontos
 * de amostragem do contato (vértices e centroides) que a contenção acusa
 * estritamente dentro. Mesma amostragem e mesmo teste de contenção que
 * `auditarParDeSolidos`, de modo que as duas medidas não discordam sobre o que
 * está dentro. É um piso da penetração real, porque só amostra pontos.
 *
 * Devolve `null` quando nenhum ponto amostrado fica dentro (o par se cruza só
 * por arestas, ou não se invade) ou quando algum sólido é inconclusivo; quem
 * consome trata `null` num par `interpenetram` como penetração indeterminada,
 * nunca como zero.
 */
export function profundidadeDeInterpenetracao(a, b, tolerancia) {
  if (a.inconclusivo || b.inconclusivo || !a.fechada || !b.fechada) return null;
  if (caixasSeparadas(a.caixa, b.caixa, tolerancia)) return null;
  const maiorDentro = (de, em) => {
    const pontos = pontosDeAmostragem(de);
    return maiorAfundamento(pontos, pontos.map((ponto) => pontoDentroMalha(ponto, em, tolerancia)), em);
  };
  const deAemB = maiorDentro(a, b); const deBemA = maiorDentro(b, a);
  if (deAemB === null) return deBemA;
  if (deBemA === null) return deAemB;
  return Math.max(deAemB, deBemA);
}

/* O ATRAVESSAMENTO DE DOIS SÓLIDOS, E NÃO SÓ O CONTATO. `auditarParDeSolidos` diz que o par `interpenetram` (as superfícies se cruzam, ou há ponto de um dentro do outro), e um par
   que se atravessa por inteiro (um tubo fino que entra pela tampa de um cilindro) sai com o mesmo estado do aro que abraça o cilindro com folga zero: a malha facetada do aro cruza a
   do cilindro em lascas de décimos de milímetro. O contato declarado precisava distinguir os dois, e a amostragem de vértices não distingue: o tubo fino só tem vértices nas pontas.
   Esta medida cruza triângulo contra triângulo (a mesma fase ampla da árvore de caixas), recorta o segmento em que o plano de um triângulo corta o outro e guarda, de cada
   cruzamento transversal, o comprimento e os pontos. A profundidade é o maior afundamento, na superfície do vizinho, dos pontos desses segmentos (pontas e pontos médios entre as pontas
   do mesmo triângulo, que pegam o tubo que sai pelo outro lado) e dos vértices dos triângulos cruzados, quando estão estritamente dentro do vizinho. Dois triângulos coplanares na
   tolerância, ou que só se tocam por um lado do plano, não são cruzamento: é o encosto. É um piso da penetração, como a profundidade de `profundidadeDeInterpenetracao`. */
const MAXIMO_DE_PONTOS_POR_TRIANGULO = 10;

/* O segmento em que o plano de `t` corta o triângulo `u`, recortado dentro de `t`; `null` quando `u` não atravessa o plano dos dois lados além da tolerância. */
function segmentoDoCruzamento(u, t, tolerancia) {
  const n = cross(sub(t[1], t[0]), sub(t[2], t[0]));
  const nn = Math.sqrt(comprimento2(n));
  if (!(nn > 0)) return null;
  const nu = mult(n, 1 / nn);
  const d = u.map((p) => dot(nu, sub(p, t[0])));
  if (!(Math.max(...d) > tolerancia && Math.min(...d) < -tolerancia)) return null;
  const pontos = [];
  for (let i = 0; i < 3; i += 1) {
    const j = (i + 1) % 3;
    if (d[i] * d[j] < 0) pontos.push(add(u[i], mult(sub(u[j], u[i]), d[i] / (d[i] - d[j]))));
    if (d[i] === 0) pontos.push(u[i]);
  }
  if (pontos.length < 2) return null;
  let p = pontos[0]; let q = pontos[1];
  if (pontos.length > 2) {
    let maior = -1;
    for (let i = 0; i < pontos.length; i += 1) for (let j = i + 1; j < pontos.length; j += 1) {
      const l = comprimento2(sub(pontos[i], pontos[j]));
      if (l > maior) { maior = l; p = pontos[i]; q = pontos[j]; }
    }
  }
  /* recorte contra as três arestas de `t`, no plano dele (Cyrus-Beck): o lado de dentro é o do terceiro vértice */
  let t0 = 0; let t1 = 1;
  const dir = sub(q, p);
  for (let i = 0; i < 3; i += 1) {
    const a = t[i]; const b = t[(i + 1) % 3]; const c = t[(i + 2) % 3];
    let m = cross(nu, sub(b, a));
    if (dot(m, sub(c, a)) < 0) m = mult(m, -1);
    const mn = Math.sqrt(comprimento2(m));
    if (!(mn > 0)) return null;
    m = mult(m, 1 / mn);
    const s0 = dot(m, sub(p, a)); const ds = dot(m, dir);
    if (Math.abs(ds) < 1e-300) { if (s0 < 0) return null; continue; }
    const tt = -s0 / ds;
    if (ds > 0) t0 = Math.max(t0, tt); else t1 = Math.min(t1, tt);
    if (t0 >= t1) return null;
  }
  const a1 = add(p, mult(dir, t0)); const b1 = add(p, mult(dir, t1));
  return { a: a1, b: b1 };
}

/* a menor distância do ponto à superfície, com a caixa de cada triângulo descartando o que já está mais longe que o melhor achado */
function distanciaDoPontoAMalha(ponto, malha) {
  const indice = indiceDaMalha(malha);
  const { caixas, quantidade, arvore } = indice;
  let melhor2 = Infinity;
  const medir = (k) => {
    let longe2 = 0;
    for (let e = 0; e < 3; e += 1) {
      const x = ponto[e]; const baixo = caixas[k * 6 + e]; const alto = caixas[k * 6 + 3 + e];
      const dd = x < baixo ? baixo - x : x > alto ? x - alto : 0;
      longe2 += dd * dd;
    }
    if (longe2 >= melhor2) return false;
    const d2 = distancia2PontoTriangulo(ponto, malha.triangulos[k]);
    if (d2 < melhor2) melhor2 = d2;
    return false;
  };
  if (arvore === null) { for (let k = 0; k < quantidade; k += 1) medir(k); return Math.sqrt(melhor2); }
  /* Pela árvore, numa caixa em volta do ponto que dobra até achar triângulo; depois, uma última com o raio do melhor achado,
     que contém todo triângulo mais perto que ele. Percorrer a malha inteira por ponto levava o contato do furgão realista
     de 7 s a 87 s (2026-11-14). */
  const [px, py, pz] = ponto;
  let r = 1e-4;
  for (let volta = 0; volta < 60 && melhor2 === Infinity; volta += 1, r *= 2) visitarPorCaixa(arvore, px - r, py - r, pz - r, px + r, py + r, pz + r, medir);
  if (melhor2 === Infinity) { for (let k = 0; k < quantidade; k += 1) medir(k); return Math.sqrt(melhor2); }
  const raio = Math.sqrt(melhor2);
  visitarPorCaixa(arvore, px - raio, py - raio, pz - raio, px + raio, py + raio, pz + raio, medir);
  return Math.sqrt(melhor2);
}

/**
 * Quanto dois sólidos preparados se atravessam: `{ profundidade, comprimento, segmentos }`. `comprimento` soma os cruzamentos transversais de triângulo contra triângulo (zero
 * quando o par só encosta); `profundidade` é o maior afundamento, na superfície do vizinho, dos pontos do cruzamento que caem estritamente dentro dele (zero quando nenhum cai).
 * Devolve `null` quando algum sólido é inconclusivo ou de malha aberta: sem sólido não há dentro.
 */
export function atravessamentoDeSolidos(a, b, tolerancia) {
  return medidaDoPar('atravessamento', a, b, numeroNaChave(tolerancia), () => atravessamentoSemMemoria(a, b, tolerancia));
}
function atravessamentoSemMemoria(a, b, tolerancia) {
  if (a.inconclusivo || b.inconclusivo || !a.fechada || !b.fechada || !a.triangulos || !b.triangulos) return null;
  const vazio = { profundidade: 0, comprimento: 0, segmentos: 0 };
  if (caixasSeparadas(a.caixa, b.caixa, tolerancia)) return vazio;
  const iA = indiceDaMalha(a); const iB = indiceDaMalha(b);
  const pontosDeA = new Map(); const pontosDeB = new Map();
  let comprimento = 0; let segmentos = 0;
  const guardar = (mapa, i, ...pontos) => { if (!mapa.has(i)) mapa.set(i, []); mapa.get(i).push(...pontos); };
  const margem = tolerancia + FOLGA_RELATIVA_DE_PARES * Math.max(iA.escala, iB.escala);
  const cruzar = (i, j) => {
    const tA = a.triangulos[i]; const tB = b.triangulos[j];
    const sA = segmentoDoCruzamento(tA, tB, tolerancia);
    if (!sA) return false;
    const sB = segmentoDoCruzamento(tB, tA, tolerancia);
    if (!sB) return false;
    /* o trecho comum aos dois recortes, sobre a reta em que os dois planos se cortam */
    const dir = sub(sA.b, sA.a); const l2 = comprimento2(dir);
    if (!(l2 > 0)) return false;
    const param = (p) => dot(sub(p, sA.a), dir) / l2;
    const lo = Math.max(0, Math.min(param(sB.a), param(sB.b))); const hi = Math.min(1, Math.max(param(sB.a), param(sB.b)));
    if (!(hi > lo)) return false;
    const p = add(sA.a, mult(dir, lo)); const q = add(sA.a, mult(dir, hi));
    comprimento += Math.sqrt(l2) * (hi - lo); segmentos += 1;
    guardar(pontosDeA, i, p, q); guardar(pontosDeB, j, p, q);
    return false;
  };
  for (let i = 0; i < iA.quantidade; i += 1) {
    const k = i * 6;
    if (iB.arvore === null) { for (let j = 0; j < iB.quantidade; j += 1) cruzar(i, j); continue; }
    visitarPorCaixa(iB.arvore, iA.caixas[k] - margem, iA.caixas[k + 1] - margem, iA.caixas[k + 2] - margem,
      iA.caixas[k + 3] + margem, iA.caixas[k + 4] + margem, iA.caixas[k + 5] + margem, (j) => cruzar(i, j));
  }
  /* sem cruzamento a parte pode estar inteira dentro da outra: a profundidade sai da contenção dos vértices */
  if (segmentos === 0) {
    const maiorDentro = (de, em) => { const pontos = pontosDeAmostragem(de); return maiorAfundamentoComPonto(pontos, pontos.map((ponto) => pontoDentroMalha(ponto, em, tolerancia)), em); };
    const dosDois = [{ dentro: maiorDentro(a, b), em: b }, { dentro: maiorDentro(b, a), em: a }].filter((x) => x.dentro);
    if (!dosDois.length) return { ...vazio, profundidade: 0 };
    const pior = dosDois.reduce((x, y) => (y.dentro.profundidade > x.dentro.profundidade ? y : x));
    return { ...vazio, profundidade: pior.dentro.profundidade, onde: { ponto: [...pior.dentro.ponto], dentroDe: pior.em.nome ?? null } };
  }
  let ondeMaior = null;
  const afundamento = (pontosPorTriangulo, malhaDe, malhaEm) => {
    let maior = 0;
    for (const [i, pontos] of pontosPorTriangulo) {
      const base = pontos.slice(0, MAXIMO_DE_PONTOS_POR_TRIANGULO);
      const candidatos = [...malhaDe.triangulos[i], ...base];
      for (let x = 0; x < base.length; x += 1) for (let y = x + 1; y < base.length; y += 1) candidatos.push(mult(add(base[x], base[y]), 0.5));
      for (const ponto of candidatos) {
        if (pontoDentroMalha(ponto, malhaEm, tolerancia) !== true) continue;
        const dist = distanciaDoPontoAMalha(ponto, malhaEm);
        if (dist > maior) { maior = dist; if (ondeMaior === null || dist > ondeMaior.profundidade) ondeMaior = { profundidade: dist, ponto: [...ponto], dentroDe: malhaEm.nome ?? null }; }
      }
    }
    return maior;
  };
  const profundidade = Math.max(afundamento(pontosDeA, a, b), afundamento(pontosDeB, b, a));
  return { profundidade, comprimento, segmentos, ...(ondeMaior ? { onde: { ponto: ondeMaior.ponto, dentroDe: ondeMaior.dentroDe } } : {}) };
}
