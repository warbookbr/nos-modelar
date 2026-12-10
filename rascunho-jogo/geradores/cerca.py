import json, os, sys
ROOT='/home/user/wt-j-cerca'
PAL={c['nome']:c['cor'] for c in json.load(open(ROOT+'/tools/fixtures/jogo/paleta-v2.json'))}
HELP = r'''
/* Ajudantes: cada parte é um sólido fechado de poucos lados, marcado `liso` para as quinas de 45 graus sumirem no sombreado e as tampas ficarem vivas.
 * `rev` é um sólido de revolução (lathe, perfil [raio, posição no eixo], `em` no centro da base); `ext` extrude em z um contorno [x, y] em mm (anti-horário);
 * `prisma` extrude em y um contorno [x, z]; `cubo` é a caixa. `giros` gira a parte depois de feita: { graus, pivo: [x, y] } em torno de z. */
function ajudantes(passos) {
  let id = 0;
  const fim = (nome, op, campos, material, giros = [], liso = true) => {
    id += 1;
    const sel = { origem: { op, id } };
    passos.push([op, { origemId: id, ...campos }]);
    for (const g of giros) passos.push(['rotaciona', { eixo: 'z', graus: g.graus, pivo: [m(g.pivo[0]), m(g.pivo[1]), 0], sel }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
    if (liso) passos.push(['liso', { sel, angulo: 60 }]);
  };
  const rev = (nome, perfil, lados, em, material, eixo = 'y', giros) =>
    fim(nome, 'lathe', { lados, eixo, perfil: perfil.map(([r, p]) => [m(r), m(p)]), em: em.map(m) }, material, giros);
  const tubo = (nome, r, c, lados, em, material, eixo = 'y', giros) => rev(nome, [[0, 0], [r, 0], [r, c], [0, c]], lados, em, material, eixo, giros);
  const estaca = (nome, r, c, p, lados, em, material, giros) => rev(nome, [[0, 0], [r, 0], [r, c], [0, c + p]], lados, em, material, 'y', giros);
  const ext = (nome, pontos, z0, espessura, material, giros) =>
    fim(nome, 'extrusao', { perfil: pontos.map(([x, y]) => [m(x), m(-y)]), altura: m(espessura), eixo: 'z', em: [0, 0, m(z0)] }, material, giros);
  const prisma = (nome, pontos, altura, em, material, giros) =>
    fim(nome, 'extrusao', { perfil: pontos.map(([x, z]) => [m(x), m(z)]), altura: m(altura), em: em.map(m) }, material, giros);
  const cubo = (nome, larg, alt, prof, centro, material, giros) =>
    fim(nome, 'cubo', { larg: m(larg), alt: m(alt), prof: m(prof), em: centro.map(m) }, material, giros, false);
  /* Mourão quadrado de cantos arredondados com capitel: dois sólidos fundidos numa parte só. */
  const mourao3 = (nome, contorno, altura, x, capRaio, capAltura, material) => {
    const a = id + 1, b = id + 2, u = id + 3;
    id += 3;
    passos.push(['extrusao', { origemId: a, perfil: contorno.map(([cx, cz]) => [m(cx + x), m(cz)]), altura: m(altura), em: [0, 0, 0] }]);
    passos.push(['lathe', { origemId: b, lados: 6, eixo: 'y', perfil: [[0, 0], [m(capRaio), 0], [0, m(capAltura)]], em: [m(x), m(altura), 0] }]);
    const sel = { origem: { op: 'unir', id: u } };
    passos.push(['unir', { origemId: u, solidos: [{ origem: { op: 'extrusao', id: a } }, { origem: { op: 'lathe', id: b } }] }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }], ['liso', { sel, angulo: 60 }]);
  };
  return { rev, tubo, estaca, ext, prisma, cubo, mourao3 };
}
'''
TAIL = r'''
export function gerarPassos(T) {
  const passos = [];
  const A = ajudantes(passos);
  for (const p of partes(T)) p.fazer(A);
  return passos;
}
'''
def js(o): return json.dumps(o, ensure_ascii=False)
def build(nome, cabecalho, tabela, derivar_js, partes_js, mats, topo, plano_obj, escala_mm, desc, contatos):
    mat = ',\n'.join(f"  '{k}': {{ tipo: 'liso', cor: '{PAL[k]}' }}" for k in mats)
    topo_js = ',\n'.join(f"    '{k}': {v}" for k,v in topo.items())
    return f'''/* {nome} — {cabecalho} */
const m = (mm) => mm / 1000;

export const TABELA = {tabela};

{derivar_js}

const P = (nome, forma, tecnica, fazer) => ({{ nome, forma, tecnica, fazer }});

{partes_js}
{TAIL}{HELP}
export const MATERIAIS = {{
{mat},
}};

export const CONTATOS = {js(contatos)};

const receita = {{
  meta: {{ nome: '{nome}', desc: {js(desc)} }},
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {{
    origem: 'chão, no centro da peça em x e z; y para cima',
    frenteDaPeca: '+z',
{topo_js},
  }},
  PLANO: {{
    categoria: 'moveis',
    objeto: {js(plano_obj)},
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: {{ medida: 'altura do mourão com a ponta', milimetros: {escala_mm} }},
    partes: partes(TABELA).map(({{ nome, forma, tecnica }}) => ({{ nome, forma, tecnica }})),
    criteriosDeReprovacao: ['mourão fora do eixo x = -500', 'quina viva à vista', 'cor fora da paleta', 'âncora fora do chão ou do eixo da cerca'],
  }},
  contatos: CONTATOS,
  get PASSOS() {{ return gerarPassos(this.PARAMS); }},
}};

export default receita;
'''
ST=lambda sx: sx
STATE=json.load(open('/tmp/claude-0/gen/contatos.json')) if os.path.exists('/tmp/claude-0/gen/contatos.json') else {}

