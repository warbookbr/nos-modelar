/* olhar-bancada.test.mjs — validação antecipada de peças e mitigação de timeout em capturas headless. */
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { FATOR_DE_AMOSTRAGEM } from './capturar-montagem.mjs';
import * as THREE from 'three';
import { MARCADOR_DA_SAIDA, PRAZO_DE_CARGA_MS, abrirCapturaCompartilhada, prepararSaida, agendarEncerramento, ajustarCamera, comoCLI, criarDicas, lerMiras, medirParesAcusados, memoriaDaMedida, olharBancada, projetarPontos } from './olhar-bancada.mjs';
import { analisarPeca } from './analise-da-peca.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

describe('olhar-bancada — validação rápida e mitigação de timeout', () => {
  it('rejeita imediatamente peça inexistente antes de iniciar servidor ou navegador', async () => {
    let iniciouServidor = false;
    const resultado = await olharBancada({
      peca: 'peca-totalmente-inexistente-12345',
      capturarEmMemoria: true,
      dependencias: {
        createServer: async () => {
          iniciouServidor = true;
          throw new Error('Servidor não deveria ser iniciado para peça inexistente!');
        },
      },
    });

    expect(resultado.ok).toBe(false);
    expect(resultado.codigo).toBe(2);
    expect(resultado.erro.categoria).toBe('uso');
    expect(resultado.erro.mensagem).toMatch(/não encontrada no catálogo de fixtures nem em procedural/i);
    expect(iniciouServidor).toBe(false);
  });

  it('não ativa sessão se a peça solicitada for uma das fixtures do harness', async () => {
    let ativou = false;
    const servidor = {
      httpServer: { address: () => ({ port: 43123 }) },
      async listen() {},
      async close() {},
    };

    const resultado = await olharBancada({
      peca: 'fixture-visual',
      vistas: ['isometrica'],
      capturarEmMemoria: true,
      dependencias: {
        createServer: async () => servidor,
        ativarReceitaBancada: async () => { ativou = true; },
        carregarPlaywright: async () => ({
          chromium: {
            launch: async () => {
              throw new Error('Interrompido propositalmente para o teste.');
            },
          },
        }),
      },
    });

    expect(ativou).toBe(false);
    expect(resultado.ok).toBe(false);
  });

  it('auto-ativa sessão quando a peça é receita local válida', async () => {
    let ativouComAlvo = null;
    const servidor = {
      httpServer: { address: () => ({ port: 43123 }) },
      async listen() {},
      async close() {},
    };

    const resultado = await olharBancada({
      peca: 'peca-de-prova',
      vistas: ['isometrica'],
      capturarEmMemoria: true,
      dependencias: {
        createServer: async () => servidor,
        ativarReceitaBancada: async ({ alvo }) => {
          ativouComAlvo = alvo;
        },
        carregarPlaywright: async () => ({
          chromium: {
            launch: async () => {
              throw new Error('Interrompido propositalmente após validação e ativação.');
            },
          },
        }),
      },
    });

    /* O alvo é a receita resolvida, e a bicicleta virou pasta: o que a ativação
       recebe é `peca-de-prova/receita.js`. Afirmar o nome do arquivo sozinho
       voltaria a amarrar a prova à forma antiga. */
    expect(ativouComAlvo?.replaceAll('\\', '/')).toContain('peca-de-prova/receita.js');
    expect(resultado.ok).toBe(false);
    expect(resultado.erro.mensagem).toContain('Interrompido propositalmente');
  });
});

describe('dica aparece uma vez, e só quando se aplica', () => {
  it('sem achado, não existe linha nenhuma', () => {
    /* Dica que sempre aparece não é dica, é cabeçalho — e foi assim que a dica
       de resolução parou de ser lida. */
    expect(criarDicas().listar()).toEqual([]);
  });

  it('a MESMA dica em três vistas sai UMA vez, juntando as vistas', () => {
    const dicas = criarDicas();
    for (const vista of ['frontal', 'direita', 'superior']) {
      dicas.anotar('silhueta-vertical', 'silhueta vertical: ocupa 13% da largura', vista);
    }
    const lista = dicas.listar();
    expect(lista).toHaveLength(1);
    expect(lista[0].vistas).toEqual(['frontal', 'direita', 'superior']);
  });

  it('a mesma vista repetida não duplica na lista de vistas', () => {
    const dicas = criarDicas();
    dicas.anotar('cores-proximas', 'texto', 'frontal');
    dicas.anotar('cores-proximas', 'texto', 'frontal');
    expect(dicas.listar()[0].vistas).toEqual(['frontal']);
  });

  it('dicas diferentes convivem, e a sem vista fica sem vista', () => {
    const dicas = criarDicas();
    dicas.anotar('cores-proximas', 'cores', 'frontal');
    dicas.anotar('pares-alem-do-teto', '25 pares ficaram sem imagem');
    const lista = dicas.listar();
    expect(lista.map((d) => d.chave)).toEqual(['cores-proximas', 'pares-alem-do-teto']);
    expect(lista[1].vistas).toEqual([]);
  });

  it('listar devolve cópia: mexer no retorno não muda o acumulador', () => {
    const dicas = criarDicas();
    dicas.anotar('a', 'texto', 'frontal');
    dicas.listar()[0].vistas.push('invadida');
    expect(dicas.listar()[0].vistas).toEqual(['frontal']);
  });
});

describe('cada captura lê a sessão que é dela', () => {
  /* O defeito: `sessao-ativa.json` é um arquivo só por repositório, e duas capturas de peças diferentes ao mesmo tempo se pisavam. A
     segunda a ativar trocava o arquivo, e a página da primeira o lia ao subir e mostrava a peça da outra (medido: a imagem de
     `aviao-motor` saiu com a deriva). Aqui não há navegador: a ativação e a página são trocadas por gravadores, e o que se confere é o
     que decide qual peça a página vê, o arquivo que a ativação recebe e o endereço que a página abre. */
  const servidor = { httpServer: { address: () => ({ port: 43123 }) }, async listen() {}, async close() {} };

  function capturaFalsa(rotulo, registro) {
    return {
      createServer: async () => servidor,
      ativarReceitaBancada: async ({ alvo, arquivoDaSessao }) => {
        registro.ativacoes.push({ rotulo, alvo, arquivoDaSessao });
        mkdirSync(dirname(arquivoDaSessao), { recursive: true });
        writeFileSync(arquivoDaSessao, JSON.stringify({ alvo }), 'utf8');
      },
      carregarPlaywright: async () => ({
        chromium: {
          launch: async () => ({
            async newPage() {
              return {
                on() {},
                async goto(url) {
                  registro.paginas.push({ rotulo, url, arquivoExistiaAoAbrir: existsSync(registro.ativacoes.find((a) => a.rotulo === rotulo).arquivoDaSessao) });
                  throw new Error('parar depois de abrir a página');
                },
              };
            },
            async close() {},
          }),
        },
      }),
    };
  }

  async function duasCapturasAoMesmoTempo() {
    const registro = { ativacoes: [], paginas: [] };
    const [a, b] = await Promise.all([
      olharBancada({ peca: 'peca-de-prova', vistas: ['isometrica'], capturarEmMemoria: true, dependencias: capturaFalsa('a', registro) }),
      olharBancada({ peca: 'tools/fixtures/forma-do-esboco/ok/receita.js', vistas: ['isometrica'], capturarEmMemoria: true, dependencias: capturaFalsa('b', registro) }),
    ]);
    return { registro, resultados: [a, b] };
  }

  it('duas capturas de peças diferentes ao mesmo tempo gravam cada uma o arquivo de sessão dela, diferente e fora do compartilhado', async () => {
    const { registro } = await duasCapturasAoMesmoTempo();
    expect(registro.ativacoes).toHaveLength(2);
    const [a, b] = ['a', 'b'].map((r) => registro.ativacoes.find((x) => x.rotulo === r));
    expect(a.alvo.replaceAll('\\', '/')).toContain('peca-de-prova/receita.js');
    expect(b.alvo.replaceAll('\\', '/')).toContain('forma-do-esboco/ok/receita.js');
    expect(a.arquivoDaSessao).not.toBe(b.arquivoDaSessao);
    for (const { arquivoDaSessao } of [a, b]) {
      expect(relative(join(REPO, 'tools/bancadas/out/sessoes'), arquivoDaSessao).startsWith('..')).toBe(false);
      expect(arquivoDaSessao.endsWith('.json')).toBe(true);
      expect([join(REPO, 'public/sessao-ativa.json'), join(REPO, 'sessao-ativa.json')]).not.toContain(arquivoDaSessao);
    }
  });

  it('cada página abre apontada para a sessão da peça dela, pela URL, e o arquivo já existe quando ela abre', async () => {
    const { registro } = await duasCapturasAoMesmoTempo();
    expect(registro.paginas).toHaveLength(2);
    for (const rotulo of ['a', 'b']) {
      const { arquivoDaSessao } = registro.ativacoes.find((x) => x.rotulo === rotulo);
      const pagina = registro.paginas.find((x) => x.rotulo === rotulo);
      const url = new URL(pagina.url);
      expect(url.pathname).toBe('/nos-modelar/tools/bancadas/harness.html');
      expect(url.searchParams.get('sessao')).toBe(relative(REPO, arquivoDaSessao).replaceAll('\\', '/'));
      expect(pagina.arquivoExistiaAoAbrir).toBe(true);
    }
    const [a, b] = registro.paginas.map((p) => new URL(p.url).searchParams.get('sessao'));
    expect(a).not.toBe(b);
  });

  it('o arquivo de sessão da captura é apagado ao fim, também quando a captura falha', async () => {
    const { registro, resultados } = await duasCapturasAoMesmoTempo();
    expect(resultados.every((r) => r.ok === false)).toBe(true);
    for (const { arquivoDaSessao } of registro.ativacoes) expect(existsSync(arquivoDaSessao)).toBe(false);
  });

  it('a fixture do harness não tem sessão, e a sessão ativa de quem trabalha não é tocada pela captura', async () => {
    const registro = { ativacoes: [], paginas: [] };
    await olharBancada({ peca: 'fixture-visual', vistas: ['isometrica'], capturarEmMemoria: true, dependencias: capturaFalsa('f', registro) });
    expect(registro.ativacoes).toEqual([]);
    expect(new URL(registro.paginas[0]?.url ?? 'http://x/?').searchParams.has('sessao')).toBe(false);
  });
});

