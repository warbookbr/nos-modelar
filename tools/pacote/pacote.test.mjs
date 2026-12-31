/* pacote.test.mjs — a linha de comando no disco: montar, conferir e comparar, a troca arquivo por arquivo e o que ela se recusa a gravar
   por cima.
---
defeito: o comando grava por cima de um pacote com nome sumido, deixa a pasta metade trocada, troca a pasta comum de outro sem aviso ou aceita opção errada
escopo: [tools/pacote/, modulos/pacote-gltf/]
camada: rapido
teto: 25
origem: 2026-12-26, plano do pacote para o jogo, fatias 1 e 2
prova: tools/pacote/pacote.test.mjs, casos de recusa sobre um pacote que passa
--- */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { TETOS, montarPacote, pontosDoPng } from '../../modulos/pacote-gltf/src/index.js';
import { abrir } from '../../modulos/pacote-gltf/src/documento.js';
import { caixa, comMovimentos, mexer, pequeno } from '../../modulos/pacote-gltf/tests/casos.js';
import { clipesDoZumbi, exportarCorpo } from '../corpo/biblioteca.mjs';
import { lerSalva } from '../corpo/fichas.mjs';
import { lerArgumentos, montar } from './pacote.mjs';

const REPO = process.cwd();
const pasta = mkdtempSync(join(tmpdir(), 'pacote-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));
const rodar = (...a) => spawnSync(process.execPath, [join(REPO, 'tools/pacote/pacote.mjs'), ...a], { cwd: REPO, encoding: 'utf8' });
const gravar = (nome, dados) => { const a = join(pasta, nome); writeFileSync(a, dados); return a; };
const ler = (...c) => readFileSync(join(pasta, ...c), 'utf8');
/* o comando sem processo filho, com as opções já lidas */
const pedir = (saida, id, versao, glb, extra = {}, injetado) => montar({ id, versao, saida: join(pasta, saida), nivel: [['perto', glb]], fracao: [], ...extra }, injetado);
const conferido = (saida, id, ...a) => rodar('conferir', join(pasta, saida, id), ...a);
const cores = { tinta: { cor: '#000000' }, borda: { cor: '#ffffff' }, detalhe: { cor: '#00ff00' } };
const x = pequeno();
const comPele = () => ({ movimentos: gravar('m.json', JSON.stringify(x.movimentos)), classe: 'adulto' });

describe('a ferramenta do pacote', () => {
  it('faz da caixa sem ossos um pacote conferido pela linha de comando', () => {
    const glb = gravar('caixa.glb', caixa());
    const r = rodar('montar', '--id=caixa', '--versao=1.0.0', `--saida=${join(pasta, 's1')}`, `--nivel=perto=${glb}`);
    expect([r.status, r.stderr]).toEqual([0, '']);
    expect(conferido('s1', 'caixa', `--nivel=perto=${glb}`).status).toBe(0);
    expect(conferido('s1', 'caixa', `--nivel=pertoo=${glb}`).stderr).toContain('nivel-inexistente');
    expect(rodar('comparar', join(pasta, 's1/caixa'), join(pasta, 's1/caixa')).stdout).toContain('mudança: igual');
    gravar('s1/caixa/modelo.perto.glb', new Uint8Array(12));
    const ruim = conferido('s1', 'caixa');
    expect([ruim.status, ruim.stderr]).toEqual([1, expect.stringContaining('sha256-errado')]);
  });

  it('troca arquivo por arquivo: os .meta ficam, e um arquivo preso desfaz tudo', async () => {
    const a = gravar('a.glb', caixa()), b = gravar('b.glb', caixa(cores));
    await pedir('s2', 'c', '1.0.0', a);
    gravar('s2/c/modelo.perto.glb.meta', 'guid da Unity');
    const antes = ler('s2/c/pacote.json');
    let n = 0;
    const presoNoMeio = (de, para) => { n += 1; if (n === 3) throw new Error('EPERM'); renameSync(de, para); };
    await expect(pedir('s2', 'c', '1.0.1', b, {}, { mover: presoNoMeio })).rejects.toThrow(/nada mudou/);
    expect([ler('s2/c/pacote.json'), conferido('s2', 'c').status, readdirSync(join(pasta, 's2'))]).toEqual([antes, 0, ['.gitattributes', 'c']]);
    await pedir('s2', 'c', '1.0.1', b);
    expect([ler('s2/c/modelo.perto.glb.meta'), conferido('s2', 'c').status, JSON.parse(ler('s2/c/pacote.json')).versaoAnterior]).toEqual(['guid da Unity', 0, '1.0.0']);
  });

  it('recusa a pasta que não é um pacote e avisa do arquivo estranho antes de gravar', async () => {
    const a = gravar('a.glb', caixa());
    mkdirSync(join(pasta, 's3/b'), { recursive: true });
    gravar('s3/b/modelo.perto.glb', 'trabalho de outra pessoa');
    await expect(pedir('s3', 'b', '1.0.0', a)).rejects.toThrow(/não é um pacote/);
    expect(ler('s3/b/modelo.perto.glb')).toBe('trabalho de outra pessoa');
    await pedir('s3', 'c', '1.0.0', a);
    gravar('s3/c/notas.txt', 'x');
    expect((await pedir('s3', 'c', '1.0.0', a)).avisos.join()).toContain('c/notas.txt');
  });

  it('recusa mudança maior sem tabela e versão rebaixada, e grava a tabela e a versão anterior', async () => {
    const a = gravar('a.glb', caixa()), renomeado = gravar('b.glb', mexer(caixa(), (j) => { j.nodes[0].name = 'outra'; }));
    await pedir('s4', 'd', '1.0.0', a);
    const antes = ler('s4/d/pacote.json');
    await expect(pedir('s4', 'd', '2.0.0', renomeado)).rejects.toThrow(/'perto\/caixa' sumiu/);
    await expect(pedir('s4', 'd', '0.9.0', a)).rejects.toThrow(/menor que a anterior/);
    expect(ler('s4/d/pacote.json')).toBe(antes);
    const tabela = { nos: { caixa: 'outra' } };
    await pedir('s4', 'd', '2.0.0', renomeado, { tabela: gravar('t.json', JSON.stringify(tabela)) });
    expect(JSON.parse(ler('s4/d/pacote.json'))).toMatchObject({ versaoAnterior: '1.0.0', tabela });
    /* montar de novo a mesma versão não apaga o registro */
    const gravado = ler('s4/d/pacote.json');
    await pedir('s4', 'd', '2.0.0', renomeado);
    expect(ler('s4/d/pacote.json')).toBe(gravado);
  });

  it('a pasta comum não muda de esqueleto nem de clipes sem --trocar-classe', async () => {
    const a = gravar('x.glb', x.bytes), extra = comPele();
    await pedir('s5', 'um', '1.0.0', a, extra);
    await pedir('s5', 'dois', '1.0.0', a, extra);
    const novos = { ...x.movimentos, clipes: x.movimentos.clipes.map((c) => ({ ...c, velocidade: [0, 0, 7] })) };
    const corrigido = { ...extra, movimentos: gravar('m2.json', JSON.stringify(novos)) };
    await expect(pedir('s5', 'um', '1.0.1', a, corrigido)).rejects.toThrow(/outra coisa que no \.glb: velocidade/);
    const exportado = gravar('x2.glb', comMovimentos(x.bytes, novos));
    await expect(pedir('s5', 'um', '1.0.1', exportado, corrigido)).rejects.toThrow(/--trocar-classe/);
    const comOsso = gravar('o.glb', mexer(x.bytes, (j) => {
      const k = j.nodes.push({ name: 'chapeu', translation: [0, 0.1, 0] }) - 1;
      const no = j.nodes.find((n) => n.name === 'ponta');
      no.children = [...(no.children ?? []), k];
      j.animations[0].channels.push({ sampler: 0, target: { node: k, path: 'rotation' } });
    }));
    await expect(pedir('s5', 'um', '1.1.0', comOsso, extra)).rejects.toThrow(/esqueleto não é o da pasta comum 'adulto', usada por dois/);
    const r = await pedir('s5', 'um', '1.1.0', comOsso, { ...extra, 'trocar-classe': true });
    expect([r.avisos.join(), r.manifesto.esqueleto.classe, readdirSync(join(pasta, 's5/comum'))]).toEqual([expect.stringContaining('monte de novo: dois'), 'adulto', ['adulto']]);
    expect([conferido('s5', 'um').status, conferido('s5', 'dois').status]).toEqual([0, 1]);
    gravar('s5/dois/pacote.json', '{');
    await expect(pedir('s5', 'um', '1.1.1', comOsso, extra)).rejects.toThrow(/'dois' não se lê/);
  });

  it('o Zumbi B pintado, da ficha salva, cabe no teto de bytes do web, com o peso em 8 bits e os mesmos pontos de imagem', () => {
    const g = exportarCorpo('zumbi', clipesDoZumbi(), { imagem: { gerador: 'personagem', ficha: lerSalva('zumbi-b') } });
    const r = montarPacote({ id: 'z', versao: '1.0.0', perfil: 'web', classe: 'adulto', niveis: [{ nome: 'perto', bytes: g.bytes }], movimentos: g.movimentos });
    const imagemDe = (bytes) => { const d = abrir(bytes), v = d.json.bufferViews[d.json.images[0].bufferView]; return d.bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); };
    const nivel = r.arquivos.get('z/modelo.perto.glb'), d = abrir(nivel);
    expect(nivel.length).toBeLessThanOrEqual(TETOS.web.bytes);
    expect(d.json.accessors[d.json.meshes[0].primitives[0].attributes.WEIGHTS_0].componentType).toBe(5121);
    expect(imagemDe(nivel).length).toBeLessThan(imagemDe(g.bytes).length);
    expect(Buffer.from(pontosDoPng(imagemDe(nivel))).equals(pontosDoPng(imagemDe(g.bytes)))).toBe(true);
    expect(r.manifesto.materiais).toHaveLength(1);
    /* o trote que cruza a metade de uma porta de 0,76 m por meio centímetro de um lado */
    expect(r.manifesto.clipes.find((c) => c.id === 'trote-b').medidas.ladoMaior).toBe(0.385);
  });

  it('recusa comando, opção e valor que não existem', () => {
    const base = ['montar', '--id=a', '--versao=1.0.0', '--saida=x'];
    for (const [a, diz] of [
      [['fazer'], /não existe/], [['montar', '--id=a'], /pede --versao/], [base, /--nivel/], [[...base, '--nivel=a.glb'], /<nome>=<arquivo\.glb>/],
      [[...base, '--nivel=a=b', '--fracao=c=1'], /--fracao/], [[...base, '--nivel=a=b', '--importador=x'], /<nome>@<versão>/],
      [['conferir'], /pede 1/], [['comparar', 'a', 'b', '--nivel=a=b'], /não usa --nivel/], [['conferir', 'a', '--trocar-classe'], /não usa/], [['montar', '--id'], /pede um valor/],
    ]) expect(() => lerArgumentos(a), a.join(' ')).toThrow(diz);
  });
});
