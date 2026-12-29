/* robo.js — a ficha levada ao robô: os dois esqueletos, os blocos e cada movimento resolvido, medido e repartido em motores. */
import { acoesDoRobo } from './acoes.js';
import { medirClipe } from '../../../modulos/movimento/src/medidas.js';
import { resolverMovimento } from '../../../modulos/movimento/src/resolver.js';
import { blocosDaFicha } from './blocos.js';
import { esqueletoDeControle, esqueletoDeMotores } from './esqueleto.js';
import { lerFicha } from './ficha.js';
import { movimentosDoRobo } from './movimentos.js';
import { conferirReparticao, repartir } from './reparticao.js';

/** `{ controle, motores, clipe, alcance, medidas, medidasDosMotores, reparticao }` de um movimento; `clipe` é o dos motores. */
export function resolverNoRobo(controle, motores, movimento) {
  const r = resolverMovimento(controle, movimento), clipe = repartir(controle, motores, r.clipe);
  /* as medidas custam mais que o movimento, e só saem para quem as lê */
  const lida = (fazer) => { let v; return () => (v ??= fazer()); };
  const medidas = lida(() => medirClipe(controle, r.clipe)), dosMotores = lida(() => medirClipe(motores, clipe)), reparticao = lida(() => conferirReparticao(controle, motores, r.clipe, clipe));
  return {
    id: movimento.id, controle: r.clipe, clipe, alcance: r.alcance,
    get medidas() { return medidas(); }, get medidasDosMotores() { return dosMotores(); }, get reparticao() { return reparticao(); },
  };
}

export function montarRobo(ficha) {
  lerFicha(ficha);
  const controle = esqueletoDeControle(ficha), motores = esqueletoDeMotores(ficha, controle);
  return { ficha, controle, motores, blocos: blocosDaFicha(ficha, motores), movimentos: [
    ...movimentosDoRobo(ficha).map((m) => resolverNoRobo(controle, motores, m)),
    /* os de poses levam junto o que se pega e o que se mede neles */
    ...acoesDoRobo(ficha).map(({ movimento, ...resto }) => Object.assign(resolverNoRobo(controle, motores, movimento), resto)),
  ] };
}
