/* guia.test.mjs — os eventos e os clipes que o guia do pacote manda o jogo usar, contra os que a biblioteca entrega.
 * ---
 * defeito: o guia escuta um evento que nenhum clipe marca ou procura um clipe que a biblioteca não tem, e o jogo que copia o exemplo não funciona
 * escopo: [modulos/pacote-gltf/README.md, modulos/pacote-gltf/unity/Editor/Montador.cs, procedural/movimentos/]
 * camada: rapido
 * teto: 12
 * origem: o exemplo do guia escutava "evento:acerto", quando o golpe marca "contato", e procurava o clipe "andando", que não existe, 2026-12-29
 * prova: tools/pacote/guia.test.mjs, caso "acusa o nome que nenhum clipe marca"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { resolverMovimento } from '../../modulos/movimento/src/index.js';
import { ESQUELETOS, GRUPOS, MOVIMENTOS } from '../../procedural/movimentos/index.js';

const ler = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');

/* o nome que o jogo recebe é o prefixo do instalador seguido do nome que o clipe marca; `evento:<nome>` é o modelo e não conta */
const citados = (texto) => [...texto.matchAll(/(?<![\p{L}-])evento:([a-z0-9][a-z0-9-]*)/gu)].map((m) => m[1]);
const semClipe = (texto, marcados) => citados(texto).filter((nome) => !marcados.has(nome));

/* o nome que o jogo dá a `Achar` é o id do clipe */
const procurados = (texto) => [...texto.matchAll(/\bAchar\("([^"]*)"\)/g)].map((m) => m[1]);
const semId = (texto, ids) => procurados(texto).filter((nome) => !ids.has(nome));

const ids = new Set(GRUPOS.flatMap((g) => g.variantes.map((v) => v.movimento.id)));
const marcados = new Set(GRUPOS.flatMap((g) => g.variantes
  .filter((v) => v.movimento.eventos?.length)
  .flatMap((v) => resolverMovimento(ESQUELETOS.find((e) => e.id === g.esqueleto), v.movimento, { movimentos: MOVIMENTOS }).clipe.eventos.map((e) => e.nome))));

describe('os eventos e os clipes citados no guia do pacote', () => {
  const guia = ler('modulos/pacote-gltf/README.md');

  it('são marcados por algum clipe da biblioteca', () => {
    expect(citados(guia).length).toBeGreaterThan(0);
    expect(semClipe(guia, marcados)).toEqual([]);
  });

  it('acusa o nome que nenhum clipe marca', () => {
    expect(semClipe('if (nome == "evento:acerto") AplicarDano(); // evento:contato, evento:<nome>', marcados)).toEqual(['acerto']);
  });

  it('procura só clipe que a biblioteca tem', () => {
    expect(procurados(guia).length).toBeGreaterThan(0);
    expect(semId(guia, ids)).toEqual([]);
  });

  it('acusa o clipe que a biblioteca não tem', () => {
    expect(semId('pessoa.Achar("andando"); pessoa.Achar("arrastado-a");', ids)).toEqual(['andando']);
  });

  it('usa o prefixo que o instalador da Unity põe no nome', () => {
    expect(ler('modulos/pacote-gltf/unity/Editor/Montador.cs')).toContain('"evento:" + S(e, "nome")');
  });
});
