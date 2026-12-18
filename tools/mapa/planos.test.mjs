/* planos.test.mjs — prova que o gate recusa plano grande, estados inválidos,
   índice divergente, plano parado que o índice não liga, mais de seis comuns ou nove ativos, o campo Núcleo contra o território,
   ativo sem território e territórios sobrepostos. */
import { afterEach, describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { acrescentarNaCronica, trocarLinksDoPlano, CAMINHOS_COMPARTILHADOS, conferirLinhasGeradas, conferirPlanoAtivoNosIndices, conferirPlanos, gerarLinhas, territorioDe } from './planos.mjs';

const temporarias = [];

function ambiente(indice = '**Planos ativos:** nenhum.\n') {
  const pasta = mkdtempSync(join(tmpdir(), 'modelar-planos-'));
  temporarias.push(pasta);
  mkdirSync(pasta, { recursive: true });
  writeFileSync(join(pasta, 'README.md'), indice);
  return pasta;
}

function gravar(pasta, nome, estado, linhas = 4, territorio = `\`src/${nome}/\``, nucleo = territorio?.includes('procedural/nucleo/') ? 'sim' : 'não') {
  const cabecalho = [
    ...(['ativo', 'pronto', 'rascunho'].includes(estado) && nucleo !== null ? [`**Núcleo:** ${nucleo}`] : []),
    ...(estado === 'ativo' && territorio !== null ? [`**Território:** ${territorio}`] : []),
  ];
  const corpo = [`# Plano`, '', `**Estado:** ${estado}`, ...cabecalho, ...Array(Math.max(0, linhas - 3 - cabecalho.length)).fill('linha')].join('\n');
  /* rascunho e pronto moram em rascunhos/ */
  const destino = ['rascunho', 'pronto'].includes(estado) ? join(pasta, 'rascunhos') : pasta;
  mkdirSync(destino, { recursive: true });
  writeFileSync(join(destino, nome), corpo);
}

afterEach(() => {
  while (temporarias.length) rmSync(temporarias.pop(), { recursive: true, force: true });
});

describe('gate dos planos curtos', () => {
  it('aceita o índice sem plano ativo', () => {
    expect(conferirPlanos({ pasta: ambiente() }).problemas).toEqual([]);
  });

  it('recusa ativar plano-raiz e aceita o plano-raiz em rascunho', () => {
    const nome = '2026-11-16-raiz.md';
    const pasta = ambiente(`**Planos ativos:**\n\n1. [Raiz](${nome}), nada.\n`);
    writeFileSync(join(pasta, nome), ['# Raiz', '', '**Estado:** ativo', '**Território:** nenhum (aguarda aprovação)', '**Tipo:** raiz'].join('\n'));
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/plano-raiz não se ativa/);
    const pasta2 = ambiente();
    writeFileSync(join(pasta2, nome), ['# Raiz', '', '**Estado:** rascunho', '**Tipo:** raiz'].join('\n'));
    expect(conferirPlanos({ pasta: pasta2 }).problemas.filter((p) => /plano-raiz/.test(p))).toEqual([]);
  });

  const lista = (...nomes) => `**Planos ativos:**\n\n${nomes.map((n, i) => `${i + 1}. [Plano](${n}), território, fatia 1.`).join('\n')}\n`;

  it('aceita um único plano ativo apontado pelo índice', () => {
    const nome = '2026-08-02-prova-curta.md';
    const pasta = ambiente(lista(nome));
    gravar(pasta, nome, 'ativo');
    expect(conferirPlanos({ pasta }).problemas).toEqual([]);
  });

  it('aceita seis planos ativos de territórios separados, e o território que espera aprovação', () => {
    const nomes = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => `2026-08-02-${x}.md`);
    const pasta = ambiente(lista(...nomes));
    nomes.slice(0, 5).forEach((n) => gravar(pasta, n, 'ativo'));
    gravar(pasta, nomes[5], 'ativo', 5, 'nenhum (aguarda aprovação)');
    const r = conferirPlanos({ pasta });
    expect(r.problemas).toEqual([]);
    expect(r.ativos).toHaveLength(6);
  });

  it('recusa sete planos ativos', () => {
    const nomes = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((x) => `2026-08-02-${x}.md`);
    const pasta = ambiente(lista(...nomes));
    nomes.forEach((n) => gravar(pasta, n, 'ativo'));
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/7 planos ativos que não são de núcleo; o máximo é 6/);
  });

  it('aceita seis comuns e três de núcleo, e recusa o quarto de núcleo e o sétimo comum', () => {
    const comuns = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => `2026-08-02-${x}.md`);
    const nucleo = ['n1', 'n2', 'n3', 'n4'].map((x) => `2026-08-03-${x}.md`);
    const nove = ambiente(lista(...comuns, ...nucleo.slice(0, 3)));
    comuns.forEach((n) => gravar(nove, n, 'ativo'));
    nucleo.slice(0, 3).forEach((n) => gravar(nove, n, 'ativo', 5, `\`procedural/nucleo/${n}.js\``));
    expect(conferirPlanos({ pasta: nove }).problemas).toEqual([]);
    const dez = ambiente(lista(...comuns, ...nucleo));
    comuns.forEach((n) => gravar(dez, n, 'ativo'));
    nucleo.forEach((n) => gravar(dez, n, 'ativo', 5, `\`procedural/nucleo/${n}.js\``));
    expect(conferirPlanos({ pasta: dez }).problemas.join('\n')).toMatch(/10 planos ativos; o máximo é 9/);
    const seteComuns = ambiente(lista(...comuns, '2026-08-02-g.md', nucleo[0]));
    [...comuns, '2026-08-02-g.md'].forEach((n) => gravar(seteComuns, n, 'ativo'));
    gravar(seteComuns, nucleo[0], 'ativo', 5, `\`procedural/nucleo/${nucleo[0]}.js\``);
    expect(conferirPlanos({ pasta: seteComuns }).problemas.join('\n')).toMatch(/7 planos ativos que não são de núcleo/);
  });

  it('o plano sem o campo conta como comum, e rascunho e pronto também exigem o campo', () => {
    const comuns = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => `2026-08-02-${x}.md`);
    const pasta = ambiente(lista(...comuns, '2026-08-02-g.md', '2026-08-02-r.md', '2026-08-02-p.md'));
    comuns.forEach((n) => gravar(pasta, n, 'ativo'));
    gravar(pasta, '2026-08-02-g.md', 'ativo', 5, '`src/g/`', null);
    gravar(pasta, '2026-08-02-r.md', 'rascunho', 4, null, null);
    gravar(pasta, '2026-08-02-p.md', 'pronto', 4, null, null);
    const texto = conferirPlanos({ pasta }).problemas.join('\n');
    expect(texto).toMatch(/7 planos ativos que não são de núcleo/);
    expect(texto).toMatch(/2026-08-02-r\.md: falta a linha/);
    expect(texto).toMatch(/2026-08-02-p\.md: falta a linha/);
  });

  it('o caminho do núcleo escrito fora do padrão não escapa da conferência', () => {
    for (const territorio of ['`procedural/nucleo`', '`Procedural/Nucleo/a.js`', '`procedural/`']) {
      const pasta = ambiente(lista('2026-08-02-a.md'));
      gravar(pasta, '2026-08-02-a.md', 'ativo', 5, territorio, 'não');
      expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/declara \*\*Núcleo:\*\* não e o território tem/);
    }
    for (const territorio of ['`./procedural/nucleo/a.js`', '`procedural//nucleo/a.js`']) {
      const pasta = ambiente(lista('2026-08-02-a.md'));
      gravar(pasta, '2026-08-02-a.md', 'ativo', 5, territorio, 'sim');
      expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/caminho inválido/);
    }
  });

  it('a pasta-mãe de um caminho compartilhado continua no território e colide com quem está dentro dela', () => {
    const pasta = ambiente(lista('2026-08-02-a.md', '2026-08-02-b.md'));
    gravar(pasta, '2026-08-02-a.md', 'ativo', 5, '`procedural/`', 'sim');
    gravar(pasta, '2026-08-02-b.md', 'ativo', 5, '`procedural/nucleo/b.js`', 'sim');
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/territórios sobrepostos/);
  });

  it('aceita o campo em outra caixa e com ponto, e recusa o ilegível, o duplicado e o escrito fora do padrão dizendo o recebido', () => {
    const casos = [['**Núcleo:** SIM.', null], ['**Núcleo:** nao', /ilegível \(recebido: "\*\*Núcleo:\*\* nao"\)/],
      ['**Núcleo:** sim\n**Núcleo:** não', /2 linhas \*\*Núcleo:\*\*/], ['**Nucleo:** sim', /achada a linha "\*\*Nucleo:\*\* sim"/],
      ['- **Núcleo:** sim', /achada a linha "- \*\*Núcleo:\*\* sim"/]];
    for (const [linha, esperado] of casos) {
      const pasta = ambiente(lista('2026-08-02-a.md'));
      writeFileSync(join(pasta, '2026-08-02-a.md'), `# Plano\n\n**Estado:** rascunho\n${linha}\n`);
      const texto = conferirPlanos({ pasta }).problemas.join('\n');
      if (esperado) expect(texto).toMatch(esperado); else expect(texto).not.toMatch(/Núcleo/);
    }
  });

  it('confere o campo Núcleo contra o território, nos dois sentidos, e exige o campo', () => {
    const pasta = ambiente(lista('2026-08-02-a.md', '2026-08-02-b.md', '2026-08-02-c.md'));
    gravar(pasta, '2026-08-02-a.md', 'ativo', 5, '`src/a/`', 'sim');
    gravar(pasta, '2026-08-02-b.md', 'ativo', 5, '`procedural/nucleo/b.js`', 'não');
    gravar(pasta, '2026-08-02-c.md', 'ativo', 5, '`src/c/`', null);
    const texto = conferirPlanos({ pasta }).problemas.join('\n');
    expect(texto).toMatch(/2026-08-02-a\.md: declara \*\*Núcleo:\*\* sim e o território não tem caminho em procedural\/nucleo\//);
    expect(texto).toMatch(/2026-08-02-b\.md: declara \*\*Núcleo:\*\* não e o território tem procedural\/nucleo\/b\.js; declare sim/);
    expect(texto).toMatch(/2026-08-02-c\.md: falta a linha \*\*Núcleo:\*\*/);
  });

  it('recusa plano ativo sem a linha de território', () => {
    const pasta = ambiente(lista('2026-08-02-a.md'));
    gravar(pasta, '2026-08-02-a.md', 'ativo', 4, null);
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/2026-08-02-a\.md: plano ativo sem a linha \*\*Território:\*\*/);
  });

  it('recusa território ilegível', () => {
    const pasta = ambiente(lista('2026-08-02-a.md'));
    gravar(pasta, '2026-08-02-a.md', 'ativo', 4, 'tudo');
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/ilegível/);
  });

  it('recusa territórios sobrepostos dizendo os dois planos e o caminho em comum', () => {
    const pasta = ambiente(lista('2026-08-02-a.md', '2026-08-02-b.md'));
    gravar(pasta, '2026-08-02-a.md', 'ativo', 4, '`src/bancada/`, `bancada.html`');
    gravar(pasta, '2026-08-02-b.md', 'ativo', 4, '`src/bancada/cena/luz.js`');
    expect(conferirPlanos({ pasta }).problemas.join('\n'))
      .toMatch(/sobrepostos entre 2026-08-02-a\.md e 2026-08-02-b\.md: src\/bancada\/ e src\/bancada\/cena\/luz\.js.*em comum src\/bancada\//);
  });

  it('aceita arquivos irmãos e ignora os caminhos compartilhados por todos', () => {
    const pasta = ambiente(lista('2026-08-02-a.md', '2026-08-02-b.md'));
    gravar(pasta, '2026-08-02-a.md', 'ativo', 4, '`src/a.js`, `docs/MAPA.md`, `package.json`');
    gravar(pasta, '2026-08-02-b.md', 'ativo', 4, '`src/a.jsx`, `docs/MAPA.md`, `docs/modelar/planos/README.md`');
    expect(conferirPlanos({ pasta }).problemas).toEqual([]);
    expect(CAMINHOS_COMPARTILHADOS).toContain('docs/modelar/gerado/');
    expect(territorioDe('**Território:** `tools/gates.mjs`, `src/x/`\n').caminhos).toEqual(['src/x/']);
  });

  it('recusa plano com mais de 300 linhas', () => {
    const pasta = ambiente();
    gravar(pasta, '2026-08-02-grande.md', 'rascunho', 301);
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/301 linhas.*limite é 300/);
  });

  /* O teto subiu de 200 para 300 em 2026-09-22, e o que estava abaixo do antigo
     continua abaixo do novo: sem este caso, subir o teto e apagar o limite por
     engano dariam o mesmo verde. */
  it('aceita plano logo abaixo do teto', () => {
    const pasta = ambiente('**Planos ativos:** nenhum.\n\nEm rascunho: [grande](2026-08-02-grande.md).\n');
    gravar(pasta, '2026-08-02-grande.md', 'rascunho', 300);
    expect(conferirPlanos({ pasta }).problemas).toEqual([]);
  });

  it('rascunho e pronto moram em rascunhos/, ativo na raiz, e rascunhos/ não guarda concluído', () => {
    const pasta = ambiente('**Planos ativos:** nenhum.\n\nEm rascunho: [r](rascunhos/2026-08-02-r.md), [s](2026-08-02-s.md).\n');
    gravar(pasta, '2026-08-02-r.md', 'rascunho');
    expect(conferirPlanos({ pasta }).problemas).toEqual([]);
    writeFileSync(join(pasta, '2026-08-02-s.md'), '# Plano\n\n**Estado:** rascunho\n**Núcleo:** não\n');
    writeFileSync(join(pasta, 'rascunhos', '2026-08-02-t.md'), '# Plano\n\n**Estado:** ativo\n**Núcleo:** não\n**Território:** `src/t/`\n');
    writeFileSync(join(pasta, 'rascunhos', '2026-08-02-u.md'), '# Plano\n\n**Estado:** concluído\n');
    const texto = conferirPlanos({ pasta }).problemas.join('\n');
    expect(texto).toMatch(/2026-08-02-s\.md: está em 'rascunho' fora de rascunhos\/; .*git mv 2026-08-02-s\.md rascunhos\/2026-08-02-s\.md/);
    expect(texto).toMatch(/rascunhos\/2026-08-02-t\.md: está ativo numa subpasta; .*git mv rascunhos\/2026-08-02-t\.md 2026-08-02-t\.md/);
    expect(texto).toMatch(/rascunhos\/2026-08-02-u\.md: está em rascunhos\/ com estado 'concluído'/);
  });

  it('recusa plano em rascunho ou pronto que o índice não liga', () => {
    const pasta = ambiente();
    gravar(pasta, '2026-08-02-esquecido.md', 'pronto');
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/não liga o plano em 'pronto' rascunhos\/2026-08-02-esquecido\.md/);
  });

  it('recusa índice que não lista um plano ativo', () => {
    const pasta = ambiente();
    gravar(pasta, '2026-08-02-a.md', 'ativo');
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/não lista o plano ativo 2026-08-02-a\.md/);
  });

  it('recusa índice que lista plano que não está ativo', () => {
    const pasta = ambiente(lista('2026-08-02-a.md'));
    gravar(pasta, '2026-08-02-a.md', 'pronto');
    expect(conferirPlanos({ pasta }).problemas.join('\n')).toMatch(/lista como ativo um plano que não está ativo: 2026-08-02-a\.md/);
  });

  it('recusa índice sem a declaração', () => {
    expect(conferirPlanos({ pasta: ambiente('# Planos\n') }).problemas.join('\n')).toMatch(/declaração "Planos ativos" ausente/);
  });
});

