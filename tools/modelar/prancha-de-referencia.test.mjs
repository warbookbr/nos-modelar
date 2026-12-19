/* Testes da prancha modelo e foto (régua, região, plano, pedido, montagem no navegador) e da cópia de parte repetida da bancada. */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { ajustarCamera, lerCopia } from './olhar-bancada.mjs';
import {
  PONTOS_DA_ESCALA, comoCLI, disporPrancha, eixosDaVista, escalaDaVista, extensaoNaImagem, fundoDaCaixa, lerPedido, lerRegiao, lerRegua, lerVistas,
  passoDaRegua, porVista, prancharReferencia, caixaDoContornoSvg, caixaDoDesenhoSvg, lerPranchaDesenhada, alinharPelasCoordenadas, prancharDesenhadas,
  larguraDoTextoDesenhado,
  aoReferencialDaPeca, disporContorno, pontoDoContorno, prancharContorno, projetorDaVista, vistaNaPeca,
  TRACEJADO_DO_ENCONTRO, encontrosDoAnel, ladosDaCaixaNoEncontro, ladosEmTexto, trechosDoAnel,
} from './prancha-de-referencia.mjs';

const REPO = resolve(fileURLToPath(new URL('.', import.meta.url)), '../..');
mkdirSync(join(REPO, 'tmp'), { recursive: true });

/* Uma imagem RGBA lisa com um retângulo de outra cor: a extensão esperada é o retângulo. */
function imagem(largura, altura, fundo, caixa, cor) {
  const png = new PNG({ width: largura, height: altura });
  for (let y = 0; y < altura; y++) {
    for (let x = 0; x < largura; x++) {
      const dentro = x >= caixa[0] && x < caixa[2] && y >= caixa[1] && y < caixa[3];
      png.data.set([...(dentro ? cor : fundo), 255], (y * largura + x) * 4);
    }
  }
  return png;
}

describe('régua, região e vistas', () => {
  it('lê a régua por comprimento e por dois pontos', () => {
    expect(lerRegua('649=670')).toMatchObject({ px: 649, mm: 670 });
    const r = lerRegua('1162,738,1811,738=670');
    expect(r.px).toBe(649);
    expect(r.pxPorMm).toBeCloseTo(649 / 670, 9);
    expect(lerRegua('0,0,30,40=10').px).toBe(50);
  });
  it('recusa régua sem mm, com mm nulo ou com três números, dizendo a forma', () => {
    expect(() => lerRegua('649')).toThrow(/<px>=<mm>/);
    expect(() => lerRegua('649=0')).toThrow(/maior que zero/);
    expect(() => lerRegua('1,2,3=10')).toThrow(/3 número/);
    expect(() => lerRegua('5,5,5,5=10')).toThrow(/px precisa ser maior/);
  });
  it('lê a região em qualquer ordem de cantos, e auto como nula', () => {
    expect(lerRegiao('870,240,560,110')).toEqual([560, 110, 870, 240]);
    expect(lerRegiao('auto')).toBeNull();
    expect(() => lerRegiao('1,2,3')).toThrow(/x0,y0,x1,y1/);
    expect(() => lerRegiao('10,10,11,40')).toThrow(/2 px/);
  });
  it('dá um valor por vista, ou o mesmo a todas, e recusa contagem diferente', () => {
    expect(porVista('a.jpg', ['direita', 'frontal'], 'foto')).toEqual(['a.jpg', 'a.jpg']);
    expect(porVista('a.jpg;b.webp', ['direita', 'frontal'], 'foto')).toEqual(['a.jpg', 'b.webp']);
    expect(() => porVista('a;b;c', ['direita', 'frontal'], 'foto')).toThrow(/3 valores.*2/);
  });
  it('aceita só vistas ortográficas de eixo', () => {
    expect(lerVistas('direita,frontal')).toEqual(['direita', 'frontal']);
    expect(() => lerVistas('isometrica')).toThrow(/ortográfica de eixo/);
    expect(() => lerVistas('direita,direita')).toThrow(/repete/);
  });
});

describe('escala do modelo pela projeção da bancada', () => {
  it('é o comprimento projetado dos eixos do plano, na largura da imagem gravada', () => {
    /* a vista direita do selim, como a bancada devolveu em 2026-11-16: x some, y e z projetam 236,35 px por 100 mm no quadro de 1280 */
    const projecao = { pixels: [[195.92, 2557.93], [195.92, 2557.93], [195.92, 2321.57], [-40.43, 2557.93]], quadro: [1280, 720] };
    expect(escalaDaVista(projecao, 1280)).toBeCloseTo(2.3636, 3);
    expect(escalaDaVista(projecao, 1920)).toBeCloseTo(2.3636 * 1.5, 3);
  });
  it('recusa a vista em que os eixos não projetam dois iguais e um nulo', () => {
    const iso = { pixels: [[0, 0], [70, 40], [0, -80], [-70, 40]], quadro: [1280, 720] };
    expect(() => escalaDaVista(iso, 1280)).toThrow(/não é ortográfica de eixo/);
  });
  it('projeta a origem e 100 mm em cada eixo', () => {
    expect(PONTOS_DA_ESCALA).toEqual([[0, 0, 0], [100, 0, 0], [0, 100, 0], [0, 0, 100]]);
  });
});

describe('fundo e extensão', () => {
  it('acham o retângulo sobre o fundo liso, dentro da caixa pedida', () => {
    const png = imagem(40, 30, [240, 240, 238], [10, 5, 25, 20], [20, 20, 20]);
    expect(fundoDaCaixa(png.data, 40, [0, 0, 40, 30])).toEqual([240, 240, 238]);
    expect(extensaoNaImagem(png.data, 40, [0, 0, 40, 30], [240, 240, 238], 24)).toEqual([10, 5, 25, 20]);
    expect(extensaoNaImagem(png.data, 40, [0, 0, 15, 30], [240, 240, 238], 24)).toEqual([10, 5, 15, 20]);
    expect(extensaoNaImagem(png.data, 40, [30, 0, 40, 30], [240, 240, 238], 24)).toBeNull();
  });
});

describe('o plano da prancha', () => {
  const linha = (espelhar = false) => ({
    vista: 'direita',
    modelo: { largura: 1000, altura: 500, extensao: [100, 100, 400, 200], pxPorMm: 2 },
    foto: { nome: 'f.jpg', largura: 800, altura: 600, regiao: null, extensao: [50, 60, 200, 110], pxPorMm: 1, espelhar, regua: { px: 100, mm: 100 } },
  });
  it('põe as duas metades na mesma escala e relata as extensões em mm', () => {
    const p = disporPrancha({ titulo: 't', linhas: [linha()] });
    expect(p.linhas[0].modelo.extensaoMm).toEqual([150, 50]);
    expect(p.linhas[0].foto.extensaoMm).toEqual([150, 50]);
    const imagens = p.operacoes.filter((o) => o.tipo === 'imagem');
    /* o mesmo tamanho em mm sai com o mesmo tamanho em px: as duas extensões têm 150 por 50 mm, e os recortes têm a mesma folga */
    expect(imagens[0].destino[2]).toBe(imagens[1].destino[2]);
    expect(imagens[0].destino[3]).toBe(imagens[1].destino[3]);
    expect(imagens[0].destino[3]).toBeLessThanOrEqual(460);
  });
  it('espelha só a foto pedida, e sobreposto alinha pelo centro das extensões', () => {
    const p = disporPrancha({ titulo: 't', linhas: [linha(true)], disposicao: 'sobreposto' });
    const [foto, modelo] = p.operacoes.filter((o) => o.tipo === 'imagem');
    expect(foto.espelhar).toBe(true);
    expect(modelo.alfa).toBeLessThan(1);
    const centro = (d) => [d[0] + d[2] / 2, d[1] + d[3] / 2];
    expect(Math.abs(centro(foto.destino)[0] - centro(modelo.destino)[0])).toBeLessThanOrEqual(1);
  });
  it('recusa a disposição que não existe e a vista sem a parte', () => {
    expect(() => disporPrancha({ titulo: 't', linhas: [linha()], disposicao: 'grade' })).toThrow(/lado ou sobreposto/);
    const vazia = linha();
    vazia.modelo.extensao = null;
    expect(() => disporPrancha({ titulo: 't', linhas: [vazia] })).toThrow(/só com fundo/);
  });
  it('escolhe o passo da régua na série 1-2-5', () => {
    expect(passoDaRegua(3.43)).toBe(10);
    expect(passoDaRegua(1.73)).toBe(20);
    expect(passoDaRegua(0.2)).toBe(200);
  });
});

