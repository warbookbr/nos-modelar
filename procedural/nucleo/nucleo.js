/* nucleo.js — implementação única da OFICINA procedural (passo 1). Executa a lista de
   PASSOS de uma peça-objeto e devolve o objeto pronto pro visor. Duas camadas
   nítidas (docs/oficina.md "Onde o código mora"): o NÚCLEO neutro monta
   vértices únicos numerados + faces apontando pra ids + atributos por face, e
   devolve NÚMEROS; o ADAPTADOR v3 converte esse neutro nos triângulos soltos do
   motor (8 floats/vértice, cor por face via textura-amostra + UV). SEM
   interface. Determinístico: mesma lista -> mesmo objeto, sempre. A numeração
   de identidade depende só da POSIÇÃO do passo (bloco de BLOCO ids por índice).
   Com `lados` numérico, mudar `raio` não renumera; mudar `lados` (TOPO)
   renumera e os passos pendurados viram órfãos que GRITAM, nunca corrompem.
   O modo explícito `lados:{desvio}` põe o raio na derivação da contagem: nele,
   mudar raio PODE renumerar, por contrato, para conservar a tolerância. */
import { conferirAuxiliares } from './animacao.js';
import { criarResolverNumerico, distanciaDeEdicao, ErroDeResolucao, nomesProximos } from './expressoes.js';
import { TIPO_MALHA_POLIGONAL, artefatoDaMalha, criarEstadoDeProcedencia, procedenciaCanonica, registrarProcedencia } from './artefatos.js';
import { criarRegistroOperacoes } from './registro.js';
import { copiarEstado, registroServeAMemoria } from './memoria-de-execucao.js';
import { chavesDosPrefixos } from './planejador/chave-do-prefixo.js';
import { leiturasConferem, nomesDosMateriais, objetoQueAnota } from './planejador/leitura-do-contexto.js';
import { criarLeituraDoPasso } from './planejador/leitura-do-passo.js';
import { conferirLeituraDoPasso } from './planejador/leitura-declarada.js';
import { divergenciaDaImpressao } from './planejador/impressao-do-neutro.js';
import { essenciaisDaOperacao, recusasDeEssenciais, usoDaOperacao } from './uso-operacoes.js';
import { criarOperacoesSubdivisao, aplicarJuncaoDaSubdivisao } from './operacoes/subdivisao.js';
import { criarOperacoesFriso } from './operacoes/friso.js';
import { criarOperacoesPrimitivasBasicas } from './operacoes/primitivas-basicas.js';
import { criarOperacoesPrimitivasSuperficie } from './operacoes/primitivas-superficie.js';
import { criarOperacoesEdicaoDireta } from './operacoes/edicao-direta.js';
import { criarOperacoesGeradoresAvancados } from './operacoes/geradores-avancados.js';
import { criarOperacoesPerfis } from './operacoes/perfis.js';
import { criarOperacoesTransformacoes } from './operacoes/transformacoes.js';
import { criarOperacoesEstruturais } from './operacoes/estruturais.js';
import { criarOperacoesAtributos } from './operacoes/atributos.js';
import { criarOperacoesBooleanas } from './operacoes/booleanas.js';
import { criarOperacoesAberturaPorContorno } from './operacoes/abertura-por-contorno.js';
import { criarOperacoesDivisaoPorContorno } from './operacoes/divisao-por-contorno.js';
import { criarOperacoesCortarPorPlano } from './operacoes/cortar-por-plano.js';
import { comOsPedacosDaDivisao, ehPedacoDaDivisao, faceDeAntesDaDivisao, tirarDosPedacosDaDivisao } from './pedacos-da-divisao.js';
import { criarOperacoesLimparLascas } from './operacoes/limpar-lascas.js';
import { erroDaCargaDaManifold, manifoldCarregada } from './manifold.js';
import { lerOnde, resolverOnde } from './selecao-geometrica.js';
import earcut from 'earcut';

export const FORMATO = { v: 1, tipo: 'objeto' };

/* Largura do bloco de ids por passo. O passo de índice i possui os ids
   [i*BLOCO, i*BLOCO+BLOCO) — tanto no espaço de VÉRTICE quanto no de FACE (dois
   espaços independentes: pode existir vértice 12 e face 12 ao mesmo tempo). É
   isto que torna a numeração POSICIONAL: o passo 4 começa a numerar no mesmo
   lugar hoje ou daqui a um ano, e nenhum PARAM mexe nisso. Passo que precisa
   de mais de BLOCO ids continua na FAIXA ESTENDIDA dele (`idDoPasso`, logo
   abaixo), sem renumerar ninguém. */
export const BLOCO = 1000;

/* base posicional de um passo (vértice e face partem do mesmo número, espaços
   distintos). Primitivas podem trazer `id` no arquivo — é só o MESMO número,
   escrito à mão pra ficar legível; se divergir da posição, vira aviso (nunca
   uma segunda-verdade silenciosa). */
function baseDoPasso(i) { return i * BLOCO; }

/* FAIXA ESTENDIDA (plano "União de sólidos", 2026-09-29). Um passo que gera
   mais de BLOCO ids (uma união ou um arredondamento sobre superfície curva:
   o ombro de 48 lados pede perto de 1000 só na concordância) continua
   numerando no seu bloco até BLOCO-1 e, dali em diante, numa faixa própria,
   longe de todo bloco normal:

     id local k < BLOCO   ->  i·BLOCO + k                 (o de sempre)
     id local k ≥ BLOCO   ->  2^40 + i·2^20 + (k − BLOCO)

   A faixa também só depende da POSIÇÃO do passo e da ordem local, então a
   identidade continua posicional e determinística. Nenhum conteúdo salvo
   renumera: só usa a faixa quem antes gritava por estourar o bloco. Cabe em
   inteiro seguro (2^40 + 4096·2^20 < 2^53), com até 2^20 − BLOCO ids a mais
   por passo. Aumentar o BLOCO global foi medido e recusado: renumeraria toda
   peça de mais de um passo e mudaria 29 hashes congelados, entre eles as
   rodadas do acervo, que são evidência. */
export const BASE_ESTENDIDA = 2 ** 40;
export const FAIXA_ESTENDIDA = 2 ** 20;
export function idDoPasso(i, k) {
  if (!Number.isSafeInteger(k) || k < 0 || k >= BLOCO + FAIXA_ESTENDIDA) throw new RangeError(`id local ${k} fora do passo (máximo ${BLOCO + FAIXA_ESTENDIDA - 1})`);
  return k < BLOCO ? i * BLOCO + k : BASE_ESTENDIDA + i * FAIXA_ESTENDIDA + (k - BLOCO);
}

/* ----------------------------------------------------------------------------
   Vetores mínimos (puros, sem dependência do motor — o núcleo roda headless).
---------------------------------------------------------------------------- */
export function norm3(x, y, z) { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }

/* Flecha máxima entre um arco circular e cada corda de uma discretização
   uniforme. A forma `2R·sen²(phi/4n)` é a mesma lei de
   `R·(1-cos(phi/2n))`, mas não perde o desvio por cancelamento quando n cresce.
   `phi` é o arco total; no anel completo vale 2π. */
export function flechaDoArco(raio, phi, segmentos) {
  if (!(raio > 0) || !Number.isFinite(raio)) throw new RangeError('raio precisa ser finito e > 0');
  if (!(phi > 0) || !Number.isFinite(phi)) throw new RangeError('phi precisa ser finito e > 0');
  if (!Number.isSafeInteger(segmentos) || segmentos < 1) throw new RangeError('segmentos precisa ser inteiro >= 1');
  const s = Math.sin(phi / (4 * segmentos));
  return 2 * raio * s * s;
}
/* Menor número de cordas cuja flecha atende ao desvio. A forma fechada dá a
   estimativa; os dois laços vizinhos corrigem arredondamento exatamente na
   fronteira, evitando o `ceil` devolver L+1 quando o desvio veio da flecha de L. */
export function contagemPorDesvio(raio, phi, desvio, minimo = 1) {
  if (!(raio > 0) || !Number.isFinite(raio)) throw new RangeError('raio precisa ser finito e > 0');
  if (!(phi > 0) || !Number.isFinite(phi)) throw new RangeError('phi precisa ser finito e > 0');
  if (!(desvio > 0) || !Number.isFinite(desvio)) throw new RangeError('desvio precisa ser finito e > 0');
  if (!Number.isSafeInteger(minimo) || minimo < 1) throw new RangeError('minimo precisa ser inteiro >= 1');
  if (flechaDoArco(raio, phi, minimo) <= desvio) return minimo;

  const meioSeno = Math.sqrt(desvio / (2 * raio));
  const angulo = Math.asin(Math.min(1, meioSeno));
  if (!(angulo > 0)) return Infinity;
  let n = Math.ceil(phi / (4 * angulo));
  if (!Number.isSafeInteger(n)) return Infinity;
  n = Math.max(minimo, n);
  while (n > minimo && flechaDoArco(raio, phi, n - 1) <= desvio) n--;
  while (flechaDoArco(raio, phi, n) > desvio) {
    n++;
    if (!Number.isSafeInteger(n)) return Infinity;
  }
  return n;
}

export function flechaDoAnel(raio, lados) {
  return flechaDoArco(raio, 2 * Math.PI, lados);
}

export function ladosPorDesvio(raio, desvio) {
  return contagemPorDesvio(raio, 2 * Math.PI, desvio, 3);
}

/* `lados` conserva o número antigo ou aceita a frase `{desvio}`. Não grita por
   conta própria para poder ser usado antes de qualquer `addV`: devolve erro ao
   chamador, que o registra no passo e mantém a operação fail-closed. */
function resolverLados(st, valor, raio, padrao = 8) {
  const automatico = valor && typeof valor === 'object' && !Array.isArray(valor);
  if (!automatico) {
    /* O modo numérico conserva a severidade histórica: parâmetro ausente,
       valor não-finito ou tipo inválido lançam alto pelo resolver numérico. */
    const bruto = st.num(valor ?? padrao);
    return { lados: Math.max(3, Math.trunc(bruto)), derivado: false };
  }

  const chaves = Object.keys(valor);
  if (chaves.length !== 1 || chaves[0] !== 'desvio') return { erro: `lados aceita um número ou {desvio}; recebido ${JSON.stringify(valor)}` };
  if (!(raio > 0) || !Number.isFinite(raio)) return { erro: `lados:{desvio} exige raio finito e > 0; recebido ${raio}` };
  let desvio;
  try { desvio = st.num(valor.desvio); } catch (e) { return { erro: `desvio não resolve: ${String(e.message).replace(/^oficina: /, '')}` }; }
  if (!(desvio > 0) || !Number.isFinite(desvio)) return { erro: `desvio precisa ser finito e > 0; recebido ${desvio}` };
  const lados = ladosPorDesvio(raio, desvio);
  if (!Number.isSafeInteger(lados)) return { erro: `o desvio ${desvio} é pequeno demais para produzir uma contagem inteira segura no raio ${raio}` };
  return { lados, derivado: true, desvio };
}

/* eixo nominal -> índice de coordenada. UMA definição para `rotaciona`,
   `espelha` e `arranja`, que faziam a mesma comparação de três jeitos. */
function indiceDeAxi(eixo) { return eixo === 'x' ? 0 : eixo === 'y' ? 1 : eixo === 'z' ? 2 : -1; }

/* ROTAÇÃO right-handed em torno do eixo `ax`, ao redor de `pivo`, com o cosseno
   e o seno JÁ calculados (o chamador gira muitos pontos pelo mesmo ângulo).
   `p' = pivo + R_eixo(θ)·(p − pivo)` — a MESMA convenção das matrizes de
   animação `mRotX/mRotY/mRotZ` deste arquivo, e o FORMATO SALVO das ops
   `rotaciona` e `arranja`, que dividem esta função exatamente para não poderem
   divergir de sinal (o erro que a skill `criar-peca` já pagou uma vez):
     eixo x: y' = y·cosθ − z·senθ ;  z' = y·senθ + z·cosθ
     eixo y: x' = x·cosθ + z·senθ ;  z' = −x·senθ + z·cosθ
     eixo z: x' = x·cosθ − y·senθ ;  y' = x·senθ + y·cosθ */
function giraPonto(p, pivo, ax, c, s) {
  const dx = p[0] - pivo[0], dy = p[1] - pivo[1], dz = p[2] - pivo[2];
  let rx = dx, ry = dy, rz = dz;
  if (ax === 0) { ry = dy * c - dz * s; rz = dy * s + dz * c; }
  else if (ax === 1) { rx = dx * c + dz * s; rz = -dx * s + dz * c; }
  else { rx = dx * c - dy * s; ry = dx * s + dy * c; }
  return [pivo[0] + rx, pivo[1] + ry, pivo[2] + rz];
}

/* ---- POSE DE CRIAÇÃO (atrito A-4, otimização O-7) ----
   O atrito medido: nenhum gerador aceitava posição ou orientação, então toda
   primitiva que não morasse na origem custava um passo a mais, e toda peça de
   revolução fora do eixo Y custava DOIS — o trio criar + `rotaciona` +
   `transladar`. No acervo isso somava 128 dos 853 passos (15%), e 29% no freio
   e no drone: quase um passo de encanamento por primitiva criada.

   O custo não é só de tamanho. A posição ficava LONGE da forma (quem lê `cubo`
   não sabe onde ele está), o `origemId` virava obrigatório só para poder
   selecionar a primitiva de volta, e esquecer o passo de transporte deixava o
   corpo silenciosamente empilhado na origem.

   `em` é a translação e `eixo` é a direção do eixo de revolução. As duas são
   transformações rígidas aplicadas aos vértices que o passo criou, na ordem
   GIRA-DEPOIS-MOVE — exatamente o que a receita escrevia à mão:

     ['cilindro', {…}]                                        ['cilindro', {…,
     ['rotaciona', {eixo:'z', graus:-90, pivo:[0,0,0], sel}]  ≡    eixo: 'x',
     ['transladar', {d:[dx,dy,dz], sel}]                           em: [dx,dy,dz]}]

   `eixo:'x'` é −90° em torno de Z e `eixo:'z'` é +90° em torno de X: a mesma
   convenção que as peças já escreviam em helpers locais como `girarParaEixoX`,
   e a mesma `giraPonto` das ops `rotaciona` e `arranja`, para que os dois
   caminhos não possam divergir de sinal.

   Isto NÃO é um `alinhar` relacional (O-8): não encosta, não mede vizinho e não
   resolve pivô por seleção. É o atalho barato do caso comum, e continua sendo
   possível escrever os passos separados quando o pivô não é a origem. */
const GERADORES_COLOCAVEIS = new Set(['cubo', 'cilindro', 'esfera', 'cone', 'plano', 'chamferBox', 'lathe', 'extrusao']);
/* Só faz sentido escolher eixo onde existe eixo: `cubo`, `plano`, `esfera` e
   `chamferBox` não são gerados por revolução, e aceitar `eixo` neles seria
   prometer uma orientação que a forma não tem. */
const GERADORES_COM_EIXO = new Set(['cilindro', 'cone', 'lathe', 'extrusao']);
const GIRO_DO_EIXO = { x: { ax: 2, graus: -90 }, y: null, z: { ax: 0, graus: 90 } };

/* devolve null (nada a fazer), undefined (inválida, já gritou) ou a pose. */
function lerPoseDeCriacao(st, i, op, a) {
  /* `eixo` é palavra ANTIGA de `rotaciona` e de `arranja`, onde significa o eixo
     do GIRO. Aqui ela só vira pose quando o gerador é de revolução; em qualquer
     outra op o nome continua pertencendo a quem já o usava, e por isso a saída
     rápida testa `op` antes de olhar para o valor. */
  const ehPose = a.em != null || (a.eixo != null && GERADORES_COLOCAVEIS.has(op));
  if (!ehPose) return null;
  if (a.em != null && !GERADORES_COLOCAVEIS.has(op)) {
    grita(st, i, op, 'em', `em posiciona a forma no momento em que ela nasce e só existe nos geradores (${[...GERADORES_COLOCAVEIS].sort().join(', ')}); '${op}' já recebe as coordenadas de onde trabalha`);
    return undefined;
  }
  if (a.eixo != null && GERADORES_COLOCAVEIS.has(op) && !GERADORES_COM_EIXO.has(op)) {
    grita(st, i, op, 'eixo', `'${op}' não é gerado por revolução, então não tem eixo para escolher; use em para posicionar e rotaciona para orientar`);
    return undefined;
  }
  let d = null;
  if (a.em != null) {
    /* aceita ponto nomeado: `em` é um ponto como qualquer outro, e recusar o
       nome aqui obrigaria a peça a escrever três componentes só neste campo. */
    if (typeof a.em !== 'string' && (!Array.isArray(a.em) || a.em.length !== 3)) {
      grita(st, i, op, 'em', `em precisa ser [x,y,z] (3 elementos) ou o nome de um ponto declarado; recebido ${JSON.stringify(a.em)}`);
      return undefined;
    }
    /* Sem conferência de finitude aqui, e isso é escolha: `st.vec` LANÇA em
       valor não-finito, pela mesma rede central que protege `larg`, `raio` e o
       `d` do `transladar`. Um segundo teste depois dela nunca dispararia, e
       validação inalcançável é promessa que ninguém pode cobrar. */
    d = st.vec(a.em);
  }
  let giro = null;
  if (a.eixo != null && GERADORES_COM_EIXO.has(op)) {
    if (!Object.hasOwn(GIRO_DO_EIXO, a.eixo)) {
      grita(st, i, op, 'eixo', `eixo aceita 'x', 'y' ou 'z' (a direção do eixo de revolução da forma; 'y' é como ela já nasce); recebido ${JSON.stringify(a.eixo)}`);
      return undefined;
    }
    giro = GIRO_DO_EIXO[a.eixo];
  }
  return (d || giro) ? { d, giro } : null;
}

function aplicarPoseDeCriacao(st, antes, { d, giro }) {
  const c = giro ? Math.cos((giro.graus * Math.PI) / 180) : 1;
  const s = giro ? Math.sin((giro.graus * Math.PI) / 180) : 0;
  for (const [id, p] of st.V) {
    if (antes.has(id)) continue;             // vértice de passo anterior não se mexe
    const girado = giro ? giraPonto(p, [0, 0, 0], giro.ax, c, s) : p;
    st.V.set(id, d ? [girado[0] + d[0], girado[1] + d[1], girado[2] + d[2]] : girado);
  }
}

/* Portas de montagem vivem nas coordenadas da geometria que lhes deu origem.
   Quando `espelha` ou `arranja` cria essa geometria, a interface declarada no
   original precisa acompanhá-la — e não ficar plausível, mas parada, no lugar
   antigo. Não guardamos matriz nem id runtime: só a transformação explícita do
   próprio passo estrutural, resolvida de novo a cada replay. */
function normalizarVetorDaInterface(v) {
  const tamanho = Math.hypot(...v);
  return v.map((n) => {
    const normalizado = n / tamanho;
    return Math.abs(normalizado) < 1e-15 ? 0 : normalizado;
  });
}

function transformarInterfaceDaPorta(interfaceResolvida, transformacoes) {
  if (interfaceResolvida === undefined || !transformacoes.length) return interfaceResolvida;
  let centro = interfaceResolvida.centro?.slice();
  let eixo = interfaceResolvida.eixo?.slice();
  let ponto = interfaceResolvida.ponto?.slice();
  let normal = interfaceResolvida.normal?.slice();
  let referencia = interfaceResolvida.referencia?.slice();
  let centros = Array.isArray(interfaceResolvida.centros)
    ? interfaceResolvida.centros.map((c) => c.slice())
    : undefined;
  let mao = 'direta';

  for (const transformacao of transformacoes) {
    if (transformacao.tipo === 'espelho') {
      if (centro) centro[transformacao.eixo] = 2 * transformacao.pos - centro[transformacao.eixo];
      if (ponto) ponto[transformacao.eixo] = 2 * transformacao.pos - ponto[transformacao.eixo];
      if (eixo) eixo[transformacao.eixo] = -eixo[transformacao.eixo];
      if (normal) normal[transformacao.eixo] = -normal[transformacao.eixo];
      if (referencia) referencia[transformacao.eixo] = -referencia[transformacao.eixo];
      if (centros) {
        for (const c of centros) {
          c[transformacao.eixo] = 2 * transformacao.pos - c[transformacao.eixo];
        }
      }
      mao = mao === 'direta' ? 'espelhada' : 'direta';
    } else if (transformacao.modo === 'radial') {
      const rad = (transformacao.graus * Math.PI) / 180;
      const c = Math.cos(rad), s = Math.sin(rad);
      if (centro) centro = giraPonto(centro, transformacao.pivo, transformacao.eixo, c, s);
      if (ponto) ponto = giraPonto(ponto, transformacao.pivo, transformacao.eixo, c, s);
      if (eixo) eixo = giraPonto(eixo, [0, 0, 0], transformacao.eixo, c, s);
      if (normal) normal = giraPonto(normal, [0, 0, 0], transformacao.eixo, c, s);
      if (referencia) referencia = giraPonto(referencia, [0, 0, 0], transformacao.eixo, c, s);
      if (centros) {
        centros = centros.map((pt) => giraPonto(pt, transformacao.pivo, transformacao.eixo, c, s));
      }
    } else {
      if (centro) centro = centro.map((n, indice) => n + transformacao.d[indice]);
      if (ponto) ponto = ponto.map((n, indice) => n + transformacao.d[indice]);
      if (centros) {
        centros = centros.map((pt) => pt.map((n, indice) => n + transformacao.d[indice]));
      }
    }
  }

  const limpa = (v) => v.map((n) => (Math.abs(n) < 1e-15 ? 0 : n));
  const saida = { ...interfaceResolvida };
  if (centro) saida.centro = limpa(centro);
  if (ponto) saida.ponto = limpa(ponto);
  if (eixo) saida.eixo = normalizarVetorDaInterface(eixo);
  if (normal) saida.normal = normalizarVetorDaInterface(normal);
  if (referencia !== undefined) saida.referencia = normalizarVetorDaInterface(referencia);
  if (centros) saida.centros = centros.map(limpa);
  if (saida.plano) {
    saida.plano = {
      ponto: saida.ponto ?? saida.centro,
      normal: saida.normal ?? saida.eixo,
    };
  }
  if (mao !== 'direta') saida.mao = mao;
  return saida;
}

function registroDaOrigem(st, origem) {
  const registros = st.origens.get(origem.id) ?? [];
  return registros.length === 1 && registros[0].op === origem.op ? registros[0] : null;
}

/* A porta pode citar uma cópia de outra cópia. A sequência abaixo segue a
   cadeia declarada (fonte -> derivação), em vez de tentar reconstruir posição
   por ids de face, ordem de passos ou ordem de arrays. `arranja` só serve de
   interface quando `copia` resolve UMA cópia; a coleção inteira não tem um
   único quadro a publicar. */
function transformacoesDaOrigemDaPorta(st, origem) {
  if (origem.op !== 'espelha' && origem.op !== 'arranja') return { transformacoes: [] };
  const registro = registroDaOrigem(st, origem);
  if (!registro) return { erro: `origem ${origem.op}:${origem.id} não tem registro estrutural único` };
  const fonte = transformacoesDaOrigemDaPorta(st, origem.de);
  if (fonte.erro) return fonte;
  if (origem.op === 'espelha') {
    return { transformacoes: [...fonte.transformacoes, registro.transformacao] };
  }
  if (!eixoDeIndiceUnico(origem.copia)) {
    return { erro: `interface sob arranja:${origem.id} exige copia única (inteiro, PARAM, expressão, 'primeira' ou 'ultima'); coleção ou filtro publicam mais de um quadro` };
  }
  const indice = indiceDeEixo(st, origem.copia, registro.copias.length);
  if (indice.erro || indice.idx >= registro.copias.length) {
    return { erro: indice.erro ?? `copia ${textoDeEixo(origem.copia, indice.idx)} fora do limite da origem arranja:${origem.id}` };
  }
  const transformacao = registro.transformacao.modo === 'radial'
    ? { ...registro.transformacao, graus: (indice.idx + 1) * registro.transformacao.passoGraus }
    : { ...registro.transformacao, d: registro.transformacao.d.map((n) => n * (indice.idx + 1)) };
  return { transformacoes: [...fonte.transformacoes, transformacao] };
}

/* produto vetorial a×b — puro, usado só pela op `loft` (frame de transporte
   paralelo, mais abaixo). */
function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

/* Normal de um polígono (n-gon) por Newell — robusto pra face de 3+ cantos e
   independente da triangulação. */
export function normalDaFace(V, vs) {
  let nx = 0, ny = 0, nz = 0;
  for (let k = 0; k < vs.length; k++) {
    const c = V.get(vs[k]), n = V.get(vs[(k + 1) % vs.length]);
    if (!c || !n) return [0, 1, 0];
    nx += (c[1] - n[1]) * (c[2] + n[2]);
    ny += (c[2] - n[2]) * (c[0] + n[0]);
    nz += (c[0] - n[0]) * (c[1] + n[1]);
  }
  return norm3(nx, ny, nz);
}

/* ruído de valor 3D determinístico com SEMENTE — usado só pela op `displace` (P8c do
   playground). `hash3` é um hash barato baseado em seno (mesma classe de determinismo
   que sin/cos já usado em lathe/cilindro/esfera: mesmo motor JS, mesma entrada, mesma
   saída sempre — não pretende ser aleatório de verdade, só parecer). `ruido3` amostra
   os 8 cantos do RETICULADO que envolve o ponto e interpola por smoothstep (suave, sem
   quina em cada célula do reticulado) — é "value noise" clássico, devolve sempre
   [0,1). FORMATO SALVO (docs/nos-herdado/playground.md regra 4): a fórmula em si é o que faz o
   `displace` de uma peça salva reproduzir o mesmo relevo sempre — mudar hash3/ruido3
   reformaria toda peça que usa `displace`, como renumerar mudaria a malha. */
function hash3(x, y, z, seed) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 269.5) * 43758.5453123; return s - Math.floor(s); }
function ruido3(x, y, z, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);   // smoothstep — suaviza a transição entre células
  const c000 = hash3(xi, yi, zi, seed), c100 = hash3(xi + 1, yi, zi, seed);
  const c010 = hash3(xi, yi + 1, zi, seed), c110 = hash3(xi + 1, yi + 1, zi, seed);
  const c001 = hash3(xi, yi, zi + 1, seed), c101 = hash3(xi + 1, yi, zi + 1, seed);
  const c011 = hash3(xi, yi + 1, zi + 1, seed), c111 = hash3(xi + 1, yi + 1, zi + 1, seed);
  const x00 = c000 + (c100 - c000) * u, x10 = c010 + (c110 - c010) * u;
  const x01 = c001 + (c101 - c001) * u, x11 = c011 + (c111 - c011) * u;
  const y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}

/* colapsa cantos repetidos consecutivos (inclusive no fecho do ciclo) — o que
   a mescla deixa pra trás quando dois cantos de uma face viram o mesmo id. */
function colapsaCiclo(vs) {
  const out = [];
  for (let k = 0; k < vs.length; k++) if (vs[k] !== vs[(k + 1) % vs.length]) out.push(vs[k]);
  return out;
}
function distintos(vs) { return new Set(vs).size; }

/* ----------------------------------------------------------------------------
   ESQUELETO (passo 14a) — deformação suave (linear blend skinning). Declarável
   em CÓDIGO (a UI é o 14b): `ESQUELETO = { ossos: [ { nome, pai?, pivo? } ] }`.
   `pai` = nome do osso-pai (hierarquia; raiz sem pai). `pivo` = a cabeça do osso
   no espaço do modelo (passa por `vec`, então pode citar PARAM); default [0,0,0].
   O bind (repouso) é a IDENTIDADE no pivô -> bindGlobal(osso) = T(pivo). Aqui só
   se RESOLVE e VALIDA: pai existe, sem ciclo, dentro do teto. Erro estrutural
   GRITA ALTO (throw) — cedo, como a guarda de overflow do cilindro (D3) e o canal
   desconhecido do 13a; nunca vira segunda-verdade silenciosa. (Referência a osso
   inexistente pela op `pesar` é ÓRFÃO, não throw — grita sem corromper a malha.) */
const TETO_OSSOS = 32;    // teto de ossos por peça: 32 × mat4 = 128 vec4 de uniforme no VS skinado (folga sob o mínimo 256 do WebGL2). Exceder GRITA.
export const N_INFLU = 4;        // TOP-N influências por vértice (padrão 4; menos serve pro low-poly, os slots sobrando ficam peso 0)
function resolverEsqueleto(ESQUELETO, vec) {
  const ossos = (ESQUELETO.ossos || []).map((o) => ({
    nome: o.nome,
    pai: o.pai != null ? o.pai : null,
    pivo: o.pivo != null ? vec(o.pivo) : [0, 0, 0],   // dimensional (pode citar PARAM), como os outros pontos
    ...(o.auxiliar != null ? { auxiliar: o.auxiliar } : {}),
  }));
  if (ossos.length > TETO_OSSOS) throw new Error(`oficina: esqueleto com ${ossos.length} ossos excede o teto de ${TETO_OSSOS} (limite de uniformes do VS skinado)`);
  const nomes = new Set();
  for (const o of ossos) { if (nomes.has(o.nome)) throw new Error(`oficina: osso duplicado '${o.nome}' no ESQUELETO`); nomes.add(o.nome); }
  const idx = new Map(ossos.map((o, i) => [o.nome, i]));
  for (const o of ossos) if (o.pai != null && !idx.has(o.pai)) throw new Error(`oficina: osso '${o.nome}' tem pai '${o.pai}' que não existe no ESQUELETO`);
  // ciclo: subir a cadeia de pais de cada osso; revisitar => ciclo (grita alto)
  for (const raiz of ossos) {
    const visto = new Set();
    let cur = raiz;
    while (cur.pai != null) {
      if (visto.has(cur.nome)) throw new Error(`oficina: ciclo de pai no esqueleto (osso '${raiz.nome}')`);
      visto.add(cur.nome);
      cur = ossos[idx.get(cur.pai)];
    }
  }
  conferirAuxiliares(ossos);
  /* `par`: o osso do outro lado, que o `espelha` em x usa para trocar o peso; vale nas duas direções */
  const par = new Map();
  for (const o of ESQUELETO.ossos || []) {
    if (o.par == null) continue;
    if (!idx.has(o.par)) throw new Error(`oficina: osso '${o.nome}' tem par '${o.par}' que não existe no ESQUELETO`);
    for (const [a, b] of [[o.nome, o.par], [o.par, o.nome]]) {
      if (par.has(a) && par.get(a) !== b) throw new Error(`oficina: osso '${a}' com dois pares no ESQUELETO ('${par.get(a)}' e '${b}')`);
      par.set(a, b);
    }
  }
  /* `cadeias` e `apoios` seguem como declarados: é contra eles que o clipe é conferido */
  const { id, cadeias, apoios } = ESQUELETO;
  return { ossos, idx, par, ...(id != null ? { id } : {}), ...(cadeias ? { cadeias } : {}), ...(apoios ? { apoios } : {}) };
}

/* ----------------------------------------------------------------------------
   VOCABULÁRIO de operações. Cada uma recebe (st, args, i) e muta o estado
   neutro. Toda referência a um id inexistente é registrada em `orfaos` e o
   passo é PULADO — grita, nunca corrompe (lei do envelope). Passo 1 traz só o
   suficiente pra provar o modelo e as partes difíceis; as ~20 da tabela do doc
   entram depois, cada uma como mais uma entrada aqui.
---------------------------------------------------------------------------- */
function Face(id, vs) { return { id, vs, cor: null, material: null, parte: null, liso: false, solido: false, tinta: [] }; }

function addV(st, id, pos) {
  if (st.V.has(id)) throw new Error(`oficina: colisão de id de vértice ${id} (bloco pequeno? passo mal-formado?)`);
  st.V.set(id, pos);
  st.novosV?.push(id);
}
function addF(st, id, vs) {
  if (st.F.has(id)) throw new Error(`oficina: colisão de id de face ${id}`);
  st.F.set(id, Face(id, vs));
  st.novosF?.push(id);
}
function grita(st, i, op, ref, motivo) { st.orfaos.push({ passo: i, op, ref, motivo }); }

/**
 * Argumento fora do contrato da operação GRITA, e o passo não roda.
 *
 * POR QUE ISTO EXISTE (achado modelando a bicicleta): `['transladar', { por:
 * [1,0,0], sel }]` transladava por ZERO. Sem erro, sem órfão, sem uma linha —
 * `a.d` chegava `undefined`, virava `[0,0,0]`, e a peça saía no lugar errado
 * com todas as medidas verdes. Régua que mede a peça errada em silêncio é pior
 * do que não medir, e é exatamente a lei que `tools/modelar/argumentos.mjs`
 * aplica nas CLIs: bandeira desconhecida FALHA com diagnóstico, nunca vira
 * no-op silencioso. A lei não alcançava argumento de passo.
 *
 * A tabela de campos aceitos já existia em `uso-operacoes.js` e já era
 * importada aqui — faltava conferi-la. Levantamento antes de ligar: 593 passos
 * nas 15 receitas do acervo, ZERO chaves fora do contrato, então nenhuma peça
 * muda de geometria por causa desta porta.
 *
 * O passo é abortado, não corrigido: pedir o que a operação não entende deixa
 * a intenção ambígua, e adivinhar seria a segunda-verdade silenciosa de novo.
 */
function argumentoDesconhecido(st, i, op, args, registrada = null) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return false;
  /* O contrato é o do registro: extensão nativa com `uso` no manifesto responde pelo schema dela. */
  const propriedades = (registrada?.uso ?? usoDaOperacao(op))?.schemaArgumentos?.properties;
  /* Operação sem contrato publicado (extensão registrada em tempo de execução sem `uso`)
     continua aceitando o que quiser: recusar ali seria inventar um contrato. */
  if (!propriedades) return false;
  const aceitos = Object.keys(propriedades);
  let gritou = false;
  for (const chave of Object.keys(args)) {
    if (aceitos.includes(chave)) continue;
    /* `em` e `eixo` sao lidos pelo DESPACHO, nao pela operacao, e ja tem recusa
       propria com mensagem melhor — `em` fora de um gerador explica o que `em`
       faz e por que ali nao cabe. Gritar antes trocaria uma mensagem que ensina
       por uma lista de chaves. */
    if (chave === 'em' || chave === 'eixo') continue;
    let melhor = null;
    for (const candidato of aceitos) {
      const d = distanciaDeEdicao(chave, candidato);
      if (d <= 2 && (melhor === null || d < melhor.d)) melhor = { candidato, d };
    }
    const dica = melhor ? ` Você quis dizer '${melhor.candidato}'?` : '';
    grita(st, i, op, chave, `argumento desconhecido '${chave}'.${dica} '${op}' aceita: ${aceitos.join(', ')}`);
    gritou = true;
  }
  return gritou;
}
/**
 * Argumento numérico que VEM com valor não positivo GRITA, e o passo não roda: `cilindro` com raio -1 gerava malha invertida
 * sem uma linha. A ausência não é recusada, porque as primitivas têm padrão travado em teste. A tabela é a de
 * `uso-operacoes.js` e só vale para a operação nativa do núcleo: operação trocada no registro responde pelo contrato dela.
 */
function argumentosEssenciais(st, i, op, args, registrada) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return false;
  if (registrada.executar !== OPS[registrada.nome]) return false;
  const contrato = essenciaisDaOperacao(registrada.nome);
  if (!contrato) return false;
  const recusas = comPassoNoErro(i, op, args, () => recusasDeEssenciais(op, args, contrato, st.num, i));
  for (const { campo, motivo } of recusas) grita(st, i, op, campo, motivo);
  return recusas.length > 0;
}

/** O caminho (`raio`, `secoes[1].raio`) do primeiro valor de `args` que satisfaz `serve`, ou null. */
function caminhoDoArgumento(args, serve, caminho = '') {
  if (serve(args)) return caminho || null;
  if (Array.isArray(args)) {
    for (let k = 0; k < args.length; k++) { const achado = caminhoDoArgumento(args[k], serve, `${caminho}[${k}]`); if (achado) return achado; }
  } else if (args && typeof args === 'object') {
    for (const [k, v] of Object.entries(args)) { const achado = caminhoDoArgumento(v, serve, caminho ? `${caminho}.${k}` : k); if (achado) return achado; }
  }
  return null;
}