# ---------------- comuns
DER_MOD = '''export function derivar(T) {
  const xMourao = -T.passo / 2;
  const xInicio = xMourao + T.mourao_meia - T.entra; /* a travessa entra no mourão */
  const xFim = T.passo / 2 + T.mourao_meia;
  const livre = T.passo - 2 * T.mourao_meia;
  const folga = (livre - T.ripa_quantidade * 2 * T.ripa_meia) / (T.ripa_quantidade + 1);
  const ripasX = Array.from({ length: T.ripa_quantidade }, (_, i) => xMourao + T.mourao_meia + folga * (i + 1) + T.ripa_meia * (2 * i + 1));
  return { xMourao, xInicio, xFim, comprimento: xFim - xInicio, ripasX, ancoraA: xMourao, ancoraB: T.passo / 2 };
}'''
def topo2(): return {'ancora-encaixe-a':'[m(-TABELA.passo / 2), 0, 0]','ancora-encaixe-b':'[m(TABELA.passo / 2), 0, 0]'}

# ---------------- nivel 1 cerca
def cerca1():
    tab='''{
  passo: 1000, entra: 10,
  mourao_meia: 70, mourao_altura: 860, mourao_ponta: 60, mourao_inclina: -4,
  travessa_raio: 45, travessa_1_y: 250, travessa_2_y: 600, travessa_2_cai: -14,
  ripa_meia: 45, ripa_quantidade: 4, ripa_lados: 6,
}'''
    partes='''function partes(T) {
  const D = derivar(T);
  const [x1, , x3, x4] = D.ripasX;
  return [
    P('mourao', 'mourão de 8 lados, raio 55, 860 mm e ponta cônica de 60 mm, inclinado 4 graus para dentro', 'lathe',
      (A) => A.estaca('mourao', T.mourao_meia, T.mourao_altura, T.mourao_ponta, 8, [D.xMourao, 0, 0], 'madeira-escura', [{ graus: T.mourao_inclina, pivo: [D.xMourao + T.mourao_meia, 0] }])),
    P('travessa1', 'tubo de raio 45 mm em y 250, reto, ao longo de x', 'lathe',
      (A) => A.tubo('travessa1', T.travessa_raio, D.comprimento, 6, [D.xInicio, T.travessa_1_y, 0], 'madeira', 'x')),
    P('travessa2', 'tubo de raio 45 mm caído do lado do vão: preso no mourão e 14 graus para baixo', 'lathe',
      (A) => A.tubo('travessa2', T.travessa_raio, D.comprimento, 6, [D.xInicio, T.travessa_2_y, 0], 'madeira-escura', 'x', [{ graus: T.travessa_2_cai, pivo: [D.xInicio, T.travessa_2_y] }])),
    P('ripa1', 'estaca de raio 45 mm e 700 mm com ponta, torta 7 graus', 'lathe',
      (A) => A.estaca('ripa1', T.ripa_meia, 700, 70, T.ripa_lados, [x1, 0, 0], 'madeira', [{ graus: -7, pivo: [x1 + T.ripa_meia, 0] }])),
    P('ripa3', 'estaca quebrada pela metade: tubo de raio 45 mm e 340 mm de topo cego, torto 5 graus', 'lathe',
      (A) => A.tubo('ripa3', T.ripa_meia, 340, T.ripa_lados, [x3, 0, 0], 'madeira-escura', 'y', [{ graus: 5, pivo: [x3 - T.ripa_meia, 0] }])),
    P('ripa4', 'estaca de raio 45 mm e 650 mm com ponta, torta 9 graus', 'lathe',
      (A) => A.estaca('ripa4', T.ripa_meia, 650, 70, T.ripa_lados, [x4, 0, 0], 'madeira-escura', [{ graus: 9, pivo: [x4 - T.ripa_meia, 0] }])),
  ];
}'''
    return build('jogo-cerca-n1','módulo de cerca baixa em ruínas (nível 1): mourão inclinado, uma ripa faltando, uma quebrada, ripas tortas e uma travessa caída. Mesmo encaixe da cerca de nível 2 e 3: módulo de 1000 mm, mourão em x = -500, âncoras em +-500. A ripa 2 não existe de propósito.',
      tab, DER_MOD, partes, ['madeira','madeira-escura'], topo2(), 'módulo de cerca baixa de madeira quebrada e feia, de 1000 mm, com mourão só na ponta -x', 910,
      'cerca de madeira quebrada: mourão inclinado, ripa faltando, ripa quebrada, travessa caída', STATE.get('jogo-cerca-n1',[]))