describe('o pedido', () => {
  it('confere o pedido antes de abrir a bancada e recusa saída fora do repositório', () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-'));
    try {
      const foto = join(pasta, 'f.png');
      writeFileSync(foto, PNG.sync.write(imagem(4, 4, [255, 255, 255], [0, 0, 0, 0], [0, 0, 0])));
      expect(() => lerPedido({ peca: 'x', foto, regua: '10=10', saida: '../fora.png' })).toThrow(/fora do repositório/);
      expect(() => lerPedido({ peca: 'x', foto, regua: '10=10', espelhar: 'frontal' })).toThrow(/não está em --vistas/);
      expect(() => lerPedido({ peca: 'x', foto })).toThrow(/falta --regua/);
      expect(lerPedido({ peca: 'x', foto, regua: '10=10', parte: 'selim' }).arquivo).toMatch(/tools\/bancadas\/out\/prancha-x-selim-direita\.png$/);
      const comCopia = lerPedido({ peca: 'x', foto, regua: '10=10', parte: 'pedais', copia: 'x-,z+' });
      expect(comCopia.copia).toBe('x-,z+');
      expect(comCopia.arquivo).toMatch(/prancha-x-pedais-copia-xmenos-zmais-direita\.png$/);
      expect(() => lerPedido({ peca: 'x', foto, regua: '10=10', copia: 'x-' })).toThrow(/--parte/);
      expect(() => lerPedido({ peca: 'x', foto, regua: '10=10', parte: 'pedais', copia: 'esquerdo' })).toThrow(/x\+, x-/);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });
  it('responde a --ajuda e recusa opção desconhecida', async () => {
    expect((await comoCLI(['--ajuda'])).stdout).toMatch(/--regua=<px>=<mm>/);
    const r = await comoCLI(['x', '--escala=2']);
    expect(r.codigo).not.toBe(0);
    expect(r.stderr).toMatch(/escala/);
  });
});

describe('a prancha montada no navegador', () => {
  it('mede a extensão na página e grava o PNG e o JSON, com a captura da bancada simulada', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-'));
    try {
      const foto = join(pasta, 'foto.png');
      /* foto: 300 por 100 mm a 1 px/mm, um retângulo de 150 por 50 mm */
      writeFileSync(foto, PNG.sync.write(imagem(300, 100, [255, 255, 255], [40, 30, 190, 80], [30, 30, 30])));
      /* modelo: o mesmo retângulo a 2 px/mm, sobre o fundo da bancada */
      const modelo = PNG.sync.write(imagem(640, 360, [241, 243, 242], [100, 80, 400, 180], [20, 20, 20]));
      const olhar = async (pedido) => {
        expect(pedido).toMatchObject({ projecao: 'ortografica', capturarEmMemoria: true, selecionadas: ['bloco'], modo: 'isolar', focar: true, copia: 'x-' });
        return {
          ok: true,
          resultado: {
            vistas: [{ projecaoMm: { pixels: [[0, 0], [0, 0], [0, -200], [-200, 0]], quadro: [640, 360] }, copia: { caixaMm: [[-1, 0, 0], [0, 1, 1]] } }],
            capturas: [{ nome: 'direita', largura: 640, altura: 360, dados: modelo }],
          },
        };
      };
      const saida = join(pasta, 'p.png');
      const r = await prancharReferencia({ peca: 'teste', foto, regua: '0,0,100,0=100', parte: 'bloco', copia: 'x-', saida }, { olhar });
      const lido = JSON.parse(readFileSync(r.json, 'utf8'));
      expect(lido.linhas[0].modelo.extensaoMm).toEqual([150, 50]);
      expect(lido.linhas[0].foto.extensaoMm).toEqual([150, 50]);
      expect(lido).toMatchObject({ copia: 'x-', caixaDaCopiaMm: [[-1, 0, 0], [0, 1, 1]] });
      const png = PNG.sync.read(readFileSync(saida));
      expect(png.width).toBe(lido.largura);
      expect(png.height).toBe(lido.altura);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 60_000);
});

/* PARA ONDE CADA EIXO CAI NA IMAGEM (fatia 7 do plano). A forma é assimétrica: um corpo de 150 por 50 mm com o nariz de 30 por 20 mm na
   frente, em +z. A projeção é a da vista direita da bancada (olho em +x, y para cima): +z vai para a esquerda da imagem, e o nariz com
   ela. A frase de lado da prancha tem de deixar ver isso sem abrir a imagem. */
describe('os eixos do modelo na prancha', () => {
  /* a origem no centro do quadro de 640 por 360, a 2 px/mm: 100 mm em +y sobem 200 px e 100 mm em +z vão 200 px para a esquerda */
  const DIREITA = { pixels: [[320, 180], [320, 180], [320, -20], [120, 180]], quadro: [640, 360] };

  it('a frase da vista direita diz que +z, a frente da forma, fica à esquerda, e confere com a projeção da câmera', () => {
    const eixos = eixosDaVista('direita', DIREITA);
    expect(eixos.frase).toBe('olha de +x; +y fica em cima, +z fica à esquerda');
    expect(eixos.medidos).toEqual({ '+x': null, '+y': 'fica em cima', '+z': 'fica à esquerda' });
    /* a mesma forma vista da esquerda tem a frente à direita */
    expect(eixosDaVista('esquerda', { ...DIREITA, pixels: [[320, 180], [320, 180], [320, -20], [520, 180]] }).frase).toBe('olha de -x; +y fica em cima, +z fica à direita');
  });

  it('recusa a captura que não projeta como a frase diz, em vez de escrever o lado errado na prancha', () => {
    const espelhada = { ...DIREITA, pixels: [[320, 180], [320, 180], [320, -20], [520, 180]] };
    expect(() => eixosDaVista('direita', espelhada)).toThrow(/não projeta como a frase de lado diz.*\+z fica à direita na captura/);
  });

  it('a prancha e o JSON levam a frase, e o nariz da forma está do lado que ela diz', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-eixos-'));
    try {
      /* o modelo: corpo de z = -75 a +75 mm e y = 0 a 50 mm; o nariz de z = +75 a +105 mm e y = 15 a 35 mm, pelo projetor da vista */
      const projetar = projetorDaVista(DIREITA, 640);
      const caixaPx = (z0, z1, y0, y1) => { const a = projetar([0, y1, z1]); const b = projetar([0, y0, z0]); return [Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1])]; };
      const corpo = caixaPx(-75, 75, 0, 50);
      const nariz = caixaPx(75, 105, 15, 35);
      const png = imagem(640, 360, [241, 243, 242], corpo, [20, 20, 20]);
      for (let y = nariz[1]; y < nariz[3]; y++) for (let x = nariz[0]; x < nariz[2]; x++) png.data.set([20, 20, 20, 255], (y * 640 + x) * 4);
      const foto = join(pasta, 'foto.png');
      writeFileSync(foto, PNG.sync.write(imagem(300, 100, [255, 255, 255], [40, 30, 190, 80], [30, 30, 30])));
      const olhar = async () => ({ ok: true, resultado: { vistas: [{ projecaoMm: DIREITA }], capturas: [{ nome: 'direita', largura: 640, altura: 360, dados: PNG.sync.write(png) }] } });
      const r = await prancharReferencia({ peca: 'teste', foto, regua: '100=100', saida: join(pasta, 'p.png') }, { olhar });
      const lido = JSON.parse(readFileSync(r.json, 'utf8'));
      expect(lido.linhas[0].modelo.eixos.frase).toContain('+z fica à esquerda');
      /* o nariz, a frente em +z, está à esquerda do corpo na imagem, e a extensão do modelo começa nele */
      expect(nariz[2]).toBeLessThanOrEqual(corpo[0]);
      expect(lido.linhas[0].modelo.extensaoPx[0]).toBe(nariz[0]);
      expect(lido.linhas[0].modelo.extensaoMm).toEqual([180, 50]);
      const plano = disporPrancha({ titulo: 't', linhas: [{ vista: 'direita', modelo: { largura: 640, altura: 360, extensao: lido.linhas[0].modelo.extensaoPx, pxPorMm: 2, eixos: lido.linhas[0].modelo.eixos }, foto: { nome: 'f', largura: 300, altura: 100, regiao: null, extensao: [40, 30, 190, 80], pxPorMm: 1, espelhar: false, regua: { px: 100, mm: 100 } } }] });
      expect(plano.operacoes.find((o) => o.eixos)?.texto).toBe('eixos do modelo: olha de +x; +y fica em cima, +z fica à esquerda');
      const cli = await comoCLI(['teste', `--foto=${foto}`, '--regua=100=100', `--saida=${join(pasta, 'q.png')}`], { olhar, logger: () => {} });
      expect(cli.stdout).toContain('eixos do modelo: olha de +x; +y fica em cima, +z fica à esquerda');
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 60_000);
});

