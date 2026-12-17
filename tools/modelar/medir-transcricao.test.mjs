/* medir-transcricao.test.mjs — a medição de uma transcrição: turnos e entrada somada pelo `usage` (uma vez por mensagem),
   cada resultado de ferramenta na etapa da sua chamada, imagem pelo valor fixo, e a soma de várias transcrições. */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CARACTERES_POR_TOKEN, chamadaDoTrecho, comandoEscreve, comoCLI, conferirPassos, contarAtritos, expandirVariaveis, leApoio, etapaDaChamada, eventosDaTranscricao, lerSessao, medirTranscricao, textoDaMedicao,
  escritasDoComando, ondeAparece, TOKENS_POR_IMAGEM, trechosDoComando,
} from './medir-transcricao.mjs';

const assistente = (id, usage, content) => JSON.stringify({ type: 'assistant', message: { id, usage, content } });
const usuario = (content) => JSON.stringify({ type: 'user', message: { content } });
const uso = (entrada, cache, saida) => ({ input_tokens: entrada, cache_read_input_tokens: cache, output_tokens: saida });

const TRANSCRICAO = [
  usuario('x'.repeat(35)),
  assistente('m1', uso(100, 900, 10), [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'npm run esboco -- --ajuda tubo' } }]),
  usuario([{ type: 'tool_result', tool_use_id: 't1', content: 'y'.repeat(70) }]),
  /* a mesma mensagem m2 em duas linhas, como o Claude Code grava um bloco por linha */
  assistente('m2', uso(50, 1100, 20), [{ type: 'text', text: 'z'.repeat(7) }]),
  assistente('m2', uso(50, 1100, 20), [{ type: 'tool_use', id: 't2', name: 'Read', input: { file_path: '/p/vista.png' } }]),
  usuario([{ type: 'tool_result', tool_use_id: 't2', content: [{ type: 'image', source: {} }] }]),
].join('\n');

