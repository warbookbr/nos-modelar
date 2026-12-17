/* porta-confere-forma.js — a porta que a receita declara está na forma da peça.

   O resolvedor da montagem encaixa as peças pelo centro, eixo e raio que cada
   porta declara, e a relação compara porta com porta. Nada olhava a malha:
   uma porta posta alguns milímetros fora da face passava, e a peça ficava
   flutuando ou enterrada na vizinha sem aviso.

   A conferência mede duas coisas na peça executada. Primeiro, o plano: alguma
   face de onde a porta sai (`de`) precisa ter vértice no plano que passa pelo
   centro, perpendicular ao eixo. Segundo, o raio: a face que assenta (as faces
   da origem da porta que estão no plano, mais as coplanares ligadas a elas por
   aresta, e que cabem no círculo declarado) tem de caber no raio declarado (`raioExterno` do anel, `raio` do
   cilindro), e o raio declarado tem de ser alcançado por ela ou, quando a
   borda tem chanfro ou filete, por um vértice das faces vizinhas a até
   `FAIXA_DO_RAIO` do plano que não passe do raio: o anel da base do braço tem
   a face plana até 103,5 mm e o corpo em 105 mm, e a porta declara, com razão,
   o raio do corpo. Nada fora dessa face é medido: o filete e o tubo de uma
   peça em T passam perto do plano sem assentar nele, e o tambor do ombro
   desce até perto do plano do colar.

   O cilindro interno é a parede de um furo ou de um poço, e o raio declarado
   é o dela. No fundo do poço (o corte da roda na lateral da carcaça) a face do
   plano fica dentro do círculo e se mede como a do anel; na boca do furo ela
   vai para fora, e a medida se inverte: a face não pode entrar no círculo
   declarado, e a parede do furo, o menor raio da origem na faixa declarada,
   tem de estar nele (a face de fora da parede do elo, com o furo do cotovelo de
   5 mm, chega a 181 mm do eixo e está certa). Vale o lado que confere. O cilindro declara a faixa de
   `inicio` a `fim` ao longo do eixo, e o centro é só um ponto do eixo: quando
   nenhuma face da origem passa pelo plano do centro, vale o plano de uma das
   pontas da faixa (o furo da polia pequena declara o centro na face do motor
   e a faixa na polia), desde que a faixa entre no material, com um vértice
   da origem no raio declarado dentro do trecho que entra.

   O plano de apoio sobre uma face curva (a tampa do motor, sondada no ponto
   do apoio) é cortado pela face sem vértice nele: além do vértice mais perto
   do plano, vale a distância, ao longo da normal, do ponto declarado até a
   face da origem que a reta pelo ponto atravessa, quando a normal de fora
   dessa face concorda com a declarada a até 60 graus.

   A porta de referência (`deReferencia: { motivo }` no passo `publicarPorta`) fica fora da forma de propósito, como o plano de
   pose que os dois lados de um encaixe publicam no mesmo ponto sem face da peça nele: ela não é conferida contra a forma, e
   `portasDeReferencia` a lista com o motivo, para quem confere ver o que ficou de fora. Ela é conferida contra a contraparte:
   `conferirContrapartes` pede, em outra peça do mesmo objeto, uma porta de plano no mesmo ponto com a normal oposta, e acusa a de
   referência que não tem. Até 2026-12-17 a de referência saía da conferência sem que nada olhasse a contraparte.

   Recebe o resultado do núcleo, com `facesDasPortas`, e devolve os achados. */
export const TOLERANCIA = 0.0001;
export const FAIXA_DO_RAIO = 0.010;
/* o maior ângulo entre a normal declarada do plano e a da face que a reta da normal atravessa (a rampa de 45 graus passa) */
export const ANGULO_DA_FACE_DO_PLANO = Math.PI / 3;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* abaixo de 1 mm, três casas: o desvio de 0,105 mm, com duas, aparecia como 0,10 mm, igual à tolerância que ele passa */
const mm = (m) => `${(m * 1000).toFixed(Math.abs(m) < 0.001 ? 3 : 2)} mm`;