/* A BORDA SUAVIZADA: a página abre em dobro, e a imagem entregue, em memória ou em arquivo, é a mesma e tem o tamanho do quadro. */
describe('captura suavizada', () => {
  const ENQUADRAMENTO = { valida: true, area: 0.3, largura: 0.5, altura: 0.6, cortado: false };

  /* Uma bancada falsa: responde ao que o laço de uma vista pergunta e fotografa um degrau inclinado no tamanho do viewport vezes o
     `deviceScaleFactor` que a página abriu. */
  function infraestruturaFalsa(aberturas) {
    let abertura = { viewport: { width: 1, height: 1 } };
    const page = {
      on() {},
      async goto() {},
      async waitForFunction() {},
      async waitForTimeout() {},
      async evaluate(fn) {
        const texto = String(fn);
        if (texto.includes('pararPolling')) return undefined;
        if (texto.includes('__modelarQuadros')) return undefined;
        if (texto.includes('b.ready')) {
          return {
            ready: true, erro: null, peca: 'Peça falsa', partes: ['a'], selecaoIgnorada: [], diagnosticos: { facesSemParte: [] },
            estatisticas: { facesNeutras: 1, triangulos: 2 }, estado: null,
          };
        }
        if (texto.includes('.enquadramento()')) return { url: 'http://127.0.0.1/harness.html', enquadramento: ENQUADRAMENTO };
        throw new Error(`pergunta inesperada à página: ${texto}`);
      },
      async screenshot(opcoes) {
        expect(opcoes).toEqual({ type: 'png' });
        const fator = abertura.deviceScaleFactor ?? 1;
        const largura = abertura.viewport.width * fator;
        const altura = abertura.viewport.height * fator;
        const png = new PNG({ width: largura, height: altura });
        for (let y = 0; y < altura; y++) {
          for (let x = 0; x < largura; x++) png.data.set(y * 3 > x ? [20, 30, 40, 255] : [230, 235, 232, 255], (y * largura + x) * 4);
        }
        return PNG.sync.write(png);
      },
    };
    return {
      createServer: async () => ({ httpServer: { address: () => ({ port: 43123 }) }, async listen() {}, async close() {} }),
      carregarPlaywright: async () => ({
        chromium: { launch: async () => ({ async newPage(opcoes) { aberturas.push(opcoes); abertura = opcoes; return page; }, async close() {} }) },
      }),
    };
  }

  it('abre a página em dobro e entrega, em memória e em arquivo, o mesmo PNG no tamanho do quadro', async () => {
    const aberturas = [];
    const pasta = `tools/bancadas/out/teste-suavizacao-${process.pid}`;
    try {
      const memoria = await olharBancada({
        peca: 'fixture-visual', vistas: ['isometrica'], res: '640x360', capturarEmMemoria: true, dependencias: infraestruturaFalsa(aberturas),
      });
      expect(memoria.ok).toBe(true);
      const arquivo = await olharBancada({
        peca: 'fixture-visual', vistas: ['isometrica'], res: '640x360', saida: pasta, dependencias: infraestruturaFalsa(aberturas),
      });
      expect(arquivo.ok).toBe(true);
      expect(aberturas).toEqual([
        { viewport: { width: 640, height: 360 }, deviceScaleFactor: FATOR_DE_AMOSTRAGEM },
        { viewport: { width: 640, height: 360 }, deviceScaleFactor: FATOR_DE_AMOSTRAGEM },
      ]);
      const [captura] = memoria.resultado.capturas;
      expect(captura).toMatchObject({ largura: 640, altura: 360 });
      const gravado = join(process.cwd(), pasta, 'bancada-fixture-visual-isometrica.png');
      expect(existsSync(gravado)).toBe(true);
      /* os mesmos bytes: a captura em memória e a gravada passam pelo mesmo caminho */
      expect(readFileSync(gravado).equals(captura.dados)).toBe(true);
      const imagem = PNG.sync.read(captura.dados);
      expect([imagem.width, imagem.height]).toEqual([640, 360]);
      /* o degrau da aresta virou nível intermediário: sem a suavização só existiriam os dois tons do desenho */
      const tons = new Set();
      for (let i = 0; i < imagem.data.length; i += 4) tons.add(imagem.data[i]);
      expect(tons.size).toBeGreaterThan(2);
    } finally {
      rmSync(join(process.cwd(), pasta), { recursive: true, force: true });
    }
  }, 60_000);
});

/* A CARGA DA PÁGINA É UMA POR CHAMADA, NÃO UMA POR VISTA. Cada vista abria a página de novo, e a perua levou 257 s numa máquina parada
   com 51 capturas; o contador da dependência injetada prova quantas cargas, páginas e navegadores uma ou várias chamadas pedem. */
const REPO_DO_TESTE = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