def cerca2():
    tab='''{
  passo: 1000, entra: 10,
  mourao_meia: 70, mourao_altura: 860, mourao_ponta: 60,
  travessa_raio: 45, travessa_1_y: 250, travessa_2_y: 600,
  ripa_meia: 45, ripa_quantidade: 3, ripa_lados: 6, ripa_corpo: 720, ripa_ponta: 80,
}'''
    partes='''function partes(T) {
  const D = derivar(T);
  return [
    P('mourao', 'mourão de 8 lados, raio 70 mm, 860 mm e ponta cônica de 60 mm, reto', 'lathe',
      (A) => A.estaca('mourao', T.mourao_meia, T.mourao_altura, T.mourao_ponta, 8, [D.xMourao, 0, 0], 'madeira-clara')),
    P('travessa1', 'tubo de raio 45 mm em y 250, reto', 'lathe',
      (A) => A.tubo('travessa1', T.travessa_raio, D.comprimento, 6, [D.xInicio, T.travessa_1_y, 0], 'madeira-clara', 'x')),
    P('travessa2', 'tubo de raio 45 mm em y 600, reto', 'lathe',
      (A) => A.tubo('travessa2', T.travessa_raio, D.comprimento, 6, [D.xInicio, T.travessa_2_y, 0], 'madeira-clara', 'x')),
    ...D.ripasX.map((x, i) => P(`ripa${i + 1}`, 'estaca de raio 45 mm e 720 mm com ponta de 80 mm, reta e do mesmo tom', 'lathe',
      (A) => A.estaca(`ripa${i + 1}`, T.ripa_meia, T.ripa_corpo, T.ripa_ponta, T.ripa_lados, [x, 0, 0], 'madeira-clara'))),
  ];
}'''
    return build('jogo-cerca-n2','módulo de cerca baixa arrumada (nível 2): tudo reto, de madeira clara de um tom só, de aparência pintada. Mesmo encaixe dos outros níveis: módulo de 1000 mm, mourão em x = -500, âncoras em +-500.',
      tab, DER_MOD, partes, ['madeira-clara'], topo2(), 'módulo de cerca baixa de madeira clara arrumada, de 1000 mm, com mourão só na ponta -x', 920,
      'cerca de madeira clara reta e uniforme', STATE.get('jogo-cerca-n2',[]))

