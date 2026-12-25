/* exportar-gltf.test.mjs — as opções do `exportar:gltf` para um destino com regras próprias (paleta, orçamento, frente, origem, âncoras, manifesto),
   nos dois sentidos: a que passa e a que recusa, e a recusa diz o recebido, o esperado e o comando que conserta. A peça de prova é a de
   `tools/fixtures/jogo/caixa-de-prova`; o que ela não declara (frente) se prova com uma peça do acervo. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { exportarGltf, lerGlb } from '../../modulos/exportador-gltf/src/index.js';
import {
  ancorasDoTopo, atualizarManifesto, conferirOrcamento, conferirPaleta, deslocamentoParaOChao, lerOrcamento, lerPaleta, nosDasAncoras, transladar,
} from '../../modulos/exportador-gltf/src/conferencia.js';
import {
  camadasNaReta, conferirCamadasTransparentes, direcaoDaVista, lerTetoDeCamadas, lerVistaObliqua, triangulosTransparentes,
} from '../../modulos/exportador-gltf/src/conferencia.js';
import caixa from '../fixtures/jogo/caixa-de-prova/receita.js';
import transparente, { TABELA as TABELA_TRANSP, gerarPassos as passosTransp } from '../fixtures/material-transparente/receita.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { carregarReceita } from './exportar-obj.mjs';
import { REPO, exportarArquivoGltf, parseArgs } from './exportar-gltf.mjs';

const PECA = 'tools/fixtures/jogo/caixa-de-prova/receita.js';
const PALETA = resolve(REPO, 'tools/fixtures/jogo/paleta.json');
const pasta = mkdtempSync(join(tmpdir(), 'gltf-jogo-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

const exportar = (opcoes, nome = 'a') => exportarArquivoGltf({ peca: PECA, saida: join(pasta, `${nome}.glb`), ...opcoes });
const ler = (caminho) => lerGlb(readFileSync(caminho));

/* a caixa de todas as posições de todas as malhas, lida dos bytes (os nós da peça não têm matriz) */
function caixaDoArquivo(caminho) {
  const { json, bin } = ler(caminho);
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (const malha of json.meshes) {
    for (const prim of malha.primitives) {
      const a = json.accessors[prim.attributes.POSITION];
      const v = json.bufferViews[a.bufferView];
      const pos = new Float32Array(bin.buffer.slice(bin.byteOffset + v.byteOffset, bin.byteOffset + v.byteOffset + a.count * 12));
      for (let i = 0; i < a.count; i += 1) for (let k = 0; k < 3; k += 1) { min[k] = Math.min(min[k], pos[3 * i + k]); max[k] = Math.max(max[k], pos[3 * i + k]); }
    }
  }
  return { min, max };
}
const medidas = ({ min, max }) => max.map((v, i) => v - min[i]);
const recusado = async (fn) => { try { await fn(); } catch (e) { return e.message; } throw new Error('esperava uma recusa'); };

describe('sem nenhuma opção a saída é a de sempre', () => {
  it('uma peça do acervo sai byte a byte igual à chamada direta do exportador', async () => {
    const caminho = 'procedural/pecas/abajur-de-mesa/receita.js';
    const { receita, nome } = await carregarReceita(resolve(REPO, caminho));
    const direto = exportarGltf({ nome, neutro: executarReceita(receita).neutro, materiais: receita.MATERIAIS ?? {} });
    await exportarArquivoGltf({ peca: caminho, saida: join(pasta, 'abajur.glb') });
    expect(Buffer.compare(readFileSync(join(pasta, 'abajur.glb')), Buffer.from(direto.bytes))).toBe(0);
  }, 60000);

  it('a peça de prova sai com a âncora e sem giro nem deslocamento', async () => {
    await exportar({}, 'simples');
    const { json } = ler(join(pasta, 'simples.glb'));
    const ancora = json.nodes.find((n) => n.name === 'ancora-tampa-01');
    expect(ancora.translation).toEqual([0, 0.2, 0]);
    expect(ancora.mesh).toBeUndefined();
  });
});