describe('gate dos planos ativos nos três índices', () => {
  const a = '2026-10-21-a.md';
  const b = '2026-10-22-b.md';

  function tres({ raiz, indice, planos }) {
    const pasta = mkdtempSync(join(tmpdir(), 'modelar-ativo-'));
    temporarias.push(pasta);
    writeFileSync(join(pasta, 'raiz.md'), raiz);
    writeFileSync(join(pasta, 'indice.md'), indice);
    writeFileSync(join(pasta, 'planos.md'), planos);
    return { readme: join(pasta, 'raiz.md'), indice: join(pasta, 'indice.md'), planos: join(pasta, 'planos.md') };
  }

  it('aceita os três apontando os mesmos planos, em qualquer ordem', () => {
    const caminhos = tres({
      raiz: `Texto.\n\nPlanos ativos: [A](docs/modelar/planos/${a}), [B](docs/modelar/planos/${b}).\n\nOutro.\n`,
      indice: `- Planos ativos: [B](planos/${b}) e [A](planos/${a}); pronto: outro.\n`,
      planos: `**Planos ativos:**\n\n1. [A](${a}), \`src/a/\`, fatia 2.\n2. [B](${b}), nenhum, fatia 1.\n\nDepois.\n`,
    });
    const { problemas, declarados } = conferirPlanoAtivoNosIndices(caminhos);
    expect(problemas).toEqual([]);
    expect(declarados.map(([, valor]) => valor)).toEqual([`${a}, ${b}`, `${a}, ${b}`, `${a}, ${b}`]);
  });

  it('aceita os três sem plano ativo', () => {
    const caminhos = tres({
      raiz: 'Planos ativos: nenhum; o último fechou.\n',
      indice: '- Planos ativos: nenhum.\n',
      planos: '**Planos ativos:** nenhum.\n',
    });
    expect(conferirPlanoAtivoNosIndices(caminhos).problemas).toEqual([]);
  });

  it('recusa o README da raiz que diz nenhum quando os outros apontam planos', () => {
    const caminhos = tres({
      raiz: 'Planos ativos: nenhum.\n',
      indice: `- Planos ativos: [A](planos/${a}).\n`,
      planos: `**Planos ativos:**\n\n1. [A](${a}).\n`,
    });
    expect(conferirPlanoAtivoNosIndices(caminhos).problemas.join('\n')).toMatch(/divergem.*README\.md → nenhum/);
  });

  it('recusa índice que esquece um dos planos', () => {
    const caminhos = tres({
      raiz: `Planos ativos: [A](docs/modelar/planos/${a}), [B](docs/modelar/planos/${b}).\n`,
      indice: `- Planos ativos: [A](planos/${a}).\n`,
      planos: `**Planos ativos:**\n\n1. [A](${a}).\n2. [B](${b}).\n`,
    });
    expect(conferirPlanoAtivoNosIndices(caminhos).problemas.join('\n')).toMatch(/divergem/);
  });

  it('recusa índice que deixa de declarar os planos ativos', () => {
    const caminhos = tres({
      raiz: 'Sem declaração.\n',
      indice: '- Planos ativos: nenhum.\n',
      planos: '**Planos ativos:** nenhum.\n',
    });
    expect(conferirPlanoAtivoNosIndices(caminhos).problemas.join('\n')).toMatch(/README\.md: não declara/);
  });

  it('os arquivos reais concordam', () => {
    expect(conferirPlanoAtivoNosIndices().problemas).toEqual([]);
  });
});