/**
 * Roda `corpo` e, se o resolvedor numérico lançar, relança o erro com o passo, a operação e a chave do argumento que o
 * causou. O resolvedor não sabe de passo: `oficina: parâmetro 'x' não existe em PARAMS/TOPO` deixava quem escreve a receita
 * procurando o texto por todos os passos. A mensagem original continua dentro da nova.
 */
function comPassoNoErro(i, op, args, corpo) {
  try { return corpo(); } catch (erro) {
    if (!(erro instanceof ErroDeResolucao)) throw erro;
    const cita = (v) => (typeof v === 'string' && (erro.tipo === 'nome' ? new RegExp(`(^|[^A-Za-z0-9_])${erro.nome}([^A-Za-z0-9_]|$)`).test(v) : false));
    let chave = null;
    if (erro.tipo === 'nome') chave = caminhoDoArgumento(args, cita);
    else if (erro.tipo === 'valor' && erro.valor !== undefined) chave = caminhoDoArgumento(args, (v) => Object.is(v, erro.valor));
    else if (erro.tipo === 'valor' && args && typeof args === 'object') chave = Object.keys(args).find((k) => args[k] === undefined) ?? null;
    const onde = `passo ${i} (${op})${chave ? `, argumento '${chave}'` : ''}`;
    const ausente = erro.tipo === 'valor' && erro.valor === undefined && !chave ? `; um argumento numérico de '${op}' ficou sem valor, confira a ortografia das chaves e se nenhuma falta` : '';
    const novo = new Error(`${erro.message.replace(/^oficina: /, `oficina: ${onde}: `)}${ausente}`, { cause: erro });
    Object.assign(novo, { passo: i, op, chave });
    throw novo;
  }
}

/* Contexto da extensão nativa. Toda extensão escreve só no que emite (vértices e faces locais do bloco do passo,
   publicados juntos no fim). A extensão cujo manifesto declara malha em `artefatos.entra` recebe também a LEITURA de um
   sólido: `selecionar` copia vértices e faces de uma seleção (a mesma gramática de `sel` das operações do núcleo, nunca
   id numérico) e nada além disso é visível. Com ela vêm três pedidos, todos conferidos antes de qualquer escrita:
   `vertice` e `face` devolvem uma referência a vértice ou face JÁ lida, para a nova face citá-la sem copiá-la;
   `consumirFace` tira da malha, na publicação, uma face lida (ela entra em `consumidas`, como no `furo` e nas booleanas,
   e o vértice que nenhuma face usa mais sai); `declararOrigem` publica a origem estrutural do resultado. Face emitida
   pode herdar cor, material, parte, liso e sólido de uma face lida (`herda`). O vértice emitido pode levar `pesos`, pares
   [osso, peso], conferidos sempre: valem como um `pesar` do mesmo passo, e na peça sem ESQUELETO saem descartados, com aviso.
   A face emitida pode levar `uv`, um [u, v] de 0 a 1 por canto, com v para baixo: o lugar dela na imagem de cor do material. */
function contextoNativo(st, i, { leitura = false, op = null } = {}) {
  const vertices = new Map(), faces = new Map();
  const lidosV = new Map(), lidasF = new Map(), herancas = new Map(), consumir = new Set(), pesados = new Map(), coordenadas = new Map();
  let origem = null, pesosSemOsso = 0;
  /* ids do bloco do passo e, dali em diante, a faixa estendida (`idDoPasso`): extensão que emite mais de BLOCO vértices ou faces continua posicional */
  const local = (id, tipo) => { if (!Number.isSafeInteger(id) || id < 0 || id >= BLOCO + FAIXA_ESTENDIDA) throw new Error(`${tipo} local precisa ser inteiro entre 0 e ${BLOCO + FAIXA_ESTENDIDA - 1}`); return id; };
  const refExistente = (v) => v !== null && typeof v === 'object' && Object.hasOwn(v, 'existente');
  const chaveV = (v) => (refExistente(v) ? `e${v.existente}` : `l${v}`);
  const ok = (v) => (refExistente(v) ? lidosV.has(v.existente) : vertices.has(v));
  const contexto = {
    numero: (valor) => st.num(valor), vetor: (valor) => st.vec(valor),
    limiteDeIds: BLOCO,
    /* a extensão que mediu a malha para um esqueleto recusa outro: os ossos dela, em metro, no mesmo lugar e com o mesmo auxiliar. Sem ESQUELETO, nada a conferir */
    conferirEsqueleto(ossos) {
      if (!st.esqueleto) return; const tem = new Map(st.esqueleto.ossos.map((o) => [o.nome, o]));
      for (const o of ossos) {
        const e = tem.get(o.nome); if (!e) throw new Error(`o ESQUELETO da peça não tem o osso '${o.nome}'`);
        if (e.pai !== (o.pai ?? null) || e.pivo.some((x, k) => Math.abs(x - o.pivo[k]) > 1e-6)) throw new Error(`o osso '${o.nome}' do ESQUELETO está em ${e.pivo.join(' ')}, filho de '${e.pai}', e a malha foi feita para ${o.pivo.join(' ')}, filho de '${o.pai ?? null}'`);
        if (JSON.stringify(e.auxiliar ?? null) !== JSON.stringify(o.auxiliar ?? null)) throw new Error(`o osso '${o.nome}' do ESQUELETO tem outro 'auxiliar' que o da malha`);
      }
    },
    /* os grupos com nome livre da extensão que não tem contrato próprio: citam-se por { op: 'gruposDaExtensao', id, grupo } */
    declararGrupos(origemId, grupos) { contexto.declararOrigem(origemId, grupos); origem.op = 'gruposDaExtensao'; },
    declararOrigem(origemId, grupos) {
      if (origem) throw new Error('a origem do passo já foi declarada');
      if (!Number.isSafeInteger(origemId) || origemId < 0) throw new Error('origemId precisa ser inteiro não-negativo');
      const declaracoes = st.declaracoesOrigem.get(origemId) ?? [];
      if (declaracoes.length > 1) throw new Error(textoDeclaracoes(origemId, declaracoes));
      if (!grupos || typeof grupos !== 'object' || !Array.isArray(grupos.faces)) throw new Error('a origem exige o grupo `faces`');
      for (const lista of Object.values(grupos)) for (const f of lista) if (!(refExistente(f) ? lidasF.has(f.existente) : faces.has(f))) throw new Error(`a origem cita a face ${refExistente(f) ? f.existente : f}, que não é desta extensão`);
      origem = { id: origemId, grupos };
    },
    emitirVertice(id, ponto, { pesos = null } = {}) {
      id = local(id, 'vértice'); if (vertices.has(id)) throw new Error(`vértice local ${id} duplicado`);
      if (pesos != null) {
        if (typeof pesos === 'string' || typeof pesos[Symbol.iterator] !== 'function') throw new Error(`os pesos do vértice local ${id} precisam ser pares [osso, peso]`);
        const m = new Map();
        for (const par of pesos) {
          if (!Array.isArray(par) || par.length !== 2 || typeof par[0] !== 'string' || !par[0]) throw new Error(`os pesos do vértice local ${id} precisam ser pares [osso, peso], e veio ${JSON.stringify(par)}`);
          const [osso, peso] = par;
          if (st.ossoSet && !st.ossoSet.has(osso)) throw new Error(`o vértice local ${id} pesa no osso '${osso}', que não existe em ESQUELETO`);
          if (!Number.isFinite(peso) || peso <= 0) throw new Error(`o vértice local ${id} tem peso ${peso} no osso '${osso}'; o peso é um número maior que zero`);
          m.set(osso, (m.get(osso) ?? 0) + peso);
        }
        if (!m.size) throw new Error(`o vértice local ${id} veio com a lista de pesos vazia; dê ao menos um par [osso, peso]`);
        if (st.ossoSet) pesados.set(id, m); else pesosSemOsso += 1;
      }
      vertices.set(id, st.vec(ponto));
    },
    emitirFace(id, vs, opcoes = {}) {
      id = local(id, 'face');
      if (faces.has(id) || !Array.isArray(vs) || vs.length < 3 || new Set(vs.map(chaveV)).size !== vs.length || vs.some((v) => !ok(v))) throw new Error(`face local ${id} inválida`);
      if (opcoes.herda != null && !lidasF.has(opcoes.herda)) throw new Error(`face local ${id} herda de uma face que a extensão não leu`);
      const { uv = null } = opcoes;
      if (uv === null && opcoes.herda != null && st.F.get(opcoes.herda)?.uv) throw new Error(`face local ${id} herda da face ${opcoes.herda}, que tem coordenada de imagem, e veio sem a dela`);
      if (uv !== null) {
        if (!Array.isArray(uv) || uv.length !== vs.length) throw new Error(`face local ${id}: \`uv\` precisa de um [u, v] por canto (${vs.length}), e veio ${Array.isArray(uv) ? uv.length : typeof uv}`);
        const ruim = uv.find((c) => !Array.isArray(c) || c.length !== 2 || c.some((x) => !Number.isFinite(x) || x < 0 || x > 1));
        if (ruim !== undefined) throw new Error(`face local ${id}: a coordenada de imagem é [u, v] de 0 a 1, e veio ${JSON.stringify(ruim)}`);
        coordenadas.set(id, uv.map((c) => [c[0], c[1]]));
      }
      faces.set(id, vs.slice());
      if (opcoes.herda != null) herancas.set(id, opcoes.herda);
    },
    publicar() {
      const gv = (v) => (refExistente(v) ? v.existente : idDoPasso(i, v));
      for (const [id, ponto] of vertices) addV(st, idDoPasso(i, id), ponto);
      for (const [id, pesos] of pesados) st.pesos.set(idDoPasso(i, id), pesos);
      if (pesosSemOsso) st.avisos.push({ passo: i, op, ref: 'pesosSemEsqueleto', vertices: pesosSemOsso, texto: `os pesos de ${pesosSemOsso} vértices foram descartados, porque a peça não declara ESQUELETO` });
      for (const [id, vs] of faces) {
        addF(st, idDoPasso(i, id), vs.map(gv));
        /* a coordenada fica por id de vértice: virar a face ou mover o vértice não a troca de canto */
        if (coordenadas.has(id)) { st.temCoordenada = true; st.F.get(idDoPasso(i, id)).uv = Object.fromEntries(coordenadas.get(id).map((c, k) => [gv(vs[k]), c])); }
        const de = herancas.get(id);
        if (de != null && st.F.has(de)) {
          const f = st.F.get(idDoPasso(i, id)), o = st.F.get(de);
          f.cor = o.cor; f.material = o.material; f.parte = o.parte; f.liso = o.liso; f.solido = o.solido;
          if (st.parteAtribuidaEm?.has(de)) st.parteAtribuidaEm.set(idDoPasso(i, id), st.parteAtribuidaEm.get(de));
        }
      }
      if (consumir.size) {
        const afetados = new Set();
        for (const fid of [...consumir].sort((a, b) => a - b)) { for (const v of st.F.get(fid).vs) afetados.add(v); st.F.delete(fid); st.consumidas.set(fid, { passo: i, op }); }
        const usados = new Set();
        for (const f of st.F.values()) for (const v of f.vs) usados.add(v);
        for (const v of afetados) if (!usados.has(v)) st.V.delete(v);
      }
      if (origem) {
        const global = (f) => (refExistente(f) ? f.existente : idDoPasso(i, f));
        const grupos = Object.fromEntries(Object.entries(origem.grupos).map(([nome, lista]) => [nome, lista.map(global).filter((f) => st.F.has(f)).sort((a, b) => a - b)]));
        registraOrigem(st, i, origem.op ?? op, origem.id, { ...grupos, passo: i });
      }
    },
  };
  if (leitura) {
    Object.assign(contexto, {
      selecionar(sel, campo = 'sel') {
        const antes = st.orfaos.length;
        const r = resolverSelecao(st, sel, op, i);
        if (st.orfaos.length > antes) throw new Error(`${campo}: ${st.orfaos.splice(antes).map((o) => o.motivo).join('; ')}`);
        const fs = [...r.faces].sort((a, b) => a - b);
        if (!fs.length) throw new Error(`${campo}: a seleção não tem face nenhuma`);
        const vs = [...new Set(fs.flatMap((f) => st.F.get(f).vs))].sort((a, b) => a - b);
        for (const v of vs) lidosV.set(v, true);
        for (const f of fs) lidasF.set(f, true);
        return Object.freeze({
          vertices: vs.map((v) => [v, [...st.V.get(v)]]),
          faces: fs.map((f) => [f, [...st.F.get(f).vs]]),
        });
      },
      vertice(id) { if (!lidosV.has(id)) throw new Error(`vértice ${id} não foi lido pela extensão`); return Object.freeze({ existente: id }); },
      face(id) { if (!lidasF.has(id)) throw new Error(`face ${id} não foi lida pela extensão`); return Object.freeze({ existente: id }); },
      consumirFace(id) { if (!lidasF.has(id)) throw new Error(`face ${id} não foi lida pela extensão`); consumir.add(id); },
    });
  }
  return Object.freeze(contexto);
}

/* CONTRATO DE IDENTIDADE DE PARTE — a ÚNICA definição de "esta face tem nome".
   Existe porque a revisão da R2 achou TRÊS respostas diferentes para a mesma
   pergunta no mesmo arquivo: a guarda de reatribuição perguntava
   `f.parte != null`, o `neutroCanonico` perguntava `if (f.parte)` e a entrada
   (`a.nome`) não perguntava nada. Um nome falsy-mas-não-nulo (`''`) sumia do
   formato salvo E mesmo assim bloqueava a nomeação seguinte — a peça ficava com
   parte que o arquivo salvo não registra; e um nome não-string (`42`, `true`,
   `['a']`, ou AUSENTE) atravessava tudo até estourar na régua da bancada, ou
   pior, virava a chave literal `"undefined"` em `st.partes` — nomear como no-op
   silencioso, o que o CLAUDE.md proíbe.

   O contrato: nome de parte é STRING com pelo menos um caractere visível.
   `''` e `'   '` são a MESMA identidade vazia para um humano e nenhuma delas é
   citável de volta por `sel:{grupo}` sem armadilha, então as duas são recusadas
   na ENTRADA, com grito. Medido contra as 19 peças do repositório: os 60 nomes
   em uso são todos strings visíveis (`'disco'`, `'faixa-da-alias'`,
   `'palaTraseiroEsquerdoB'`), então o contrato é ADITIVO — nenhuma peça shipada
   muda de hash. Quem valida a entrada é a op `parte`; quem pergunta "tem nome?"
   depois (guarda, canon, adaptador, `sel.grupo`) usa `temNomeDeParte` — uma
   definição só, sem chance de as três discordarem de novo. */
function nomeDeParteInvalido(nome) {
  if (typeof nome !== 'string') return `precisa ser uma string (recebido ${JSON.stringify(nome) ?? String(nome)}, do tipo ${nome === null ? 'null' : typeof nome})`;
  if (nome.trim() === '') return `precisa ter pelo menos um caractere visível (recebido ${JSON.stringify(nome)})`;
  return null;
}
export function temNomeDeParte(nome) { return nomeDeParteInvalido(nome) === null; }

/* A geometria pode declarar filho antes de declarar o pai: a ordem dos passos
   descreve a fabricação, não a árvore conceitual. Por isso `parte.pai` só é
   aplicado depois de todos os passos. Se uma declaração não fecha, nenhuma
   hierarquia parcial é publicada — uma árvore incompleta é ambígua para quem
   vier depois, mesmo que a malha permaneça útil para diagnosticar o erro. */
function aplicarHierarquiaDasPartes(st) {
  const declaracoes = [...st.paisDasPartes.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  const invalidas = [];
  for (const [filho, declaracao] of declaracoes) {
    if (!st.partes[filho]) invalidas.push({ filho, ...declaracao, motivo: `parte '${filho}' não existe no fim da receita` });
    else if (!st.partes[declaracao.pai]) invalidas.push({ filho, ...declaracao, motivo: `pai '${declaracao.pai}' não existe no fim da receita` });
  }

  const pais = new Map(declaracoes.map(([filho, declaracao]) => [filho, declaracao.pai]));
  for (const [filho, declaracao] of declaracoes) {
    const vistos = new Set([filho]);
    let cursor = declaracao.pai;
    while (pais.has(cursor)) {
      if (vistos.has(cursor)) {
        invalidas.push({ filho, ...declaracao, motivo: `pai '${declaracao.pai}' cria ciclo de hierarquia` });
        break;
      }
      vistos.add(cursor);
      cursor = pais.get(cursor);
    }
  }
  if (invalidas.length) {
    for (const invalida of invalidas) grita(st, invalida.passo, 'parte', 'pai', invalida.motivo);
    return;
  }
  for (const [filho, declaracao] of declaracoes) st.partes[filho].pai = declaracao.pai;
}

/* Fase 2: a identidade é UMA só no objeto, independente do gerador. Cada
   contrato valida e resolve apenas sua coordenada local; o resolvedor comum
   nunca precisa saber qual gerador a publicou. */
const FACES_CUBO = new Set(['fundo', 'topo', 'tras', 'direita', 'frente', 'esquerda']);
function registraOrigem(st, i, op, origemId, contrato) {
  const registros = st.origens.get(origemId) ?? [];
  registros.push({ op, ...contrato });
  st.origens.set(origemId, registros);
}
/* Geradores cuja topologia não expõe uma grade ou faces nominais ainda assim
   precisam publicar UMA origem citável. `faces` é o contrato mínimo: não
   inventa nomes geométricos frágeis, mas torna cada face do resultado
   semanticamente pertencente à primitiva. */

/* ENDEREÇAMENTO DE FACE DO `inflate` (atrito A13).
   Antes disto `inflate` publicava só `{op,id}` = TODAS as faces, e quem
   precisava de uma face única não tinha como pedir. O sintoma concreto: `furo`
   exige que a entrada resolva para exatamente uma face, então NENHUMA peça de
   chapa feita por `inflate` podia ser furada — o olho de um machado, o rasgo de
   um suporte, a passagem de um eixo. O motor sabia fazer o furo; faltava
   endereço.

   O modo 'secoes' tem uma grade EXATA, e é ela que vira endereço:
     - corpo: `divisoes × lados` quadriláteros, um por (estacao, lado);
     - duas tampas em leque, `lados` triângulos cada.
   `estacao` é a posição ao longo do caminho e `lado` é a volta da seção, com a
   mesma gramática de eixo do `cilindro` (inteiro, nome de PARAM, 'primeira',
   'ultima' ou filtro {passo,fase}).

   `{op,id}` SOZINHO continua devolvendo tudo. Isso não é preguiça: mudar o que
   uma citação já escrita resolve, sem diagnóstico, é a classe de erro que o
   A-19 condena, e há receitas no acervo citando `inflate` assim.

   O modo 'grade' NÃO GANHA endereço aqui, e isso é dito em vez de silenciado:
   as faces dele saem de uma varredura de voxels, então não existe (estacao,
   lado) — e inventar um índice pela ordem da varredura seria identidade
   posicional, que este repositório proíbe. Pedir sub-endereço num inflate de
   grade GRITA com essa explicação. */
function contratoInflate() {
  const op = 'inflate';
  const TAMPAS = ['inicio', 'fim'];
  const msg = `${op} usa op, id, e opcionalmente estacao + lado (uma face do corpo) ou tampa ('inicio' ou 'fim') + lado; sem nenhum deles resolve a peça inteira`;
  return {
    validar(origem) {
      for (const k of Object.keys(origem)) {
        if (!['op', 'id', 'estacao', 'lado', 'tampa'].includes(k)) return msg;
      }
      if (origem.tampa != null && !TAMPAS.includes(origem.tampa)) return msg;
      if (origem.tampa != null && origem.estacao != null) return `${op}: estacao é do corpo e tampa é do fim do caminho — declare um ou outro, nunca os dois`;
      if (!validarEixo(origem.estacao) || !validarEixo(origem.lado)) return msg;
      return null;
    },
    resolver(st, registro, origem) {
      const semSubEndereco = origem.estacao == null && origem.lado == null && origem.tampa == null;
      if (semSubEndereco) {
        for (const f of registro.faces) {
          const consumo = conferirConsumo(st, f, `a face ${f} da origem ${op}:${origem.id}`);
          if (consumo) return { erro: consumo };
        }
        const faces = registro.faces.filter((f) => st.F.has(f));
        return faces.length ? { faces } : { erro: `origem ${op}:${origem.id} não tem nenhuma face viva` };
      }
      if (!registro.grade) {
        return { erro: `origem ${op}:${origem.id} foi gerada no modo 'grade', que não tem estacao nem lado: as faces dela vêm de uma varredura de voxels e numerá-las pela ordem da varredura seria identidade posicional. Para endereçar face de um inflate, use modo:'secoes'` };
      }
      const { divisoes, lados } = registro.grade;
      const coletar = (ids, idx, nome, total) => {
        if (eixoDeIndiceUnico(idx)) {
          const r = indiceDeEixo(st, idx, total);
          if (r.erro) return { erro: `${nome} '${idx}' da origem ${op}:${origem.id} ${r.erro}` };
          if (r.idx >= total) return { erro: `${nome} ${textoDeEixo(idx, r.idx)} fora do limite da origem ${op}:${origem.id} (0..${total - 1})` };
          return { indices: [r.idx] };
        }
        const lista = indicesEixo(idx, total);
        if (typeof idx === 'object' && idx != null && !lista.length) {
          return { erro: `filtro de ${nome} {passo:${idx.passo},fase:${idx.fase}} não casa nenhum índice em 0..${total - 1} na origem ${op}:${origem.id}` };
        }
        return { indices: lista };
      };

      const faces = [];
      if (origem.tampa != null) {
        const banco = registro.tampas[origem.tampa];
        const r = coletar(banco, origem.lado, 'lado', lados);
        if (r.erro) return r;
        for (const j of r.indices) {
          const f = banco[j];
          const consumo = conferirConsumo(st, f, `lado ${j} da tampa '${origem.tampa}' da origem ${op}:${origem.id}`);
          if (consumo) return { erro: consumo };
          if (st.F.has(f)) faces.push(f);
        }
      } else {
        const re = coletar(null, origem.estacao, 'estacao', divisoes);
        if (re.erro) return re;
        const rl = coletar(null, origem.lado, 'lado', lados);
        if (rl.erro) return rl;
        for (const e of re.indices) for (const j of rl.indices) {
          const f = registro.corpo[e * lados + j];
          const consumo = conferirConsumo(st, f, `estacao ${e}, lado ${j} da origem ${op}:${origem.id}`);
          if (consumo) return { erro: consumo };
          if (st.F.has(f)) faces.push(f);
        }
      }
      if (!faces.length) return { erro: `origem ${op}:${origem.id} não tem nenhuma face correspondente` };
      return { faces };
    },
  };
}

function contratoFaces(op) {
  return {
    validar(origem) {
      return Object.keys(origem).every((k) => k === 'op' || k === 'id')
        ? null : `${op} usa somente op e id`;
    },
    resolver(st, registro, origem) {
      for (const f of registro.faces) {
        const consumo = conferirConsumo(st, f, `a face ${f} da origem ${op}:${origem.id}`);
        if (consumo) return { erro: consumo };
      }
      const faces = registro.faces.filter((f) => st.F.has(f));
      return faces.length ? { faces } : { erro: `origem ${op}:${origem.id} não tem nenhuma face viva` };
    },
  };
}
/* CORTE: uma face CONSUMIDA nunca some em silêncio (ciclo "Corte e orientação
   de seção v1"). Abrir um furo DESTRÓI a face de entrada — ela deixa de ser um
   polígono e vira a borda anular que o corte publica. O perigo é exatamente
   este: uma face endereçada por outra parte da lista (`sel:{origem:{op:'cubo',
   id:1, face:'topo'}}`, uma porta publicada, um alias) apontaria para um id
   morto, e os contratos de origem tratam id morto de dois jeitos, os DOIS
   errados aqui:
     - referência EXPLÍCITA dizia só "foi removida", sem dizer QUEM removeu;
     - referência de UNIÃO (a primitiva inteira, um filtro de progressão) PULA
       o id morto em silêncio — o autor pinta "o cubo inteiro" e recebe cinco
       faces das seis, sem a borda do furo, e a foto fica plausível.
   `st.consumidas` (face -> {passo, op}) é o registro de quem comeu cada face, e
   este helper é a ÚNICA leitura dele. Com ele:
     - a mensagem explícita passa a NOMEAR o corte e o passo;
     - a união PARA de pular: face consumida vira ERRO, com o conserto dito
       (cite a origem que o corte publicou, ou una as duas num alias).
   Remoção por `apagaFace` continua sendo o que sempre foi (o autor mandou
   remover, a união pula): consumo é outra coisa — a face foi SUBSTITUÍDA, e
   quem a citava quase sempre quer o substituto. */
function conferirConsumo(st, fid, contexto) {
  const c = st.consumidas?.get(fid);
  if (c?.op === 'limparLascas') return `${contexto} foi desfeita pelo limparLascas do passo ${c.passo} (era uma face fina, fundida à vizinha); cite a origem inteira, que segue valendo sem ela`;
  return c ? `${contexto} foi consumida pelo ${c.op} do passo ${c.passo} — a face virou a borda do corte; cite a origem que o corte publicou (ou una as duas num alias)` : null;
}
function consumoDe(st, fid) {
  const c = st.consumidas?.get(fid);
  return c ? ` (consumida pelo ${c.op} do passo ${c.passo})` : '';
}
function origensIguais(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) || Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.hasOwn(b, k) && origensIguais(a[k], b[k]));
}
/* Fase 3.5, Rodada C: o validador/resolvedor ÚNICO de EIXO — usado nos dois
   eixos do loft (`faixa` e `lado`), pra não duplicar a lógica. Um eixo aceita
   três formas: AUSENTE (todos os índices), um INTEIRO (um índice só) ou um
   FILTRO DE PROGRESSÃO `{passo,fase}` (o índice `k` casa se `k%passo===fase`
   — `{passo:1,fase:0}` é a identidade, todos os índices). A medição que abriu
   esta rodada (docs/rumo/... / PLANO da Fase 3.5) achou 18,6% dos ids da moto
   em progressões de passo 2 escritas à mão (`0,2,4,…`) porque o gate
   `detector-de-banding` exige tom alternado e a linguagem não sabia dizer
   "alternado" — a progressão é o MESMO mecanismo que a IA já executava na
   mão, só que agora declarado uma vez em vez de expandido em lista.

   DECISÃO: `{passo:2}` sem `fase` (ou `{fase:0}` sem `passo`) GRITA — não
   assume `fase:0` por padrão. É o mesmo princípio do `tudo:true` (D-129):
   fail-closed prefere obrigar a palavra explícita a adivinhar em silêncio o
   que a IA quis dizer; um objeto pela metade quase sempre é descuido, não
   intenção, e assumir 0 esconderia esse descuido.

   ARMADILHA (documentar sempre que este vocabulário for citado): paridade
   sobre ÍNDICE só é válida onde a conectividade é REGULAR. É o caso aqui e só
   aqui — os eixos de `sel.origem` SÃO a grade regular do próprio gerador
   (`faixa`/`lado` do loft). Não estender isto para `sel.f` (lista de ids
   quaisquer, sem grade) nem para ids globais (que não têm eixo nenhum).

   A-19 (Endereços semânticos v1): um eixo passa a aceitar mais DUAS formas de
   índice ÚNICO, além do inteiro literal. Antes desta rodada o eixo era o único
   campo dimensional da linguagem que não passava por `st.num` — `faixa: 3`
   continuava VÁLIDA quando alguém aumentava o número de anéis e passava a
   apontar para outra faixa sem diagnóstico nenhum. A referência não ficava
   inválida; ficava ERRADA, que é pior, e o CLAUDE.md proíbe justamente isso.
   As duas formas novas:

   1. STRING que é NOME de PARAM/TOPO (ou expressão `=…`): o MESMO caminho
      `st.num` de `raio`, `altura` e todo campo dimensional. `faixa: 'bulboAneis'`
      acompanha o parâmetro em vez de congelar o número dele;
   2. PALAVRA DE EXTREMIDADE, `'primeira'` ou `'ultima'`, resolvida contra a
      CONTAGEM REAL do gerador naquele passo. "A última faixa" continua sendo a
      última quando a contagem muda — é o caso que motivou o atrito.

   As duas palavras são RESERVADAS. A primeira versão desta rodada dizia "um
   PARAM chamado `ultima` não é alcançável por um eixo (a palavra ganha)", e
   ISSO ERA O DEFEITO: num `plano` com `seg:3` e `PARAMS {ultima: 0}`, escrever
   `faixa: 'ultima'` devolvia a ÚLTIMA linha, não a linha 0, sem diagnóstico
   nenhum. A referência resolvia para OUTRA coisa em silêncio — exatamente a
   classe que o CLAUDE.md proíbe, e a mesma que o A-19 tinha acabado de fechar
   do outro lado. Vocabulário fechado é decisão legítima; precedência silenciosa
   sobre o dicionário do autor não é.

   A regra agora: a palavra continua RESERVADA (ela ganha), mas a COLISÃO GRITA.
   Declarar um PARAM/TOPO com o nome de uma extremidade e citá-lo num eixo é
   erro de referência ambígua, com a causa nomeada e o conserto dito (renomeie o
   parâmetro). Sem colisão nada muda: os dois caminhos seguem como estavam. */
/* Fase 2 (Arranjos semânticos v1): a colisão só é detectável com o dicionário
   da peça em mãos, então ele viaja no `st` — leitura, nunca escrita.

   O eixo continua sem aceitar número negativo, fracionário ou fora do limite:
   qualquer um deles GRITA com a causa nomeada, como o resto do núcleo. */
function validarEixo(valor) {
  if (valor == null) return true;
  if (Number.isSafeInteger(valor) && valor >= 0) return true;
  if (typeof valor === 'string') return valor.trim() !== '';   // nome de param, expressão ou extremidade — só resolve com st
  if (valor && typeof valor === 'object' && !Array.isArray(valor)) {
    const chaves = Object.keys(valor);
    if (chaves.length === 2 && chaves.includes('passo') && chaves.includes('fase')) {
      const { passo, fase } = valor;
      return Number.isSafeInteger(passo) && passo >= 1 && Number.isSafeInteger(fase) && fase >= 0 && fase < passo;
    }
  }
  return false;
}
const EXTREMIDADES_EIXO = { primeira: () => 0, ultima: (tamanho) => tamanho - 1 };
/* um eixo já validado aponta para UM índice quando é inteiro (literal) ou string
   (param, expressão, extremidade); `null` e `{passo,fase}` são conjuntos. */
function eixoDeIndiceUnico(valor) { return typeof valor === 'number' || typeof valor === 'string'; }
/* resolve a forma de índice ÚNICO contra o tamanho REAL do eixo. Devolve
   `{idx}` ou `{erro}` — nunca lança: um param inexistente vira diagnóstico de
   órfão (o caminho que as origens já usam) em vez de derrubar a peça inteira. */
function indiceDeEixo(st, valor, tamanho) {
  if (typeof valor === 'number') return { idx: valor };
  if (Object.hasOwn(EXTREMIDADES_EIXO, valor)) {
    if (st.dict && Object.hasOwn(st.dict, valor)) return { erro: `é a palavra reservada de extremidade E também um parâmetro declarado (=${JSON.stringify(st.dict[valor])}) — a palavra ganha, então a citação é ambígua; renomeie o parâmetro` };
    return { idx: EXTREMIDADES_EIXO[valor](tamanho) };
  }
  let bruto;
  try { bruto = st.num(valor); } catch (e) { return { erro: `não resolve: ${String(e.message).replace(/^oficina: /, '')}` }; }
  if (!Number.isSafeInteger(bruto) || bruto < 0) return { erro: `resolveu ${bruto}, que não é índice (inteiro ≥ 0)` };
  return { idx: bruto };
}
// como o eixo aparece no diagnóstico: literal cru; string com o índice que ela resolveu
function textoDeEixo(valor, idx) { return typeof valor === 'number' ? String(valor) : `'${valor}' (=${idx})`; }
// índices de 0..tamanho-1 que casam com um eixo já validado (null=todos, inteiro=um só, {passo,fase}=progressão)
function indicesEixo(valor, tamanho) {
  if (valor == null) { const r = []; for (let k = 0; k < tamanho; k++) r.push(k); return r; }
  if (typeof valor === 'number') return valor < tamanho ? [valor] : [];
  const { passo, fase } = valor;
  const r = []; for (let k = 0; k < tamanho; k++) if (k % passo === fase) r.push(k); return r;
}

/* Fase 4 (drone/torno/lanterna): `loft` e `lathe` compartilham a MESMA estrutura de
   origem — faixas (segmentos consecutivos) × lados —, então o contrato é uma
   FÁBRICA parametrizada só pelo NOME da op (usado nas mensagens de erro), em vez
   de duas cópias da mesma lógica. `registro.faixas` é um array por SEGMENTO
   consecutivo (`faixas[idx]` = lista de ids de face daquele segmento, vazia
   quando o segmento é polo↔polo — não emitiu face e não avança o cursor), a
   mesma forma que o `loft` já monta.

   Fase 3.5, Rodada A: `faixa` era obrigatória — agora é opcional com a MESMA
   semântica que `lado` já tinha (ausente = "todos"). Isso abre, sem sintaxe
   nova: `{faixa}` = o anel (como antes); `{faixa,lado}` = uma face (como
   antes); `{lado}` sem faixa = a COLUNA (uma face por faixa, no mesmo lado);
   `{}` = todas as faces laterais da origem inteira. É ADITIVO: `faixa`
   ausente hoje GRITAVA, então nenhuma peça existente usa essa forma — a
   Prova Zero (`gabarito:selecao`) mede isso, não a argumentação.

   Rodada C: cada eixo (`faixa`, `lado`) aceita também o filtro de progressão
   `{passo,fase}` — ver `validarEixo`/`indicesEixo` acima. */
function contratoFaixaLado(op) {
  return {
    validar(origem) {
      const chaves = ['op', 'id', 'faixa', 'lado'];
      const msg = `${op} usa op, id, faixa opcional e lado opcional — cada eixo aceita inteiro não-negativo, nome de parâmetro ou expressão '=…', a extremidade 'primeira'/'ultima', ausente (todos), ou filtro de progressão {passo,fase} (passo inteiro ≥1, fase inteira em [0,passo), os dois obrigatórios juntos)`;
      if (!Object.keys(origem).every((k) => chaves.includes(k))) return msg;
      if (!validarEixo(origem.faixa)) return msg;
      if (!validarEixo(origem.lado)) return msg;
      return null;
    },
    resolver(st, registro, origem) {
      const totalFaixas = registro.faixas.length;
      if (!totalFaixas) return { erro: `origem ${op}:${origem.id} não tem faixas` };
      const faixaExplicita = eixoDeIndiceUnico(origem.faixa);
      let faixaIdx;
      if (!faixaExplicita) {
        faixaIdx = indicesEixo(origem.faixa, totalFaixas);
        if (typeof origem.faixa === 'object' && origem.faixa != null && !faixaIdx.length) {
          const { passo, fase } = origem.faixa;
          return { erro: `filtro de faixa {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${totalFaixas - 1} na origem ${op}:${origem.id}` };
        }
      } else {
        const r = indiceDeEixo(st, origem.faixa, totalFaixas);
        if (r.erro) return { erro: `faixa '${origem.faixa}' da origem ${op}:${origem.id} ${r.erro}` };
        if (r.idx >= totalFaixas) return { erro: `faixa ${textoDeEixo(origem.faixa, r.idx)} fora do limite da origem ${op}:${origem.id}` };
        faixaIdx = [r.idx];
      }

      const ladoExplicito = eixoDeIndiceUnico(origem.lado);
      const faces = [];
      for (const fi of faixaIdx) {
        const faixa = registro.faixas[fi];
        if (!faixa.length) {
          // faixa degenerada (segmento polo-polo, sem face lateral): explícita
          // GRITA sempre; em união/coluna/filtro é PULADA — nunca escolhida sozinha.
          if (faixaExplicita) return { erro: `faixa ${fi} da origem ${op}:${origem.id} não tem faces laterais` };
          continue;
        }
        if (origem.lado == null) { faces.push(...faixa); continue; }
        if (ladoExplicito) {
          const r = indiceDeEixo(st, origem.lado, faixa.length);
          if (r.erro) return { erro: `lado '${origem.lado}' da faixa ${fi} da origem ${op}:${origem.id} ${r.erro}` };
          if (r.idx >= faixa.length) return { erro: `lado ${textoDeEixo(origem.lado, r.idx)} fora do limite da faixa ${fi} da origem ${op}:${origem.id} (0..${faixa.length - 1})` };
          faces.push(faixa[r.idx]);
        } else {
          const idxLado = indicesEixo(origem.lado, faixa.length);
          if (!idxLado.length) {
            const { passo, fase } = origem.lado;
            return { erro: `filtro de lado {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${faixa.length - 1} na faixa ${fi} da origem ${op}:${origem.id}` };
          }
          for (const li of idxLado) faces.push(faixa[li]);
        }
      }
      if (!faces.length) return { erro: `origem ${op}:${origem.id} não tem nenhuma face lateral correspondente` };
      for (const f of faces) {
        const consumo = conferirConsumo(st, f, `a face ${f} da origem ${op}:${origem.id}`);
        if (consumo) return { erro: consumo };
      }
      return { faces };
    },
  };
}