describe('--paleta', () => {
  it('passa quando toda cor está na lista', async () => {
    await expect(exportar({ paleta: PALETA })).resolves.toBeTruthy();
  });

  it('recusa a cor fora da lista, dizendo a parte, o material, a cor e a mais próxima', async () => {
    const reduzida = join(pasta, 'sem-verde.json');
    const lista = JSON.parse(readFileSync(PALETA, 'utf8')).filter((c) => c.nome !== 'verde folha');
    (await import('node:fs')).writeFileSync(reduzida, JSON.stringify(lista));
    const msg = await recusado(() => exportar({ paleta: reduzida }, 'recusa'));
    expect(msg).toContain("a parte 'tampa', material 'verde-folha', tem a cor #7FB77E, fora da paleta");
    expect(msg).toContain('a mais próxima é #4E8B5A (verde escuro)');
    expect(msg).toContain('Conserto:');
    expect(existsSync(join(pasta, 'recusa.glb'))).toBe(false);
  });

  const neutro = { F: new Map([[1, { id: 1, parte: 'a', material: 'm', vs: [] }]]) };
  const paleta = lerPaleta([{ nome: 'grafite', cor: '#4A4A4A' }]);

  it.each([
    ['relevo', { m: { cor: '#4A4A4A', relevo: { tipo: 'granulado' } } }, "relevo 'granulado'"],
    ['flocos', { m: { cor: '#4A4A4A', flocos: 0.5 } }, 'flocos'],
    ['madeira', { m: { tipo: 'madeira', cor: '#4A4A4A' } }, "tipo 'madeira'"],
    ['tecido', { m: { tipo: 'tecido', cor: '#4A4A4A' } }, "tipo 'tecido'"],
  ])('recusa material com %s', (_, materiais, trecho) => {
    expect(() => conferirPaleta({ neutro, materiais, paleta })).toThrow(trecho);
    expect(() => conferirPaleta({ neutro, materiais, paleta })).toThrow('pede textura ou mapa');
  });

  it('passa o liso da paleta e recusa a face sem material ou com material não declarado', () => {
    expect(() => conferirPaleta({ neutro, materiais: { m: { tipo: 'liso', cor: '#4A4A4A' } }, paleta })).not.toThrow();
    const semMaterial = { F: new Map([[1, { id: 1, parte: 'a', vs: [] }]]) };
    expect(() => conferirPaleta({ neutro: semMaterial, materiais: {}, paleta })).toThrow("a parte 'a' tem face sem material");
    expect(() => conferirPaleta({ neutro, materiais: {}, paleta })).toThrow("usa o material 'm', que a receita não declara");
  });

  it('recusa a lista que não é de cores hexadecimais, com o conserto', () => {
    expect(() => lerPaleta(['azul'])).toThrow(/esperado '#rrggbb'.*Conserto/s);
    expect(() => lerPaleta([])).toThrow('lista não vazia');
  });
});