def cerca3():
    tab='''{
  passo: 1000, entra: 0,
  mourao_meia: 70, mourao_corte: 24, mourao_altura: 760, capitel_raio: 70, capitel_altura: 50,
  trilho_alt: 90, trilho_esp: 40, trilho_z: -10, trilho_1_y: 150, trilho_2_y: 430,
  ripa_meia: 45, ripa_quantidade: 4, ripa_esp: 40, ripa_corpo: 610, ripa_arredonda: 35, ripa_z: 10,
}'''
    der='''export function derivar(T) {
  const xMourao = -T.passo / 2;
  const xInicio = xMourao + T.mourao_meia; /* o trilho nasce na face do mourão */
  const xFim = T.passo / 2 + T.mourao_meia;
  const livre = T.passo - 2 * T.mourao_meia;
  const folga = (livre - T.ripa_quantidade * 2 * T.ripa_meia) / (T.ripa_quantidade + 1);
  const ripasX = Array.from({ length: T.ripa_quantidade }, (_, i) => xInicio + folga * (i + 1) + T.ripa_meia * (2 * i + 1));
  const s = T.mourao_meia, c = T.mourao_corte;
  const mourao = [[-s + c, -s], [s - c, -s], [s, -s + c], [s, s - c], [s - c, s], [-s + c, s], [-s, s - c], [-s, -s + c]]; /* contorno [x, z], anti-horário visto de cima */
  return { xMourao, xInicio, xFim, comprimento: xFim - xInicio, ripasX, mourao };
}'''
    partes='''function partes(T) {
  const D = derivar(T);
  const h = T.ripa_meia, k = T.ripa_arredonda, top = T.ripa_corpo + k;
  const ripa = (x) => [[x - h, 0], [x + h, 0], [x + h, T.ripa_corpo], [x + h / 2, top], [x - h / 2, top], [x - h, T.ripa_corpo]];
  return [
    P('mourao', 'mourão quadrado de 140 mm com os quatro cantos arredondados, 760 mm, e capitel arredondado de 50 mm fundido no topo', 'unir',
      (A) => A.mourao3('mourao', D.mourao, T.mourao_altura, D.xMourao, T.capitel_raio, T.capitel_altura, 'branco-quente')),
    P('trilho1', 'trilho plano de 90 por 40 mm em y 150, da face do mourão a x +555', 'cubo',
      (A) => A.cubo('trilho1', D.comprimento, T.trilho_alt, T.trilho_esp, [(D.xInicio + D.xFim) / 2, T.trilho_1_y, T.trilho_z], 'branco-quente')),
    P('trilho2', 'trilho plano de 90 por 40 mm em y 430, da face do mourão a x +555', 'cubo',
      (A) => A.cubo('trilho2', D.comprimento, T.trilho_alt, T.trilho_esp, [(D.xInicio + D.xFim) / 2, T.trilho_2_y, T.trilho_z], 'branco-quente')),
    ...D.ripasX.map((x, i) => P(`ripa${i + 1}`, 'ripa branca de 90 por 40 mm e 640 mm com topo arredondado', 'extrusao',
      (A) => A.ext(`ripa${i + 1}`, ripa(x), T.ripa_z, T.ripa_esp, 'branco-quente'))),
  ];
}'''
    return build('jogo-cerca-n3','módulo da cerquinha branca baixa (nível 3): mourão quadrado de cantos arredondados com capitel, dois trilhos planos e cinco ripas brancas de topo arredondado. Mesmo encaixe dos outros níveis: módulo de 1000 mm, mourão em x = -500, âncoras em +-500.',
      tab, der, partes, ['branco-quente'], topo2(), 'módulo da cerquinha branca baixa, de 1000 mm, com mourão só na ponta -x', 810,
      'cerquinha branca baixa: mourão quadrado com capitel, dois trilhos e cinco ripas de topo arredondado', STATE.get('jogo-cerca-n3',[]))