describe('linhas "Planos ativos" geradas da fonte', () => {
  const fonte = '# Planos\n\n**Planos ativos:**\n\n1. [um plano](a.md). Território: x.\n2. [outro plano](b.md). Território: y.\n\nfim\n';
  const P = ['docs', 'modelar', 'planos'].join('/') + '/';
  const linha = (miolo, prefixo = '') => `Planos ativos: <!-- planos-ativos:inicio -->${miolo}<!-- planos-ativos:fim -->\n${prefixo}`;
  const raiz = (readme, indice) => {
    const pasta = mkdtempSync(join(tmpdir(), 'modelar-gerado-'));
    temporarias.push(pasta);
    mkdirSync(join(pasta, 'docs/modelar/planos'), { recursive: true });
    writeFileSync(join(pasta, 'docs/modelar/planos/README.md'), fonte);
    writeFileSync(join(pasta, 'README.md'), readme);
    writeFileSync(join(pasta, 'docs/modelar/INDEX.md'), `- ${indice}`);
    return pasta;
  };
  const certaRaiz = linha(`[um plano](${P}a.md) e [outro plano](${P}b.md).`);
  const certaIndice = linha('[um plano](planos/a.md) e [outro plano](planos/b.md).');

  it('aceita as linhas em dia com a fonte', () => {
    expect(conferirLinhasGeradas({ raiz: raiz(certaRaiz, certaIndice) })).toEqual([]);
  });

  it('acusa linha desatualizada e diz o comando que conserta', () => {
    const velha = linha(`[um plano](${P}a.md).`);
    const problemas = conferirLinhasGeradas({ raiz: raiz(velha, certaIndice) });
    expect(problemas).toHaveLength(1);
    expect(problemas[0]).toContain('README.md');
    expect(problemas[0]).toContain('npm run planos:gerar');
  });

  it('acusa marcador perdido', () => {
    const problemas = conferirLinhasGeradas({ raiz: raiz(certaRaiz, 'Planos ativos: [um plano](planos/a.md).\n') });
    expect(problemas.join('\n')).toMatch(/INDEX\.md perdeu um marcador/);
  });

  it('gerar regrava a linha velha e deixa o resto do texto', () => {
    const pasta = raiz(`antes\n${linha('velho.')}depois\n`, certaIndice);
    expect(gerarLinhas({ raiz: pasta })).toEqual([]);
    expect(readFileSync(join(pasta, 'README.md'), 'utf8')).toBe(`antes\n${certaRaiz}depois\n`);
    expect(conferirLinhasGeradas({ raiz: pasta })).toEqual([]);
  });
});