describe('--paleta com mistura e opacidade', () => {
  const PALETA_TRANSP = resolve(REPO, 'tools/fixtures/paleta/paleta-com-transparencia.json');
  const TRANSPARENTE = 'tools/fixtures/material-transparente/receita.js';
  const comPeca = (opcoes, nome) => exportarArquivoGltf({ peca: TRANSPARENTE, saida: join(pasta, `${nome}.glb`), ...opcoes });

  it('lê a mistura e a opacidade das três entradas transparentes da paleta com transparência, e o opaco sem opacidade', () => {
    const lida = lerPaleta(JSON.parse(readFileSync(PALETA_TRANSP, 'utf8')));
    expect(lida.filter((p) => p.mistura === 'transparente').map((p) => [p.nome, p.opacidade]))
      .toEqual([['tela-sombreamento', 0.55], ['plastico-estufa', 0.6], ['parede-translucida', 0.3]]);
    expect(lida.find((p) => p.nome === 'creme')).toEqual({ nome: 'creme', cor: '#E9E0CE', mistura: 'opaco', opacidade: null });
  });

  it('a fixture passa com a paleta com transparência e os três materiais saem com BLEND, o alfa da paleta e face dupla; o bloco sai opaco', async () => {
    await comPeca({ paleta: PALETA_TRANSP }, 'transparente');
    const { json } = ler(join(pasta, 'transparente.glb'));
    const porNome = Object.fromEntries(json.materials.map((m) => [m.name, m]));
    for (const [nome, alfa] of [['tela', 0.55], ['plastico', 0.6], ['divisoria', 0.3]]) {
      expect(porNome[nome].alphaMode).toBe('BLEND');
      expect(porNome[nome].pbrMetallicRoughness.baseColorFactor[3]).toBe(alfa);
      expect(porNome[nome].doubleSided).toBe(true);
    }
    expect(porNome.bloco.alphaMode).toBeUndefined();
    expect(porNome.bloco.pbrMetallicRoughness.baseColorFactor[3]).toBe(1);
  }, 60000);

  it('item 3 do gate: com a paleta transparente a malha tem os mesmos triângulos e bytes de buffer que sem ela, e duas exportações são iguais byte a byte', async () => {
    await comPeca({}, 'sem-paleta');
    await comPeca({ paleta: PALETA_TRANSP }, 'g1');
    await comPeca({ paleta: PALETA_TRANSP }, 'g2');
    const medir = (nome) => {
      const { json } = ler(join(pasta, `${nome}.glb`));
      const triangulos = json.meshes.flatMap((m) => m.primitives).reduce((s, p) => s + json.accessors[p.indices].count / 3, 0);
      const transp = json.materials.filter((m) => m.alphaMode === 'BLEND').map((m) => [m.name, m.pbrMetallicRoughness.baseColorFactor[3], m.doubleSided]);
      return { triangulos, buffer: json.buffers[0].byteLength, transp };
    };
    const sem = medir('sem-paleta'); const com = medir('g1');
    expect(com.triangulos).toBe(sem.triangulos);
    expect(com.buffer).toBe(sem.buffer);
    expect([...com.transp].sort()).toEqual([['divisoria', 0.3, true], ['plastico', 0.6, true], ['tela', 0.55, true]]);
    expect(Buffer.compare(readFileSync(join(pasta, 'g1.glb')), readFileSync(join(pasta, 'g2.glb')))).toBe(0);
  }, 60000);

  it.each([[1.2], [0], [null], [1]])('recusa a entrada transparente com opacidade %s, com paleta-invalida', (opacidade) => {
    const dado = [{ nome: 'tela', cor: '#111111', mistura: 'transparente', ...(opacidade === null ? {} : { opacidade }) }];
    try { lerPaleta(dado); throw new Error('esperava uma recusa'); } catch (e) {
      expect(e.codigo).toBe('paleta-invalida');
      expect(e.message).toContain('maior que 0 e menor que 1');
    }
  });

  it('recusa mistura desconhecida e opaco com opacidade menor que 1', () => {
    expect(() => lerPaleta([{ cor: '#111111', mistura: 'vidro' }])).toThrow("esperado 'opaco' ou 'transparente'");
    expect(() => lerPaleta([{ cor: '#111111', opacidade: 0.5 }])).toThrow("mistura 'transparente'");
    expect(lerPaleta([{ cor: '#111111', opacidade: 1 }])[0]).toMatchObject({ mistura: 'opaco', opacidade: null });
  });

  const neutro = { F: new Map([[1, { id: 1, parte: 'tela-da-horta', material: 'tela', vs: [] }]]) };
  const paleta = lerPaleta([{ nome: 'tela-sombreamento', cor: '#111111', mistura: 'transparente', opacidade: 0.55 }, { nome: 'creme', cor: '#E9E0CE' }]);

  it('passa a receita que repete a opacidade da entrada de mesma cor', () => {
    expect(() => conferirPaleta({ neutro, materiais: { tela: { cor: '#111111', mistura: 'transparente', opacidade: 0.55 } }, paleta })).not.toThrow();
  });

  it('recusa a receita com opacidade 0,5 contra a entrada 0,55, dizendo parte, material e valor esperado', () => {
    try {
      conferirPaleta({ neutro, materiais: { tela: { cor: '#111111', mistura: 'transparente', opacidade: 0.5 } }, paleta });
      throw new Error('esperava uma recusa');
    } catch (e) {
      expect(e.codigo).toBe('paleta-recusada');
      expect(e.message).toContain("a parte 'tela-da-horta', material 'tela', tem mistura 'transparente' com opacidade 0.5, divergente da paleta");
      expect(e.message).toContain("esperado mistura 'transparente' com opacidade 0.55 (#111111 (tela-sombreamento))");
    }
  });

  it('recusa a receita opaca de uma cor que a paleta só tem transparente, e a transparente de uma cor só opaca', () => {
    expect(() => conferirPaleta({ neutro, materiais: { tela: { cor: '#111111' } }, paleta })).toThrow("tem mistura 'opaco', divergente da paleta");
    expect(() => conferirPaleta({ neutro, materiais: { tela: { cor: '#E9E0CE', mistura: 'transparente', opacidade: 0.3 } }, paleta }))
      .toThrow("esperado mistura 'opaco' (#E9E0CE (creme))");
  });

  it('a fixture com uma opacidade divergente é recusada pelo comando e o arquivo não é gravado', async () => {
    const lista = JSON.parse(readFileSync(PALETA_TRANSP, 'utf8')).map((p) => (p.nome === 'plastico-estufa' ? { ...p, opacidade: 0.65 } : p));
    const divergente = join(pasta, 'paleta-divergente.json');
    (await import('node:fs')).writeFileSync(divergente, JSON.stringify(lista));
    const msg = await recusado(() => comPeca({ paleta: divergente }, 'divergente'));
    expect(msg).toContain("a parte 'placa-plastico', material 'plastico', tem mistura 'transparente' com opacidade 0.6, divergente da paleta; esperado mistura 'transparente' com opacidade 0.65");
    expect(existsSync(join(pasta, 'divergente.glb'))).toBe(false);
  }, 60000);
});