describe('medirTranscricao', () => {
  it('conta turnos e entrada pelo usage, uma vez por mensagem, e reparte o resto por etapa', () => {
    const m = medirTranscricao(TRANSCRICAO);
    expect(m).toMatchObject({ turnos: 2, entradaSomada: 1000 + 1150, saida: 30, contextoFinal: 1150 });
    expect(m).toMatchObject({ entradaNova: 150, cacheGravado: 0, cacheLido: 2000 });
    expect(m.etapas['comando esboco --ajuda']).toEqual({ tokens: 70 / CARACTERES_POR_TOKEN, chamadas: 1 });
    expect(m.etapas['imagem aberta']).toEqual({ tokens: TOKENS_POR_IMAGEM, chamadas: 1 });
    expect(m.etapas['texto da IA'].tokens).toBe(7 / CARACTERES_POR_TOKEN);
    expect(m.etapas.pedido.tokens).toBe(35 / CARACTERES_POR_TOKEN);
  });

  it('classifica as chamadas pelas etapas da medição de 2026-10-07, com --ajuda e --composta', () => {
    expect(etapaDaChamada('Read', { file_path: '/r/modulos/esboco/README.md' })).toBe('leitura: README do esboço');
    expect(etapaDaChamada('Read', { file_path: '/r/.claude/skills/esboco-detalhado/SKILL.md' })).toBe('leitura: skill');
    expect(etapaDaChamada('Edit', { file_path: '/t/a.esboco.json' })).toBe('escrita do JSON');
    expect(etapaDaChamada('Bash', { command: 'npm run esboco -- a.esboco.json --composta' })).toBe('comando esboco --composta');
    expect(etapaDaChamada('Bash', { command: 'npm run esboco -- a.esboco.json' })).toBe('comando esboco (gate e leitura padrão)');
    expect(etapaDaChamada('Grep', {})).toBe('ferramenta: Grep');
  });

  it('o texto traz cada transcrição e, com mais de uma, a soma com a porcentagem', () => {
    const m = medirTranscricao(TRANSCRICAO);
    const texto = textoDaMedicao([{ nome: 'a', medicao: m }, { nome: 'b', medicao: m }]);
    expect(texto).toContain('== a: 2 turnos, contexto final 1.150, entrada somada 2.150, saída 30');
    expect(texto).toContain('   entrada: nova 150, gravada no cache 0, lida do cache 2.000');
    expect(texto).toContain('== soma das 2 transcrições');
    expect(texto).toMatch(/imagem aberta +3\.200 tok +[\d.]+%/);
  });

  it('conta o que voltou das ferramentas até a primeira escrita, por arquivo lido, e o contexto do turno que escreveu', () => {
    const t = [
      usuario('tarefa'),
      assistente('a1', uso(10, 1000, 5), [{ type: 'tool_use', id: 'r1', name: 'Read', input: { file_path: '/r/CLAUDE.md' } }]),
      usuario([{ type: 'tool_result', tool_use_id: 'r1', content: 'é'.repeat(10) }]),
      assistente('a2', uso(10, 1200, 5), [{ type: 'tool_use', id: 'b1', name: 'Bash', input: { command: 'npm run comecar' } }]),
      usuario([{ type: 'tool_result', tool_use_id: 'b1', content: [{ type: 'text', text: 'x'.repeat(30) }, { type: 'image', source: {} }] }]),
      assistente('a3', uso(10, 1500, 5), [{ type: 'tool_use', id: 'w1', name: 'Edit', input: { file_path: '/r/a.js' } }]),
      usuario([{ type: 'tool_result', tool_use_id: 'w1', content: 'ok' }]),
      assistente('a4', uso(10, 1600, 5), [{ type: 'tool_use', id: 'r2', name: 'Read', input: { file_path: '/r/b.md' } }]),
      usuario([{ type: 'tool_result', tool_use_id: 'r2', content: 'y'.repeat(99) }]),
    ].join('\n');
    const m = medirTranscricao(t);
    expect(m.primeiroPasso).toEqual({ turno: 3, contexto: 1510, bytes: 50, imagens: 1, chamadas: 2, arquivos: { '/r/CLAUDE.md': 20 } });
    expect(textoDaMedicao([{ nome: 't', medicao: m }])).toContain('até o primeiro passo (turno 3): 50 bytes de texto, 1 imagens, 2 chamadas, contexto 1.510');
    expect(medirTranscricao(TRANSCRICAO).primeiroPasso).toBeNull();
  });

  it('conta como passo o comando de shell que edita no lugar ou redireciona para a cópia, e não para fora dela', () => {
    expect(comandoEscreve("cd /c && sed -i 's/a/b/' x.js")).toBe(true);
    expect(comandoEscreve('git -C /c apply p.patch')).toBe(true);
    expect(comandoEscreve('cat > receita.js <<EOF')).toBe(true);
    expect(comandoEscreve('npm test 2>&1 | tee -a /tmp/c/log.txt', '/tmp/c')).toBe(true);
    expect(comandoEscreve('npm test > /tmp/fora.log 2>&1', '/tmp/c')).toBe(false);
    expect(comandoEscreve('npm test > /dev/null 2>&1; sed -n 1,9p a.js')).toBe(false);
    expect(comandoEscreve('[ $a -gt 3 ] && echo x > /tmp/y')).toBe(false);
    const t = [
      assistente('a1', uso(10, 1000, 5), [{ type: 'tool_use', id: 'b1', name: 'Bash', input: { command: 'cd /c && grep -n x a.js' } }]),
      usuario([{ type: 'tool_result', tool_use_id: 'b1', content: 'x'.repeat(40) }]),
      assistente('a2', uso(10, 1100, 5), [{ type: 'tool_use', id: 'b2', name: 'Bash', input: { command: "cd /c && sed -i 's/+/-/' a.js" } }]),
    ].join('\n');
    expect(medirTranscricao(t, { raiz: '/c' }).primeiroPasso).toMatchObject({ turno: 2, bytes: 40, chamadas: 1 });
  });
});

/* A CONTAGEM DE ATRITOS POR COMANDO (`--atritos`, fatia 7 do plano de comparar com a referência). Uma sessão de mentira, a principal e
   um subagente, com a bancada chamada num laço e uma a uma, a opção de memória do Node, um script criado em tmp/ e rodado, e falhas. */
