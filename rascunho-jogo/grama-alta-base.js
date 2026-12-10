/* Gerador comum dos tufos de grama alta do jogo (rascunho fora dos gates). Cada tufo é uma peça solta com a origem na base, no chão, para o minijogo de cortar grama:
 * lâminas cônicas de três lados, inclinadas para fora e distribuídas em um círculo pequeno, de alturas diferentes, alternando grama e grama-clara.
 * A variação é determinística: o PRNG é semeado pela TABELA. Medidas em mm. */
const m = (mm) => mm / 1000;

function prng(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* lâminas: { x, z, h, r, inclina, azimute, cor } */
export function laminas(T) {
  const rnd = prng(T.semente);
  return Array.from({ length: T.laminas }, (_, i) => {
    const a = (2 * Math.PI * i) / T.laminas + (rnd() - 0.5) * 0.6;
    const rho = T.raio * Math.sqrt(0.15 + 0.85 * rnd());
    const centro = 1 - rho / T.raio; /* mais alta no meio do tufo */
    const h = T.h_min + (T.h_max - T.h_min) * (0.35 * rnd() + 0.65 * centro);
    return { x: Math.round(rho * Math.cos(a)), z: Math.round(rho * Math.sin(a)), h: Math.round(h), r: T.lamina_raio, inclina: Math.round(T.inclina_min + (T.inclina_max - T.inclina_min) * rnd()), azimute: a, cor: i % 3 === 2 ? 'grama-clara' : 'grama' };
  });
}

export function passosDeGrama(T) {
  const p = [];
  laminas(T).forEach((l, i) => {
    const id = i + 1;
    const sel = { origem: { op: 'lathe', id } };
    p.push(['lathe', { origemId: id, lados: 3, eixo: 'y', perfil: [[0, 0], [m(l.r), 0], [0, m(l.h)]], em: [0, 0, 0] }]);
    p.push(['rotaciona', { eixo: 'z', graus: -l.inclina, pivo: [0, 0, 0], sel }]);
    p.push(['rotaciona', { eixo: 'y', graus: Math.round((-l.azimute * 180) / Math.PI), pivo: [0, 0, 0], sel }]);
    p.push(['transladar', { d: [m(l.x), 0, m(l.z)], sel }]);
    p.push(['parte', { nome: l.cor === 'grama' ? 'laminas' : 'laminasclaras', sel }], ['material', { sel, usa: l.cor }], ['liso', { sel, angulo: 60 }]);
  });
  return p;
}

export const MATERIAIS_GRAMA = { grama: { tipo: 'liso', cor: '#73985A' }, 'grama-clara': { tipo: 'liso', cor: '#9DBB78' } };

export function receitaDeGrama({ nome, desc, TABELA, variante }) {
  return {
    meta: { nome, desc },
    PARAMS: TABELA,
    MATERIAIS: MATERIAIS_GRAMA,
    TOPO: { origem: 'base do tufo, no chão, no centro; y para cima', frenteDaPeca: '+z' },
    PLANO: {
      categoria: 'utensilios',
      objeto: `tufo de grama alta (${variante}), peça solta para o minijogo de cortar grama: ${TABELA.laminas} lâminas cônicas de três lados, de ${TABELA.h_min} a ${TABELA.h_max} mm`,
      referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
      escala: { medida: 'altura do tufo', milimetros: TABELA.h_max },
      partes: [
        { nome: 'laminas', forma: 'lâminas cônicas de três lados em grama, inclinadas para fora', tecnica: 'lathe' },
        { nome: 'laminasclaras', forma: 'uma lâmina em cada três em grama-clara', tecnica: 'lathe' },
      ],
      criteriosDeReprovacao: ['altura fora de 250 a 450 mm', 'origem fora da base', 'cor fora da paleta v2', 'abaixo de y = 0'],
    },
    contatos: [],
    get PASSOS() { return passosDeGrama(this.PARAMS); },
  };
}