/* A cópia de uma parte repetida (fatia 4 do plano): `--copia` da bancada, pela função que roda na página, sobre uma cena three.js de
   verdade em Node. Duas cópias de um bloco de 40 por 20 por 10 mm, em x = -100 e x = +100 mm, como os dois pedais. */
describe('a cópia de uma parte repetida na bancada', () => {
  afterEach(() => { delete globalThis.window; });
  const montar = () => {
    const scene = new THREE.Scene();
    const raiz = new THREE.Group();
    for (const x of [-0.1, 0.1]) {
      const malha = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.01), new THREE.MeshBasicMaterial());
      malha.position.set(x, 0.3, 0);
      malha.userData.faces = [];
      raiz.add(malha);
    }
    scene.add(raiz);
    const camera = new THREE.OrthographicCamera(-1.6, 1.6, 0.9, -0.9, 0.01, 100);
    camera.position.set(0, 0.3, 5);
    const target = new THREE.Vector3(0, 0.3, 0);
    camera.lookAt(target);
    const renderer = { clippingPlanes: [], domElement: { clientWidth: 1600, clientHeight: 900 } };
    globalThis.window = { __mecanificaBancada: { ambiente: () => ({ camera, scene, renderer, controls: { target, update() {}, minDistance: 0, maxDistance: 100 } }) } };
    return { camera, renderer, raiz };
  };

  it('lê um lado por eixo e recusa o que não é eixo e sinal, ou eixo repetido', () => {
    expect(lerCopia('x-')).toEqual([{ eixo: 'x', sinal: -1 }]);
    expect(lerCopia('x+, z-')).toEqual([{ eixo: 'x', sinal: 1 }, { eixo: 'z', sinal: -1 }]);
    expect(lerCopia(null)).toBeNull();
    expect(() => lerCopia('esquerdo')).toThrow(/x\+, x-/);
    expect(() => lerCopia('x+,x-')).toThrow(/repete eixo/);
  });

  it('desenha só a cópia do lado pedido e enquadra a câmera nela', () => {
    const { camera, renderer } = montar();
    const feito = ajustarCamera({ copia: lerCopia('x-'), enquadrar: true });
    expect(feito.erro).toBeUndefined();
    expect(feito.copia).toMatchObject({ lados: 'x-', centroMm: [0, 300, 0], caixaMm: [[-120, 290, -5], [-80, 310, 5]], vertices: 24, verticesAVista: 48 });
    /* o plano deixa de fora a cópia de x positivo (distância negativa) e mantém a de x negativo */
    const [plano] = renderer.clippingPlanes;
    const distancia = (x) => plano.normal.dot(new THREE.Vector3(x, 0.3, 0)) + plano.constant;
    expect(distancia(-0.1)).toBeGreaterThan(0);
    expect(distancia(0.1)).toBeLessThan(0);
    /* a cópia ocupa 92 % do quadro na largura e fica no centro dele */
    expect(feito.enquadrou.largura).toBeCloseTo(0.92, 2);
    const centro = new THREE.Vector3(-0.1, 0.3, 0).project(camera);
    expect(Math.abs(centro.x)).toBeLessThan(1e-6);
    expect(Math.abs(centro.y)).toBeLessThan(1e-6);
  });

  it('recusa quando não há geometria à vista para separar', () => {
    const { raiz } = montar();
    raiz.children.forEach((m) => { m.visible = false; });
    expect(ajustarCamera({ copia: lerCopia('x-'), enquadrar: true }).erro).toMatch(/geometria visível/);
  });
});