describe('encerrar um plano', () => {
  const PLANO = ['docs', 'modelar', 'planos', '2026-12-01-exemplo.md'].join('/');
  const CRONICA = ['docs', 'modelar', 'decisoes', 'PLANOS-ENCERRADOS.md'].join('/');

  it('a linha nova entra antes da primeira linha de plano, com o commit e o caminho do texto', () => {
    const cronica = '# Planos encerrados\n\nCabeçalho.\n\n- `2026-11-10-antigo.md`: concluído.\n';
    const nova = acrescentarNaCronica(cronica, '2026-12-01-exemplo.md', 'concluído em 2026-12-02: entregou o exemplo.', 'abc1234');
    const linhas = nova.split('\n');
    expect(linhas[4]).toBe(`- \`2026-12-01-exemplo.md\`: concluído em 2026-12-02: entregou o exemplo. O texto está no commit \`abc1234\`, em \`${PLANO}\`.`);
    expect(linhas[5]).toBe('- `2026-11-10-antigo.md`: concluído.');
    expect(() => acrescentarNaCronica('# vazia\n', 'x.md', 'y', 'z')).toThrow('nenhuma linha de plano');
  });

  it('o link de documento para o plano passa a apontar para a crônica, com o texto mantido e os outros links intactos', () => {
    const texto = 'Ver [o exemplo](2026-12-01-exemplo.md), [outro](2026-12-02-outro.md) e [fora](https://exemplo.invalid/2026-12-01-exemplo.md).';
    expect(trocarLinksDoPlano(texto, ['docs', 'modelar', 'planos', 'README.md'].join('/'), PLANO, CRONICA))
      .toBe('Ver [o exemplo](../decisoes/PLANOS-ENCERRADOS.md), [outro](2026-12-02-outro.md) e [fora](https://exemplo.invalid/2026-12-01-exemplo.md).');
    expect(trocarLinksDoPlano('[p](../../planos/2026-12-01-exemplo.md#fatias)', ['docs', 'modelar', 'banco-de-provas', 'x', 'README.md'].join('/'), PLANO, CRONICA))
      .toBe('[p](../../decisoes/PLANOS-ENCERRADOS.md)');
  });
});

