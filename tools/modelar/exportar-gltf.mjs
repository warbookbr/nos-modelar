/* exportar-gltf.mjs — CLI que grava uma receita procedural como glTF 2.0 binário (.glb), com os materiais dela.
   Uso: npm run exportar:gltf -- <peça ou montagem> [--saida <arquivo>] [--ambiente estudio|ceu] */
import { avisoDeExportacao } from '../cerebro/fora-do-lugar.mjs';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  AMBIENTES, COMO_DECLARAR_ANCORA, COMO_DECLARAR_FRENTE, ErroExportacaoGltf, NOME_DO_SCRIPT_DO_CABO, NOME_DO_ZIP_DO_ADDON, ancorasDoTopo, atualizarManifesto, conferirOrcamento, conferirPaleta, coresUsadas,
  deslocamentoParaOChao, exportarGltf, exportarMontagemGltf, frenteDeclarada, girarEmY, lerFrente, lerOrcamento, lerPaleta, lerScriptDoCaboVivo, nosDasAncoras, quartosDeVolta, transladar, zipDoAddonDoCabo,
} from '../../modulos/exportador-gltf/src/index.js';
import { conferirCamadasTransparentes, lerTetoDeCamadas, lerVistaObliqua } from '../../modulos/exportador-gltf/src/conferencia.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { lerMontagemPersistida } from '../../src/autoria/ler-montagem-persistida.js';
import { resolverMontagemPersistida } from '../../src/autoria/resolver-montagem-persistida.js';
import { carregadoresDeReceitas } from './peca-com-parametros.mjs';
import { carregarReceita, conferirSemOrfaos, semFaceSemArea } from './exportar-obj.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(AQUI, '../..');

const USO = 'Uso: npm run exportar:gltf -- <peça> [--saida <arquivo>] [--ambiente estudio|ceu] [--articulacoes <arquivo.json>] [--cabos <arquivo.json>]\n'
  + '       [--paleta=<arquivo.json>] [--orcamento=<triangulos>,<kb>] [--frente=+z|-z|+x|-x] [--origem=chao] [--camadas=<teto>] [--vista-obliqua=<elev>,<az>] [--manifesto=<arquivo.json>] [--sem-normais[=quebras]] [--ajuda]\n'
  + '  <peça>               nome ou caminho da receita (o mesmo que a bancada aceita), ou a montagem: o objeto com montagem.json\n'
  + '                       (braco-robotico) ou o caminho do .json; sai um nó por instância, na pose de repouso da montagem\n'
  + '  --saida <arquivo>    destino do .glb (padrão: exportacoes/gltf/<peça>.glb); sobrescreve o que houver\n'
  + '  --articulacoes <arq> (só montagem) lista JSON de declarações de junta; cada peça que uma junta move sai filha do nó `junta-<id>`, no pivô e com o eixo dela\n'
  + '  --cabos <arquivo>    (só montagem) lista JSON de pedidos de cabo por portas ({ de: { instancia, porta }, para: { instancia, porta }, comprimento, diametro, ... });\n'
  + `                       sai o cabo na pose de repouso, os nós das pontas, os dados em extras, o script do Blender (${NOME_DO_SCRIPT_DO_CABO}) e o addon instalável (${NOME_DO_ZIP_DO_ADDON}) ao lado do .glb\n`
  + `  --ambiente <nome>    ${AMBIENTES.join(' ou ')} (padrão estudio); vai como metadado (extras), porque o glTF não leva ambiente\n`
  + '  As opções abaixo valem para peça (não para montagem), levam `=` e, sem nenhuma delas, a saída é a de sempre, byte a byte.\n'
  + '  --paleta=<arq.json>  lista de cores sRGB em hexadecimal (["#F4E9D8", ...] ou [{ "nome", "cor" }]); recusa material de cor fora da lista (dizendo a parte, o material, a cor e a mais próxima),\n'
  + '                       material com textura ou mapa (relevo, flocos, tipo madeira ou tecido) e face sem material; a entrada pode dizer\n'
  + '                       "mistura": "transparente" e "opacidade" (maior que 0 e menor que 1), e o material da receita de mesma cor a repete ou é recusado\n'
  + '  --orcamento=<t>,<kb> recusa o GLB com mais de <t> triângulos ou mais de <kb> KB (bytes/1024), dizendo o medido e o limite; o arquivo não é gravado\n'
  + `  --frente=<eixo>      gira a peça em y para a frente dela ficar em +z, -z, +x ou -x; a receita declara a frente: ${COMO_DECLARAR_FRENTE}; sem a declaração o comando recusa\n`
  + '  --origem=chao        translada a peça para a base da caixa envolvente ficar em y = 0 e o centro dela em x = 0 e z = 0 (depois do giro)\n'
  + '  --camadas=<teto>     conta as peças transparentes que cada reta atravessa, numa grade de 50 mm sobre a pegada, na vertical e na vista oblíqua;\n'
  + '                       recusa quando passa do teto, dizendo a direção, a contagem e o ponto; a contagem sai no diagnóstico (camadasTransparentes)\n'
  + '  --vista-obliqua=<e>,<a> elevação e azimute em graus da vista oblíqua da contagem (padrão 45,45); só vale com --camadas\n'
  + '  --sem-normais        grava sem o atributo NORMAL, para destino que calcula a normal na hora (flatShading); os cantos de mesma posição viram um vértice e o índice sai em 16 bits quando cabe;\n'
  + '                       com =quebras, o canto só se junta ao vizinho de mesma normal, para o destino recalcular a normal suave (computeVertexNormals) com as quebras das faces sólidas\n'
  + '  --manifesto=<arq>    acrescenta ou troca a entrada da peça (peça, receita, commit, triângulos, KB, cores, partes, âncoras) no manifesto, que guarda as peças em ordem de nome\n'
  + `  Âncoras: cada ponto de TOPO chamado ancora-<uso> ou ancora-<uso>-<n> sai como nó vazio de mesmo nome, com a posição e a frente da peça (${COMO_DECLARAR_ANCORA})\n`
  + '  --ajuda              mostra este texto\n';

