/* conferencia.js — a ficha conferida inteira: as malhas de todas as versões (fechadas, sem cruzar em repouso, com o rosto no lugar), a mão de dedos da de perto e, nas contínuas, o peso
   solto, a forma no repouso ao longo do osso, a junta sem peso dividido e o ponto que salta, uma vez, e os pisos de volume, seção e cintura, o esticão do pescoço e a dobra e a largura ao longo do osso nas poses extremas e em cada quadro dos clipes dados, e nestes também, com `manga`, a largura da manga. A junta dura dos dois lados vai com a manga. A manga é cobrada das fichas salvas; o piso foi medido nelas, e largura sorteada ainda cai nele. Quem chama resolve os clipes: `guardar` e `conferir`
   dão todos os do corpo na biblioteca. O que se atravessa nos clipes não é recusa da ficha; `npm run corpo -- medir` o informa. */
import { donoDe, ehAcessorio } from './musculos.js';
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { VERSOES, malhaDaFicha } from './ficha.js';
import { TETOS } from '../../../modulos/pacote-gltf/src/perfis.js';
import { cinematicaDireta } from '../../../modulos/movimento/src/cinematica.js';
import { abaixoDaManga, abaixoDoPiso, acimaDoEsticao, recusasDaDivisao, recusasDoOsso, recusasDoPeso, recusasDoRepouso, recusasDoSaliente } from './limites.js';
import { comprimentosDaMalha, juntasSemDivisao, medirComprimentos, medirRepouso, pesoSolto, pioresDoOsso, pontoSaliente } from './medidas-do-osso.js';
import { recusasDaMao } from './medidas-da-mao.js';
import { conferirPele, juntasDaMalha, larguraDaManga, lerClipeDoCorpo, mangaDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

export const QUADROS_POR_SEGUNDO = 30;

/** O pior instante de cada junta e de cada osso num clipe, o maior esticão do pescoço e a manga mais fina de cada braço. `cruzaACada` mede também o que se atravessa, de tantos em tantos quadros, e `visitar(medida, t)` recebe cada um. */
export function medirNoClipe(malha, prep, clipe, juntas, { cruzaACada = 0, visitar, manga: cobraManga = false } = {}) {
  const leitor = lerClipeDoCorpo(prep, clipe), n = Math.ceil(clipe.duracao * QUADROS_POR_SEGUNDO), pior = new Map(), manga = cobraManga ? mangaDaMalha(malha, prep) : null, mangas = new Map(), comprimentos = comprimentosDaMalha(malha, prep.esqueleto), ossos = new Map(); let virados = 0, esticao = 1, quando = 0;
  for (let i = 0; i <= n; i += 1) {
    const t = (clipe.duracao * i) / n, postura = leitor.postura(t), r = medirPostura(malha, prep, postura, juntas, { cruzamento: cruzaACada > 0 && i % cruzaACada === 0 }); virados = Math.max(virados, r.virados.length); if (r.esticao > esticao) [esticao, quando] = [r.esticao, t];
    for (const j of r.juntas) {
      if (!pior.has(j.osso)) pior.set(j.osso, { osso: j.osso, graus: 0, volume: null, secao: null, cintura: null, em: {} });
      const p = pior.get(j.osso); p.graus = Math.max(p.graus, j.graus); for (const k of ['volume', 'secao', 'cintura']) if (j[k] !== null && (p[k] === null || j[k] < p[k])) { p[k] = j[k]; p.em[k] = t; }
    }
    if (manga) for (const [lado, largura] of Object.entries(larguraDaManga(manga, prep, postura, r.vertices))) { const osso = `braco.${lado}`; if (!mangas.has(osso) || largura < mangas.get(osso).largura) mangas.set(osso, { osso, largura, em: t }); }
    pioresDoOsso(ossos, medirComprimentos(comprimentos, prep, postura, r.vertices), t);
    visitar?.(r, t);
  }
  const l = [...pior.values()], m = [...mangas.values()], o = [...ossos.values()];
  return { virados, esticao, juntas: l, manga: m, ossos: o, recusas: [...abaixoDoPiso(clipe.id, l), ...acimaDoEsticao(clipe.id, esticao, quando), ...abaixoDaManga(clipe.id, m), ...recusasDoOsso(clipe.id, o)] };
}

/** As recusas de uma malha contínua: o repouso, uma vez, as poses extremas e os clipes dados. A de perto é a que tem dedos. */
export function conferirMalha(malha, prep, { perto, clipes = [], manga = false }) {
  const { parada, porClipe } = medirMalha(malha, prep, { perto, clipes, manga });
  return [...parada, ...porClipe.flatMap((c) => c.recusas)];
}
/* as recusas da forma parada e das poses, o que cada clipe mediu e as juntas que giraram em cada pose. `medidos`, por id de clipe, poupa medir o que já se mediu com os mesmos pedidos */
function medirMalha(malha, prep, { perto, clipes, manga, medidos = new Map() }) {
  const nasJuntas = [];
  const juntas = juntasDaMalha(malha, prep.esqueleto), comprimentos = comprimentosDaMalha(malha, prep.esqueleto);
  const nasPoses = POSES_EXTREMAS.flatMap((p) => {
    const postura = posturaDosGiros(prep, p.giros), m = medirPostura(malha, prep, postura, juntas, { cruzamento: false }); nasJuntas.push(...m.juntas);
    return [...abaixoDoPiso(p.id, m.juntas), ...acimaDoEsticao(p.id, m.esticao), ...recusasDoOsso(p.id, pioresDoOsso(new Map(), medirComprimentos(comprimentos, prep, postura, m.vertices)).values())];
  });
  const parada = [...recusasDaMao(malha, { perto }), ...recusasDoPeso(pesoSolto(malha, prep.esqueleto)), ...recusasDoRepouso(medirRepouso(comprimentos)), ...recusasDaDivisao(juntasSemDivisao(malha, prep.esqueleto), { doisLados: manga }), ...recusasDoSaliente(pontoSaliente(malha, prep.esqueleto)), ...nasPoses];
  const porClipe = clipes.map((c) => ({ ...(medidos.get(c.id) ?? medirNoClipe(malha, prep, c, juntas, { manga })), clipe: c }));
  return { parada, porClipe, juntas, aoLongo: comprimentos.map((o) => o.osso), giradas: [...nasJuntas, ...porClipe.flatMap((c) => c.juntas)] };
}

/* ---- a conferência completa: `medir`, `guardar` e `conferir` ---- */
/* os tetos de tamanho são os do pacote da web, o mais justo em que o corpo comum vai: triângulos de perto e de longe e ossos por ponto */
export const TETOS_DO_CORPO = TETOS.web;
/** Os triângulos e os ossos por ponto de uma versão, com a recusa do que passa do teto. */
export function medirTamanho({ faces, pesos }, detalhe, tetos = TETOS_DO_CORPO) {
  const triangulos = faces.length, ossos = pesos.reduce((m, p) => Math.max(m, p.size), 0), demais = pesos.filter((p) => p.size > tetos.ossosPorVertice).length;
  return { triangulos, ossos, recusas: [...(triangulos > tetos.triangulos[detalhe] ? [`${triangulos} triângulos, acima de ${tetos.triangulos[detalhe]}`] : []), ...(demais ? [`${demais} pontos com até ${ossos} ossos, acima de ${tetos.ossosPorVertice} por ponto`] : [])] };
}
/* o clipe que começa em pé e acaba com o corpo inteiro abaixo da metade da altura de repouso é uma queda: a geometria o diz, sem nome na lista; engatinhar, que já começa baixo, não é */
export function acabaNoChao(prep, clipe) {
  const alto = (postura) => Math.max(...cinematicaDireta(prep, postura).posicoes.map((p) => p[1]));
  const lido = lerClipeDoCorpo(prep, clipe), meia = alto(posturaDosGiros(prep, {})) / 2;
  return alto(lido.postura(0)) >= meia && alto(lido.postura(clipe.duracao)) < meia;
}
/* de cada osso do esqueleto: a junta foi medida, em parte ou não, e por quê; `semAoLongo` são os ossos sem a dobra e a largura ao longo do comprimento */
function cobrirJuntas(prep, juntas, giradas, aoLongo) {
  const medidas = [], parciais = [], naoMedidas = [];
  for (const o of prep.esqueleto.ossos) {
    const dele = giradas.filter((j) => j.osso === o.nome);
    const motivo = ehAcessorio(o) ? `é osso ${o.musculo ? 'de músculo' : 'auxiliar'}, contado em ${donoDe(o)}` : o.pai === null ? 'é a raiz, sem osso pai' : !juntas.some((j) => j.osso === o.nome) ? 'não tem anel com ponto que pese nele, ou não tem face perto do pivô' : !dele.length ? 'não gira mais de 1 grau em nenhuma pose nem movimento' : null;
    if (motivo) { naoMedidas.push([o.nome, motivo]); continue; }
    medidas.push(o.nome); const faltam = ['secao', 'cintura'].filter((k) => dele.every((j) => j[k] === null)); if (faltam.length) parciais.push([o.nome, `sem ${faltam.map((k) => (k === 'secao' ? 'seção' : k)).join(' nem ')}: não há anel perto`]);
  }
  return { medidas, parciais, naoMedidas, semAoLongo: prep.esqueleto.ossos.filter((o) => !ehAcessorio(o) && !aoLongo.includes(o.nome)).map((o) => o.nome) };
}
/**
 * A conferência completa de um conjunto de versões `{ nome, detalhe, rigida?, malha | erro }`: o tamanho de todas e, nas contínuas, a forma parada, as poses e os
 * `clipes`, com a manga. As quedas, que `acabaNoChao` reconhece, saem em `aParte` e não são recusa. `pele` confere também a malha que não veio do gerador.
 * `medidos` é `{ versão: resultado de medirClipes }`, com a manga. Devolve `{ versoes, clipes, quedas }`.
 */
export function conferirVersoes(versoes, prep, { clipes = [], manga = true, pele = false, medidos = {} } = {}) {
  const quedas = new Set(clipes.filter((c) => acabaNoChao(prep, c)).map((c) => c.id));
  const feitas = versoes.map(({ nome, detalhe, rigida = false, malha, erro }) => {
    if (erro) return { nome, rigida, recusas: [erro], aParte: [] };
    const { triangulos, ossos, recusas } = medirTamanho(malha, detalhe);
    if (pele) try { conferirPele(malha, prep.esqueleto, { encaixes: rigida }); } catch (e) { recusas.push(e.message); }
    if (rigida) return { nome, rigida, triangulos, ossos, recusas, aParte: [] };
    const m = medirMalha(malha, prep, { perto: detalhe !== 'longe', clipes, manga, medidos: new Map((medidos[nome] ?? []).map((c) => [c.clipe, c])) });
    const doClipe = (queda) => m.porClipe.filter((c) => quedas.has(c.clipe.id) === queda).flatMap((c) => c.recusas);
    return { nome, rigida, triangulos, ossos, recusas: [...recusas, ...m.parada, ...doClipe(false)], aParte: doClipe(true), juntas: cobrirJuntas(prep, m.juntas, m.giradas, m.aoLongo) };
  });
  return { versoes: feitas, clipes: clipes.map((c) => c.id), quedas: [...quedas] };
}
/** As versões de uma ficha, no formato de `conferirVersoes`. */
export const versoesDaFicha = (ficha, extra = {}) => Object.entries(VERSOES).map(([nome, opcoes]) => {
  const v = { nome, detalhe: opcoes.detalhe ?? 'perto', rigida: opcoes.nivel === 0 };
  try { return { ...v, malha: malhaDaFicha(ficha, { ...opcoes, ...extra }) }; } catch (e) { return { ...v, erro: e.message }; }
});

/** As recusas da ficha, uma por linha; vazio é que ela serve. `clipes` são os já resolvidos (`modelar.clipe@1`). */
export function conferirFicha(ficha, { clipes = [], manga = false } = {}) {
  const prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
  return Object.entries(VERSOES).flatMap(([versao, opcoes]) => {
    let malha; try { malha = malhaDaFicha(ficha, opcoes); } catch (e) { return [`${versao}: ${e.message}`]; }
    /* a em partes não deforma: cada peça gira inteira */
    if (opcoes.nivel === 0) return [];
    return conferirMalha(malha, prep, { perto: opcoes.detalhe !== 'longe', clipes, manga }).map((q) => `${versao}: ${q}`);
  });
}