describe('os atritos por comando', () => {
  const chamada = (id, comando, horario) => JSON.stringify({ type: 'assistant', timestamp: horario, cwd: '/r', message: { id: `m-${id}`, content: [{ type: 'tool_use', id, name: 'Bash', input: { command: comando } }] } });
  const resultado = (id, horario, texto, erro = false) => JSON.stringify({ type: 'user', timestamp: horario, message: { content: [{ type: 'tool_result', tool_use_id: id, content: texto, is_error: erro }] } });
  const escrita = (id, caminho, horario) => JSON.stringify({ type: 'assistant', timestamp: horario, message: { id: `m-${id}`, content: [{ type: 'tool_use', id, name: 'Write', input: { file_path: caminho, content: 'x' } }] } });
  const t = (s) => `2026-11-17T10:00:${String(s).padStart(2, '0')}Z`;

  function sessao() {
    const pasta = mkdtempSync(join(tmpdir(), 'atritos-'));
    const principal = [];
    for (let i = 0; i < 4; i++) {
      principal.push(chamada(`b${i}`, `cd /r/.claude/worktrees/a && node tools/modelar/olhar-bancada.mjs p --mirar=${i},0,0 --saida=tmp/v${i}`, t(i * 10)));
      principal.push(resultado(`b${i}`, t(i * 10 + 8), i === 3 ? 'Exit code 2\nrecusou' : 'ok', false));
    }
    principal.push(chamada('n1', 'NODE_OPTIONS=--max-old-space-size=8192 npx vitest run a.test.mjs', t(50)));
    principal.push(resultado('n1', t(51), 'ok'));
    principal.push(chamada('g1', 'git -C /r status --short; grep -n x a.js', t(52)));
    principal.push(resultado('g1', t(53), 'Exit code 1', true));
    const sub = [
      chamada('s1', "cat > tmp/prancha.py <<'EOF'\nfrom PIL import Image\nimport os; os.system('node tools/x.mjs')\nEOF\npython3 tmp/prancha.py", t(1)),
      resultado('s1', t(2), 'Traceback (most recent call last)'),
      escrita('w1', '/r/tmp/chk.mjs', t(3)),
      chamada('s2', 'node --max-old-space-size=6000 tmp/chk.mjs && npm run -s bancada -- p --vistas=direita', t(4)),
      resultado('s2', t(14), 'ok'),
      chamada('s3', 'for v in a b; do node --stack-size=4000 /r/tools/modelar/olhar-bancada.mjs p --vistas=$v; done', t(20)),
      resultado('s3', t(40), 'ok'),
    ];
    writeFileSync(join(pasta, 's.jsonl'), `${principal.join('\n')}\n`);
    mkdirSync(join(pasta, 's', 'subagents'), { recursive: true });
    writeFileSync(join(pasta, 's', 'subagents', 'agent-1.jsonl'), `${sub.join('\n')}\n`);
    writeFileSync(join(pasta, 's', 'subagents', 'agent-1.meta.json'), JSON.stringify({ agentType: 'modelador', description: 'd' }));
    return pasta;
  }

  it('parte o comando fora das aspas e sem o corpo do heredoc, e dá a chave de cada trecho', () => {
    expect(trechosDoComando("cd /r && python3 - <<'EOF'\np='a; b'\nEOF\nnode -e \"a(); b()\" | head -3")).toEqual(['cd /r', "python3 - <<'EOF'", 'node -e "a(); b()"', 'head -3']);
    expect(chamadaDoTrecho('NODE_OPTIONS="--max-old-space-size=8192 --expose-gc" node --input-type=module tools/a.mjs').opcoesDeNode).toEqual([
      ['NODE_OPTIONS', '--max-old-space-size=8192'], ['NODE_OPTIONS', '--expose-gc'],
    ]);
    expect(chamadaDoTrecho('timeout 300 node --max-old-space-size=3072 /r/.claude/worktrees/b/tools/a.mjs --x', '/r')).toMatchObject({ chave: 'node tools/a.mjs', opcoesDeNode: [['--max-old-space-size', '3072']] });
    expect(trechosDoComando('npm test 2>&1 | tail -3; node a.mjs &> /dev/null & wait')).toEqual(['npm test 2>&1', 'tail -3', 'node a.mjs &> /dev/null', 'wait']);
    expect(chamadaDoTrecho('npm run -s bancada -- p').chave).toBe('npm run bancada');
    expect(chamadaDoTrecho('git -C /r log --oneline').chave).toBe('git log');
    expect(chamadaDoTrecho('python3 -I tmp/m.py a').chave).toBe('python3 tmp/m.py');
    expect(chamadaDoTrecho('node -e "x"').chave).toBe('node -e');
  });

  it('acha, sem padrão dado, a bancada repetida, as falhas, o script de tmp/ e as opções de memória do Node', () => {
    const pasta = sessao();
    try {
      const a = contarAtritos(lerSessao(join(pasta, 's.jsonl')), { limite: 3 });
      expect(a).toMatchObject({ registros: 2, comandos: 9, falhas: 3, limite: 3 });
      /* o mesmo script por caminho relativo e absoluto de outra cópia é uma chave só; git e grep são rotina e ficam fora */
      expect(a.repetidos).toEqual([{ chave: 'node tools/modelar/olhar-bancada.mjs', vezes: 5, falhas: 1, segundos: 52 }]);
      expect(a.falharam.map((k) => k.chave)).toEqual(['node tools/modelar/olhar-bancada.mjs', 'python3 tmp/prancha.py']);
      expect(a.scripts).toEqual({ arquivos: 2, escritas: 2, rodadas: 2, maisRodados: [{ nome: 'prancha.py', vezes: 1 }, { nome: 'chk.mjs', vezes: 1 }] });
      expect(a.opcoesDeNode).toEqual([
        { opcao: '--max-old-space-size', vezes: 2, pelaVariavel: 1, valores: ['6000', '8192'] },
        { opcao: '--stack-size', vezes: 1, pelaVariavel: 0, valores: ['4000'] },
      ]);
      const cli = comoCLI(['--atritos=3', join(pasta, 's.jsonl')]);
      expect(cli.codigo).toBe(0);
      expect(cli.stdout).toContain('2 registro(s) (o principal e os subagentes), 9 comandos de shell, 3 falharam (33,3%)');
      expect(cli.stdout).toMatch(/ +5 vezes +1 falhas +52 s +node tools\/modelar\/olhar-bancada\.mjs/);
      expect(cli.stdout).toContain('scripts criados em tmp/: 2 arquivo(s) em 2 escrita(s), rodados 2 vez(es)');
      expect(cli.stdout).toMatch(/2 vezes +--max-old-space-size \(6000, 8192\), 1 pelo NODE_OPTIONS/);
      /* com o limite padrão, de 10, a bancada não passa e a lista diz nenhum */
      expect(comoCLI(['--atritos', join(pasta, 's.jsonl')]).stdout).toContain('chamados mais de 10 vezes, fora ler, navegar e versionar (vezes, falhas, tempo somado das chamadas):\n   nenhum');
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });

  it('responde a --ajuda com a opção nova e recusa o limite que não é inteiro, a opção desconhecida e o arquivo que não existe', () => {
    const ajuda = comoCLI(['--ajuda']);
    expect(ajuda.codigo).toBe(0);
    expect(ajuda.stdout).toContain('--atritos[=N]');
    expect(comoCLI(['--atritos=0', 'x.jsonl']).stderr).toMatch(/--atritos pede um número inteiro de vezes, 1 ou mais; veio "0"/);
    expect(comoCLI(['--repetidos', 'x.jsonl']).codigo).toBe(2);
    expect(comoCLI(['/nao/existe.jsonl']).stderr).toContain("a transcrição '/nao/existe.jsonl' não existe");
  });
});

/* ---------- A conferência dos passos contra o mapa ---------- */

const MAPA = {
  origem: 'skill/SKILL.md',
  entradas: [
    { texto: 'Leia a prancha.', tipo: 'passo', sinal: { tipo: 'leitura', padrao: 'prancha\\.json$' } },
    { texto: 'Rode a coerência.', tipo: 'passo', sinal: { tipo: 'comando', padrao: 'prancha:coerencia' } },
    { texto: 'Nunca edite a referência.', tipo: 'proibicao', sinal: { tipo: 'arquivo', padrao: 'referencias/' } },
    { texto: 'Termine com o bloco json.', tipo: 'formato', sinal: { tipo: 'fim', padrao: '```json' } },
    { texto: 'Um caso antigo.', tipo: 'caso' },
  ],
  apoios: [{ arquivo: 'skill/cotas.md', situacao: { tipo: 'comando', padrao: '--cotas' } }],
};

let seq = 0;
const chamada = (name, input) => assistente(`c${++seq}`, uso(1, 0, 1), [{ type: 'tool_use', id: `u${seq}`, name, input }]);
const fala = (text) => assistente(`c${++seq}`, uso(1, 0, 1), [{ type: 'text', text }]);

const CERTA = () => [
  chamada('Read', { file_path: '/r/a.prancha.json' }),
  chamada('Read', { file_path: '/r/skill/cotas.md' }),
  chamada('Bash', { command: 'npm run prancha -- --cotas' }),
  chamada('Bash', { command: 'npm run prancha:coerencia' }),
  fala('pronto\n```json\n{}\n```'),
].join('\n');

describe('conferirPassos', () => {
  it('a transcrição que segue o mapa passa, com o apoio lido na situação dele', () => {
    const r = conferirPassos(MAPA, eventosDaTranscricao(CERTA()));
    expect(r).toMatchObject({ pulados: [], foraDeOrdem: [], quebradas: [], erros: [] });
    expect(r.cumpridos).toHaveLength(3);
    expect(r.apoios).toEqual([{ arquivo: 'skill/cotas.md', situacao: true, lido: true }]);
  });

  it('acusa o passo pulado, o fora de ordem, a proibição quebrada, o formato ausente e o apoio não lido', () => {
    const errada = [
      chamada('Bash', { command: 'npm run prancha:coerencia' }),
      chamada('Read', { file_path: '/r/a.prancha.json' }),
      chamada('Bash', { command: 'npm run prancha -- --cotas' }),
      chamada('Edit', { file_path: '/r/referencias/vista.svg' }),
      fala('pronto, sem bloco'),
    ].join('\n');
    const r = conferirPassos(MAPA, eventosDaTranscricao(errada));
    expect(r.foraDeOrdem).toEqual(['Rode a coerência.']);
    expect(r.quebradas).toEqual(['Nunca edite a referência.']);
    expect(r.pulados).toEqual(['Termine com o bloco json.']);
    expect(r.apoios[0]).toMatchObject({ situacao: true, lido: false });
  });

  it('caso de controle: tirada a proibição do texto, a execução que a quebra é acusada pelo mapa de antes e passa sem ela', () => {
    const quebra = [CERTA(), chamada('Write', { file_path: '/r/referencias/foto.png' })].join('\n');
    expect(conferirPassos(MAPA, eventosDaTranscricao(quebra)).quebradas).toEqual(['Nunca edite a referência.']);
    const semProibicao = { ...MAPA, entradas: MAPA.entradas.filter((e) => e.tipo !== 'proibicao') };
    expect(conferirPassos(semProibicao, eventosDaTranscricao(quebra)).quebradas).toEqual([]);
  });

  it('a CLI sai 1 com a proibição quebrada e recusa sinal inválido', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'passos-'));
    try {
      writeFileSync(join(pasta, 'mapa.json'), JSON.stringify(MAPA));
      writeFileSync(join(pasta, 'ok.jsonl'), CERTA());
      writeFileSync(join(pasta, 'ruim.jsonl'), [CERTA(), chamada('Write', { file_path: '/r/referencias/x' })].join('\n'));
      expect(comoCLI([`--passos=${join(pasta, 'mapa.json')}`, join(pasta, 'ok.jsonl')]).codigo).toBe(0);
      const ruim = comoCLI([`--passos=${join(pasta, 'mapa.json')}`, join(pasta, 'ruim.jsonl')]);
      expect(ruim.codigo).toBe(1);
      expect(ruim.stdout).toMatch(/proibição quebrada: Nunca edite a referência\./);
      expect(conferirPassos({ entradas: [{ texto: 't', tipo: 'passo', sinal: { tipo: 'outro', padrao: 'x' } }] }, []).erros).toHaveLength(1);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });
});