describe('--orcamento', () => {
  it('passa dentro dos dois limites', async () => {
    await expect(exportar({ orcamento: '200,20' }, 'orc')).resolves.toBeTruthy();
  });

  it('recusa os triângulos acima do limite, com o medido e o limite, sem gravar', async () => {
    const msg = await recusado(() => exportar({ orcamento: '50,20' }, 'orc-tri'));
    expect(msg).toContain('88 triângulos, limite 50');
    expect(msg).toContain('Conserto:');
    expect(existsSync(join(pasta, 'orc-tri.glb'))).toBe(false);
  });

  it('recusa os KB acima do limite', async () => {
    const msg = await recusado(() => exportar({ orcamento: '200,5' }, 'orc-kb'));
    expect(msg).toMatch(/7\.\d\d KB, limite 5 KB/);
  });

  it('lê o par e recusa o que não é par', () => {
    expect(lerOrcamento('200,20')).toEqual({ triangulos: 200, kb: 20 });
    expect(() => lerOrcamento('200')).toThrow('--orcamento=200,20');
    expect(() => lerOrcamento('a,b')).toThrow('esperado dois números positivos');
    expect(() => conferirOrcamento({ triangulos: 10, bytes: 2048 }, { triangulos: 10, kb: 2 })).not.toThrow();
  });
});