export function parseArgs(args = process.argv.slice(2)) {
  const opcoes = { peca: null, saida: null, ambiente: 'estudio', articulacoes: null, cabos: null, paleta: null, orcamento: null, frente: null, origem: null, camadas: null, vistaObliqua: null, manifesto: null, semNormais: false, ajuda: false };
  const valor = (i, nome) => {
    const v = args[i + 1];
    if (v === undefined || v.startsWith('--')) throw new Error(`${nome} pede um valor.\n${USO}`);
    return v;
  };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--saida') { opcoes.saida = valor(i, arg); i += 1; } else if (arg.startsWith('--saida=')) opcoes.saida = arg.slice('--saida='.length);
    else if (arg === '--articulacoes') { opcoes.articulacoes = valor(i, arg); i += 1; } else if (arg.startsWith('--articulacoes=')) opcoes.articulacoes = arg.slice('--articulacoes='.length);
    else if (arg === '--cabos') { opcoes.cabos = valor(i, arg); i += 1; } else if (arg.startsWith('--cabos=')) opcoes.cabos = arg.slice('--cabos='.length);
    else if (arg === '--ambiente') { opcoes.ambiente = valor(i, arg); i += 1; } else if (arg.startsWith('--ambiente=')) opcoes.ambiente = arg.slice('--ambiente='.length);
    else if (arg === '--ajuda') opcoes.ajuda = true;
    else if (arg === '--sem-normais') opcoes.semNormais = true;
    else if (arg === '--sem-normais=quebras') opcoes.semNormais = 'quebras';
    else if (arg.startsWith('--vista-obliqua=')) opcoes.vistaObliqua = arg.slice('--vista-obliqua='.length);
    else if (arg.startsWith('--sem-normais=')) throw new Error(`--sem-normais aceita só o valor 'quebras': recebido '${arg}'. Conserto: escreva --sem-normais ou --sem-normais=quebras.\n${USO}`);
    else if (/^--(paleta|orcamento|frente|origem|camadas|vista-obliqua|manifesto)$/.test(arg)) throw new Error(`${arg} leva '=': recebido '${arg}'; esperado ${arg}=<valor>. Conserto: escreva ${arg}=<valor>, sem espaço.\n${USO}`);
    else if (/^--(paleta|orcamento|frente|origem|camadas|manifesto)=/.test(arg)) {
      const [nome, ...resto] = arg.slice(2).split('=');
      const valor = resto.join('=');
      if (!valor) throw new Error(`--${nome}= está vazio. Conserto: escreva --${nome}=<valor>.\n${USO}`);
      opcoes[nome] = valor;
    } else if (arg.startsWith('--')) throw new Error(`opção desconhecida '${arg}'.\n${USO}`);
    else if (!opcoes.peca) opcoes.peca = arg;
    else throw new Error(`argumento a mais '${arg}'.\n${USO}`);
  }
  if (!AMBIENTES.includes(opcoes.ambiente)) throw new Error(`ambiente '${opcoes.ambiente}' desconhecido. Aceitos: ${AMBIENTES.join(', ')}.`);
  if (opcoes.origem !== null && opcoes.origem !== 'chao') throw new Error(`--origem: recebido '${opcoes.origem}'; esperado 'chao'. Conserto: escreva --origem=chao.`);
  return opcoes;
}

