#!/usr/bin/env node
/* conferir-cena.mjs — lê uma cena declarada em JSON (peças postas, câmera, faixas livres, apoios) e acusa a sobreposição na tela, os pisos no
   mesmo plano, a peça na faixa livre, o apoio que não acontece e a peça dentro de outra.
   As conferências são funções puras de `src/autoria/conferencias-de-cena/`; aqui só se lê o disco e se escreve o resultado. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerGlb } from '../../modulos/exportador-gltf/src/index.js';
import { caixaDoGltf } from '../../src/autoria/conferencias-de-cena/caixa-do-gltf.js';
import { conferirCena } from '../../src/autoria/conferencias-de-cena/conferir-cena.js';

const USO = `Uso: npm run conferir:cena -- <cena.json> [--json] [--ajuda]
  <cena.json>  a cena declarada; o caminho de cada .glb é lido a partir da pasta dela
  --json       escreve o resultado inteiro em JSON (regra, peças, medida, limite e mensagem de cada achado)
  --ajuda      mostra este texto
  Sai com 0 quando a cena passa, 1 quando alguma conferência acusa e 2 quando a declaração ou um arquivo não pode ser lido.
  O formato da declaração, com um exemplo que roda: docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/README.md
`;

/** Confere a cena do arquivo, medindo cada GLB uma vez. */
export function conferirArquivoDeCena(arquivo) {
  const caminho = resolve(arquivo);
  if (!existsSync(caminho)) throw new Error(`o arquivo '${arquivo}' não existe. Conserto: passe o caminho de uma cena declarada em JSON.`);
  let dado;
  try { dado = JSON.parse(readFileSync(caminho, 'utf8')); } catch (erro) { throw new Error(`'${arquivo}' não é JSON válido (${erro.message}). Conserto: corrija o arquivo.`); }
  const caixas = new Map();
  const caixaDoArquivo = (glb) => {
    const destino = resolve(dirname(caminho), glb);
    if (!caixas.has(destino)) {
      if (!existsSync(destino)) throw new Error(`o arquivo '${glb}' não existe em '${relative(process.cwd(), destino)}'. Conserto: o caminho do .glb é contado a partir da pasta da cena.`);
      let aberto;
      try { aberto = lerGlb(readFileSync(destino)); } catch (erro) { throw new Error(`'${glb}' não é um .glb que se leia (${erro.message}). Conserto: exporte a peça por 'npm run exportar:gltf'.`); }
      caixas.set(destino, caixaDoGltf(aberto, glb));
    }
    return caixas.get(destino);
  };
  return conferirCena(dado, { caixaDoArquivo });
}

function principal(args) {
  if (args.includes('--ajuda')) { process.stdout.write(USO); return 0; }
  try {
    const opcao = args.find((a) => a.startsWith('--') && a !== '--json');
    if (opcao) throw new Error(`opção desconhecida '${opcao}'.\n${USO}`);
    const arquivos = args.filter((a) => !a.startsWith('--'));
    if (arquivos.length !== 1) throw new Error(`recebido ${arquivos.length} arquivo(s); esperado um.\n${USO}`);
    const r = conferirArquivoDeCena(arquivos[0]);
    if (args.includes('--json')) process.stdout.write(`${JSON.stringify(r, null, 2)}\n`);
    else {
      process.stdout.write(`Cena de ${r.pecas} peça(s).\n`);
      const unidade = (regra) => (regra === 'mesmo-plano' ? 'piso(s)' : 'regra(s)');
      for (const [regra, n] of Object.entries(r.conferidas)) {
        const quantos = r.achados.filter((a) => a.regra === regra).length;
        process.stdout.write(`  ${regra}: ${n === 0 ? 'não conferida, a cena não a declara' : `${n} ${unidade(regra)}, ${quantos} achado(s)`}\n`);
      }
      for (const a of r.achados) process.stdout.write(`${a.mensagem}\n`);
      process.stdout.write(r.aprovada ? 'A cena passa.\n' : `A cena reprova com ${r.achados.length} achado(s).\n`);
    }
    return r.aprovada ? 0 : 1;
  } catch (erro) {
    process.stderr.write(`Erro: ${erro.message}\n`);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exitCode = principal(process.argv.slice(2));
