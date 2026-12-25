/* conferir-cena.js — as cinco conferências de uma cena de peças postas: funções puras que recebem a cena lida por `lerCena` e devolvem os
 * achados, cada um com a regra, as peças, a medida, o limite e a mensagem.
 *
 * Cada uma nasceu de um defeito que passava pela medida da peça sozinha e só aparecia na imagem do conjunto. A cena entra como caixas, e a
 * resposta é sobre caixas: a peça oca ou em L acusa o vazio dela. O contato exato entre malhas é da auditoria de interseções da montagem
 * (`src/autoria/auditar-intersecoes-montagem.js`). O que cada peça é não entra aqui: quem declara a cena diz os grupos e as regras. */
import { areaComum, eixosDaCamera, estaNaFrente, invasaoNaPegada, invasaoNoVolume, naTela, sobraNaPegada } from './geometria.js';
import { ErroCenaDeclarada, lerCena } from './ler-cena.js';

export const CONFERENCIAS = Object.freeze(['sobreposicao-na-tela', 'mesmo-plano', 'faixa-livre', 'apoio', 'peca-dentro-de-outra']);

const m = (v) => `${(Math.round(v * 1e6) / 1e6).toFixed(Math.abs(v) >= 0.001 || v === 0 ? 3 : 6)} m`;
const porCento = (v) => `${(v * 100).toFixed(1)} %`;
const achado = (regra, pecas, medida, limite, unidade, mensagem) => ({ regra, pecas: pecas.map((p) => p.id), medida, limite, unidade, mensagem: `${regra}: ${mensagem}` });
/* cada par uma vez: dentro de um grupo só, ou de um grupo para o outro */
function* pares(entre, com) {
  if (com === null) { for (let i = 0; i < entre.length; i += 1) for (let j = i + 1; j < entre.length; j += 1) yield [entre[i], entre[j]]; return; }
  const ordem = new Map(entre.map((p, i) => [p, i])); const deCom = new Set(com);
  for (const [i, a] of entre.entries()) for (const b of com) {
    if (a === b) continue;
    if (deCom.has(a) && ordem.get(b) < i) continue; /* os dois estão nas duas listas, e o par já saiu na outra ordem */
    yield [a, b];
  }
}

/** A peça que cobre outra na tela da câmera acima da fração permitida. A fração é da caixa projetada do alvo ou, com `fracaoDe: 'cobre'`, da caixa da
 *  peça que cobre. */
export function conferirTela({ tela, camera, tolerancias }) {
  if (tela.length === 0) return [];
  const eixos = eixosDaCamera(camera);
  return tela.flatMap((regra) => {
    const saida = [];
    for (const a of regra.cobre) for (const b of regra.alvos) {
      if (a === b) continue;
      const A = naTela(a.caixa, eixos); const B = naTela(b.caixa, eixos);
      const larg = Math.min(A.u[1], B.u[1]) - Math.max(A.u[0], B.u[0]); const alt = Math.min(A.v[1], B.v[1]) - Math.max(A.v[0], B.v[0]);
      if (!(larg > tolerancias.encosto && alt > tolerancias.encosto)) continue;
      if (!regra.qualquerOrdem && !estaNaFrente(a.caixa, b.caixa, eixos, tolerancias.encosto)) continue;
      const [de, T] = regra.fracaoDe === 'cobre' ? [a, A] : [b, B];
      const fracao = (larg * alt) / ((T.u[1] - T.u[0]) * (T.v[1] - T.v[0]));
      if (fracao > regra.fracaoMaxima) {
        saida.push(achado('sobreposicao-na-tela', [a, b], fracao, regra.fracaoMaxima, 'fração', `'${a.id}' ${regra.qualquerOrdem ? 'se sobrepõe a' : 'cobre'} '${b.id}' na tela da câmera em ${porCento(fracao)} da caixa de '${de.id}', e o limite de ${regra.nome} é ${porCento(regra.fracaoMaxima)}`));
      }
    }
    return saida;
  });
}

/** Dois pisos com área comum e o topo na mesma altura, que piscam na imagem. */
export function conferirMesmoPlano({ pecas, tolerancias }) {
  const saida = [];
  for (const [a, b] of pares(pecas.filter((p) => p.topoDoPiso !== null), null)) {
    const diferenca = Math.abs(a.topoDoPiso - b.topoDoPiso);
    if (diferenca >= tolerancias.mesmoPlano) continue;
    const area = areaComum(a.caixa, b.caixa);
    if (area > tolerancias.areaComum) saida.push(achado('mesmo-plano', [a, b], diferenca, tolerancias.mesmoPlano, 'm', `os pisos de '${a.id}' e '${b.id}' têm ${area.toFixed(3)} m² em comum e os topos a ${m(diferenca)} um do outro, e o mínimo é ${m(tolerancias.mesmoPlano)}`));
  }
  return saida;
}