function medir(ponto, centro, eixo) {
  const d = sub(ponto, centro);
  const t = dot(d, eixo);
  return { t, r: Math.hypot(d[0] - t * eixo[0], d[1] - t * eixo[1], d[2] - t * eixo[2]) };
}

/* A face que assenta: as faces da porta que ficam no plano (todos os vértices a `TOLERANCIA` dele) e as coplanares ligadas a elas por aresta.
   `vizinhos` são os vértices das faces ligadas a ela por aresta, dentro da faixa do plano (chanfro, filete), e só servem para alcançar o raio do corpo. */
function faceDaPorta(neutro, faces, centro, eixo, raio, furo = false) {
  const noPlano = (face) => face.vs.every((v) => Math.abs(medir(neutro.V.get(v), centro, eixo).t) <= TOLERANCIA);
  const porAresta = new Map();
  for (const [id, face] of neutro.F) {
    const n = face.vs.length;
    for (let i = 0; i < n; i++) {
      const a = face.vs[i], b = face.vs[(i + 1) % n];
      const k = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (!porAresta.has(k)) porAresta.set(k, []);
      porAresta.get(k).push(id);
    }
  }
  const vizinhasDe = (id) => {
    const face = neutro.F.get(id);
    const saida = [];
    const n = face.vs.length;
    for (let i = 0; i < n; i++) {
      const a = face.vs[i], b = face.vs[(i + 1) % n];
      for (const o of porAresta.get(a < b ? `${a}|${b}` : `${b}|${a}`) ?? []) if (o !== id) saida.push(o);
    }
    return saida;
  };
  /* a região cresce só por faces coplanares que cabem no círculo declarado: o tubo da peça em T tem a face rente à da porta e outro raio */
  /* no furo, o contrário: a face cresce pelas coplanares que ficam fora do círculo */
  const cabe = furo
    ? (face) => face.vs.every((v) => medir(neutro.V.get(v), centro, eixo).r >= raio - TOLERANCIA)
    : (face) => face.vs.every((v) => medir(neutro.V.get(v), centro, eixo).r <= raio + TOLERANCIA);
  const dentro = new Set();
  const fila = [];
  for (const f of faces) if (neutro.F.has(f) && noPlano(neutro.F.get(f))) { dentro.add(f); fila.push(f); }
  while (fila.length) {
    for (const o of vizinhasDe(fila.pop())) if (!dentro.has(o) && noPlano(neutro.F.get(o)) && cabe(neutro.F.get(o))) { dentro.add(o); fila.push(o); }
  }
  /* a borda: das faces da região para fora, as faces ligadas por aresta que ficam inteiras na faixa do plano (o chanfro e as bordas suavizadas dele) */
  const naFaixa = (face) => face.vs.every((v) => Math.abs(medir(neutro.V.get(v), centro, eixo).t) <= FAIXA_DO_RAIO);
  const vizinhasFora = new Set();
  const borda = [...dentro];
  while (borda.length) {
    for (const o of vizinhasDe(borda.pop())) if (!dentro.has(o) && !vizinhasFora.has(o) && naFaixa(neutro.F.get(o))) { vizinhasFora.add(o); borda.push(o); }
  }
  const regiao = new Set();
  for (const f of dentro) for (const v of neutro.F.get(f).vs) regiao.add(v);
  const vizinhos = new Set();
  for (const f of vizinhasFora) for (const v of neutro.F.get(f).vs) vizinhos.add(v);
  return { regiao, vizinhos };
}

/* A normal de fora de uma face (Newell), unitária, ou null na face degenerada. */
function normalDaFace(vs) {
  const n = [0, 0, 0];
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i], b = vs[(i + 1) % vs.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const k = Math.hypot(...n);
  return k > 0 ? n.map((x) => x / k) : null;
}

/* A distância, ao longo do eixo, do ponto até a face mais perto que a reta por ele atravessa (os polígonos em leque de triângulos), só
   pelas faces cuja normal de fora concorda com a normal declarada a até `ANGULO_DA_FACE_DO_PLANO`: o plano declarado com a normal em y
   sobre uma face quase vertical, ou com a normal no sentido oposto ao da face, passava em qualquer altura. */
