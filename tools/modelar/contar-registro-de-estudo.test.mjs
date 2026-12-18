/* contar-registro-de-estudo.test.mjs — confere a contagem de arquivos avulsos e leituras de código num registro sintético, com o
 * registro limpo (zero e zero) e os defeitos plantados (escrita avulsa, edição da receita à mão, leitura de src/ e de modulos/ por
 * Read, cat, grep e Grep), cada um acusado. */
import { describe, expect, it } from 'vitest';
import { contarRegistro, ehCodigo } from './contar-registro-de-estudo.mjs';

let id = 0;
const uso = (name, input) => JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: `t${id++}`, name, input }] } });
const registro = (...linhas) => linhas.join('\n');
const RAIZ = '/home/user/nos-mecanifica/.claude/worktrees/agent-x';

const LIMPO = registro(
  uso('Read', { file_path: `${RAIZ}/docs/modelar/banco-de-provas/ferramenta-de-material-2026-12-17/FICHA-DO-MATERIAL.md` }),
  uso('Write', { file_path: '/tmp/claude-0/s/1/scratchpad/opcoes.json', content: '{}' }),
  uso('Bash', { command: 'npm run -s material:opcoes -- materiais-de-prova /tmp/claude-0/s/1/scratchpad/opcoes.json --selecionadas=placaDeTinta' }),
  uso('Bash', { command: 'cat > tmp/ceramica.json <<\'E\'\n{"cor":"#fff"}\nE\nnpm run -s material:amostra -- tmp/ceramica.json' }),
  uso('Bash', { command: 'npm run -s material:aplicar -- materiais-de-prova tmp/material-opcoes/materiais-de-prova/folha.json a 2>&1 | tail -3' }),
  uso('Bash', { command: 'ls node_modules/three/src | head; grep -n tinta tools/fixtures/acervo/materiais-de-prova/receita.js' }),
);

describe('contarRegistro', () => {
  it('o registro que só usa a ficha e os comandos dá zero e zero', () => {
    expect(contarRegistro(LIMPO)).toEqual({ avulsos: [], leituras: [] });
  });

  it('acusa cada defeito plantado', () => {
    const r = contarRegistro(registro(
      LIMPO,
      uso('Write', { file_path: `${RAIZ}/tmp/montar-folha.mjs`, content: 'x' }),
      uso('Edit', { file_path: `${RAIZ}/tools/fixtures/acervo/materiais-de-prova/receita.js`, old_string: 'a', new_string: 'b' }),
      uso('Bash', { command: 'node -e "1" > tmp/saida.txt' }),
      uso('Read', { file_path: `${RAIZ}/src/autoria/material-da-receita.js` }),
      uso('Bash', { command: 'cd /x && cat modulos/textura/src/index.js | head' }),
      uso('Bash', { command: 'grep -rn aspereza src/autoria' }),
      uso('Grep', { pattern: 'verniz', path: `${RAIZ}/modulos/textura` }),
    ));
    expect(r.avulsos.map((a) => a.por)).toEqual(['Write', 'Edit', 'Bash']);
    expect(r.leituras.map((l) => l.por)).toEqual(['Read', 'Bash', 'Bash', 'Grep']);
  });

  it('o arquivo de entrada só deixa de contar quando um comando material:* o recebe', () => {
    const r = contarRegistro(registro(uso('Write', { file_path: '/tmp/opcoes.json', content: '{}' }), uso('Bash', { command: 'cat /tmp/opcoes.json' })));
    expect(r.avulsos).toHaveLength(1);
  });

  it('só src/ e modulos/ da raiz contam como código', () => {
    expect(ehCodigo(`${RAIZ}/src/x.js`)).toBe(true);
    expect(ehCodigo('modulos/textura')).toBe(true);
    expect(ehCodigo('node_modules/three/src/x.js')).toBe(false);
    expect(ehCodigo('tools/modelar/material-opcoes.mjs')).toBe(false);
  });
});