/* O contorno medido sobre o modelo (fatia 5): os pontos do contorno postos no quadro da vista pela projeção da câmera. */
describe('o contorno medido sobre a vista do modelo', () => {
  it('põe o (h, v) de cada vista no referencial, com o eixo do olho em zero', () => {
    expect(pontoDoContorno('frontal', [10, 20])).toEqual([10, 20, 0]);
    expect(pontoDoContorno('lateral', [10, 20])).toEqual([0, 20, 10]);
    expect(pontoDoContorno('superior', [10, 20])).toEqual([10, 0, -20]);
    expect(() => pontoDoContorno('isometrica', [0, 0])).toThrow(/frontal, lateral, superior/);
  });
  it('leva o ponto do mundo da montagem à peça pela inversa da pose, e gira o olho com ela', () => {
    const pose = { rotacao: [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], deslocamento: [0.1, 0.2, 0] };
    /* o ponto (0, 0, 1) da peça vai a (1, 0, 0) girado, e a (101, 200, 0) mm no mundo */
    const p = aoReferencialDaPeca([101, 200, 0], pose);
    expect(p.map((c) => Math.round(c * 1e9) / 1e9)).toEqual([0, 0, 1]);
    expect(aoReferencialDaPeca([1, 2, 3], null)).toEqual([1, 2, 3]);
    expect(vistaNaPeca('frontal', pose)).toBe('esquerda');
    expect(vistaNaPeca('frontal', null)).toBe('frontal');
    expect(vistaNaPeca('frontal', { rotacao: [[0.6, 0, 0.8], [0, 1, 0], [-0.8, 0, 0.6]] })).toBeNull();
  });
  it('projeta pela afim dos quatro pontos da escala, na largura da imagem gravada', () => {
    const projetar = projetorDaVista({ pixels: [[320, 280], [520, 280], [320, 80], [320, 280]], quadro: [640, 360] }, 1280);
    expect(projetar([0, 0, 0])).toEqual([640, 560]);
    expect(projetar([50, 100, 7])).toEqual([840, 160]);
  });
  it('o painel cobre o contorno que passa do quadro, e a legenda mede extensão e canto em mm', () => {
    const plano = disporContorno({
      titulo: 't',
      linhas: [{ vista: 'frontal', rotulo: 'r', modelo: { largura: 640, altura: 360, extensao: [220, 80, 420, 280], pxPorMm: 2 }, aneis: [{ nome: 'silhueta', pontosPx: [[[200, 60], [700, 60], [700, 280], [200, 280]]] }] }],
    });
    expect(plano.linhas[0].contornos[0]).toMatchObject({ nome: 'silhueta', extensaoMm: [250, 110], cantoMenosModeloMm: [-10, 0] });
    expect(plano.linhas[0].modelo.extensaoMm).toEqual([100, 100]);
    const caminho = plano.operacoes.find((o) => o.tipo === 'caminho');
    const painel = caminho.recorte;
    for (const [x, y] of caminho.pontos) {
      expect(x).toBeGreaterThanOrEqual(painel[0]);
      expect(x).toBeLessThanOrEqual(painel[0] + painel[2]);
      expect(y).toBeGreaterThanOrEqual(painel[1]);
      expect(y).toBeLessThanOrEqual(painel[1] + painel[3]);
    }
    /* a imagem só ocupa a parte do painel que ela cobre: o contorno vai além da borda direita dela */
    const imagem = plano.operacoes.find((o) => o.tipo === 'imagem');
    expect(imagem.recorte[0] + imagem.recorte[2]).toBe(640);
    expect(imagem.destino[2]).toBeLessThan(caminho.recorte[2]);
  });
  it('desenha no navegador a linha onde o referencial a põe, com a captura da bancada simulada', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'contorno-'));
    try {
      /* a vista frontal a 2 px/mm: a origem em (320, 280) e um bloco de x -50 a 50 e y 0 a 100 mm */
      const modelo = PNG.sync.write(imagem(640, 360, [241, 243, 242], [220, 80, 420, 280], [20, 20, 20]));
      const olhar = async (pedido) => {
        expect(pedido).toMatchObject({ vistas: ['frontal'], projecao: 'ortografica', capturarEmMemoria: true, enquadrar: true });
        return { ok: true, resultado: { vistas: [{ projecaoMm: { pixels: [[320, 280], [520, 280], [320, 80], [320, 280]], quadro: [640, 360] } }], capturas: [{ nome: 'frontal', largura: 640, altura: 360, dados: modelo }] } };
      };
      const quadrado = [[-50, 0, 0], [50, 0, 0], [50, 100, 0], [-50, 100, 0]];
      const arquivo = join(pasta, 'contorno.png');
      /* o lado de baixo do quadrado é encontro com outra região: a marca segue da entrada à prancha e ao JSON das medidas */
      const encontros = [[{ encontro: true, vizinha: 'cintura' }, ...[1, 2, 3].map(() => ({ encontro: false, vizinha: null }))]];
      const r = await prancharContorno({ peca: 'teste', arquivo, contornos: [{ vista: 'frontal', rotulo: 'o contorno frontal', aneis: [{ nome: 'ombro', pontosMm: [quadrado], encontros }] }] }, { olhar });
      const lido = JSON.parse(readFileSync(r.json, 'utf8'));
      expect(lido.linhas[0].contornos[0]).toMatchObject({ extensaoMm: [100, 100], cantoMenosModeloMm: [0, 0], encontro: { vizinhas: ['cintura'], comprimentoMm: 100, ladosDaCaixa: ['de baixo'] } });
      const png = PNG.sync.read(readFileSync(arquivo));
      expect([png.width, png.height]).toEqual([lido.largura, lido.altura]);
      /* a linha vermelha existe e cai sobre a borda do bloco */
      let vermelhos = 0;
      for (let k = 0; k < png.data.length; k += 4) if (png.data[k] > 180 && png.data[k + 1] < 90 && png.data[k + 2] < 70) vermelhos += 1;
      expect(vermelhos).toBeGreaterThan(400);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 60_000);
});

/* O trecho de encontro: a região que divide fronteira com outra região do mapa não tem borda ali, e o crítico do ombro do braço robótico
   leu o pé dele, tapado pelo anel da cintura, como 33 mm acima do modelo. Um objeto 200 x 200 mm partido em cima e embaixo a y = 100. */
describe('o trecho do contorno que é encontro com outra região', () => {
  const silhueta = [[[-100, 0], [100, 0], [100, 200], [-100, 200]]];
  const cima = [[-100, 100], [100, 100], [100, 200], [-100, 200]];
  const baixo = [[[-100, 0], [100, 0], [100, 100], [-100, 100]]];

  it('classifica cada lado: o que encosta na outra região é encontro, com o nome dela, e o resto é silhueta', () => {
    const lados = encontrosDoAnel(cima, { silhueta, vizinhas: { baixo }, folgaMm: 4.7 });
    expect(lados).toEqual([{ encontro: true, vizinha: 'baixo' }, { encontro: false, vizinha: null }, { encontro: false, vizinha: null }, { encontro: false, vizinha: null }]);
    /* longe de toda região, o lado interno ainda é encontro, com o resto do objeto */
    expect(encontrosDoAnel(cima, { silhueta, vizinhas: {}, folgaMm: 4.7 })[0]).toEqual({ encontro: true, vizinha: null });
    /* a 2 mm da silhueta, dentro da folga, o lado conta como silhueta */
    expect(encontrosDoAnel([[-98, 100], [98, 100], [98, 198], [-98, 198]], { silhueta, vizinhas: { baixo }, folgaMm: 4.7 }).map((l) => l.encontro)).toEqual([true, false, false, false]);
  });

  it('parte o anel em trechos abertos pela classe, sem partir um trecho na volta', () => {
    const pontos = [[0, 0], [1, 0], [2, 0], [2, 1], [0, 1]];
    const e = (encontro) => ({ encontro, vizinha: null });
    const trechos = trechosDoAnel(pontos, [e(false), e(true), e(true), e(false), e(false)]);
    expect(trechos).toEqual([
      { encontro: true, fechado: false, pontos: [[1, 0], [2, 0], [2, 1]] },
      { encontro: false, fechado: false, pontos: [[2, 1], [0, 1], [0, 0], [1, 0]] },
    ]);
    expect(trechosDoAnel(pontos, null)).toEqual([{ encontro: false, fechado: true, pontos }]);
    expect(trechosDoAnel(pontos, pontos.map(() => e(true)))[0]).toMatchObject({ encontro: true, fechado: true });
  });

  it('diz que lado da caixa cai no encontro, pelo comprimento junto da borda', () => {
    const lados = encontrosDoAnel(cima, { silhueta, vizinhas: { baixo }, folgaMm: 4.7 });
    /* em px com y para baixo, o lado de baixo do anel (v = 100) é o de y maior */
    const px = cima.map(([h, v]) => [h, 200 - v]);
    expect(ladosDaCaixaNoEncontro([{ pontos: px, lados }], [-100, 0, 100, 100], 3)).toEqual(['de baixo']);
    expect(ladosDaCaixaNoEncontro([{ pontos: px, lados: null }], [-100, 0, 100, 100], 3)).toEqual([]);
    expect(ladosEmTexto(['de baixo'])).toBe('o lado de baixo da caixa cai no encontro e não mede a peça');
    expect(ladosEmTexto(['esquerdo', 'de baixo'])).toBe('os lados esquerdo e de baixo da caixa caem no encontro e não medem a peça');
  });

  it('a prancha desenha o encontro tracejado e a legenda diz com quem ele é e que lado não mede', () => {
    const lados = encontrosDoAnel(cima, { silhueta, vizinhas: { baixo }, folgaMm: 4.7 });
    const pontosPx = [cima.map(([h, v]) => [320 + 2 * h, 280 - 2 * v])];
    const plano = disporContorno({
      titulo: 't',
      linhas: [{ vista: 'frontal', rotulo: 'r', modelo: { largura: 640, altura: 360, extensao: [120, 80, 520, 280], pxPorMm: 2 }, aneis: [{ nome: 'cima', pontosPx, encontros: [lados] }] }],
    });
    const caminhos = plano.operacoes.filter((o) => o.tipo === 'caminho');
    expect(caminhos.map((c) => [Boolean(c.encontro), c.fechado, c.tracejado ?? null])).toEqual([[true, false, TRACEJADO_DO_ENCONTRO], [false, false, null]]);
    /* o trecho tracejado é o lado de v = 100 mm, a y = 80 px da imagem */
    expect(caminhos[0].pontos.length).toBe(2);
    expect(plano.linhas[0].contornos[0].encontro).toEqual({ vizinhas: ['baixo'], comprimentoMm: 200, ladosDaCaixa: ['de baixo'] });
    const textos = plano.operacoes.filter((o) => o.tipo === 'texto').map((o) => o.texto);
    expect(textos).toContain('  tracejado: 200 mm de encontro com baixo, não é borda da peça; o lado de baixo da caixa cai no encontro e não mede a peça');
    expect(textos.some((t) => t.includes('o trecho tracejado é encontro'))).toBe(true);
  });
});