describe('--frente', () => {
  it('gira a peça: a profundidade de 212 mm em z passa para x, e a âncora acompanha com a frente pedida', async () => {
    await exportar({}, 'f-z');
    await exportar({ frente: '+x' }, 'f-x');
    const antes = medidas(caixaDoArquivo(join(pasta, 'f-z.glb')));
    const depois = medidas(caixaDoArquivo(join(pasta, 'f-x.glb')));
    expect(antes[2]).toBeCloseTo(0.212, 5);
    expect(depois[0]).toBeCloseTo(0.212, 5);
    expect(depois[2]).toBeCloseTo(0.252, 5);
    const ancora = ler(join(pasta, 'f-x.glb')).json.nodes.find((n) => n.name === 'ancora-tampa-01');
    expect(ancora.extras.frente).toBe('+x');
    expect(ancora.rotation[1]).toBeCloseTo(Math.SQRT1_2, 6);
  });

  it('-z é meia-volta e a âncora leva a frente pedida', async () => {
    await exportar({ frente: '-z' }, 'f-menos-z');
    const ancora = ler(join(pasta, 'f-menos-z.glb')).json.nodes.find((n) => n.name === 'ancora-tampa-01');
    expect(ancora.rotation).toEqual([0, 1, 0, 0]);
    expect(ancora.extras.frente).toBe('-z');
  });

  it('recusa a receita sem a frente declarada, dizendo como declarar', async () => {
    const msg = await recusado(() => exportarArquivoGltf({ peca: 'procedural/pecas/abajur-de-mesa/receita.js', saida: join(pasta, 'x.glb'), frente: '+z' }));
    expect(msg).toContain('não declara a frente dela');
    expect(msg).toContain("frenteDaPeca: '+z'");
  }, 60000);

  it('recusa o eixo que não existe', async () => {
    const msg = await recusado(() => exportar({ frente: '+y' }, 'x'));
    expect(msg).toContain("recebido '+y'");
    expect(msg).toContain('+z, -z, +x, -x');
  });
});

describe('--origem=chao', () => {
  it('põe a base em y = 0 e o centro em x e z no zero', async () => {
    await exportar({ origem: 'chao', frente: '+x' }, 'o');
    const { min, max } = caixaDoArquivo(join(pasta, 'o.glb'));
    expect(min[1]).toBeCloseTo(0, 6);
    expect((min[0] + max[0]) / 2).toBeCloseTo(0, 6);
    expect((min[2] + max[2]) / 2).toBeCloseTo(0, 6);
  });

  it('traz uma malha deslocada de volta ao chão', () => {
    const neutro = { V: new Map([[1, [1, 2, 3]], [2, [2, 4, 5]], [3, [1, 4, 5]]]), F: new Map([[1, { id: 1, vs: [1, 2, 3] }]]) };
    const d = deslocamentoParaOChao(neutro);
    expect(d).toEqual([-1.5, -2, -4]);
    expect(deslocamentoParaOChao(transladar(neutro, d))).toEqual([0, 0, 0]);
  });

  it('recusa o valor que não existe', () => {
    expect(() => parseArgs(['p', '--origem=meio'])).toThrow("esperado 'chao'");
  });
});

describe('--manifesto', () => {
  it('grava a entrada da peça, e uma segunda execução troca a entrada em vez de repetir', async () => {
    const arquivo = join(pasta, 'manifesto.json');
    await exportar({ manifesto: arquivo }, 'm1');
    await exportarArquivoGltf({ peca: 'procedural/pecas/abajur-de-mesa/receita.js', saida: join(pasta, 'm2.glb'), manifesto: arquivo });
    const depois = await exportar({ manifesto: arquivo, origem: 'chao' }, 'm3');
    const manifesto = JSON.parse(readFileSync(arquivo, 'utf8'));
    expect(manifesto.pecas.map((p) => p.peca)).toEqual(['abajur-de-mesa', 'caixa-de-prova']);
    const caixa = manifesto.pecas[1];
    expect(caixa).toMatchObject({
      receita: PECA, triangulos: 88, cores: ['#7FB77E', '#C99A6B'], partes: ['corpo', 'tampa'], ancoras: ['ancora-tampa-01'],
    });
    expect(caixa.kb).toBeCloseTo(depois.tamanhoBytes / 1024, 1);
    expect(caixa.commit).toMatch(/^[0-9a-f]{40}$/);
  }, 60000);

  it('mantém a ordem estável e recusa o arquivo que não é manifesto', () => {
    const a = { peca: 'b' }; const b = { peca: 'a' };
    expect(atualizarManifesto(atualizarManifesto(null, a), b).pecas.map((p) => p.peca)).toEqual(['a', 'b']);
    expect(() => atualizarManifesto({ outra: 1 }, a)).toThrow('Conserto');
  });
});

