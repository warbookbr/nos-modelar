/* pagina.mjs — a página única do robô em movimento: o primeiro e o pesado lado a lado, parados e andando, em blocos ou em palitos, e o realista quando vai junto.
   Os dados vão dentro dela e nada é pedido à rede. */
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { empacotar } from '../corpo/pagina.mjs';
import { MATERIAIS } from '../../procedural/familias/corpo-robo/realista-arranjo.js';
import { clipeComDedos } from '../../procedural/familias/corpo-robo/realista.js';
import { cena } from '../../procedural/familias/corpo-robo/medidas.js';

const REPO = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const r = (x) => Math.round(x * 100) / 100;

/* o que se pega, mede ou apoia, posto a 30 quadros por segundo: o centro em mm, o giro e o tamanho */
function objetosDoMovimento(robo, m) {
  if (!m.objetos?.length) return [];
  const c = cena(robo, m), n = Math.ceil(m.clipe.duracao * 30), quadros = Array.from({ length: n + 1 }, (_, i) => c.em((m.clipe.duracao * i) / n).objetos);
  return m.objetos.map((o, k) => ({ cor: o.cor, tamanho: o.tamanho.map(r), quadros: quadros.map((q) => [...q[k].centro.map(r), ...q[k].giro.map((x) => Math.round(x * 1e4) / 1e4)]) }));
}

const FRASE = 'À esquerda de quem olha de frente fica o primeiro robô, de 1,30 m; ao lado, o pesado, feito só por outra ficha.';

export function dadosDaPagina(robos, frase = FRASE) {
  return {
    frase,
    robos: robos.map((robo) => ({
      /* o realista leva os materiais dele, e cada peça diz o seu no lugar da cor */
      ...(robo.materiais ? { materiais: MATERIAIS } : {}),
      nome: robo.ficha.nome, altura: robo.ficha.altura, largura: robo.ficha.larguraTotal, cores: robo.ficha.cores, esqueleto: robo.motores,
      pecas: robo.blocos.map((p) => ({ osso: p.osso, cor: robo.materiais ? p.material : p.cor, v: p.faces.flatMap((f) => f.flatMap((i) => p.vertices[i].map(r))), n: p.normais.flatMap((n) => n.flatMap((q) => q.map(r))) })),
      movimentos: robo.movimentos.map((m) => ({
        id: m.id, clipe: robo.materiais ? clipeComDedos(m, robo.motores) : m.clipe, objetos: objetosDoMovimento(robo, m), foraDoEixo: m.reparticao.foraDoEixo.valor, lugar: m.reparticao.lugar.valor,
        joelho: [m.reparticao.motores['canela.E/dobrar'].min, m.reparticao.motores['canela.E/dobrar'].max],
        motorMaisRapido: Math.max(...Object.values(m.reparticao.motores).map((x) => x.velocidade)),
      })),
    })),
  };
}

export const montarPagina = (robos, frase) => empacotar(REPO, 'tools/corpo-robo/pagina', dadosDaPagina(robos, frase));