describe('a prancha desenhada em mm (SVG)', () => {
  const FIXTURE = join(REPO, 'tools/fixtures/comparar-com-prancha/referencias/lateral.prancha.svg');

  it('a escala sai da caixa do contorno em px e da caixa em mm do relatório, e a régua e a região são do raster ampliado', () => {
    const r = lerPranchaDesenhada(FIXTURE);
    expect(r.vista).toBe('esquerda');
    expect(r.pxPorMm).toBeCloseTo(1.5, 9);
    expect(r.regua).toBe('600=400');
    expect(r.regiao.split(',').map(Number).every((n) => n >= 0)).toBe(true);
    expect(r.svg).toContain('width="900" height="660"');
    expect(r.svg).toContain('display: none');
    expect(r.larguraMm).toBe(400);
    expect(r.alturaMm).toBe(300);
  });

  it('recusa o relatório que não é da mesma rodada do desenho, dizendo as duas escalas', () => {
    const ler = (c) => (c.endsWith('.json') ? JSON.stringify({ relatorio: { porVista: { lateral: { caixa: { xMin: -200, xMax: 200, yMin: 0, yMax: 200 } } } } }) : readFileSync(c, 'utf8'));
    expect(() => lerPranchaDesenhada(FIXTURE, { ler })).toThrow(/não são da mesma rodada/);
  });

  it('girar 90 graus no sentido horário troca largura e altura, leva o contorno para o canto certo e muda a escala em mm só pela troca', () => {
    const r = lerPranchaDesenhada(FIXTURE, { girar: 90 });
    expect(r.larguraMm).toBe(300);
    expect(r.alturaMm).toBe(400);
    expect(r.pxPorMm).toBeCloseTo(1.5, 9);
    expect(r.regua).toBe('450=300');
    expect(r.svg).toContain('viewBox="0 0 220 300"');
    expect(r.svg).toContain('width="660" height="900"');
    expect(r.svg).toContain('matrix(0 1 -1 0 220 0)');
    expect(() => lerPranchaDesenhada(FIXTURE, { girar: 45 })).toThrow(/múltiplos de 90/);
  });

  it('recusa a prancha sem relatório ao lado e o nome que não diz o lado', () => {
    expect(() => lerPranchaDesenhada(FIXTURE, { existe: () => false })).toThrow(/falta lateral\.prancha\.relatorio\.json/);
    expect(() => lerPranchaDesenhada('/x/qualquer.prancha.svg')).toThrow(/<lado>\.prancha\.svg/);
  });

  it('lê a caixa do contorno e recusa o caminho com comando que ela não cobre', () => {
    expect(caixaDoContornoSvg('<path class="contorno" d="M 1 2 L 11 2 L 11 7 Z"/><path class="outra" d="M 500 500 L 600 600"/>')).toEqual([1, 2, 11, 7]);
    expect(() => caixaDoContornoSvg('<path class="contorno" d="M 1 2 C 3 4 5 6 7 8"/>')).toThrow(/além de M, L e Z/);
    expect(() => caixaDoContornoSvg('<path class="x" d="M 1 2"/>')).toThrow(/nenhum <path class="contorno">/);
  });
});

describe('a prancha desenhada alinhada pelas coordenadas em mm', () => {
  const FIXTURE = join(REPO, 'tools/fixtures/comparar-com-prancha/referencias/lateral.prancha.svg');

  it('a origem e a caixa do desenho, na imagem girada, saem do relatório: h para a direita e v para cima', () => {
    const r = lerPranchaDesenhada(FIXTURE);
    expect(r.caixaImagemMm).toEqual([-200, 0, 200, 300]);
    /* o contorno vai de x 50 a 250 e de y 30 a 180 px, ampliado 3 vezes; a origem em mm cai a 200 mm * 1,5 px/mm do lado esquerdo e 0 mm da base */
    expect(r.origemPx).toEqual([50 * 3 + 200 * 1.5, 180 * 3]);
    const g = lerPranchaDesenhada(FIXTURE, { girar: 90 });
    expect(g.caixaImagemMm).toEqual([0, -200, 300, 200]);
  });

  const desenho = { caixaMm: [-200, 0, 200, 300], pxPorMm: 1.5, origemPx: [450, 540], largura: 900, altura: 660 };

  it('recorta o desenho pela caixa do modelo com 10% de margem, em px do desenho', () => {
    /* o modelo ocupa h -200 a 0 e v 0 a 300 mm: a origem dele em (400, 400) px a 2 px/mm */
    const a = alinharPelasCoordenadas({ modelo: { origemPx: [400, 700], extensao: [0, 100, 400, 700], pxPorMm: 2 }, desenho });
    expect(a.ok).toBe(true);
    expect(a.caixaMm).toEqual([-230, -30, 30, 330]);
    expect(a.regiao).toEqual([Math.round(450 - 230 * 1.5), Math.round(540 - 330 * 1.5), Math.round(450 + 30 * 1.5), Math.round(540 + 30 * 1.5)]);
  });

  it('recusa, dizendo por quê, o modelo que não cabe na caixa do desenho ou a bancada sem origem', () => {
    const fora = alinharPelasCoordenadas({ modelo: { origemPx: [0, 700], extensao: [0, 100, 1400, 700], pxPorMm: 2 }, desenho });
    expect(fora.ok).toBe(false);
    expect(fora.motivo).toMatch(/o modelo passa da caixa do desenho/);
    expect(alinharPelasCoordenadas({ modelo: { origemPx: undefined, extensao: [0, 0, 1, 1], pxPorMm: 1 }, desenho }).motivo).toMatch(/não deu a origem/);
  });

  it('sobreposto, as duas imagens coincidem na origem em mm e não no centro das extensões', () => {
    const linha = {
      vista: 'esquerda', alinhamento: { tipo: 'coordenadas' },
      modelo: { largura: 1000, altura: 500, extensao: [100, 100, 300, 200], pxPorMm: 1, origemPx: [100, 200] },
      foto: { nome: 'f.svg', largura: 900, altura: 600, regiao: [400, 100, 800, 400], extensao: [450, 150, 750, 350], pxPorMm: 1, espelhar: false, regua: { px: 100, mm: 100 }, origemPx: [500, 300] },
    };
    const p = disporPrancha({ titulo: 't', linhas: [linha], disposicao: 'sobreposto' });
    const [caixaM, caixaF] = p.operacoes.filter((o) => o.tipo === 'retangulo' && o.tracejado).map((o) => o.caixa);
    /* modelo: de 0 a 200 mm à direita da origem; desenho: de -50 a 250 mm: o desenho começa 50 mm antes do modelo */
    expect(Math.abs((caixaM[0] - caixaF[0]) - 50 * p.escala)).toBeLessThanOrEqual(1);
    expect(p.linhas[0].alinhamento).toEqual({ tipo: 'coordenadas' });
    const centrado = disporPrancha({ titulo: 't', linhas: [{ ...linha, alinhamento: { tipo: 'centro', motivo: 'sem origem' } }], disposicao: 'sobreposto' });
    expect(centrado.linhas[0].alinhamento).toEqual({ tipo: 'centro', motivo: 'sem origem' });
    expect(centrado.operacoes.some((o) => o.tipo === 'texto' && /centro das extensões \(sem origem\)/.test(o.texto))).toBe(true);
  });

  it('a imagem é larga o bastante para o título de cada metade, em lado e em sobreposto', () => {
    const nome = `${'longo-'.repeat(40)}.svg`;
    const linha = {
      vista: 'esquerda',
      modelo: { largura: 1000, altura: 500, extensao: [100, 100, 300, 200], pxPorMm: 1 },
      foto: { nome, largura: 900, altura: 600, regiao: null, extensao: [450, 150, 750, 350], pxPorMm: 1, espelhar: false, regua: { px: 100, mm: 100 } },
    };
    for (const disposicao of ['lado', 'sobreposto']) {
      const p = disporPrancha({ titulo: 't', linhas: [linha], disposicao });
      const titulo = p.operacoes.filter((o) => o.tipo === 'texto' && o.texto.includes(nome)).sort((a, b) => b.texto.length - a.texto.length)[0];
      expect(p.largura, disposicao).toBeGreaterThanOrEqual(titulo.em[0] + Math.ceil(titulo.texto.length * titulo.tamanho * 0.56));
    }
  });
});