/* Fase 4 / A-18: `cilindro` e `cone` compartilham a MESMA estrutura de origem —
   um eixo NUMÉRICO `lado` sobre as faces laterais e um eixo NOMINAL `tampa` —,
   então o contrato é uma FÁBRICA como a do loft/lathe, em vez de duas cópias.
   Os dois eixos são INDEPENDENTES (não é uma grade faixa×lado) e UNEM: `lado`
   presente contribui as laterais resolvidas, `tampa` presente contribui aquela
   tampa.

   `tampasValidas` é a lista NOMINAL do gerador (o cilindro tem 'fundo' e
   'topo'; o cone tem só 'fundo', porque o ápice é um VÉRTICE, não uma face —
   nomear um 'topo' que não existe seria prometer região e entregar nada).

   `padraoSemEixo` é a resposta a `{op,id}` sem eixo nenhum, e as duas ops
   respondem DIFERENTE de propósito:
     - 'laterais' (cilindro) — a convenção `{}` do loft/lathe, e o que resolve o
       BLOQUEADO 2 da lanterna ("só a lateral, não as tampas");
     - 'tudo' (cone) — a primitiva INTEIRA, que é o que `{op:'cone',id}` já
       significava antes desta rodada (o contrato mínimo `contratoFaces`
       devolvia todas as faces). Trocar isso por 'laterais' faria toda citação
       de cone já escrita passar a apontar para OUTRO conjunto sem nenhum
       diagnóstico — exatamente a classe de erro que o A-19 condena. A
       aditividade manda mais que a simetria. */
function contratoLadoTampa(op, tampasValidas, padraoSemEixo) {
  const listaTampas = tampasValidas.map((t) => `'${t}'`).join(' ou ');
  return {
    validar(origem) {
      const chaves = ['op', 'id', 'lado', 'tampa'];
      const msg = `${op} usa op, id, lado opcional (eixo numérico sobre as faces laterais: inteiro, nome de parâmetro ou expressão '=…', extremidade 'primeira'/'ultima', ausente = todas, ou filtro de progressão {passo,fase}) e tampa opcional (${listaTampas})`;
      if (!Object.keys(origem).every((k) => chaves.includes(k))) return msg;
      if (!validarEixo(origem.lado)) return msg;
      if (origem.tampa != null && !tampasValidas.includes(origem.tampa)) return msg;
      return null;
    },
    resolver(st, registro, origem) {
      const ladoPresente = origem.lado != null;
      const tampaPresente = origem.tampa != null;
      const semEixo = !ladoPresente && !tampaPresente;
      const faces = [];
      if (ladoPresente || semEixo) {   // explícito, OU nenhum dos dois -> default = todas as laterais
        const totalLaterais = registro.laterais.length;
        if (eixoDeIndiceUnico(origem.lado)) {
          // lado EXPLÍCITO (um índice só): fora do limite ou já removido nomeiam a causa,
          // a mesma distinção do `face` do cubo (índice inválido != face que já existiu e sumiu).
          const r = indiceDeEixo(st, origem.lado, totalLaterais);
          if (r.erro) return { erro: `lado '${origem.lado}' da origem ${op}:${origem.id} ${r.erro}` };
          if (r.idx >= totalLaterais) return { erro: `lado ${textoDeEixo(origem.lado, r.idx)} fora do limite da origem ${op}:${origem.id} (0..${totalLaterais - 1})` };
          const f = registro.laterais[r.idx];
          if (!st.F.has(f)) return { erro: `lado ${textoDeEixo(origem.lado, r.idx)} da origem ${op}:${origem.id} foi removido${consumoDe(st, f)}` };
          faces.push(f);
        } else {
          // ausente (todas) ou filtro {passo,fase}: união silenciosa, pulando lado já removido
          // (a mesma convenção do cubo pra `face` ausente — remover uma lateral é normal, não erro).
          // CONSUMIDA é a exceção (ciclo do corte): substituída não é removida, e pular grita.
          const idxLado = indicesEixo(origem.lado, totalLaterais);
          if (typeof origem.lado === 'object' && origem.lado != null && !idxLado.length) {
            const { passo, fase } = origem.lado;
            return { erro: `filtro de lado {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${totalLaterais - 1} na origem ${op}:${origem.id}` };
          }
          for (const li of idxLado) {
            const f = registro.laterais[li];
            const consumo = conferirConsumo(st, f, `lado ${li} da origem ${op}:${origem.id}`);
            if (consumo) return { erro: consumo };
            if (st.F.has(f)) faces.push(f);
          }
        }
      }
      if (tampaPresente) {
        /* a tampa é uma face (cilindro, cone) ou uma LISTA de peças convexas (extrusao, tampa com furo) */
        const f = registro.tampas[origem.tampa];
        if (Array.isArray(f)) {
          for (const peca of f) {
            const consumo = conferirConsumo(st, peca, `tampa '${origem.tampa}' da origem ${op}:${origem.id}`);
            if (consumo) return { erro: consumo };
            if (st.F.has(peca)) faces.push(peca);
          }
          if (!f.length || !f.some((peca) => st.F.has(peca))) return { erro: `tampa '${origem.tampa}' da origem ${op}:${origem.id} foi removida` };
        } else {
          if (f == null || !st.F.has(f)) return { erro: `tampa '${origem.tampa}' da origem ${op}:${origem.id} foi removida${f == null ? '' : consumoDe(st, f)}` };
          faces.push(f);
        }
      } else if (semEixo && padraoSemEixo === 'tudo') {
        // a primitiva inteira: laterais acima + as tampas VIVAS, na ordem nominal declarada
        for (const nome of tampasValidas) {
          for (const f of [registro.tampas[nome]].flat()) {
            if (f == null) continue;
            const consumo = conferirConsumo(st, f, `tampa '${nome}' da origem ${op}:${origem.id}`);
            if (consumo) return { erro: consumo };
            if (st.F.has(f)) faces.push(f);
          }
        }
      }
      if (!faces.length) return { erro: `origem ${op}:${origem.id} não tem nenhuma face correspondente` };
      return { faces };
    },
  };
}

/* Fase 4 / A-18: `cubo` e `chamferBox` compartilham as MESMAS 6 faces nominais —
   o chamferBox é o cubo com os cortes de aresta e canto, e as 6 faces originais
   nascem na mesma ordem e com o mesmo significado. A fábrica cobre os dois; o
   chamferBox só acrescenta as duas FAMÍLIAS que a topologia dele tem a mais,
   `aresta` (12) e `canto` (8), cada uma um eixo NUMÉRICO como o `lado` do
   cilindro. Nada de vocabulário novo: `face` continua sendo `face`.

   Os campos presentes UNEM. NENHUM presente = a primitiva inteira, todas as
   famílias que o gerador registrou (6 no cubo, 26 no chamferBox) — que é o que
   as duas ops já respondiam antes desta rodada, então nenhuma peça shipada muda. */
function contratoCaixa(op, familias) {
  const nomesFamilias = Object.keys(familias);   // '' quando é só o cubo
  return {
    validar(origem) {
      const chaves = ['op', 'id', 'face', ...nomesFamilias];
      const extra = nomesFamilias.map((f) => `, ${f} opcional (eixo numérico 0..${familias[f].total - 1}: inteiro, nome de parâmetro ou expressão '=…', extremidade 'primeira'/'ultima', ausente = todas, ou filtro de progressão {passo,fase})`).join('');
      const msg = `${op} usa op, id e face opcional (fundo, topo, tras, direita, frente ou esquerda)${extra}`;
      if (!Object.keys(origem).every((k) => chaves.includes(k))) return msg;
      if (origem.face != null && !FACES_CUBO.has(origem.face)) return msg;
      for (const f of nomesFamilias) if (!validarEixo(origem[f])) return msg;
      return null;
    },
    resolver(st, registro, origem) {
      const faces = [];
      const semEixo = origem.face == null && nomesFamilias.every((f) => origem[f] == null);
      if (origem.face != null) {
        const face = registro.faces[origem.face];
        if (face == null) return { erro: `face '${origem.face}' não existe na origem ${op}:${origem.id}` };
        if (!st.F.has(face)) return { erro: `face '${origem.face}' da origem ${op}:${origem.id} foi removida${consumoDe(st, face)}` };
        faces.push(face);
      } else if (semEixo) {
        for (const nome of FACES_CUBO) {
          const face = registro.faces[nome];
          if (face == null) continue;
          const consumo = conferirConsumo(st, face, `face '${nome}' da origem ${op}:${origem.id}`);
          if (consumo) return { erro: consumo };
          if (st.F.has(face)) faces.push(face);
        }
      }
      for (const familia of nomesFamilias) {
        const eixo = origem[familia];
        if (eixo == null && !semEixo) continue;
        const lista = registro[familias[familia].chave];
        if (eixoDeIndiceUnico(eixo)) {
          const r = indiceDeEixo(st, eixo, lista.length);
          if (r.erro) return { erro: `${familia} '${eixo}' da origem ${op}:${origem.id} ${r.erro}` };
          if (r.idx >= lista.length) return { erro: `${familia} ${textoDeEixo(eixo, r.idx)} fora do limite da origem ${op}:${origem.id} (0..${lista.length - 1})` };
          const f = lista[r.idx];
          if (!st.F.has(f)) return { erro: `${familia} ${textoDeEixo(eixo, r.idx)} da origem ${op}:${origem.id} foi removida${consumoDe(st, f)}` };
          faces.push(f);
        } else {
          const idx = indicesEixo(eixo, lista.length);
          if (typeof eixo === 'object' && eixo != null && !idx.length) {
            const { passo, fase } = eixo;
            return { erro: `filtro de ${familia} {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${lista.length - 1} na origem ${op}:${origem.id}` };
          }
          for (const k of idx) {
            const f = lista[k];
            const consumo = conferirConsumo(st, f, `${familia} ${k} da origem ${op}:${origem.id}`);
            if (consumo) return { erro: consumo };
            if (st.F.has(f)) faces.push(f);
          }
        }
      }
      if (!faces.length) return { erro: `origem ${op}:${origem.id} não tem nenhuma face viva` };
      return { faces };
    },
  };
}

/* extrusao: ver o comentário em CONTRATOS_ORIGEM. A parte de `lado` e `tampa` é a do cilindro (contratoLadoTampa). */
function contratoExtrusao() {
  const base = contratoLadoTampa('extrusao', ['fundo', 'topo'], 'tudo');
  const paredeValida = (p) => p === 'externo' || p === 'furos' || p === 'todas' || (Number.isInteger(p) && p >= 0);
  const msgParede = "extrusao usa op, id e, no máximo, um de: lado (eixo numérico sobre as laterais), tampa ('fundo' ou 'topo') com lado opcional, ou parede ('externo', 'furos', 'todas' ou o número do furo, inteiro >= 0); sem eixo nenhum a citação é o sólido inteiro";
  return {
    validar(origem) {
      if (origem.parede == null) return base.validar(origem);
      const { parede, ...resto } = origem;
      if (!paredeValida(parede) || Object.keys(resto).some((k) => !['op', 'id'].includes(k))) return msgParede;
      return null;
    },
    resolver(st, registro, origem) {
      if (origem.parede == null) return base.resolver(st, registro, origem);
      const { externo, furos } = registro.paredes;
      let ids;
      if (origem.parede === 'externo') ids = externo;
      else if (origem.parede === 'furos') ids = furos.flat();
      else if (origem.parede === 'todas') ids = registro.laterais;
      else if (origem.parede < furos.length) ids = furos[origem.parede];
      else return { erro: `parede ${origem.parede} da origem extrusao:${origem.id} não existe; o perfil tem ${furos.length} furo(s) (0..${Math.max(0, furos.length - 1)})` };
      const faces = [];
      for (const f of ids) {
        const consumo = conferirConsumo(st, f, `parede '${origem.parede}' da origem extrusao:${origem.id}`);
        if (consumo) return { erro: consumo };
        if (st.F.has(f)) faces.push(f);
      }
      if (!faces.length) return { erro: `parede '${origem.parede}' da origem extrusao:${origem.id} não tem nenhuma face viva` };
      return { faces };
    },
  };
}

const CONTRATOS_ORIGEM = {
  loft: contratoFaixaLado('loft'),
  /* lathe — MESMA estrutura de faixas × lados que o loft (o `lathe` é o TEMPLATE
     de que o `loft` generalizou, ver o comentário da op `lathe` mais abaixo);
     reusa a fábrica acima em vez de duplicar validar/resolver. */
  lathe: contratoFaixaLado('lathe'),
  /* cilindro — dois eixos INDEPENDENTES (não uma grade faixa×lado como o
     loft/lathe): `lado` é numérico sobre as L faces LATERAIS; `tampa` é
     NOMINAL ('fundo'|'topo'), como o `face` do cubo — sem filtro de
     progressão (não é um eixo de índice regular, são só duas faces). Os dois
     UNEM: `lado` presente contribui as laterais resolvidas; `tampa` presente
     contribui aquela tampa; NENHUM dos dois presente = todas as LATERAIS,
     sem tampa nenhuma (a convenção `{}` do loft/lathe, e o que resolve o
     BLOQUEADO 2 da lanterna — "só a lateral, não as tampas"). */
  cilindro: contratoLadoTampa('cilindro', ['fundo', 'topo'], 'laterais'),
  /* extrusao — o contrato do cilindro (`lado` sobre as laterais, `tampa` nominal) mais `parede`: 'externo', 'furos',
     'todas' ou o número do furo, as laterais daquele contorno. Sem eixo nenhum a citação é o SÓLIDO inteiro (laterais e
     as duas tampas), ao contrário do cilindro, que por história devolve só as laterais: a extrusão nasce depois da união
     de sólidos, e um sólido que a booleana não aceitaria citado sem as tampas só atrapalharia. `parede` não anda com
     `lado` nem `tampa`. */
  extrusao: contratoExtrusao(),
  cubo: contratoCaixa('cubo', {}),
  esfera: contratoFaixaLado('esfera'),
  /* cone — A-18: a MESMA estrutura do cilindro (lado + tampa), porque a
     topologia é a mesma menos o anel de cima: `lado` são as L laterais
     triangulares (b+0..b+L-1) e a única tampa é a base ('fundo', b+L). Não
     existe 'topo': o ápice é um VÉRTICE. `{op,id}` sem eixo continua sendo a
     primitiva inteira, como era com o contrato mínimo. */
  cone: contratoLadoTampa('cone', ['fundo'], 'tudo'),
  /* plano — A-18: a grade é literalmente `faixa` × `lado`, a MESMA estrutura do
     loft/lathe/esfera, então reusa a fábrica sem vocabulário novo: a faixa é a
     LINHA em z (iz, de -z pra +z) e o lado é a COLUNA em x (ix, de -x pra +x),
     a numeração `b + iz·seg + ix` que a op já documenta linha a linha. */
  plano: contratoFaixaLado('plano'),
  /* chamferBox — A-18: as 6 faces originais são as MESMAS do cubo (mesma ordem,
     mesmo significado), e o chanfro acrescenta duas famílias que a op já
     documenta e trava por teste: 12 retângulos de aresta (b+6..b+17, na ordem
     X,Y,Z) e 8 triângulos de canto (b+18..b+25, na ordem dos CANTOS). */
  chamferBox: contratoCaixa('chamferBox', { aresta: { chave: 'arestas', total: 12 }, canto: { chave: 'cantos', total: 8 } }),
  /* inflate — o ÚNICO gerador que fica no contrato mínimo, e isso é DECISÃO
     medida, não omissão (A-18): a malha dele sai de um scan de voxels, sem
     fórmula fechada de face — não existe grade nem face nominal honesta para
     endereçar. Publicar `{linha,coluna}` aqui seria prometer região e entregar
     ordem de varredura. Enquanto a topologia for essa, o contrato certo é
     citar a primitiva inteira. */
  inflate: contratoInflate(),
  espelha: {
    validar(origem) {
      const chaves = ['op', 'id', 'de'];
      if (!Object.keys(origem).every((k) => chaves.includes(k)) || !Object.hasOwn(origem, 'de')) return 'espelha usa op, id e de';
      const fonte = validarOrigem(origem.de);
      return fonte.erro ? `espelha exige de estrutural válido: ${fonte.erro}` : null;
    },
    resolver(st, registro, origem) {
      if (!origensIguais(origem.de, registro.derivaDe)) return { erro: `origem espelha:${origem.id} foi derivada de outra seleção estrutural` };
      const fonte = resolverOrigem(st, origem.de);
      if (fonte.erro) return { erro: `origem derivada inválida: ${fonte.erro}` };
      const faces = [];
      for (const original of fonte.faces) {
        const copia = registro.copias.get(original);
        /* o pedaço que a divisão por contorno tirou da fonte depois do espelho não tem cópia: a cópia é a da face de antes */
        if (copia == null && ehPedacoDaDivisao(st, original)) continue;
        if (copia == null || !st.F.has(copia)) return { erro: `cópia da face ${original} da origem derivada não existe` };
        faces.push(copia);
      }
      return { faces };
    },
  },
  /* arranja (O-13) — a MESMA forma de origem derivada do `espelha` (`{op,id,de}`,
     com `de` apontando para a fonte), mais UM eixo: `copia`. É esse eixo que
     impede a cópia anônima, o risco central do item: um arranjo de 5 cópias
     publica UMA identidade endereçável de seis jeitos —
       `{op:'arranja', id}`                  a COLEÇÃO inteira, na ordem de cópia;
       `{op:'arranja', id, copia: 2}`        a terceira cópia;
       `{op:'arranja', id, copia: 'nBracos'} o índice que acompanha o PARAM;
       `{op:'arranja', id, copia: 'ultima'}` a última, mude a contagem que mudar;
       `{op:'arranja', id, copia: {passo,fase}}` uma progressão (alternadas);
     e NENHUM deles cita id de face, índice de passo ou posição na lista.

     ORDEM: as faces saem cópia a cópia e, dentro de cada uma, na ordem da
     origem fonte. É construção determinística, e está dito aqui como o que é —
     NENHUM consumidor do núcleo distingue hoje essa ordem (todo caminho de
     `sel` deduplica num Set e a canon reordena por id), então ela não tem
     afirmação em teste e não vale como promessa medida. Trocar a ordem hoje não
     muda peça nenhuma; no dia em que uma op passar a depender dela, o teste
     nasce junto com a op.

     A NUMERAÇÃO das cópias é 0..total−2 e conta CÓPIAS, não instâncias: a fonte
     NÃO é cópia (ela já tem a identidade dela, a origem citada em `de`), e o
     arranjo só responde pelo que ele criou — a mesma lei do `espelha`, que
     resolve para a imagem e nunca para o original. A cópia `k` está a `k+1`
     passos da fonte; quem quer as duas coisas junta as duas origens num ALIAS
     `unir`, que é o mecanismo que já existe para isso.

     `de` É A FONTE, OU UM RECORTE DELA (ciclo "Corte e orientação de seção
     v1", A-28). Até esta rodada o portão era a IGUALDADE da origem declarada:
     `de` tinha de ser, chave por chave, o `derivaDe` do passo. A consequência
     não estava escrita em lugar nenhum e só apareceu ao compor as duas
     capacidades do ciclo: `furo` exige que `de` resolva para UMA face, e a
     origem do arranjo só sabia devolver a cópia INTEIRA — então um círculo de
     furos sobre uma coleção arranjada era impossível, e a saída seria escrever
     cada instância à mão, com o seno e o cosseno do ângulo virando parâmetro de
     coordenada (exatamente o que o ciclo 3 tirou da roda).
     Agora o portão é a PERTINÊNCIA: `de` pode ser qualquer origem cujas faces
     sejam faces da fonte deste arranjo — `{op:'chamferBox', id:S, face:'direita'}`
     recorta uma face só de cada cópia. Citar algo que este arranjo não copiou
     continua GRITANDO, e o grito agora nomeia a face e a fonte, em vez de dizer
     só "outra seleção estrutural". É estritamente mais permissivo do que a
     igualdade (origem igual resolve para todas as faces da fonte, todas no
     mapa), então nenhuma citação já escrita muda de significado.
     O que ele NÃO afrouxa: as faces continuam sendo procuradas no mapa da
     cópia, uma a uma. Uma face fora da fonte não vira cópia por acidente, e
     face da fonte já CONSUMIDA por um corte faz o próprio `de` gritar antes,
     pela regra de consumo do gerador dela — por isso, numa peça que fura a
     fonte E as cópias, a fonte é a ÚLTIMA a ser furada. */
  arranja: {
    validar(origem) {
      const chaves = ['op', 'id', 'de', 'copia', 'nome'];
      const msg = "arranja usa op, id, de, e depois copia OU nome (copia é o eixo numérico sobre as cópias 0..total−2: inteiro, nome de parâmetro ou expressão '=…', extremidade 'primeira'/'ultima', ausente = a coleção inteira, ou filtro de progressão {passo,fase}; nome é o endereço declarado em `nomes` no passo)";
      if (!Object.keys(origem).every((k) => chaves.includes(k)) || !Object.hasOwn(origem, 'de')) return msg;
      /* `copia` e `nome` apontam para a mesma cópia por caminhos diferentes.
         Aceitar os dois juntos obrigaria a decidir qual vence quando
         discordassem, e a resposta certa não existe: um deles estaria errado e
         a peça não diria qual. */
      if (origem.copia != null && origem.nome != null) return "arranja usa copia (posição) ou nome (endereço declarado), nunca os dois — se discordassem, um dos dois estaria errado e a peça não diria qual";
      if (origem.nome != null && nomeDeParteInvalido(origem.nome)) return `nome da origem arranja ${nomeDeParteInvalido(origem.nome)}`;
      if (!validarEixo(origem.copia)) return msg;
      const fonte = validarOrigem(origem.de);
      return fonte.erro ? `arranja exige de estrutural válido: ${fonte.erro}` : null;
    },
    resolver(st, registro, origem) {
      /* a cópia no lugar (`coincidente`) não precisa da fonte viva: a fonte é o primeiro uso e a booleana que a consome não pode apagar a citação das cópias.
         `de` igual ao da declaração é a cópia inteira; `de` que aponta uma parte da fonte (a face de cima) resolve pelo registro do gerador mesmo com a fonte
         consumida; e `de` de outra primitiva cai na pertinência, abaixo, como no arranjo deslocado */
      const coincidente = registro.transformacao?.coincidente === true;
      const fonte = !coincidente ? resolverOrigem(st, origem.de)
        : origensIguais(origem.de, registro.derivaDe) ? { faces: [...registro.copias[0].keys()] }
          : resolverOrigemSemVida(st, origem.de);
      if (fonte.erro) return { erro: `de da origem arranja:${origem.id} não resolve: ${fonte.erro}` };
      const nCopias = registro.copias.length;
      let indices;
      if (origem.nome != null) {
        const nomes = registro.nomesDasCopias;
        if (!nomes) return { erro: `origem arranja:${origem.id} não nomeou suas cópias; declare nomes no passo do arranjo ou cite copia` };
        const idx = nomes.indexOf(origem.nome);
        if (idx < 0) return { erro: `origem arranja:${origem.id} não tem cópia chamada '${origem.nome}'; os nomes deste passo são ${nomes.map((n) => `'${n}'`).join(', ')}` };
        indices = [idx];
      } else if (eixoDeIndiceUnico(origem.copia)) {
        const r = indiceDeEixo(st, origem.copia, nCopias);
        if (r.erro) return { erro: `copia '${origem.copia}' da origem arranja:${origem.id} ${r.erro}` };
        if (r.idx >= nCopias) return { erro: `copia ${textoDeEixo(origem.copia, r.idx)} fora do limite da origem arranja:${origem.id} (0..${nCopias - 1})` };
        indices = [r.idx];
      } else {
        indices = indicesEixo(origem.copia, nCopias);
        if (typeof origem.copia === 'object' && origem.copia != null && !indices.length) {
          const { passo, fase } = origem.copia;
          return { erro: `filtro de copia {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${nCopias - 1} na origem arranja:${origem.id}` };
        }
      }
      const faces = [];
      for (const k of indices) {
        const mapa = registro.copias[k];
        for (const original of fonte.faces) {
          const copia = mapa.get(original);
          /* o pedaço que a divisão por contorno tirou da fonte depois do arranjo não tem cópia: a cópia é a da face de antes */
          if (copia == null && ehPedacoDaDivisao(st, original)) continue;
          /* PERTINÊNCIA: a face citada por `de` tem de ser uma face da fonte
             DESTE arranjo. `de` que aponta para outra primitiva cai aqui. */
          if (copia == null) return { erro: `a face ${original}, citada por de, não pertence à fonte da origem arranja:${origem.id} (a fonte declarada é ${JSON.stringify(registro.derivaDe)}) — este arranjo não copiou face nenhuma dela` };
          if (!st.F.has(copia)) return { erro: `copia ${k} da face ${original} da origem derivada não existe${consumoDe(st, copia)}` };
          faces.push(copia);
        }
      }
      return { faces };
    },
  },
  /* furo (ciclo "Corte e orientação de seção v1") — a origem que impede a face
     ANÔNIMA no único lugar onde ela seria mais cara: um corte cria 3·lados
     faces de uma vez, e sem endereço nenhuma delas seria citável de volta.
     Três famílias NUMÉRICAS, todas com `lados` elementos e o mesmo índice `j`
     do anel (a `parede j` fica embaixo da `borda j`), mais uma tampa NOMINAL:
       `{op:'furo', id}`                    o furo INTEIRO (borda + parede + saída/fundo);
       `{op:'furo', id, borda: 2}`          a terceira aba da borda de entrada;
       `{op:'furo', id, parede: {passo:2,fase:0}} as paredes alternadas;
       `{op:'furo', id, parede: 'ultima'}`  a última parede, mude `lados` que mudar;
       `{op:'furo', id, saida: 0}`          a borda do outro lado (só PASSANTE);
       `{op:'furo', id, tampa:'fundo'}`     o fundo do furo (só CEGO).
     As famílias UNEM, como no cubo e no cilindro. Citar `saida` num furo cego,
     ou `tampa:'fundo'` num passante, GRITA nomeando o modo — a família não
     existe naquele furo, e devolver vazio seria prometer região e entregar
     nada.

     VÁRIOS FUROS NO MESMO PASSO (ciclo "Furo v2", A-26) — o eixo `furo`, que é
     o que impede a segunda face anônima: um passo com quatro centros publica
     quatro furos DISTINGUÍVEIS entre si, e não um borrão de 4·3·lados faces.
       `{op:'furo', id, furo: 2}`            o TERCEIRO furo inteiro;
       `{op:'furo', id, furo: 2, parede: 0}` a parede 0 daquele furo;
       `{op:'furo', id, parede: 0}`          a parede 0 de TODOS os furos — o
                                             eixo ausente é "todos", a mesma
                                             lei das outras famílias, e é isso
                                             que faz o furo de UM centro
                                             continuar respondendo palavra por
                                             palavra como sempre respondeu;
       `{op:'furo', id, preenchimento: 0}`   a superfície da face que não toca
                                             anel nenhum, só existe com DOIS
                                             anéis ou mais (com um anel a borda
                                             é a volta inteira, e citá-lo GRITA
                                             em vez de devolver vazio);
       `{op:'furo', id, preenchimentoDaSaida: 'ultima'}` o mesmo do outro lado.
     `furo` fora do limite, como todo eixo daqui, nomeia a faixa e GRITA.

     GRUPO (F1/A-30) é a identidade do autor sobre uma fonte de centros:
       `{op:'furo', id, grupo:'parafusos'}`      todos os furos desse grupo;
       `{op:'furo', id, grupo:'parafusos', furo:0}` o primeiro DELE.
     O nome nunca é índice; com `grupo`, o eixo `furo` conta só o grupo. O
     preenchimento fica de fora porque pertence à FACE, não a um anel.

     RASGO / ABERTURA OBLONGA — `ate` é o segundo centro, e o anel deixa de ser
     um círculo para ser um ESTÁDIO: meia-volta de raio `raio` em cada extremo,
     ligadas por dois lados retos. O rasgo NÃO é uma família nova de endereço:
     ele gasta os mesmos `lados` pontos, então `borda`, `parede`, `saida`,
     `tampa`, `preenchimento`, `furo` e `grupo` continuam valendo palavra por
     palavra, e uma receita que endereçava furo redondo continua endereçando.
       `{op:'furo', id, parede: 0}`   a parede 0 do rasgo, como em qualquer furo.
     Duas formas declaram o rasgo:
       `{op:'furo', …, centro:[…], ate:[…], raio}`               um rasgo;
       `centros: [{nome:'guia', centro:[…], ate:[…], raio}]`     rasgo na lista.
     `ate` acompanha `centro`; dentro de `centros` cada disco declara o seu.
     A LARGURA do rasgo é exata (`2·raio`, os lados retos caem em ±raio); o
     COMPRIMENTO é inscrito, como o diâmetro de um furo redondo. Comprimento
     zero GRITA — seria um furo redondo com nome de rasgo — e `lados` abaixo de
     4 GRITA, porque meia-volta precisa de dois pontos para existir. */
  furo: {
    validar(origem) {
      const chaves = ['op', 'id', 'grupo', 'furo', 'borda', 'parede', 'saida', 'tampa', 'preenchimento', 'preenchimentoDaSaida'];
      const msg = "furo usa op, id, grupo opcional (nome semântico visível), furo/borda/parede/saida/preenchimento/preenchimentoDaSaida opcionais (eixo numérico: inteiro, nome de parâmetro ou expressão '=…', extremidade 'primeira'/'ultima', ausente = todos, ou filtro de progressão {passo,fase}) e tampa opcional ('fundo', só no furo cego)";
      if (!Object.keys(origem).every((k) => chaves.includes(k))) return msg;
      if (origem.grupo != null && nomeDeParteInvalido(origem.grupo)) return msg;
      if (origem.grupo != null && (origem.preenchimento != null || origem.preenchimentoDaSaida != null)) return msg;
      for (const familia of ['furo', 'borda', 'parede', 'saida', 'preenchimento', 'preenchimentoDaSaida']) if (!validarEixo(origem[familia])) return msg;
      if (origem.tampa != null && origem.tampa !== 'fundo') return msg;
      return null;
    },
    resolver(st, registro, origem) {
      const furos = registro.furos;
      const M = furos.length;
      const passante = furos[0].saidas != null;
      const grupo = origem.grupo == null ? null : (registro.grupos ?? []).find((g) => g.nome === origem.grupo);
      if (origem.grupo != null && !grupo) {
        const nomes = (registro.grupos ?? []).map((g) => `'${g.nome}'`);
        return { erro: nomes.length
          ? `origem furo:${origem.id} não tem grupo '${origem.grupo}'; os grupos deste passo são ${nomes.join(', ')}`
          : `origem furo:${origem.id} não tem grupos nomeados neste passo` };
      }
      if (origem.saida != null && !passante) return { erro: `origem furo:${origem.id} é um furo CEGO — não tem saída; o fundo dele é tampa:'fundo'` };
      if (origem.tampa != null && passante) return { erro: `origem furo:${origem.id} é um furo PASSANTE — não tem fundo; a borda do outro lado é o eixo 'saida'` };
      if (origem.preenchimento != null && !registro.preenchimento.length) return { erro: `origem furo:${origem.id} abriu UM anel só — a borda dá a volta inteira e não sobra preenchimento; o preenchimento existe a partir de dois anéis no mesmo passo` };
      if (origem.preenchimentoDaSaida != null && !passante) return { erro: `origem furo:${origem.id} é um furo CEGO — não tem preenchimento de saída; o outro lado dele é a tampa 'fundo'` };
      if (origem.preenchimentoDaSaida != null && !registro.preenchimentoDaSaida.length) return { erro: `origem furo:${origem.id} abriu UM anel só — a borda de saída dá a volta inteira e não sobra preenchimento; o preenchimento existe a partir de dois anéis no mesmo passo` };

      /* quais FUROS: o eixo `furo` ausente é "todos", como as famílias. */
      const furosDoAlvo = grupo ? grupo.furos : Array.from({ length: M }, (_, k) => k);
      const Q = furosDoAlvo.length;
      let indicesLocais;
      if (eixoDeIndiceUnico(origem.furo)) {
        const r = indiceDeEixo(st, origem.furo, Q);
        if (r.erro) return { erro: `furo '${origem.furo}' da origem furo:${origem.id} ${r.erro}` };
        if (r.idx >= Q) return { erro: `furo ${textoDeEixo(origem.furo, r.idx)} fora do limite ${grupo ? `do grupo '${grupo.nome}' ` : ''}da origem furo:${origem.id} (0..${Q - 1})` };
        indicesLocais = [r.idx];
      } else {
        indicesLocais = indicesEixo(origem.furo, Q);
        if (typeof origem.furo === 'object' && origem.furo != null && !indicesLocais.length) {
          const { passo, fase } = origem.furo;
          return { erro: `filtro de furo {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${Q - 1} ${grupo ? `no grupo '${grupo.nome}' ` : ''}na origem furo:${origem.id}` };
        }
      }
      const semFamilia = origem.borda == null && origem.parede == null && origem.saida == null && origem.tampa == null
        && origem.preenchimento == null && origem.preenchimentoDaSaida == null;

      const faces = [];
      /* Um passo de UM furo não tem por que dizer "do furo 0" em cada
         diagnóstico: com M = 1 o texto é o de sempre, palavra por palavra. */
      const alvoDo = (k, local) => {
        if (grupo) return `do furo ${local} do grupo '${grupo.nome}' da origem furo:${origem.id}`;
        return M === 1 ? `da origem furo:${origem.id}` : `do furo ${k} da origem furo:${origem.id}`;
      };
      /* `anexos[j]` são as faces do preenchimento que a face refeita em anéis dá à aresta j do furo (o setor que a repartição antiga dava à `borda j`): quem
         escolhe a borda j leva junto o que ela cobria */
      const colher = (nome, lista, eixo, alvo, anexos = null) => {
        const leva = (j) => { for (const g of anexos?.[j] ?? []) if (st.F.has(g)) faces.push(g); };
        if (eixoDeIndiceUnico(eixo)) {
          const r = indiceDeEixo(st, eixo, lista.length);
          if (r.erro) return { erro: `${nome} '${eixo}' ${alvo} ${r.erro}` };
          if (r.idx >= lista.length) return { erro: `${nome} ${textoDeEixo(eixo, r.idx)} fora do limite ${alvo} (0..${lista.length - 1})` };
          const f = lista[r.idx];
          if (!st.F.has(f)) return { erro: `${nome} ${textoDeEixo(eixo, r.idx)} ${alvo} foi removida${consumoDe(st, f)}` };
          faces.push(f); leva(r.idx);
          return null;
        }
        const idx = indicesEixo(eixo, lista.length);
        if (typeof eixo === 'object' && eixo != null && !idx.length) {
          const { passo, fase } = eixo;
          return { erro: `filtro de ${nome} {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${lista.length - 1} na origem furo:${origem.id}` };
        }
        for (const k of idx) {
          const f = lista[k];
          const consumo = conferirConsumo(st, f, `${nome} ${k} ${alvo}`);
          if (consumo) return { erro: consumo };
          if (st.F.has(f)) { faces.push(f); leva(k); }
        }
        return null;
      };

      for (const local of indicesLocais) {
        const k = furosDoAlvo[local];
        const registroDoFuro = furos[k];
        const alvo = alvoDo(k, local);
        const familias = [['borda', registroDoFuro.bordas, registroDoFuro.anexosBorda], ['parede', registroDoFuro.paredes, null], ['saida', registroDoFuro.saidas, registroDoFuro.anexosSaida]];
        for (const [nome, lista, anexos] of familias) {
          if (lista == null) continue;
          const eixo = origem[nome];
          if (eixo == null && !semFamilia) continue;
          const erro = colher(nome, lista, eixo, alvo, anexos);
          if (erro) return erro;
        }
        if (registroDoFuro.fundo != null && (origem.tampa != null || semFamilia)) {
          const consumo = conferirConsumo(st, registroDoFuro.fundo, `tampa 'fundo' ${alvo}`);
          if (consumo) return { erro: consumo };
          if (!st.F.has(registroDoFuro.fundo)) {
            if (origem.tampa != null) return { erro: `tampa 'fundo' ${alvo} foi removida` };
          } else faces.push(registroDoFuro.fundo);
        }
      }

      /* O preenchimento é da FACE, não de um furo: ele entra quando a origem
         cita a peça inteira (sem eixo nenhum) ou quando é citado por nome.
         `{furo: k}` sozinho é "o furo k", e o furo k não tem preenchimento. */
      const inteira = semFamilia && origem.furo == null && origem.grupo == null;
      for (const [nome, lista] of [['preenchimento', registro.preenchimento], ['preenchimentoDaSaida', registro.preenchimentoDaSaida]]) {
        if (!lista.length) continue;
        const eixo = origem[nome];
        if (eixo == null && !inteira) continue;
        const erro = colher(nome, lista, eixo, `da origem furo:${origem.id}`);
        if (erro) return erro;
      }
      if (!faces.length) return { erro: `origem furo:${origem.id} não tem nenhuma face correspondente` };
      return { faces: [...new Set(faces)] };
    },
  },
  /* filete (ciclo "Curva e filete v1") — a origem que a op `filete` publica: os
     `n` PAINÉIS novos que substituem a aresta escolhida, um eixo NUMÉRICO só
     (`painel`, 0..n-1, mesma gramática dos outros eixos — inteiro, nome de
     PARAM/expressão, extremidade 'primeira'/'ultima', ausente = todos, ou
     filtro de progressão {passo,fase}). Não existe família nominal: a face de
     ENTRADA (`de`) e a face do outro lado da aresta continuam vivas com a
     IDENTIDADE que já tinham antes do filete (o filete não as consome — ver
     comentário da op), então elas seguem citáveis pela origem ANTIGA delas;
     só os painéis novos são desta origem. */
  filete: {
    validar(origem) {
      const chaves = ['op', 'id', 'painel'];
      const msg = "filete usa op, id e painel opcional (eixo numérico sobre os N painéis novos: inteiro, nome de parâmetro ou expressão '=…', extremidade 'primeira'/'ultima', ausente = todos, ou filtro de progressão {passo,fase})";
      if (!Object.keys(origem).every((k) => chaves.includes(k))) return msg;
      if (!validarEixo(origem.painel)) return msg;
      return null;
    },
    resolver(st, registro, origem) {
      const lista = registro.paineis;
      if (!lista.length) return { erro: `origem filete:${origem.id} não tem painéis` };
      if (eixoDeIndiceUnico(origem.painel)) {
        const r = indiceDeEixo(st, origem.painel, lista.length);
        if (r.erro) return { erro: `painel '${origem.painel}' da origem filete:${origem.id} ${r.erro}` };
        if (r.idx >= lista.length) return { erro: `painel ${textoDeEixo(origem.painel, r.idx)} fora do limite da origem filete:${origem.id} (0..${lista.length - 1})` };
        const f = lista[r.idx];
        if (!st.F.has(f)) return { erro: `painel ${textoDeEixo(origem.painel, r.idx)} da origem filete:${origem.id} foi removido${consumoDe(st, f)}` };
        return { faces: [f] };
      }
      const idx = indicesEixo(origem.painel, lista.length);
      if (typeof origem.painel === 'object' && origem.painel != null && !idx.length) {
        const { passo, fase } = origem.painel;
        return { erro: `filtro de painel {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${lista.length - 1} na origem filete:${origem.id}` };
      }
      const faces = [];
      for (const k of idx) {
        const f = lista[k];
        const consumo = conferirConsumo(st, f, `painel ${k} da origem filete:${origem.id}`);
        if (consumo) return { erro: consumo };
        if (st.F.has(f)) faces.push(f);
      }
      /* o degrau que fecha o fim do arco numa ponta oblíqua (arestas-em-grupos.js) é da faixa: sem eixo de painel, entra */
      if (origem.painel == null) for (const f of registro.degraus ?? []) if (st.F.has(f)) faces.push(f);
      if (!faces.length) return { erro: `origem filete:${origem.id} não tem nenhum painel vivo` };
      return { faces };
    },
  },
  /* `arredondarAresta` é o sucessor do chanfro `filete`: o eixo mantém a
     mesma gramática, mas cada face publicada é uma faixa da aproximação do
     arco. A operação não reaproveita o nome do v1 justamente para não fazer
     `painel:1` mudar de significado em conteúdo salvo. */
  arredondarAresta: {
    validar(origem) {
      const chaves = ['op', 'id', 'painel'];
      const msg = "arredondarAresta usa op, id e painel opcional (eixo numérico sobre os painéis do arco: inteiro, nome de parâmetro ou expressão '=…', extremidade 'primeira'/'ultima', ausente = todos, ou filtro de progressão {passo,fase})";
      if (!Object.keys(origem).every((k) => chaves.includes(k))) return msg;
      if (!validarEixo(origem.painel)) return msg;
      return null;
    },
    resolver(st, registro, origem) {
      const lista = registro.paineis;
      if (!lista.length) return { erro: `origem arredondarAresta:${origem.id} não tem painéis` };
      if (eixoDeIndiceUnico(origem.painel)) {
        const r = indiceDeEixo(st, origem.painel, lista.length);
        if (r.erro) return { erro: `painel '${origem.painel}' da origem arredondarAresta:${origem.id} ${r.erro}` };
        if (r.idx >= lista.length) return { erro: `painel ${textoDeEixo(origem.painel, r.idx)} fora do limite da origem arredondarAresta:${origem.id} (0..${lista.length - 1})` };
        const f = lista[r.idx];
        if (!st.F.has(f)) return { erro: `painel ${textoDeEixo(origem.painel, r.idx)} da origem arredondarAresta:${origem.id} foi removido${consumoDe(st, f)}` };
        return { faces: [f] };
      }
      const idx = indicesEixo(origem.painel, lista.length);
      if (typeof origem.painel === 'object' && origem.painel != null && !idx.length) {
        const { passo, fase } = origem.painel;
        return { erro: `filtro de painel {passo:${passo},fase:${fase}} não casa nenhum índice em 0..${lista.length - 1} na origem arredondarAresta:${origem.id}` };
      }
      const faces = [];
      for (const k of idx) {
        const f = lista[k];
        const consumo = conferirConsumo(st, f, `painel ${k} da origem arredondarAresta:${origem.id}`);
        if (consumo) return { erro: consumo };
        if (st.F.has(f)) faces.push(f);
      }
      /* o degrau que fecha o fim do arco numa ponta oblíqua (arestas-em-grupos.js) é da faixa: sem eixo de painel, entra */
      if (origem.painel == null) for (const f of registro.degraus ?? []) if (st.F.has(f)) faces.push(f);
      if (!faces.length) return { erro: `origem arredondarAresta:${origem.id} não tem nenhum painel vivo` };
      return { faces };
    },
  },
};

