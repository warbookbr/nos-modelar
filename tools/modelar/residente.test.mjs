/* residente.test.mjs — o residente atende só o comando do mesmo código, recusa e encerra quando o código muda, encerra sozinho sem
 * pedido e com o pedido de parada, e não é achado pelo comando de outra versão ou de outra cópia. O servidor é o de verdade, num
 * soquete temporário, com um atendimento falso no lugar das ferramentas. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { assinaturaDoResidente, criarResidente, pedirAoResidente, recusaDoPedido, soqueteDe, versaoDoResidente } from './residente.mjs';
import { assinaturaConfiavel } from './importar-receita.mjs';

const pasta = mkdtempSync(join(tmpdir(), 'residente-'));
/* a receita de ensaio mora dentro do repositório: a assinatura das fontes só segue o import de arquivo de dentro dele */
mkdirSync(join(import.meta.dirname, '../../tmp'), { recursive: true });
const pastaNoRepositorio = mkdtempSync(join(import.meta.dirname, '../../tmp/residente-'));
afterAll(() => { rmSync(pasta, { recursive: true, force: true }); rmSync(pastaNoRepositorio, { recursive: true, force: true }); });
let n = 0;
const novoSoquete = () => join(pasta, `r${(n += 1)}.sock`);
const atenderEco = async (pedido, responder) => {
  responder({ tipo: 'progresso', linha: `atendendo ${pedido.ferramenta}` });
  responder({ tipo: 'fim', codigo: 0, stdout: `${pedido.argv.join(' ')}\n`, stderr: '' });
};
const pedir = (soquete, versao, extra = {}) => pedirAoResidente('descrever', ['peca-de-prova'], { soquete, versao, escreverAviso: () => {}, ...extra });