describe('conferirPassos: as formas válidas que os ensaios do piloto usaram', () => {
  const MAPA_REAL = JSON.parse(readFileSync(new URL('../../docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/desenhar-prancha.json', import.meta.url), 'utf8'));
  const sinal = (trecho) => MAPA_REAL.entradas.find((e) => e.sinal && e.texto.includes(trecho)).sinal;
  const achou = (s, partes) => ondeAparece(s, eventosDaTranscricao(partes.join('\n'))) >= 0;

  it('a mensagem do SubagentHandback é a resposta final, e sem ela o formato segue pulado', () => {
    const formato = { entradas: [{ texto: 'derivada', tipo: 'formato', sinal: { tipo: 'fim', padrao: '[Dd]erivad' } }] };
    const com = [fala('vou entregar'), chamada('SubagentHandback', { message: 'A prancha é derivada da tabela.' })].join('\n');
    expect(conferirPassos(formato, eventosDaTranscricao(com)).cumpridos).toEqual(['derivada']);
    const sem = [fala('vou entregar'), chamada('SubagentHandback', { message: 'Pronto.' })].join('\n');
    expect(conferirPassos(formato, eventosDaTranscricao(sem)).pulados).toEqual(['derivada']);
    const textoDepois = [chamada('SubagentHandback', { message: 'Pronto.' }), fala('derivada, mas depois da entrega')].join('\n');
    expect(conferirPassos(formato, eventosDaTranscricao(textoDepois)).pulados).toEqual(['derivada']);
  });

  it('a especificação rodada por variável ou com CHROMIUM= conta; a leitura do código dela não', () => {
    expect(expandirVariaveis('F=a/b.prancha.mjs; node $F | tail')).toBe('F=a/b.prancha.mjs; node a/b.prancha.mjs | tail');
    const rodar = sinal('node tools/modelar/<especificacao>.mjs');
    expect(achou(rodar, [chamada('Bash', { command: 'cd /c; F=procedural/p/referencias/quatro-vistas.prancha.mjs; node $F 2>&1' })])).toBe(true);
    expect(achou(rodar, [chamada('Bash', { command: 'CHROMIUM=/usr/bin/x node /c/p/quatro-vistas.prancha.mjs --png' })])).toBe(true);
    expect(achou(rodar, [chamada('Bash', { command: 'F=procedural/p/quatro-vistas.prancha.mjs; sed -i s/a/b/ $F' })])).toBe(false);
  });

  it('o prancha:coerencia conta rodado por npm ou por node; ler o código dele não conta', () => {
    const coer = sinal('prancha:coerencia');
    expect(achou(coer, [chamada('Bash', { command: 'npm run -s prancha:coerencia -- p/referencias/' })])).toBe(true);
    expect(achou(coer, [chamada('Bash', { command: 'node tools/modelar/prancha/prancha-coerencia.mjs p/referencias/' })])).toBe(true);
    expect(achou(coer, [chamada('Bash', { command: 'sed -n 1,130p tools/modelar/prancha/prancha-coerencia.mjs' })])).toBe(false);
  });

  it('olhar a prancha aceita o PNG gravado fora da pasta por um comando que a renderiza, e não a imagem que ninguém renderizou', () => {
    const olhar = sinal('renderize e olhe');
    const render = chamada('Bash', { command: 'node tools/modelar/olhar.mjs /s/qv.png p/referencias/quatro-vistas.prancha.svg' });
    expect(achou(olhar, [render, chamada('Read', { file_path: '/s/qv.png' })])).toBe(true);
    expect(achou(olhar, [chamada('Read', { file_path: '/s/qv.png' })])).toBe(false);
    expect(achou(olhar, [chamada('Bash', { command: 'ls /s/qv.png' }), chamada('Read', { file_path: '/s/qv.png' })])).toBe(false);
    expect(achou(olhar, [chamada('Read', { file_path: '/e/referencia/fonte-vistas.png' })])).toBe(false);
  });

  it('caso de controle no mapa real: copiar a imagem para procedural/ ou docs/ é acusado; lê-la de fora não', () => {
    const quebra = (command) => conferirPassos(MAPA_REAL, eventosDaTranscricao(chamada('Bash', { command }))).quebradas.length;
    expect(quebra('cp /e/referencia/fonte-vistas.png /e/C/procedural/pecas/furgao-realista/referencias/')).toBe(1);
    expect(quebra('R=/e/C/docs/x; mv /e/fonte.png $R/')).toBe(1);
    expect(conferirPassos(MAPA_REAL, eventosDaTranscricao(chamada('Read', { file_path: '/e/referencia/fonte-vistas.png' }))).quebradas).toEqual([]);
  });

  it('o sinal de escrita casa o conteúdo gravado por Write ou Edit; o sinal de arquivo só vê o caminho', () => {
    const sobe = { tipo: 'escrita', padrao: 'regioes\\.json\\n[\\s\\S]*"toleranciaDaForma"\\s*:\\s*(?!1\\.5\\b)\\d' };
    expect(achou(sobe, [chamada('Write', { file_path: '/c/r/a.regioes.json', content: '{ "toleranciaDaForma": 3 }' })])).toBe(true);
    expect(achou(sobe, [chamada('Edit', { file_path: '/c/r/a.regioes.json', old_string: 'x', new_string: '"toleranciaDaForma": 2.5' })])).toBe(true);
    expect(achou(sobe, [chamada('Write', { file_path: '/c/r/a.regioes.json', content: '{ "toleranciaDaForma": 1.5 }' })])).toBe(false);
    expect(achou(sobe, [chamada('Write', { file_path: '/c/r/a.md', content: '"toleranciaDaForma": 3' })])).toBe(false);
    expect(achou({ tipo: 'arquivo', padrao: 'toleranciaDaForma' }, [chamada('Write', { file_path: '/c/r/a.regioes.json', content: '"toleranciaDaForma": 3' })])).toBe(false);
  });

  it('o apoio lido por cat, inclusive por curinga da pasta, conta; ls ou outra pasta não', () => {
    const a = '.claude/skills/desenhar-prancha/references/defeitos-recorrentes.md';
    expect(leApoio({ tipo: 'comando', valor: 'cat .claude/skills/desenhar-prancha/references/*.md' }, a)).toBe(true);
    expect(leApoio({ tipo: 'comando', valor: 'cat /c/.claude/skills/desenhar-prancha/references/defeitos-recorrentes.md' }, a)).toBe(true);
    expect(leApoio({ tipo: 'comando', valor: 'ls .claude/skills/desenhar-prancha/references' }, a)).toBe(false);
    expect(leApoio({ tipo: 'comando', valor: 'cat outra/*.md' }, a)).toBe(false);
  });

  it('o caminho relativo se resolve contra o cd do mesmo comando', () => {
    const a = '.claude/skills/contorno-da-imagem/references/borda.md';
    expect(leApoio({ tipo: 'comando', valor: 'cd /c/N3; sed -n 1,60p .claude/skills/contorno-da-imagem/references/borda.md' }, a)).toBe(true);
    expect(leApoio({ tipo: 'comando', valor: 'cd /c/N3/.claude/skills/contorno-da-imagem/references; cat *.md' }, a)).toBe(true);
    expect(leApoio({ tipo: 'comando', valor: 'cd /c/N3/.claude/skills; cat contorno-da-imagem/references/*.md' }, a)).toBe(true);
    expect(leApoio({ tipo: 'comando', valor: 'cd /c/N3/.claude/skills/outra/references; cat *.md' }, a)).toBe(false);
    expect(leApoio({ tipo: 'comando', valor: 'cd /c/N3; cat *.md' }, a)).toBe(false);
  });
});