/** A peça que entra numa faixa declarada livre. Sem `altura`, a faixa vale do chão ao teto. */
export function conferirFaixas({ faixas, tolerancias }) {
  return faixas.flatMap((faixa) => faixa.impede.flatMap((p) => {
    const entra = faixa.altura ? invasaoNoVolume(p.caixa, faixa.caixa) : invasaoNaPegada(p.caixa, faixa.caixa);
    return entra > tolerancias.encosto ? [achado('faixa-livre', [p], entra, tolerancias.encosto, 'm', `'${p.id}' entra ${m(entra)} na faixa livre '${faixa.nome}'`)] : [];
  }));
}

/** O apoio declarado que não acontece: a base fora da altura do apoio, ou a pegada para fora da peça que apoia. */
export function conferirApoios({ apoios, tolerancias }) {
  return apoios.flatMap(({ peca, sobre, altura }) => {
    const saida = []; const onde = sobre ? `'${sobre.id}'` : 'o plano declarado'; const pecas = sobre ? [peca, sobre] : [peca];
    const desvio = peca.caixa.y[0] - altura;
    if (Math.abs(desvio) > tolerancias.apoio) saida.push(achado('apoio', pecas, desvio, tolerancias.apoio, 'm', `'${peca.id}' não apoia sobre ${onde}: a base está em y ${m(peca.caixa.y[0])} e o apoio em y ${m(altura)}, ${m(Math.abs(desvio))} ${desvio > 0 ? 'acima' : 'abaixo'}, e a tolerância é ${m(tolerancias.apoio)}`));
    const sobra = sobre ? sobraNaPegada(peca.caixa, sobre.caixa) : -Infinity;
    if (sobra > tolerancias.encosto) saida.push(achado('apoio', pecas, sobra, tolerancias.encosto, 'm', `'${peca.id}' não apoia inteira sobre ${onde}: a pegada passa ${m(sobra)} para fora`));
    return saida;
  });
}

/** A peça dentro de outra. O par em `esperados` não é acusado. */
export function conferirCruzamentos({ cruzamentos, tolerancias }) {
  return cruzamentos.flatMap((regra) => {
    const saida = [];
    const espera = (a, b) => regra.esperados.some((e) => e.combina(a, b));
    if (regra.acusa === 'conter') {
      for (const a of regra.entre) for (const b of regra.com) {
        if (a === b || espera(a, b)) continue;
        const naAltura = regra.vista === 'pegada' ? -Infinity : Math.max(b.caixa.y[0] - a.caixa.y[0], a.caixa.y[1] - b.caixa.y[1]);
        const sobra = Math.max(sobraNaPegada(a.caixa, b.caixa), naAltura);
        if (sobra <= tolerancias.encosto) saida.push(achado('peca-dentro-de-outra', [a, b], Math.max(0, -sobra), tolerancias.encosto, 'm', `'${a.id}' está inteira dentro de '${b.id}'${regra.vista === 'pegada' ? ' na pegada' : ''}, a ${m(Math.max(0, -sobra))} do lado mais próximo (${regra.nome})`));
      }
      return saida;
    }
    for (const [a, b] of pares(regra.entre, regra.com)) {
      const entra = regra.vista === 'pegada' ? invasaoNaPegada(a.caixa, b.caixa) : invasaoNoVolume(a.caixa, b.caixa);
      if (entra > tolerancias.encosto && !espera(a, b)) saida.push(achado('peca-dentro-de-outra', [a, b], entra, tolerancias.encosto, 'm', `'${a.id}' entra ${m(entra)} em '${b.id}'${regra.vista === 'pegada' ? ' na pegada' : ''} (${regra.nome})`));
    }
    return saida;
  });
}

/** Lê a cena e roda as cinco. `conferidas` conta o que cada uma mediu, e zero quer dizer que a cena não declarou nada para ela; a cena sem regra nenhuma é recusada. */
export function conferirCena(dado, opcoes) {
  const cena = lerCena(dado, opcoes);
  const conferidas = {
    'sobreposicao-na-tela': cena.tela.length, 'mesmo-plano': cena.pecas.filter((p) => p.topoDoPiso !== null).length,
    'faixa-livre': cena.faixas.length, apoio: cena.apoios.length, 'peca-dentro-de-outra': cena.cruzamentos.length,
  };
  if (Object.entries(conferidas).every(([regra, n]) => n < (regra === 'mesmo-plano' ? 2 : 1))) {
    throw new ErroCenaDeclarada("cena declarada: nenhuma conferência foi declarada, e nada seria medido. Conserto: declare 'tela', 'faixas', 'apoios' ou 'cruzamentos', ou 'topoDoPiso' em duas peças.");
  }
  const achados = [...conferirTela(cena), ...conferirMesmoPlano(cena), ...conferirFaixas(cena), ...conferirApoios(cena), ...conferirCruzamentos(cena)];
  return { pecas: cena.pecas.length, conferidas, achados, aprovada: achados.length === 0 };
}