describe('--sem-normais', () => {
  it('tira o NORMAL, junta os cantos de mesma posição, indexa em 16 bits e mantém a caixa e os triângulos', async () => {
    const com = await exportar({}, 'n1');
    const sem = await exportar({ semNormais: true }, 'n2');
    const { json } = ler(sem.caminhoSaida);
    for (const malha of json.meshes) {
      for (const prim of malha.primitives) {
        expect(Object.keys(prim.attributes)).toEqual(['POSITION']);
        expect(json.accessors[prim.indices].componentType).toBe(5123);
      }
    }
    expect(sem.diagnostico.triangulos).toBe(com.diagnostico.triangulos);
    expect(sem.diagnostico.vertices).toBeLessThan(com.diagnostico.vertices);
    expect(sem.tamanhoBytes).toBeLessThan(com.tamanhoBytes * 0.7);
    expect(caixaDoArquivo(sem.caminhoSaida)).toEqual(caixaDoArquivo(com.caminhoSaida));
    expect(ler(com.caminhoSaida).json.meshes[0].primitives[0].attributes.NORMAL).toBeDefined();
  });

  it('com =quebras só junta cantos de mesma normal: a quebra da face sólida fica, sem o atributo', async () => {
    const com = await exportar({}, 'q1');
    const junta = await exportar({ semNormais: true }, 'q2');
    const quebras = await exportar({ semNormais: 'quebras' }, 'q3');
    for (const malha of ler(quebras.caminhoSaida).json.meshes) for (const prim of malha.primitives) expect(Object.keys(prim.attributes)).toEqual(['POSITION']);
    expect(quebras.diagnostico.vertices).toBe(com.diagnostico.vertices);
    expect(quebras.diagnostico.vertices).toBeGreaterThan(junta.diagnostico.vertices);
    expect(quebras.diagnostico.triangulos).toBe(com.diagnostico.triangulos);
    expect(quebras.tamanhoBytes).toBeLessThan(com.tamanhoBytes);
  });

  it('só aceita o valor quebras e não vale para montagem', async () => {
    expect(parseArgs(['p', '--sem-normais']).semNormais).toBe(true);
    expect(parseArgs(['p', '--sem-normais=quebras']).semNormais).toBe('quebras');
    expect(() => parseArgs(['p', '--sem-normais=sim'])).toThrow("aceita só o valor 'quebras'");
    expect(await recusado(() => exportarArquivoGltf({ peca: 'braco-robotico', semNormais: true }))).toContain('--sem-normais');
  });
});

describe('determinismo e uso', () => {
  it('a mesma receita com todas as opções dá o mesmo GLB em duas execuções', async () => {
    const todas = { paleta: PALETA, orcamento: '200,20', frente: '+x', origem: 'chao', semNormais: true };
    await exportar(todas, 'd1');
    await exportar(todas, 'd2');
    expect(Buffer.compare(readFileSync(join(pasta, 'd1.glb')), readFileSync(join(pasta, 'd2.glb')))).toBe(0);
  });

  it('as opções novas só aceitam `=`, e a ajuda responde', () => {
    expect(() => parseArgs(['p', '--paleta', 'x.json'])).toThrow("leva '='");
    expect(parseArgs(['p', '--orcamento=1,2']).orcamento).toBe('1,2');
    const saida = execFileSync('node', ['tools/modelar/exportar-gltf.mjs', '--ajuda'], { cwd: REPO, encoding: 'utf8' });
    for (const opcao of ['--paleta=', '--orcamento=', '--frente=', '--origem=chao', '--manifesto=', '--sem-normais', 'ancora-<uso>']) expect(saida).toContain(opcao);
  });
});