/* unir / subtrair / intersectar — a origem que a booleana publica (ver
   `operacoes/booleanas.js`). `{op,id}` sozinho são TODAS as faces do resultado;
   `costura: true` são só as faces que tocam a costura, a aresta onde um sólido
   encontra o outro. `costura` só aceita o literal true: um valor estranho
   aceito em silêncio devolveria a peça inteira no lugar da costura. */
function contratoBooleana(op) {
  return {
    validar(origem) {
      const msg = `${op} usa op, id e costura opcional (só o literal true: as faces que tocam a costura)`;
      if (!Object.keys(origem).every((k) => k === 'op' || k === 'id' || k === 'costura')) return msg;
      if (origem.costura != null && origem.costura !== true) return msg;
      return null;
    },
    resolver(st, registro, origem) {
      const lista = origem.costura ? registro.costura : registro.faces;
      for (const f of lista) {
        const consumo = conferirConsumo(st, f, `a face ${f} da origem ${op}:${origem.id}`);
        if (consumo) return { erro: consumo };
      }
      const faces = lista.filter((f) => st.F.has(f));
      return faces.length ? { faces } : { erro: `origem ${op}:${origem.id}${origem.costura ? ' não tem face viva na costura' : ' não tem nenhuma face viva'}` };
    },
  };
}
CONTRATOS_ORIGEM.unir = contratoBooleana('unir');
CONTRATOS_ORIGEM.subtrair = contratoBooleana('subtrair');
CONTRATOS_ORIGEM.intersectar = contratoBooleana('intersectar');
CONTRATOS_ORIGEM.aparar = contratoBooleana('aparar');
/* arredondarCostura — as faces novas do arredondamento, sem sub-endereço:
   elas saem de uma bola poliédrica, e um índice pela ordem da saída seria
   identidade posicional. */
CONTRATOS_ORIGEM.arredondarCostura = contratoFaces('arredondarCostura');
/* subdivisao — as faces da superfície refinada, sem sub-endereço por posição (a ordem de saída não é identidade). Com
   `espessura`, o sólido publica três grupos de significado fixo, citáveis por `parte`, como a casca: `externa` (a
   superfície subdividida, onde ficam as medidas), `interna` (a face derivada, a uma espessura dela) e `borda` (a parede
   das bordas livres e dos vãos). Sem `parte`, são todas. */
CONTRATOS_ORIGEM.subdivisao = {
  validar(origem) {
    const msg = "subdivisao usa op, id e parte opcional ('externa', 'interna' ou 'borda', só com espessura, ou o nome de um grupo declarado em `grupos` do passo)";
    if (!Object.keys(origem).every((k) => k === 'op' || k === 'id' || k === 'parte')) return msg;
    if (origem.parte != null && (typeof origem.parte !== 'string' || !origem.parte)) return msg;
    return null;
  },
  resolver(st, registro, origem) {
    /* `grupos` do passo: as faces da superfície refinada que descendem das faces da gaiola de cada grupo, citáveis pelo nome em `parte` */
    const grupo = origem.parte != null ? registro.grupos?.[origem.parte] : undefined;
    if (origem.parte != null && !grupo) {
      if (!['externa', 'interna', 'borda'].includes(origem.parte)) return { erro: `origem subdivisao:${origem.id} (${origem.parte}): subdivisao usa parte opcional ('externa', 'interna' ou 'borda', só com espessura) ou o nome de um grupo declarado em grupos do passo (${Object.keys(registro.grupos ?? {}).map((g) => `'${g}'`).join(', ') || 'nenhum'})` };
      if (!registro.espessura) return { erro: `origem subdivisao:${origem.id} (${origem.parte}): a superfície não tem espessura, e parte só existe com espessura` };
    }
    const lista = grupo ?? (origem.parte ? registro[origem.parte] : registro.faces);
    for (const f of lista) {
      const consumo = conferirConsumo(st, f, `a face ${f} da origem subdivisao:${origem.id}`);
      if (consumo) return { erro: consumo };
    }
    const faces = lista.filter((f) => st.F.has(f));
    return faces.length ? { faces } : { erro: `origem subdivisao:${origem.id}${origem.parte ? ` (${origem.parte})` : ''} não tem nenhuma face viva` };
  },
};
/* friso — as faces do sólido varrido, sem sub-endereço por posição; `parte: 'lateral'` cita a superfície varrida e
   `parte: 'pontas'` as tampas das pontas abertas (vazia na volta fechada e nas pontas fechadas). */
CONTRATOS_ORIGEM.friso = {
  validar(origem) {
    const msg = "friso usa op, id e parte opcional ('lateral' ou 'pontas')";
    if (!Object.keys(origem).every((k) => k === 'op' || k === 'id' || k === 'parte')) return msg;
    if (origem.parte != null && !['lateral', 'pontas'].includes(origem.parte)) return msg;
    return null;
  },
  resolver(st, registro, origem) {
    const lista = origem.parte ? registro[origem.parte] : registro.faces;
    for (const f of lista) {
      const consumo = conferirConsumo(st, f, `a face ${f} da origem friso:${origem.id}`);
      if (consumo) return { erro: consumo };
    }
    const faces = lista.filter((f) => st.F.has(f));
    return faces.length ? { faces } : { erro: `origem friso:${origem.id}${origem.parte ? ` (${origem.parte})` : ''} não tem nenhuma face viva` };
  },
};
/* aberturaPorContorno — a chapa cortada pelo contorno (`operacoes/abertura-por-contorno.js`): sem parte, as faces da chapa com a
   parede do vão; `parte: 'parede'` só a parede, e `parte: 'lente'` o pedaço retirado, quando o passo declarou `lente: true`. */
CONTRATOS_ORIGEM.aberturaPorContorno = {
  validar(origem) {
    const msg = "aberturaPorContorno usa op, id e parte opcional ('parede' ou 'lente')";
    if (!Object.keys(origem).every((k) => k === 'op' || k === 'id' || k === 'parte')) return msg;
    if (origem.parte != null && !['parede', 'lente'].includes(origem.parte)) return msg;
    return null;
  },
  resolver(st, registro, origem) {
    if (origem.parte === 'lente' && !registro.lenteDeclarada) return { erro: `origem aberturaPorContorno:${origem.id} (lente): o passo não declarou lente: true, e o pedaço retirado não saiu como sólido` };
    const lista = origem.parte ? registro[origem.parte] : registro.faces;
    for (const f of lista) {
      const consumo = conferirConsumo(st, f, `a face ${f} da origem aberturaPorContorno:${origem.id}`);
      if (consumo) return { erro: consumo };
    }
    const faces = lista.filter((f) => st.F.has(f));
    return faces.length ? { faces } : { erro: `origem aberturaPorContorno:${origem.id}${origem.parte ? ` (${origem.parte})` : ''} não tem nenhuma face viva` };
  },
};
/* casca — extensão nativa `procedural/extensoes/casca`: o resultado publica três grupos, citáveis por `parte`:
   `externa` (as faces fechadas do sólido, que continuam com id e vértices), `interna` (a parede de dentro, uma por face
   externa) e `borda` (a borda das faces abertas, uma por aresta). Sem `parte`, são todas. Os grupos são de significado
   fixo, não de posição: nenhum índice da malha é identidade. */
CONTRATOS_ORIGEM.casca = {
  validar(origem) {
    const msg = "casca usa op, id e parte opcional ('externa', 'interna' ou 'borda')";
    if (!Object.keys(origem).every((k) => k === 'op' || k === 'id' || k === 'parte')) return msg;
    if (origem.parte != null && !['externa', 'interna', 'borda'].includes(origem.parte)) return msg;
    return null;
  },
  resolver(st, registro, origem) {
    const lista = origem.parte ? registro[origem.parte] : registro.faces;
    for (const f of lista) {
      const consumo = conferirConsumo(st, f, `a face ${f} da origem casca:${origem.id}`);
      if (consumo) return { erro: consumo };
    }
    const faces = lista.filter((f) => st.F.has(f));
    return faces.length ? { faces } : { erro: `origem casca:${origem.id}${origem.parte ? ` (${origem.parte})` : ''} não tem nenhuma face viva` };
  },
};

/* chapaDobrada — extensão nativa `procedural/extensoes/chapa-dobrada`, com `origemId`. A chapa publica os grupos que a
   implementação monta (ver `gruposDaOrigem`) e a citação os combina por eixos, todos opcionais:
     `aba`   uma aba (ou várias, pelo eixo: inteiro, nome de parâmetro, 'primeira'/'ultima', {passo,fase}), as faces que
             correm ao longo dela, uma por lado;
     `dobra` uma dobra, os pedaços do arco dela, nos dois lados;
     `lado`  'esquerda' ou 'direita' no sentido da linha média, ou 'dentro' e 'fora' da dobra (só com `dobra` ou sozinho,
             quando vale para todas as dobras: numa aba, dentro e fora dependem da dobra que se olha e a citação é recusada);
     `borda` 'inicio' ou 'fim', a espessura cortada na ponta da primeira e da última aba;
     `tampa` 'menos' ou 'mais', a face de z = -largura/2 ou +largura/2; com `aba` ou `dobra`, as tiras da tampa que
             pertencem a ela (só com tampas:'em-tiras').
   `borda` não combina com os outros eixos, `tampa` não combina com `lado`, e `aba` não combina com `dobra`. Sem eixo nenhum são todas as faces.
   O significado de cada grupo é fixo: nenhuma posição na malha é identidade. */
const LADOS_DA_CHAPA = ['esquerda', 'direita', 'dentro', 'fora'];
CONTRATOS_ORIGEM.chapaDobrada = {
  validar(origem) {
    const chaves = ['op', 'id', 'aba', 'dobra', 'lado', 'borda', 'tampa'];
    const msg = "chapaDobrada usa op, id e, opcionais, aba ou dobra (eixo: inteiro, nome de parâmetro, 'primeira'/'ultima', {passo,fase}), lado ('esquerda', 'direita', 'dentro' ou 'fora'), borda ('inicio' ou 'fim') e tampa ('menos' ou 'mais')";
    if (!Object.keys(origem).every((k) => chaves.includes(k))) return msg;
    if (!validarEixo(origem.aba) || !validarEixo(origem.dobra)) return msg;
    if (origem.lado != null && !LADOS_DA_CHAPA.includes(origem.lado)) return msg;
    if (origem.borda != null && !['inicio', 'fim'].includes(origem.borda)) return msg;
    if (origem.tampa != null && !['menos', 'mais'].includes(origem.tampa)) return msg;
    if (origem.aba != null && origem.dobra != null) return 'chapaDobrada: aba e dobra são faces diferentes; cite uma ou a outra';
    if (origem.borda != null && (origem.aba != null || origem.dobra != null || origem.lado != null || origem.tampa != null)) return 'chapaDobrada: borda não combina com aba, dobra, lado nem tampa';
    if (origem.tampa != null && origem.lado != null) return 'chapaDobrada: tampa não combina com lado; combina só com aba ou dobra (tampas em tiras)';
    if (origem.aba != null && (origem.lado === 'dentro' || origem.lado === 'fora')) return "chapaDobrada: 'dentro' e 'fora' são do lado de uma dobra; numa aba use 'esquerda' ou 'direita'";
    return null;
  },
  resolver(st, registro, origem) {
    const nome = `origem chapaDobrada:${origem.id}`;
    const contar = (prefixo) => Object.keys(registro).filter((k) => k.startsWith(`${prefixo}.`)).reduce((maior, k) => Math.max(maior, Number(k.split('.')[1]) + 1), 0);
    const eixo = (valor, prefixo, rotulo) => {
      const total = contar(prefixo);
      if (!total) return { erro: `${nome} não tem ${rotulo}` };
      if (eixoDeIndiceUnico(valor)) {
        const r = indiceDeEixo(st, valor, total);
        if (r.erro) return { erro: `${prefixo} '${valor}' da ${nome} ${r.erro}` };
        if (r.idx >= total) return { erro: `${prefixo} ${textoDeEixo(valor, r.idx)} fora do limite da ${nome} (0..${total - 1})` };
        return { indices: [r.idx] };
      }
      const indices = indicesEixo(valor, total);
      if (!indices.length) return { erro: `filtro de ${prefixo} {passo:${valor.passo},fase:${valor.fase}} não casa nenhum índice em 0..${total - 1} na ${nome}` };
      return { indices };
    };
    let ids;
    if (origem.borda != null) ids = registro[`borda.${origem.borda}`];
    else if (origem.tampa != null && origem.aba == null && origem.dobra == null) ids = registro[`tampa.${origem.tampa}`];
    else if (origem.aba != null || origem.dobra != null) {
      const prefixo = origem.aba != null ? 'aba' : 'dobra';
      const r = eixo(origem[prefixo], prefixo, prefixo === 'aba' ? 'abas' : 'dobras (a chapa tem uma aba só)');
      if (r.erro) return r;
      if (origem.tampa != null) ids = r.indices.flatMap((k) => registro[`${prefixo}.${k}.tampa.${origem.tampa}`] ?? []);
      else {
        const lados = origem.lado != null ? [origem.lado] : ['esquerda', 'direita'];
        ids = r.indices.flatMap((k) => lados.flatMap((l) => registro[`${prefixo}.${k}.${l}`] ?? []));
      }
    } else ids = registro[origem.lado ?? 'faces'];
    for (const f of ids) {
      const consumo = conferirConsumo(st, f, `a face ${f} da ${nome}`);
      if (consumo) return { erro: consumo };
    }
    const faces = [...new Set(ids)].filter((f) => st.F.has(f)).sort((a, b) => a - b);
    return faces.length ? { faces } : { erro: `${nome} não tem nenhuma face viva nessa citação${origem.tampa != null && (origem.aba != null || origem.dobra != null) ? " (a tampa de uma aba ou dobra só existe com tampas:'em-tiras')" : ''}` };
  },
};

/* gruposDaExtensao — os grupos de faces que uma extensão nativa nomeou com `declararGrupos`. `grupo` é o nome livre que ela deu; sem ele, a
   citação é a malha toda dela. */
CONTRATOS_ORIGEM.gruposDaExtensao = {
  validar(origem) {
    const livre = origem.grupo == null || (typeof origem.grupo === 'string' && origem.grupo.trim() !== '');
    return livre && Object.keys(origem).every((k) => ['op', 'id', 'grupo'].includes(k)) ? null : 'gruposDaExtensao usa op, id e, opcional, grupo, um nome';
  },
  resolver(st, registro, origem) {
    const nome = `origem gruposDaExtensao:${origem.id}`; const { op: _op, passo: _passo, ...grupos } = registro; const ids = grupos[origem.grupo ?? 'faces'];
    if (!Array.isArray(ids)) return { erro: `${nome} não tem o grupo '${origem.grupo}'; tem: ${Object.keys(grupos).sort().join(', ')}` };
    for (const f of ids) { const consumo = conferirConsumo(st, f, `a face ${f} da ${nome}`); if (consumo) return { erro: consumo }; }
    const faces = ids.filter((f) => st.F.has(f)).sort((a, b) => a - b);
    return faces.length ? { faces } : { erro: `${nome} não tem nenhuma face viva nessa citação` };
  },
};

/* Fonte canônica curta para ferramentas e documentação de autoria. A lista é
   derivada dos contratos que `sel:{origem}` realmente resolve; não é uma
   segunda tabela mantida à mão. */
export const OPERACOES_COM_ORIGEM = Object.freeze(Object.keys(CONTRATOS_ORIGEM).sort());

function validarOrigem(origem) {
  if (!origem || typeof origem !== 'object' || Array.isArray(origem) || !Object.hasOwn(origem, 'op') || !Object.hasOwn(origem, 'id')) return { erro: 'origem precisa ser um objeto com op e id' };
  const contrato = CONTRATOS_ORIGEM[origem.op];
  if (!contrato) return { erro: `op de origem '${origem.op}' desconhecida` };
  if (!Number.isSafeInteger(origem.id) || origem.id < 0) return { erro: 'id da origem precisa ser inteiro não-negativo' };
  const erro = contrato.validar(origem);
  return erro ? { erro } : { contrato };
}
function textoDeclaracoes(origemId, declaracoes) {
  return `origemId ${origemId} ambígua: duplicado nas declarações dos passos ${declaracoes.map((d) => `${d.passo} (${d.op})`).join(', ')}`;
}
function mapearDeclaracoesOrigem(PASSOS) {
  const declaracoes = new Map();
  PASSOS.forEach((passo, i) => {
    const [op, args = {}] = Array.isArray(passo) ? passo : [];
    if (!CONTRATOS_ORIGEM[op] || !args || !Number.isSafeInteger(args.origemId) || args.origemId < 0) return;
    const lista = declaracoes.get(args.origemId) ?? [];
    lista.push({ passo: i, op }); declaracoes.set(args.origemId, lista);
  });
  return declaracoes;
}
/* COMPLETUDE DE ALIAS (A-7 / O-11) — só DIAGNÓSTICO, não muda resolução.
   Um alias é resolvido no momento da CITAÇÃO, mas o autor pensa nele como
   COISA: escreve `sel:{alias:'discoInteiro'}` num passo em que só metade do
   disco nasceu e recebe `origem cilindro:302 inexistente ou ainda não criada`
   — correto e inútil, porque não diz que basta ESPERAR. A informação já existe
   no núcleo: `mapearDeclaracoesOrigem` varre a lista inteira ANTES de executar
   e sabe em que passo cada origemId nasce. Daqui sai o passo em que o alias
   fica completo (o MAIOR passo entre as origens que ele une e que ainda não
   existem) e a lista do que falta. `null` = não é caso de completude (a origem
   não é declarada em passo nenhum, ou já nasceu — aí o erro é outro, e a
   mensagem genérica é a certa).

   NÃO resolve tarde de propósito: exigir completude só no fim da lista é
   mudança de SEMÂNTICA do formato salvo (Faixa 3 do plano), e mudar semântica
   junto com diagnóstico esconderia qual dos dois resolveu a dor.

   CONSELHO SÓ SE FOR VERDADE. "Espere o alias fechar" só está certo se TODO
   termo do alias ou já resolve, ou nasce num passo à frente COM A MESMA op. O
   primeiro desenho perguntava só `st.origens.has(origem.id)` — tratava "id
   registrado" como "termo resolvido" — e por isso mandava esperar um alias que
   nunca fecharia: `{op:'cilindro', id:7}` com o 7 declarado por um `cubo`
   falha em QUALQUER passo (`origem 7 foi declarada por 'cubo', não por
   'cilindro'`). Conselho errado ao lado do diagnóstico certo é pior que
   silêncio, porque a próxima IA segue a instrução e perde a rodada inteira. O
   termo permanentemente inválido agora tem mensagem PRÓPRIA: 'nunca fecha, e
   por quê'. */
function completudeDoAlias(st, termos, i) {
  let passoCompleto = -1;
  const pendentes = [];
  const nunca = [];   // termos que falham em QUALQUER passo: esperar não resolve
  for (const termo of termos) {
    const origem = origemDoTermoDeAlias(termo);
    if (!origem) { nunca.push('um termo do alias não é {origem:{op,id}} (aliases não encadeiam)'); continue; }
    const validacao = validarOrigem(origem);
    if (validacao.erro) { nunca.push(`o termo ${JSON.stringify(origem)} é inválido em qualquer passo: ${validacao.erro}`); continue; }
    const declaracoes = st.declaracoesOrigem.get(origem.id) ?? [];
    if (declaracoes.length > 1) { nunca.push(`${origem.op}:${origem.id} — ${textoDeclaracoes(origem.id, declaracoes)}`); continue; }
    const registros = st.origens.get(origem.id) ?? [];
    if (registros.length) {
      /* já nasceu — só continua segurando o alias se nasceu ERRADA (outra op, ou
         mais de um gerador na mesma identidade); nesse caso nunca vai casar. */
      if (registros.length !== 1) nunca.push(`${origem.op}:${origem.id} — a origem ${origem.id} tem ${registros.length} geradores declarando a mesma identidade`);
      else if (registros[0].op !== origem.op) nunca.push(`${origem.op}:${origem.id} — a origem ${origem.id} foi declarada por '${registros[0].op}', não por '${origem.op}'`);
      continue;
    }
    for (const d of declaracoes) {
      if (d.passo <= i) continue;              // declarada antes e mesmo assim ausente: outra causa (op abortou), mensagem genérica basta
      if (d.op !== origem.op) { nunca.push(`${origem.op}:${origem.id} — o passo ${d.passo} declara a origem ${origem.id} por '${d.op}', não por '${origem.op}'`); continue; }
      if (d.passo > passoCompleto) passoCompleto = d.passo;
      pendentes.push(`${d.op}:${origem.id} (nasce no passo ${d.passo})`);
    }
  }
  if (nunca.length) return { tipo: 'nunca', motivos: nunca };
  return passoCompleto < 0 ? null : { tipo: 'espera', passo: passoCompleto, pendentes };
}

/* forma de um termo de alias: EXATAMENTE `{origem:{...}}`. Uma definição só,
   usada pela resolução (que grita) e pelo diagnóstico de completude (que
   precisa saber se o termo é insalvável antes de mandar esperar). */
function origemDoTermoDeAlias(termo) {
  if (!termo || typeof termo !== 'object' || Array.isArray(termo)) return null;
  if (termo.alias != null || termo.origem == null) return null;
  if (Object.keys(termo).some((k) => k !== 'origem')) return null;
  return termo.origem;
}

/* A LEITURA DA RESOLUÇÃO É DA CITAÇÃO. Com o registro de leitura ligado (`OPCOES.leitura` ou `OPCOES.aoLer`, ver
   `planejador/leitura-do-passo.js`), o que `resolverOrigem` e `resolverSelecao` leem vai para o balde da resolução, e o que elas devolvem
   são os citados do passo. Desligado, `st.leitura` não existe e as duas chamam direto a resolução. */
function resolverOrigem(st, origem) {
  const leitura = st.leitura;
  if (!leitura) return resolverOrigemBruta(st, origem);
  leitura.entrarNaResolucao();
  try { const r = resolverOrigemBruta(st, origem); if (Array.isArray(r?.faces)) leitura.citar(r.faces, null); return r; } finally { leitura.sairDaResolucao(); }
}
function resolverSelecao(st, sel, op, i, opcoes) {
  const leitura = st.leitura;
  if (!leitura) return resolverSelecaoBruta(st, sel, op, i, opcoes);
  leitura.entrarNaResolucao();
  try { const r = resolverSelecaoBruta(st, sel, op, i, opcoes); leitura.citar(r.faces, r.vertices); return r; } finally { leitura.sairDaResolucao(); }
}

function resolverOrigemBruta(st, origem) {
  const validacao = validarOrigem(origem);
  if (validacao.erro) return { erro: `origem inválida: ${validacao.erro}` };
  const declaracoes = st.declaracoesOrigem.get(origem.id) ?? [];
  if (declaracoes.length > 1) return { erro: textoDeclaracoes(origem.id, declaracoes) };
  const registros = st.origens.get(origem.id) ?? [];
  if (!registros.length) return { erro: `origem ${origem.op}:${origem.id} inexistente ou ainda não criada` };
  if (registros.length !== 1) return { erro: `origem ${origem.id} ambígua: ${registros.length} geradores declararam esta identidade` };
  if (registros[0].op !== origem.op) return { erro: `origem ${origem.id} foi declarada por '${registros[0].op}', não por '${origem.op}'` };
  return comPedacosDaDivisao(st, validacao.contrato.resolver(st, registros[0], origem), origem);
}

/* A face que a `divisaoPorContorno` cortou continua sendo a mesma superfície, em pedaços: quem cita a face por origem cita os pedaços
   dela, logo depois dela, qualquer que seja o jeito de o gerador guardar as faces (lista, grade, mapa de cópias ou endereço de uma face
   só). Vale também para a origem citada dentro de outra (o `de` de uma cópia): a cópia feita depois da divisão copiou os pedaços, e a
   feita antes pula o pedaço que não conhece (`ehPedacoDaDivisao`, nos resolvedores do `espelha` e do `arranja`). O pedaço que um passo
   posterior consumiu grita, como a face consumida de qualquer origem; o que foi só apagado sai da lista. */
function comPedacosDaDivisao(st, resolvida, origem) {
  if (!Array.isArray(resolvida?.faces)) return resolvida;
  const todas = comOsPedacosDaDivisao(st, resolvida.faces);
  if (todas === resolvida.faces) return resolvida;
  const daOrigem = new Set(resolvida.faces);
  const faces = [];
  for (const f of todas) {
    if (daOrigem.has(f) || st.F.has(f)) { faces.push(f); continue; }
    const consumo = conferirConsumo(st, f, `a face ${f}, pedaço da face ${faceDeAntesDaDivisao(st, f)} da origem ${origem.op}:${origem.id} que a divisaoPorContorno cortou,`);
    if (consumo) return { erro: consumo };
  }
  return { ...resolvida, faces };
}

/* UMA face, endereçada por origem estrutural. É o que o `furo` exige de `de` e
   de `saida`: um corte precisa saber EXATAMENTE qual face ele abre, e uma
   origem que resolve para duas faces é endereço ambíguo, não escolha a fazer. */
function faceUnicaEstrutural(st, origem, op, campo, i) {
  const validacao = validarOrigem(origem);
  if (validacao.erro) { grita(st, i, op, campo, `${campo} exige uma origem estrutural {op,id,…}: ${validacao.erro}`); return null; }
  const r = resolverOrigem(st, origem);
  if (r.erro) { grita(st, i, op, campo, r.erro); return null; }
  const faces = [...new Set(r.faces)];
  if (faces.length !== 1) { grita(st, i, op, campo, `${campo} precisa resolver para EXATAMENTE uma face: ${JSON.stringify(origem)} resolveu para ${faces.length} (${faces.slice(0, 8).join(', ')}${faces.length > 8 ? ', …' : ''})`); return null; }
  return faces[0];
}

/* A origem resolvida como se as faces consumidas ainda vivessem: serve à citação de uma parte da fonte de uma cópia no lugar, depois de a booleana consumir a fonte.
   As faces consumidas voltam à malha como casca vazia só durante a chamada, e saem dela mesmo se o gerador gritar. */
function resolverOrigemSemVida(st, origem) {
  const fantasmas = [];
  const poe = (fid) => { if (Number.isSafeInteger(fid) && !st.F.has(fid)) { st.F.set(fid, { id: fid, vs: [] }); fantasmas.push(fid); } };
  /* a face que a fonte perdeu por uma booleana (`consumidas`) ou por `apagaFace` e `limparLascas`: o registro do gerador da fonte ainda a conhece, e a cópia, viva, é a que a citação endereça */
  for (const fid of st.consumidas.keys()) poe(fid);
  for (const reg of st.origens.get(origem?.id) ?? []) {
    for (const v of Object.values(reg)) {
      if (Array.isArray(v)) v.forEach(poe);
      else if (v && typeof v === 'object' && !(v instanceof Map)) for (const w of Object.values(v)) { if (Array.isArray(w)) w.forEach(poe); else poe(w); }
    }
  }
  try { return resolverOrigem(st, origem); } finally { for (const fid of fantasmas) st.F.delete(fid); }
}

/* Alguma outra cópia no lugar parte desta (`derivaDe` é o arranja `id`, a cópia inteira ou a de mesmo nome)? */
function usadaComoFonte(st, id, nome, k) {
  for (const registros of st.origens.values()) for (const r of registros) {
    const d = r.op === 'arranja' ? r.derivaDe : null;
    if (d && d.op === 'arranja' && d.id === id && (d.nome == null && d.copia == null ? true : d.nome != null ? d.nome === nome : d.copia === k)) return true;
  }
  return false;
}
/* A cópia ainda tem os vértices da fonte? Compara, face a face, as posições dos cantos; a fonte que sumiu não deixa casca dupla. */
function aindaEmCimaDaFonte(st, mapa) {
  const chave = (f) => f.vs.map((v) => (st.V.get(v) ?? []).map((x) => Math.round(x * 1e6)).join(',')).sort().join('|');
  for (const [fonte, copia] of mapa) {
    const A = st.F.get(fonte); const B = st.F.get(copia);
    if (!A || !B || chave(A) !== chave(B)) return false;
  }
  return true;
}

