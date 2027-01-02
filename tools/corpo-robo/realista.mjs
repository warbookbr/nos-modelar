/* realista.mjs — o comando do nível realista do robô.
 *   node tools/corpo-robo/realista.mjs medir [quadros]        triângulos por parte, peça fora do volume, medidas dos oito movimentos, peça que entra em peça e folga curta no repouso
 *   node tools/corpo-robo/realista.mjs ver [pasta]            vistas inteiras, de perto por parte e dos movimentos; padrão: tmp/robo/realista
 *   node tools/corpo-robo/realista.mjs ferramentas [pasta]    um exemplo de cada ferramenta de superfície
 *   node tools/corpo-robo/realista.mjs conferir                 cada junta 3 graus para cada lado nas poses-chave, o curso do pescoço, casca solta por osso e vão nas emendas
 *   node tools/corpo-robo/realista.mjs comparar [pasta]       as duas carcaças lado a lado: inteiro, quadril, tronco e cabeça de perto e poses
 * `medir`, `ver` e `conferir` aceitam `--carcaca=placas`, sem a qual vale a lisa, e `--ficha=<nome ou arquivo>`, sem a qual vale o robô de referência.
 * As figuras do júri cego saem de `realista-juri.mjs`.
 * A página de movimento com o realista é `corpo-robo.mjs pagina`. */
import { pathToFileURL } from 'node:url';
import { ORCAMENTO } from '../../procedural/familias/corpo-robo/realista-arranjo.js';
import { ENCOSTO, contatoComFolga, contatoNoCursoDoPescoco, pecasSoltas, vaosNasEmendas } from '../../procedural/familias/corpo-robo/realista-conferencia.js';
import { folgasCurtas, prepararContato } from '../../procedural/familias/corpo-robo/realista-contato.js';
import { CARCACAS, contatoDoRealista, foraDoVolume, medirRealista, montarRealista, verticesDoExportado } from '../../procedural/familias/corpo-robo/realista.js';
import { contatoDasMaos } from '../../procedural/familias/corpo-robo/realista-bracos-contato.js';
import { comparar, ferramentas, ver } from './realista-imagens.mjs';
import { carregarFicha, fichaPedida } from './postura.mjs';

const n = (x, casas = 1) => x.toFixed(casas).replace('.', ',');

