/* residente.test.mjs — o residente atende só o comando do mesmo código, recusa e encerra quando o código muda, encerra sozinho sem
 * pedido e com o pedido de parada, e não é achado pelo comando de outra versão ou de outra cópia. O servidor é o de verdade, num
 * soquete temporário, com um atendimento falso no lugar das ferramentas. */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { criarResidente, pedirAoResidente, soqueteDe } from './residente.mjs';

const pasta = mkdtempSync(join(tmpdir(), 'residente-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));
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
});