function gravarAtomico(caminho, bytes) {
  const temporario = `${caminho}.tmp`;
  try {
    writeFileSync(temporario, bytes);
    renameSync(temporario, caminho);
  } catch (err) {
    if (existsSync(temporario)) unlinkSync(temporario);
    throw err;
  }
}

/* o nome do arquivo de saída: o nome da pasta da peça quando a entrada é `receita.js`, senão o do arquivo */
function nomeDoArquivo(caminhoReceita) {
  const base = basename(caminhoReceita, extname(caminhoReceita));
  return (base === 'receita' || base === 'index' ? basename(dirname(caminhoReceita)) : base).replace(/[^a-zA-Z0-9_-]/g, '_');
}

/* A montagem que a entrada nomeia: o caminho de um .json ou o objeto de `procedural/pecas/<objeto>/montagem.json`; null quando é receita. */
function caminhoDaMontagem(peca) {
  const limpo = peca.trim();
  if (limpo.endsWith('.json')) return isAbsolute(limpo) ? resolve(limpo) : resolve(process.cwd(), limpo);
  const doObjeto = resolve(REPO, 'procedural/pecas', limpo, 'montagem.json');
  return /^[a-z0-9][a-z0-9-]*$/.test(limpo) && existsSync(doObjeto) ? doObjeto : null;
}

/* As receitas das peças que a montagem cita, descendo pelas submontagens (`<pasta da montagem>/<ref>.json`). */
async function receitasDaMontagemInteira(dado, pasta, receitas = {}, visitadas = new Set()) {
  for (const { alvo } of lerMontagemPersistida(dado).instancias) {
    if (alvo.tipo === 'montagem') {
      if (visitadas.has(alvo.ref)) continue;
      visitadas.add(alvo.ref);
      await receitasDaMontagemInteira(JSON.parse(readFileSync(resolve(pasta, `${alvo.ref}.json`), 'utf8')), pasta, receitas, visitadas);
    } else if (!Object.hasOwn(receitas, alvo.ref)) {
      const modulo = await import(pathToFileURL(resolverCaminhoReceita(alvo.ref, { raiz: REPO })).href);
      const receita = modulo.default ?? modulo.receita;
      if (!receita?.PASSOS) throw new Error(`a receita '${alvo.ref}' não exporta o objeto da receita como default.`);
      receitas[alvo.ref] = receita;
    }
  }
  return receitas;
}

/* As instâncias posicionadas, pelo resolvedor da montagem que a bancada e a autoria usam; as submontagens saem achatadas, com o caminho.
   A face que a exportação não triangula sem triângulo de área nula (`face-degenerada`) é pulada, como `exportar:obj --pular-face-sem-area`
   faz, e vai em `puladas` com a instância: a tira fica com um furo que a imagem não mostra, e o arquivo diz quantas e onde. */
export function instanciasDaMontagem(resolvida, puladas = []) {
  const saida = [];
  const percorrer = (montagem) => {
    for (const inst of montagem.instancias) {
      if (inst.alvo.tipo === 'montagem') percorrer(inst.montagem);
      else {
        const nome = inst.caminho.join('/');
        const { neutro, puladas: dela } = semFaceSemArea(inst.definicao.neutro);
        for (const p of dela) puladas.push({ instancia: nome, ...p });
        saida.push({ nome, neutro, materiais: inst.definicao.neutro.materiais ?? {}, pose: inst.poseMundo });
      }
    }
  };
  percorrer(resolvida);
  return saida;
}