export async function rodar(argumentos) {
  const [pedida, args] = fichaPedida(argumentos);
  const carcaca = args.find((a) => a.startsWith('--carcaca='))?.slice(10) ?? 'lisa', [comando, ...resto] = args.filter((a) => !a.startsWith('--carcaca='));
  if (!Object.hasOwn(CARCACAS, carcaca)) { console.error(`carcaça desconhecida "${carcaca}"; aceitas: ${Object.keys(CARCACAS).join(', ')}`); return 1; }
  if (comando === 'ver') { await ver(resto[0] ?? (carcaca === 'lisa' ? `tmp/robo/${pedida.replace(/^.*\/|\.json$/g, '')}` : `tmp/robo/realista-${carcaca}`), carcaca, pedida); return 0; }
  if (comando === 'comparar') { await comparar(resto[0] ?? 'tmp/robo/comparar'); return 0; }
  if (comando === 'ferramentas') { await ferramentas(resto[0] ?? 'tmp/robo/realista'); return 0; }
  if (comando === 'conferir') return conferir(carcaca, pedida);
  if (comando !== 'medir') { console.error(`comando desconhecido "${comando ?? ''}"; aceitos: medir, conferir, ver, comparar, ferramentas`); return 1; }
  const ficha = carregarFicha(pedida), robo = montarRealista(ficha, { carcaca }), { partes } = CARCACAS[carcaca], faces = (l) => l.reduce((s, q) => s + q.faces.length, 0);
  console.log(`${robo.motores.ossos.length} ossos, ${robo.blocos.length} peças, ${faces(robo.blocos)} triângulos, ${verticesDoExportado(robo.blocos)} vértices`);
  console.log(`   motores: ${faces(robo.blocos.filter((q) => q.motor))} de ${ORCAMENTO.motores}`);
  /* as cotas de cada parte são as do desenho, nas medidas do robô de referência; no porte de outra ficha as peças são as mesmas */
  if (robo.arranjo.volumes) for (const [nome, parte] of Object.entries(partes)) console.log(`   ${nome}: ${faces(parte(ficha, robo.arranjo))} de ${ORCAMENTO[nome]}`);
  if (robo.arranjo.volumes) for (const nome of Object.keys(partes)) for (const x of foraDoVolume(ficha, robo.arranjo, nome, partes[nome](ficha, robo.arranjo))) console.log(`   fora do volume de ${nome}: ${x.peca} por ${n(x.mm)} mm`);
  for (const [nome, q] of Object.entries(robo.arranjo.motores).filter(([nome]) => !nome.endsWith('.D'))) console.log(`   motor ${nome}: eixo ${'xyz'[q.eixo]}, centro ${q.centro.map((v) => n(v)).join(' / ')}, diâmetro ${n(q.diametro)}, espessura ${n(q.espessura)}`);
  for (const mov of robo.movimentos) {
    const m = medirRealista(robo, mov);
    const mais = [`reserva ${n(m.reserva.valor)} graus`, m.peso && `peso ${n(m.peso.valor, 0)} mm dentro dos pés`, m.palma && `palma a ${n(m.palma.valor, 2)} mm`, m.medidor && `medidor no alto por ${n(m.medidor.valor, 2)} s`].filter(Boolean).join(', ');
    console.log(`${mov.id}: ${mais}, ${m.recusas.length ? `RECUSA ${m.recusas.join(', ')}` : 'sem recusa'}`);
    if (mov.palmas || mov.medicao) for (const [L, q] of Object.entries(contatoDasMaos(robo, mov))) console.log(`   mão ${L} em ${mov.palmas?.objeto ?? mov.medicao.objeto}: palma a ${n(q.palma, 2)} mm, pontas ${Object.entries(q.pontas).map(([d, v]) => `${d} ${n(v, 2)}`).join(', ')}, entrada ${n(q.entrada, 2)} mm`);
  }
  const quadros = Number(resto[0] ?? 20), pares = contatoDoRealista(robo, { quadros, extremos: true });
  console.log(`${pares.length} pares que se atravessam (repouso, mão solta, ${quadros} instantes por movimento e o fim do giro de cada junta)`);
  for (const x of pares.slice(0, 40)) console.log(`   ${x.a} em ${x.b}: ${n(x.mm)} mm (${x.onde})`);
  const folgas = folgasCurtas(prepararContato(robo.motores.ossos, robo.blocos));
  console.log(`${folgas.length} pares com menos de 1,5 mm no repouso${folgas.map((x) => `\n   ${x.a} e ${x.b}: ${n(x.mm, 2)} mm`).join('')}`);
  return pares.length ? 1 : 0;
}

function conferir(carcaca, pedida) {
  const robo = montarRealista(carregarFicha(pedida), { carcaca });
  const vaos = vaosNasEmendas(robo);
  for (const v of vaos) console.log(`emenda ${v.nome}: ${v.vazados} de ${v.raios} raios atravessam`);
  const soltas = pecasSoltas(robo.blocos, { encosto: ENCOSTO * robo.escala });
  console.log(`${soltas.length} peças com casca solta no próprio osso`);
  for (const x of soltas) console.log(`   ${x.peca} (${x.osso}): ${x.cascas} casca(s), a ${n(x.mm)} mm`);
  const pares = contatoComFolga(robo);
  console.log(`${pares.length} pares que se atravessam com uma junta 3 graus fora da pose`);
  for (const x of pares) console.log(`   ${x.a} em ${x.b}: ${n(x.mm)} mm (${x.onde})`);
  const curso = contatoNoCursoDoPescoco(robo);
  console.log(`${curso.length} pares que se atravessam no curso inteiro do pescoço e da cabeça`);
  for (const x of curso) console.log(`   ${x.a} em ${x.b}: ${n(x.mm)} mm (${x.onde})`);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = await rodar(process.argv.slice(2));