function distanciaPelaReta(neutro, faces, ponto, eixo) {
  let melhor = Infinity;
  const minimo = Math.cos(ANGULO_DA_FACE_DO_PLANO);
  for (const f of faces) {
    const face = neutro.F.get(f);
    if (!face) continue;
    const vs = face.vs.map((v) => neutro.V.get(v));
    const normal = normalDaFace(vs);
    if (!normal || dot(normal, eixo) < minimo) continue;
    for (let i = 1; i + 1 < vs.length; i++) {
      const a = vs[0], e1 = sub(vs[i], a), e2 = sub(vs[i + 1], a);
      const p = [eixo[1] * e2[2] - eixo[2] * e2[1], eixo[2] * e2[0] - eixo[0] * e2[2], eixo[0] * e2[1] - eixo[1] * e2[0]];
      const det = dot(e1, p);
      if (Math.abs(det) < 1e-18) continue;
      const s = sub(ponto, a);
      const u = dot(s, p) / det;
      if (u < -1e-9 || u > 1 + 1e-9) continue;
      const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
      const w = dot(eixo, q) / det;
      if (w < -1e-9 || u + w > 1 + 1e-9) continue;
      melhor = Math.min(melhor, Math.abs(dot(e2, q) / det));
    }
  }
  return melhor;
}

/* A faixa do cilindro dentro do material: o trecho de [inicio, fim] (a partir do centro, ao longo do eixo) que cai na extensão da
   origem e, nele, um vértice da origem no raio declarado. */
function faixaNoMaterial(neutro, daOrigem, I, eixo, raio) {
  const de = Math.min(I.inicio ?? 0, I.fim ?? 0), ate = Math.max(I.inicio ?? 0, I.fim ?? 0);
  let tmin = Infinity, tmax = -Infinity;
  for (const v of daOrigem) { const { t } = medir(neutro.V.get(v), I.centro, eixo); tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); }
  const lo = Math.max(de, tmin), hi = Math.min(ate, tmax);
  if (hi - lo <= TOLERANCIA) return { ok: false, de, ate, desvio: Math.max(0, lo - hi), motivo: `nenhum trecho dela entra na peça, que vai de ${mm(tmin)} a ${mm(tmax)} no mesmo eixo` };
  let maisPerto = Infinity;
  for (const v of daOrigem) {
    const { t, r } = medir(neutro.V.get(v), I.centro, eixo);
    if (t >= lo - TOLERANCIA && t <= hi + TOLERANCIA) maisPerto = Math.min(maisPerto, Math.abs(r - raio));
  }
  if (maisPerto > TOLERANCIA) return { ok: false, de, ate, desvio: maisPerto, motivo: `no trecho dela dentro da peça nenhum vértice está no raio ${mm(raio)} (o mais perto fica a ${mm(maisPerto)} dele)` };
  return { ok: true };
}