describe('carga da página', () => {
  const ENQUADRAMENTO = { valida: true, area: 0.3, largura: 0.5, altura: 0.6, cortado: false };

  function bancadaContada({ falharPonte = false, perderPonte = false, neutroDaSessao = null, neutroDaRecarga = null } = {}) {
    const contagem = { servidores: 0, navegadores: 0, paginas: 0, cargas: 0, zoomDesfeito: 0, esperas: [], cortes: [], vistasTrocadas: 0, paginasFechadas: 0, navegadoresFechados: 0 };
    const page = {
      on() {},
      off() {},
      async goto(url) { if (url !== 'about:blank') contagem.cargas += 1; },
      async waitForFunction(fn, arg, opcoes) {
        contagem.esperas.push(opcoes);
        if (falharPonte) {
          const erro = new Error('page.waitForFunction: Timeout 5ms exceeded.');
          erro.name = 'TimeoutError';
          throw erro;
        }
      },
      async waitForTimeout() {},
      async evaluate(fn, argumento) {
        const texto = String(fn);
        if (texto.includes('typeof window.__mecanificaBancada')) return !perderPonte;
        if (texto.includes('desfazerZoomDoEnquadrar')) { contagem.zoomDesfeito = (contagem.zoomDesfeito ?? 0) + 1; return false; }
        if (texto.includes('getBoundingClientRect')) { contagem.projecoes = (contagem.projecoes ?? 0) + 1; return { pixels: argumento.map((_, i) => [10 + i, 20 + i]), quadro: [64, 36] }; }
        if (texto.includes('__modelarAjustarCamera = ')) return undefined;
        if (texto.includes('__modelarAjuste')) return { dentroDaPeca: false };
        if (texto.includes('.corte(')) { contagem.cortes.push(argumento); return argumento; }
        if (texto.includes('definirVista')) { contagem.vistasTrocadas += 1; return undefined; }
        if (texto.includes('pararPolling')) return undefined;
        if (texto.includes('carregarPayloadSessao')) { contagem.recargas = (contagem.recargas ?? 0) + 1; return { origem: neutroDaRecarga, carregado: true }; }
        if (texto.includes('__modelarQuadros')) return undefined;
        if (texto.includes('b.ready')) {
          return {
            ready: true, erro: null, peca: 'Peça falsa', partes: ['a'], selecaoIgnorada: [], diagnosticos: { facesSemParte: [] },
            estatisticas: { facesNeutras: 1, triangulos: 2 }, estado: null, neutroDaSessao,
          };
        }
        if (texto.includes('.enquadramento()')) return { url: 'http://127.0.0.1/harness.html', enquadramento: ENQUADRAMENTO };
        if (/auditoria|selecionar|enquadrar|focar/.test(texto)) return null;
        throw new Error(`pergunta inesperada à página: ${texto}`);
      },
      async screenshot() {
        const png = new PNG({ width: 64, height: 36 });
        png.data.fill(200);
        return PNG.sync.write(png);
      },
      async close() { contagem.paginasFechadas += 1; },
    };
    const dependencias = {
      createServer: async () => {
        contagem.servidores += 1;
        return { httpServer: { address: () => ({ port: 43123 }) }, async listen() {}, async close() {} };
      },
      carregarPlaywright: async () => ({
        chromium: {
          launch: async () => {
            contagem.navegadores += 1;
            return { async newPage() { contagem.paginas += 1; return page; }, async close() { contagem.navegadoresFechados += 1; } };
          },
        },
      }),
    };
    return { contagem, dependencias };
  }

  const comum = { peca: 'fixture-visual', res: '640x360', auditoria: true, capturarEmMemoria: true };

  it('várias vistas de uma chamada carregam a página uma vez e trocam a câmera pela ponte', async () => {
    const { contagem, dependencias } = bancadaContada();
    const resposta = await olharBancada({ ...comum, vistas: ['isometrica', 'frontal', 'direita', 'superior'], dependencias });
    expect(resposta.ok).toBe(true);
    expect(resposta.resultado.capturas).toHaveLength(4);
    expect(contagem).toMatchObject({ cargas: 1, paginas: 1, vistasTrocadas: 3 });
    expect(resposta.resultado.cargasDePagina).toBe(1);
  });

  it('com a captura compartilhada, o servidor e o navegador sobem uma vez e a página da mesma peça é reaproveitada', async () => {
    const { contagem, dependencias } = bancadaContada();
    const compartilhada = await abrirCapturaCompartilhada({ dependencias });
    try {
      for (const vistas of [['isometrica', 'frontal'], ['traseira'], ['esquerda', 'superior']]) {
        const resposta = await olharBancada({ ...comum, vistas, compartilhada, dependencias });
        expect(resposta.ok).toBe(true);
      }
      /* uma chamada com outro quadro não reaproveita a página, e abre uma nova */
      const outroQuadro = await olharBancada({ ...comum, res: '800x450', vistas: ['direita'], compartilhada, dependencias });
      expect(outroQuadro.ok).toBe(true);
    } finally {
      await compartilhada.fechar();
    }
    expect(contagem).toMatchObject({ servidores: 1, navegadores: 1, cargas: 2, paginas: 2, navegadoresFechados: 1 });
    /* as duas páginas se fecharam, e o navegador só no `fechar` de quem o abriu */
    expect(contagem.paginasFechadas).toBe(2);
  });

  it('a chamada com enquadrar vale junto da revisão e divide a página com as outras, e quem recebe a página usada desfaz o zoom antes', async () => {
    const { contagem, dependencias } = bancadaContada();
    const compartilhada = await abrirCapturaCompartilhada({ dependencias });
    const { auditoria: _auditoria, ...semAuditoria } = comum;
    try {
      /* as capturas da peça sozinha do pacote do crítico: a revisão e três chamadas de auditoria, todas enquadradas, numa página só */
      const revisao = await olharBancada({ ...semAuditoria, revisar: true, enquadrar: true, compartilhada, dependencias });
      expect(revisao.ok).toBe(true);
      expect(revisao.resultado.capturas).toHaveLength(4);
      /* a primeira chamada abre a página, e não há zoom a desfazer */
      expect(contagem.zoomDesfeito).toBe(0);
      for (const extra of [{ vistas: ['traseira'] }, { vistas: ['esquerda'] }, { vistas: ['isometrica'], arame: true }]) {
        const resposta = await olharBancada({ ...comum, projecao: 'ortografica', enquadrar: true, compartilhada, dependencias, ...extra });
        expect(resposta.ok).toBe(true);
      }
      /* a chamada sem enquadrar (a vista isolada de uma parte) usa a mesma página, e o zoom é desfeito uma vez por chamada que a recebe */
      const semEnquadrar = await olharBancada({ ...comum, projecao: 'ortografica', vistas: ['direita', 'frontal'], compartilhada, dependencias });
      expect(semEnquadrar.ok).toBe(true);
      expect(contagem).toMatchObject({ cargas: 1, paginas: 1, zoomDesfeito: 4 });
    } finally {
      await compartilhada.fechar();
    }
    expect(contagem).toMatchObject({ servidores: 1, navegadores: 1 });
    /* o enquadrar continua recusado com o que decide o quadro */
    const comFoco = await olharBancada({ ...comum, enquadrar: true, focar: true, selecionadas: 'a', dependencias });
    expect(comFoco.ok).toBe(false);
    expect(JSON.stringify(comFoco)).toContain('--enquadrar não se mistura com --par, --mirar nem --focar: eles já decidem o quadro.');
  });

  it('a análise inteira (18 vistas e a parte isolada) carrega a página e a peça uma vez, num servidor e num navegador só', async () => {
    const { contagem, dependencias } = bancadaContada();
    const compartilhada = await abrirCapturaCompartilhada({ dependencias });
    const pasta = join(REPO_DO_TESTE, 'tools/bancadas/out/analise-fixture-visual');
    try {
      const r = await analisarPeca({ peca: 'fixture-visual', parte: 'a', olhar: (o) => olharBancada({ ...o, compartilhada, dependencias }) });
      expect(r.ok).toBe(true);
      expect(r.manifesto.arquivos).toHaveLength(24);
      expect(r.cargasDePagina).toBe(1);
      expect(r.manifesto.cargasDePagina).toBe(1);
    } finally {
      await compartilhada.fechar();
      rmSync(pasta, { recursive: true, force: true });
    }
    expect(contagem).toMatchObject({ servidores: 1, navegadores: 1, cargas: 1, paginas: 1 });
    /* as 17 trocas de vista da análise (18 mais a da parte isolada, menos a que abre a página) correm na página já aberta */
    expect(contagem.vistasTrocadas).toBeGreaterThanOrEqual(17);
  });

  it('o zoom em mm projeta os 8 cantos da caixa em cada vista, e o relato da vista traz o quadro e os pixels', async () => {
    const { contagem, dependencias } = bancadaContada();
    const cantos = [[0, 0, 0], [1, 1, 1], [2, 2, 2]];
    const r = await olharBancada({ ...comum, vistas: ['frontal', 'direita'], projetar: cantos, dependencias });
    expect(r.ok).toBe(true);
    expect(r.resultado.vistas.map((v) => v.projecaoMm)).toEqual([
      { pixels: [[10, 20], [11, 21], [12, 22]], quadro: [64, 36] }, { pixels: [[10, 20], [11, 21], [12, 22]], quadro: [64, 36] },
    ]);
    expect(contagem.projecoes).toBe(2);
    const sem = await olharBancada({ ...comum, vistas: ['frontal'], dependencias });
    expect(sem.resultado.vistas[0].projecaoMm).toBeUndefined();
  });

  it('o relato diz se a página leu o neutro gravado pela ativação ou executou a receita, e o aviso da ativação aparece', async () => {
    const comReceita = { ...comum, peca: 'peca-de-prova', vistas: ['isometrica'] };
    const ativar = async () => ({ avisos: ['o neutro não foi gravado ao lado da sessão (disco cheio); a página executa a receita.'] });
    const medir = async () => ({ pares: [], origem: 'medidos', segundos: 0 });
    const gravado = bancadaContada({ neutroDaSessao: { origem: 'gravado', arquivo: 'tools/bancadas/out/sessoes/x.neutro.json' } });
    const lido = await olharBancada({ ...comReceita, dependencias: { ...gravado.dependencias, ativarReceitaBancada: async () => ({}), medirParesAcusados: medir } });
    expect(lido.resultado.neutroDaPagina).toMatchObject({ origem: 'gravado' });
    expect(lido.stdout).toMatch(/página: neutro lido do arquivo que a ativação gravou \(tools\/bancadas\/out\/sessoes\/x\.neutro\.json\); a receita não executou na página/);
    const executado = bancadaContada({ neutroDaSessao: { origem: 'executado', motivo: 'o servidor respondeu 404' } });
    const rodou = await olharBancada({ ...comReceita, dependencias: { ...executado.dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medir } });
    expect(rodou.resultado.neutroDaPagina).toMatchObject({ origem: 'executado' });
    expect(rodou.stdout).toMatch(/página: receita executada na página \(o neutro gravado não serviu: o servidor respondeu 404\)/);
    expect(rodou.stderr).toMatch(/ativação: aviso: o neutro não foi gravado ao lado da sessão \(disco cheio\)/);
  });

  it('--sem-cache desliga também o cache por prefixo na ativação e na medida', async () => {
    const { dependencias } = bancadaContada();
    const recebidos = [];
    const ativar = async (o) => { recebidos.push({ cache: o.cache, cachePorPrefixo: o.cachePorPrefixo }); };
    const medir = async () => ({ pares: [], origem: 'medidos', segundos: 0 });
    const comReceita = { ...comum, peca: 'peca-de-prova', vistas: ['isometrica'] };
    await olharBancada({ ...comReceita, cacheDeContatos: false, dependencias: { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medir } });
    await olharBancada({ ...comReceita, dependencias: { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medir } });
    expect(recebidos).toEqual([{ cache: false, cachePorPrefixo: false }, { cache: true, cachePorPrefixo: true }]);
    const criar = () => ({ memoria: { marca: 'memoria' } });
    expect(memoriaDaMedida('/x/receita.js', { cache: false, criar })).toBeNull();
    expect(memoriaDaMedida('/x/receita.js', { cache: true, criar })).toEqual({ marca: 'memoria' });
  });

  it('defeito plantado da revisão: com a abertura compartilhada (o residente), --sem-cache ativa a receita e mede os contatos de novo', async () => {
    const { dependencias } = bancadaContada();
    let ativacoes = 0; let medicoes = 0;
    const ativar = async () => { ativacoes += 1; return {}; };
    const medir = async () => { medicoes += 1; return { pares: [], origem: 'medidos', segundos: 0 }; };
    const comReceita = { ...comum, peca: 'peca-de-prova', vistas: ['isometrica'] };
    const compartilhada = await abrirCapturaCompartilhada({ dependencias });
    try {
      const deps = { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medir };
      await olharBancada({ ...comReceita, compartilhada, dependencias: deps });
      await olharBancada({ ...comReceita, compartilhada, dependencias: deps });
      expect([ativacoes, medicoes]).toEqual([1, 1]);
      await olharBancada({ ...comReceita, cacheDeContatos: false, compartilhada, dependencias: deps });
      expect([ativacoes, medicoes]).toEqual([2, 2]);
      expect(compartilhada.sessoes.size).toBe(1);
    } finally {
      await compartilhada.fechar();
    }
  });

  it('defeito plantado: a página reaproveitada que não acha uma parte apagada da pasta executa a receita, e a captura segue dizendo isso', async () => {
    const medir = async () => ({ pares: [], origem: 'medidos', segundos: 0 });
    /* a ativação de verdade grava a sessão; esta grava uma mínima, que a recarga lê */
    const ativar = async (o) => { writeFileSync(o.arquivoDaSessao, '{}'); return {}; };
    const comReceita = { ...comum, peca: 'peca-de-prova', vistas: ['isometrica'] };
    for (const [neutroDaRecarga, esperado] of [
      [{ origem: 'executado', motivo: 'sem partes/abc.bin' }, true],
      [{ origem: 'gravado', arquivo: 'x.neutro.bin' }, true],
      [null, false],
    ]) {
      const { contagem, dependencias } = bancadaContada({ neutroDaSessao: { origem: 'gravado', arquivo: 'x.neutro.bin' }, neutroDaRecarga });
      const compartilhada = await abrirCapturaCompartilhada({ dependencias });
      try {
        const deps = { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medir };
        expect((await olharBancada({ ...comReceita, compartilhada, dependencias: deps })).ok).toBe(true);
        const segunda = await olharBancada({ ...comReceita, cacheDeContatos: false, compartilhada, dependencias: deps });
        expect(contagem.recargas).toBe(1);
        expect(segunda.ok).toBe(esperado);
        if (neutroDaRecarga?.origem === 'executado') expect(segunda.stdout).toMatch(/executou a receita na página \(o neutro gravado não serviu: sem partes\/abc\.bin\)/);
      } finally {
        await compartilhada.fechar();
      }
    }
  });

  it('defeito plantado: a captura, compartilhada ou não, apaga ao fechar a sessão, o neutro em texto e a cabeça do neutro por partes', async () => {
    const medir = async () => ({ pares: [], origem: 'medidos', segundos: 0 });
    const gravados = [];
    const ativar = async (o) => {
      const base = o.arquivoDaSessao.slice(0, -'.json'.length);
      for (const f of [o.arquivoDaSessao, `${base}.neutro.json`, `${base}.neutro.bin`]) { writeFileSync(f, '{}'); gravados.push(f); }
      return {};
    };
    const comReceita = { ...comum, peca: 'peca-de-prova', vistas: ['isometrica'] };
    const { dependencias } = bancadaContada({ neutroDaSessao: { origem: 'gravado', arquivo: 'x.neutro.bin' } });
    const deps = { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medir };
    try {
      expect((await olharBancada({ ...comReceita, dependencias: deps })).ok).toBe(true);
      expect(gravados.filter(existsSync)).toEqual([]);
      const compartilhada = await abrirCapturaCompartilhada({ dependencias });
      try {
        expect((await olharBancada({ ...comReceita, compartilhada, dependencias: deps })).ok).toBe(true);
        expect(gravados.filter(existsSync)).toHaveLength(3);
      } finally {
        await compartilhada.fechar();
      }
      expect(gravados.filter(existsSync)).toEqual([]);
    } finally {
      /* a falha (o defeito plantado) não deixa o arquivo na pasta das sessões */
      for (const f of gravados) rmSync(f, { force: true });
    }
  });

  it('a medida de contatos de uma receita diz no relato se foi medida agora, lida do cache ou pulada, e a pulada não chama a medida', async () => {
    const { dependencias } = bancadaContada();
    let medicoes = 0;
    const medirParesAcusadosFalso = (origem) => async () => { medicoes += 1; return { pares: [['a', 'b']], origem, segundos: 1.234 }; };
    const comReceita = { ...comum, peca: 'peca-de-prova', vistas: ['isometrica'] };
    const ativar = async () => {};
    const agora = await olharBancada({ ...comReceita, dependencias: { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medirParesAcusadosFalso('medidos') } });
    expect(agora.resultado.contatos).toEqual({ estado: 'medidos', pares: 1, segundos: 1.2 });
    expect(agora.resultado.paresAcusados).toEqual([['a', 'b']]);
    expect(agora.stdout).toMatch(/contatos: medidos agora em 1\.2 s, 1 par/);
    const cache = await olharBancada({ ...comReceita, dependencias: { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medirParesAcusadosFalso('do-cache') } });
    expect(cache.resultado.contatos.estado).toBe('do-cache');
    expect(cache.stdout).toMatch(/contatos: lidos do cache/);
    expect(medicoes).toBe(2);
    const pulada = await olharBancada({ ...comReceita, medirContatos: false, dependencias: { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: medirParesAcusadosFalso('medidos') } });
    expect(medicoes).toBe(2);
    expect(pulada.resultado.contatos).toEqual({ estado: 'pulados' });
    expect(pulada.resultado.paresAcusados).toBeNull();
    expect(pulada.stdout).toMatch(/contatos: NÃO medidos \(--sem-contatos\).*falta de medida, não por falta de achado/);
    const falha = await olharBancada({ ...comReceita, dependencias: { ...dependencias, ativarReceitaBancada: ativar, medirParesAcusados: async () => { throw new Error('a receita não executa\nresto'); } } });
    expect(falha.resultado.contatos).toEqual({ estado: 'falhou', motivo: 'a receita não executa' });
    expect(falha.resultado.paresAcusados).toBeNull();
    expect(falha.stdout).toMatch(/falta de medida, não por falta de achado/);
    /* peça sem receita (fixture do harness): nada a medir, e o relato diz isso */
    const semReceita = await olharBancada({ ...comum, vistas: ['isometrica'], dependencias });
    expect(semReceita.resultado.contatos).toEqual({ estado: 'sem-receita' });
  });

  it('a página que perdeu a ponte no meio da chamada (recarregou) falha dizendo isso, e não com um erro de página', async () => {
    const { dependencias } = bancadaContada({ perderPonte: true });
    const resposta = await olharBancada({ ...comum, vistas: ['isometrica', 'frontal'], dependencias });
    expect(resposta.ok).toBe(false);
    expect(resposta.erro.mensagem).toMatch(/perdeu a ponte antes da vista frontal.*repita a captura/);
  });

  it('a vista de corte liga o plano uma vez, pela ponte, para todas as vistas da chamada', async () => {
    const { contagem, dependencias } = bancadaContada();
    const resposta = await olharBancada({
      ...comum, vistas: ['traseira', 'frontal'], corte: { eixo: 'z', posicao: 0, lado: 'mais' }, dependencias,
    });
    expect(resposta.ok).toBe(true);
    expect(contagem.cortes).toEqual([{ eixo: 'z', posicao: 0, lado: 'mais' }]);
    expect(resposta.resultado.capturas).toHaveLength(2);
  });

  it('a vista de corte recusa pedido mal formado e a mistura com arame na própria chamada', async () => {
    const { dependencias } = bancadaContada();
    const ruim = await olharBancada({ ...comum, corte: { eixo: 'k', posicao: 1 }, dependencias });
    expect(ruim.erro.mensagem).toMatch(/eixo "k" não existe/);
    const misturado = await olharBancada({ ...comum, corte: { eixo: 'z', posicao: 1 }, arame: 'raio-x', dependencias });
    expect(misturado.erro.mensagem).toMatch(/não se mistura com --arame/);
  });

  it('o prazo de carga vai como opção do Playwright e o estouro diz a etapa, o tempo e quantas imagens faltavam', async () => {
    const { contagem, dependencias } = bancadaContada({ falharPonte: true });
    const resposta = await olharBancada({ ...comum, vistas: ['isometrica', 'frontal'], prazoDeCargaMs: 5, dependencias });
    expect(resposta.ok).toBe(false);
    expect(resposta.erro.codigo).toBe('tempo_esgotado');
    expect(resposta.erro.mensagem).toMatch(/prazo de 5 ms/);
    expect(resposta.erro.mensagem).toMatch(/etapa: esperar a ponte da bancada/);
    expect(resposta.erro.mensagem).toMatch(/peça 'fixture-visual'/);
    expect(resposta.erro.mensagem).toMatch(/vista 'isometrica'/);
    expect(resposta.erro.mensagem).toMatch(/\d+ ms gastos nesta captura/);
    expect(resposta.erro.mensagem).toMatch(/0 de 2 imagens feitas, faltavam 2/);
    expect(resposta.erro.mensagem).toMatch(/repita com --prazo=<segundos>/);
    expect(contagem.esperas.every((opcoes) => opcoes.timeout === 5)).toBe(true);
    expect(PRAZO_DE_CARGA_MS).toBeGreaterThan(30_000);
  });
});

