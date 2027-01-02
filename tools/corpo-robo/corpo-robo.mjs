/* corpo-robo.mjs — o comando da família do robô, `npm run robo`. O que ele gera sai em `tmp/`, que não é versionado. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DESENHOS } from '../../procedural/familias/corpo-robo/carcaca-desenhos.js';
import { medirMovimento } from '../../procedural/familias/corpo-robo/medidas.js';
import { montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { montarRobo } from '../../procedural/familias/corpo-robo/robo.js';
import { tiraDoMovimento, vistasParadas } from './imagens.mjs';
import { vestir } from './carcaca-imagens.mjs';
import { montarPagina } from './pagina.mjs';
import { carregarFicha, fichaPedida } from './postura.mjs';

export const AJUDA = `npm run robo -- <comando> [argumentos]

  novo <nome> [--altura=1650 --robustez=1.2 ...]   grava a ficha de um robô novo; --trocar escreve por cima; sem nome, lista as escolhas e as faixas
  provar <ficha> [pasta] [--sem-imagem]  confere o robô da ficha no nível realista e nos leves, diz o que ajustar e o desenha ao lado do de referência
  medir [ficha...]        o esqueleto e os movimentos em blocos; ficha é "primeiro", "pesado" ou um arquivo .json
  pagina [saida.html]     a página de movimento, com os blocos e o realista; padrão: tmp/movimento/robo.html; com --ficha=, o robô dela andando ao lado do de referência
  desenhos [saida.html]   os desenhos de carcaça lado a lado, no primeiro robô; padrão: tmp/movimento/robo-desenhos.html
  tira [pasta]            os quadros de cada movimento; padrão: tmp/movimento/robo
  ombro [pasta] [a b]     o primeiro robô parado com o ombro a <a> e a <b> mm (padrão: 980 e 1060)
  carcaca <medir|ver|juri> ...                    os três desenhos de carcaça
  realista <medir|conferir|ver|comparar|ferramentas> ...  o nível realista; --carcaca=placas troca a carcaça
  realista juri [pasta]                           as figuras do júri cego do realista; padrão: tmp/robo/juri
  leves <conferir|pecas <nível>|ver [pasta]>       os três níveis leves: tetos e regras de forma, triângulos por peça e o desenho ao lado do realista
  exportar <gravar|realista|principal|unity|blender> ...  os dois níveis (ou um desenho com --desenho=A), o realista e o principal até o programa de jogo
      exportar principal [pasta]                  o nível principal (até 20.000 triângulos): .glb e movimentos.json, fora do pacote
      exportar blender principal [pasta]          a prova do Blender sobre o nível principal
      exportar gravar --varredura                 mede o contorno entre os níveis na varredura densa (12 rumos, 6 instantes por movimento; cerca de 1 min)
  realista, leves e exportar aceitam --ficha=<nome ou arquivo>; sem ela vale o robô de referência, a ficha "realista"
  --ajuda                 esta mensagem`;

const gravar = (arquivo, bytes) => { mkdirSync(dirname(arquivo), { recursive: true }); writeFileSync(arquivo, bytes); console.log(`${arquivo}: ${bytes.length} bytes`); };
const n = (x, casas = 1) => x.toFixed(casas).replace('.', ',');

function linhas(robo) {
  return robo.movimentos.map((m) => {
    const j = m.reparticao.motores['canela.E/dobrar'], v = Math.max(...Object.values(m.reparticao.motores).map((x) => x.velocidade));
    const q = medirMovimento(robo, m), recusas = [...new Set([...m.medidas.recusas, ...m.medidasDosMotores.recusas, ...m.reparticao.recusas, ...q.recusas])];
    const mais = [`reserva de curso ${n(q.reserva.valor)} graus em ${q.reserva.junta}`, q.peso && `peso ${n(q.peso.valor, 0)} mm dentro dos pés`,
      q.palma && `palma a ${n(q.palma.valor, 2)} mm da caixa`, q.objeto && `entrada de objeto ${n(q.objeto.valor, 2)} mm`, q.medidor && `medidor no alto por ${n(q.medidor.valor, 2)} s`].filter(Boolean).join(', ');
    return `${robo.ficha.nome} ${m.id}: fora do eixo ${n(m.reparticao.foraDoEixo.valor, 4)} grau, lugar ${n(m.reparticao.lugar.valor, 4)} mm, joelho ${n(j.min)} a ${n(j.max)} graus, motor mais rápido ${n(v, 0)} graus/s, ${mais}, ${recusas.length ? `RECUSA ${recusas.join(', ')}` : 'sem recusa'}`;
  });
}

export async function rodar(argumentos) {
  const [comando, ...resto] = argumentos;
  if (argumentos.some((a) => a === '--ajuda' || a === '--help')) { console.log(AJUDA); return 0; }
  if (comando === 'novo' || comando === 'provar') return (await import('./porte.mjs')).rodar(argumentos);
  if (comando === 'carcaca') return (await import('./carcaca.mjs')).rodar(resto);
  if (comando === 'realista' && resto[0] === 'juri') { await (await import('./realista-juri.mjs')).juri(resto[1] ?? 'tmp/robo/juri'); return 0; }
  if (comando === 'realista') return (await import('./realista.mjs')).rodar(resto);
  if (comando === 'leves') return (await import('./leves.mjs')).rodar(resto);
  if (comando === 'exportar') return (await import('./exportar.mjs')).rodar(resto);
  if (comando === 'medir') { for (const nome of resto.length ? resto : ['primeiro', 'pesado']) console.log(linhas(montarRobo(carregarFicha(nome))).join('\n')); return 0; }
  const dois = () => ['primeiro', 'pesado'].map((nome) => montarRobo(carregarFicha(nome)));
  if (comando === 'pagina') {
    const [pedida, [saida]] = fichaPedida(resto);
    if (pedida !== 'realista') {
      const novo = montarRealista(carregarFicha(pedida));
      gravar(saida ?? `tmp/movimento/robo-${novo.ficha.nome}.html`, Buffer.from(await montarPagina([montarRealista(carregarFicha('realista')), novo], `À esquerda de quem olha de frente, o robô de referência; ao lado, o da ficha "${novo.ficha.nome}", de ${novo.ficha.altura} mm.`)));
      return 0;
    }
    const frase = 'Da esquerda para a direita: o primeiro robô em blocos, o pesado em blocos e o realista.';
    gravar(resto[0] ?? 'tmp/movimento/robo.html', Buffer.from(await montarPagina([...dois(), montarRealista(carregarFicha('realista'))], frase)));
    return 0;
  }
  if (comando === 'desenhos') {
    const base = montarRobo(carregarFicha('primeiro'));
    const vestidos = Object.keys(DESENHOS).map((d) => { const robo = vestir(base, d); return { ...robo, ficha: { ...robo.ficha, nome: `desenho ${d}` } }; });
    gravar(resto[0] ?? 'tmp/movimento/robo-desenhos.html', Buffer.from(await montarPagina(vestidos, 'Da esquerda para a direita, os desenhos A, B e C, sobre o mesmo esqueleto e os mesmos motores.')));
    return 0;
  }
  if (comando === 'tira') {
    const pasta = resto[0] ?? 'tmp/movimento/robo';
    for (const robo of dois()) {
      for (const { id } of robo.movimentos.filter((m) => m.id !== 'parado')) gravar(join(pasta, `${robo.ficha.nome}-${id}.png`), tiraDoMovimento(robo, id, { quadros: id.startsWith('andar') ? 8 : 10 }));
      gravar(join(pasta, `${robo.ficha.nome}-parado.png`), vistasParadas([robo]));
    }
    return 0;
  }
  if (comando === 'ombro') {
    const [pasta = 'tmp/movimento/robo', ...alturas] = resto, base = carregarFicha('primeiro');
    const robos = (alturas.length ? alturas.map(Number) : [980, 1060]).map((alturaDoOmbro) => montarRobo({ ...base, alturaDoOmbro }));
    gravar(join(pasta, 'ombro.png'), vistasParadas(robos));
    return 0;
  }
  console.error(`comando desconhecido "${comando ?? ''}"; aceitos: novo, provar, medir, pagina, desenhos, tira, ombro, carcaca, realista, leves, exportar (npm run robo -- --ajuda)`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = await rodar(process.argv.slice(2));