export function conferirPortasNaForma(neutro) {
  const achados = [];
  const facesDasPortas = neutro.facesDasPortas ?? new Map();
  for (const [id, porta] of neutro.portas ?? new Map()) {
    const I = porta.interface;
    if (!I || porta.deReferencia) continue;
    const faces = facesDasPortas.get(id) ?? [];
    const daOrigem = new Set();
    const partes = new Set();
    for (const f of faces) {
      const face = neutro.F.get(f);
      if (!face) continue;
      partes.add(face.parte);
      for (const v of face.vs) daOrigem.add(v);
    }
    if (!daOrigem.size) {
      achados.push({ porta: id, codigo: 'porta-sem-face', mensagem: `a porta '${id}' não resolve para nenhuma face da peça.` });
      continue;
    }

    if (I.forma === 'anel' || I.forma === 'cilindro') {
      const n = Math.hypot(...I.eixo);
      const eixo = I.eixo.map((x) => x / n);
      const raio = I.forma === 'anel' ? I.raioExterno : I.raio;
      const furo = I.forma === 'cilindro' && I.papel === 'interna';
      const distanciaAo = (c) => { let d = Infinity; for (const v of daOrigem) d = Math.min(d, Math.abs(medir(neutro.V.get(v), c, eixo).t)); return d; };
      const distancia = distanciaAo(I.centro);
      let centro = I.centro;
      if (distancia > TOLERANCIA && I.forma === 'cilindro') {
        /* as pontas da faixa do cilindro, quando o centro fica fora da peça; a faixa tem de entrar no material: um trecho dela, de
           comprimento maior que a tolerância, dentro da extensão da origem ao longo do eixo, e nesse trecho um vértice da origem no
           raio declarado (a parede). Sem isso a ponta da faixa encostada na face valia com a faixa inteira no ar. */
        const pontas = [I.inicio, I.fim].filter((x) => Number.isFinite(x) && x !== 0).map((x) => I.centro.map((c, k) => c + x * eixo[k]));
        const naFace = pontas.find((c) => distanciaAo(c) <= TOLERANCIA);
        if (naFace) {
          const entra = faixaNoMaterial(neutro, daOrigem, I, eixo, raio);
          if (!entra.ok) {
            achados.push({ porta: id, codigo: 'porta-fora-do-plano', mensagem: `a porta '${id}' declara a faixa do cilindro de ${mm(entra.de)} a ${mm(entra.ate)} ao longo do eixo a partir do centro ${JSON.stringify(I.centro)}, e ${entra.motivo}.`, desvio: entra.desvio });
            continue;
          }
          centro = naFace;
        }
      }
      if (centro === I.centro && distancia > TOLERANCIA) {
        achados.push({ porta: id, codigo: 'porta-fora-do-plano', mensagem: `a porta '${id}' declara o plano no centro ${JSON.stringify(I.centro)}, e a face mais perto da origem dela está a ${mm(distancia)} dele.`, desvio: distancia });
        continue;
      }
      /* o cilindro interno com a face do plano fora do círculo é a boca de um furo; com ela dentro, o fundo de um poço, que se mede como o anel */
      let daBoca = null;
      if (furo) {
        /* a boca do furo: nada da face entra no círculo, e o raio declarado é o da parede do furo, o menor raio da origem dentro da
           faixa declarada (sem ela, a até `FAIXA_DO_RAIO` do plano). Até 2026-12-04 valia qualquer anel da boca que chegasse ao raio: no
           chanfro de 10 para 14 mm passava de 10 a 12 mm, e nos degraus de 10, 12 e 14 mm passavam os três. */
        const { regiao } = faceDaPorta(neutro, faces, centro, eixo, raio, true);
        const de = Math.min(I.inicio ?? 0, I.fim ?? 0), ate = Math.max(I.inicio ?? 0, I.fim ?? 0);
        const comFaixa = ate - de > TOLERANCIA;
        let menor = Infinity;
        for (const v of regiao) menor = Math.min(menor, medir(neutro.V.get(v), centro, eixo).r);
        let parede = Infinity;
        for (const v of daOrigem) {
          const p = neutro.V.get(v);
          const { t, r } = medir(p, centro, eixo);
          if (Math.abs(t) <= TOLERANCIA) menor = Math.min(menor, r);
          /* a parede: dentro da faixa declarada, ou a até `FAIXA_DO_RAIO` do plano sem ela; o vértice no eixo (o fundo do furo cego) não é parede */
          if (r <= TOLERANCIA) continue;
          if (comFaixa) { const tDaFaixa = medir(p, I.centro, eixo).t; if (tDaFaixa < de - TOLERANCIA || tDaFaixa > ate + TOLERANCIA) continue; }
          else if (Math.abs(t) > FAIXA_DO_RAIO) continue;
          parede = Math.min(parede, r);
        }
        if (!regiao.size) menor = Math.min(menor, parede);
        if (!Number.isFinite(menor)) { /* nada da origem junto do plano: a medida do anel, abaixo, dá o achado */ }
        else if (raio - menor <= TOLERANCIA && Math.abs(parede - raio) <= TOLERANCIA) continue;
        /* a face fora do círculo e a parede em outro raio: o furo tem outro raio, e é esse o achado se o fundo do poço também não confere */
        else if (raio - menor <= TOLERANCIA) daBoca = { porta: id, codigo: 'porta-com-raio-errado', mensagem: `a porta '${id}' declara furo de raio ${mm(raio)}, e a parede dele junto do plano está a ${mm(parede)} do eixo.`, desvio: parede - raio };
      }
      const { regiao, vizinhos } = faceDaPorta(neutro, faces, centro, eixo, raio);
      let maior = 0;
      for (const v of regiao) maior = Math.max(maior, medir(neutro.V.get(v), centro, eixo).r);
      /* a porta que sai de uma face lateral (o rolo da chapa, a parede de um cilindro, o eixo da dobradiça de uma asa) não tem face no plano: valem os vértices das faces da origem dela que estão a até `FAIXA_DO_RAIO` do plano, e o mais afastado do eixo tem de estar no raio */
      let lateral = 0;
      const semFace = !regiao.size;
      for (const v of daOrigem) {
        const { t, r } = medir(neutro.V.get(v), centro, eixo);
        if (Math.abs(t) <= TOLERANCIA) maior = Math.max(maior, r);
        if (Math.abs(t) <= FAIXA_DO_RAIO) lateral = Math.max(lateral, r);
      }
      if (semFace) maior = Math.max(maior, lateral);
      /* a borda chanfrada ou com filete: o raio declarado pode ser o do corpo, que só as faces vizinhas à face plana alcançam */
      let alcance = maior;
      if (semFace) alcance = Math.max(alcance, Math.min(lateral, raio + TOLERANCIA));
      for (const v of vizinhos) {
        const { t, r } = medir(neutro.V.get(v), centro, eixo);
        if (Math.abs(t) <= FAIXA_DO_RAIO && r <= raio + TOLERANCIA) alcance = Math.max(alcance, r);
      }
      if (maior > raio + TOLERANCIA || raio - alcance > TOLERANCIA) {
        const visto = maior > raio + TOLERANCIA ? maior : alcance;
        if (daBoca) achados.push(daBoca);
        else achados.push({ porta: id, codigo: 'porta-com-raio-errado', mensagem: `a porta '${id}' declara raio ${mm(raio)}, e a peça junto do plano dela chega a ${mm(visto)} do eixo.`, desvio: visto - raio });
      }
    } else if (I.forma === 'plano') {
      const normal = I.normal ?? I.eixo;
      const n = Math.hypot(...normal);
      const eixo = normal.map((x) => x / n);
      const ponto = I.ponto ?? I.centro;
      let distancia = Infinity;
      for (const v of daOrigem) distancia = Math.min(distancia, Math.abs(medir(neutro.V.get(v), ponto, eixo).t));
      /* a face curva cortada pelo plano no ponto declarado: a distância pela reta da normal */
      if (distancia > TOLERANCIA) distancia = Math.min(distancia, distanciaPelaReta(neutro, faces, ponto, eixo));
      if (distancia > TOLERANCIA) {
        achados.push({ porta: id, codigo: 'porta-fora-do-plano', mensagem: `a porta '${id}' declara o plano no ponto ${JSON.stringify(ponto)}, e a face mais perto da origem dela está a ${mm(distancia)} dele.`, desvio: distancia });
      }
    } else if (I.forma === 'padraoFuros') {
      const normal = I.normal ?? I.plano?.normal ?? I.eixo;
      const n = Math.hypot(...normal);
      const eixo = normal.map((x) => x / n);
      const ponto = I.ponto ?? I.plano?.ponto ?? I.centro;
      let distancia = Infinity;
      for (const v of daOrigem) distancia = Math.min(distancia, Math.abs(medir(neutro.V.get(v), ponto, eixo).t));
      if (distancia > TOLERANCIA) {
        achados.push({ porta: id, codigo: 'porta-fora-do-plano', mensagem: `a porta '${id}' declara o plano dos furos em ${JSON.stringify(ponto)}, e a face mais perto da origem dela está a ${mm(distancia)} dele.`, desvio: distancia });
        continue;
      }
      const raio = I.raio ?? (I.diametro / 2);
      const daParte = new Set();
      for (const face of neutro.F.values()) if (partes.has(face.parte)) for (const v of face.vs) daParte.add(v);
      for (let k = 0; k < I.centros.length; k++) {
        const c = I.centros[k];
        let maisPertoDoRaio = Infinity;
        let menorRaioObservado = Infinity;
        for (const v of daParte) {
          const { t, r } = medir(neutro.V.get(v), c, eixo);
          if (Math.abs(t) <= FAIXA_DO_RAIO) {
            const desvio = Math.abs(r - raio);
            if (desvio < maisPertoDoRaio) {
              maisPertoDoRaio = desvio;
              menorRaioObservado = r;
            }
          }
        }
        if (maisPertoDoRaio > TOLERANCIA) {
          achados.push({ porta: id, codigo: 'porta-com-raio-errado', mensagem: `a porta '${id}' declara furo ${k} com raio ${mm(raio)}, e a peça junto dele chega a ${mm(menorRaioObservado)}.`, desvio: menorRaioObservado - raio });
          break;
        }
      }
    } else if (I.forma === 'trilho') {
      const n = Math.hypot(...I.eixo);
      const eixo = I.eixo.map((x) => x / n);
      const centro = I.centro ?? I.ponto;
      let distanciaAoEixo = Infinity;
      for (const v of daOrigem) {
        const { r } = medir(neutro.V.get(v), centro, eixo);
        distanciaAoEixo = Math.min(distanciaAoEixo, r);
      }
      const raioEsperado = Math.max(I.largura ?? I.perfil.largura, I.altura ?? I.perfil.altura) / 2;
      if (distanciaAoEixo > raioEsperado + TOLERANCIA) {
        achados.push({ porta: id, codigo: 'porta-fora-do-eixo', mensagem: `a porta '${id}' declara trilho com eixo em ${JSON.stringify(centro)}, e a face da origem está a ${mm(distanciaAoEixo)} dele.`, desvio: distanciaAoEixo });
      }
    }
  }
  return achados;
}