describe('a vista de corte', () => {
  async function recusa(argv) {
    const resposta = await comoCLI(argv);
    expect(resposta.ok).toBe(false);
    expect(resposta.codigo).toBe(2);
    expect(resposta.erro.categoria).toBe('uso');
    return resposta.erro.mensagem;
  }

  it('recusa eixo inválido, posição não numérica, corte sem posição e lado inválido', async () => {
    expect(await recusa(['fixture-visual', '--corte=w:0'])).toMatch(/eixo "w" não existe; use x, y, z/);
    expect(await recusa(['fixture-visual', '--corte=z:meio'])).toMatch(/posição "meio" não é um número/);
    expect(await recusa(['fixture-visual', '--corte=z:'])).toMatch(/posição "" não é um número/);
    expect(await recusa(['fixture-visual', '--corte=z'])).toMatch(/pede <eixo>:<posição em mm>/);
    expect(await recusa(['fixture-visual', '--corte=z:0', '--corte-lado=frente'])).toMatch(/use mais ou menos/);
    expect(await recusa(['fixture-visual', '--corte-lado=mais'])).toMatch(/só vale junto de --corte/);
  });

  it('recusa a mistura com arame, raio X, par e análise, antes de abrir servidor ou navegador', async () => {
    expect(await recusa(['fixture-visual', '--corte=z:0', '--arame'])).toMatch(/não se mistura com --arame/);
    expect(await recusa(['fixture-visual', '--corte=z:0', '--raio-x'])).toMatch(/não se mistura com --arame/);
    expect(await recusa(['fixture-visual', '--corte=z:0', '--par=a,b'])).toMatch(/não se mistura com --par/);
    expect(await recusa(['fixture-visual', '--corte=z:0', '--analise'])).toMatch(/não se mistura com --analise/);
  });
});

