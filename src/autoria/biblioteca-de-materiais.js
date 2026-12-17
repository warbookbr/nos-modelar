/* biblioteca-de-materiais.js — os materiais nomeados por caráter, que a receita estende com `comBase(nome, ajustes)`.
 *
 * POR QUE ELA EXISTE. Cada receita repetia os números de cada material (verniz, aspereza, transmissão), e a mesma tinta em duas
 * peças eram duas declarações que podiam divergir. A biblioteca guarda o caráter do material (o acabamento, a aspereza, o verniz,
 * a transmissão) uma vez, e a receita declara a base mais o que muda, em geral a cor e o relevo.
 *
 * SEM PALETA. Nenhuma base declara cor, tom do vidro nem relevo: isso é da peça. Os valores são os já aprovados por imagem na peça
 * de prova dos materiais (`tools/fixtures/acervo/materiais-de-prova/`), sem objeto nem marca, para a adoção não mudar a aparência.
 *
 * O CONTRATO. `comBase(nome, ajustes)` devolve a declaração completa, um objeto simples que todo consumidor de `MATERIAIS` já lê
 * (o adaptador, o exportador, o módulo de textura), com as chaves na ordem de `CAMPOS_ACEITOS`; e lembra, sem mudar o objeto, de
 * qual base e de quais ajustes ele veio, o que `baseDaDeclaracao` devolve para o material efetivo dizer a origem de cada campo.
 * Nada aqui lê disco, relógio ou acaso. */

import { CAMPOS_ACEITOS, normalizarMaterial } from './material-da-receita.js';

const congelar = (obj) => Object.freeze({ ...obj });

export const BIBLIOTECA_DE_MATERIAIS = Object.freeze({
  /* tinta sólida com verniz inteiro e liso por cima de uma base de aspereza média */
  tintaSolidaComVerniz: congelar({ tipo: 'liso', aspereza: 0.5, metalicidade: 0.05, verniz: 1, asperezaDoVerniz: 0.04 }),
  /* vidro claro: transmite quase tudo, índice de vidro comum; a cor e o tom ficam na receita */
  vidroClaro: congelar({
    tipo: 'liso', mistura: 'transparente', opacidade: 0.25, aspereza: 0.03, metalicidade: 0, transmissao: 1, indiceDeRefracao: 1.5,
  }),
  /* metal espelhado: quase sem aspereza e todo metal */
  metalEspelhado: congelar({ tipo: 'metal', acabamento: 'pintado', aspereza: 0.02, metalicidade: 1 }),
  /* aço pintado acetinado: metal sob tinta, com um verniz fosco por cima */
  acoPintado: congelar({ tipo: 'metal', acabamento: 'pintado', aspereza: 0.32, metalicidade: 0.85, verniz: 0.5, asperezaDoVerniz: 0.35 }),
  /* borracha fosca, sem metal */
  borracha: congelar({ tipo: 'liso', aspereza: 0.92, metalicidade: 0 }),
  /* plástico acetinado, entre o fosco e o brilhante */
  plasticoAcetinado: congelar({ tipo: 'liso', aspereza: 0.5, metalicidade: 0, verniz: 0.6, asperezaDoVerniz: 0.35 }),
});

export const NOMES_DA_BIBLIOTECA = Object.freeze(Object.keys(BIBLIOTECA_DE_MATERIAIS));

const ORIGENS = new WeakMap();

/** A base nomeada; recusa nome fora da biblioteca com a lista dos aceitos. */
export function baseDaBiblioteca(nome) {
  if (!Object.hasOwn(BIBLIOTECA_DE_MATERIAIS, nome)) {
    throw new Error(`biblioteca de materiais: base '${nome}' desconhecida. Aceitas: ${NOMES_DA_BIBLIOTECA.join(', ')}.`);
  }
  return BIBLIOTECA_DE_MATERIAIS[nome];
}

/**
 * A declaração de um material que parte da base `nome` e muda os `ajustes`. Os ajustes passam pelo normalizador sozinhos, para a
 * recusa dizer o campo errado; a junção também, para a declaração devolvida ser sempre válida.
 */
export function comBase(nome, ajustes = {}) {
  const base = baseDaBiblioteca(nome);
  normalizarMaterial(`${nome} (ajustes)`, ajustes);
  const junto = { ...base, ...ajustes };
  normalizarMaterial(nome, junto);
  const saida = {};
  for (const campo of CAMPOS_ACEITOS) if (junto[campo] !== undefined) saida[campo] = junto[campo];
  ORIGENS.set(saida, Object.freeze({ nome, base, ajustes: congelar(ajustes) }));
  return saida;
}

/** De qual base e de quais ajustes a declaração veio, ou null se ela não saiu de `comBase`. */
export function baseDaDeclaracao(declaracao) {
  return declaracao && typeof declaracao === 'object' ? ORIGENS.get(declaracao) ?? null : null;
}