/** As portas declaradas de referência, fora da forma de propósito, com o motivo: [{ porta, motivo }]. */
export function portasDeReferencia(neutro) {
  return [...(neutro.portas ?? new Map())].filter(([, p]) => p.deReferencia).map(([porta, p]) => ({ porta, motivo: p.deReferencia.motivo }));
}

/* a distância entre os pontos e o desvio da normal oposta (1 + cosseno) aceitos na contraparte */
export const TOLERANCIA_DA_CONTRAPARTE = { ponto: TOLERANCIA, normal: 1e-6 };

/**
 * A porta de referência conferida contra a contraparte. `pecas` é a lista `[{ peca, neutro }]` das peças de um objeto; cada porta com
 * `deReferencia` precisa de uma porta de plano em outra peça, no mesmo ponto e com a normal oposta. Devolve os achados
 * `{ peca, porta, codigo, mensagem, desvio }`, com o desvio da contraparte mais perto, em metro, quando há porta de plano em outra peça.
 */
export function conferirContrapartes(pecas) {
  const planos = [];
  for (const { peca, neutro } of pecas) {
    for (const [porta, p] of neutro.portas ?? new Map()) if (p.interface?.forma === 'plano') planos.push({ peca, porta, p, I: p.interface });
  }
  const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
  const achados = [];
  for (const ref of planos.filter((x) => x.p.deReferencia)) {
    const nr = unit(ref.I.normal);
    let melhor = null;
    for (const o of planos) {
      if (o.peca === ref.peca) continue;
      const dist = Math.hypot(...sub(o.I.ponto, ref.I.ponto));
      const oposta = 1 + dot(unit(o.I.normal), nr);
      if (!melhor || dist + oposta < melhor.dist + melhor.oposta) melhor = { ...o, dist, oposta };
    }
    if (melhor && melhor.dist <= TOLERANCIA_DA_CONTRAPARTE.ponto && melhor.oposta <= TOLERANCIA_DA_CONTRAPARTE.normal) continue;
    const perto = melhor ? `; a porta de plano mais perto, '${melhor.porta}' de '${melhor.peca}', está a ${mm(melhor.dist)} e com a normal ${melhor.oposta <= TOLERANCIA_DA_CONTRAPARTE.normal ? 'oposta' : 'não oposta'}` : '; nenhuma outra peça publica porta de plano';
    achados.push({ peca: ref.peca, porta: ref.porta, codigo: 'porta-de-referencia-sem-contraparte', desvio: melhor?.dist ?? null,
      mensagem: `a porta de referência '${ref.porta}' de '${ref.peca}' não tem contraparte (porta de plano de outra peça no mesmo ponto, com a normal oposta)${perto}.` });
  }
  return achados;
}