describe('Cérebro 1, fatia 3: gate sem número e fechamento sem devolução, só para frente', async () => {
  const { gatesSemNumero, problemaDaDevolucao, problemasDoCerebro } = await import('./planos.mjs');
  const { readdirSync: ler } = await import('node:fs');
  const plano = ({ estado = 'ativo', decisao = '2026-12-18', gate = '1. A medida da folga fica abaixo de 0,5 mm.', fech = '' } = {}) =>
    `# P\n\n**Estado:** ${estado}\n\n**Decisão:** "sim" (por: x, ${decisao}).\n\n## Gate de saída\n\n${gate}\n2. CI verde.\n\n## Fechamento\n\n${fech}\n`;
  it('reprova o gate de medida sem número no plano ativado depois do corte e passa com o número', () => {
    expect(problemasDoCerebro('p.md', 'ativo', plano({ gate: '1. A medida da folga fica pequena.' })).join()).toMatch(/sem número/);
    expect(problemasDoCerebro('p.md', 'ativo', plano())).toEqual([]);
    expect(gatesSemNumero(plano({ gate: '1. O ensaio passa.\n   continua sem valor.' }))).toHaveLength(1);
  });
  it('não reprova o plano ativado até o corte', () => {
    expect(problemasDoCerebro('p.md', 'ativo', plano({ decisao: '2026-12-17', gate: '1. A medida fica pequena.' }))).toEqual([]);
  });
  it('reprova o concluído depois do corte sem devolução, com caminho inexistente ou nada sem motivo, e passa a certa', () => {
    const c = (linha) => problemasDoCerebro('p.md', 'concluído', plano({ estado: 'concluído', fech: `Concluído em 2026-12-20.\n\n${linha}` }));
    expect(c('').join()).toMatch(/não declara a linha "Devolução ao Cérebro:"/);
    expect(c('Devolução ao Cérebro: `nao/existe.md`').join()).toMatch(/caminho inexistente: nao\/existe\.md/);
    expect(c('Devolução ao Cérebro: nada').join()).toMatch(/precisa do motivo/);
    expect(c('Devolução ao Cérebro: `tools/mapa/planos.mjs`, verificação nova.')).toEqual([]);
    expect(c('Devolução ao Cérebro: nada, porque o plano só mudou geometria.')).toEqual([]);
    expect(problemaDaDevolucao(plano({ fech: 'Devolução ao Cérebro: `CLAUDE.md`' }))).toBeNull();
  });
  it('não reprova o concluído até o corte', () => {
    expect(problemasDoCerebro('p.md', 'concluído', plano({ estado: 'concluído', fech: 'Concluído em 2026-12-17.' }))).toEqual([]);
  });
  it('os planos de hoje não são recusados, inclusive os quatro medidos que a regra sem corte recusaria', () => {
    const pasta = join(import.meta.dirname, '../../docs/modelar/planos');
    const nomes = [...ler(pasta), ...ler(join(pasta, 'rascunhos')).map((n) => `rascunhos/${n}`)].filter((n) => /^(rascunhos\/)?\d{4}-/.test(n));
    for (const n of ['rascunhos/2026-11-25-acabamento-hard-surface.md', '2026-12-04-instrucoes-curtas.md', '2026-12-17-consertos-de-ferramenta.md']) expect(nomes).toContain(n);
    for (const n of nomes) {
      const t = readFileSync(join(pasta, n), 'utf8');
      const estado = t.match(/^\*\*Estado:\*\*\s*(.+?)\s*$/mi)?.[1]?.toLowerCase();
      expect(problemasDoCerebro(n, estado, t), n).toEqual([]);
    }
    const robo = readFileSync(join(pasta, 'congelados/2026-11-14-modelagem-de-robo.md'), 'utf8');
    expect(gatesSemNumero(robo).length).toBeGreaterThan(0);
  });
});
