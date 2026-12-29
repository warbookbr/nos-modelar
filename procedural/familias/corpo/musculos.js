/* musculos.js — os ossos de músculo: osso com pivô próprio, longe da junta, que anda por uma função suave dos ângulos das juntas reais (giro e translação) e vai para o clipe
 * como trilha comum, de modo que o jogo não precisa de código. É dado do esqueleto: `musculo: { de, guia, tipo, dir, fracao, t, espelho }`.
 *   de       o osso de que ele conta como parte nas medidas
 *   guia     os ossos cujo giro local, composto na ordem, o move
 *   tipo     'direcao' (para onde `dir`, em repouso, passa a apontar) ou 'dobra' (o ângulo do giro)
 *   fracao   quanto do giro do guia o osso de músculo leva; da torção em volta de `dir`, menos de um terço disso
 *   t        três linhas de coeficientes (x, y, z, em metro, no referencial do pai) sobre as parcelas da pose
 *   espelho  o lado direito faz a conta no lado esquerdo e espelha, com os mesmos coeficientes
 * Em repouso o giro é nenhum e a translação é zero: a forma parada não muda. */
import { giroDoAuxiliar } from '../../nucleo/animacao.js';
import { compor, girar } from '../../../modulos/movimento/src/vetor.js';

const PASSO = 5, TORCAO = 0.3;
const seis = (v) => Math.round(v * 1e6) / 1e6 + 0;
const espelhado = (q) => [q[0], -q[1], -q[2], q[3]];

export const donoDe = (o) => o.auxiliar?.de ?? o.musculo?.de ?? o.nome;
export const ehAcessorio = (o) => Boolean(o.auxiliar || o.musculo);

/** As parcelas da pose, todas zero em repouso, do giro `q` do guia. */
export function parcelas(m, q) {
  if (m.tipo === 'dobra') { const a = (2 * Math.atan2(Math.hypot(q[0], q[1], q[2]), Math.abs(q[3]))) / (Math.PI / 2); return [a, a * a]; }
  const d = girar(q, m.dir), [x, y, z] = d.map((v, e) => v - m.dir[e]);
  return [x, y, z, x * x, y * y, z * z, x * y, x * z, y * z];
}
/** A fração `f` do giro `q`, pelo caminho curto. */
export function fracaoDoGiro(q, f) {
  const s = q[3] < 0 ? -1 : 1, n = Math.hypot(q[0], q[1], q[2]);
  if (n < 1e-12) return [0, 0, 0, 1];
  const a = f * Math.atan2(n, s * q[3]), k = (s * Math.sin(a)) / n;
  return [q[0] * k, q[1] * k, q[2] * k, Math.cos(a)];
}
/** O giro e a translação do osso de músculo `m`, dos giros dos guias, na ordem de `m.guia`. */
export function moverMusculo(m, giros) {
  let q = giros.reduce((a, b) => compor(a, b), [0, 0, 0, 1]); if (m.espelho) q = espelhado(q);
  const f = parcelas(m, q), t = m.t.map((linha) => linha.reduce((s, c, i) => s + c * f[i], 0) + 0), r = m.tipo === 'dobra' ? fracaoDoGiro(q, m.fracao) : giroDoAuxiliar({ eixo: m.dir, giro: m.fracao, torcao: m.fracao * TORCAO }, q[3] < 0 ? q.map((x) => -x) : q);
  return m.espelho ? { q: espelhado(r), t: [-t[0] + 0, t[1], t[2]] } : { q: r, t };
}

/** A postura `{ giros, translacoes }` com os ossos de músculo no lugar. */
export function posturaComMusculos(prep, postura) {
  const { ossos } = prep.esqueleto; if (!ossos.some((o) => o.musculo)) return postura;
  const giros = [...postura.giros], translacoes = [...postura.translacoes];
  ossos.forEach((o, i) => { if (!o.musculo) return; const r = moverMusculo(o.musculo, o.musculo.guia.map((n) => postura.giros[prep.indice.get(n)])); giros[i] = r.q; translacoes[i] = r.t; });
  return { ...postura, giros, translacoes };
}

function entre(a, b, u) {
  let cos = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = cos < 0 ? -1 : 1; cos *= s;
  let ka = 1 - u, kb = u; if (cos < 0.9995) { const g = Math.acos(cos), n = Math.sin(g); ka = Math.sin((1 - u) * g) / n; kb = Math.sin(u * g) / n; }
  const q = a.map((x, i) => ka * x + kb * s * b[i]), n = Math.hypot(...q); return q.map((x) => x / n);
}
function noTempo(c, t) {
  if (!c) return [0, 0, 0, 1]; const { tempos, valores } = c;
  if (t <= tempos[0]) return valores[0]; if (t >= tempos[tempos.length - 1]) return valores[valores.length - 1];
  let i = 0; while (t >= tempos[i + 1]) i += 1;
  return c.interpolacao === 'degrau' ? valores[i] : entre(valores[i], valores[i + 1], (t - tempos[i]) / (tempos[i + 1] - tempos[i]));
}

/** O clipe com o giro e a translação de cada osso de músculo. Sem osso de músculo, ou sem canal nos guias, é o mesmo clipe. */
export function comMusculos(clipe, esqueleto) {
  const novos = [];
  for (const o of esqueleto.ossos) {
    if (!o.musculo) continue;
    if (clipe.canais.some((c) => c.osso === o.nome)) throw new Error(`clipe "${clipe.id}": o osso "${o.nome}" é de músculo e não aceita canal`);
    const guias = o.musculo.guia.map((n) => clipe.canais.find((c) => c.osso === n && c.caminho === 'rotacao'));
    if (!guias.some(Boolean)) continue;
    const chaves = [...new Set(guias.filter(Boolean).flatMap((c) => c.tempos))].sort((a, b) => a - b), tempos = [chaves[0]];
    for (let k = 1; k < chaves.length; k += 1) {
      const de = chaves[k - 1], ate = chaves[k];
      const graus = Math.max(...guias.map((c) => { const a = noTempo(c, de), b = noTempo(c, ate); return (360 / Math.PI) * Math.acos(Math.min(1, Math.abs(a.reduce((s, x, j) => s + x * b[j], 0)))); }));
      const partes = Math.max(1, Math.ceil(graus / PASSO));
      for (let j = 1; j <= partes; j += 1) { const t = j === partes ? ate : seis(de + ((ate - de) * j) / partes); if (Math.fround(t) > Math.fround(tempos[tempos.length - 1]) && (j === partes || Math.fround(t) < Math.fround(ate))) tempos.push(t); }
    }
    const giros = [], lugares = [];
    for (const t of tempos) {
      const r = moverMusculo(o.musculo, guias.map((c) => noTempo(c, t))); let q = r.q.map(seis);
      const antes = giros[giros.length - 1]; if (antes && antes.reduce((s, x, j) => s + x * q[j], 0) < 0) q = q.map((x) => 0 - x);
      giros.push(q); lugares.push(r.t.map(seis));
    }
    if (clipe.repete) { giros[giros.length - 1] = [...giros[0]]; lugares[lugares.length - 1] = [...lugares[0]]; }
    novos.push({ osso: o.nome, caminho: 'rotacao', interpolacao: 'linear', tempos, valores: giros }, { osso: o.nome, caminho: 'translacao', interpolacao: 'linear', tempos, valores: lugares });
  }
  return novos.length ? { ...clipe, canais: [...clipe.canais, ...novos] } : clipe;
}