# ---------------- cantos
def canto(n):
    if n==1:
        tab="{ mourao_meia: 80, mourao_altura: 930, inclina: 3, lados: 8 }"
        partes='''function partes(T) {
  return [
    P('mourao', 'mourão de 8 lados, raio 80 mm e 930 mm, de topo cego quebrado, inclinado 3 graus em torno do meio da altura', 'lathe',
      (A) => A.tubo('mourao', T.mourao_meia, T.mourao_altura, T.lados, [0, T.mourao_meia * Math.sin((T.inclina * Math.PI) / 180), 0], 'madeira-escura', 'y', [{ graus: -T.inclina, pivo: [0, T.mourao_altura / 2 + T.mourao_meia * Math.sin((T.inclina * Math.PI) / 180)] }])),
  ];
}'''
        return build('jogo-cerca-canto-n1','mourão de canto quebrado (nível 1): topo cego e inclinado 3 graus em torno do meio da altura, para a caixa ficar centrada na âncora.',
          tab,'export function derivar(T) {\n  return { alturaTotal: T.mourao_altura };\n}',partes,['madeira-escura'],{'ancora-encaixe':'[0, 0, 0]'},'mourão de canto quebrado e inclinado, de 930 mm',930,'mourão de canto quebrado',STATE.get('jogo-cerca-canto-n1',[]))
    if n==2:
        tab="{ mourao_meia: 80, mourao_altura: 950, mourao_ponta: 70, lados: 8 }"
        partes='''function partes(T) {
  return [
    P('mourao', 'mourão de 8 lados, raio 80 mm, 950 mm e ponta cônica de 60 mm, reto', 'lathe',
      (A) => A.estaca('mourao', T.mourao_meia, T.mourao_altura, T.mourao_ponta, T.lados, [0, 0, 0], 'madeira-clara')),
  ];
}'''
        return build('jogo-cerca-canto-n2','mourão de canto arrumado (nível 2), reto e mais alto que o dos módulos.',
          tab,'export function derivar(T) {\n  return { alturaTotal: T.mourao_altura + T.mourao_ponta };\n}',partes,['madeira-clara'],{'ancora-encaixe':'[0, 0, 0]'},'mourão de canto arrumado, de 1020 mm',1020,'mourão de canto rústico',STATE.get('jogo-cerca-canto-n2',[]))
    tab="{ meia: 80, corte: 26, altura: 860, capitel_raio: 80, capitel_altura: 56 }"
    der='''export function derivar(T) {
  const s = T.meia, c = T.corte;
  return { alturaTotal: T.altura + T.capitel_altura, contorno: [[-s + c, -s], [s - c, -s], [s, -s + c], [s, s - c], [s - c, s], [-s + c, s], [-s, s - c], [-s, -s + c]] };
}'''
    partes='''function partes(T) {
  const D = derivar(T);
  return [
    P('mourao', 'mourão quadrado de 160 mm com os quatro cantos arredondados, 860 mm, e capitel arredondado de 44 mm fundido no topo', 'unir',
      (A) => A.mourao3('mourao', D.contorno, T.altura, 0, T.capitel_raio, T.capitel_altura, 'branco-quente')),
  ];
}'''
    return build('jogo-cerca-canto-n3','mourão de canto da cerquinha branca (nível 3): quadrado de cantos arredondados com capitel.',
      tab,der,partes,['branco-quente'],{'ancora-encaixe':'[0, 0, 0]'},'mourão de canto da cerquinha branca, de 916 mm',916,'mourão de canto da cerquinha branca',STATE.get('jogo-cerca-canto-n3',[]))

# ---------------- portoes
DER_GATE='''export function derivar(T) {
  const yBaixo = T.travessa_1_y, yAlto = T.travessa_2_y;
  const x0 = -T.montante_x, x1 = T.montante_x;
  const dx = x1 - x0, dy = yAlto - yBaixo;
  return {
    xEsq: -T.passo / 2, xDir: T.passo / 2,
    yMontanteIni: yBaixo - T.travessa_raio, alturaMontante: dy + 2 * T.travessa_raio,
    xTravessaIni: x0 - T.montante_raio / 2, comprimentoTravessa: dx + T.montante_raio,
    diagonal: { x0, y0: yBaixo, comprimento: Math.hypot(dx, dy), graus: (Math.atan2(dy, dx) * 180) / Math.PI },
    trincoComprimento: x1 - T.montante_raio / 2 - T.trinco_x_ini,
  };
}'''
def topo3(): 
    t=topo2(); t['ancora-dobradica']='[m(-TABELA.passo / 2), 0, 0]'; return t