describe('o residente', () => {
  it('atende o comando da mesma versão e entrega o progresso', async () => {
    const soquete = novoSoquete();
    const r = criarResidente({ versao: 'v1', soquete, ociosidadeMs: 60_000, atender: atenderEco });
    await r.escutar();
    const linhas = [];
    const resposta = await pedir(soquete, 'v1', { aoProgredir: (l) => linhas.push(l) });
    expect(resposta.stdout).toBe('peca-de-prova\n');
    expect(linhas).toEqual(['atendendo descrever']);
    await r.encerrar('fim do teste');
  });

  it('defeito plantado: o comando com outro código é recusado, e o comando roda no próprio processo', async () => {
    const soquete = novoSoquete();
    const r = criarResidente({ versao: 'v1', soquete, ociosidadeMs: 60_000, atender: atenderEco });
    await r.escutar();
    expect(await pedir(soquete, 'v2')).toBeNull();
    expect(await r.encerrado).toMatch(/código/);
  });

  it('defeito plantado: o código do residente que mudou no disco depois de ele subir recusa o pedido e o encerra', async () => {
    const soquete = novoSoquete();
    let versaoNoDisco = 'v1';
    const r = criarResidente({ versao: 'v1', versaoAgora: () => versaoNoDisco, soquete, ociosidadeMs: 60_000, atender: atenderEco });
    await r.escutar();
    expect((await pedir(soquete, 'v1')).codigo).toBe(0);
    versaoNoDisco = 'v2';
    expect(await pedir(soquete, 'v1')).toBeNull();
    expect(await r.encerrado).toMatch(/mudou/);
  });

  it('encerra sozinho depois do tempo sem pedido, e o soquete some', async () => {
    const soquete = novoSoquete();
    const r = criarResidente({ versao: 'v1', soquete, ociosidadeMs: 150, atender: atenderEco });
    await r.escutar();
    expect(await r.encerrado).toMatch(/sem pedido/);
    expect(await pedir(soquete, 'v1')).toBeNull();
  });

  it('encerra com o pedido de parada, sem sinal nenhum', async () => {
    const soquete = novoSoquete();
    const r = criarResidente({ versao: 'v1', soquete, ociosidadeMs: 60_000, atender: atenderEco });
    await r.escutar();
    const parada = await new Promise((ok) => {
      import('node:net').then(({ createConnection }) => {
        const c = createConnection(soquete, () => c.write('{"tipo":"parar"}\n'));
        let texto = '';
        c.on('data', (d) => { texto += d; });
        c.on('close', () => ok(texto));
      });
    });
    expect(parada).toMatch(/encerrando/);
    expect(await r.encerrado).toBe('pedido de parada');
  });

  it('o soquete leva a cópia e a versão: outra cópia ou outro código não acham o residente', () => {
    const a = soqueteDe('v1', '/repo/a');
    expect(soqueteDe('v1', '/repo/b')).not.toBe(a);
    expect(soqueteDe('v2', '/repo/a')).not.toBe(a);
    expect(soqueteDe('v1', '/repo/a')).toBe(a);
  });

  it('sem residente vivo, o pedido devolve null e o comando roda no próprio processo', async () => {
    expect(await pedir(novoSoquete(), 'v1')).toBeNull();
  });

  it('defeito plantado da revisão: o código só da página da bancada muda a versão do residente', () => {
    const raiz = join(pasta, 'raiz');
    for (const [arq, texto] of [
      ['tools/modelar/residente.mjs', "export const x = 1;\n"],
      ['tools/bancadas/harness-entry.js', "import './../../src/bancada/ambiente.js';\n"],
      ['src/bancada/ambiente.js', "export const cor = '#f2f4f3';\n"],
      ['tools/bancadas/out/sessao.json', '{}\n'],
    ]) { mkdirSync(join(raiz, arq, '..'), { recursive: true }); writeFileSync(join(raiz, arq), texto); }
    const antes = versaoDoResidente(raiz);
    expect([...assinaturaDoResidente(raiz).marcas.keys()].some((f) => f.endsWith('src/bancada/ambiente.js'))).toBe(true);
    /* a saída da captura não muda a versão */
    writeFileSync(join(raiz, 'tools/bancadas/out/sessao.json'), '{"outra": 1}\n');
    expect(versaoDoResidente(raiz)).toBe(antes);
    writeFileSync(join(raiz, 'src/bancada/ambiente.js'), "export const cor = '#ff0000';\n");
    expect(versaoDoResidente(raiz)).not.toBe(antes);
  });

  it('defeito plantado da revisão: o pedido da guarda com várias peças confere a receita de cada uma, e não só a da primeira', () => {
    const receitas = {};
    for (const nome of ['a', 'b']) {
      const dir = join(pastaNoRepositorio, `receita-${nome}`);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'parte.js'), 'export const lado = 1;\n');
      writeFileSync(join(dir, 'receita.js'), "import { lado } from './parte.js';\nexport default { PARAMS: { lado }, PASSOS: [] };\n");
      receitas[nome] = join(dir, 'receita.js');
      expect(assinaturaConfiavel(receitas[nome])).not.toBeNull();
    }
    const resolver = (peca) => { if (!receitas[peca]) throw new Error('não é receita'); return receitas[peca]; };
    const pedido = { argv: ['a', 'b'], ambiente: { ...process.env } };
    expect(recusaDoPedido(pedido, { resolver })).toBeNull();
    writeFileSync(join(pastaNoRepositorio, 'receita-b', 'parte.js'), 'export const lado = 22;\n');
    expect(recusaDoPedido(pedido, { resolver })?.motivo).toMatch(/'b' importa mudou/);
  });

  it('defeito plantado da revisão: o ambiente de quem pede diferente do do residente, numa variável que a receita lê, recusa o pedido', () => {
    const dir = join(pasta, 'receita-ambiente');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'receita.js'), 'export default { PARAMS: { alt: process.env.ZZ_ALT === "1" }, PASSOS: [] };\n');
    const resolver = () => join(dir, 'receita.js');
    const doResidente = { ZZ_ALT: undefined };
    expect(recusaDoPedido({ argv: ['x'], ambiente: {} }, { resolver, ambienteDoResidente: doResidente })).toBeNull();
    expect(recusaDoPedido({ argv: ['x'], ambiente: { ZZ_ALT: '1' } }, { resolver, ambienteDoResidente: doResidente })?.motivo).toMatch(/ZZ_ALT/);
    /* a variável que o código do residente lê também conta, com ou sem peça */
    expect(recusaDoPedido({ argv: [], ambiente: { PLAYWRIGHT_CHROMIUM: '/outro' } }, { variaveisDoCodigo: new Set(['PLAYWRIGHT_CHROMIUM']), ambienteDoResidente: {} })?.motivo).toMatch(/PLAYWRIGHT_CHROMIUM/);
  });

  it('o comando manda ao residente o ambiente dele', async () => {
    const soquete = novoSoquete();
    let recebido = null;
    const r = criarResidente({ versao: 'v1', soquete, ociosidadeMs: 60_000, atender: async (pedido, responder) => { recebido = pedido; responder({ tipo: 'fim', codigo: 0, stdout: '', stderr: '' }); } });
    await r.escutar();
    process.env.ZZ_TESTE_DO_RESIDENTE = 'sim';
    try { await pedir(soquete, 'v1'); } finally { delete process.env.ZZ_TESTE_DO_RESIDENTE; }
    expect(recebido.ambiente.ZZ_TESTE_DO_RESIDENTE).toBe('sim');
    await r.encerrar('fim do teste');
  });
});