describe('--camadas: o teto de camadas transparentes sobrepostas', () => {
  const comPlacas = (placas) => {
    const T = { ...TABELA_TRANSP, placas };
    return executarReceita({ ...transparente, PARAMS: T, PASSOS: passosTransp(T) }).neutro;
  };
  const MAT = transparente.MATERIAIS;

  it('três placas empilhadas contam 3 na vertical e na vista oblíqua 45/45, e o teto 2 recusa dizendo direção, contagem e ponto', () => {
    const r = conferirCamadasTransparentes({ neutro: comPlacas(3), materiais: MAT });
    expect(r.raios).toBe(25);
    expect(r.vertical).toEqual({ maximo: 3, ponto: [-100, -100] });
    expect(r.obliqua.maximo).toBe(3);
    let erro = null;
    try { conferirCamadasTransparentes({ neutro: comPlacas(3), materiais: MAT, teto: 2 }); } catch (e) { erro = e; }
    expect(erro.codigo).toBe('camadas-excedidas');
    expect(erro.message).toMatch(/vertical: 3 camadas no ponto x=-100 mm, z=-100 mm/);
    expect(erro.message).toMatch(/vista oblíqua 45°\/45°: 3 camadas/);
  });

  it('duas placas passam com o teto 2, e uma placa conta 1', () => {
    const r = conferirCamadasTransparentes({ neutro: comPlacas(2), materiais: MAT, teto: 2 });
    expect([r.vertical.maximo, r.obliqua.maximo]).toEqual([2, 2]);
    const uma = conferirCamadasTransparentes({ neutro: comPlacas(1), materiais: MAT, teto: 2 });
    expect([uma.vertical.maximo, uma.obliqua.maximo]).toEqual([1, 1]);
  });

  it('fora da pegada a reta não cruza placa e conta zero; o bloco opaco nunca conta', () => {
    const neutro = comPlacas(3);
    const tris = triangulosTransparentes(neutro, MAT);
    expect(tris.length).toBe(132);
    const oblq = direcaoDaVista({ elevacao: 45, azimute: 45 });
    /* controle dentro da pegada: o centro conta as três placas na vertical */
    expect(camadasNaReta(tris, [0, 0.1, 0], [0, -1, 0])).toBe(3);
    /* fora da pegada (as placas vão até 120 mm): a reta não cruza placa e conta zero, nas duas direções */
    expect(camadasNaReta(tris, [0.3, 0.1, 0], [0, -1, 0])).toBe(0);
    expect(camadasNaReta(tris, [0.125, 0.1, 0.125], [0, -1, 0])).toBe(0);
    expect(camadasNaReta(tris, [0.6, 0.1, -0.6], oblq)).toBe(0);
    /* o bloco opaco nunca conta: sem transparência na receita, nenhuma camada */
    const semTransparencia = Object.fromEntries(Object.entries(MAT).map(([k, v]) => [k, { tipo: 'liso', cor: v.cor, aspereza: v.aspereza }]));
    expect(conferirCamadasTransparentes({ neutro, materiais: semTransparencia }).vertical.maximo).toBe(0);
  });

  it('a vista oblíqua é parametrizável e a direção é a da câmera para baixo', () => {
    const d = direcaoDaVista({ elevacao: 45, azimute: 45 });
    expect(d.map((v) => Math.round(v * 1000) / 1000)).toEqual([-0.5, -0.707, -0.5]);
    expect(lerVistaObliqua('30,90')).toEqual({ elevacao: 30, azimute: 90 });
    expect(() => lerVistaObliqua('0,45')).toThrow('--vista-obliqua=<elevacao>,<azimute>');
    expect(() => lerTetoDeCamadas('1.5')).toThrow('--camadas=2');
    /* rasante (5°) a reta pelo centro sai pelas bordas das placas antes de atravessar as três */
    const rasante = conferirCamadasTransparentes({ neutro: comPlacas(3), materiais: MAT, vista: { elevacao: 5, azimute: 0 } });
    expect(rasante.obliqua.maximo).toBeLessThan(3);
  });

  it('pelo comando: o teto 2 recusa a fixture sem gravar, o teto 3 grava e põe a contagem no diagnóstico', async () => {
    const saida = join(pasta, 'camadas.glb');
    const msg = await recusado(() => exportarArquivoGltf({ peca: 'tools/fixtures/material-transparente/receita.js', saida, camadas: '2' }));
    expect(msg).toMatch(/--camadas=2: vertical: 3 camadas/);
    expect(existsSync(saida)).toBe(false);
    const ok = await exportarArquivoGltf({ peca: 'tools/fixtures/material-transparente/receita.js', saida, camadas: '3', vistaObliqua: '45,45' });
    expect(ok.diagnostico.camadasTransparentes).toMatchObject({ teto: 3, passoMm: 50, raios: 25, vertical: { maximo: 3 }, obliqua: { maximo: 3, elevacao: 45, azimute: 45 } });
    expect(parseArgs(['x', '--camadas=2', '--vista-obliqua=30,10'])).toMatchObject({ camadas: '2', vistaObliqua: '30,10' });
    await expect(exportarArquivoGltf({ peca: 'tools/fixtures/material-transparente/receita.js', saida, vistaObliqua: '45,45' })).rejects.toThrow('só vale com --camadas');
  }, 60000);
});

