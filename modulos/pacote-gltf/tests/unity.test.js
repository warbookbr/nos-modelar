/* unity.test.js — o que se confere do instalador da Unity sem a Unity: a forma do pacote UPM e os nomes que o C# lê do manifesto.
---
defeito: o instalador lê um campo que o formato não tem, desconhece um que ele tem, ou o pacote UPM perde um .meta e o prefab do jogo perde o script
escopo: [modulos/pacote-gltf/]
camada: rapido
teto: 10
origem: 2026-12-26, fatia 3 do plano do pacote para o jogo
prova: a comparação é com FORMA e FORMATO, do próprio módulo
--- */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { FORMA, FORMATO } from '../src/index.js';

const RAIZ = new URL('../unity', import.meta.url);
const tudo = (pasta, de = '') => readdirSync(pasta).flatMap((n) => {
  const a = join(pasta, n), c = `${de}${n}`;
  return statSync(a).isDirectory() ? [c, ...tudo(a, `${c}/`)] : [c];
});
const pasta = fileURLToPath(RAIZ);
const itens = tudo(pasta);
const ler = (c) => readFileSync(join(pasta, c), 'utf8');
const cs = itens.filter((c) => c.endsWith('.cs'));

/* os nomes de todos os campos do formato, em qualquer profundidade */
function campos(forma, soma = new Set()) {
  if (forma.ouNulo) return campos(forma.ouNulo, soma);
  if (forma.lista) return campos(forma.lista, soma);
  if (forma.mapa) return campos(forma.mapa, soma);
  for (const [k, f] of Object.entries(forma.campos ?? {})) { soma.add(k); campos(f, soma); }
  return soma;
}

describe('o pacote da Unity', () => {
  it('é um pacote UPM que pede o glTFast', () => {
    const p = JSON.parse(ler('package.json'));
    expect(p.name).toBe('com.modelar.pacote');
    expect(p.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(p.unity).toMatch(/^\d+\.\d+$/);
    expect(p.dependencies['com.unity.cloud.gltfast']).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('separa o de editor do de execução, e só um arquivo vai para o jogo', () => {
    expect(JSON.parse(ler('Editor/Modelar.Pacote.Editor.asmdef')).includePlatforms).toEqual(['Editor']);
    expect(JSON.parse(ler('Runtime/Modelar.Pacote.asmdef')).references).toEqual([]);
    expect(cs.filter((c) => c.startsWith('Runtime/'))).toEqual(['Runtime/PacoteModelar.cs']);
    expect(ler('Runtime/PacoteModelar.cs')).not.toMatch(/UnityEditor/);
  });

  it('leva o .meta de cada arquivo e pasta, com guid próprio', () => {
    const metas = itens.filter((c) => c.endsWith('.meta'));
    expect(metas.sort()).toEqual(itens.filter((c) => !c.endsWith('.meta')).map((c) => `${c}.meta`).sort());
    const guids = metas.map((c) => /^guid: ([0-9a-f]{32})$/m.exec(ler(c))?.[1]);
    expect(guids.every(Boolean) && new Set(guids).size === guids.length).toBe(true);
  });

  it('conhece o formato e a lista de campos do manifesto', () => {
    const fonte = ler('Editor/Pacote.cs');
    expect(/Formato = "([^"]+)"/.exec(fonte)[1]).toBe(FORMATO);
    const lista = /Campos = \{([^}]+)\}/.exec(fonte)[1];
    expect([...lista.matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(Object.keys(FORMA.campos).sort());
  });

  it('só lê campo que o formato tem', () => {
    const lidos = cs.flatMap((c) => [...ler(c).matchAll(/\b(?:C|S|Campo|Texto)\((?:[^()"]|\((?:[^()]|\([^()]*\))*\))+, "([^"]+)"\)|(?:manifesto|instalado)\["([^"]+)"\]/g)].map((m) => m[1] ?? m[2]));
    /* os do glTF, lidos dos .glb: os clipes, e o que o instalador confere nos materiais */
    const conhecidos = new Set([...campos(FORMA), 'animations', 'name', 'materials', 'pbrMetallicRoughness', 'baseColorTexture', 'metallicRoughnessTexture',
      'normalTexture', 'occlusionTexture', 'emissiveTexture', 'textures', 'index', 'source', 'images', 'bufferViews', 'bufferView', 'byteOffset']);
    expect(new Set(lidos).size).toBeGreaterThan(30);
    expect(lidos.filter((k) => !conhecidos.has(k))).toEqual([]);
  });
});