function resolverPorta(st, nome) {
  const porta = st.portas.get(nome);
  if (!porta) return { erro: `porta '${nome}' inexistente ou ainda não publicada` };
  const resultado = resolverOrigem(st, porta.de);
  return resultado.erro ? { erro: `porta '${nome}' inválida: ${resultado.erro}` } : resultado;
}

/* valida o `id` opcional de uma primitiva contra a base posicional: se o
   arquivo escreveu um id que não bate com a posição, é um aviso alto (não muda
   a numeração — a POSIÇÃO manda sempre). */
function confereId(st, i, op, args) {
  const b = baseDoPasso(i);
  if (typeof args.id === 'number' && args.id !== b) grita(st, i, op, args.id, `id ${args.id} ≠ base da posição ${b} — a posição manda`);
  return b;
}

/* resolverSelecao (D-129, `tudo` na Rodada B): a ÚNICA semântica de `sel` da
   Oficina. Devolve os dois alvos que uma op pode precisar: vértices e faces.
   `tudo:true` seleciona TODOS os vértices e TODAS as faces vivas — é a única
   forma EXPLÍCITA de dizer "a peça inteira" (ver comentário no corpo: por que
   não é `sel` ausente); `v` seleciona os vértices literais E toda face que
   toca algum deles; `f` seleciona as faces literais; `grupo` seleciona as
   faces cuja `f.parte` tem aquele nome; e `regiao` seleciona os vértices
   dentro da caixa INCLUSIVA e as faces segundo `modo` (abaixo).
   Campos presentes se UNEM. Assim uma região não vaza meia face para uma
   operação de atributo, mas rotaciona/transladar preservam exatamente a
   regra antiga: movem os vértices dentro da caixa.

   ASSIMETRIA de `regiao`, agora dita em voz alta (era implícita e custava
   caro; é o O-3 de docs/modelar/historico/OFICINA-OTIMIZACOES.md): um VÉRTICE entra
   se ELE estiver dentro da caixa — o eixo de vértice
   sempre leu a região como "toca". Uma FACE, até aqui, só entrava com TODOS
   os cantos dentro (`f.vs.every(dentro)`). A MESMA caixa selecionava, então,
   conjuntos diferentes conforme a op fosse de vértice (`transladar`) ou de
   face (`pincel`), e NADA no formato salvo dizia isso — é a origem clássica
   do ciclo "alarga a caixa, refotografa". `modo` torna a regra da FACE
   explícita: `contem` (DEFAULT — byte-compatível com toda peça já shipada) =
   face inteira dentro; `toca` = pelo menos um canto dentro. Valor diferente
   dos dois GRITA.

   O eixo de VÉRTICE não muda com `modo`: em `toca` a face entra, mas só os
   cantos DENTRO da caixa entram como vértice. É deliberado — se `toca`
   arrastasse os cantos de fora, ele mudaria em silêncio o que
   `transladar`/`rotaciona` movem, que é exatamente a classe de surpresa que
   este item veio matar. Quem quer a face inteira como alvo de vértice usa
   `sel:{f}`/`{origem}`/`{alias}`, que passam por `adicionaFace` e levam os
   cantos junto.

   A seleção é formato salvo: nunca ignora uma chave, uma referência ou uma
   seleção vazia. `grita` leva op + tipo + causa; a lista continua executando
   sem corromper o neutro. Só as ops que JÁ documentavam seleção vazia como
   no-op (vértice) passam `vazioNoop`.

   Os seletores (os sete históricos mais `onde`, que filtra) vivem numa LISTA SÓ (`SELETORES`, logo abaixo). Eram três
   listas escritas à mão e uma delas — a de seleção vazia — ensinava SEIS,
   omitindo justamente `alias`: o núcleo imprimindo a mesma omissão que o O-0
   tinha acabado de corrigir na skill, na hora em que o autor mais precisa da
   lista certa. Com lista única, um oitavo seletor entra nas três mensagens de
   uma vez e nenhuma pode envelhecer sozinha. */
const SELETORES = ['tudo', 'v', 'f', 'grupo', 'regiao', 'origem', 'porta', 'alias', 'onde'];
const SELETOR = new Set(SELETORES);

function resolverSelecaoBruta(st, sel, op, i, { vazioNoop = false, soVertices = false } = {}) {
  if (sel == null) return { vertices: new Set(st.V.keys()), faces: new Set(st.F.keys()) };
  if (typeof sel !== 'object' || Array.isArray(sel)) {
    grita(st, i, op, 'sel', `seleção inválida: sel precisa ser um objeto com ${SELETORES.join(', ')}`);
    return { vertices: new Set(), faces: new Set() };
  }
  for (const chave of Object.keys(sel)) if (!SELETOR.has(chave)) grita(st, i, op, `sel.${chave}`, `seleção desconhecida '${chave}' (só ${SELETORES.join(', ')})`);

  const vertices = new Set(), faces = new Set();
  const adicionaFace = (fid) => {
    const f = st.F.get(fid);
    if (!f) { grita(st, i, op, fid, 'face inexistente na seleção'); return; }
    faces.add(fid); for (const v of f.vs) vertices.add(v);
  };
  let teveChave = false;
  /* `tudo` (D-129/Rodada B): a única forma EXPLÍCITA de dizer "a peça inteira".
     Só aceita `true` literal — `tudo:false`/`1`/`'sim'` GRITAM, porque um valor
     estranho aceito em silêncio ensinaria a próxima IA a escrever besteira que
     passa. UNE com as outras chaves, como todo campo de `sel` já faz (redundante
     com outra chave não é erro). Isto é DELIBERADAMENTE diferente de `sel`
     ausente, que continua gritando: ausência nunca vira "tudo" por acidente —
     só a palavra explícita `tudo:true` significa a peça inteira. */
  if (sel.tudo != null) {
    teveChave = true;
    if (sel.tudo !== true) grita(st, i, op, 'sel.tudo', "seleção tudo inválida: só aceita o literal true");
    else { for (const v of st.V.keys()) vertices.add(v); for (const fid of st.F.keys()) faces.add(fid); }
  }
  if (sel.v != null) {
    teveChave = true;
    if (!Array.isArray(sel.v)) grita(st, i, op, 'sel.v', 'seleção v inválida: precisa ser uma lista de ids de vértice');
    else for (const v of sel.v) {
      if (!st.V.has(v)) { grita(st, i, op, v, 'vértice inexistente na seleção'); continue; }
      vertices.add(v);
      for (const f of st.F.values()) if (f.vs.includes(v)) faces.add(f.id);
    }
  }
  if (sel.f != null) {
    teveChave = true;
    if (!Array.isArray(sel.f)) grita(st, i, op, 'sel.f', 'seleção f inválida: precisa ser uma lista de ids de face');
    else for (const fid of sel.f) adicionaFace(fid);
  }
  if (sel.grupo != null) {
    teveChave = true;
    /* MESMO contrato da op `parte` (`temNomeDeParte`): o que não pode ser
       criado como identidade também não pode ser citado como grupo. */
    const erroGrupo = nomeDeParteInvalido(sel.grupo);
    if (erroGrupo) grita(st, i, op, 'sel.grupo', `seleção grupo inválida: nome de parte ${erroGrupo}`);
    else {
      let achou = false;
      for (const f of st.F.values()) if (f.parte === sel.grupo) { achou = true; adicionaFace(f.id); }
      if (!achou) grita(st, i, op, sel.grupo, `grupo '${sel.grupo}' não tem nenhuma face válida (nome errado, ou a op 'parte' ainda não rodou)`);
    }
  }
  if (sel.regiao != null) {
    teveChave = true;
    const r = sel.regiao;
    if (typeof r !== 'object' || Array.isArray(r) || r == null || Object.keys(r).some((k) => k !== 'min' && k !== 'max' && k !== 'modo') || !Object.hasOwn(r, 'min') || !Object.hasOwn(r, 'max')) {
      grita(st, i, op, 'sel.regiao', 'seleção regiao inválida: precisa ter min E max (e no máximo mais modo), os dois [x,y,z] finitos');
    } else if (r.modo != null && r.modo !== 'contem' && r.modo !== 'toca') {
      /* `modo` é chave do FORMATO SALVO: o conjunto de valores é fechado e
         valor estranho GRITA — 'contido'/'dentro'/true aceitos em silêncio
         cairiam no default e o autor juraria ter pedido `toca`. */
      grita(st, i, op, 'sel.regiao', `seleção regiao inválida: modo só aceita 'contem' (face inteira dentro, default) ou 'toca' (pelo menos um canto dentro); recebido ${JSON.stringify(r.modo)}`);
    } else if (r.modo != null && soVertices) {
      /* `modo` governa o eixo de FACE, e esta op consome só VÉRTICE: escrever
         `modo` aqui não muda NADA. Era engolido em silêncio — `toca`, `contem`
         e a ausência davam canon byte-idêntico em `transladar`, enquanto no
         `pincel` a MESMA caixa pinta 1 face contra 5. Ou seja, a chave
         funcionava numa op e evaporava na outra, e o autor que copiasse o
         `sel` de um exemplo de `pincel` para um `transladar` recebia calado o
         comportamento antigo — a malha rasgando de novo, que é justamente o
         ciclo que este item veio matar.

         Escolhi GRITAR em vez de fazer `modo` mover vértice: sob `toca` os
         cantos de FORA da caixa entrariam no arrasto, o que muda em silêncio o
         que `transladar`/`rotaciona` movem em toda peça futura — trocar um
         no-op mudo por uma mudança SILENCIOSA de semântica não é conserto. E `contem`
         também grita: o eixo de vértice sempre foi "toca" (um ponto ou está
         dentro ou não está), então `contem` numa op de vértice é igualmente
         inerte e igualmente mentiroso. Fail-closed como o `modo` inválido acima
         — a região não seleciona nada e o diagnóstico diz a saída. */
      grita(st, i, op, 'sel.regiao', `seleção regiao inválida: modo só governa o eixo de FACE, e '${op}' consome só vértices — um vértice entra sempre que estiver DENTRO da caixa, então modo:${JSON.stringify(r.modo)} aqui não teria efeito nenhum. Tire o modo (a seleção de vértice não muda), ou aplique a caixa numa op de face (pincel/parte/material/solido); para arrastar a face inteira use sel:{f}/{origem}/{alias}, que levam os cantos junto.`);
    } else {
      let min, max;
      try { min = st.vec(r.min); max = st.vec(r.max); }
      catch (e) { grita(st, i, op, 'sel.regiao', `seleção regiao inválida: ${e.message}`); }
      if (min && max) {
        if (min.some((v, k) => v > max[k])) grita(st, i, op, 'sel.regiao', 'seleção regiao inválida: min não pode ser maior que max');
        else {
          const dentro = (p) => p[0] >= min[0] && p[0] <= max[0] && p[1] >= min[1] && p[1] <= max[1] && p[2] >= min[2] && p[2] <= max[2];
          const toca = r.modo === 'toca';
          for (const [v, p] of st.V) if (dentro(p)) vertices.add(v);
          // `contem` = every (regra histórica, o default); `toca` = some. O eixo de VÉRTICE acima é o mesmo nos dois.
          for (const f of st.F.values()) if (toca ? f.vs.some((v) => dentro(st.V.get(v))) : f.vs.every((v) => dentro(st.V.get(v)))) faces.add(f.id);
        }
      }
    }
  }
  if (sel.origem != null) {
    teveChave = true;
    const origem = sel.origem;
    const resultado = resolverOrigem(st, origem);
    if (resultado.erro) grita(st, i, op, 'sel.origem', resultado.erro);
    else for (const fid of resultado.faces) adicionaFace(fid);
  }
  if (sel.porta != null) {
    teveChave = true;
    if (nomeDeParteInvalido(sel.porta)) grita(st, i, op, 'sel.porta', "seleção porta inválida: precisa ser um nome semântico visível");
    else {
      const resultado = resolverPorta(st, sel.porta);
      if (resultado.erro) grita(st, i, op, 'sel.porta', resultado.erro);
      else for (const fid of resultado.faces) adicionaFace(fid);
    }
  }
  if (sel.alias != null) {
    teveChave = true;
    const nome = sel.alias;
    const def = st.aliases.get(nome);
    if (typeof nome !== 'string' || !def) grita(st, i, op, 'sel.alias', `alias '${nome}' inexistente`);
    else {
      const termos = def.unir ?? [def];
      if (!Array.isArray(termos) || !termos.length) grita(st, i, op, 'sel.alias', `alias '${nome}' inválido: precisa apontar para origem ou unir`);
      else {
        const antes = st.orfaos.length;
        for (const termo of termos) {
          if (!origemDoTermoDeAlias(termo)) { grita(st, i, op, 'sel.alias', `alias '${nome}' inválido: aliases não encadeiam e só aceitam origem`); continue; }
          const r = resolverSelecao(st, termo, op, i, { soVertices });
          for (const v of r.vertices) vertices.add(v); for (const f of r.faces) faces.add(f);
        }
        if (st.orfaos.length > antes) {
          /* O-11: além da causa (que já gritou acima), dizer QUANDO o alias
             fica citável. Uma mensagem por CITAÇÃO, não por termo. */
          const completude = completudeDoAlias(st, termos, i);
          if (completude && completude.tipo === 'espera') grita(st, i, op, 'sel.alias', `alias '${nome}' fica completo no passo ${completude.passo}; você citou no passo ${i} — falta ${completude.pendentes.join(', ')}. Espere o alias fechar (cite depois desse passo) ou use um alias por primitiva nas operações intermediárias.`);
          else if (completude && completude.tipo === 'nunca') grita(st, i, op, 'sel.alias', `alias '${nome}' NUNCA fica completo — esperar não resolve: ${completude.motivos.join('; ')}. Corrija a definição do alias.`);
          vertices.clear(); faces.clear();
        }
      }
    }
  }
  /* `onde` (seleção por propriedade geométrica, selecao-geometrica.js) é o único campo que FILTRA em vez de unir: com
     outras chaves na mesma seleção escolhe dentro do que elas juntaram, sozinho escolhe na malha viva inteira. O
     resultado SUBSTITUI faces e vértices; alvo:'aresta' devolve também `arestas` (pares de vértices) e nenhuma face.
     Seleção vazia grita aqui mesmo nas ops que aceitam seleção de vértice vazia: pedir um critério e não achar nada
     é engano de intenção, não um no-op documentado. */
  let arestas = null;
  if (sel.onde != null) {
    const outras = teveChave;
    teveChave = true;
    const lido = lerOnde(st, sel.onde);
    if (lido.erro) grita(st, i, op, 'sel.onde', `seleção onde inválida: ${lido.erro}`);
    else {
      const r = resolverOnde(st, lido.onde, outras ? { faces } : null, normalDaFace);
      if (r.erro) grita(st, i, op, 'sel.onde', r.erro);
      else {
        faces.clear(); vertices.clear();
        for (const f of r.faces) faces.add(f);
        for (const v of r.vertices) vertices.add(v);
        arestas = r.arestas;
      }
    }
    if (!faces.size && !vertices.size) return { vertices, faces, arestas: [] };
  }
  /* a lista dos SETE, igual à da chave desconhecida logo acima: o núcleo estava
     ensinando seis e escondendo justamente `alias` — a mesma omissão que o O-0
     acabou de corrigir na skill, impressa pela própria ferramenta. */
  if (!teveChave) grita(st, i, op, 'sel', `seleção vazia: informe ${SELETORES.join(', ')}`);
  if (!vertices.size && !faces.size && !vazioNoop) grita(st, i, op, 'sel', 'seleção vazia: nenhum alvo válido foi encontrado');
  return { vertices, faces, arestas: arestas ?? [] };
}

/* `soVertices`: quem entra por aqui (displace/transladar/rotaciona) descarta as
   faces resolvidas. É essa informação que deixa `sel.regiao.modo` — chave que só
   governa o eixo de face — gritar em vez de evaporar. */
function resolverAlvosV(st, sel, op, i) { return resolverSelecao(st, sel, op, i, { vazioNoop: true, soVertices: true }).vertices; }

/* A assinatura histórica `faces:[ids]` continua igual. `faces` e `sel` na
   mesma op seriam duas fontes concorrentes, então GRITAM em vez de unir por
   acidente. Operações por face não têm seleção vazia documentada como no-op. */
function resolverAlvosF(st, a, op, i, { todasQuandoAusente = false } = {}) {
  if (a.faces != null && a.sel != null) {
    grita(st, i, op, 'faces+sel', 'seleção ambígua: use faces:[ids] (legado) OU sel:{...}, nunca os dois');
    return new Set();
  }
  if (a.faces != null) {
    if (!Array.isArray(a.faces)) { grita(st, i, op, 'faces', 'seleção faces inválida: precisa ser uma lista de ids de face'); return new Set(); }
    const faces = new Set();
    for (const fid of a.faces) {
      if (!st.F.has(fid)) { grita(st, i, op, fid, 'face inexistente na seleção'); continue; }
      faces.add(fid);
    }
    if (!faces.size) grita(st, i, op, 'faces', 'seleção vazia: nenhum id de face válido foi encontrado');
    return faces;
  }
  if (a.sel != null) {
    const faces = resolverSelecao(st, a.sel, op, i).faces;
    // Uma região pode conter vértice(s) mas nenhuma face INTEIRA; para uma op
    // de atributo isso ainda é seleção vazia, nunca um no-op silencioso.
    if (!faces.size) grita(st, i, op, 'sel', 'seleção vazia para faces: nenhum alvo de face válido foi encontrado');
    return faces;
  }
  if (todasQuandoAusente) return new Set(st.F.keys());
  grita(st, i, op, 'seleção', 'seleção ausente: use faces:[ids] (legado) ou sel:{...}');
  return new Set();
}

/* `sel` que precisa resolver para EXATAMENTE uma aresta: só `onde:{alvo:'aresta',…}` produz arestas. Devolve o par de
   vértices [p, q] (p < q) ou null depois de gritar em `sel`, com a contagem do que resolveu. Quem a usa
   (arredondarAresta, filete, moveA) escolhe o que fazer com o par. */
function resolverAresta(st, sel, op, i) {
  const antes = st.orfaos.length;
  const r = resolverSelecao(st, sel, op, i);
  if (st.orfaos.length !== antes) return null;
  if (r.arestas.length !== 1) {
    grita(st, i, op, 'sel', `sel precisa resolver para EXATAMENTE uma aresta (use onde:{alvo:'aresta',…}); resolveu ${r.arestas.length}${r.arestas.length ? `: ${r.arestas.slice(0, 6).map(([p, q]) => `${p}-${q}`).join(', ')}${r.arestas.length > 6 ? ', …' : ''}` : ''}`);
    return null;
  }
  return r.arestas[0];
}

/* ----------------------------------------------------------------------------
   Frame de TRANSPORTE PARALELO — usado só pela op `loft` abaixo. Reimplementado
   AQUI, byte-equivalente ao `quadro`/`transporta` de motor/arvore-cartoon.js (a
   convenção já provada no `galhoSeca` daquele arquivo): MESMA matemática, MESMA
   ordem de operações — mas LOCAL, porque o núcleo não importa do motor de
   árvores (fica autocontido). `quadroLoft(t)` monta a semente do frame a partir
   de uma tangente `t` (um eixo de referência quase-perpendicular evita produto
   vetorial quase-nulo); `transportaLoft(uPrev, t)` propaga o `u` anterior pra
   uma tangente NOVA projetando fora a componente ao longo dela (`u = uPrev −
   t·(uPrev·t)`) e renormalizando — e, se isso degenerar (tangente ~oposta à
   anterior), refaz do zero com `quadroLoft(t)`. É isto que faz o `loft` não
   TORCER numa curva: o `u` acompanha a tangente pelo caminho mais curto. */
function quadroLoft(t) {
  const ref = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const c = cross3(ref, t);
  const u = norm3(c[0], c[1], c[2]);
  return [u, cross3(u, t)];
}
function transportaLoft(uPrev, t) {
  const dot = uPrev[0] * t[0] + uPrev[1] * t[1] + uPrev[2] * t[2];
  let u = [uPrev[0] - t[0] * dot, uPrev[1] - t[1] * dot, uPrev[2] - t[2] * dot];
  if (Math.hypot(u[0], u[1], u[2]) < 1e-4) u = quadroLoft(t)[0];
  return norm3(u[0], u[1], u[2]);
}

/* ----------------------------------------------------------------------------
   CORTE — as peças de geometria plana que o `furo` usa. Ficam aqui, fora da op,
   porque cada uma é uma pergunta com resposta objetiva e testável isolada.
---------------------------------------------------------------------------- */

/* Uma face vista como POLÍGONO PLANO: normal (Newell), quadro 2D (u,w) com
   `cross(u,w) === N`, e os cantos já projetados nesse quadro. `u` vem de
   `referencia` (projetada no plano, a MESMA regra da `orientacao` do loft)
   quando ela é dada; senão do quadro determinístico do `quadroLoft`.
   Devolve `{erro}` quando a face não é plana: um furo numa face torta não tem
   plano de entrada, e furar "mais ou menos no plano médio" seria a escolha
   interna voltando pela janela. `faceLike` ({vs}) é o contorno de uma região
   plana de várias faces, que o `furo` lê como uma face só. */