describe('o zoom da análise pela linha de comando', () => {
  it('recusa a caixa ambígua com o que escrever, antes de abrir servidor ou navegador', async () => {
    const r = await comoCLI(['--analise', 'peca-de-prova', '--zoom=frontal:900,1200,-300,1100,1500,300']);
    expect(r.ok).toBe(false);
    expect(r.codigo).toBe(2);
    expect(r.stderr).toMatch(/Escreva --zoom=frontal:mm:900,1200,-300,1100,1500,300/);
    const curta = await comoCLI(['--analise', 'peca-de-prova', '--zoom=frontal:mm:1,2,3,4']);
    expect(curta.stderr).toMatch(/escreva sem o mm/);
  });
});

describe('a saída que a bancada criou e --sobrescrever', () => {
  const comRaiz = (fazer) => {
    const raiz = mkdtempSync(join(tmpdir(), 'saida-da-bancada-'));
    try { return fazer(raiz); } finally { rmSync(raiz, { recursive: true, force: true }); }
  };
  const preparar = (raiz, rel, opcoes = {}) => prepararSaida({ saida: join(raiz, rel), declarada: true, raiz, protegidas: [join(raiz, 'tools/bancadas/out')], ...opcoes });

  it('a pasta de --saida que nasce na captura leva o marcador, e --sobrescrever a apaga e refaz com ele', () => comRaiz((raiz) => {
    expect(preparar(raiz, 'tmp/rodada')).toEqual({ existia: false, apagada: false, marcada: true });
    expect(existsSync(join(raiz, 'tmp/rodada', MARCADOR_DA_SAIDA))).toBe(true);
    writeFileSync(join(raiz, 'tmp/rodada/bancada-peca-direita.png'), 'velha');
    expect(preparar(raiz, 'tmp/rodada', { sobrescrever: true })).toEqual({ existia: true, apagada: true, marcada: true });
    expect(readdirSync(join(raiz, 'tmp/rodada'))).toEqual([MARCADOR_DA_SAIDA]);
  }));

  it('recusa, dizendo o caminho, a pasta que a bancada não criou, e não apaga nada dela', () => comRaiz((raiz) => {
    mkdirSync(join(raiz, 'tmp/minha'), { recursive: true });
    writeFileSync(join(raiz, 'tmp/minha/nota.txt'), 'da pessoa');
    expect(() => preparar(raiz, 'tmp/minha', { sobrescrever: true })).toThrow(/--sobrescrever recusou 'tmp\/minha': a pasta não tem o marcador \.saida-da-bancada/);
    expect(readFileSync(join(raiz, 'tmp/minha/nota.txt'), 'utf8')).toBe('da pessoa');
    /* sem --sobrescrever a captura grava na pasta que já existia, sem marcá-la como da bancada */
    expect(preparar(raiz, 'tmp/minha')).toEqual({ existia: true, apagada: false, marcada: false });
    expect(existsSync(join(raiz, 'tmp/minha', MARCADOR_DA_SAIDA))).toBe(false);
  }));

  it('nunca apaga a pasta padrão, nem pasta que a contenha, nem sem --saida declarada', () => comRaiz((raiz) => {
    const padrao = join(raiz, 'tools/bancadas/out');
    mkdirSync(padrao, { recursive: true });
    writeFileSync(join(padrao, MARCADOR_DA_SAIDA), '');
    expect(() => preparar(raiz, 'tools/bancadas/out', { sobrescrever: true })).toThrow(/contém a saída padrão/);
    expect(() => preparar(raiz, 'tools', { sobrescrever: true })).toThrow(/contém a saída padrão/);
    expect(() => preparar(raiz, 'tmp/x', { sobrescrever: true, declarada: false })).toThrow(/--sobrescrever exige --saida/);
    expect(existsSync(padrao)).toBe(true);
  }));

  it('pela linha de comando, recusa a mistura com --analise e o uso sem --saida antes de abrir servidor ou navegador', async () => {
    const comAnalise = await comoCLI(['--analise', 'peca-de-prova', '--sobrescrever']);
    expect(comAnalise.codigo).toBe(2);
    expect(comAnalise.stderr).toMatch(/--sobrescrever não se mistura com --analise/);
    const semSaida = await comoCLI(['peca-de-prova', '--sobrescrever', '--vistas=direita']);
    expect(semSaida.codigo).toBe(2);
    expect(semSaida.stderr).toMatch(/--sobrescrever exige --saida/);
  });
});

