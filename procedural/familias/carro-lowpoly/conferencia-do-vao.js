/* conferencia-do-vao.js — o vão de cada porta do carro realista, medido na carroceria sozinha, em volta inteira. A parede vai da chapa até a aba do
   batente, a aba é o degrau em que a porta encosta, e a borracha fica na beira dela:

   - rasgo: um raio que sai do vão contra a parede, em cada fundura, tem de bater nela, e um raio que entra de lado contra a aba tem de bater na aba, no
     fundo do batente. O raio que passa vai dar no vidro, na cabine ou na rua;
   - fina: a aba tem corpo atrás da face, e uma folha solta não é coluna;
   - cores: da chapa à beira da aba a cor é uma só, a da lataria, e a segunda é a borracha: `CORES_DO_VAO`.

   Na coluna do meio as duas portas dividem a mesma fresta e não há parede, só a aba. Medidas em mm. */
import { normal } from './realista-campo.js';

/** As cores do vão, da chapa para dentro da cabine. */
export const CORES_DO_VAO = Object.freeze(['lataria', 'borracha']);
/* as funduras da parede, contadas da chapa, e os lugares da aba, contados da linha da porta */
const NA_PAREDE = Object.freeze([4, 9, 16, 22, 30, 38, 46, 54]);
const NA_ABA = Object.freeze([6, 12, 18, 22]);
/* onde a borracha está: na beira da aba, a 25 mm da linha */
const NA_BEIRA = 25.5;
/* de onde o raio sai, até onde a parede pode estar, o quanto a face da aba pode sair do fundo do batente, o quanto
   ela pode estar mais longe do lado que ele, e o corpo que ela tem de ter atrás */
const [RECUO, PERTO, NO_FUNDO, ATE_O_LADO, GROSSA] = [4, 14, 4, 34, 8];

/* os cruzamentos de um raio com os triângulos dados, do mais perto ao mais longe: `[[distância, material]]` */
function cruzamentos(O, D, perto) {
  const achados = [];
  for (const [[ax, ay, az], [ux, uy, uz], [vx, vy, vz], material] of perto) {
    const [px, py, pz] = [D[1] * vz - D[2] * vy, D[2] * vx - D[0] * vz, D[0] * vy - D[1] * vx];
    const det = ux * px + uy * py + uz * pz;
    if (Math.abs(det) < 1e-9) continue;
    const [sx, sy, sz] = [O[0] - ax, O[1] - ay, O[2] - az];
    const a = (sx * px + sy * py + sz * pz) / det;
    if (a < 0 || a > 1) continue;
    const [qx, qy, qz] = [sy * uz - sz * uy, sz * ux - sx * uz, sx * uy - sy * ux];
    const b = (D[0] * qx + D[1] * qy + D[2] * qz) / det;
    if (b < 0 || a + b > 1) continue;
    const t = (vx * qx + vy * qy + vz * qz) / det;
    if (t > 0) achados.push([t, material]);
  }
  return achados.sort((p, q) => p[0] - q[0]);
}