export async function resolverMontagemDeArquivo(caminhoMontagem) {
  const dado = JSON.parse(readFileSync(caminhoMontagem, 'utf8'));
  const pasta = dirname(caminhoMontagem);
  const receitas = await receitasDaMontagemInteira(dado, pasta);
  const resolvida = await resolverMontagemPersistida(dado, {
    ...carregadoresDeReceitas(receitas),
    carregarMontagem: async (ref) => JSON.parse(readFileSync(resolve(pasta, `${ref}.json`), 'utf8')),
  });
  return resolvida;
}

/* A montagem resolvida como glTF. `articulacoes` são as declarações de junta (as de `procedural/extensoes/articulacao/`) e `cabos` os pedidos de cabo por portas
   (`procedural/familias/cabo/montagem.js`), os dois com a montagem na pose de repouso; `execucao` traz os registros das famílias, e sem ele sai o de `criarRegistroDeFamilias`. */
export async function gerarMontagemResolvida({ resolvida, nome = resolvida.id, articulacoes = [], cabos = [], ambiente = 'estudio', execucao = null }) {
  const puladas = [];
  let listaDeMateriais = null;
  const instancias = instanciasDaMontagem(resolvida, puladas);
  const opcoes = { nome, instancias, ambiente };
  if (articulacoes.length || cabos.length) {
    const { cursoDaJunta, pedidoNaPose, portasDaResolvida } = await import('../../procedural/familias/cabo/montagem.js');
    opcoes.juntas = articulacoes.map((declaracao) => {
      const curso = cursoDaJunta(resolvida, declaracao);
      return {
        id: curso.id, tipo: curso.tipo, eixo: curso.eixo, centro: curso.centro, fixo: declaracao.fixo.caminho.join('/'), moveis: curso.moveis,
        curso: { minimo: curso.valores[0], maximo: curso.valores.at(-1), unidade: curso.unidade },
      };
    });
    opcoes.cabos = [];
    if (cabos.length) {
      const { cabo, medidasDoPedido } = await import('../../procedural/familias/cabo/pedido.js');
      const { extrasDoCabo, linhaDeMaterial, listaDeMateriaisDosCabos } = await import('../../procedural/familias/cabo/exportacao.js');
      const registro = execucao ?? (await import('../../procedural/familias/index.js')).criarRegistroDeFamilias();
      const exec = { registroOperacoes: registro.registroOperacoes, registroComposicoes: registro.registroComposicoes };
      const portas = portasDaResolvida(resolvida);
      const linhasDeMaterial = [];
      for (const pedidoPorPortas of cabos) {
        const pedido = pedidoNaPose(pedidoPorPortas, portas);
        medidasDoPedido(pedido);
        const receita = { meta: { nome: pedido.id ?? 'cabo' }, CHAMADAS_COMPOSICOES: cabo(pedido), PARAMS: {}, TOPO: {}, ALIASES: [], MATERIAIS: {} };
        const { neutro } = executarReceita(receita, exec);
        const { neutro: inteiro, puladas: dele } = semFaceSemArea(neutro);
        for (const p of dele) puladas.push({ instancia: pedido.id ?? 'cabo', ...p });
        const ponta = (lado) => ({ instancia: pedidoPorPortas[lado].instancia, porta: pedidoPorPortas[lado].porta, ponto: pedido[lado].ponto.map((c) => c / 1000), direcao: pedido[lado].direcao });
        const rotulo = (lado) => `${pedidoPorPortas[lado].instancia}/${pedidoPorPortas[lado].porta}`;
        linhasDeMaterial.push(linhaDeMaterial({ nome: pedido.id ?? 'cabo', pedido, de: rotulo('de'), para: rotulo('para') }));
        opcoes.cabos.push({ nome: pedido.id ?? 'cabo', neutro: inteiro, materiais: neutro.materiais ?? {}, pontas: { de: ponta('de'), para: ponta('para') }, extras: extrasDoCabo(pedido) });
      }
      listaDeMateriais = listaDeMateriaisDosCabos(linhasDeMaterial);
    }
  }
  const resultado = exportarMontagemGltf(opcoes);
  resultado.diagnostico.facesPuladas = puladas;
  if (listaDeMateriais) resultado.diagnostico.listaDeMateriaisDosCabos = listaDeMateriais;
  return resultado;
}

