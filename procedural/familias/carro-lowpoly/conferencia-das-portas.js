/* conferencia-das-portas.js — o curso das portas do carro realista, medido nos corpos fechados de `carroRealistaDe`: cada porta gira em torno do eixo
   dela, com o vidro, a maçaneta, o retrovisor e o olhal das dobradiças, e em cada ângulo se mede o volume que ela divide com o que fica parado e com a
   porta vizinha. As duas portas de um lado passam por todas as combinações dos ângulos. O passo é fino perto do fechado, onde a fresta é de milímetros.

   Mede também a largura da fresta de cada porta fechada, o ponto mais apertado do curso, que não desce de `FOLGA_NO_CURSO`, com as dobradiças de fora,
   porque o pino fica no furo do olhal, e se cada porta é uma peça só, com um vão, o da janela.
   Medidas em mm e graus. */
import { LIMITES } from './conferencia-do-realista.js';
import { normal } from './realista-campo.js';
import { CURSO_DA_PORTA, LARGURA_DA_FRESTA, PORTAS_DO_REALISTA, eixoDaPorta, girarCorpo } from './realista-portas.js';
import { caixa, naOficina, solido, unir } from './realista-solidos.js';

/** Os ângulos da conferência: a cada meio grau até 3, e dali em passos que crescem até o fim do curso. */
export const ANGULOS_DO_CURSO = Object.freeze([0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 13, 16, 20, 25, 30, 36, 42, 48, 54, 61, CURSO_DA_PORTA]);
/** A menor folga, em mm, entre a porta em movimento e o que fica em volta dela. */
export const FOLGA_NO_CURSO = 0.9;
/* até onde se procura o vizinho */
const PERTO = 30;
const DAS_DUAS = Object.freeze([0, 1, 2, 4, 7, 11, 16, 22, 30, 39, 48, 58, CURSO_DA_PORTA]);

const cruzam = (a, b) => {
  const comum = a.comum(b);
  if (comum.volume() <= LIMITES.ruido) return null;
  const piores = comum.pedacos().map((q) => ({ volume: q.volume(), grossura: (2 * q.volume()) / q.m.surfaceArea(), em: q.caixa() })).filter((q) => q.volume > LIMITES.ruido && q.grossura > LIMITES.cruzada).sort((p, q) => q.volume - p.volume);
  return piores[0] ?? null;
};
const texto = ({ volume, grossura, em }) => `${Math.round(volume)} mm³ de ${grossura.toFixed(2)} mm perto de (${[0, 1, 2].map((k) => Math.round((em.min[k] + em.max[k]) / 2)).join(', ')})`;

/* a largura da fresta em volta de uma porta fechada, do meio dela à porta mais do meio ao que há do outro lado. Cada parede se mede onde ela é reta: a da porta
   a 2,2 mm da chapa, na virada, antes da borracha recuada, e a da carroceria e a da coluna a 10 */
export function largurasDaFresta(corpos, nome, linha, f) {
  const deLata = corpos.filter((c) => c.parte === 'carroceria' || (['portas', 'colunas'].includes(c.parte) && c.nome.endsWith('Esq') && !c.nome.startsWith('fita'))).map((c) => ({ dela: c.porta === `${nome}Esq`, funda: c.parte === 'portas' ? 2.2 : 10, m: solido(c, { material: c.parte }).m }));
  /* onde as duas portas e a carroceria se encontram a fresta é um largo de três bocas */
  const [ys, zs] = [1, 2].map((k) => linha.map((p) => p[k]));
  const zMeio = nome === 'dianteira' ? Math.min(...zs) : Math.max(...zs);
  const noLargo = (p) => Math.abs(p[2] - zMeio) < 30 && (p[1] < Math.min(...ys) + 60 || p[1] > Math.max(...ys) - 60);
  return linha.filter((p, i) => i % 7 === 0 && !noLargo(p)).map((p) => {
    const n = normal(f, p);
    const gotaA = (funda) => { const [x, y, z] = p.map((v, k) => v - funda * n[k]); return caixa([x - 0.05, x + 0.05], [y - 0.05, y + 0.05], [z - 0.05, z + 0.05], { material: 'lataria' }).m; };
    const gotas = { 2.2: gotaA(2.2), 10: gotaA(10) };
    const ate = (dela) => Math.min(...deLata.filter((c) => c.dela === dela).map((c) => c.m.minGap(gotas[c.funda], 30)));
    return { largura: ate(true) + ate(false) + 0.1, em: p };
  });
}