/** Confere os vãos e devolve `{ medidas, defeitos }`. `passo` é a distância entre os lugares medidos na linha da porta. */
export function conferirVao(carro, { passo = 40 } = {}) {
  const corpos = carro.fechados ?? carro.corpos;
  const f = carro.campo.carro;
  const { batente } = carro.vao;
  const { vertices, triangulos, etiquetas } = corpos.find((c) => c.nome === 'carroceria');
  const todos = triangulos.map((t, i) => { const [a, b, c] = t.map((v) => vertices[v]); return [a, b.map((v, k) => v - a[k]), c.map((v, k) => v - a[k]), etiquetas[i].material]; });
  /* a caixa de cada face, `[de, até]` por eixo */
  const caixas = new Float64Array(6 * triangulos.length);
  triangulos.forEach((t, i) => { const [a, b, c] = t.map((v) => vertices[v]); for (let k = 0; k < 3; k += 1) { caixas[6 * i + k] = Math.min(a[k], b[k], c[k]); caixas[6 * i + 3 + k] = Math.max(a[k], b[k], c[k]); } });
  const linhas = Object.entries(carro.linhasDasPortas);
  const [defeitos, medidas] = [[], { rasgos: 0, raios: 0, vaos: {} }];
  const alturas = Object.fromEntries(linhas.map(([nome]) => [nome, carro.eixos[nome].alturas]));
  for (const lado of [1, -1]) for (const [nome, linha] of linhas) {
    const quem = `${nome}${lado > 0 ? 'Esq' : 'Dir'}`;
    const giro = Math.sign(linha.reduce((s, p, i) => { const q = linha[(i + 1) % linha.length]; return s + p[2] * q[1] - q[2] * p[1]; }, 0));
    const outra = linhas.filter(([n]) => n !== nome).flatMap(([, l]) => l);
    const zDaFrente = Math.max(...linha.map((p) => p[2]));
    const [rasgos, finas, cores] = [[], [], []];
    let [andou, medidos] = [passo, 0];
    linha.forEach((p, i) => {
      const q = linha[(i + 1) % linha.length];
      const antes = linha[(i + linha.length - 1) % linha.length];
      andou += Math.hypot(...p.map((v, k) => v - antes[k]));
      if (andou < passo) return;
      andou = 0;
      medidos += 1;
      /* para fora do vão, no plano do lado */
      const L = Math.hypot(q[1] - antes[1], q[2] - antes[2]);
      const s = [0, (giro * -(q[2] - antes[2])) / L, (giro * (q[1] - antes[1])) / L];
      const perto = [];
      for (let c = 0; c < caixas.length; c += 6) if (caixas[c + 4] > p[1] - 45 && caixas[c + 1] < p[1] + 45 && caixas[c + 5] > p[2] - 45 && caixas[c + 2] < p[2] + 45 && (lado > 0 ? caixas[c + 3] > 0 : caixas[c] < 0)) perto.push(todos[c / 6]);
      const raio = (O, D) => cruzamentos([O[0] * lado, O[1], O[2]], [D[0] * lado, D[1], D[2]], perto);
      const n = normal(f, p);
      /* o ponto da linha a cada fundura: pela normal até o fundo da fresta, e dali reto para o meio do carro */
      const aFundura = (d) => { if (d <= 14) return p.map((v, k) => v - d * n[k]); const r = p.map((v, k) => v - 14 * n[k]); while (-f(...r) < d && p[0] - r[0] < d) r[0] -= 0.5; return r; };
      /* o raio que entra e sai pela quina da aba lê décimos de milímetro: a aba só é fina se também o é 1,5 mm para dentro e para fora */
      const finaAoLado = (O) => [-1.5, 1.5].every((d) => { const [e, ...r] = raio([O[0], O[1] + d * s[1], O[2] + d * s[2]], [-1, 0, 0]).filter(([t]) => -f(O[0] - t, O[1], O[2]) > 14); const sai = e && r.find(([t]) => t > e[0] + 0.05); return sai && sai[0] - e[0] < GROSSA; });
      const vistas = [];
      /* o suporte da dobradiça fica em cima da aba */
      const naDobradica = p[2] > zDaFrente - 60 && alturas[nome].some((y) => Math.abs(y - p[1]) < 45);
      const naColuna = outra.some((o) => Math.hypot(...o.map((v, k) => v - p[k])) < 60);
      if (!naColuna) for (const d of NA_PAREDE) {
        const O = aFundura(d).map((v, k) => v - RECUO * s[k]);
        const [achado] = raio(O, s);
        medidas.raios += 1;
        if (!achado || achado[0] > PERTO) rasgos.push({ onde: `a parede a ${d} mm de fundo`, em: O }); else vistas.push(achado[1]);
      }
      for (const k of [...NA_ABA, NA_BEIRA]) {
        const O = [p[0] + 200, p[1] - k * s[1], p[2] - k * s[2]];
        const achados = raio(O, [-1, 0, 0]).filter(([t]) => -f(O[0] - t, O[1], O[2]) > 14);
        const [achado] = achados;
        /* o raio que cai na aresta entre duas faces encontra as duas no mesmo lugar */
        const saida = achado && achados.find(([t]) => t > achado[0] + 0.05);
        medidas.raios += 1;
        const fundo = achado ? -f(O[0] - achado[0], O[1], O[2]) : Infinity;
        /* na coluna do para-brisa a chapa mais próxima é a da frente: ali vale a distância ao lado */
        const aoLado = achado ? p[0] - (O[0] - achado[0]) : Infinity;
        const raso = naDobradica || achado?.[1] === 'borracha' ? fundo > 14 : Math.max(fundo, aoLado) > batente - NO_FUNDO;
        if (!achado || !raso || (aoLado > batente + NO_FUNDO && fundo > batente + NO_FUNDO) || aoLado > batente + ATE_O_LADO) rasgos.push({ onde: `a aba a ${k} mm da linha`, fundo, aoLado, em: [p[0], O[1], O[2]] });
        else { vistas.push(achado[1]); if (k < NA_BEIRA && saida && saida[0] - achado[0] < GROSSA && finaAoLado(O)) finas.push({ em: [p[0], O[1], O[2]], grossura: saida[0] - achado[0] }); }
      }
      if (naDobradica) return;
      const seguidas = vistas.filter((m, k) => m !== vistas[k - 1]);
      if (seguidas.length > CORES_DO_VAO.length || seguidas.some((m, k) => m !== CORES_DO_VAO[k])) cores.push({ seguidas, em: p });
    });
    medidas.rasgos += rasgos.length;
    medidas.vaos[quem] = { lugares: medidos, rasgos: rasgos.length, finas: finas.length, cores: cores.length };
    const perto = (em) => `(${[em[0] * lado, em[1], em[2]].map(Math.round).join(', ')})`;
    const doMeio = (lista) => lista[lista.length >> 1];
    if (rasgos.length) defeitos.push(`rasgo: no vão da porta ${quem}, ${rasgos.length} raios passam, como em ${doMeio(rasgos).onde}, perto de ${perto(doMeio(rasgos).em)}`);
    if (finas.length) defeitos.push(`fina: a aba do vão da porta ${quem} tem menos de ${GROSSA} mm em ${finas.length} lugares, como ${doMeio(finas).grossura.toFixed(1)} perto de ${perto(doMeio(finas).em)}`);
    if (cores.length) defeitos.push(`cores: no vão da porta ${quem}, ${cores.length} de ${medidos} lugares não vão de ${CORES_DO_VAO.join(' a ')}, como ${doMeio(cores).seguidas.join(', ')} perto de ${perto(doMeio(cores).em)}`);
  }
  return { medidas, defeitos };
}