async function exportarMontagem(caminhoMontagem, ambiente, articulacoes, cabos) {
  const resolvida = await resolverMontagemDeArquivo(caminhoMontagem);
  const resultado = await gerarMontagemResolvida({ resolvida, articulacoes, cabos, ambiente });
  return { resultado, nomeArquivo: resolvida.id.replace(/[^a-zA-Z0-9_-]/g, '_') };
}

/* Grava o script do Blender do cabo vivo ao lado do .glb; devolve o caminho. */
export function gravarScriptDoCabo(pastaDoGlb) {
  const destino = resolve(pastaDoGlb, NOME_DO_SCRIPT_DO_CABO);
  gravarAtomico(destino, lerScriptDoCaboVivo());
  return destino;
}

/* Grava o `.zip` instalável do addon do cabo vivo ao lado do .glb; devolve o caminho. */
export function gravarAddonDoCabo(pastaDoGlb) {
  const destino = resolve(pastaDoGlb, NOME_DO_ZIP_DO_ADDON);
  gravarAtomico(destino, zipDoAddonDoCabo());
  return destino;
}

const lerLista = (arquivo, nome) => {
  const dado = JSON.parse(readFileSync(isAbsolute(arquivo) ? arquivo : resolve(process.cwd(), arquivo), 'utf8'));
  if (!Array.isArray(dado)) throw new Error(`${nome}: o arquivo '${arquivo}' precisa ser uma lista JSON.`);
  return dado;
};

const lerJson = (arquivo, opcao) => {
  const caminho = isAbsolute(arquivo) ? arquivo : resolve(process.cwd(), arquivo);
  if (!existsSync(caminho)) throw new Error(`${opcao}: o arquivo '${arquivo}' não existe. Conserto: passe o caminho de um JSON existente, ${opcao}=<arquivo.json>.`);
  try { return JSON.parse(readFileSync(caminho, 'utf8')); } catch (err) { throw new Error(`${opcao}: '${arquivo}' não é JSON válido (${err.message}). Conserto: corrija o arquivo.`); }
};