GATE_TAB='''{
  passo: 1000,
  mourao_raio: 70, mourao_altura: 860, mourao_ponta: 60,
  travessa_raio: 45, travessa_1_y: 250, travessa_2_y: 600,
  montante_raio: 45, montante_x: 400,
  diagonal_raio: 35,
  trinco_raio: 30, trinco_y: 425, trinco_z: 30, trinco_x_ini: 300,
  %s
}'''
def portao1():
    tab=GATE_TAB%'cai: -4, mourao_esq: -4, mourao_dir: 5,'
    partes='''function partes(T) {
  const D = derivar(T);
  const folha = [{ graus: T.cai, pivo: [-T.montante_x, D.yMontanteIni] }]; /* a folha cai do lado do fecho, presa na dobradiça */
  return [
    P('mouraodobradica', 'mourão de 8 lados, raio 70 mm e 860 mm com ponta, inclinado 4 graus para dentro', 'lathe',
      (A) => A.estaca('mouraodobradica', T.mourao_raio, T.mourao_altura, T.mourao_ponta, 8, [D.xEsq, 0, 0], 'madeira-escura', [{ graus: T.mourao_esq, pivo: [D.xEsq + T.mourao_raio, 0] }])),
    P('mouraofecho', 'mourão de 8 lados, raio 70 mm e 860 mm com ponta, inclinado 5 graus para dentro', 'lathe',
      (A) => A.estaca('mouraofecho', T.mourao_raio, T.mourao_altura, T.mourao_ponta, 8, [D.xDir, 0, 0], 'madeira-escura', [{ graus: T.mourao_dir, pivo: [D.xDir - T.mourao_raio, 0] }])),
    P('montanteesq', 'tubo vertical de raio 45 mm em x -400, folha caída 4 graus', 'lathe',
      (A) => A.tubo('montanteesq', T.montante_raio, D.alturaMontante, 6, [-T.montante_x, D.yMontanteIni, 0], 'madeira', 'y', folha)),
    P('montantedir', 'tubo vertical de raio 45 mm em x +400, folha caída 4 graus', 'lathe',
      (A) => A.tubo('montantedir', T.montante_raio, D.alturaMontante, 6, [T.montante_x, D.yMontanteIni, 0], 'madeira', 'y', folha)),
    P('travessa1', 'tubo de raio 45 mm entre os montantes em y 250, folha caída', 'lathe',
      (A) => A.tubo('travessa1', T.travessa_raio, D.comprimentoTravessa, 5, [D.xTravessaIni, T.travessa_1_y, 0], 'madeira', 'x', folha)),
    P('travessa2', 'tubo de raio 45 mm entre os montantes em y 600, folha caída', 'lathe',
      (A) => A.tubo('travessa2', T.travessa_raio, D.comprimentoTravessa, 5, [D.xTravessaIni, T.travessa_2_y, 0], 'madeira', 'x', folha)),
    P('diagonal', 'tubo de raio 35 mm do pé do montante esquerdo ao topo do direito, folha caída', 'lathe',
      (A) => A.tubo('diagonal', T.diagonal_raio, D.diagonal.comprimento, 5, [D.diagonal.x0, D.diagonal.y0, 0], 'madeira-escura', 'x',
        [{ graus: D.diagonal.graus, pivo: [D.diagonal.x0, D.diagonal.y0] }, ...folha])),
    P('arame', 'tubo fino de carvão, raio 14 mm, pendurado do montante do fecho para o mourão no lugar do trinco', 'lathe',
      (A) => A.tubo('arame', 14, 150, 4, [T.trinco_x_ini, T.trinco_y, T.trinco_z], 'carvao', 'x', [{ graus: -35, pivo: [T.trinco_x_ini, T.trinco_y] }])),
  ];
}'''
    return build('jogo-portao-n1','portão quebrado (nível 1): mourões inclinados para dentro, folha caída do lado do fecho, diagonal e um arame no lugar do trinco. Mesmo encaixe dos outros níveis: mourões em x = +-500 e dobradiça no eixo do mourão esquerdo.',
      tab,DER_GATE,partes,['madeira','madeira-escura','carvao'],topo3(),'portão de madeira quebrado, de 1000 mm, com dois mourões inclinados, folha caída, diagonal e arame',910,'portão de madeira quebrado com arame no lugar do trinco',STATE.get('jogo-portao-n1',[]))

