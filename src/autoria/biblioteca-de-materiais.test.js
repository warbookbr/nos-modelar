/* biblioteca-de-materiais.test.js — as bases nomeadas, a origem dos campos e a adoção na peça de prova sem mudar a cena. */
import { describe, expect, it } from 'vitest';
import { BIBLIOTECA_DE_MATERIAIS, baseDaDeclaracao, comBase } from './biblioteca-de-materiais.js';
import { normalizarMateriais } from './material-da-receita.js';
import { serializarCanonico } from './snapshot-universo-autoria.js';
import { executarReceita } from './executar-receita.js';
import { adaptarThree } from './adaptar-three.js';
import { descreverPeca } from './descrever-partes.js';
import receita, { MATERIAIS } from '../../tools/fixtures/acervo/materiais-de-prova/receita.js';

/* os materiais da peça de prova antes da adoção, copiados como estavam: o estado da cena com eles é a linha de base do item 3 */
const ANTES = {
  /* tinta sólida com verniz: base de aspereza média, verniz inteiro e liso por cima */
  tintaComVerniz: {
    tipo: 'liso', cor: '#5d75c9', aspereza: 0.5, metalicidade: 0.05, verniz: 1, asperezaDoVerniz: 0.04,
  },
  /* vidro claro com leve tom verde: transmite quase tudo, índice de refração de vidro comum */
  vidro: {
    tipo: 'liso', cor: '#e4f0ee', mistura: 'transparente', opacidade: 0.25, aspereza: 0.03, metalicidade: 0,
    transmissao: 1, indiceDeRefracao: 1.5, tomDoVidro: '#a8cdbd',
  },
  /* o anteparo escuro atrás do vidro: tinta lisa e fosca, só para o vidro ter o que mostrar */
  anteparoDoVidro: {
    tipo: 'liso', cor: '#2a2e35', aspereza: 0.7, metalicidade: 0,
  },
  /* metal espelhado: quase sem aspereza e todo metal */
  metalEspelhado: {
    tipo: 'metal', acabamento: 'pintado', cor: '#e8eaed', aspereza: 0.02, metalicidade: 1,
  },
  /* aço pintado de prata acetinado: metal sob tinta, com um verniz fosco por cima */
  acoPintado: {
    tipo: 'metal', acabamento: 'pintado', cor: '#6f737b', aspereza: 0.32, metalicidade: 0.85, verniz: 0.5, asperezaDoVerniz: 0.35,
  },
  /* borracha preta fosca com o relevo da banda de rodagem */
  borrachaComRelevo: {
    tipo: 'liso', cor: '#1f1f23', aspereza: 0.92, metalicidade: 0, relevo: { tipo: 'bandaDeRodagem', escala: 15, intensidade: 0.8, desenho: 'costelas' },
  },
  /* os flancos do pneu: a mesma borracha (um fio mais lisa, porque o flanco não rola), com as marcações do flanco em relevo: a medida principal de 6,5 mm, textos menores genéricos, anéis, faixa serrilhada e grão fino (sem marca) */
  borrachaDoFlanco: {
    tipo: 'liso', cor: '#1f1f23', aspereza: 0.9, metalicidade: 0, relevo: { tipo: 'flanco', escala: 6.5, intensidade: 0.9 },
  },
  /* a lente de lanterna: vermelho com verniz e a grade de prismas */
  lenteDePrismas: {
    tipo: 'liso', cor: '#b3202a', aspereza: 0.18, metalicidade: 0, verniz: 0.8, asperezaDoVerniz: 0.06,
    relevo: { tipo: 'prismas', escala: 6, intensidade: 0.5 },
  },
  /* plástico preto acetinado, entre o fosco e o brilhante, com granulado fino */
  plasticoGranulado: {
    tipo: 'liso', cor: '#141416', aspereza: 0.5, metalicidade: 0, verniz: 0.6, asperezaDoVerniz: 0.35,
    relevo: { tipo: 'granulado', escala: 0.4, intensidade: 0.35 },
  },
};

