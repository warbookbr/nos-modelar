/* conferencia.js — a ficha conferida inteira: as malhas de todas as versões (fechadas, sem cruzar em repouso, com o rosto no lugar), a mão de dedos da de perto e, nas contínuas, os pisos
   de volume, seção e cintura e o esticão do pescoço nas poses extremas e em cada quadro dos clipes dados, e nestes também, com `manga`, a largura da manga. A manga é cobrada das fichas salvas; o piso foi medido nelas, e largura sorteada ainda cai nele. Quem chama resolve os clipes: `guardar` e `conferir`
   dão os treze do zumbi. O que se atravessa nos clipes não é recusa da ficha; `npm run corpo -- medir` o informa. */
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { VERSOES, malhaDaFicha } from './ficha.js';
import { abaixoDaManga, abaixoDoPiso, acimaDoEsticao } from './limites.js';
import { recusasDaMao } from './medidas-da-mao.js';
import { juntasDaMalha, larguraDaManga, lerClipeDoCorpo, mangaDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

export const QUADROS_POR_SEGUNDO = 30;

/** O pior instante de cada junta num clipe, o maior esticão do pescoço e a manga mais fina de cada braço. `cruzaACada` mede também o que se atravessa, de tantos em tantos quadros, e `visitar(medida, t)` recebe cada um. */
export function medirNoClipe(malha, prep, clipe, juntas, { cruzaACada = 0, visitar, manga: cobraManga = false } = {}) {
  const leitor = lerClipeDoCorpo(prep, clipe), n = Math.ceil(clipe.duracao * QUADROS_POR_SEGUNDO), pior = new Map(), manga = cobraManga ? mangaDaMalha(malha, prep) : null, mangas = new Map(); let virados = 0, esticao = 1, quando = 0;
  for (let i = 0; i <= n; i += 1) {
    const t = (clipe.duracao * i) / n, r = medirPostura(malha, prep, leitor.postura(t), juntas, { cruzamento: cruzaACada > 0 && i % cruzaACada === 0 }); virados = Math.max(virados, r.virados.length); if (r.esticao > esticao) [esticao, quando] = [r.esticao, t];
    for (const j of r.juntas) {
      if (!pior.has(j.osso)) pior.set(j.osso, { osso: j.osso, graus: 0, volume: null, secao: null, cintura: null, em: {} });
      const p = pior.get(j.osso); p.graus = Math.max(p.graus, j.graus); for (const k of ['volume', 'secao', 'cintura']) if (j[k] !== null && (p[k] === null || j[k] < p[k])) { p[k] = j[k]; p.em[k] = t; }
    }
    if (manga) for (const [lado, largura] of Object.entries(larguraDaManga(manga, prep, leitor.postura(t), r.vertices))) { const osso = `braco.${lado}`; if (!mangas.has(osso) || largura < mangas.get(osso).largura) mangas.set(osso, { osso, largura, em: t }); }
    visitar?.(r, t);
  }
  const l = [...pior.values()], m = [...mangas.values()]; return { virados, esticao, juntas: l, manga: m, recusas: [...abaixoDoPiso(clipe.id, l), ...acimaDoEsticao(clipe.id, esticao, quando), ...abaixoDaManga(clipe.id, m)] };
}

/** As recusas da ficha, uma por linha; vazio é que ela serve. `clipes` são os já resolvidos (`modelar.clipe@1`). */
export function conferirFicha(ficha, { clipes = [], manga = false } = {}) {
  const prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
  return Object.entries(VERSOES).flatMap(([versao, opcoes]) => {
    let malha; try { malha = malhaDaFicha(ficha, opcoes); } catch (e) { return [`${versao}: ${e.message}`]; }
    /* a em partes não deforma: cada peça gira inteira */
    if (opcoes.nivel === 0) return [];
    const juntas = juntasDaMalha(malha, ESQUELETO_DO_CORPO);
    const nasPoses = POSES_EXTREMAS.flatMap((p) => { const m = medirPostura(malha, prep, posturaDosGiros(prep, p.giros), juntas, { cruzamento: false }); return [...abaixoDoPiso(p.id, m.juntas), ...acimaDoEsticao(p.id, m.esticao)]; });
    return [...recusasDaMao(malha, { perto: opcoes.detalhe !== 'longe' }), ...nasPoses, ...clipes.flatMap((c) => medirNoClipe(malha, prep, c, juntas, { manga }).recusas)].map((q) => `${versao}: ${q}`);
  });
}