def portao2():
    tab=GATE_TAB%'trinco_lados: 5,'
    partes='''function partes(T) {
  const D = derivar(T);
  return [
    P('mouraodobradica', 'mourão de 8 lados, raio 70 mm e 860 mm com ponta, reto', 'lathe',
      (A) => A.estaca('mouraodobradica', T.mourao_raio, T.mourao_altura, T.mourao_ponta, 8, [D.xEsq, 0, 0], 'madeira-clara')),
    P('mouraofecho', 'mourão de 8 lados, raio 70 mm e 860 mm com ponta, reto', 'lathe',
      (A) => A.estaca('mouraofecho', T.mourao_raio, T.mourao_altura, T.mourao_ponta, 8, [D.xDir, 0, 0], 'madeira-clara')),
    P('montanteesq', 'tubo vertical de raio 45 mm em x -400, de madeira', 'lathe',
      (A) => A.tubo('montanteesq', T.montante_raio, D.alturaMontante, 6, [-T.montante_x, D.yMontanteIni, 0], 'madeira-clara')),
    P('montantedir', 'tubo vertical de raio 45 mm em x +400, de madeira', 'lathe',
      (A) => A.tubo('montantedir', T.montante_raio, D.alturaMontante, 6, [T.montante_x, D.yMontanteIni, 0], 'madeira-clara')),
    P('travessa1', 'tubo de raio 45 mm entre os montantes em y 250, de madeira clara', 'lathe',
      (A) => A.tubo('travessa1', T.travessa_raio, D.comprimentoTravessa, 5, [D.xTravessaIni, T.travessa_1_y, 0], 'madeira-clara', 'x')),
    P('travessa2', 'tubo de raio 45 mm entre os montantes em y 600, de madeira clara', 'lathe',
      (A) => A.tubo('travessa2', T.travessa_raio, D.comprimentoTravessa, 5, [D.xTravessaIni, T.travessa_2_y, 0], 'madeira-clara', 'x')),
    P('diagonal', 'tubo de raio 35 mm do pé do montante esquerdo ao topo do direito, de madeira clara', 'lathe',
      (A) => A.tubo('diagonal', T.diagonal_raio, D.diagonal.comprimento, 5, [D.diagonal.x0, D.diagonal.y0, 0], 'madeira-clara', 'x', [{ graus: D.diagonal.graus, pivo: [D.diagonal.x0, D.diagonal.y0] }])),
    P('trinco', 'barra de carvão de raio 45 mm na frente do montante direito, em y 425', 'lathe',
      (A) => A.tubo('trinco', T.trinco_raio, D.trincoComprimento, T.trinco_lados, [T.trinco_x_ini, T.trinco_y, T.trinco_z], 'carvao', 'x')),
  ];
}'''
    return build('jogo-portao-n2','portão arrumado (nível 2): dois mourões, folha de tubos de madeira clara de um tom só, com diagonal e trinco de carvão. Mesmo encaixe dos outros níveis: mourões em x = +-500 e dobradiça no eixo do mourão esquerdo.',
      tab,DER_GATE,partes,['madeira-clara','carvao'],topo3(),'portão de madeira rústico de 1000 mm, com dois mourões, folha de tubos com diagonal e trinco de carvão',910,'portão rústico com diagonal e trinco de carvão',STATE.get('jogo-portao-n2',[]))