describe('a ajuda da bancada', () => {
  it('cita toda opção e toda bandeira que o comando aceita', async () => {
    const { AJUDA, OPCOES_DA_CLI, BANDEIRAS_DA_CLI } = await import('./olhar-bancada.mjs');
    const faltando = [...OPCOES_DA_CLI, ...BANDEIRAS_DA_CLI].filter((nome) => !AJUDA.includes(`--${nome}`));
    expect(faltando).toEqual([]);
  });
});

describe('a câmera que mira um ponto e a isométrica de trás', () => {
  const ENQUADRAMENTO = { valida: true, area: 0.3, largura: 0.5, altura: 0.6, cortado: false };

  /* a bancada falsa, que guarda cada ajuste de câmera que a ferramenta mandou à página e o endereço que ela abriu */
  function bancadaDosAjustes() {
    const registro = { ajustes: [], urls: [], trocadas: [] };
    const page = {
      on() {}, off() {},
      async goto(url) { if (url !== 'about:blank') registro.urls.push(url); },
      async waitForFunction() {},
      async waitForTimeout() {},
      async evaluate(fn, argumento) {
        const texto = String(fn);
        if (Array.isArray(argumento) && argumento.length === 4 && typeof argumento[0] === 'number') { if (argumento[3]) registro.ajustes.push(argumento[3]); return true; }
        if (texto.includes('typeof window.__mecanificaBancada')) return true;
        if (texto.includes('__modelarAjustarCamera = ')) return undefined;
        if (texto.includes('__modelarAjuste')) return { dentroDaPeca: false };
        if (texto.includes('definirVista')) { registro.trocadas.push(argumento); return undefined; }
        if (texto.includes('pararPolling')) return undefined;
        if (texto.includes('__modelarQuadros')) return undefined;
        if (texto.includes('b.ready')) {
          return { ready: true, erro: null, peca: 'Peça falsa', partes: ['a'], selecaoIgnorada: [], diagnosticos: { facesSemParte: [] }, estatisticas: { facesNeutras: 1, triangulos: 2 }, estado: null };
        }
        if (texto.includes('.enquadramento()')) return { url: 'http://127.0.0.1/harness.html', enquadramento: ENQUADRAMENTO };
        if (/auditoria|selecionar|enquadrar|focar/.test(texto)) return null;
        throw new Error(`pergunta inesperada à página: ${texto}`);
      },
      async screenshot() { const png = new PNG({ width: 64, height: 36 }); png.data.fill(200); return PNG.sync.write(png); },
      async close() {},
    };
    const dependencias = {
      createServer: async () => ({ httpServer: { address: () => ({ port: 43123 }) }, async listen() {}, async close() {} }),
      carregarPlaywright: async () => ({ chromium: { launch: async () => ({ async newPage() { return page; }, async close() {} }) } }),
    };
    return { registro, dependencias };
  }
  const comum = { peca: 'fixture-visual', res: '640x360', auditoria: true, capturarEmMemoria: true };

  it('recusa o pedido mal formado antes de abrir servidor ou navegador', async () => {
    const casos = [
      [{ mirar: '1200,900' }, /--mirar pede x,y,z em milímetros/],
      [{ mirar: '1,2,x' }, /--mirar pede x,y,z em milímetros/],
      [{ mirar: '1,2,3', distancia: '0' }, /--distancia pede milímetros maiores que zero/],
      [{ distancia: '300' }, /--distancia só vale junto de --mirar/],
      [{ mirar: '1,2,3', focar: true, selecionadas: 'a' }, /--mirar não se mistura com --focar/],
      [{ mirar: '1,2,3', revisar: true }, /--mirar não se mistura com --revisar/],
      [{ mirar: '1,2,3', par: 'a,b' }, /--mirar não se mistura com --par/],
    ];
    for (const [pedido, mensagem] of casos) {
      let abriu = false;
      const r = await olharBancada({ ...comum, ...pedido, dependencias: { createServer: async () => { abriu = true; throw new Error('não devia abrir'); } } });
      expect(r.codigo).toBe(2);
      expect(r.erro.mensagem).toMatch(mensagem);
      expect(abriu).toBe(false);
    }
    const pelaCLI = await comoCLI(['fixture-visual', '--mirar=1,2,3', '--analise']);
    expect(pelaCLI.codigo).toBe(2);
    expect(pelaCLI.stderr).toContain('--mirar não se mistura com --analise');
  });

  it('manda à página o ponto em mm, a distância (600 mm por padrão) e a direção de cada vista, e a captura sai com o ponto no nome', async () => {
    const { registro, dependencias } = bancadaDosAjustes();
    const r = await olharBancada({ ...comum, mirar: '1200,900,-300', vistas: ['direita', 'isometrica-traseira'], dependencias });
    expect(r.ok).toBe(true);
    expect(registro.ajustes).toEqual([
      { mirar: { mm: [1200, 900, -300], distanciaMm: 600, direcao: [1, 0, 0] } },
      { mirar: { mm: [1200, 900, -300], distanciaMm: 600, direcao: [-1, 0.72, -1] } },
    ]);
    const comDistancia = await olharBancada({ ...comum, mirar: [10, 20, 30], distancia: 150, vistas: ['frontal'], dependencias: bancadaDosAjustes().dependencias });
    expect(comDistancia.ok).toBe(true);
    const emArquivo = await olharBancada({ peca: 'fixture-visual', res: '640x360', auditoria: true, mirar: '1200,-900.5,0', distancia: 250, vistas: ['direita'], saida: 'tools/bancadas/out/teste-da-mira', dependencias: bancadaDosAjustes().dependencias });
    expect(emArquivo.resultado.arquivos[0]).toMatch(/bancada-fixture-visual-direita-mira-1200_m900p5_0-d250\.png$/);
    rmSync(join(REPO, 'tools/bancadas/out/teste-da-mira'), { recursive: true, force: true });
  });

  it('lê várias miras separadas por /, com a distância de cada uma no quarto número, e recusa a lista mal formada ou repetida', () => {
    expect(lerMiras('1,2,3/4,5,6,80; 7,8,9', 150)).toEqual([
      { mm: [1, 2, 3], distanciaMm: 150 }, { mm: [4, 5, 6], distanciaMm: 80 }, { mm: [7, 8, 9], distanciaMm: 150 },
    ]);
    expect(lerMiras([[1, 2, 3, 40], [4, 5, 6]])).toEqual([{ mm: [1, 2, 3], distanciaMm: 40 }, { mm: [4, 5, 6], distanciaMm: 600 }]);
    expect(lerMiras([1, 2, 3])).toEqual([{ mm: [1, 2, 3], distanciaMm: 600 }]);
    expect(lerMiras(null)).toEqual([]);
    expect(() => lerMiras('1,2,3/4,5')).toThrow(/--mirar pede x,y,z.*separadas por \/; veio "1,2,3\/4,5"/);
    expect(() => lerMiras('1,2,3,0')).toThrow(/a distância da mira 1,2,3 pede milímetros maiores que zero/);
    expect(() => lerMiras('1,2,3/1,2,3,600')).toThrow(/repete a mira 1,2,3,600/);
    expect(() => lerMiras(null, 300)).toThrow(/--distancia só vale junto de --mirar/);
  });

  it('várias miras numa chamada tiram cada vista em cada mira na mesma página, uma carga só, e cada imagem leva a mira dela no nome e no relato', async () => {
    const { registro, dependencias } = bancadaDosAjustes();
    const r = await olharBancada({ ...comum, mirar: '10,20,30,50/-40,0,5', distancia: 90, vistas: ['isometrica', 'superior'], dependencias });
    expect(r.ok).toBe(true);
    expect(registro.urls).toHaveLength(1);
    expect(registro.ajustes.map((a) => [a.mirar.mm, a.mirar.distanciaMm])).toEqual([[[10, 20, 30], 50], [[10, 20, 30], 50], [[-40, 0, 5], 90], [[-40, 0, 5], 90]]);
    const direcoes = registro.ajustes.map((a) => a.mirar.direcao.join());
    expect([direcoes[0] === direcoes[2], direcoes[1] === direcoes[3], direcoes[0] === direcoes[1]]).toEqual([true, true, false]);
    expect(r.resultado.capturas.map((c) => [c.nome, c.mira.mm])).toEqual([
      ['isometrica', [10, 20, 30]], ['superior', [10, 20, 30]], ['isometrica', [-40, 0, 5]], ['superior', [-40, 0, 5]],
    ]);
    expect(r.resultado.vistas.map((v) => v.mira.distanciaMm)).toEqual([50, 50, 90, 90]);
    const emArquivo = await olharBancada({ peca: 'fixture-visual', res: '640x360', auditoria: true, mirar: '1,2,3/4,5,6,80', vistas: ['direita'], saida: 'tools/bancadas/out/teste-das-miras', dependencias: bancadaDosAjustes().dependencias });
    try {
      expect(emArquivo.resultado.arquivos.map((a) => a.split('/').pop())).toEqual([
        'bancada-fixture-visual-direita-mira-1_2_3-d600.png', 'bancada-fixture-visual-direita-mira-4_5_6-d80.png',
      ]);
      expect(emArquivo.resultado.arquivos.every((a) => existsSync(a))).toBe(true);
    } finally {
      rmSync(join(REPO, 'tools/bancadas/out/teste-das-miras'), { recursive: true, force: true });
    }
    const mesmoNome = await olharBancada({ ...comum, capturarEmMemoria: false, saida: 'tools/bancadas/out/teste-das-miras', mirar: '1,2,3/1.01,2,3', vistas: ['direita'], dependencias: bancadaDosAjustes().dependencias });
    expect(mesmoNome.codigo).toBe(2);
    expect(mesmoNome.erro.mensagem).toMatch(/duas miras da lista dão o mesmo nome de imagem/);
    rmSync(join(REPO, 'tools/bancadas/out/teste-das-miras'), { recursive: true, force: true });
  });

  it('a isométrica de trás abre a página na isométrica, gira a câmera na página e a segunda vista troca para a isométrica, sem pedir uma vista que a bancada não tem', async () => {
    const { registro, dependencias } = bancadaDosAjustes();
    const r = await olharBancada({ ...comum, vistas: ['isometrica-traseira', 'isometrica-traseira'], dependencias });
    expect(r.ok).toBe(true);
    expect(registro.urls).toHaveLength(1);
    expect(registro.urls[0]).not.toMatch(/vista=/);
    expect(registro.trocadas).toEqual(['isometrica']);
    expect(registro.ajustes).toEqual([{ giro: true, fora: false }, { giro: true, fora: false }]);
    const semAjuste = bancadaDosAjustes();
    await olharBancada({ ...comum, vistas: ['isometrica', 'direita'], dependencias: semAjuste.dependencias });
    expect(semAjuste.registro.ajustes).toEqual([]);
  });

  it('o foco de uma parte pede o recuo da câmera para fora da peça', async () => {
    const { registro, dependencias } = bancadaDosAjustes();
    await olharBancada({ ...comum, selecionadas: 'a', modo: 'contexto', focar: true, vistas: ['direita'], dependencias });
    expect(registro.ajustes).toEqual([{ giro: false, fora: true }]);
  });
});