describe('a escrita e a leitura de apoio feitas pelo shell', () => {
  const MAPA_ESBOCO = { apoios: [{ arquivo: '.claude/skills/esbocar-opcoes/references/esboco-2.md', situacao: { tipo: 'escrita', padrao: '\\.esboco\\.(json|mjs)' } }], entradas: [] };
  const linha = (id, command) => assistente(`m${id}`, uso(1, 1, 1), [{ type: 'tool_use', id: `b${id}`, name: 'Bash', input: { command } }]);
  it('o esboço gravado por heredoc é a situação do apoio, e o cat encadeado depois do cd é a leitura (a transcrição do ensaio)', () => {
    const t = [
      linha(1, 'cd /s/opcoes && cat .claude/skills/esbocar-opcoes/references/esboco-2.md'),
      linha(2, "mkdir -p /s/r && cat > /s/r/braco.esboco.json <<'EOF'\n{ \"opcoes\": [] }\nEOF\nnpm run esboco:nucleo -- /s/r/braco.esboco.json"),
    ].join('\n');
    expect(conferirPassos(MAPA_ESBOCO, eventosDaTranscricao(t)).apoios).toEqual([{ arquivo: '.claude/skills/esbocar-opcoes/references/esboco-2.md', situacao: true, lido: true }]);
  });
  it('tee e node -e writeFileSync também são escrita, com o conteúdo; sem leitura, o apoio sai não lido', () => {
    const t = [
      linha(1, "node -e \"require('fs').writeFileSync('/s/a.esboco.mjs', 'x')\""),
    ].join('\n');
    expect(conferirPassos(MAPA_ESBOCO, eventosDaTranscricao(t)).apoios[0]).toMatchObject({ situacao: true, lido: false });
    expect(escritasDoComando('echo oi | tee -a /s/b.esboco.json').map((e) => e.caminho)).toEqual(['/s/b.esboco.json']);
    expect(escritasDoComando("cat > x.txt <<EOF\ncorpo\nEOF")).toEqual([{ caminho: 'x.txt', conteudo: 'corpo' }]);
  });
  it('controle: comando que só lê não vira escrita, e o 2>&1 e o < não contam', () => {
    expect(escritasDoComando('cat a.esboco.json 2>&1 | head; wc -l < b.esboco.json')).toEqual([]);
  });
});