function poligonoPlano(st, fid, referencia, faceLike) {
  const f = faceLike ?? st.F.get(fid);
  const rotulo = faceLike?.rotulo ?? `a face ${fid}`;
  const P = f.vs.map((v) => st.V.get(v));
  if (P.some((p) => !p)) return { erro: `${rotulo} tem canto sem posição` };
  if (P.length < 3) return { erro: `${rotulo} tem ${P.length} canto(s) — um polígono precisa de 3` };
  const N = normalDaFace(st.V, f.vs);
  const c = [0, 0, 0];
  for (const p of P) { c[0] += p[0] / P.length; c[1] += p[1] / P.length; c[2] += p[2] / P.length; }
  let escala = 0;
  for (const p of P) escala = Math.max(escala, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
  const tol = 1e-6 * Math.max(1, escala);
  for (let k = 0; k < P.length; k++) {
    const d = (P[k][0] - c[0]) * N[0] + (P[k][1] - c[1]) * N[1] + (P[k][2] - c[2]) * N[2];
    if (Math.abs(d) > tol) return { erro: `${rotulo} não é plana: o canto ${f.vs[k]} está a ${d.toFixed(6)} do plano médio (tolerância ${tol.toExponential(1)})` };
  }
  let u;
  if (referencia) {
    const dot = referencia[0] * N[0] + referencia[1] * N[1] + referencia[2] * N[2];
    const px = referencia[0] - N[0] * dot, py = referencia[1] - N[1] * dot, pz = referencia[2] - N[2] * dot;
    if (Math.hypot(px, py, pz) < 1e-4) return { erro: `orientacao ${JSON.stringify(referencia.map((n) => +n.toFixed(6)))} é paralela à normal ${faceLike?.rotulo ? `d${rotulo}` : `da face ${fid}`} — a projeção no plano da face é nula, não há orientação a declarar` };
    u = norm3(px, py, pz);
  } else {
    u = quadroLoft(N)[0];
  }
  const w = cross3(N, u);
  const proj = (p) => [(p[0] - c[0]) * u[0] + (p[1] - c[1]) * u[1] + (p[2] - c[2]) * u[2], (p[0] - c[0]) * w[0] + (p[1] - c[1]) * w[1] + (p[2] - c[2]) * w[2]];
  return { face: f, N, u, w, centro: c, P, uv: P.map(proj), proj, escala };
}

/* Convexidade + área positiva no quadro (u,w). O `furo` só corta polígono
   CONVEXO, e isso é DECISÃO, não omissão: num polígono côncavo "dentro da
   face" deixa de ser decidível por produto vetorial de aresta, o anel pode
   ficar dentro do fecho e fora da face, e a borda anular sairia com faces
   sobrepostas — silenciosamente errado e plausível na foto. Côncavo GRITA. */
function convexoCCW(uv) {
  let area = 0;
  const n = uv.length;
  for (let k = 0; k < n; k++) { const p = uv[k], q = uv[(k + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
  if (!(area > 0)) return `o polígono tem área ${(area / 2).toExponential(2)} no próprio plano — degenerado ou com winding invertido`;
  const esc = Math.sqrt(Math.abs(area));
  for (let k = 0; k < n; k++) {
    const p = uv[k], q = uv[(k + 1) % n], r = uv[(k + 2) % n];
    const cruz = (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]);
    if (cruz < -1e-9 * esc * esc) return `o canto ${(k + 1) % n} é reflexo — o polígono é CÔNCAVO`;
  }
  return null;
}

/* Margem do ponto para DENTRO do polígono convexo CCW: a menor distância
   assinada até as retas das arestas. Positiva = estritamente dentro. */
function margemDentro(uv, ponto) {
  let menor = Infinity;
  for (let k = 0; k < uv.length; k++) {
    const p = uv[k], q = uv[(k + 1) % uv.length];
    const ex = q[0] - p[0], ey = q[1] - p[1];
    const len = Math.hypot(ex, ey) || 1;
    menor = Math.min(menor, (ex * (ponto[1] - p[1]) - ey * (ponto[0] - p[0])) / len);
  }
  return menor;
}

/* A BORDA ANULAR: a lista de faces que preenche o espaço entre o contorno
   externo (os cantos ORIGINAIS da face, que continuam existindo — é por isso
   que o corte não abre fenda com a vizinhança) e o anel do furo.

   REGRA (formato salvo): são SEMPRE `lados` faces, uma por ARESTA do anel, e a
   face `j` é a que contém a aresta do anel `j → j+1`. Essa contagem não depende
   de geometria nenhuma: mudar `raio`, `centro` ou o número de cantos da face
   NÃO renumera a borda. O que a geometria escolhe é só QUANTOS cantos externos
   cada face abraça: o canto `k` entra na face `j` cujo setor angular (em torno
   do centro do furo, no quadro (u,w)) o contém. Um polígono convexo com o
   centro dentro tem os cantos em ordem angular crescente, então o casamento é
   cíclico e monótono, cada aresta externa é usada UMA vez, e as faces vizinhas
   compartilham exatamente o corte radial que as separa (malha fechada).

   Escolher o canto por ÂNGULO, e não por índice (`floor(j·n/lados)`), foi
   medido: o casamento por índice produz quadriláteros REFLEXOS num quadrado
   com furo central e `lados:8` — planos, mas côncavos, e o leque de
   triangulação do visor os preenche torto. */
function bordaAnular(uv, anelUV) {
  const n = uv.length, L = anelUV.length;
  const TAU = Math.PI * 2;
  const ang = (p) => { const t = Math.atan2(p[1], p[0]); return t < 0 ? t + TAU : t; };
  const theta = uv.map(ang);
  const ancora = [];
  for (let j = 0; j < L; j++) {
    const phi = ang(anelUV[j]);
    let melhor = 0, melhorDist = Infinity;
    for (let k = 0; k < n; k++) {
      const d = (phi - theta[k] + TAU) % TAU;
      if (d < melhorDist) { melhorDist = d; melhor = k; }
    }
    ancora.push(melhor);
  }
  const faces = [];
  let arestasUsadas = 0;
  for (let j = 0; j < L; j++) {
    const de = ancora[j], ate = ancora[(j + 1) % L];
    const externos = [de];
    let k = de, passos = 0;
    while (k !== ate) { k = (k + 1) % n; externos.push(k); if (++passos > n) return { erro: 'casamento angular do anel não fechou o contorno externo' }; }
    arestasUsadas += passos;
    faces.push({ externos, anel: [(j + 1) % L, j] });
  }
  if (arestasUsadas !== n) return { erro: `a borda usaria ${arestasUsadas} aresta(s) do contorno de ${n} — o casamento angular não é uma volta` };
  return { faces };
}

/* SEPARAÇÃO ENTRE ANÉIS (ciclo "Furo v2") — dois anéis do MESMO passo não podem
   se tocar. Teorema do eixo separador entre dois convexos: se existe um eixo
   (normal de alguma aresta de um dos dois) em que as projeções não se
   encostam, eles são disjuntos. Encostar conta como cruzar: dois furos que se
   tocam num ponto produziriam uma borda com vértice pinçado, e o resultado é
   plausível na foto e errado na malha. Sem tolerância cega: a folga exigida
   acompanha a escala da face. */
function aneisSeSobrepoem(A, B, escala) {
  const folga = 1e-9 * Math.max(1, escala);
  for (const [P, Q] of [[A, B], [B, A]]) {
    for (let k = 0; k < P.length; k++) {
      const p = P[k], q = P[(k + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const len = Math.hypot(ex, ey);
      if (!(len > 0)) continue;
      const nx = -ey / len, ny = ex / len;
      let maxP = -Infinity, minP = Infinity, maxQ = -Infinity, minQ = Infinity;
      for (const r of P) { const t = r[0] * nx + r[1] * ny; maxP = Math.max(maxP, t); minP = Math.min(minP, t); }
      for (const r of Q) { const t = r[0] * nx + r[1] * ny; maxQ = Math.max(maxQ, t); minQ = Math.min(minQ, t); }
      if (minQ - maxP > folga || minP - maxQ > folga) return false;
    }
  }
  return true;
}

/* --- primitivas de triangulação, usadas só pela borda de VÁRIOS anéis --- */
function cruz2(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
function dentroEstrito(A, B, C, P, eps) {
  return cruz2(A, B, P) > eps && cruz2(B, C, P) > eps && cruz2(C, A, P) > eps;
}
/* Cruzamento PRÓPRIO de dois segmentos: os interiores se encontram. Tocar por
   um extremo compartilhado não conta — é assim que uma ponte encosta no
   contorno sem ser recusada por encostar nele. */
function segmentosCruzam(a, b, c, d, eps) {
  const d1 = cruz2(c, d, a), d2 = cruz2(c, d, b), d3 = cruz2(a, b, c), d4 = cruz2(a, b, d);
  if (((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps))) return true;
  return false;
}
function pontoNoSegmento(a, b, p, eps) {
  if (Math.abs(cruz2(a, b, p)) > eps) return false;
  const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1);
  return t > 1e-9 && t < 1 - 1e-9;
}
function areaPoligono(P) {
  let a = 0;
  for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}

/* Fallback completo para polígono com buracos. Ele recebe somente anéis já
   validados por `furo`, não cria pontos e ainda passa pelas mesmas provas de
   área, borda e famílias semânticas que protegem o caminho de pontes. */
function triangularComEarcut(contorno, aneis) {
  const pts = [], tags = [], plano = [], indicesDosAneis = [], baseAnel = [];
  const incluir = (p, tag) => { pts.push(p); tags.push(tag); plano.push(p[0], p[1]); };
  contorno.forEach((p, i) => incluir(p, { tipo: 'contorno', i }));
  aneis.forEach((anel, k) => {
    indicesDosAneis.push(pts.length); baseAnel.push(pts.length);
    anel.forEach((p, j) => incluir(p, { tipo: 'anel', k, j }));
  });
  const saida = earcut(plano, indicesDosAneis, 2);
  if (saida.length % 3) return { erro: 'o fallback de triangulação devolveu uma lista incompleta de triângulos' };
  const tri = [];
  for (let i = 0; i < saida.length; i += 3) {
    const t = [saida[i], saida[i + 1], saida[i + 2]];
    if (cruz2(pts[t[0]], pts[t[1]], pts[t[2]]) < 0) [t[1], t[2]] = [t[2], t[1]];
    tri.push(t);
  }

  const esperado = contorno.length + aneis.reduce((s, r) => s + r.length, 0) + 2 * aneis.length - 2;
  if (tri.length !== esperado) return { erro: `a partição saiu com ${tri.length} triângulo(s) e a contagem fechada é ${esperado}` };
  let area = 0;
  for (const [a, b, d] of tri) { const t = cruz2(pts[a], pts[b], pts[d]) / 2; if (!(t > 0)) return { erro: 'a partição criou um triângulo de área nula ou invertida' }; area += t; }
  const alvo = areaPoligono(contorno) - aneis.reduce((s, r) => s + areaPoligono(r), 0);
  if (Math.abs(area - alvo) > 1e-9 * Math.max(1, Math.abs(alvo))) return { erro: `a partição cobre ${area} de área e a região tem ${alvo}` };
  const conta = new Map();
  for (const [a, b, d] of tri) for (const [x, y] of [[a, b], [b, d], [d, a]]) conta.set(`${x}>${y}`, (conta.get(`${x}>${y}`) ?? 0) + 1);
  const borda = new Set();
  for (let i = 0; i < contorno.length; i++) borda.add(`${i}>${(i + 1) % contorno.length}`);
  aneis.forEach((anel, k) => { for (let j = 0; j < anel.length; j++) borda.add(`${baseAnel[k] + (j + 1) % anel.length}>${baseAnel[k] + j}`); });
  for (const [chave, n] of conta) {
    const [x, y] = chave.split('>');
    if (borda.has(chave)) { if (n !== 1) return { erro: `a aresta de borda ${chave} aparece ${n} vezes` }; continue; }
    if (n !== 1 || (conta.get(`${y}>${x}`) ?? 0) !== 1) return { erro: `a aresta interna ${chave} não é compartilhada por exatamente dois triângulos` };
  }
  for (const chave of borda) if ((conta.get(chave) ?? 0) !== 1) return { erro: `a aresta de borda ${chave} ficou sem triângulo` };

  const bordas = aneis.map((anel) => new Array(anel.length).fill(null));
  const preenchimento = [];
  tri.forEach((t) => {
    const desc = { cantos: t.map((v) => tags[v]) };
    let dono = null;
    for (let e = 0; e < 3; e++) {
      const x = tags[t[e]], y = tags[t[(e + 1) % 3]];
      if (x.tipo === 'anel' && y.tipo === 'anel' && x.k === y.k && y.j === (x.j + aneis[x.k].length - 1) % aneis[x.k].length) { dono = { k: x.k, j: y.j }; break; }
    }
    if (dono) bordas[dono.k][dono.j] = desc; else preenchimento.push(desc);
  });
  for (let k = 0; k < bordas.length; k++) for (let j = 0; j < bordas[k].length; j++) if (!bordas[k][j]) return { erro: `a aresta ${j} do anel ${k} não caiu em triângulo nenhum` };
  return { bordas, preenchimento };
}

/* A BORDA DE VÁRIOS ANÉIS (ciclo "Furo v2") — a partição do polígono quando o
   passo abre MAIS DE UM furo na mesma face. A borda anular de um anel só (a
   `bordaAnular` acima) é a volta simples entre um contorno e um anel; com dois
   anéis ela não existe, e foi exatamente isso que A-26 registrou.

   A REGRA, e por que ela é esta: triangular a região (contorno menos os anéis)
   SEM CRIAR VÉRTICE NENHUM. Nenhum ponto novo aparece no contorno, então
   nenhuma face vizinha da peça fica com um vértice no meio de uma aresta dela
   (junção em T, que é fenda de malha). Foi por isso que a partição por células
   (uma célula por furo, cortada pelos eixos radicais) foi RECUSADA: além da
   junção em T no contorno, o centro radical de três furos é um ponto que três
   células calculam por três contas diferentes, e costurar isso exige solda por
   tolerância — a régua que este núcleo já recusou no `arranja`.

   A saída é uma triangulação por PONTES e ORELHAS: cada anel é ligado ao
   polígono corrente pela ponte mais curta que não cruza nada (empate desfeito
   pelo menor índice, então é determinística), e o polígono simples resultante
   é cortado por orelhas. Contagem FECHADA, derivada de Euler e conferida:
   `n + M·L + 2M − 2` triângulos, com `n` cantos do contorno, `M` anéis de `L`
   lados. Como toda aresta de anel é aresta de BORDA da região, ela cai em
   EXATAMENTE um triângulo: é isso que dá ao anel `k` as suas `L` faces de
   borda, indexadas pela aresta `j → j+1` do anel, do mesmo jeito que no furo
   de um anel só. O que sobra é o PREENCHIMENTO, a superfície da face que não
   toca anel nenhum.

   Nada aqui é aceito no escuro: a saída passa por três provas antes de virar
   face — a soma das áreas bate com contorno menos anéis, toda aresta de borda
   é usada uma vez e toda aresta interna exatamente duas (em direções opostas),
   e cada anel tem as suas `L` faces. Falhar qualquer uma GRITA.

   DITO NA CARA: essas três provas são de ESTADO IMPOSSÍVEL, e não têm teste
   que as dispare — desligar qualquer uma delas não mata teste nenhum, e isso
   foi MEDIDO por mutação. Elas ficam porque o preço de uma partição errada é
   malha aberta plausível na foto, mas ninguém deve lê-las como promessa
   conferida: se uma disparar, o defeito é do núcleo, não do arquivo da peça.

   E JÁ DISPAROU UMA VEZ, o que vale mais que a frase acima: o flange do freio
   (tampa de 16 lados, 4 anéis de 12 a 90°) fazia a prova de área gritar. A
   causa era a orelha aceitar vértice EM CIMA de uma aresta sua — corrigido
   abaixo, com a família de simetrias em teste. A afirmação de que "não há
   entrada aceita que as faça falhar" era, na data em que foi escrita, falsa. */
function triangularComAneis(contorno, aneis, escala, ordem = aneis.map((_, k) => k), desvioDePonte = null) {
  const eps = 1e-12 * Math.max(1, escala * escala);
  const pts = [], tags = [];
  contorno.forEach((p, i) => { pts.push(p); tags.push({ tipo: 'contorno', i }); });
  const baseAnel = [];
  aneis.forEach((anel, k) => { baseAnel.push(pts.length); anel.forEach((p, j) => { pts.push(p); tags.push({ tipo: 'anel', k, j }); }); });

  let ciclo = contorno.map((_, i) => i);
  const pendentes = aneis.map((_, k) => k);
  /* `ordem` é a sequência de FUSÃO dos anéis, e não mexe em nada além disso: o
     anel `k` continua sendo o anel `k` na saída. O padrão é a ordem declarada
     pelo autor, que é a de sempre, byte por byte. */
  for (let etapaDaPonte = 0; etapaDaPonte < ordem.length; etapaDaPonte++) {
    const k = ordem[etapaDaPonte];
    const L = aneis[k].length;
    const noDoAnel = (m, j) => baseAnel[m] + ((j % aneis[m].length) + aneis[m].length) % aneis[m].length;
    /* arestas que a ponte não pode cruzar: o polígono corrente e todo anel
       ainda não fundido (inclusive o próprio, fora das duas incidentes) */
    const arestas = [];
    for (let t = 0; t < ciclo.length; t++) arestas.push([ciclo[t], ciclo[(t + 1) % ciclo.length]]);
    for (const m of pendentes) for (let j = 0; j < aneis[m].length; j++) arestas.push([noDoAnel(m, j), noDoAnel(m, j + 1)]);

    const candidatas = [];
    for (let p = 0; p < ciclo.length; p++) {
      for (let j = 0; j < L; j++) {
        const a = ciclo[p], b = noDoAnel(k, j);
        const A = pts[a], B = pts[b];
        const comp = Math.hypot(B[0] - A[0], B[1] - A[1]);
        let livre = true;
        for (const [x, y] of arestas) {
          if (x === a || y === a || x === b || y === b) continue;
          if (segmentosCruzam(A, B, pts[x], pts[y], eps)) { livre = false; break; }
        }
        if (livre) for (let v = 0; v < pts.length && livre; v++) { if (v !== a && v !== b && pontoNoSegmento(A, B, pts[v], eps)) livre = false; }
        if (livre) {
          const meio = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
          if (!(margemDentro(contorno, meio) > 0)) livre = false;
          for (const m of pendentes) if (livre && margemDentro(aneis[m], meio) > 0) livre = false;
        }
        if (livre) candidatas.push({ p, j, comp });
      }
    }
    candidatas.sort((x, y) => (x.comp - y.comp) || (x.p - y.p) || (x.j - y.j));
    const rank = desvioDePonte && desvioDePonte.etapa === etapaDaPonte ? desvioDePonte.rank : 0;
    const melhor = candidatas[rank];
    if (!melhor) return { erro: `não há ponte livre entre o contorno e o anel ${k} — os anéis não repartem a face` };
    const seq = [];
    for (let t = 0; t <= L; t++) seq.push(noDoAnel(k, melhor.j - t));   // o anel percorrido AO CONTRÁRIO: buraco é borda horária
    ciclo = [...ciclo.slice(0, melhor.p + 1), ...seq, ciclo[melhor.p], ...ciclo.slice(melhor.p + 1)];
    pendentes.splice(pendentes.indexOf(k), 1);
  }

  // ---- orelhas ----
  const tri = [];
  const c = ciclo.slice();
  while (c.length > 3) {
    let cortou = false;
    for (let i = 0; i < c.length; i++) {
      const a = c[(i + c.length - 1) % c.length], b = c[i], d = c[(i + 1) % c.length];
      if (a === d || a === b || b === d) continue;
      const A = pts[a], B = pts[b], D = pts[d];
      if (!(cruz2(A, B, D) > eps)) continue;
      let livre = true;
      for (const v of c) {
        if (v === a || v === b || v === d) continue;
        /* DENTRO não basta, e a diferença é o defeito que o flange do freio
           achou: um vértice EM CIMA de uma aresta da orelha não está DENTRO
           dela, mas separa a região em duas do mesmo jeito. Cortar assim
           engole a lasca do outro lado da aresta e deixa o resto do polígono
           com orientação invertida — e o erro só aparece lá adiante, na prova
           de área, sem dizer onde nasceu. Uma face de 16 lados com 4 anéis de
           12 a 90° põe três desses vértices em cima da aresta, por simetria:
           16, 12 e 4 são todos múltiplos de 4. */
        if (dentroEstrito(A, B, D, pts[v], eps)
          || pontoNoSegmento(A, B, pts[v], eps)
          || pontoNoSegmento(B, D, pts[v], eps)
          || pontoNoSegmento(D, A, pts[v], eps)) { livre = false; break; }
      }
      if (!livre) continue;
      tri.push([a, b, d]);
      c.splice(i, 1);
      cortou = true;
      break;
    }
    if (!cortou) return { erro: `a partição do polígono travou com ${c.length} cantos por cortar — nenhuma orelha livre` };
  }
  tri.push([c[0], c[1], c[2]]);

  // ---- as três provas ----
  const esperado = contorno.length + aneis.reduce((s, r) => s + r.length, 0) + 2 * aneis.length - 2;
  if (tri.length !== esperado) return { erro: `a partição saiu com ${tri.length} triângulo(s) e a contagem fechada é ${esperado}` };
  let area = 0;
  for (const [a, b, d] of tri) { const t = cruz2(pts[a], pts[b], pts[d]) / 2; if (!(t > 0)) return { erro: 'a partição criou um triângulo de área nula ou invertida' }; area += t; }
  const alvo = areaPoligono(contorno) - aneis.reduce((s, r) => s + areaPoligono(r), 0);
  if (Math.abs(area - alvo) > 1e-9 * Math.max(1, Math.abs(alvo))) return { erro: `a partição cobre ${area} de área e a região tem ${alvo}` };
  const conta = new Map();
  for (const [a, b, d] of tri) for (const [x, y] of [[a, b], [b, d], [d, a]]) conta.set(`${x}>${y}`, (conta.get(`${x}>${y}`) ?? 0) + 1);
  const borda = new Set();
  for (let i = 0; i < contorno.length; i++) borda.add(`${i}>${(i + 1) % contorno.length}`);
  aneis.forEach((anel, k) => { for (let j = 0; j < anel.length; j++) borda.add(`${baseAnel[k] + (j + 1) % anel.length}>${baseAnel[k] + j}`); });
  for (const [chave, n] of conta) {
    const [x, y] = chave.split('>');
    if (borda.has(chave)) { if (n !== 1) return { erro: `a aresta de borda ${chave} aparece ${n} vezes` }; continue; }
    if (n !== 1 || (conta.get(`${y}>${x}`) ?? 0) !== 1) return { erro: `a aresta interna ${chave} não é compartilhada por exatamente dois triângulos` };
  }
  for (const chave of borda) if ((conta.get(chave) ?? 0) !== 1) return { erro: `a aresta de borda ${chave} ficou sem triângulo` };

  // ---- famílias: uma borda por aresta de anel, o resto é preenchimento ----
  const bordas = aneis.map((anel) => new Array(anel.length).fill(null));
  const preenchimento = [];
  tri.forEach((t) => {
    const desc = { cantos: t.map((v) => tags[v]) };
    let dono = null;
    for (let e = 0; e < 3; e++) {
      const x = tags[t[e]], y = tags[t[(e + 1) % 3]];
      if (x.tipo === 'anel' && y.tipo === 'anel' && x.k === y.k && y.j === (x.j + aneis[x.k].length - 1) % aneis[x.k].length) { dono = { k: x.k, j: y.j }; break; }
    }
    if (dono) bordas[dono.k][dono.j] = desc; else preenchimento.push(desc);
  });
  for (let k = 0; k < bordas.length; k++) for (let j = 0; j < bordas[k].length; j++) if (!bordas[k][j]) return { erro: `a aresta ${j} do anel ${k} não caiu em triângulo nenhum` };
  return { bordas, preenchimento };
}

/* ----------------------------------------------------------------------------
   AS TRÊS ORDENS DE PONTE (A-30)

   `triangularComAneis` liga cada anel ao polígono corrente pela ponte mais
   curta que não cruza nada. Isso é determinístico, mas não é completo: a ordem
   em que os anéis são fundidos MUDA quais pontes ainda existem depois, e uma
   ordem pode travar onde outra fecha. Medido na varredura do A-30: com uma
   ordem só, 2 981 de 11 305 figuras válidas gritam — 1 em cada 4. Com as três
   ordens abaixo, 108.

   As três são FIXAS, nesta sequência, e a primeira que fecha vence. Não há
   quarta tentativa e não há aleatoriedade: a mesma entrada dá a mesma saída,
   hoje e daqui a um ano.

   1. a ordem ESCRITA pelo autor. É a de sempre, byte por byte. Enquanto ela
      fechar, nada nesta seção muda o resultado de peça nenhuma — é isso que
      `canon-linha-de-base.test.ts` cobra.
   2. o anel mais PERTO do contorno primeiro. Um anel encostado na borda é o
      que tem menos ponte livre disponível, então ele escolhe antes de os
      outros gastarem o espaço.
   3. o MENOR RAIO DECLARADO primeiro. Anel pequeno cabe em fresta que anel
      grande não alcança.

   Duas regras de chave que não são detalhe:

   - a distância é AO QUADRADO, sem `sqrt` e sem `Math.hypot`. A precisão de
     `Math.hypot` é definida pela implementação em ECMAScript, e chave de
     ordenação não pode depender de motor: a mesma peça sairia diferente em
     dois navegadores. Comparar quadrados dá a mesma ordem sem a raiz.
   - o raio é o número que o AUTOR ESCREVEU, resolvido por `st.num`. Nunca um
     raio recalculado da geometria, que traria erro de ponto flutuante para
     dentro da chave.

   Empate nas duas: pelo índice de declaração. */

/** distância AO QUADRADO do ponto `p` ao SEGMENTO a→b, em 2D. Sem raiz. */
function d2AoSegmento(p, a, b) {
  const abx = b[0] - a[0], aby = b[1] - a[1];
  const apx = p[0] - a[0], apy = p[1] - a[1];
  const l2 = abx * abx + aby * aby;
  if (l2 === 0) return apx * apx + apy * apy;
  let t = (apx * abx + apy * aby) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = apx - abx * t, dy = apy - aby * t;
  return dx * dx + dy * dy;
}

/** as três ordens, na sequência fixa, já sem repetidas. */
function ordensDePonte(contorno, aneis, raios) {
  const declarada = aneis.map((_, k) => k);
  if (aneis.length < 2) return [declarada];

  const porChave = (chaveDe) => declarada
    .map((k) => ({ k, chave: chaveDe(k) }))
    .sort((x, y) => (x.chave - y.chave) || (x.k - y.k))
    .map((o) => o.k);

  const pertoDoContorno = porChave((k) => {
    let menor = Infinity;
    for (const ponto of aneis[k]) {
      for (let t = 0; t < contorno.length; t++) {
        const d2 = d2AoSegmento(ponto, contorno[t], contorno[(t + 1) % contorno.length]);
        if (d2 < menor) menor = d2;
      }
    }
    return menor;
  });

  /* sem raio declarado (o passo tem um raio só), esta ordem É a declarada. */
  const menorRaio = porChave((k) => (raios ? raios[k] : 0));

  const vistas = new Set(), fora = [];
  for (const ordem of [declarada, pertoDoContorno, menorRaio]) {
    const chave = ordem.join(',');
    if (vistas.has(chave)) continue;
    vistas.add(chave); fora.push(ordem);
  }
  return fora;
}

/**
 * Reparte a face tentando as três ordens. A primeira que fecha vence. Se
 * nenhuma fechar, devolve o erro da PRIMEIRA — a da ordem escrita pelo autor —
 * para a mensagem continuar falando da figura que ele escreveu, e não de uma
 * reordenação interna que ele nunca pediu.
 */
function particionar(contorno, aneis, escala, raios) {
  let primeiro = null;
  const ordens = ordensDePonte(contorno, aneis, raios);
  for (const ordem of ordens) {
    const r = triangularComAneis(contorno, aneis, escala, ordem);
    if (!r.erro) return r;
    if (!primeiro) primeiro = r;
  }
  /* A poda não era o único ponto guloso: a ponte mais curta pode fechar uma
     fresta que só outro anel alcançaria. Depois de preservar todas as escolhas
     históricas, tente UMA ponte alternativa por vez, nas oito próximas posições
     da ordem estável de candidatas. A árvore completa cresce exponencialmente;
     este orçamento fixo é explícito e determinístico. Se ele não bastar, o passo
     continua falhando fechado em vez de transformar uma peça em travamento. */
  for (const ordem of ordens) {
    for (let etapa = 0; etapa < ordem.length; etapa++) {
      for (let rank = 1; rank <= 8; rank++) {
        const r = triangularComAneis(contorno, aneis, escala, ordem, { etapa, rank });
        if (!r.erro) return r;
      }
    }
  }
  /* Só depois de esgotar todas as escolhas legadas e o orçamento explícito de
     pontes, use um triangulador completo. A guarda de entrada continua sendo
     nossa e a saída atravessa as mesmas provas antes de virar face. */
  const fallback = triangularComEarcut(contorno, aneis);
  return fallback.erro ? primeiro : fallback;
}

/* ----------------------------------------------------------------------------
   CONCORDÂNCIA (curva de perfil) — Ciclo 5 "Curva e filete v1". A alça de
   curva reservada no 3º elemento de um ponto 2D (perfil do lathe, contorno do
   loft, contornos do inflate) é um RAIO DE CONCORDÂNCIA (fillet): substitui a
   quina que aquele ponto faz entre o segmento anterior e o seguinte por um
   ARCO analítico tangente aos dois, no MESMO plano 2D do ponto.

   POR QUE ARCO (e não tangente solta, nem Bézier quadrática) — decidido por
   MEDIÇÃO, não por gosto, porque é o próprio crivo do gate (condição 2: "sai
   a menos de 1% do raio em toda amostra"): um arco de raio r é a ÚNICA das
   três formas em que TODO ponto amostrado fica a distância EXATAMENTE r do
   centro, por construção — o erro medido é só arredondamento de ponto
   flutuante (~1e-13), não erro de método. Uma Bézier quadrática *aproxima*
   um círculo mas não é um: o erro de raio cresce com o ângulo da curva, não
   dá pra prometer <1% em qualquer amostra sem medir caso a caso. Uma
   tangente sozinha não é uma curva, é só uma direção — não teria "raio" pra
   medir contra. E nenhuma trigonometria entra no FORMATO SALVO: o autor
   escreve só o número do raio (`[a, b, raio]` — "raio de concordância de
   8 mm" é a frase, sem seno nem cosseno); todo cos/sin fica dentro do
   núcleo, na hora de gerar a amostra.

   FORMATO: ponto = [a,b] (canto reto), [a,b,raio] (alça com a discretização
   do passo) ou [a,b,{raio,segmentos}] (alça com discretização local). `raio`
   e `segmentos` resolvem por `st.num`, então podem citar PARAM. `raio` 0 é
   reto — byte-idêntico ao comportamento sem alça. Forma, raio ou segmentos
   inválidos GRITAM e ABORTAM (fail-closed).

   SÓ FAZ SENTIDO num ponto com vizinho dos DOIS lados: num caminho ABERTO
   (perfil do lathe), a alça na PRIMEIRA ou na ÚLTIMA posição GRITA — não há
   segmento anterior/seguinte para concordar. Num polígono FECHADO (contorno
   do loft, contornos do inflate), todo ponto tem os dois vizinhos (o
   anterior e o seguinte ciclam), então qualquer ponto pode ter alça.

   DISCRETIZAÇÃO: `segmentosCurva` (PARAM, inteiro >=1, default 8) é o padrão
   DO PASSO. A forma objeto pode substituí-lo só naquele ponto. O número local
   é topológico: mudar a contagem pode renumerar o restante do passo.

   GEOMETRIA (ponto B com vizinhos A,C, coordenadas [x,y] resolvidas):
     u1 = norm(A-B), u2 = norm(C-B)            direções unitárias
     theta = ângulo(u1,u2)                     ângulo interno em B
     t = raio / tan(theta/2)                   distância de B às tangências
     TA = B + u1*t, TC = B + u2*t               pontos de tangência
     bis = norm(u1+u2)                          bissetriz interna
     centro = B + bis * (raio / sin(theta/2))
   O arco vai de TA a TC (o arco menor, do lado de B), amostrado em
   `segmentosCurva` sub-segmentos ⇒ `segmentosCurva+1` pontos, incluindo as
   duas pontas — TA exatamente no primeiro, TC exatamente no último. O ponto
   B ORIGINAL é SUBSTITUÍDO pela sequência do arco (nunca aparece na saída).

   VALIDAÇÃO (fail-closed — GRITA e ABORTA O PASSO, nunca escolhe sozinho):
   segmento adjacente de comprimento ~zero; ângulo ~0 ou ~π (degenerado —
   quina já reta, nada a arredondar); `t` não-finito, <=0, ou maior que o
   comprimento do PRÓPRIO segmento adjacente; e — checagem por SEGMENTO, não
   só por ponto — a SOMA dos `t` das duas concordâncias que dividem o mesmo
   segmento (uma de cada ponta) não pode passar do comprimento dele, senão
   as duas tangências se cruzariam em silêncio. */
function normalizar2(dx, dy) { const l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }

function arcoDeConcordancia(A, B, C, raio) {
  const len1 = Math.hypot(A[0] - B[0], A[1] - B[1]);
  const len2 = Math.hypot(C[0] - B[0], C[1] - B[1]);
  if (!(len1 > 1e-9) || !(len2 > 1e-9)) return { erro: 'segmento adjacente de comprimento zero — sem direção pra tangenciar' };
  const u1 = normalizar2(A[0] - B[0], A[1] - B[1]);
  const u2 = normalizar2(C[0] - B[0], C[1] - B[1]);
  const cosT = Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]));
  const theta = Math.acos(cosT);
  if (theta < 1e-6 || theta > Math.PI - 1e-6) return { erro: `ângulo degenerado (${(theta * 180 / Math.PI).toFixed(3)}°) — concordância não tem quina pra arredondar` };
  const t = raio / Math.tan(theta / 2);
  if (!(t > 0) || !Number.isFinite(t)) return { erro: `distância de tangência inválida (t=${t})` };
  if (t > len1 || t > len2) return { erro: `raio de concordância (${raio}) grande demais: a tangência (${t.toFixed(6)}) ultrapassa o segmento adjacente (mín ${Math.min(len1, len2).toFixed(6)})` };
  const bisLen = Math.hypot(u1[0] + u2[0], u1[1] + u2[1]);
  if (!(bisLen > 1e-9)) return { erro: 'bissetriz degenerada' };
  const bux = (u1[0] + u2[0]) / bisLen, buy = (u1[1] + u2[1]) / bisLen;
  const distCentro = raio / Math.sin(theta / 2);
  const centro = [B[0] + bux * distCentro, B[1] + buy * distCentro];
  const TA = [B[0] + u1[0] * t, B[1] + u1[1] * t];
  const TC = [B[0] + u2[0] * t, B[1] + u2[1] * t];
  return { t, TA, TC, centro, raio };
}

function resolverAlcaDeConcordancia(st, i, op, k, valor, segmentosPadrao) {
  const objeto = valor && typeof valor === 'object' && !Array.isArray(valor);
  if (!objeto) return { raio: st.num(valor), segmentos: segmentosPadrao };

  const chaves = Object.keys(valor);
  if (!Object.prototype.hasOwnProperty.call(valor, 'raio')) {
    /* Antes da forma objeto, qualquer objeto no terceiro elemento era valor
       dimensional inválido e lançava alto. Manter isso evita transformar uma
       peça inválida antiga em órfão macio só porque a sintaxe nova existe. */
    return { raio: st.num(valor), segmentos: segmentosPadrao };
  }
  const extras = chaves.filter((chave) => chave !== 'raio' && chave !== 'segmentos');
  if (extras.length) {
    grita(st, i, op, k, `forma da concordância no ponto ${k} tem chave(s) desconhecida(s): ${extras.join(', ')}; use {raio,segmentos}`);
    return { erro: true };
  }
  const raio = st.num(valor.raio);
  const segmentos = valor.segmentos == null ? segmentosPadrao : st.num(valor.segmentos);
  if (!Number.isSafeInteger(segmentos) || segmentos < 1) {
    grita(st, i, op, k, `segmentos da concordância no ponto ${k} precisa ser inteiro >= 1; recebido ${segmentos}`);
    return { erro: true };
  }
  if (segmentos > BLOCO) {
    grita(st, i, op, k, `segmentos da concordância no ponto ${k} (${segmentos}) estoura o orçamento de discretização (${BLOCO})`);
    return { erro: true };
  }
  return { raio, segmentos };
}

/* Expande uma lista de pontos 2D (cada um `[a,b]` ou `[a,b,raio]`) numa lista
   PLANA de `[a,b]` prontos para o algoritmo de cursor/faces existente — o
   lathe/loft/inflate continuam com EXATAMENTE o mesmo código de numeração de
   sempre, cego a se um ponto veio direto do autor ou de um arco. `fechado`
   diz se os vizinhos do primeiro/último ponto se ciclam (contorno/polígono)
   ou não (perfil aberto do lathe). Devolve `{pontos}` ou `{erro:true}` (já
   gritado) — nunca os dois; erro aborta o passo inteiro, sem construir nada
   (fail-closed, a mesma lei de todo ponto malformado no núcleo). */
function expandirConcordancias(st, i, op, pontosBrutos, { fechado, segmentosCurva }) {
  const n = pontosBrutos.length;
  const arcos = new Array(n).fill(null);
  for (let k = 0; k < n; k++) {
    const pt = pontosBrutos[k];
    const alca = pt.length === 3
      ? resolverAlcaDeConcordancia(st, i, op, k, pt[2], segmentosCurva)
      : { raio: 0, segmentos: segmentosCurva };
    if (alca.erro) return { erro: true };
    const { raio, segmentos } = alca;
    if (!(raio >= 0)) { grita(st, i, op, k, `raio de concordância negativo ou inválido (${raio}) no ponto ${k}`); return { erro: true }; }
    if (raio === 0) continue;
    const temVizinhos = fechado || (k > 0 && k < n - 1);
    if (!temVizinhos) { grita(st, i, op, k, `ponto ${k} tem raio de concordância mas é uma PONTA do caminho aberto (sem vizinho dos dois lados) — concordância só faz sentido num ponto interior`); return { erro: true }; }
    const A = fechado ? pontosBrutos[(k - 1 + n) % n] : pontosBrutos[k - 1];
    const C = fechado ? pontosBrutos[(k + 1) % n] : pontosBrutos[k + 1];
    const arco = arcoDeConcordancia(A, pt, C, raio);
    if (arco.erro) { grita(st, i, op, k, `concordância do ponto ${k}: ${arco.erro}`); return { erro: true }; }
    arcos[k] = { ...arco, segmentos };
  }
  // soma de `t` por SEGMENTO (concordâncias vizinhas não podem se sobrepor)
  const limite = fechado ? n : n - 1;
  for (let k = 0; k < limite; k++) {
    const k2 = (k + 1) % n;
    const segLen = Math.hypot(pontosBrutos[k2][0] - pontosBrutos[k][0], pontosBrutos[k2][1] - pontosBrutos[k][1]);
    const tA = arcos[k] ? arcos[k].t : 0, tB = arcos[k2] ? arcos[k2].t : 0;
    if (tA + tB > segLen + 1e-9) { grita(st, i, op, k, `concordâncias dos pontos ${k} e ${k2} disputam o mesmo segmento (${(tA + tB).toFixed(6)} > ${segLen.toFixed(6)}) — reduza os raios`); return { erro: true }; }
  }
  const pontos = [];
  for (let k = 0; k < n; k++) {
    const arco = arcos[k];
    if (!arco) { pontos.push([pontosBrutos[k][0], pontosBrutos[k][1]]); continue; }
    const angA = Math.atan2(arco.TA[1] - arco.centro[1], arco.TA[0] - arco.centro[0]);
    const angC = Math.atan2(arco.TC[1] - arco.centro[1], arco.TC[0] - arco.centro[0]);
    let delta = angC - angA;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    for (let s = 0; s <= arco.segmentos; s++) {
      const ang = angA + delta * (s / arco.segmentos);
      pontos.push([arco.centro[0] + Math.cos(ang) * arco.raio, arco.centro[1] + Math.sin(ang) * arco.raio]);
    }
  }
  return { pontos };
}

/* exportado (P7 do playground, D-120): o MANIFESTO de capacidades da Oficina
   sai daqui — `Object.keys(OPS)` é a lista de ops IMPLEMENTADAS de verdade,
   nunca precisa ser copiada à mão num doc que pode desatualizar; o catálogo
   gerado e o teste da skill `criar-peca` a leem daqui. */
const operacoesPrimitivasBasicas = criarOperacoesPrimitivasBasicas({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, confereId, grita, resolverLados, addV, addF, registraOrigem });

const operacoesPrimitivasSuperficie = criarOperacoesPrimitivasSuperficie({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, confereId, grita, resolverLados, addV, addF, registraOrigem, norm3, normalDaFace });

const operacoesEdicaoDireta = criarOperacoesEdicaoDireta({ baseDoPasso, grita, normalDaFace, addV, addF, colapsaCiclo, distintos, resolverSelecao, resolverAresta });

const operacoesGeradoresAvancados = criarOperacoesGeradoresAvancados({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, norm3, cross3, addV, addF, grita, registraOrigem, contratoFaixaLado, confereId, quadroLoft, transportaLoft, expandirConcordancias });
const operacoesPerfis = criarOperacoesPerfis({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, grita, registraOrigem, confereId, addV, addF });
const operacoesTransformacoes = criarOperacoesTransformacoes({ FORMATO, BLOCO, FAIXA_ESTENDIDA, idDoPasso, baseDoPasso, norm3, indiceDeAxi, giraPonto, normalDaFace, ruido3, Face, addV, addF, grita, registraOrigem, origensIguais, CONTRATOS_ORIGEM, validarOrigem, textoDeclaracoes, resolverOrigem, resolverSelecao, resolverAlvosV, resolverAlvosF });
const operacoesEstruturais = criarOperacoesEstruturais({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, baseDoPasso, norm3, resolverLados, indiceDeAxi, giraPonto, transformarInterfaceDaPorta, transformacoesDaOrigemDaPorta, Face, addV, addF, grita, nomeDeParteInvalido, registraOrigem, origensIguais, CONTRATOS_ORIGEM, validarOrigem, textoDeclaracoes, resolverOrigem, resolverSelecao, resolverAresta, faceUnicaEstrutural, resolverAlvosV, poligonoPlano, convexoCCW, margemDentro, bordaAnular, aneisSeSobrepoem, particionar, operacoesEdicaoDireta, resolverInterfaceCilindricaDaPorta });
const operacoesBooleanas = criarOperacoesBooleanas({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, baseDoPasso, normalDaFace, addV, addF, grita, registraOrigem, textoDeclaracoes, resolverSelecao, manifoldCarregada, erroDaCargaDaManifold });
const operacoesSubdivisao = criarOperacoesSubdivisao({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, confereId, grita, addV, addF, registraOrigem });
const operacoesFriso = criarOperacoesFriso({ BLOCO, FAIXA_ESTENDIDA, idDoPasso, confereId, grita, addV, addF, registraOrigem, validarOrigem });
const operacoesAberturaPorContorno = criarOperacoesAberturaPorContorno({ BLOCO, FAIXA_ESTENDIDA, BASE_ESTENDIDA, idDoPasso, grita, addV, addF, registraOrigem, resolverSelecao, textoDeclaracoes, subtrair: operacoesBooleanas.subtrair, manifoldCarregada, erroDaCargaDaManifold });
const operacoesLimparLascas = criarOperacoesLimparLascas({ grita, resolverSelecao });
/* As operações de atributo escrevem só nas faces que `resolverAlvosF` devolve; o despacho lê essas faces de `st.alvosF` para
   saber quais conferir no retrato (ver `ESCRITA_DAS_OPERACOES`). */
function resolverAlvosFRastreado(st, a, op, i, opcoes) {
  const alvos = resolverAlvosF(st, a, op, i, opcoes);
  if (st.alvosF) for (const fid of alvos) st.alvosF.add(fid);
  return alvos;
}
const operacoesAtributos = criarOperacoesAtributos({ FORMATO, Face, grita, nomeDeParteInvalido, temNomeDeParte, resolverAlvosF: resolverAlvosFRastreado, resolverSelecao, neutroCanonico });
const operacoesDivisaoPorContorno = criarOperacoesDivisaoPorContorno({ idDoPasso, grita, addV, addF, resolverSelecao, nomeDeParteInvalido, temNomeDeParte, parte: operacoesAtributos.parte });
const operacoesCortarPorPlano = criarOperacoesCortarPorPlano({ idDoPasso, grita, addV, addF, nomeDeParteInvalido, parte: operacoesAtributos.parte, tirarDosPedacosDaDivisao });

const OPS_IMPLEMENTADAS = {
  ...operacoesPrimitivasBasicas,
  ...operacoesPrimitivasSuperficie,
  /* ---- primitivas: criam vértices únicos + faces a partir da base do passo ---- */
  ...operacoesGeradoresAvancados,
  ...operacoesPerfis,
  ...operacoesEstruturais,
  ...operacoesTransformacoes,
  ...operacoesAtributos,
  ...operacoesBooleanas,
  ...operacoesSubdivisao,
  ...operacoesFriso,
  ...operacoesAberturaPorContorno,
  ...operacoesDivisaoPorContorno,
  ...operacoesCortarPorPlano,
  ...operacoesLimparLascas,
};

/* Configuração explícita do módulo que preserva os nomes curtos das receitas.
   A lista é contrato do registro; o teste exige cobertura exata de `OPS`. */
const NOMES_DAS_OPERACOES = [
  'cubo', 'cilindro', 'esfera', 'cone', 'plano', 'chamferBox', 'lathe', 'loft',
  'extrusao', 'inflate', 'publicarPorta', 'moveV', 'extruda', 'mescla', 'moveF', 'moveA',
  'vira', 'apagaFace', 'displace', 'encostar', 'transladar', 'rotaciona',
  'espelha', 'arranja', 'furo', 'arredondarAresta', 'filete', 'unir',
  'subtrair', 'intersectar', 'arredondarCostura', 'pincel',
  'solido', 'liso', 'material', 'parte', 'pesar', 'subdivisao', 'friso',
  'aberturaPorContorno', 'limparLascas', 'aparar', 'divisaoPorContorno', 'cortarPorPlano',
];
export const OPS = Object.freeze(Object.fromEntries(NOMES_DAS_OPERACOES.map((nome) => [nome, OPS_IMPLEMENTADAS[nome]])));

const PRIMITIVAS = new Set(['cubo', 'cilindro', 'esfera', 'cone', 'plano', 'chamferBox', 'lathe', 'loft', 'extrusao', 'inflate', 'subdivisao', 'friso']);
const ATRIBUTOS = new Set(['pincel', 'solido', 'liso', 'material']);
function contratoDaOperacao(nome) {
  if (nome === 'publicarPorta') return { artefatos: { entra: [TIPO_MALHA_POLIGONAL], sai: ['mecanifica.porta@1'] }, efeitos: ['publica-porta'], identidade: 'declara-semantica' };
  if (nome === 'parte') return { artefatos: { entra: [TIPO_MALHA_POLIGONAL], sai: ['mecanifica.parte@1'] }, efeitos: ['nomeia-faces'], identidade: 'declara-semantica' };
  if (nome === 'pesar') return { artefatos: { entra: [TIPO_MALHA_POLIGONAL], sai: ['mecanifica.pesos@1'] }, efeitos: ['anota-pesos'], identidade: 'por-vertice' };
  if (PRIMITIVAS.has(nome)) return { artefatos: { entra: [], sai: [TIPO_MALHA_POLIGONAL] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo' };
  if (ATRIBUTOS.has(nome)) return { artefatos: { entra: [TIPO_MALHA_POLIGONAL], sai: [TIPO_MALHA_POLIGONAL] }, efeitos: ['anota-face'], identidade: 'preserva' };
  return { artefatos: { entra: [TIPO_MALHA_POLIGONAL], sai: [TIPO_MALHA_POLIGONAL] }, efeitos: ['transforma-malha'], identidade: 'preserva-ou-deriva' };
}

export const REGISTRO_OPERACOES = criarRegistroOperacoes({ modulos: [{
  id: 'mecanifica.motor.nucleo', versao: '1.0.0', requer: [],
  operacoes: NOMES_DAS_OPERACOES.map((nome) => ({
    id: `mecanifica.operacao.${nome}`, nome, versao: '1.0.0', categoria: 'procedural',
    executar: OPS[nome], uso: usoDaOperacao(nome), ...contratoDaOperacao(nome),
  })),
}] });

/* A-20 — uma porta publicada precisa existir FORA do núcleo. Até esta rodada
   `st.portas` só vivia enquanto a lista de passos rodava: nem a régua, nem a
   bancada, nem o adaptador sabiam que a peça publicou `peDoCaule`, e provar que
   `sel:{porta}` sobrevive a uma transformação exigia marcar cada porta com um
   material próprio e ler a marca de volta — prova indireta, sobre `f.material`.
   O núcleo passa a DEVOLVER as portas.

   Forma: Map nome -> {nome, de, passo}, ORDENADO por nome (comparação de
   código de ponto, não `localeCompare`, que depende de locale — determinismo
   antes de estética). `de` sai CLONADO, para que quem lê não consiga mexer nos
   argumentos do passo por referência. Só o que foi DECLARADO: nome, origem e
   passo de publicação. As faces resolvidas não entram — elas dependem do
   momento da citação, e congelar o fim da lista faria a porta mentir sobre
   passos anteriores.

   Isto NÃO entra em `neutroCanonico`: a porta é contrato de autoria, não
   geometria, e mexer no canônico mudaria o hash de peça já shipada. */
/* Interface de porta de AUT-05. O Recorte A usava eixo/centro para MEDIR; o
   Recorte B admite `referencia` opcional, vetor perpendicular ao eixo que
   completa o quadro quando uma relação precisa derivar pose. `centro` é um
   ponto no eixo e `inicio`/`fim` são distâncias assinadas a partir dele. Não há
   matriz, Three.js, escolha por proximidade nem posição de passo: a porta só
   transporta dados declarados e o módulo neutro decide se o quadro é necessário. */
function resolverInterfaceAnularDaPorta(st, interfaceDeclarada) {
  const obrigatorias = ['forma', 'papel', 'eixo', 'centro', 'raioInterno', 'raioExterno', 'inicio', 'fim'];
  const aceitas = new Set([...obrigatorias, 'parte']);
  const extras = Object.keys(interfaceDeclarada).filter((chave) => !aceitas.has(chave));
  if (extras.length) return { erro: `interface tem chave(s) desconhecida(s): ${extras.sort().join(', ')}` };
  for (const chave of obrigatorias) if (!Object.hasOwn(interfaceDeclarada, chave)) return { erro: `interface exige '${chave}'` };
  if (interfaceDeclarada.papel !== 'recebe' && interfaceDeclarada.papel !== 'ocupa') {
    return { erro: "interface anel.papel precisa ser 'recebe' ou 'ocupa'" };
  }
  if (interfaceDeclarada.parte !== undefined && (typeof interfaceDeclarada.parte !== 'string' || !interfaceDeclarada.parte)) {
    return { erro: 'interface anel.parte precisa ser nome não vazio quando declarada' };
  }
  let eixo, centro, raioInterno, raioExterno, inicio, fim;
  try {
    eixo = st.vec(interfaceDeclarada.eixo);
    centro = st.vec(interfaceDeclarada.centro);
    raioInterno = st.num(interfaceDeclarada.raioInterno);
    raioExterno = st.num(interfaceDeclarada.raioExterno);
    inicio = st.num(interfaceDeclarada.inicio);
    fim = st.num(interfaceDeclarada.fim);
  } catch (erro) {
    return { erro: `interface anel inválida: ${erro.message}` };
  }
  const comprimento = Math.hypot(...eixo);
  if (!(comprimento > 0) || !Number.isFinite(comprimento)) return { erro: 'interface anel.eixo precisa ter comprimento finito > 0' };
  if (!(raioInterno >= 0) || !(raioExterno > raioInterno) || !Number.isFinite(raioExterno)) {
    return { erro: 'interface anel exige 0 <= raioInterno < raioExterno finitos' };
  }
  if (!Number.isFinite(inicio) || !Number.isFinite(fim) || !(fim > inicio)) {
    return { erro: 'interface anel.inicio e interface anel.fim precisam ser finitos, com fim > inicio' };
  }
  return {
    interface: {
      forma: 'anel', papel: interfaceDeclarada.papel, eixo: eixo.map((n) => n / comprimento), centro,
      raioInterno, raioExterno, inicio, fim,
      ...(interfaceDeclarada.parte === undefined ? {} : { parte: interfaceDeclarada.parte }),
    },
  };
}

const CLASSES_DE_AJUSTE_PORTA = new Set(['folgado', 'transicao', 'interferencia']);

function resolverInterfacePlanoDaPorta(st, interfaceDeclarada) {
  const obrigatorias = ['forma', 'papel', 'ponto', 'normal', 'extensao'];
  const aceitas = new Set([...obrigatorias, 'referencia', 'parte', 'classeAjuste']);
  const extras = Object.keys(interfaceDeclarada).filter((chave) => !aceitas.has(chave));
  if (extras.length) return { erro: `interface plano tem chave(s) desconhecida(s): ${extras.sort().join(', ')}` };
  for (const chave of obrigatorias) if (!Object.hasOwn(interfaceDeclarada, chave)) return { erro: `interface plano exige '${chave}'` };
  if (interfaceDeclarada.papel !== 'recebe' && interfaceDeclarada.papel !== 'apoia') {
    return { erro: "interface plano.papel precisa ser 'recebe' ou 'apoia'" };
  }
  let ponto, normal, extensao, referencia;
  try {
    ponto = st.vec(interfaceDeclarada.ponto);
    normal = st.vec(interfaceDeclarada.normal);
    if (Array.isArray(interfaceDeclarada.extensao) && interfaceDeclarada.extensao.length === 2) {
      extensao = [st.num(interfaceDeclarada.extensao[0]), st.num(interfaceDeclarada.extensao[1])];
    } else if (interfaceDeclarada.extensao && typeof interfaceDeclarada.extensao === 'object' && !Array.isArray(interfaceDeclarada.extensao)) {
      extensao = [st.num(interfaceDeclarada.extensao.largura), st.num(interfaceDeclarada.extensao.comprimento)];
    } else {
      return { erro: 'interface plano.extensao precisa ser [largura, comprimento] ou {largura, comprimento}' };
    }
    if (interfaceDeclarada.referencia !== undefined) referencia = st.vec(interfaceDeclarada.referencia);
  } catch (erro) {
    return { erro: `interface plano inválida: ${erro.message}` };
  }
  const tamanhoNormal = Math.hypot(...normal);
  if (!(tamanhoNormal > 0) || !Number.isFinite(tamanhoNormal)) return { erro: 'interface plano.normal precisa ter comprimento finito > 0' };
  if (!(extensao[0] > 0) || !Number.isFinite(extensao[0]) || !(extensao[1] > 0) || !Number.isFinite(extensao[1])) {
    return { erro: 'interface plano.extensao exige dimensões finitas > 0' };
  }
  const normalUnitaria = normal.map((n) => n / tamanhoNormal);
  if (referencia !== undefined) {
    const tamanhoReferencia = Math.hypot(...referencia);
    if (!(tamanhoReferencia > 0) || !Number.isFinite(tamanhoReferencia)) {
      return { erro: 'interface plano.referencia precisa ter comprimento finito > 0' };
    }
    const referenciaUnitaria = referencia.map((n) => n / tamanhoReferencia);
    const projecao = normalUnitaria.reduce((soma, n, indice) => soma + n * referenciaUnitaria[indice], 0);
    if (Math.abs(projecao) > 1e-6) return { erro: 'interface plano.referencia precisa ser perpendicular à normal' };
    referencia = referenciaUnitaria;
  }
  if (interfaceDeclarada.classeAjuste !== undefined && !CLASSES_DE_AJUSTE_PORTA.has(interfaceDeclarada.classeAjuste)) {
    return { erro: `interface plano.classeAjuste '${interfaceDeclarada.classeAjuste}' desconhecida (aceitas: folgado, transicao, interferencia)` };
  }
  return {
    interface: {
      forma: 'plano',
      papel: interfaceDeclarada.papel,
      ponto,
      centro: ponto,
      normal: normalUnitaria,
      eixo: normalUnitaria,
      extensao,
      largura: extensao[0],
      comprimento: extensao[1],
      ...(referencia === undefined ? {} : { referencia }),
      ...(interfaceDeclarada.classeAjuste === undefined ? {} : { classeAjuste: interfaceDeclarada.classeAjuste }),
      ...(interfaceDeclarada.parte === undefined ? {} : { parte: interfaceDeclarada.parte }),
    },
  };
}

function resolverInterfacePadraoFurosDaPorta(st, interfaceDeclarada) {
  const obrigatorias = ['forma', 'papel', 'plano', 'diametro'];
  const aceitas = new Set([...obrigatorias, 'centros', 'padrao', 'passo', 'profundidade', 'classeAjuste', 'referencia', 'parte']);
  const extras = Object.keys(interfaceDeclarada).filter((chave) => !aceitas.has(chave));
  if (extras.length) return { erro: `interface padraoFuros tem chave(s) desconhecida(s): ${extras.sort().join(', ')}` };
  for (const chave of obrigatorias) if (!Object.hasOwn(interfaceDeclarada, chave)) return { erro: `interface padraoFuros exige '${chave}'` };
  if (interfaceDeclarada.papel !== 'recebe' && interfaceDeclarada.papel !== 'ocupa') {
    return { erro: "interface padraoFuros.papel precisa ser 'recebe' ou 'ocupa'" };
  }
  let ponto, normal, diametro, profundidade, referencia;
  const planoObj = interfaceDeclarada.plano;
  if (!planoObj || typeof planoObj !== 'object' || Array.isArray(planoObj)) {
    return { erro: 'interface padraoFuros exige plano {ponto, normal}' };
  }
  try {
    ponto = st.vec(planoObj.ponto ?? planoObj.centro);
    normal = st.vec(planoObj.normal ?? planoObj.eixo);
    diametro = st.num(interfaceDeclarada.diametro);
    if (interfaceDeclarada.profundidade !== undefined) profundidade = st.num(interfaceDeclarada.profundidade);
    if (interfaceDeclarada.referencia !== undefined) referencia = st.vec(interfaceDeclarada.referencia);
  } catch (erro) {
    return { erro: `interface padraoFuros inválida: ${erro.message}` };
  }
  const tamanhoNormal = Math.hypot(...normal);
  if (!(tamanhoNormal > 0) || !Number.isFinite(tamanhoNormal)) return { erro: 'interface padraoFuros.plano.normal precisa ter comprimento finito > 0' };
  if (!(diametro > 0) || !Number.isFinite(diametro)) return { erro: 'interface padraoFuros.diametro precisa ser finito e > 0' };
  if (profundidade !== undefined && (!(profundidade > 0) || !Number.isFinite(profundidade))) {
    return { erro: 'interface padraoFuros.profundidade precisa ser finita e > 0' };
  }
  const normalUnitaria = normal.map((n) => n / tamanhoNormal);
  if (referencia !== undefined) {
    const tamanhoReferencia = Math.hypot(...referencia);
    if (!(tamanhoReferencia > 0) || !Number.isFinite(tamanhoReferencia)) {
      return { erro: 'interface padraoFuros.referencia precisa ter comprimento finito > 0' };
    }
    referencia = referencia.map((n) => n / tamanhoReferencia);
  }
  if (interfaceDeclarada.classeAjuste !== undefined && !CLASSES_DE_AJUSTE_PORTA.has(interfaceDeclarada.classeAjuste)) {
    return { erro: `interface padraoFuros.classeAjuste '${interfaceDeclarada.classeAjuste}' desconhecida (aceitas: folgado, transicao, interferencia)` };
  }

  let centros = [];
  let passoLinear;
  if (Array.isArray(interfaceDeclarada.centros)) {
    if (!interfaceDeclarada.centros.length) return { erro: 'interface padraoFuros.centros precisa ser lista não vazia de pontos [x,y,z]' };
    try {
      centros = interfaceDeclarada.centros.map((c) => st.vec(c));
    } catch (erro) {
      return { erro: `interface padraoFuros.centros inválida: ${erro.message}` };
    }
  } else if (interfaceDeclarada.padrao && typeof interfaceDeclarada.padrao === 'object' && !Array.isArray(interfaceDeclarada.padrao)) {
    const padrao = interfaceDeclarada.padrao;
    if (padrao.tipo === 'linear') {
      try {
        const quantidade = st.num(padrao.quantidade);
        const passo = st.num(padrao.passo);
        const direcao = st.vec(padrao.direcao);
        const origem = padrao.origem ? st.vec(padrao.origem) : ponto;
        if (!Number.isInteger(quantidade) || quantidade <= 0) return { erro: 'interface padraoFuros.padrao.quantidade precisa ser inteiro > 0' };
        if (!Number.isFinite(passo) || passo <= 0) return { erro: 'interface padraoFuros.padrao.passo precisa ser finito > 0' };
        passoLinear = passo;
        const tamDir = Math.hypot(...direcao);
        if (!(tamDir > 0) || !Number.isFinite(tamDir)) return { erro: 'interface padraoFuros.padrao.direcao precisa ter comprimento finito > 0' };
        const dirUnitaria = direcao.map((n) => n / tamDir);
        for (let k = 0; k < quantidade; k++) {
          centros.push(origem.map((coord, idx) => coord + dirUnitaria[idx] * k * passo));
        }
      } catch (erro) {
        return { erro: `interface padraoFuros.padrao linear inválido: ${erro.message}` };
      }
    } else if (padrao.tipo === 'circular') {
      try {
        const quantidade = st.num(padrao.quantidade);
        const raio = st.num(padrao.raio);
        const centroPadrao = padrao.centro ? st.vec(padrao.centro) : ponto;
        /* anguloInicial declarado em graus na interface técnica, convertido internamente para radianos */
        const anguloInicialGraus = padrao.anguloInicial !== undefined ? st.num(padrao.anguloInicial) : 0;
        if (!Number.isInteger(quantidade) || quantidade <= 0) return { erro: 'interface padraoFuros.padrao.quantidade precisa ser inteiro > 0' };
        if (!(raio > 0) || !Number.isFinite(raio)) return { erro: 'interface padraoFuros.padrao.raio precisa ser finito > 0' };
        if (!Number.isFinite(anguloInicialGraus)) return { erro: 'interface padraoFuros.padrao.anguloInicial precisa ser número finito em graus' };
        const anguloInicialRad = (anguloInicialGraus * Math.PI) / 180;
        const refApoio = Math.abs(normalUnitaria[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
        const vProd = [
          normalUnitaria[1] * refApoio[2] - normalUnitaria[2] * refApoio[1],
          normalUnitaria[2] * refApoio[0] - normalUnitaria[0] * refApoio[2],
          normalUnitaria[0] * refApoio[1] - normalUnitaria[1] * refApoio[0],
        ];
        const tamU = Math.hypot(...vProd);
        const u = vProd.map((n) => n / tamU);
        const v = [
          normalUnitaria[1] * u[2] - normalUnitaria[2] * u[1],
          normalUnitaria[2] * u[0] - normalUnitaria[0] * u[2],
          normalUnitaria[0] * u[1] - normalUnitaria[1] * u[0],
        ];
        for (let k = 0; k < quantidade; k++) {
          const theta = anguloInicialRad + (2 * Math.PI * k) / quantidade;
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);
          centros.push(centroPadrao.map((coord, idx) => coord + (u[idx] * cosT + v[idx] * sinT) * raio));
        }
      } catch (erro) {
        return { erro: `interface padraoFuros.padrao circular inválido: ${erro.message}` };
      }
    } else {
      return { erro: "interface padraoFuros.padrao.tipo precisa ser 'linear' ou 'circular'" };
    }
  } else {
    return { erro: "interface padraoFuros exige 'centros' ou 'padrao'" };
  }

  const passoFinal = passoLinear !== undefined
    ? passoLinear
    : (interfaceDeclarada.passo !== undefined ? st.num(interfaceDeclarada.passo) : undefined);

  return {
    interface: {
      forma: 'padraoFuros',
      papel: interfaceDeclarada.papel,
      plano: { ponto, normal: normalUnitaria },
      ponto,
      centro: ponto,
      normal: normalUnitaria,
      eixo: normalUnitaria,
      centros,
      diametro,
      raio: diametro / 2,
      quantidade: centros.length,
      ...(passoFinal !== undefined ? { passo: passoFinal } : {}),
      ...(profundidade === undefined ? {} : { profundidade }),
      ...(referencia === undefined ? {} : { referencia }),
      ...(interfaceDeclarada.classeAjuste === undefined ? {} : { classeAjuste: interfaceDeclarada.classeAjuste }),
      ...(interfaceDeclarada.parte === undefined ? {} : { parte: interfaceDeclarada.parte }),
    },
  };
}

function resolverInterfaceTrilhoDaPorta(st, interfaceDeclarada) {
  const obrigatorias = ['forma', 'papel', 'eixo', 'centro', 'perfil', 'curso'];
  const aceitas = new Set([...obrigatorias, 'classeAjuste', 'referencia', 'parte']);
  const extras = Object.keys(interfaceDeclarada).filter((chave) => !aceitas.has(chave));
  if (extras.length) return { erro: `interface trilho tem chave(s) desconhecida(s): ${extras.sort().join(', ')}` };
  for (const chave of obrigatorias) if (!Object.hasOwn(interfaceDeclarada, chave)) return { erro: `interface trilho exige '${chave}'` };
  const papelValido = interfaceDeclarada.papel === 'guia' || interfaceDeclarada.papel === 'deslizador';
  if (!papelValido) {
    return { erro: "interface trilho.papel precisa ser 'guia' ou 'deslizador'" };
  }
  let eixo, centro, perfil, curso, referencia;
  try {
    eixo = st.vec(interfaceDeclarada.eixo);
    centro = st.vec(interfaceDeclarada.centro ?? interfaceDeclarada.ponto);
    if (!interfaceDeclarada.perfil || typeof interfaceDeclarada.perfil !== 'object' || Array.isArray(interfaceDeclarada.perfil)) {
      return { erro: 'interface trilho.perfil precisa ser {largura, altura}' };
    }
    perfil = {
      largura: st.num(interfaceDeclarada.perfil.largura),
      altura: st.num(interfaceDeclarada.perfil.altura),
      ...(interfaceDeclarada.perfil.tipo ? { tipo: String(interfaceDeclarada.perfil.tipo) } : {}),
    };
    curso = st.num(interfaceDeclarada.curso);
    if (interfaceDeclarada.referencia !== undefined) referencia = st.vec(interfaceDeclarada.referencia);
  } catch (erro) {
    return { erro: `interface trilho inválida: ${erro.message}` };
  }
  const tamanhoEixo = Math.hypot(...eixo);
  if (!(tamanhoEixo > 0) || !Number.isFinite(tamanhoEixo)) return { erro: 'interface trilho.eixo precisa ter comprimento finito > 0' };
  if (!(perfil.largura > 0) || !Number.isFinite(perfil.largura) || !(perfil.altura > 0) || !Number.isFinite(perfil.altura)) {
    return { erro: 'interface trilho.perfil exige largura e altura finitas > 0' };
  }
  if (!(curso > 0) || !Number.isFinite(curso)) return { erro: 'interface trilho.curso precisa ser finito e > 0' };
  const eixoUnitario = eixo.map((n) => n / tamanhoEixo);
  if (referencia !== undefined) {
    const tamanhoReferencia = Math.hypot(...referencia);
    if (!(tamanhoReferencia > 0) || !Number.isFinite(tamanhoReferencia)) {
      return { erro: 'interface trilho.referencia precisa ter comprimento finito > 0' };
    }
    const referenciaUnitaria = referencia.map((n) => n / tamanhoReferencia);
    const projecao = eixoUnitario.reduce((soma, n, indice) => soma + n * referenciaUnitaria[indice], 0);
    if (Math.abs(projecao) > 1e-6) return { erro: 'interface trilho.referencia precisa ser perpendicular ao eixo' };
    referencia = referenciaUnitaria;
  }
  if (interfaceDeclarada.classeAjuste !== undefined && !CLASSES_DE_AJUSTE_PORTA.has(interfaceDeclarada.classeAjuste)) {
    return { erro: `interface trilho.classeAjuste '${interfaceDeclarada.classeAjuste}' desconhecida (aceitas: folgado, transicao, interferencia)` };
  }
  return {
    interface: {
      forma: 'trilho',
      papel: interfaceDeclarada.papel,
      eixo: eixoUnitario,
      centro,
      ponto: centro,
      perfil,
      largura: perfil.largura,
      altura: perfil.altura,
      curso,
      inicio: 0,
      fim: curso,
      ...(referencia === undefined ? {} : { referencia }),
      ...(interfaceDeclarada.classeAjuste === undefined ? {} : { classeAjuste: interfaceDeclarada.classeAjuste }),
      ...(interfaceDeclarada.parte === undefined ? {} : { parte: interfaceDeclarada.parte }),
    },
  };
}

function resolverInterfaceCilindricaDaPorta(st, interfaceDeclarada) {
  if (interfaceDeclarada === undefined) return { interface: undefined };
  if (!interfaceDeclarada || typeof interfaceDeclarada !== 'object' || Array.isArray(interfaceDeclarada)) {
    return { erro: 'interface precisa ser objeto {forma, papel, ...}' };
  }
  if (interfaceDeclarada.forma === 'anel') return resolverInterfaceAnularDaPorta(st, interfaceDeclarada);
  if (interfaceDeclarada.forma === 'plano') return resolverInterfacePlanoDaPorta(st, interfaceDeclarada);
  if (interfaceDeclarada.forma === 'padraoFuros' || interfaceDeclarada.forma === 'padrao-furos' || interfaceDeclarada.forma === 'furos') {
    return resolverInterfacePadraoFurosDaPorta(st, interfaceDeclarada);
  }
  if (interfaceDeclarada.forma === 'trilho') return resolverInterfaceTrilhoDaPorta(st, interfaceDeclarada);

  const obrigatorias = ['forma', 'papel', 'eixo', 'centro', 'raio', 'inicio', 'fim'];
  const aceitas = new Set([...obrigatorias, 'referencia']);
  const extras = Object.keys(interfaceDeclarada).filter((chave) => !aceitas.has(chave));
  if (extras.length) return { erro: `interface tem chave(s) desconhecida(s): ${extras.sort().join(', ')}` };
  for (const chave of obrigatorias) if (!Object.hasOwn(interfaceDeclarada, chave)) return { erro: `interface exige '${chave}'` };
  if (interfaceDeclarada.forma !== 'cilindro') return { erro: "interface.forma só aceita 'cilindro', 'anel', 'plano', 'padraoFuros' ou 'trilho'" };
  if (interfaceDeclarada.papel !== 'externa' && interfaceDeclarada.papel !== 'interna') {
    return { erro: "interface.papel precisa ser 'externa' ou 'interna'" };
  }
  let eixo, centro, raio, inicio, fim, referencia;
  try {
    eixo = st.vec(interfaceDeclarada.eixo);
    centro = st.vec(interfaceDeclarada.centro);
    raio = st.num(interfaceDeclarada.raio);
    inicio = st.num(interfaceDeclarada.inicio);
    fim = st.num(interfaceDeclarada.fim);
    if (interfaceDeclarada.referencia !== undefined) referencia = st.vec(interfaceDeclarada.referencia);
  } catch (erro) {
    return { erro: `interface inválida: ${erro.message}` };
  }
  const comprimento = Math.hypot(...eixo);
  if (!(comprimento > 0) || !Number.isFinite(comprimento)) return { erro: 'interface.eixo precisa ter comprimento finito > 0' };
  if (!(raio > 0) || !Number.isFinite(raio)) return { erro: 'interface.raio precisa ser finito e > 0' };
  if (!Number.isFinite(inicio) || !Number.isFinite(fim) || !(fim > inicio)) {
    return { erro: 'interface.inicio e interface.fim precisam ser finitos, com fim > inicio' };
  }
  const eixoUnitario = eixo.map((n) => n / comprimento);
  if (referencia !== undefined) {
    const tamanhoReferencia = Math.hypot(...referencia);
    if (!(tamanhoReferencia > 0) || !Number.isFinite(tamanhoReferencia)) {
      return { erro: 'interface.referencia precisa ter comprimento finito > 0' };
    }
    const referenciaUnitaria = referencia.map((n) => n / tamanhoReferencia);
    const projecao = eixoUnitario.reduce((soma, n, indice) => soma + n * referenciaUnitaria[indice], 0);
    if (Math.abs(projecao) > 1e-9) return { erro: 'interface.referencia precisa ser perpendicular ao eixo' };
    referencia = referenciaUnitaria;
  }
  return {
    interface: {
      forma: 'cilindro',
      papel: interfaceDeclarada.papel,
      eixo: eixoUnitario,
      centro,
      raio,
      inicio,
      fim,
      ...(referencia === undefined ? {} : { referencia }),
    },
  };
}

function portasDoNucleo(portas) {
  const ids = [...portas.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return new Map(ids.map((id) => {
    const porta = portas.get(id);
    const interfaceResolvida = porta.interface === undefined
      ? undefined
      : JSON.parse(JSON.stringify(porta.interface));
    const publicada = {
      de: JSON.parse(JSON.stringify(porta.de)),
      passo: porta.passo,
      ...(interfaceResolvida === undefined ? {} : { interface: interfaceResolvida }),
      /* a porta de referência, fora da forma de propósito: o campo só aparece nela, e as outras saem como antes */
      ...(porta.deReferencia ? { deReferencia: { motivo: porta.deReferencia.motivo } } : {}),
    };
    /* A forma histórica não ganha campo novo: artefatos antigos permanecem
       idênticos. A forma nova sempre expõe id e rótulo. */
    return [id, porta.id === undefined ? { nome: id, ...publicada } : {
      id: porta.id, rotulo: porta.rotulo, ...publicada,
    }];
  }));
}

/* RETRATO DO ESTADO ENTRE DOIS PASSOS. A procedência de cada passo diz quais vértices e faces ele mudou, e para isso
   compara o estado de antes com o de depois pela serialização de cada entrada. Serializar a malha inteira a cada passo era o
   quadrado do tamanho da peça. O retrato guarda, para cada entrada, uma cópia do valor e a serialização dele; na vez
   seguinte, a entrada cujo valor continua igual à cópia (mesmas chaves na mesma ordem, mesmos valores primitivos) reaproveita
   a serialização, e só a que mudou é serializada de novo. Valor que não é dado simples (Map, função, `toJSON`) nunca
   reaproveita nada, e a comparação em dúvida (NaN, por exemplo) conta como mudança, então o resultado é sempre o da
   serialização direta. */
const NAO_COPIAVEL = Symbol('nao-copiavel');
const CHAVES = Symbol('chaves');
function copiaSimples(valor) {
  if (valor === null || typeof valor !== 'object') return typeof valor === 'function' || typeof valor === 'symbol' ? NAO_COPIAVEL : valor;
  if (Array.isArray(valor)) {
    const saida = new Array(valor.length);
    for (let i = 0; i < valor.length; i += 1) {
      const item = copiaSimples(valor[i]);
      if (item === NAO_COPIAVEL) return NAO_COPIAVEL;
      saida[i] = item;
    }
    return saida;
  }
  const proto = Object.getPrototypeOf(valor);
  if ((proto !== Object.prototype && proto !== null) || typeof valor.toJSON === 'function') return NAO_COPIAVEL;
  const saida = {};
  const chaves = Object.keys(valor);
  for (const chave of chaves) {
    const item = copiaSimples(valor[chave]);
    if (item === NAO_COPIAVEL) return NAO_COPIAVEL;
    saida[chave] = item;
  }
  /* a ordem das chaves fica na própria cópia, sob um símbolo (que nem `Object.keys` nem `for...in` listam) */
  saida[CHAVES] = chaves;
  return saida;
}
function igualASimples(copia, valor) {
  if (copia === valor) return true;
  if (copia === null || valor === null || typeof copia !== 'object' || typeof valor !== 'object') return false;
  if (Array.isArray(copia)) {
    if (!Array.isArray(valor) || copia.length !== valor.length) return false;
    for (let i = 0; i < copia.length; i += 1) {
      const a = copia[i]; const b = valor[i];
      if (a !== b && !igualASimples(a, b)) return false;
    }
    return true;
  }
  if (Array.isArray(valor)) return false;
  const proto = Object.getPrototypeOf(valor);
  if ((proto !== Object.prototype && proto !== null) || typeof valor.toJSON === 'function') return false;
  /* as chaves de `valor`, na ordem de `for...in` (a de `Object.keys`, porque o protótipo é o dos objetos simples), contra as da cópia */
  const chaves = copia[CHAVES];
  let i = 0;
  for (const chave in valor) {
    if (i >= chaves.length || chaves[i] !== chave || !igualASimples(copia[chave], valor[chave])) return false;
    i += 1;
  }
  return i === chaves.length;
}
export function retratarEntradas(mapa, anterior) {
  const retrato = new Map();
  for (const [id, valor] of mapa) {
    const antigo = anterior?.get(id);
    if (antigo !== undefined && antigo.copia !== NAO_COPIAVEL && igualASimples(antigo.copia, valor)) { retrato.set(id, antigo); continue; }
    retrato.set(id, { copia: copiaSimples(valor), json: JSON.stringify(valor) });
  }
  return retrato;
}

/* Os ids cuja entrada do retrato `depois` difere da de `antes`, em ordem de id (a ordem que a procedência sempre teve). A entrada
   que é o mesmo objeto nos dois retratos é a que `retratarEntradas` reaproveitou, e não mudou. */
export function idsMudados(antes, depois) {
  const mudados = [];
  for (const [id, entrada] of depois) {
    const anterior = antes.get(id);
    if (anterior !== entrada && anterior?.json !== entrada.json) mudados.push(id);
  }
  return mudados.sort(compararIds);
}

/* RASTREIO POR DECLARAÇÃO. Mesmo com o reaproveitamento acima, cada passo ainda compara as 140 mil entradas do furgão uma a uma
   (79 passos, 22 milhões de comparações, quase todas para constatar que nada mudou). Uma operação do próprio núcleo pode declarar,
   por mapa, o que escreve nas entradas que já existiam antes do passo:
     'nada'       nenhuma entrada é tocada (só o tamanho do mapa é conferido);
     'alvos'      só as entradas que `resolverAlvosF` devolveu no passo (as operações de atributo escrevem a face pelo alvo) e, nos vértices, as que a operação pôs em `st.alvosV` (`rotaciona` e `transladar` movem o vértice no lugar);
     'acrescenta' as entradas antigas ficam como estavam e o passo só cria (e não apaga) entradas;
     'tocados'    o passo cria, apaga e altera: vale o conjunto de ids que o mapa registrou (`set`, `delete`) mais o que a operação soma em
                  `st.tocadosV` e `st.tocadosF` por alterar no lugar. Só as entradas desse conjunto são conferidas, e o tamanho do mapa tem de fechar.
   Mapa que não tem declaração, ou cujo tamanho contradiz a declaração, segue o caminho completo de `retratarEntradas`. A
   declaração vale só para a função do próprio núcleo (`executar === OPS[nome]`): operação de extensão ou de outro registro nunca
   a herda. `OPCOES.retrato` escolhe o caminho: 'completo' ignora as declarações (a conta de antes, referência dos testes) e
   'conferido' roda os dois e recusa a divergência. O teste `rastreio-do-retrato.test.ts` confere cada declaração contra o
   acervo e contra mutações no lugar. */
export const ESCRITA_DAS_OPERACOES = Object.freeze({
  ...Object.fromEntries([...PRIMITIVAS].map((nome) => [nome, { V: 'acrescenta', F: 'acrescenta' }])),
  parte: { V: 'nada', F: 'alvos' },
  material: { V: 'nada', F: 'alvos' },
  liso: { V: 'nada', F: 'alvos' },
  solido: { V: 'nada', F: 'alvos' },
  /* mexem só na posição dos vértices que citam (`st.alvosV`), sem criar nem apagar entrada; `arranja` só acrescenta cópias */
  subtrair: { V: 'tocados', F: 'tocados' },
  unir: { V: 'tocados', F: 'tocados' },
  intersectar: { V: 'tocados', F: 'tocados' },
  limparLascas: { V: 'tocados', F: 'tocados' },
  aberturaPorContorno: { V: 'tocados', F: 'tocados' },
  rotaciona: { V: 'alvos', F: 'nada' },
  transladar: { V: 'alvos', F: 'nada' },
  arranja: { V: 'acrescenta', F: 'acrescenta' },
  /* `espelha` só cria: os vértices espelhados e as faces espelhadas saem por `addV` e `addF`, a posição nova é cópia (`p.slice()`) e os
     atributos vão só para a face nova; o vértice no plano é soldado (o mesmo id, sem escrita). Numa receita de 385 passos eram 40 passos que
     comparavam as 360 mil entradas da peça cada um (plano da reconstrução rápida, item recebido do laço) */
  espelha: { V: 'acrescenta', F: 'acrescenta' },
  publicarPorta: { V: 'nada', F: 'nada' },
  pesar: { V: 'nada', F: 'nada' },
});

/* `anterior` é o retrato do passo anterior e é ATUALIZADO NO LUGAR: o chamador não o usa mais depois do passo. Devolve
   `{ retrato, mudados }`, ou null quando a declaração não se sustenta (tamanho diferente do esperado). */
export function rastrearEntradas(mapa, anterior, nivel, alvos) {
  if (nivel === 'nada') return mapa.size === anterior.size ? { retrato: anterior, mudados: [] } : null;
  const mudados = [];
  if (nivel === 'tocados') {
    /* `alvos` é o conjunto de ids que o passo criou, apagou ou alterou (null se o passo desistiu do atalho). A conta de tamanho vem antes de
       qualquer escrita em `anterior`: se não fechar, o retrato de antes segue intacto para a conta completa. */
    if (alvos == null) return null;
    let tamanho = anterior.size;
    for (const id of alvos) { const antes = anterior.has(id), agora = mapa.has(id); if (agora && !antes) tamanho += 1; else if (!agora && antes) tamanho -= 1; }
    if (tamanho !== mapa.size) return null;
    for (const id of alvos) {
      const antigo = anterior.get(id);
      if (!mapa.has(id)) { anterior.delete(id); continue; }
      const valor = mapa.get(id);
      if (antigo !== undefined && antigo.copia !== NAO_COPIAVEL && igualASimples(antigo.copia, valor)) continue;
      const entrada = { copia: copiaSimples(valor), json: JSON.stringify(valor) };
      anterior.set(id, entrada);
      if (antigo === undefined || entrada.json !== antigo.json) mudados.push(id);
    }
  } else if (nivel === 'alvos') {
    if (mapa.size !== anterior.size) return null;
    for (const id of alvos) if (!mapa.has(id) || !anterior.has(id)) return null;
    for (const id of alvos) {
      const valor = mapa.get(id);
      const antigo = anterior.get(id);
      if (antigo.copia !== NAO_COPIAVEL && igualASimples(antigo.copia, valor)) continue;
      const entrada = { copia: copiaSimples(valor), json: JSON.stringify(valor) };
      anterior.set(id, entrada);
      if (entrada.json !== antigo.json) mudados.push(id);
    }
  } else {
    /* `alvos` traz os ids que `addV`/`addF` criaram no passo; se os tamanhos não fecham, alguma entrada foi criada ou apagada
       por outro caminho e a declaração não se sustenta */
    const novos = alvos;
    if (mapa.size !== anterior.size + novos.length) return null;
    for (const id of novos) if (!mapa.has(id) || anterior.has(id)) return null;
    for (const id of novos) {
      const valor = mapa.get(id);
      anterior.set(id, { copia: copiaSimples(valor), json: JSON.stringify(valor) });
      mudados.push(id);
    }
  }
  return { retrato: anterior, mudados: mudados.sort(compararIds) };
}
const compararIds = (a, b) => typeof a === 'number' ? a - b : a < b ? -1 : a > b ? 1 : 0;

/* O que a memória de execução guarda do estado: tudo o que um passo escreve em `st`. Ficam de fora o que o início da execução refaz igual
   (o dicionário, os materiais, o esqueleto, os aliases, as declarações de origem, a lista de passos e as funções de leitura). */
const CAMPOS_FORA_DA_MEMORIA = new Set(['dict', 'materiais', 'esqueleto', 'ossoSet', 'aliases', 'declaracoesOrigem', 'passos']);
/* As operações que dominam o tempo de uma receita grande (medido: aparar 5 s, o subtrair de 13 chapas 35 s) e as que também são caras o bastante para valer um ponto. */
const OPERACOES_PESADAS = new Set(['aparar', 'subtrair', 'aberturaPorContorno', 'arredondarCostura']);
const OPERACOES_CARAS = new Set([...OPERACOES_PESADAS, 'intersectar', 'unir']);
const PONTOS_NO_FIM = 2;

/* ----------------------------------------------------------------------------
   NÚCLEO: roda a lista e devolve o NEUTRO em números. Não sabe desenhar.
   `dict` funde PARAMS e TOPO — os passos citam o NOME (raio: 'troncoR'), então
   trocar o valor reconstrói sem tocar em número nenhum da lista.
---------------------------------------------------------------------------- */
export function nucleo(PASSOS, PARAMS = {}, TOPO = {}, MATERIAIS = {}, ESQUELETO = null, ALIASES = [], OPCOES = {}) {
  /* MEMÓRIA DE EXECUÇÃO (opcional, `OPCOES.memoria`, de `criarMemoriaDeExecucao`): o estado depois de uma operação cara é guardado sob
     a chave do prefixo de passos (e do que o rodeia), e uma execução cujo prefixo é o mesmo recomeça dali. Só vale com o registro do
     próprio núcleo ou o que o host marcou (`confiarNaMemoriaDoRegistro`), e nunca muda o resultado: a prova é o neutro bit a bit contra a execução sem memória. */
  const memoria = OPCOES.memoria && registroServeAMemoria(OPCOES.registroOperacoes) ? OPCOES.memoria : null;
  /* Com a memória, o dicionário e os materiais que os passos leem anotam cada leitura no estado (`planejador/leitura-do-contexto.js`):
     a chave do prefixo deixa de levar a tabela inteira, e o ponto guardado só serve à execução em que as leituras dele conferem. */
  const contextoLido = { leituras: new Map() };
  const dictCru = { ...PARAMS, ...TOPO };
  const dict = memoria ? objetoQueAnota(dictCru, 'd', () => contextoLido.leituras) : dictCru;
  const materiaisLidos = memoria && MATERIAIS && typeof MATERIAIS === 'object' ? objetoQueAnota(MATERIAIS, 'm', () => contextoLido.leituras) : MATERIAIS;
  const { num } = criarResolverNumerico(dict);
  /* ponto 3D SEMPRE: sem a guarda de aridade, `[0,1]` passava e o z virava
     `undefined` -> NaN calado; não-array estourava `a.map is not a function`
     (throw cru, sem diagnóstico). Rede CENTRAL — a op ainda valida por conta
     pra GRITAR dizendo QUAL seção/ponto errou (a lei do lathe, D-115). */
  /* PONTO NOMEADO (atrito A-8, otimização O-9). Até aqui só se nomeava escalar,
     e o preço estava medido: 18 dos 61 parâmetros do freio existiam só para
     nomear 6 pontos do caminho da mangueira — três nomes por ponto, e o ponto
     em si sem nome nenhum. Não dava para dizer "o apoio da pinça"; dava para
     dizer "apoioX, apoioY, apoioZ", que é a mesma coisa escrita três vezes e
     alterável em duas por engano.

     Um nome pode agora guardar o ponto inteiro. O valor nomeado é uma lista de
     três componentes, e cada componente continua passando por `num` — então
     PARAM dentro de ponto nomeado, expressão e TOPO seguem valendo, sem regra
     nova. Um ponto nomeado NÃO pode citar outro ponto nomeado: um nível é o que
     resolve o atrito, e a recursão traria ciclo para dentro da rede central. */
  const vec = (a) => {
    if (typeof a === 'string') {
      if (!Object.hasOwn(dict, a)) {
        const proximos = nomesProximos(a, Object.keys(dict));
        throw new ErroDeResolucao(`oficina: ponto '${a}' não está em PARAMS nem em TOPO${proximos.length ? `; você quis dizer ${proximos.map((p) => `'${p}'`).join(' ou ')}?` : ''}; um ponto nomeado precisa existir no dicionário da peça`, { tipo: 'nome', nome: a, proximos });
      }
      const valor = dict[a];
      if (!Array.isArray(valor) || valor.length !== 3) {
        throw new Error(`oficina: '${a}' foi citado como ponto, mas guarda ${JSON.stringify(valor)}; ponto nomeado guarda [x,y,z] (3 componentes)`);
      }
      if (valor.some((c) => typeof c === 'string' && Object.hasOwn(dict, c) && Array.isArray(dict[c]))) {
        throw new Error(`oficina: o ponto nomeado '${a}' cita outro ponto nomeado como componente; um componente é escalar (número, nome de escalar ou expressão)`);
      }
      return valor.map(num);
    }
    if (!Array.isArray(a) || a.length !== 3) throw new Error(`oficina: ponto precisa ser [x,y,z] (3 elementos) ou o nome de um ponto declarado; recebido ${JSON.stringify(a)}`);
    return a.map(num);
  };
  /* materiais: o dicionário POR NOME (a peça declara em MATERIAIS) que a op
     `material` valida contra e o adaptarV3 lê pra montar os params por lote. Como
     PARAMS/TOPO, é dado da peça — o padrão {} deixa toda peça sem material intacta. */
  /* partes (13a): registro nome->{pivo} que a op `parte` preenche e o adaptarV3
     lê pra resolver o pivô (explícito) ou cair no centroide da parte. */
  /* ESQUELETO (14a): resolvido+validado ANTES dos passos (o `pesar` valida `osso`
     contra `ossoSet`). Ausente (o caso de 1..13 e do jogo) => esqueleto null,
     pesos vazio -> canon e mesh byte-idênticos ao de antes (compat inegociável). */
  const esqueleto = ESQUELETO ? resolverEsqueleto(ESQUELETO, vec) : null;
  const ossoSet = esqueleto ? new Set(esqueleto.ossos.map((o) => o.nome)) : null;
  const aliases = new Map();
  /* Fase 2: ALIASES entra antes dos PASSOS para que uma definição malformada
     nunca deixe a peça executar parcialmente. Cada termo usa o contrato local
     do gerador, sem IDs globais escondidos. */
  if (!Array.isArray(ALIASES)) throw new Error('oficina: ALIASES precisa ser uma lista');
  for (const ent of ALIASES) {
    if (!Array.isArray(ent) || ent.length !== 2 || typeof ent[0] !== 'string' || !ent[0]) throw new Error('oficina: alias inválido');
    if (aliases.has(ent[0])) throw new Error(`oficina: alias duplicado '${ent[0]}'`);
    const direto = (x) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === 1 && !validarOrigem(x.origem).erro;
    const composto = ent[1] && typeof ent[1] === 'object' && !Array.isArray(ent[1]) && Object.keys(ent[1]).length === 1 && Array.isArray(ent[1].unir) && ent[1].unir.length && ent[1].unir.every(direto);
    if (!direto(ent[1]) && !composto) throw new Error(`oficina: alias '${ent[0]}' inválido: só origem ou unir de origens`);
    aliases.set(ent[0], ent[1]);
  }
  const declaracoesOrigem = mapearDeclaracoesOrigem(PASSOS);
  const orfaosIniciais = [];
  for (const [origemId, declaracoes] of declaracoesOrigem) if (declaracoes.length > 1) {
    const motivo = textoDeclaracoes(origemId, declaracoes);
    for (const declaracao of declaracoes.slice(1)) orfaosIniciais.push({ passo: declaracao.passo, op: declaracao.op, ref: origemId, motivo });
  }
  /* parteAtribuidaEm: face -> índice do passo que a nomeou. É PROCEDÊNCIA de
     diagnóstico (não sai no neutro, não vira formato salvo): serve pro `parte`
     dizer QUEM nomeou a face antes, quando uma segunda seleção tenta roubá-la. */
  const st = { V: new Map(), F: new Map(), orfaos: orfaosIniciais, avisos: [], merges: [], partes: {}, paisDasPartes: new Map(), origens: new Map(), portas: new Map(), declaracoesOrigem, aliases, dict, num, vec, materiais: materiaisLidos, esqueleto, ossoSet, pesos: new Map(), parteAtribuidaEm: new Map(), consumidas: new Map(), pedacosDe: new Map(), alvosF: null, alvosV: null, tocadosV: null, tocadosF: null, novosV: null, novosF: null, procedencia: criarEstadoDeProcedencia(), passos: PASSOS };
  if (memoria) st.leiturasDoContexto = contextoLido.leituras;

  const modoRetrato = OPCOES.retrato ?? 'rapido';
  /* `OPCOES.escritaDeclarada` confere outra tabela no lugar de `ESCRITA_DAS_OPERACOES` (a declaração proposta, ou a errada plantada de
     propósito num teste), e só vale com o retrato 'conferido', que recusa a divergência: a tabela de fora nunca muda o que o núcleo devolve */
  if (OPCOES.escritaDeclarada != null && modoRetrato !== 'conferido') throw new Error("oficina: 'escritaDeclarada' só vale com retrato: 'conferido'");
  const tabelaDeEscrita = OPCOES.escritaDeclarada ?? ESCRITA_DAS_OPERACOES;
  const registrarLeitura = OPCOES.leitura === 'conferido' || typeof OPCOES.aoLer === 'function';
  let retrato = null;
  /* `recursos`: o que o ambiente deu ao processo e muda o resultado de um passo (a Manifold carregada ou não). Entra na chave, de modo que
     o estado de um processo sem a biblioteca nunca serve a um processo com ela, e vice-versa. */
  const chavesDoPrefixo = memoria ? chavesDosPrefixos({ materiais: nomesDosMateriais(MATERIAIS), ESQUELETO, ALIASES, declaracoes: [...declaracoesOrigem], modoRetrato, registro: (OPCOES.registroOperacoes ?? REGISTRO_OPERACOES).assinatura, recursos: { manifold: manifoldCarregada() !== null } }, PASSOS) : null;
  /* Quais passos viram ponto: guardar o estado inteiro custa uma cópia (5 s com 174 mil faces), então não é todo passo. A memória que
     decide (`deveGuardar(i, { op, ms, antesDaDivergencia, total })`, a memória em armazém) recebe, ao fim de cada passo executado, quanto
     ele levou e se ele é o passo antes do primeiro que mudou desde a execução anterior; o tempo decide só onde guardar, nunca o resultado.
     Na memória que não decide, entram os últimos `PONTOS_NO_FIM` passos das operações pesadas, para o ajuste depois da última delas
     recomeçar dali, e o último passo de operação cara antes do ponto onde esta execução diverge da anterior. */
  const pontosDeMemoria = new Set();
  const decide = Boolean(chavesDoPrefixo) && typeof memoria.deveGuardar === 'function';
  let divergencia = null;
  if (chavesDoPrefixo) {
    const anterior = memoria.ultimaCadeia;
    if (Array.isArray(anterior)) {
      divergencia = 0;
      while (divergencia < chavesDoPrefixo.length && divergencia < anterior.length && chavesDoPrefixo[divergencia] === anterior[divergencia]) divergencia += 1;
    }
    if (!decide) {
      const pesados = [];
      PASSOS.forEach((passo, i) => { if (OPERACOES_PESADAS.has(passo?.[0])) pesados.push(i); });
      for (const i of pesados.slice(-PONTOS_NO_FIM)) pontosDeMemoria.add(i);
      if (divergencia !== null && divergencia < chavesDoPrefixo.length) for (let i = divergencia - 1; i >= 0; i -= 1) if (OPERACOES_CARAS.has(PASSOS[i]?.[0])) { pontosDeMemoria.add(i); break; }
    }
    memoria.ultimaCadeia = chavesDoPrefixo;
  }
  /* UM PASSO QUE GRITA POR FALTA DE RECURSO ENVENENA O QUE VEM DEPOIS. Sem a Manifold, a booleana grita e não corta, e o estado dali em
     diante é o de uma peça sem o corte; nenhum ponto é guardado depois do primeiro passo que gritou com a biblioteca ausente. */
  let semRecurso = false;
  /* as chaves que esta execução guardou: se o modo conferido recusar o recomeço, elas saem junto com o ponto de onde ela recomeçou */
  const guardadosNestaExecucao = [];
  let inicio = 0;
  if (chavesDoPrefixo) {
    for (let k = PASSOS.length - 1; k >= 0; k -= 1) {
      const ponto = memoria.buscar(chavesDoPrefixo[k]);
      if (!ponto) continue;
      /* o ponto cujos passos leram do dicionário ou dos materiais um valor que hoje é outro não serve: um ponto anterior leu menos */
      if (!leiturasConferem(ponto.estado?.leiturasDoContexto, { dicionario: dictCru, materiais: MATERIAIS })) continue;
      /* `proprio`: a memória devolve um estado que é só desta execução (o lido do disco, por exemplo), e a cópia não precisa ser feita */
      const estado = ponto.proprio === true ? ponto.estado : copiarEstado(ponto.estado);
      if (estado) {
        /* as leituras de antes dos passos (o esqueleto) continuam anotadas, junto com as dos passos que o ponto já fez */
        for (const [chave, texto] of contextoLido.leituras) if (!estado.leiturasDoContexto.has(chave)) estado.leiturasDoContexto.set(chave, texto);
        Object.assign(st, estado);
        contextoLido.leituras = st.leiturasDoContexto;
        inicio = k + 1; memoria.estatisticas.restaurados += 1; memoria.estatisticas.recomecouDoPasso = inicio;
      }
      break;
    }
  }
  PASSOS.forEach((passo, i) => {
    if (i < inicio) return;
    const t0DoPasso = decide ? performance.now() : 0;
    const orfaosAntesDoPasso = st.orfaos.length;
    const [op, args = {}] = passo;
    const registro = OPCOES.registroOperacoes ?? REGISTRO_OPERACOES;
    if (!registro || typeof registro.resolver !== 'function') throw new Error('oficina: registro de operações inválido');
    const registrada = registro.resolver(op);
    if (!registrada) {
      const nomes = registro.listar().map((o) => o.nome);
      const proximos = nomesProximos(String(op), nomes);
      const dica = proximos.length ? ` Você quis dizer ${proximos.map((n) => `'${n}'`).join(' ou ')}?` : '';
      grita(st, i, op, null, `operação desconhecida '${op}'.${dica} O registro tem: ${nomes.join(', ')}`);
      return;
    }
    if (argumentoDesconhecido(st, i, op, args, registrada)) return;
    if (argumentosEssenciais(st, i, op, args, registrada)) return;
    const fn = registrada.executar;
    /* POSE DE CRIAÇÃO (A-4/O-7): `em` e `eixo` são lidos AQUI, no despacho, e
       não dentro de cada gerador. Oito geradores implementando a mesma
       translação seriam oito chances de divergir de sinal ou de ordem; o
       despacho aplica a MESMA transformação rígida sobre os vértices que o
       passo acabou de criar, seja qual for o gerador. */
    /* O RETRATO DE ANTES É O DE DEPOIS DO PASSO ANTERIOR. Nada muda `st.V` e `st.F` entre dois passos, então o retrato
       que a procedência tirou ao fim de um passo vale como o de antes do seguinte, e a malha deixa de ser serializada duas
       vezes por passo (era o quadrado do tamanho da peça). Passo que sai antes do fim zera o retrato e o seguinte refaz. */
    /* `OPCOES.aoRastrear(i, op, ms)` é medição, desligada por padrão: o tempo que o passo gasta no rastreio do retrato (o de antes, se
       faltava, e o de depois), para separar esse custo do custo da operação. Não muda nada do que o núcleo devolve. */
    const medirRastreio = typeof OPCOES.aoRastrear === 'function';
    let msRastreio = 0;
    const t0Antes = medirRastreio ? performance.now() : 0;
    let antesV = retrato?.V ?? retratarEntradas(st.V, null);
    let antesF = retrato?.F ?? retratarEntradas(st.F, null);
    if (medirRastreio) msRastreio += performance.now() - t0Antes;
    retrato = null;
    const antesPortas = new Set(st.portas.keys()), antesPartes = new Set(Object.keys(st.partes));
    const pose = comPassoNoErro(i, op, args, () => lerPoseDeCriacao(st, i, op, args));
    if (pose === undefined) return;          // inválida: já gritou, nada construído
    const antes = pose ? new Set(st.V.keys()) : null;
    const escrita = modoRetrato === 'completo' || registrada.executar !== OPS[registrada.nome] ? undefined : tabelaDeEscrita[registrada.nome];
    st.alvosF = escrita?.F === 'alvos' ? new Set() : null;
    st.alvosV = escrita?.V === 'alvos' ? new Set() : null;
    /* 'tocados': a operação cria, apaga e altera entradas de qualquer jeito (as booleanas, a abertura por contorno, a limpeza de lascas). O despacho
       registra por si todo `set`, `delete` e `clear` do mapa durante o passo, e a operação acrescenta em `st.tocadosV` e `st.tocadosF` o que ela
       altera no lugar sem passar pelo mapa (a face de operando cujo `vs` ela reescreve). Um `clear` desiste do atalho do passo. */
    const rastreados = [];
    if (escrita?.V === 'tocados' || escrita?.F === 'tocados') {
      st.tocadosV = new Set(); st.tocadosF = new Set();
      const instalar = (mapa, tocados) => {
        const set = Map.prototype.set, del = Map.prototype.delete;
        mapa.set = function setRastreado(id, valor) { tocados.add(id); return set.call(this, id, valor); };
        mapa.delete = function deleteRastreado(id) { tocados.add(id); return del.call(this, id); };
        mapa.clear = function clearRastreado() { st.tocadosV = st.tocadosF = null; return Map.prototype.clear.call(this); };
        rastreados.push(mapa);
      };
      instalar(st.V, st.tocadosV); instalar(st.F, st.tocadosF);
    }
    st.novosV = escrita?.V === 'acrescenta' ? [] : null;
    st.novosF = escrita?.F === 'acrescenta' ? [] : null;
    const comCoordenada = st.temCoordenada ? retratarCoordenadas(st) : null;
    /* O REGISTRO DE LEITURA (`OPCOES.leitura: 'conferido'` ou `OPCOES.aoLer`), desligado por padrão: as chaves que os mapas tinham antes do
       passo e a leitura rastreada durante a função da operação, para dizer de que entradas anteriores o passo depende. */
    const existentes = registrarLeitura ? { V: new Set(Map.prototype.keys.call(st.V)), F: new Set(Map.prototype.keys.call(st.F)), origens: new Set(Map.prototype.keys.call(st.origens)) } : null;
    const leitura = registrarLeitura ? criarLeituraDoPasso({ V: st.V, F: st.F, origens: st.origens }) : null;
    if (leitura) st.leitura = leitura;
    /* a restauração dos mapas é num `finally`: a operação que lança ou a nativa que recusa não deixa `set`, `delete` e `clear` remendados no estado */
    try {
      if (fn.nativaModelar) { try { const contexto = contextoNativo(st, i, { leitura: (registrada.artefatos?.entra ?? []).length > 0, op: registrada.nome }); fn(contexto, args); contexto.publicar(); } catch (erro) { grita(st, i, op, null, `extensão nativa recusou: ${erro.message}`); return; } }
      else comPassoNoErro(i, op, args, () => fn(st, args, i));
      leitura?.parar();
      if (registrada.nome === 'extruda' && st.pesos.size) herdarPesosDaExtrusao(st, i);
      if (comCoordenada) comPassoNoErro(i, op, args, () => conferirCoordenadas(st, registrada.nome, comCoordenada));
      if (pose) aplicarPoseDeCriacao(st, antes, pose);
    } finally {
      for (const mapa of rastreados) { delete mapa.set; delete mapa.delete; delete mapa.clear; }
      if (leitura) { leitura.restaurar(); delete st.leitura; }
    }
    if (leitura) {
      const resumo = leitura.resumo(existentes);
      if (typeof OPCOES.aoLer === 'function') OPCOES.aoLer(i, registrada.nome, resumo);
      if (OPCOES.leitura === 'conferido' && registrada.executar === OPS[registrada.nome]) {
        /* `OPCOES.leituraDeclarada` confere outra tabela no lugar da do planejador: a declaração proposta, antes de entrar nela */
        const divergencia = conferirLeituraDoPasso(registrada.nome, resumo, OPCOES.leituraDeclarada ?? undefined);
        if (divergencia) throw new Error(`oficina: a leitura declarada de '${registrada.nome}' não cobre o que o passo ${i} leu: ${divergencia}`);
      }
    }
    const { alvosF, alvosV, tocadosV, tocadosF, novosV, novosF } = st;
    st.alvosF = st.alvosV = st.tocadosV = st.tocadosF = st.novosV = st.novosF = null;
    /* o caminho completo calcula antes do atalho, que atualiza o retrato de antes no lugar */
    let depoisV = null, depoisF = null, mudadosV = null, mudadosF = null;
    const t0Depois = medirRastreio ? performance.now() : 0;
    if (escrita === undefined || modoRetrato === 'conferido') {
      depoisV = retratarEntradas(st.V, antesV);
      depoisF = retratarEntradas(st.F, antesF);
      mudadosV = idsMudados(antesV, depoisV);
      mudadosF = idsMudados(antesF, depoisF);
    }
    if (escrita !== undefined) {
      const rapidoV = rastrearEntradas(st.V, antesV, escrita.V, escrita.V === 'acrescenta' ? novosV : escrita.V === 'tocados' ? tocadosV : alvosV);
      const rapidoF = rastrearEntradas(st.F, antesF, escrita.F, escrita.F === 'acrescenta' ? novosF : escrita.F === 'tocados' ? tocadosF : alvosF);
      if (modoRetrato === 'conferido') {
        const confere = (mapa, completo, mudados, rapido) => rapido === null
          || (JSON.stringify(rapido.mudados) === JSON.stringify(mudados) && rapido.retrato.size === completo.size
            && [...completo].every(([id, e]) => rapido.retrato.get(id)?.json === e.json));
        if (!confere(st.V, depoisV, mudadosV, rapidoV) || !confere(st.F, depoisF, mudadosF, rapidoF)) {
          throw new Error(`oficina: o rastreio declarado de '${registrada.nome}' divergiu da conta completa no passo ${i}`);
        }
      } else {
        if (rapidoV) { depoisV = rapidoV.retrato; mudadosV = rapidoV.mudados; }
        if (rapidoF) { depoisF = rapidoF.retrato; mudadosF = rapidoF.mudados; }
        if (!rapidoV) { depoisV = retratarEntradas(st.V, antesV); mudadosV = idsMudados(antesV, depoisV); }
        if (!rapidoF) { depoisF = retratarEntradas(st.F, antesF); mudadosF = idsMudados(antesF, depoisF); }
      }
    }
    retrato = { V: depoisV, F: depoisF };
    if (medirRastreio) { msRastreio += performance.now() - t0Depois; OPCOES.aoRastrear(i, op, msRastreio); }
    registrarProcedencia(st.procedencia, {
      passo: i, operacao: registrada.id,
      saidas: {
        vertices: mudadosV, faces: mudadosF,
        portas: [...st.portas.keys()].filter((id) => !antesPortas.has(id)).sort(),
        partes: Object.keys(st.partes).filter((id) => !antesPartes.has(id)).sort(),
      },
    });
    if (st.orfaos.length > orfaosAntesDoPasso && manifoldCarregada() === null) semRecurso = true;
    const guardar = chavesDoPrefixo && !semRecurso && (decide
      ? memoria.deveGuardar(i, { op: registrada.nome, ms: performance.now() - t0DoPasso, antesDaDivergencia: divergencia !== null && i === divergencia - 1, total: PASSOS.length }) === true
      : pontosDeMemoria.has(i));
    if (guardar) {
      /* `copiaPropria`: a memória faz a cópia dela dentro de `guardar`, na hora (a serialização para o disco), e recebe o estado vivo;
         `guardar` que devolve false não guardou */
      const vivo = Object.fromEntries(Object.entries(st).filter(([campo, valor]) => !CAMPOS_FORA_DA_MEMORIA.has(campo) && typeof valor !== 'function'));
      const estado = memoria.copiaPropria === true ? vivo : copiarEstado(vivo);
      if (!estado || memoria.guardar(chavesDoPrefixo[i], i, estado) === false) memoria.estatisticas.recusados += 1;
      else guardadosNestaExecucao.push(chavesDoPrefixo[i]);
    }
  });
  aplicarHierarquiaDasPartes(st);
  /* a cópia no lugar que nenhum passo consumiu nem mexeu é uma casca dupla em cima da fonte */
  for (const [id, registros] of st.origens) {
    for (const r of registros) {
      if (r.op !== 'arranja' || r.transformacao?.coincidente !== true) continue;
      r.copias.forEach((mapa, k) => {
        const copias = [...mapa.values()];
        /* só vale a cópia que continua em cima da fonte (os mesmos vértices, com a fonte viva) e que nenhum passo usou: numa booleana, como fonte de outra cópia, com `parte`, nem transladada para longe */
        if (copias.length && !copias.some((f) => st.facesDeOperando?.has(f)) && copias.every((f) => st.F.has(f))
          && copias.every((f) => st.F.get(f).parte == null) && !usadaComoFonte(st, id, r.nomesDasCopias?.[k] ?? null, k) && aindaEmCimaDaFonte(st, mapa)) {
          const nome = r.nomesDasCopias?.[k];
          st.avisos.push({ passo: r.passo ?? null, op: 'arranja', ref: 'copiaNoLugarSemUso', origemId: id, copia: k, nome: nome ?? null,
            texto: `a cópia ${nome != null ? `'${nome}' ` : ''}(${k}) do arranja ${id} está no lugar e nenhum passo a consumiu: é uma casca dupla em cima da fonte; use-a numa booleana ou reduza o total` });
        }
      });
    }
  }

  /* depois de tudo que lê as faces dos passos (a hierarquia das partes e o aviso da cópia no lugar): a junção dos filhos coplanares que nenhum passo tocou, só nas subdivisões com `juntar: true` (`operacoes/subdivisao.js`) */
  aplicarJuncaoDaSubdivisao(st);
  recusarVerticeSemPeso(st);

  /* `materiais` faz parte do estado neutro: a face só guarda o NOME, mas uma
     revisão sem o dicionário não conseguiria dizer se uma alteração de cor ou
     aspereza mudou a peça. O núcleo continua sem saber de renderizador; ele
     apenas preserva a declaração já usada pela op `material`. */
  const neutro = { V: st.V, F: st.F, orfaos: st.orfaos, merges: st.merges, partes: st.partes, esqueleto: st.esqueleto, pesos: st.pesos, portas: portasDoNucleo(st.portas), materiais: st.materiais === materiaisLidos ? MATERIAIS : st.materiais };
  /* As faces de onde cada porta sai, na geometria final, para a conferência
     da porta contra a forma (`src/autoria/porta-confere-forma.js`). Fica fora
     da enumeração para não mudar nada do que o núcleo serializa. */
  const facesDasPortas = new Map();
  for (const [id, porta] of st.portas) {
    const r = resolverOrigem(st, porta.de);
    if (r.erro) continue;
    /* a face que uma booleana corta fica com o id num pedaço só; os outros pedaços têm id novo e a origem não os cita. Para a
       conferência, a porta sai da face inteira, de modo que os pedaços (e os pedaços deles) entram junto, em ordem de criação */
    const doPorta = new Set(r.faces);
    for (const [pedaco, pai] of st.pedacosDe ?? []) if (doPorta.has(pai)) doPorta.add(pedaco);
    facesDasPortas.set(id, [...doPorta].filter((f) => st.F.has(f)));
  }
  const saida = { ...neutro, artefato: artefatoDaMalha(neutro), procedencia: procedenciaCanonica(st.procedencia) };
  Object.defineProperty(saida, 'facesDasPortas', { value: facesDasPortas, enumerable: false });
  /* avisos: o que um passo fez de diferente do pedido sem falhar (o raio que o `arredondarCostura` reduziu com `raioMinimo`). Fora da enumeração, como `facesDasPortas`: não entra na forma canônica. */
  Object.defineProperty(saida, 'avisos', { value: st.avisos, enumerable: false });
  /* frisos: a pegada e as pontas de cada friso varrido, para a conferência da moldura em volta de um vão. Fora da enumeração, como `avisos`. */
  /* origens: o registro de cada origem (`origemId` → lista de registros do passo), só para ler: as provas da costura da `unir` comparam o `arestas` registrado com a costura geométrica. Fora da enumeração, como `avisos`. */
  Object.defineProperty(saida, 'origens', { value: st.origens });
  Object.defineProperty(saida, 'frisos', { value: st.frisos ?? [], enumerable: false });
  /* chapas: a gaiola de cada passo `subdivisao`, para a conferência dos vãos achar as aberturas pela borda livre. Fora da enumeração, como `frisos`. */
  Object.defineProperty(saida, 'chapas', { value: st.chapas ?? [], enumerable: false });
  /* aberturas: a borda, a espessura e a limpeza de cada passo `aberturaPorContorno`, para a conferência dos vãos e as provas. Fora da enumeração, como `chapas`. */
  Object.defineProperty(saida, 'aberturas', { value: st.aberturas ?? [], enumerable: false });
  /* O MODO CONFERIDO DA MEMÓRIA (`OPCOES.memoriaConferida`): a execução que recomeçou de um estado guardado roda de novo inteira, sem
     memória, e as duas têm de dar a mesma impressão do neutro (`planejador/impressao-do-neutro.js`); a divergência é recusada. */
  if (memoria && OPCOES.memoriaConferida === true && inicio > 0) {
    const inteira = nucleo(PASSOS, PARAMS, TOPO, MATERIAIS, ESQUELETO, ALIASES, { ...OPCOES, memoria: null, memoriaConferida: false, aoLer: undefined, aoRastrear: undefined, leitura: undefined });
    const diferenca = divergenciaDaImpressao(saida, inteira);
    if (diferenca) {
      /* o ponto recusado sai da memória, e com ele todos os desta receita (`descartarTodos`): o estado envenenado pode ter vindo de um
         ponto anterior, que já gerou os seguintes; a memória que não sabe descartar a receita inteira descarta o recusado e os que esta
         execução guardou a partir dele */
      if (typeof memoria.descartarTodos === 'function') memoria.descartarTodos();
      else for (const chave of [chavesDoPrefixo[inicio - 1], ...guardadosNestaExecucao]) memoria.descartar?.(chave);
      throw new Error(`oficina: a execução que recomeçou do estado guardado depois do passo ${inicio - 1} divergiu da execução inteira: ${diferenca}`);
    }
  }
  return saida;
}

/* A COORDENADA DE IMAGEM (`face.uv`, por id de vértice) passa por toda operação que não troca os cantos da face; a que troca recusa aqui, no despacho,
   porque o lugar do canto novo na imagem ninguém disse. `retratarCoordenadas` guarda o que havia antes do passo, e só roda na peça que tem coordenada. */
function retratarCoordenadas(st) {
  const faces = new Set(st.F.keys()), com = new Set(), vertices = new Set();
  for (const [id, f] of st.F) if (f.uv) { com.add(id); for (const v of f.vs) vertices.add(v); }
  return { faces, com, vertices };
}
function conferirCoordenadas(st, op, antes) {
  const recusa = (id, motivo) => { throw new Error(`oficina: '${op}' perderia a coordenada de imagem: a face ${id} ${motivo}. Rode '${op}' antes do passo que cria as faces com coordenada, ou numa seleção que não as alcance`); };
  let nova = null;
  for (const [id, f] of st.F) {
    if (f.uv) {
      const sem = f.vs.find((v) => !Object.hasOwn(f.uv, v)); if (sem !== undefined) recusa(id, `ficou com o canto ${sem} sem lugar na imagem`);
      if (Object.keys(f.uv).length !== f.vs.length) f.uv = Object.fromEntries(f.vs.map((v) => [v, f.uv[v]]));
    } else if (antes.com.has(id)) recusa(id, 'saiu sem a que tinha');
    else if (!antes.faces.has(id)) { nova ??= id; if (f.vs.some((v) => antes.vertices.has(v))) recusa(id, 'é nova, encosta numa que tem coordenada e nasceu sem a dela'); }
  }
  if (nova !== null) for (const id of antes.com) if (!st.F.has(id)) recusa(id, `tinha coordenada e deu lugar a faces novas sem ela (a ${nova})`);
}

/* `extruda` em malha pesada: cada vértice novo herda o peso do vértice de onde saiu. A parede k do passo é [a, b, novoB, novoA]. */
function herdarPesosDaExtrusao(st, i) {
  const b = baseDoPasso(i);
  for (let k = 0; st.F.has(b + k); k++) {
    const vs = st.F.get(b + k).vs;
    const pesos = st.pesos.get(vs[0]);
    if (pesos) st.pesos.set(vs[3], new Map(pesos));
  }
}

/* Malha com ESQUELETO e pesos: todo vértice de face precisa de algum peso positivo, ou a parte sem peso fica parada no
   repouso enquanto o resto anda. Sem esqueleto ou sem nenhum `pesar`, nada é conferido. */
function recusarVerticeSemPeso(st) {
  if (!st.esqueleto || !st.pesos.size) return;
  const usados = new Set();
  for (const f of st.F.values()) for (const v of f.vs) usados.add(v);
  const sem = [...usados].filter((v) => ![...(st.pesos.get(v)?.values() ?? [])].some((w) => w > 0)).sort((x, y) => x - y);
  if (!sem.length) return;
  /* o id posicional diz o passo que criou o vértice */
  const passos = new Set(sem.map((v) => (v < BASE_ESTENDIDA ? Math.floor(v / BLOCO) : Math.floor((v - BASE_ESTENDIDA) / FAIXA_ESTENDIDA))));
  const criadores = [...passos].sort((x, y) => x - y).map((i) => `passo ${i} (${st.passos[i]?.[0]})`).join(', ');
  throw new Error(`oficina: ${sem.length} de ${usados.size} vértices da malha com ESQUELETO ficaram sem peso (ex.: vértice ${sem[0]}), criados no ${criadores}; pese-os com 'pesar' depois desse passo`);
}

/* forma canônica e ORDENADA do neutro — a base de toda comparação (replay da
   bancada, testes de determinismo). Ids crescentes; posições e atributos
   explícitos. JSON dela ida-e-volta é idêntico bit-a-bit quando o objeto é o
   mesmo. */
export function neutroCanonico(neutro) {
  const pesos = neutro.pesos;   // 14a: Map(vid -> Map(osso -> peso ACUMULADO)); ausente/vazio => nada muda
  return {
    /* V ganha uma CAUDA opcional (o peso do vértice) só quando ele TEM peso — o
       mesmo padrão do tinta/parte na F. Vértice sem peso => linha [id,x,y,z] de 4,
       BYTE-idêntica ao de antes (peças/testes de 1..13 e o toco não mudam de canon).
       O peso viaja na canon como pares [osso,peso] ORDENADOS por nome do osso
       (determinístico e independente da ordem do ESQUELETO); é o peso CRU acumulado
       (o efeito do replay das ops `pesar`), não o normalizado (isso é do adaptador). */
    V: [...neutro.V.entries()].sort((a, b) => a[0] - b[0]).map(([id, p]) => {
      const row = [id, p[0], p[1], p[2]];
      const pw = pesos && pesos.get(id);
      if (pw && pw.size) row.push([...pw.entries()].sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0)));
      return row;
    }),
    F: [...neutro.F.values()].sort((a, b) => a.id - b.id).map((f) => {
      /* liso com ângulo entra como o número no lugar do booleano; liso sem ângulo
         continua `true`, e a linha fica byte-idêntica à de antes. */
      const row = [f.id, f.vs.slice(), f.cor ?? null, f.material ?? null, typeof f.liso === 'number' ? f.liso : !!f.liso, !!f.solido];
      /* tinta (pincel macio, 11b): só entra quando a face TEM dab. Assim toda peça
         sem pincel livre (o passo 1..11a inteiro, incl. o toco) canoniza BYTE-idêntico
         ao de antes — a compat pra trás é inegociável. Forma fixa [a,b,cor,raio,dureza]
         por dab, na ordem de pintura, pra o JSON ir-e-voltar igual (determinismo). */
      if (f.tinta && f.tinta.length) row.push(f.tinta.map((t) => [t.a, t.b, t.cor ?? null, t.raio, t.dureza]));
      /* quebras de sombra (o vinco vivo da subdivisão, em que a sombra lisa se divide): só entram quando a face as tem,
         como objeto `{ quebras: [[a, b], ...] }`, tipo disjunto do tinta (array) e da parte (string); a face sem quebra
         canoniza byte-idêntica à de antes. */
      if (Array.isArray(f.quebras) && f.quebras.length) row.push({ quebras: f.quebras.map(([a, b]) => [a, b]) });
      /* coordenada de imagem: um [u, v] por canto, na ordem de `vs`, só na face que a tem, como objeto `{ uv: [...] }`. */
      if (f.uv) row.push({ uv: f.vs.map((v) => f.uv[v]?.slice() ?? null) });
      /* parte (13a): mesmo padrão do tinta — só anexa quando a face TEM parte. Face
         SEM parte => linha byte-idêntica ao de antes (peças/testes de 1..12b não mudam
         de canon). Vem DEPOIS do tinta (o outro opcional-de-cauda): tinta é array, parte
         é string — tipos disjuntos, sem ambiguidade. É f.parte (o nome) que entra na
         canon do replay; o pivô é metadado de animação, não muda a MALHA.
         `temNomeDeParte` é a MESMA pergunta que a guarda da op `parte` faz — o
         canon e a trava não podem discordar sobre o que conta como identidade. */
      if (temNomeDeParte(f.parte)) row.push(f.parte);
      return row;
    }),
    orfaos: neutro.orfaos.map((o) => ({ passo: o.passo, op: o.op, ref: o.ref ?? null, motivo: o.motivo })),
    merges: neutro.merges.map((m) => ({ de: m.de.slice(), para: m.para })),
  };
}