describe('a prancha desenhada: leitura estrita, cobertura, réguas e uma captura só', () => {
  const FIXTURE = join(REPO, 'tools/fixtures/comparar-com-prancha/referencias/lateral.prancha.svg');
  const REL = FIXTURE.replace(/\.svg$/, '.relatorio.json');
  const lerCom = (troca) => ({ ler: (c) => (c.endsWith('.json') ? readFileSync(REL, 'utf8') : troca(readFileSync(FIXTURE, 'utf8'))), existe: () => true });

  it('recusa viewBox de origem não nula, width diferente do viewBox e contorno em grupo com transformação, mesmo sem girar', () => {
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('viewBox="0 0 300 220"', 'viewBox="-100 0 300 220"')))).toThrow(/origem -100 0/);
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('width="300"', 'width="150"')))).toThrow(/width="150" difere do viewBox \(300\)/);
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('<path class="contorno"', '<g transform="translate(10 0)"><path class="contorno"').replace('</svg>', '</g></svg>')))).toThrow(/há 'transform' em/);
  });

  it('recusa transform em qualquer elemento, inclusive no próprio traço e no style, e width ou height com unidade', () => {
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('<path class="contorno"', '<path transform="translate(9 0)" class="contorno"')))).toThrow(/há 'transform' em/);
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('<path class="contorno"', '<path style="transform: scale(2)" class="contorno"')))).toThrow(/há 'transform' em/);
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('width="300"', 'width="300px"')))).toThrow(/não é só um número em px/);
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('height="220"', 'height="100%"')))).toThrow(/não é só um número em px/);
  });

  it('o transform num rótulo de cota (texto que a rasterização tira) não recusa, e o grupo que o contém e a classe escondida também não', () => {
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('</svg>', '<text class="cotat" transform="rotate(-90 5 5)">1</text><path class="cota" transform="scale(2)" d="M 0 0"/></svg>')))).not.toThrow();
    expect(() => lerPranchaDesenhada(FIXTURE, lerCom((t) => t.replace('</svg>', '<g class="traco" transform="scale(2)"><circle r="2"/></g></svg>')))).toThrow(/há 'transform'/);
  });

  it('as pranchas reais do carro, com o relatório ao lado, se leem sem recusa', () => {
    const pasta = join(REPO, 'procedural/pecas/carro-fastback/referencias');
    for (const [lado, girar] of [['lateral', 0], ['traseira', 0], ['frontal', 0], ['superior', 90]]) {
      const r = lerPranchaDesenhada(join(pasta, `${lado}.prancha.svg`), { girar });
      expect(r.pxPorMm, lado).toBeGreaterThan(0.1);
      expect(r.svg).toContain('display: none');
    }
  });

  it('o relatório que não é JSON é recusa com o nome do arquivo', () => {
    const ler = (c) => (c.endsWith('.json') ? '{ não é json' : readFileSync(FIXTURE, 'utf8'));
    expect(() => lerPranchaDesenhada(FIXTURE, { ler, existe: () => true })).toThrow(/lateral\.prancha\.relatorio\.json não se lê como JSON/);
  });

  it('as duas escalas precisam concordar em 0,5%: 1% de diferença é recusado', () => {
    const ler = (c) => (c.endsWith('.json') ? JSON.stringify({ relatorio: { porVista: { lateral: { caixa: { xMin: -200, xMax: 200, yMin: 0, yMax: 303 } } } } }) : readFileSync(FIXTURE, 'utf8'));
    expect(() => lerPranchaDesenhada(FIXTURE, { ler, existe: () => true })).toThrow(/passam de 0,5% de diferença/);
  });

  it('a vista declarada vale no lugar do nome, e lateral-direita se lê', () => {
    const r = lerPranchaDesenhada('/x/lateral-direita.prancha.svg', { ...lerCom((t) => t), vista: 'direita' });
    expect(r.vista).toBe('direita');
    expect(() => lerPranchaDesenhada('/x/lateral-direita.prancha.svg', lerCom((t) => t))).toThrow(/o nome da prancha desenhada/);
  });

  it('o recorte e o desenho saem sem as linhas de eixo, caráter, corte e marcas', () => {
    expect(lerPranchaDesenhada(FIXTURE).svg).toMatch(/\.eixo, \.carater, \.corte, \.lm \{ display: none \}/);
  });

  it('o modelo que passa da caixa do desenho diz em quantos mm e para que lado', () => {
    const a = alinharPelasCoordenadas({ modelo: { origemPx: [0, 700], extensao: [0, 100, 1400, 700], pxPorMm: 2 }, desenho: { caixaMm: [-200, 0, 200, 300], pxPorMm: 1.5, origemPx: [450, 540], largura: 900, altura: 660 } });
    expect(a.ok).toBe(false);
    expect(a.motivo).toMatch(/o modelo passa da caixa do desenho \(h -200 a 200 e v 0 a 300 mm\): 500 mm à direita/);
  });
});