describe('o giro da âncora', () => {
  /* o ângulo em y que um nó dá ao +z local, lido do quaternio gravado; positivo leva +z a +x */
  const grausDoNo = ({ rotation: [x, y, z, w] }) => {
    expect([x, z]).toEqual([0, 0]);
    expect(Math.hypot(y, w)).toBeCloseTo(1, 8);
    return (Math.atan2(2 * w * y, 1 - 2 * y * y) * 180) / Math.PI;
  };
  const erro = (a, b) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);

  it('sai certo nas quatro direções e em ângulos quebrados, somado ao giro da peça, com erro de até 0,001 grau', () => {
    for (const giro of [0, 90, 180, 270, 37.25, -12.3, 359.999, 725.5]) {
      for (const quartos of [0, 1, 2, 3]) {
        const [no] = nosDasAncoras(ancorasDoTopo({ 'ancora-uso-1': [1, 2, 3, giro] }), { quartos, frente: '+z' });
        expect(erro(grausDoNo(no), giro + 90 * quartos), `giro ${giro}, ${quartos} quartos`).toBeLessThanOrEqual(0.001);
        expect(erro(no.extras.rotY, giro + 90 * quartos)).toBeLessThanOrEqual(1e-6);
        expect(no.extras.rotY).toBeGreaterThanOrEqual(0);
        expect(no.extras.rotY).toBeLessThan(360);
      }
    }
  });

  it('chega ao arquivo: a receita com o quarto número grava o nó girado com a peça, e a âncora sem ele continua com a frente da peça', () => {
    const { neutro, entrada } = executarReceita({ ...caixa, TOPO: { ...caixa.TOPO, 'ancora-lado': [0.1, 0.1, 0, 37.25] } });
    const vazios = nosDasAncoras(ancorasDoTopo(entrada.TOPO), { quartos: 1, frente: '+x' });
    const nos = lerGlb(exportarGltf({ nome: 'com-giro', neutro, materiais: caixa.MATERIAIS, arvore: { vazios } }).bytes).json.nodes;
    const lado = nos.find((n) => n.name === 'ancora-lado');
    expect(erro(grausDoNo(lado), 127.25)).toBeLessThanOrEqual(0.001);
    expect(lado.extras).toEqual({ ancora: true, frente: '+x', rotY: 127.25 });
    const tampa = nos.find((n) => n.name === 'ancora-tampa-01');
    expect(tampa.extras).toEqual({ ancora: true, frente: '+x' });
    expect(erro(grausDoNo(tampa), 90)).toBeLessThanOrEqual(0.001);
  });

  it('recusa cinco números e giro que não é número, dizendo o recebido e como declarar', () => {
    expect(() => ancorasDoTopo({ 'ancora-x': [0, 0, 0, 0, 0] })).toThrow(/ancora-x: recebido \[0,0,0,0,0\].*quarto número.*Conserto/);
    expect(() => ancorasDoTopo({ 'ancora-x': [0, 0, 0, '90'] })).toThrow(/quarto número/);
  });
});