describe('o ajuste da câmera na página', () => {
  /* a página falsa: uma peça de 1,2 m de lado (em metro de receita) posta no estúdio com escala 2 e deslocada, a câmera de verdade do three */
  function montar({ ortografica = false, posicao = [3, 1, 0], alvo = [0, 1, 0], aspecto = 2 } = {}) {
    const raiz = new THREE.Group();
    const malha = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2));
    malha.userData.faces = [1];
    raiz.add(malha);
    raiz.scale.setScalar(2);
    raiz.position.set(0, 1, 0);
    const scene = new THREE.Scene();
    scene.add(raiz);
    raiz.updateMatrixWorld(true);
    const camera = ortografica ? new THREE.OrthographicCamera(-1, 1, 1, -1, 0.025, 100) : new THREE.PerspectiveCamera(38, aspecto, 0.025, 100);
    camera.position.set(...posicao);
    const controls = { target: new THREE.Vector3(...alvo), minDistance: 0.25, maxDistance: 30, update() {} };
    const chamadas = [];
    const ambiente = {
      scene, camera, controls,
      renderer: { domElement: { clientWidth: 1280, clientHeight: 640 } },
      olharComoReferencia(pedido) { chamadas.push(pedido); },
    };
    globalThis.window = { __mecanificaBancada: { ambiente: () => ambiente } };
    return { camera, controls, chamadas };
  }
  const arredondar = (v) => v.toArray().map((n) => Math.round(n * 1e6) / 1e6);

  it('mirar põe a câmera à distância pedida do ponto em mm, na direção da vista, olhando para ele, e diz o campo visível', () => {
    const { camera, controls, chamadas } = montar();
    const feito = ajustarCamera({ mirar: { mm: [300, 200, -300], distanciaMm: 500, direcao: [1, 0, 0] } });
    /* o ponto em mm vira metro de receita e vai ao estúdio: escala 2 e deslocamento y 1 */
    const ponto = [0.6, 1 + 0.4, -0.6];
    expect(arredondar(controls.target)).toEqual(ponto);
    expect(arredondar(camera.position)).toEqual([0.6 + 1, 1.4, -0.6]);
    expect(chamadas).toHaveLength(1);
    expect(chamadas[0]).toMatchObject({ centro: ponto, direcao: [1, 0, 0], vista: 'livre', instantaneo: true });
    expect(chamadas[0].meiaAltura).toBeCloseTo(1 * Math.tan((19 * Math.PI) / 180), 6);
    expect(chamadas[0].meiaLargura).toBeCloseTo(2 * chamadas[0].meiaAltura, 6);
    /* a distância mínima dos controles cede só quando a câmera chega mais perto que ela: a 1 m do ponto ela fica em 0,25 */
    expect(controls.minDistance).toBe(0.25);
    expect(feito.mirou).toEqual({ ponto: [300, 200, -300], distanciaMm: 500, campoMm: Math.round(2 * 500 * Math.tan((19 * Math.PI) / 180)) });
    expect(feito.dentroDaPeca).toBe(false);
    ajustarCamera({ mirar: { mm: [300, 200, -300], distanciaMm: 100, direcao: [1, 0, 0] } });
    expect(controls.minDistance).toBeCloseTo(0.1, 9);
    expect(camera.position.distanceTo(controls.target)).toBeCloseTo(0.2, 9);
  });

  it('mirar de perto, dentro da caixa da peça, é dito e não é mudado', () => {
    const { camera } = montar();
    const feito = ajustarCamera({ mirar: { mm: [0, 0, 0], distanciaMm: 300, direcao: [1, 0, 0] } });
    expect(feito.dentroDaPeca).toBe(true);
    expect(feito.afastou).toBeUndefined();
    expect(arredondar(camera.position)).toEqual([0.6, 1, 0]);
  });

  it('o giro leva a câmera para o lado oposto em torno do eixo vertical do alvo, na mesma altura e distância', () => {
    const { camera, controls } = montar({ posicao: [3, 2.5, 4], alvo: [0, 1, 0] });
    const antes = camera.position.distanceTo(controls.target);
    const feito = ajustarCamera({ giro: true });
    expect(feito.girou).toBe(true);
    expect(arredondar(camera.position)).toEqual([-3, 2.5, -4]);
    expect(camera.position.distanceTo(controls.target)).toBeCloseTo(antes, 9);
  });

  it('a câmera de um foco pequeno que caiu dentro da peça recua pelo mesmo raio até passar da caixa, e a perspectiva mantém o quadro pelo zoom', () => {
    /* a caixa da peça vai de x = -1,2 a 1,2 no estúdio, e a câmera de 0,6 m do alvo está dentro */
    const { camera, controls } = montar({ posicao: [0.6, 1, 0], alvo: [0, 1, 0] });
    const feito = ajustarCamera({ fora: true });
    expect(feito.afastou).toBeDefined();
    expect(feito.dentroDaPeca).toBe(false);
    expect(camera.position.x).toBeGreaterThan(1.2);
    expect(camera.position.y).toBeCloseTo(1, 9);
    expect(camera.position.distanceTo(controls.target) / 0.6).toBeCloseTo(camera.zoom, 9);
    expect(feito.afastou.deMm).toBe(Math.round((0.6 / 2) * 1000));
    expect(feito.afastou.paraMm).toBeGreaterThan(feito.afastou.deMm);
  });

  it('na ortográfica o recuo não mexe no zoom, e a câmera que já está fora não se move', () => {
    const orto = montar({ ortografica: true, posicao: [0, 1, 0.6], alvo: [0, 1, 0] });
    ajustarCamera({ fora: true });
    expect(orto.camera.zoom).toBe(1);
    expect(orto.camera.position.z).toBeGreaterThan(1.2);
    const fora = montar({ posicao: [6, 1, 0], alvo: [0, 1, 0] });
    const feito = ajustarCamera({ fora: true });
    expect(feito.afastou).toBeUndefined();
    expect(arredondar(fora.camera.position)).toEqual([6, 1, 0]);
    expect(fora.camera.zoom).toBe(1);
  });
});

