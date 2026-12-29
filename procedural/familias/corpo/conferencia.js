/* conferencia.js — a ficha conferida inteira: as malhas de todas as versões (fechadas, sem cruzar em repouso, com o rosto no lugar), a mão de dedos da de perto e, nas contínuas, o peso
   solto e a forma no repouso ao longo do osso, uma vez, e os pisos de volume, seção e cintura, o esticão do pescoço e a dobra e a largura ao longo do osso nas poses extremas e em cada quadro dos clipes dados, e nestes também, com `manga`, a largura da manga. A manga é cobrada das fichas salvas; o piso foi medido nelas, e largura sorteada ainda cai nele. Quem chama resolve os clipes: `guardar` e `conferir`
   dão os treze do zumbi. O que se atravessa nos clipes não é recusa da ficha; `npm run corpo -- medir` o informa. */
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { VERSOES, malhaDaFicha } from './ficha.js';
import { abaixoDaManga, abaixoDoPiso, acimaDoEsticao, recusasDoOsso, recusasDoPeso, recusasDoRepouso } from './limites.js';
import { comprimentosDaMalha, medirComprimentos, medirRepouso, pesoSolto, pioresDoOsso } from './medidas-do-osso.js';
import { recusasDaMao } from './medidas-da-mao.js';
import { juntasDaMalha, larguraDaManga, lerClipeDoCorpo, mangaDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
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
  const juntas = juntasDaMalha(malha, prep.esqueleto), comprimentos = comprimentosDaMalha(malha, prep.esqueleto);
  const nasPoses = POSES_EXTREMAS.flatMap((p) => {
    const postura = posturaDosGiros(prep, p.giros), m = medirPostura(malha, prep, postura, juntas, { cruzamento: false });
    return [...abaixoDoPiso(p.id, m.juntas), ...acimaDoEsticao(p.id, m.esticao), ...recusasDoOsso(p.id, pioresDoOsso(new Map(), medirComprimentos(comprimentos, prep, postura, m.vertices)).values())];
  });
  return [...recusasDaMao(malha, { perto }), ...recusasDoPeso(pesoSolto(malha, prep.esqueleto)), ...recusasDoRepouso(medirRepouso(comprimentos)), ...nasPoses, ...clipes.flatMap((c) => medirNoClipe(malha, prep, c, juntas, { manga }).recusas)];
}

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