def portao3():
    tab='''{
  passo: 1000,
  mourao_meia: 70, mourao_corte: 24, mourao_altura: 760, capitel_raio: 70, capitel_altura: 50,
  trilho_alt: 90, trilho_esp: 40, trilho_z: -10, trilho_1_y: 150, trilho_2_y: 430,
  ripa_meia: 45, ripa_quantidade: 4, ripa_esp: 40, ripa_corpo: 610, ripa_arredonda: 35, ripa_z: 10,
  trinco_larg: 60, trinco_alt: 80, trinco_esp: 20, trinco_y: 300,
}'''
    der='''export function derivar(T) {
  const xEsq = -T.passo / 2, xDir = T.passo / 2;
  const xIni = xEsq + T.mourao_meia, xFim = xDir - T.mourao_meia; /* a folha vai de face a face dos mourões */
  const livre = xFim - xIni;
  const folga = (livre - T.ripa_quantidade * 2 * T.ripa_meia) / (T.ripa_quantidade + 1);
  const ripasX = Array.from({ length: T.ripa_quantidade }, (_, i) => xIni + folga * (i + 1) + T.ripa_meia * (2 * i + 1));
  const s = T.mourao_meia, c = T.mourao_corte;
  const mourao = [[-s + c, -s], [s - c, -s], [s, -s + c], [s, s - c], [s - c, s], [-s + c, s], [-s, s - c], [-s, -s + c]];
  return { xEsq, xDir, xIni, xFim, comprimento: livre, ripasX, mourao };
}'''
    partes='''function partes(T) {
  const D = derivar(T);
  const h = T.ripa_meia, k = T.ripa_arredonda, top = T.ripa_corpo + k;
  const ripa = (x) => [[x - h, 0], [x + h, 0], [x + h, T.ripa_corpo], [x + h / 2, top], [x - h / 2, top], [x - h, T.ripa_corpo]];
  const mourao = (nome, x, cap) => [
    P(nome, 'mourão quadrado de 140 mm com os quatro cantos arredondados, 760 mm de altura', 'extrusao',
      (A) => A.prisma(nome, D.mourao.map(([u, z]) => [u + x, z]), T.mourao_altura, [0, 0, 0], 'branco-quente')),
    P(cap, 'capitel arredondado de seis lados, raio 70 mm e 50 mm, no topo do mourão', 'lathe',
      (A) => A.rev(cap, [[0, 0], [T.capitel_raio, 0], [0, T.capitel_altura]], 6, [x, T.mourao_altura, 0], 'branco-quente')),
  ];
  const trilho = (nome, y) => P(nome, 'trilho plano de 90 por 40 mm entre as faces dos mourões', 'cubo',
    (A) => A.cubo(nome, D.comprimento, T.trilho_alt, T.trilho_esp, [(D.xIni + D.xFim) / 2, y, T.trilho_z], 'branco-quente'));
  return [
    ...mourao('mouraodobradica', D.xEsq, 'capesq'),
    ...mourao('mouraofecho', D.xDir, 'capdir'),
    trilho('trilho1', T.trilho_1_y),
    trilho('trilho2', T.trilho_2_y),
    ...D.ripasX.map((x, i) => P(`ripa${i + 1}`, 'ripa branca de 90 por 40 mm e 640 mm com topo arredondado', 'extrusao',
      (A) => A.ext(`ripa${i + 1}`, ripa(x), T.ripa_z, T.ripa_esp, 'branco-quente'))),
    P('trinco', 'trinco discreto de 60 por 80 por 20 mm, cinza escuro, na frente da ripa do fecho', 'cubo',
      (A) => A.cubo('trinco', T.trinco_larg, T.trinco_alt, T.trinco_esp, [D.ripasX[T.ripa_quantidade - 1], T.trinco_y, T.ripa_z + T.ripa_esp + T.trinco_esp / 2], 'carvao')),
  ];
}'''
    return build('jogo-portao-n3','portão da cerquinha branca (nível 3): dois mourões quadrados com capitel, dois trilhos, três ripas de topo arredondado e trinco discreto. Mesmo encaixe dos outros níveis: mourões em x = +-500 e dobradiça no eixo do mourão esquerdo.',
      tab,der,partes,['branco-quente','carvao'],topo3(),'portão da cerquinha branca de 1000 mm, com dois mourões quadrados, folha de ripas e trinco discreto',810,'portão da cerquinha branca com trinco discreto',STATE.get('jogo-portao-n3',[]))

PECAS={'jogo-cerca-n1':cerca1,'jogo-cerca-n2':cerca2,'jogo-cerca-n3':cerca3,'jogo-cerca-canto-n1':lambda:canto(1),'jogo-cerca-canto-n2':lambda:canto(2),'jogo-cerca-canto-n3':lambda:canto(3),'jogo-portao-n1':portao1,'jogo-portao-n2':portao2,'jogo-portao-n3':portao3}
for n,f in PECAS.items():
    os.makedirs(f'{ROOT}/procedural/pecas/{n}',exist_ok=True)
    open(f'{ROOT}/procedural/pecas/{n}/receita.js','w').write(f())
print('ok')