const commitDoRepositorio = () => {
  try { return execFileSync('git', ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; }
};

export async function exportarArquivoGltf({
  peca, saida = null, ambiente = 'estudio', articulacoes = null, cabos = null, paleta = null, orcamento = null, frente = null, origem = null, camadas = null, vistaObliqua = null, manifesto = null, semNormais = false,
}) {
  if (!peca) throw new Error(`Informe a peça.\n${USO}`);
  const doDestino = { paleta, orcamento, frente, origem, camadas, 'vista-obliqua': vistaObliqua, manifesto, 'sem-normais': semNormais || null };
  const pedidas = Object.keys(doDestino).filter((k) => doDestino[k] !== null);
  const caminhoMontagem = caminhoDaMontagem(peca);
  if (caminhoMontagem) {
    if (pedidas.length) throw new Error(`--${pedidas.join(', --')} valem para peça; '${peca}' é uma montagem. Conserto: exporte a montagem sem essas opções, ou exporte cada peça dela.\n${USO}`);
    const listaDeArticulacoes = typeof articulacoes === 'string' ? lerLista(articulacoes, '--articulacoes') : (articulacoes ?? []);
    const listaDeCabos = typeof cabos === 'string' ? lerLista(cabos, '--cabos') : (cabos ?? []);
    const { resultado, nomeArquivo } = await exportarMontagem(caminhoMontagem, ambiente, listaDeArticulacoes, listaDeCabos);
    const destino = saida
      ? (isAbsolute(saida) ? resolve(saida) : resolve(process.cwd(), saida))
      : resolve(REPO, 'exportacoes/gltf', `${nomeArquivo}.glb`);
    mkdirSync(dirname(destino), { recursive: true });
    gravarAtomico(destino, resultado.bytes);
    const caminhoDoScript = listaDeCabos.length ? gravarScriptDoCabo(dirname(destino)) : null;
    const caminhoDoAddon = listaDeCabos.length ? gravarAddonDoCabo(dirname(destino)) : null;
    return { caminhoSaida: destino, tamanhoBytes: statSync(destino).size, diagnostico: resultado.diagnostico, ...(caminhoDoScript ? { caminhoDoScript, caminhoDoAddon } : {}) };
  }
  if (articulacoes || cabos) throw new Error(`--articulacoes e --cabos valem para montagem; '${peca}' é uma peça.\n${USO}`);
  const caminhoReceita = resolverCaminhoReceita(peca, { raiz: REPO });
  const { receita, nome } = await carregarReceita(caminhoReceita);
  const { neutro: executado, entrada } = executarReceita(receita);
  conferirSemOrfaos(nome, executado.orfaos);
  const materiais = receita.MATERIAIS ?? {};

  /* As opções do destino com regras próprias; sem nenhuma, a malha e as opções do exportador são as de sempre. */
  let neutro = executado;
  if (paleta !== null) conferirPaleta({ neutro, materiais, paleta: lerPaleta(lerJson(paleta, '--paleta'), paleta) });
  const limite = orcamento !== null ? lerOrcamento(orcamento) : null;
  if (vistaObliqua !== null && camadas === null) throw new Error(`--vista-obliqua só vale com --camadas. Conserto: acrescente --camadas=<teto>.\n${USO}`);
  const teto = camadas !== null ? lerTetoDeCamadas(camadas) : null;
  const vista = vistaObliqua !== null ? lerVistaObliqua(vistaObliqua) : undefined;
  const declarada = frenteDeclarada(entrada.TOPO);
  let quartos = 0;
  let frenteFinal = declarada;
  if (frente !== null) {
    const pedida = lerFrente(frente);
    if (declarada === null) throw new ErroExportacaoGltf('frente-nao-declarada', `--frente=${pedida}: a receita '${nome}' não declara a frente dela, e o comando não a adivinha. Conserto: ${COMO_DECLARAR_FRENTE}; depois rode de novo o mesmo comando.`, { peca: nome });
    quartos = quartosDeVolta(declarada, pedida);
    frenteFinal = pedida;
    neutro = girarEmY(neutro, quartos);
  }
  let deslocamento = [0, 0, 0];
  if (origem === 'chao') {
    deslocamento = deslocamentoParaOChao(neutro);
    neutro = transladar(neutro, deslocamento);
  }
  /* uma âncora declarada na receita sai sempre, e acompanha o giro e o deslocamento da peça; as peças sem âncora não mudam */
  const ancoras = ancorasDoTopo(entrada.TOPO);
  const arvore = ancoras.length ? { vazios: nosDasAncoras(ancoras, { quartos, deslocamento, frente: frenteFinal }) } : null;
  const resultado = exportarGltf({ nome, neutro, materiais, ambiente, ...(arvore ? { arvore } : {}), ...(semNormais ? { semNormais } : {}) });
  /* a regra de uso da transparência: conta na malha final (depois do giro e da origem) e recusa antes de gravar */
  if (teto !== null) resultado.diagnostico.camadasTransparentes = conferirCamadasTransparentes({ neutro, materiais, teto, ...(vista ? { vista } : {}) });
  if (limite) conferirOrcamento({ triangulos: resultado.diagnostico.triangulos, bytes: resultado.bytes.length }, limite);
  const destino = saida
    ? (isAbsolute(saida) ? resolve(saida) : resolve(process.cwd(), saida))
    : resolve(REPO, 'exportacoes/gltf', `${nomeDoArquivo(caminhoReceita)}.glb`);
  mkdirSync(dirname(destino), { recursive: true });
  gravarAtomico(destino, resultado.bytes);
  const retorno = { caminhoSaida: destino, tamanhoBytes: statSync(destino).size, diagnostico: resultado.diagnostico };
  if (manifesto !== null) {
    const caminhoManifesto = isAbsolute(manifesto) ? manifesto : resolve(process.cwd(), manifesto);
    const antigo = existsSync(caminhoManifesto) ? lerJson(manifesto, '--manifesto') : null;
    const doRepo = relative(REPO, caminhoReceita);
    const entradaDaPeca = {
      peca: nome,
      receita: doRepo.startsWith('..') ? caminhoReceita : doRepo.split('\\').join('/'),
      commit: commitDoRepositorio(),
      triangulos: resultado.diagnostico.triangulos,
      kb: Math.round((resultado.bytes.length / 1024) * 100) / 100,
      cores: coresUsadas(neutro, materiais),
      partes: (resultado.json.meshes ?? []).map((m) => m.name).sort(),
      ancoras: ancoras.map((a) => a.nome),
    };
    mkdirSync(dirname(caminhoManifesto), { recursive: true });
    gravarAtomico(caminhoManifesto, `${JSON.stringify(atualizarManifesto(antigo, entradaDaPeca), null, 2)}\n`);
    retorno.caminhoManifesto = caminhoManifesto;
    retorno.entradaDoManifesto = entradaDaPeca;
  }
  return retorno;
}

async function main() {
  try {
    const opcoes = parseArgs();
    if (opcoes.ajuda) { process.stdout.write(USO); return; }
    if (!opcoes.peca) { process.stderr.write(USO); process.exit(1); }
    process.stderr.write(await avisoDeExportacao(opcoes.peca));
    const res = await exportarArquivoGltf(opcoes);
    const d = res.diagnostico;
    process.stdout.write('Exportação glTF 2.0 binário concluída.\n');
    process.stdout.write(`Destino:    ${relative(REPO, res.caminhoSaida).startsWith('..') ? res.caminhoSaida : relative(REPO, res.caminhoSaida)} (${(res.tamanhoBytes / 1024).toFixed(1)} KB)\n`);
    process.stdout.write(`Ambiente:   ${d.ambiente} (metadado em scenes[0].extras)\n`);
    process.stdout.write(`Partes:     ${d.partes} | primitivas ${d.primitivas} | materiais ${d.materiais} | texturas ${d.texturas}\n`);
    process.stdout.write(`Geometria:  ${d.vertices} vértices, ${d.triangulos} triângulos (metro, y para cima)\n`);
    if (d.facesPuladas?.length) process.stdout.write(`Puladas:    ${d.facesPuladas.length} face(s) sem triangulação de área não nula: ${d.facesPuladas.map((p) => `${p.instancia}#${p.face}`).join(', ')}\n`);
    if (d.juntas) process.stdout.write(`Juntas:     ${d.juntas} (nós junta-<id>, a peça que a junta move é filha dele)\n`);
    if (d.listaDeMateriaisDosCabos) {
      process.stdout.write('Cabos (lista de materiais, corte em mm):\n');
      for (const l of d.listaDeMateriaisDosCabos.cabos) process.stdout.write(`  ${l.cabo}: corte ${l.comprimentoDeCorteMm}, diâmetro ${l.diametroMm}, ${l.lados} lados, de ${l.de} a ${l.para}\n`);
      process.stdout.write(`  total de corte: ${d.listaDeMateriaisDosCabos.totalDeCorteMm} mm\n`);
    }
    if (res.caminhoDoScript) process.stdout.write(`Blender:    ${res.caminhoDoScript} (${d.cabos} cabo(s); no Blender, importe o .glb e rode o script)\n`);
    if (res.caminhoDoAddon) process.stdout.write(`Addon:      ${res.caminhoDoAddon} (Blender 4.2 ou mais novo: Edit > Preferences > Get Extensions > Install from Disk; refaz o cabo com o comprimento de corte quando as pontas se movem)\n`);
    if (d.camadasTransparentes) {
      const c = d.camadasTransparentes;
      process.stdout.write(`Camadas:    teto ${c.teto}; vertical ${c.vertical.maximo}, vista oblíqua ${c.obliqua.elevacao}°/${c.obliqua.azimute}° ${c.obliqua.maximo} (${c.raios} raios, grade de ${c.passoMm} mm)\n`);
    }
    if (d.extensoes.length) process.stdout.write(`Extensões:  ${d.extensoes.join(', ')}\n`);
  } catch (err) {
    process.stderr.write(`Erro: ${err.message}\n`);
    process.exit(1);
  }
}

const executadoDireto = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (executadoDireto) main();
