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

  it('com =quebras só junta cantos de mesma normal: fica entre a saída com NORMAL e a toda junta, sem o atributo', async () => {
    const com = await exportar({}, 'q1');
    const junta = await exportar({ semNormais: true }, 'q2');
    const quebras = await exportar({ semNormais: 'quebras' }, 'q3');
    expect(ler(quebras.caminhoSaida).json.meshes[0].primitives[0].attributes.NORMAL).toBeUndefined();
    expect(quebras.diagnostico.vertices).toBe(com.diagnostico.vertices);
    expect(quebras.diagnostico.vertices).toBeGreaterThan(junta.diagnostico.vertices);
    expect(quebras.diagnostico.triangulos).toBe(com.diagnostico.triangulos);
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

describe('rotação das âncoras', () => {
  const topo = { frenteDaPeca: '+z', 'ancora-janela-1': [1, 2, 3, 180], 'ancora-janela-2': [0, 0, 0, 270], 'ancora-porta-1': [0, 0, 0, 45], 'ancora-sem-giro': [0, 0, 0] };
  const no = (nome, opcoes = {}) => nosDasAncoras(ancorasDoTopo(topo), { frente: '+z', ...opcoes }).find((n) => n.name === nome);

  it('grava no nó o giro em y declarado e o repete em extras.rotY', () => {
    expect(no('ancora-janela-1').rotation).toEqual([0, 1, 0, 0]);
    expect(no('ancora-janela-1').extras.rotY).toBe(180);
    expect(no('ancora-janela-2').rotation[1]).toBeCloseTo(-Math.SQRT1_2, 6);
    expect(no('ancora-janela-2').extras.rotY).toBe(270);
    expect(no('ancora-porta-1').rotation[1]).toBeCloseTo(Math.sin(Math.PI / 8), 6);
  });

  it('soma o giro da peça ao giro declarado e a âncora sem giro continua com a frente da peça', () => {
    expect(no('ancora-janela-1', { quartos: 1 }).extras.rotY).toBe(270);
    expect(no('ancora-sem-giro').extras.rotY).toBeUndefined();
    expect(no('ancora-sem-giro').rotation).toEqual([0, 0, 0, 1]);
  });

  it('recusa âncora com cinco números', () => {
    expect(() => ancorasDoTopo({ 'ancora-x': [0, 0, 0, 0, 0] })).toThrow(/ancora-x/);
  });
});
