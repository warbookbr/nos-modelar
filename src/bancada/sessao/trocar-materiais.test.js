/* trocar-materiais.test.js — a troca de materiais do modelo desenhado: iguala o modelo refeito, não muda nada com o material da receita e recusa a divisão de malhas que mudaria. */
import { describe, expect, it } from 'vitest';
import receita from '../../../tools/fixtures/acervo/materiais-de-prova/receita.js';
import { processarReceitaSessao } from './carregar-sessao.js';
import { trocarMateriaisDoModelo } from './trocar-materiais.js';

const malhas = (modelo) => [...modelo.partes.values()].flatMap((g) => g.children.filter((m) => m.isMesh));

describe('troca de materiais do modelo desenhado', () => {
  it('troca o material das malhas da tinta, mantém as geometrias e iguala o modelo refeito com os materiais novos', () => {
    const modelo = processarReceitaSessao(receita);
    const geometrias = malhas(modelo).map((m) => m.geometry);
    const materiais = { ...receita.MATERIAIS, tintaComVerniz: { ...receita.MATERIAIS.tintaComVerniz, cor: '#c03020' } };
    const r = trocarMateriaisDoModelo(modelo, materiais);
    expect(r).toEqual({ trocado: true, malhas: geometrias.length });
    expect(malhas(modelo).map((m) => m.geometry)).toEqual(geometrias);
    const refeito = processarReceitaSessao({ ...receita, MATERIAIS: materiais });
    const resumo = (m) => malhas(m).map((x) => [x.name, x.material.type, x.material.color.getHexString(), x.material.roughness, Boolean(x.geometry.getAttribute('uv'))]);
    expect(resumo(modelo)).toEqual(resumo(refeito));
    expect(resumo(modelo).some(([, , cor]) => cor === 'c03020')).toBe(true);
    expect(modelo.receita.MATERIAIS).toBe(materiais);
  });

  it('com o material da própria receita, cada malha sai com o mesmo material de antes', () => {
    const modelo = processarReceitaSessao(receita);
    const resumo = (m) => malhas(m).map((x) => JSON.stringify(x.material.toJSON().color) + x.material.type + x.material.roughness);
    const antes = resumo(modelo);
    expect(trocarMateriaisDoModelo(modelo, receita.MATERIAIS).trocado).toBe(true);
    expect(resumo(modelo)).toEqual(antes);
  });

  it('defeito plantado: se a divisão das malhas mudaria, não troca nada e diz por quê', () => {
    const modelo = processarReceitaSessao(receita);
    const antes = malhas(modelo).map((m) => m.material);
    const adaptar = (neutro, opcoes) => {
      const feito = processarReceitaSessao(receita);
      const [grupo] = feito.partes.values();
      grupo.add(grupo.children.find((m) => m.isMesh).clone());
      return { partes: feito.partes, raiz: feito.raiz, neutro, opcoes };
    };
    const r = trocarMateriaisDoModelo(modelo, receita.MATERIAIS, { adaptar });
    expect(r.trocado).toBe(false);
    expect(r.motivo).toMatch(/malha\(s\) e teria/);
    expect(malhas(modelo).map((m) => m.material)).toEqual(antes);
  });
});
