/* liberar-modelo.test.js — a peça que sai de cena libera na placa as geometrias e os materiais que a peça que entra não
   usa, e a contagem do que está vivo não cresce numa sequência de trocas, como a das capturas pela página reaproveitada. */
import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAVES_DAS_PARTES, adaptarThree, criarMemoriaDoAdaptador } from '../../autoria/adaptar-three.js';
import { executarReceita } from '../../autoria/executar-receita.js';
import receitaDeProva from '../../../tools/fixtures/acervo/peca-de-prova/receita.js';
import { criarEstadoCentral, estadoInicialDaBancada } from '../estado/estado-central.js';
import { liberarModeloQueSai } from './liberar-modelo.js';
import { criarPecaEmCena } from './peca-em-cena.js';

/* Conta o que foi criado e ainda não liberado, como `renderer.info.memory` conta o que a placa guarda. */
function contarVivos() {
  const vivos = new Set();
  const acompanhar = (objeto) => {
    if (vivos.has(objeto)) return;
    vivos.add(objeto);
    objeto.addEventListener('dispose', () => vivos.delete(objeto));
  };
  return {
    vivos,
    acompanharRaiz(raiz) {
      raiz.traverse((o) => {
        if (o.geometry) acompanhar(o.geometry);
        for (const m of [o.material].flat().filter(Boolean)) acompanhar(m);
      });
    },
  };
}

describe('liberar a peça que sai de cena', () => {
  it('libera o que só a peça velha usa e poupa o que a nova reaproveita', () => {
    const geometriaDividida = new THREE.BufferGeometry();
    const materialDividido = new THREE.MeshStandardMaterial();
    const textura = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    const soDaVelha = new THREE.BufferGeometry();
    const materialDaVelha = new THREE.MeshStandardMaterial({ map: textura });
    const velha = new THREE.Group();
    velha.add(new THREE.Mesh(geometriaDividida, materialDividido), new THREE.Mesh(soDaVelha, [materialDaVelha, materialDividido]));
    const nova = new THREE.Group();
    nova.add(new THREE.Mesh(geometriaDividida, materialDividido));
    const liberados = [];
    for (const o of [geometriaDividida, materialDividido, soDaVelha, materialDaVelha, textura]) {
      o.addEventListener('dispose', () => liberados.push(o));
    }
    expect(liberarModeloQueSai(velha, nova)).toEqual({ geometrias: 1, materiais: 1 });
    expect(liberados).toEqual([soDaVelha, materialDaVelha]);
    /* a textura é do cache do adaptador, dividida entre materiais e peças */
    expect(liberados).not.toContain(textura);
  });

  const quadroAntes = [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame];
  afterEach(() => { [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame] = quadroAntes; });

  it('trinta trocas de peça pela cena não acumulam geometria nem material', () => {
    globalThis.requestAnimationFrame = () => 0;
    globalThis.cancelAnimationFrame = () => {};
    const ambiente = {
      scene: new THREE.Scene(),
      camera: new THREE.PerspectiveCamera(),
      controls: { mouseButtons: {} },
      definirObjeto() {},
      enquadrar() {},
      definirExplosao() {},
      definirVista() {},
      enquadrarCaixa() {},
    };
    const canvas = { addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }), style: {} };
    const estado = criarEstadoCentral(estadoInicialDaBancada({ visao: 'solida' }));
    const cena = criarPecaEmCena({
      ambiente, canvas, estado, registroDeEventos: { registrar() {} }, seletorDeVisao: { prender() {} },
      parametros: new URLSearchParams(), endereco: null,
    });
    const memoria = criarMemoriaDoAdaptador();
    const neutro = executarReceita(receitaDeProva).neutro;
    /* as chaves das partes, como o neutro montado por partes as traz, para a triangulação por grupo ser reaproveitada */
    const chaves = new Map([...neutro.F.values()].map((f) => [f.parte || '\u0000sem-parte', 'fixa']));
    Object.defineProperty(neutro, CHAVES_DAS_PARTES, { value: chaves, enumerable: false });
    const contagem = contarVivos();
    const vivosPorTroca = [];
    for (let i = 0; i < 30; i += 1) {
      const convertido = { nome: 'prova', rotulo: 'prova', neutro, ...adaptarThree(neutro, { nome: 'prova', memoria }) };
      contagem.acompanharRaiz(convertido.raiz);
      cena.aplicarModelo(convertido, { comoPecaNova: true });
      vivosPorTroca.push(contagem.vivos.size);
    }
    expect(vivosPorTroca[0]).toBeGreaterThan(0);
    expect(new Set(vivosPorTroca)).toEqual(new Set([vivosPorTroca[0]]));
    /* a triangulação guardada por grupo foi reaproveitada, e a peça em cena continua inteira */
    expect(memoria.guardados).toBeGreaterThan(0);
    expect(ambiente.scene.children.filter((o) => o === cena.modelo?.raiz)).toHaveLength(1);
  });
});