/** Confere o curso e devolve `{ medidas, defeitos }`. `eixos` troca as dobradiças, para provar que a errada reprova; `portas`, as que se conferem. */
export const conferirPortas = (carro, { eixos = carro.eixos, portas = PORTAS_DO_REALISTA } = {}) => naOficina(() => {
  const corpos = carro.fechados ?? carro.corpos;
  const defeitos = [];
  /* cada porta é uma peça só, com um vão, o da janela: outro furo vara a chapa, e outro pedaço ficou solto ou preso por dentro */
  for (const c of corpos.filter((q) => q.parte === 'portas' && portas.includes(q.porta))) {
    /* o de menos de um milésimo de mm³ é arredondamento da leitura: na malha ele está preso à porta */
    const pedacos = solido(c, { material: c.parte }).pedacos().filter((q) => Math.abs(q.volume()) > 0.001);
    const furos = pedacos.reduce((n, q) => n + q.m.genus(), 0);
    if (pedacos.length !== 1 || furos !== 1) defeitos.push(`porta: ${c.nome} tem ${pedacos.length} pedaço(s) e ${furos} furo(s), e devia ter um de cada`);
  }
  const medidas = { livre: {} };
  const daPorta = (porta, g, servem = () => true) => unir(corpos.filter((c) => c.porta === porta && servem(c)).map((c) => solido(girarCorpo(c, eixoDaPorta(eixos, porta), g), { material: c.parte })));
  const parado = corpos.filter((c) => !c.porta);
  const juntar = (lista) => (lista.length ? unir(lista.map((c) => solido(c, { material: c.parte }))) : null);
  const semDobradica = (c) => c.parte !== 'dobradicas';
  const aCasca = juntar(parado.filter(semDobradica));
  const asFixas = juntar(parado.filter((c) => !semDobradica(c)));
  const guardadas = new Map();
  const noAngulo = (porta, g) => { const chave = `${porta} ${g}`; if (!guardadas.has(chave)) guardadas.set(chave, daPorta(porta, g)); return guardadas.get(chave); };
  /* a caixa por onde a porta passa, com a distância que se procura: a carroceria fora dela não muda medida nenhuma */
  const emVolta = (solidos) => {
    const caixas = solidos.map((q) => q.caixa());
    const de = [0, 1, 2].map((k) => Math.min(...caixas.map((c) => c.min[k])) - PERTO - 1);
    const ate = [0, 1, 2].map((k) => Math.max(...caixas.map((c) => c.max[k])) + PERTO + 1);
    return caixa(...[0, 1, 2].map((k) => [de[k], ate[k]]), { material: 'carroceria' });
  };
  /* duas peças que não encostam só dividem volume quando uma está inteira dentro da outra: basta um ponto de cada uma */
  const pontos = (lista) => unir(lista.map((c) => caixa(...[0, 1, 2].map((k) => [c.vertices[0][k] - 0.05, c.vertices[0][k] + 0.05]), { material: c.parte })));
  const dela = (porta, g) => corpos.filter((c) => c.porta === porta && semDobradica(c)).map((c) => girarCorpo({ ...c, vertices: [c.vertices[0]] }, eixoDaPorta(eixos, porta), g));
  const daCasca = pontos(parado.filter(semDobradica));
  const dentro = (a, osDeA, b, osDeB) => osDeA.comum(b).volume() > 0 || osDeB.comum(a).volume() > 0;
  const apertada = (quem, { folga, graus }) => { if (folga < FOLGA_NO_CURSO) defeitos.push(`folga: ${quem} chega a ${folga.toFixed(2)} mm, a ${[graus].flat().join(' e ')} graus, e o mínimo é ${FOLGA_NO_CURSO}`); };
  for (const porta of portas) {
    let livre = { folga: Infinity };
    const [asSuas, moveis] = [semDobradica, (c) => !semDobradica(c)].map((servem) => (corpos.some((c) => c.porta === porta && servem(c)) ? ANGULOS_DO_CURSO.map((g) => daPorta(porta, g, servem)) : null));
    const casca = aCasca.comum(emVolta([...asSuas, ...(moveis ?? [])]));
    ANGULOS_DO_CURSO.forEach((g, i) => {
      const folga = asSuas[i].m.minGap(casca.m, PERTO);
      /* o que não encosta não se atravessa, e a conta do volume, que é a cara, fica para as dobradiças e para quem encosta */
      const pares = [...(folga > 0 && !dentro(asSuas[i], pontos(dela(porta, g)), casca, daCasca) ? [] : [[asSuas[i], casca]]), ...(asFixas ? [[asSuas[i], asFixas]] : []), ...(moveis ? [[moveis[i], casca], ...(asFixas ? [[moveis[i], asFixas]] : [])] : [])];
      const [mal] = pares.map(([a, b]) => cruzam(a, b)).filter(Boolean).sort((p, q) => q.volume - p.volume);
      if (mal) defeitos.push(`curso: a porta ${porta} a ${g} graus atravessa a carroceria, ${texto(mal)}`);
      if (folga < livre.folga) livre = { folga, graus: g };
    });
    medidas.livre[porta] = livre;
    apertada(`a porta ${porta}`, livre);
  }
  for (const lado of ['Esq', 'Dir']) {
    const [frente, tras] = [`dianteira${lado}`, `traseira${lado}`];
    if (!portas.includes(frente) || !portas.includes(tras)) continue;
    let perto = { folga: Infinity };
    for (const a of DAS_DUAS) for (const b of DAS_DUAS) {
      const folga = noAngulo(frente, a).m.minGap(noAngulo(tras, b).m, PERTO);
      const mal = folga > 0 && !dentro(noAngulo(frente, a), pontos(dela(frente, a)), noAngulo(tras, b), pontos(dela(tras, b))) ? null : cruzam(noAngulo(frente, a), noAngulo(tras, b));
      if (mal) defeitos.push(`curso: as portas ${frente} a ${a} graus e ${tras} a ${b} graus se atravessam, ${texto(mal)}`);
      if (folga < perto.folga) perto = { folga, graus: [a, b] };
    }
    medidas.livre[`entre as portas ${lado}`] = perto;
    apertada(`entre as portas ${frente} e ${tras}, a folga`, perto);
  }
  medidas.fresta = Object.fromEntries(Object.entries(carro.linhasDasPortas).filter(([nome]) => portas.includes(`${nome}Esq`)).map(([nome, linha]) => {
    const larguras = largurasDaFresta(corpos, nome, linha, carro.campo.carro);
    larguras.sort((p, q) => p.largura - q.largura);
    const [a, b] = [larguras[0].largura, larguras.at(-1).largura];
    if (Math.abs(a - LARGURA_DA_FRESTA) > LIMITES.fresta || Math.abs(b - LARGURA_DA_FRESTA) > LIMITES.fresta) defeitos.push(`fresta: a da porta ${nome} vai de ${a.toFixed(2)} a ${b.toFixed(2)} mm, a mais larga perto de (${larguras.at(-1).em.map(Math.round).join(', ')}), e o pedido é ${LARGURA_DA_FRESTA}`);
    return [nome, [a, b]];
  }));
  return { medidas, defeitos };
});