describe('a prancha desenhada pelo prancharDesenhadas real (Chromium, bancada simulada)', () => {
  const FIXTURE = join(REPO, 'tools/fixtures/comparar-com-prancha/referencias/lateral.prancha.svg');
  /* a vista esquerda: +z à direita, +y em cima; origem em (200, 300) px a 1 px/mm no quadro de 640 por 360 */
  const ESQUERDA = { pixels: [[200, 300], [200, 300], [200, 200], [300, 300]], quadro: [640, 360] };
  /* o modelo: z de -150 a 0 mm e y de 0 a 250 mm, a metade de trás do bloco de 400 por 300 mm do desenho */
  const modelo = (caixa) => PNG.sync.write(imagem(640, 360, [241, 243, 242], caixa, [20, 20, 20]));
  const bancada = (png, projecao = ESQUERDA) => {
    const chamadas = [];
    const olhar = async (pedido) => { chamadas.push(pedido); return { ok: true, resultado: { vistas: [{ projecaoMm: projecao }], capturas: [{ nome: 'esquerda', largura: 640, altura: 360, dados: png }] } }; };
    return { olhar, chamadas };
  };

  it('uma captura dá lado e sobreposta, com a caixa em mm, a cobertura e réguas iguais nas duas metades', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-desenhada-'));
    try {
      const b = bancada(modelo([50, 50, 200, 300]));
      const r = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: FIXTURE, vista: 'esquerda', referencial: true }], saida: join(pasta, 'l.png'), sobreposta: join(pasta, 's.png') }, { olhar: b.olhar });
      expect(b.chamadas).toHaveLength(1);
      const lado = JSON.parse(readFileSync(r.json, 'utf8'));
      const sobre = JSON.parse(readFileSync(r.tambem.json, 'utf8'));
      expect(sobre.disposicao).toBe('sobreposto');
      for (const relato of [lado, sobre]) {
        const a = relato.linhas[0].alinhamento;
        expect(a.tipo).toBe('coordenadas');
        expect(a.caixaMm).toHaveLength(4);
        expect(a.caixaMm.every(Number.isFinite)).toBe(true);
        expect(a.cobertura).toBeGreaterThan(0.95);
      }
      expect(r.lidas[0].alinhamento.caixaMm).toEqual(lado.linhas[0].alinhamento.caixaMm);
      expect(PNG.sync.read(readFileSync(r.tambem.arquivo)).width).toBe(sobre.largura);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 90_000);

  it('sem referencial: true cai no centro, dizendo por quê; com o modelo fora do desenho a cobertura cai', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-desenhada-'));
    try {
      const sem = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: FIXTURE, vista: 'esquerda' }], saida: join(pasta, 'a.png') }, { olhar: bancada(modelo([50, 50, 200, 300])).olhar });
      expect(sem.lidas[0].alinhamento).toMatchObject({ tipo: 'centro' });
      expect(sem.lidas[0].alinhamento.motivo).toMatch(/referencial: true/);
      /* o modelo à direita da origem, com 400 mm de largura: passa da caixa do desenho */
      const fora = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: FIXTURE, vista: 'esquerda', referencial: true }], saida: join(pasta, 'b.png') }, { olhar: bancada(modelo([200, 10, 600, 100])).olhar });
      expect(fora.lidas[0].alinhamento.tipo).toBe('centro');
      expect(fora.lidas[0].alinhamento.motivo).toMatch(/o modelo passa da caixa do desenho/);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 90_000);

  /* um desenho virtual de contorno em L (300 por 220 px a 0,5 px/mm; caixa de 400 por 300 mm): o vão do L fica à direita e embaixo */
  const LETRA_L = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220" width="300" height="220"><rect width="300" height="220" fill="#fbfbfa"/><style>.contorno{fill:none;stroke:#12233b;stroke-width:2}</style>'
    + '<path class="contorno" d="M 50 30 L 250 30 L 250 100 L 150 100 L 150 180 L 50 180 L 50 30"/></svg>';
  const REL_L = JSON.stringify({ relatorio: { porVista: { lateral: { caixa: { xMin: -200, xMax: 200, yMin: 0, yMax: 300 } } } } });
  const virtual = (svg = LETRA_L) => ({ leitura: { ler: (c) => (c.endsWith('.json') ? REL_L : svg), existe: () => true } });
  const L = '/virtual/lateral.prancha.svg';

  it('o modelo no vão do L, do lado errado do desenho, dá cobertura abaixo de 85% no modo de coordenadas; no corpo do L, perto de 100%', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-desenhada-'));
    try {
      /* h de -30 a 100 mm e v de 10 a 100 mm: dentro da caixa do desenho, mas quase todo no vão do L */
      const noVao = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: L, vista: 'esquerda', referencial: true }], saida: join(pasta, 'v.png') }, { olhar: bancada(modelo([170, 200, 300, 290])).olhar, ...virtual() });
      expect(noVao.lidas[0].alinhamento.tipo).toBe('coordenadas');
      expect(noVao.lidas[0].alinhamento.cobertura).toBeLessThan(0.85);
      expect(noVao.lidas[0].alinhamento.cobertura).toBeLessThan(0.5);
      /* h de -190 a -10 mm e v de 10 a 100 mm: na coluna do L */
      const noCorpo = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: L, vista: 'esquerda', referencial: true }], saida: join(pasta, 'c.png') }, { olhar: bancada(modelo([10, 200, 190, 290])).olhar, ...virtual() });
      expect(noCorpo.lidas[0].alinhamento.cobertura).toBeGreaterThan(0.95);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 90_000);

  it('o giro declarado errado leva o modelo para fora da caixa do desenho, e o motivo cita o giro e o lado', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-desenhada-'));
    try {
      const r = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: FIXTURE, vista: 'esquerda', referencial: true, girar: 90 }], saida: join(pasta, 'g.png') }, { olhar: bancada(modelo([50, 50, 200, 300])).olhar });
      expect(r.lidas[0].alinhamento.tipo).toBe('centro');
      expect(r.lidas[0].alinhamento.motivo).toMatch(/o modelo passa da caixa do desenho.*o giro e o lado declarados podem estar errados/);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 90_000);

  it('o contorno aberto diz que não fecha, e não culpa lado nem giro', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-desenhada-'));
    try {
      const aberto = LETRA_L.replace('L 50 30"/>', 'L 50 60"/>');
      const r = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: L, vista: 'esquerda', referencial: true }], saida: join(pasta, 'a.png') }, { olhar: bancada(modelo([10, 200, 190, 290])).olhar, ...virtual(aberto) });
      expect(r.lidas[0].alinhamento.contornoAberto).toBe(true);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 90_000);

  it('referencial: false explícito tem motivo próprio, que não soa como esquecimento', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-desenhada-'));
    try {
      const r = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: FIXTURE, vista: 'esquerda', referencial: false }], saida: join(pasta, 'f.png') }, { olhar: bancada(modelo([50, 50, 200, 300])).olhar });
      expect(r.lidas[0].alinhamento.motivo).toMatch(/declara referencial: false.*de propósito/);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 90_000);

  it('um relatório corrompido recusa só aquela prancha, com o nome do arquivo, e a outra segue', async () => {
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-desenhada-'));
    try {
      const ler = (c) => (c.endsWith('ruim.prancha.relatorio.json') ? '{ isto não é json' : c.endsWith('.json') ? REL_L : LETRA_L);
      const r = await prancharDesenhadas({
        peca: 'teste', pranchas: [{ caminho: '/virtual/ruim.prancha.svg', vista: 'traseira' }, { caminho: L, vista: 'esquerda', referencial: true }], saida: join(pasta, 'j.png'),
      }, { olhar: bancada(modelo([10, 200, 190, 290])).olhar, leitura: { ler, existe: () => true } });
      expect(r.recusadas).toHaveLength(1);
      expect(r.recusadas[0]).toMatch(/^ruim\.prancha\.svg: ruim\.prancha\.relatorio\.json não se lê como JSON/);
      expect(r.recusadas[0].match(/ruim\.prancha\.svg/g)).toHaveLength(1);
      expect(r.vistas).toEqual(['esquerda']);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 90_000);

  it('as réguas das duas metades de lado cobrem os mesmos mm do referencial', () => {
    const linha = {
      vista: 'esquerda', alinhamento: { tipo: 'coordenadas', caixaMm: [-60, -20, 40, 120] },
      modelo: { largura: 640, altura: 360, extensao: [50, 50, 200, 300], pxPorMm: 1, origemPx: [200, 300] },
      foto: { nome: 'f.svg', largura: 900, altura: 600, regiao: null, extensao: [300, 200, 700, 500], pxPorMm: 1.5, espelhar: false, regua: { px: 600, mm: 400 }, origemPx: [450, 540] },
    };
    const p = disporPrancha({ titulo: 't', linhas: [linha] });
    const imagens = p.operacoes.filter((o) => o.tipo === 'imagem');
    /* as duas metades mostram 100 por 140 mm: o mesmo tamanho em px na prancha */
    expect(Math.abs(imagens[0].destino[2] - imagens[1].destino[2])).toBeLessThanOrEqual(1);
    expect(Math.abs(imagens[0].destino[3] - imagens[1].destino[3])).toBeLessThanOrEqual(1);
    const horizontais = p.operacoes.filter((o) => o.tipo === 'texto' && o.alinhar === 'center' && /^-?\d+$/.test(o.texto)).map((o) => Number(o.texto));
    const metade = horizontais.length / 2;
    expect(horizontais.slice(0, metade)).toEqual(horizontais.slice(metade));
    expect(horizontais).toContain(0);
    expect(Math.min(...horizontais)).toBeLessThan(0);
  });
});