describe('o andamento da captura e o fim do processo', () => {
  it('diz cada etapa longa ao entrar nela e, a cada intervalo, onde está e quanto falta', async () => {
    const linhas = [];
    const resposta = await olharBancada({
      peca: 'fixture-visual', vistas: ['isometrica'], capturarEmMemoria: true,
      aoProgredir: (linha) => linhas.push(linha), intervaloDoProgressoMs: 25,
      dependencias: {
        createServer: async () => {
          await new Promise((ok) => setTimeout(ok, 120));
          return { httpServer: { address: () => ({ port: 43123 }) }, async listen() {}, async close() {} };
        },
        carregarPlaywright: async () => ({ chromium: { launch: async () => { throw new Error('Interrompido propositalmente.'); } } }),
      },
    });
    expect(resposta.ok).toBe(false);
    expect(linhas.some((l) => /^bancada: subir o servidor \(fixture-visual\), \d+ s desde o começo$/.test(l))).toBe(true);
    expect(linhas.some((l) => /^bancada: abrir o navegador/.test(l))).toBe(true);
    const batidas = linhas.filter((l) => l.startsWith("bancada: ainda em 'subir o servidor'"));
    expect(batidas.length).toBeGreaterThanOrEqual(2);
    expect(batidas[0]).toMatch(/\d+ s gastos, 0 de 1 imagens feitas|\d+ s gastos, 0 de 0 imagens feitas/);
  });

  it('sem quem escute, nada é dito, e a batida para quando a captura acaba', async () => {
    const r = await olharBancada({
      peca: 'fixture-visual', vistas: ['isometrica'], capturarEmMemoria: true,
      dependencias: { createServer: async () => { throw new Error('parou'); } },
    });
    expect(r.ok).toBe(false);
    const linhas = [];
    await olharBancada({
      peca: 'fixture-visual', vistas: ['isometrica'], capturarEmMemoria: true, aoProgredir: (l) => linhas.push(l), intervaloDoProgressoMs: 10,
      dependencias: { createServer: async () => { throw new Error('parou'); } },
    });
    const quantas = linhas.length;
    await new Promise((ok) => setTimeout(ok, 60));
    expect(linhas).toHaveLength(quantas);
  });

  it('um sinal de parada fecha o navegador e o servidor da captura: o ouvinte existe durante a captura e sai ao fim', async () => {
    const antes = ['SIGINT', 'SIGTERM', 'SIGHUP'].map((s) => process.listenerCount(s));
    let durante = null;
    await olharBancada({
      peca: 'fixture-visual', vistas: ['isometrica'], capturarEmMemoria: true,
      dependencias: {
        createServer: async () => { durante = ['SIGINT', 'SIGTERM', 'SIGHUP'].map((s) => process.listenerCount(s)); throw new Error('parou'); },
      },
    });
    expect(durante).toEqual(antes.map((n) => n + 1));
    expect(['SIGINT', 'SIGTERM', 'SIGHUP'].map((s) => process.listenerCount(s))).toEqual(antes);
  });

  it('o encerramento forçado sai com o código da captura depois da espera, e o temporizador não segura o processo', async () => {
    const saidas = []; const avisos = [];
    const temporizador = agendarEncerramento(1, { esperaMs: 20, sair: (c) => saidas.push(c), escrever: (t) => avisos.push(t) });
    expect(temporizador.hasRef()).toBe(false);
    await new Promise((ok) => setTimeout(ok, 80));
    expect(saidas).toEqual([1]);
    expect(avisos[0]).toContain('encerrado à força');
  });
});

describe('a medida de contatos guardada por conteúdo da receita', () => {
  function receitaTemporaria(conteudo) {
    const pasta = mkdtempSync(join(tmpdir(), 'contatos-'));
    const arquivo = join(pasta, 'receita.mjs');
    writeFileSync(arquivo, conteudo);
    return { pasta, arquivo };
  }

  it('mede uma vez, lê do cache enquanto o conteúdo não muda, mede de novo com --sem-cache ou com a receita mudada, e regrava só a última', async () => {
    const { pasta, arquivo } = receitaTemporaria('export const PASSOS = [];\n');
    const pastaDoCache = join(pasta, 'cache');
    let medicoes = 0;
    const medir = async () => { medicoes += 1; return [['a', 'b'], ['c', 'd']]; };
    try {
      const primeira = await medirParesAcusados(arquivo, { pastaDoCache, medir });
      expect(primeira).toMatchObject({ origem: 'medidos', pares: [['a', 'b'], ['c', 'd']] });
      const segunda = await medirParesAcusados(arquivo, { pastaDoCache, medir });
      expect(segunda).toMatchObject({ origem: 'do-cache', pares: [['a', 'b'], ['c', 'd']] });
      expect(medicoes).toBe(1);
      expect((await medirParesAcusados(arquivo, { pastaDoCache, medir, cache: false })).origem).toBe('medidos');
      expect(medicoes).toBe(2);
      writeFileSync(arquivo, 'export const PASSOS = [1];\n');
      expect((await medirParesAcusados(arquivo, { pastaDoCache, medir })).origem).toBe('medidos');
      expect(medicoes).toBe(3);
      expect(readdirSync(pastaDoCache).filter((f) => f.endsWith('.json'))).toHaveLength(1);
    } finally {
      rmSync(pasta, { recursive: true, force: true });
    }
  });

  it('a medida que falha não é guardada', async () => {
    const { pasta, arquivo } = receitaTemporaria('export const PASSOS = [];\n');
    const pastaDoCache = join(pasta, 'cache');
    try {
      await expect(medirParesAcusados(arquivo, { pastaDoCache, medir: async () => { throw new Error('quebrou'); } })).rejects.toThrow('quebrou');
      expect(existsSync(pastaDoCache) ? readdirSync(pastaDoCache) : []).toEqual([]);
    } finally {
      rmSync(pasta, { recursive: true, force: true });
    }
  });
});

describe('os pontos em mm no quadro da foto', () => {
  it('projeta o ponto da peça pela câmera da página, com a origem no canto de cima à esquerda', () => {
    const raiz = new THREE.Group();
    const malha = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2));
    malha.userData.faces = [1];
    raiz.add(malha);
    raiz.scale.setScalar(2);
    raiz.position.set(0, 1, 0);
    const scene = new THREE.Scene();
    scene.add(raiz);
    const camera = new THREE.OrthographicCamera(-2, 2, 1, -1, 0.025, 100);
    camera.position.set(3, 1, 0);
    camera.lookAt(0, 1, 0);
    camera.updateProjectionMatrix();
    globalThis.window = { __mecanificaBancada: { ambiente: () => ({ scene, camera, renderer: { domElement: { clientWidth: 1280, clientHeight: 640 } } }) } };
    const { pixels, quadro } = projetarPontos([[0, 0, 0], [0, 500, -500], [0, -500, 500]]);
    const arredondar = (p) => p.map((n) => Math.round(n * 1e6) / 1e6);
    /* a câmera olha para -x: a direita da imagem é -z, o alto é +y; 500 mm valem 1 m no estúdio (escala 2), meio campo vertical */
    expect(arredondar(pixels[0])).toEqual([640, 320]);
    expect(arredondar(pixels[1])).toEqual([960, 0]);
    expect(arredondar(pixels[2])).toEqual([320, 640]);
    expect(quadro).toEqual([1280, 640]);
    delete globalThis.window;
  });
});