/* o estado canônico da cena: os materiais normalizados, a aparência da descrição e, de cada malha desenhada, o nome, as faces e
   as propriedades do material do Three.js que a imagem usa */
function estadoDaCena(materiais) {
  const neutro = executarReceita({ ...receita, MATERIAIS: materiais }).neutro;
  const { partes } = adaptarThree(neutro, { materiais });
  const malhas = [];
  for (const [parte, grupo] of [...partes.entries()].sort(([a], [b]) => (a < b ? -1 : 1))) {
    for (const g of grupo.children) {
      const m = g.material;
      malhas.push({
        parte, nome: g.name, faces: g.userData.faces, tipo: m.type, cor: m.color.getHexString(), aspereza: m.roughness,
        metal: m.metalness, transparente: m.transparent, opacidade: m.opacity, verniz: m.clearcoat ?? null,
        asperezaDoVerniz: m.clearcoatRoughness ?? null, transmissao: m.transmission ?? null, ior: m.ior ?? null,
        atenuacao: m.attenuationColor ? m.attenuationColor.getHexString() : null,
        normal: m.normalMap ? m.normalMap.image.data.length : null, mapaDeAspereza: m.roughnessMap ? m.roughnessMap.image.data.length : null,
        uv: g.geometry.getAttribute('uv') ? Array.from(g.geometry.getAttribute('uv').array).slice(0, 12) : null,
      });
    }
  }
  return serializarCanonico({ materiais: normalizarMateriais(materiais), aparencia: descreverPeca(neutro).aparencia, malhas });
}

describe('biblioteca de materiais', () => {
  it('nenhuma base declara cor, tom do vidro nem relevo, e todas passam pelo normalizador', () => {
    for (const base of Object.values(BIBLIOTECA_DE_MATERIAIS)) {
      expect(base.cor).toBeUndefined();
      expect(base.tomDoVidro).toBeUndefined();
      expect(base.relevo).toBeUndefined();
      expect(() => normalizarMateriais({ x: base })).not.toThrow();
    }
  });

  it('comBase junta a base e os ajustes, lembra a origem e recusa base ou campo desconhecido', () => {
    const d = comBase('borracha', { cor: '#111111', aspereza: 0.8 });
    expect(d).toEqual({ tipo: 'liso', cor: '#111111', aspereza: 0.8, metalicidade: 0 });
    expect(baseDaDeclaracao(d).nome).toBe('borracha');
    expect(baseDaDeclaracao({ ...d })).toBeNull();
    expect(() => comBase('vidroDeMarca', {})).toThrow(/desconhecida/);
    expect(() => comBase('borracha', { brilhoso: 1 })).toThrow(/brilhoso/);
    expect(() => comBase('borracha', { aspereza: 2 })).toThrow(/faixa/);
  });

  it('a descrição diz padrão, base e receita para um material que parte da biblioteca', () => {
    const neutro = executarReceita(receita).neutro;
    const pneu = descreverPeca(neutro).materiaisEfetivos.find((m) => m.nome === 'borrachaDoFlanco');
    const origem = Object.fromEntries(pneu.campos.map((c) => [c.campo, c.origem]));
    expect(origem).toMatchObject({ tipo: 'base', metalicidade: 'base', aspereza: 'receita', cor: 'receita', relevo: 'receita', verniz: 'padrao' });
  });

  it('a adoção na peça de prova deixa o estado canônico da cena igual byte a byte', () => {
    expect(serializarCanonico(MATERIAIS)).toBe(serializarCanonico(ANTES));
    expect(estadoDaCena(MATERIAIS)).toBe(estadoDaCena(ANTES));
  });

  it('controle: um valor da base mudado muda o estado da cena', () => {
    const mexido = { ...ANTES, acoPintado: { ...ANTES.acoPintado, aspereza: 0.33 } };
    expect(estadoDaCena(mexido)).not.toBe(estadoDaCena(ANTES));
  });
});