/* A folha que desenha além do contorno: a carroceria do carro de base vai de v 225 a 1420 e as rodas descem ao chão, e a caixa tirada
   só do contorno recusava o alinhamento pelas coordenadas, porque o modelo da bancada tem as rodas; a sobreposição saía pelo centro e a
   legenda com o motivo, cortada na borda direita (rodada 2 do carro de base, 2026-12-19). A fixture tem o contorno de v 80 a 300 mm e
   duas rodas de polígono até v 0, uma em caminho e outra em `polygon`, e uma cota abaixo, que não conta. */
describe('a prancha desenhada que desenha além do contorno', () => {
  const FIXTURE = join(REPO, 'tools/fixtures/prancha-com-rodas/lateral.prancha.svg');
  const texto = readFileSync(FIXTURE, 'utf8');

  it('a caixa do desenho cobre as rodas e deixa de fora a cota, o texto e o fundo; o contorno sozinho começa em v 80', () => {
    expect(caixaDoContornoSvg(texto)).toEqual([50, 30, 250, 140]);
    expect(caixaDoDesenhoSvg(texto)).toEqual({ caixa: [50, 30, 250, 180], semLeitura: [] });
    const r = lerPranchaDesenhada(FIXTURE);
    expect(r.caixaImagemMm).toEqual([-200, 80, 200, 300]);
    expect(r.caixaDesenhadaMm).toEqual([-200, 0, 200, 300]);
    /* girada 90 graus: h = y e v = -x */
    expect(lerPranchaDesenhada(FIXTURE, { girar: 90 }).caixaDesenhadaMm).toEqual([0, -200, 300, 200]);
    /* o caminho com curva não se lê, e fica dito */
    expect(caixaDoDesenhoSvg(texto.replace('L 120 160 L 110 180', 'Q 120 160 110 190')).semLeitura).toEqual(['path.roda']);
  });

  it('o modelo com as rodas até o chão se alinha pelas coordenadas com a caixa do desenho, e não com a do contorno', () => {
    const r = lerPranchaDesenhada(FIXTURE);
    /* o modelo: h -150 a 150 e v 0 a 290 mm, a origem em (400, 700) px a 2 px/mm */
    const modelo = { origemPx: [400, 700], extensao: [100, 120, 700, 700], pxPorMm: 2 };
    const desenho = (caixaMm) => ({ caixaMm, pxPorMm: r.pxPorMm, origemPx: r.origemPx, largura: 900, altura: 660 });
    const peloContorno = alinharPelasCoordenadas({ modelo, desenho: desenho(r.caixaImagemMm) });
    expect(peloContorno.ok).toBe(false);
    expect(peloContorno.motivo).toMatch(/80 mm embaixo/);
    const peloDesenho = alinharPelasCoordenadas({ modelo, desenho: desenho(r.caixaDesenhadaMm) });
    expect(peloDesenho.ok).toBe(true);
    expect(peloDesenho.caixaMm).toEqual([-180, -30, 180, 320]);
  });

  it('nenhuma legenda passa da borda direita, nem o motivo longo do alinhamento pelo centro, em lado e em sobreposto', () => {
    const motivo = `o modelo passa da caixa do desenho ${'(h -2120 a 2000 e v 225 a 1420 mm) '.repeat(6)}`;
    const linha = {
      vista: 'esquerda', alinhamento: { tipo: 'centro', motivo },
      modelo: { largura: 1000, altura: 500, extensao: [100, 100, 300, 200], pxPorMm: 1, eixos: { frase: 'olha de -x; +y fica em cima, +z fica à direita' } },
      foto: { nome: 'f.svg', largura: 900, altura: 600, regiao: null, extensao: [450, 150, 750, 350], pxPorMm: 1, espelhar: false, regua: { px: 100, mm: 100 } },
    };
    for (const disposicao of ['lado', 'sobreposto']) {
      const p = disporPrancha({ titulo: 't', linhas: [linha], disposicao });
      const textos = p.operacoes.filter((o) => o.tipo === 'texto');
      expect(textos.some((o) => o.texto.includes(motivo)) || disposicao === 'lado', disposicao).toBe(true);
      for (const o of textos) expect(o.em[0] + larguraDoTextoDesenhado(o), `${disposicao}: ${o.texto.slice(0, 40)}`).toBeLessThanOrEqual(p.largura);
    }
  });

  it('pelo prancharDesenhadas real (Chromium, bancada simulada): com as rodas desenhadas, coordenadas; sem elas, centro com o motivo', async () => {
    /* a vista esquerda: origem em (200, 300) px a 1 px/mm no quadro de 640 por 360; o modelo é a carroceria de h -190 a 190 e v 80 a
       290 mm e duas rodas de v 0 a 80 */
    const ESQUERDA = { pixels: [[200, 300], [200, 300], [200, 200], [300, 300]], quadro: [640, 360] };
    const caixas = [[10, 10, 390, 220], [60, 220, 140, 300], [260, 220, 340, 300]];
    const png = new PNG({ width: 640, height: 360 });
    for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) {
      const dentro = caixas.some((c) => x >= c[0] && x < c[2] && y >= c[1] && y < c[3]);
      png.data.set([...(dentro ? [20, 20, 20] : [241, 243, 242]), 255], (y * 640 + x) * 4);
    }
    const dados = PNG.sync.write(png);
    const olhar = async () => ({ ok: true, resultado: { vistas: [{ projecaoMm: ESQUERDA }], capturas: [{ nome: 'esquerda', largura: 640, altura: 360, dados }] } });
    const pasta = mkdtempSync(join(REPO, 'tmp', 'prancha-com-rodas-'));
    try {
      const com = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: FIXTURE, vista: 'esquerda', referencial: true }], saida: join(pasta, 'c.png'), sobreposta: join(pasta, 'cs.png') }, { olhar });
      expect(com.lidas[0].alinhamento.tipo).toBe('coordenadas');
      const sobre = JSON.parse(readFileSync(com.tambem.json, 'utf8'));
      expect(sobre.linhas[0].alinhamento.tipo).toBe('coordenadas');
      expect(sobre.linhas[0].alinhamento.cobertura).toBeGreaterThan(0.95);
      /* o controle: a mesma folha sem as rodas, como a caixa só do contorno a lia */
      const semRodas = texto.replace(/<path class="roda"[^>]*>\n|<polygon class="roda"[^>]*>\n/g, '');
      const ler = (c) => (c.endsWith('.json') ? readFileSync(FIXTURE.replace(/\.svg$/, '.relatorio.json'), 'utf8') : semRodas);
      const sem = await prancharDesenhadas({ peca: 'teste', pranchas: [{ caminho: '/virtual/lateral.prancha.svg', vista: 'esquerda', referencial: true }], saida: join(pasta, 's.png') }, { olhar, leitura: { ler, existe: () => true } });
      expect(sem.lidas[0].alinhamento.tipo).toBe('centro');
      expect(sem.lidas[0].alinhamento.motivo).toMatch(/80 mm embaixo/);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  }, 90_000);
});
