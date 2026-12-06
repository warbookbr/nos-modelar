/* memoria-em-armazem.test.mjs — o teto do cache por prefixo (plano da reconstrução rápida, item recebido do laço): o tamanho somado dos
 * pontos de uma receita fica sob `tetoDeBytes`, nenhum ponto é gravado se deixaria o disco com menos que `reservaDeBytes` livres, o
 * ponto que sozinho não cabe não é gravado e não tira nenhum outro, e o resultado da execução não muda. Cada prova tem o defeito
 * plantado ao lado: a memória sem o teto (o comportamento de antes) passa do limite que a prova cobra. */
import { describe, expect, it } from 'vitest';
import { deserialize, serialize } from 'node:v8';
import { criarMemoriaEmArmazem } from './memoria-em-armazem.js';
import { criarArmazemEmPasta, livreNoDisco, RESERVA_DO_DISCO, TETO_POR_RECEITA } from './armazem-em-pasta.mjs';
import { nucleo } from '../entrada.js';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/* o armazém em memória, com o disco livre simulado: o que ele guarda sai do livre */
function armazemComDisco(livreInicial = Infinity) {
  const arquivos = new Map();
  const ocupado = () => [...arquivos.values()].reduce((s, b) => s + b.length, 0);
  let picoOcupado = 0;
  return {
    arquivos,
    get picoOcupado() { return picoOcupado; },
    ler: (n) => arquivos.get(n) ?? null,
    gravar: (n, b) => { arquivos.set(n, b); picoOcupado = Math.max(picoOcupado, ocupado()); },
    apagar: (n) => { arquivos.delete(n); },
    livreBytes: () => livreInicial - ocupado(),
  };
}
const pontosDe = (armazem) => [...armazem.arquivos.entries()].filter(([n]) => n.includes('-ponto-'));
const bytesDosPontos = (armazem) => pontosDe(armazem).reduce((s, [, b]) => s + b.length, 0);
const memoriaDe = (armazem, extra = {}) => criarMemoriaEmArmazem({ armazem, serializar: serialize, desserializar: deserialize, desserializarDevolveCopia: true, versao: 'v1', rotulo: 'receita', todoPasso: true, ...extra });
/* oito cubos: cada ponto guarda mais faces que o anterior */
const receita = (lado) => Array.from({ length: 8 }, (_, k) => ['cubo', { origemId: k + 1, lado: k === 7 ? lado : 1, em: [k * 2, 0, 0] }]);
const rodar = (passos, memoria) => { let executados = 0; const n = nucleo(passos, {}, {}, {}, null, [], { memoria, memoriaConferida: true, aoRastrear: () => { executados += 1; } }); return { n, executados }; };
/* o tamanho de cada ponto desta receita, pela execução sem teto */
function tamanhos() {
  const a = armazemComDisco();
  rodar(receita(1), memoriaDe(a));
  return pontosDe(a).map(([, b]) => b.length).sort((x, y) => x - y);
}

describe('o teto em bytes dos pontos de uma receita', () => {
  it('a soma dos pontos fica sob o teto, e a edição seguinte recomeça de um ponto que ficou, com o mesmo resultado', () => {
    const t = tamanhos();
    const teto = t[t.length - 1] + t[t.length - 2] + t[t.length - 3];
    const a = armazemComDisco();
    const memoria = memoriaDe(a, { tetoDeBytes: teto });
    rodar(receita(1), memoria);
    expect(bytesDosPontos(a)).toBeLessThanOrEqual(teto);
    expect(pontosDe(a).length).toBeGreaterThan(0);
    const { n, executados } = rodar(receita(0.5), memoria);
    expect(executados).toBeLessThan(8);
    expect(JSON.stringify([...n.F])).toBe(JSON.stringify([...nucleo(receita(0.5), {}, {}, {}, null, []).F]));
    /* defeito plantado: sem o teto, a mesma execução passa dele */
    const semTeto = armazemComDisco();
    rodar(receita(1), memoriaDe(semTeto));
    expect(bytesDosPontos(semTeto)).toBeGreaterThan(teto);
  });

  it('o ponto que sozinho passa do teto não é gravado e não tira os outros', () => {
    const a = armazemComDisco();
    const memoria = memoriaDe(a, { tetoDeBytes: tamanhos()[0] });
    rodar(receita(1), memoria);
    expect(pontosDe(a).length).toBe(1);
    expect(memoria.estatisticas.semEspaco).toBe(7);
  });

  it('teto e reserva fora do domínio são recusados', () => {
    for (const tetoDeBytes of [0, -1, 1.5, '9', NaN]) expect(() => memoriaDe(armazemComDisco(), { tetoDeBytes })).toThrow(/tetoDeBytes precisa ser inteiro/);
    for (const reservaDeBytes of [-1, 1.5, Infinity]) expect(() => memoriaDe(armazemComDisco(), { reservaDeBytes })).toThrow(/reservaDeBytes precisa ser inteiro/);
  });
});

describe('a reserva do disco livre', () => {
  it('nenhuma gravação deixa o disco com menos que a reserva, e sai antes o ponto da receita que menos custa', () => {
    const t = tamanhos();
    const reserva = 1000;
    const livre = reserva + t[t.length - 1] + t[t.length - 2];
    const a = armazemComDisco(livre);
    const memoria = memoriaDe(a, { reservaDeBytes: reserva });
    rodar(receita(1), memoria);
    expect(a.picoOcupado).toBeLessThanOrEqual(livre - reserva);
    expect(pontosDe(a).length).toBeGreaterThan(0);
    /* defeito plantado: sem a reserva, a execução ocupa mais que o disco deixa */
    const semReserva = armazemComDisco(livre);
    rodar(receita(1), memoriaDe(semReserva));
    expect(semReserva.picoOcupado).toBeGreaterThan(livre - reserva);
  });

  it('sem espaço nem tirando os outros, o ponto não é gravado e os outros ficam', () => {
    const a = armazemComDisco(10);
    const memoria = memoriaDe(a, { reservaDeBytes: 5 });
    const { n } = rodar(receita(1), memoria);
    expect(pontosDe(a)).toEqual([]);
    expect(memoria.estatisticas.semEspaco).toBe(8);
    expect(n.F.size).toBe(48);
  });
});

describe('o armazém em pasta diz o livre do disco, e o host usa o teto e a reserva', () => {
  it('livreBytes é o statfs da pasta, e os padrões são os do teto', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'teto-'));
    try {
      const livre = criarArmazemEmPasta(pasta).livreBytes();
      expect(livre).toBeGreaterThan(0);
      expect(Math.abs(livre - livreNoDisco(pasta))).toBeLessThan(64 * 1024 * 1024);
      expect(criarArmazemEmPasta(pasta, { livre: () => 7 }).livreBytes()).toBe(7);
      expect(TETO_POR_RECEITA).toBe(512 * 1024 * 1024);
      expect(RESERVA_DO_DISCO).toBe(512 * 1024 * 1024);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });
});

describe('o ponto que sairia logo ao entrar não é serializado', () => {
  /* a memória dirigida à mão, com o tempo de cada passo dado: o descarte não depende do relógio */
  function dirigir(tempos, extra = {}) {
    const armazem = armazemComDisco();
    const memoria = criarMemoriaEmArmazem({ armazem, serializar: serialize, desserializar: deserialize, versao: 'v1', rotulo: 'r', maximo: 2, limiarDeCustoMs: 0, ...extra });
    const total = tempos.length + 2;
    memoria.ultimaCadeia = Array.from({ length: total }, (_, i) => `k${i}`);
    tempos.forEach((ms, i) => { if (memoria.deveGuardar(i, { ms, antesDaDivergencia: false, total })) memoria.guardar(`k${i}`, i, { passo: i }); });
    const indice = deserialize(armazem.ler([...armazem.arquivos.keys()].find((n) => n.includes('-indice-'))));
    return { pontos: indice.pontos.map((p) => [p.passo, Math.round(p.custo)]), memoria };
  }
  it('com o índice cheio, o passo barato não vira ponto e o custo dele passa ao seguinte', () => {
    const { pontos, memoria } = dirigir([5, 9, 1, 7]);
    expect(pontos).toEqual([[1, 14], [3, 8]]);   // o 0 saiu, e o custo dele passou ao 1
    expect(memoria.estatisticas.naoSerializados).toBe(1);
    expect(memoria.estatisticas.guardados).toBe(3);
  });
  it('o fim barato da receita fica com pontos: o custo de quem sai passa ao seguinte, e o critério é o tempo desde o último ponto', () => {
    /* dois passos caros e depois doze baratos: sem a soma, os baratos saíam um a um e o fim ficava sem ponto nenhum antes dos dois últimos */
    const { pontos } = dirigir([30, 20, ...Array(12).fill(5)], { maximo: 3, limiarDeCustoMs: 9 });
    const passos = pontos.map(([p]) => p);
    expect(passos.length).toBe(3);
    expect(Math.max(...passos)).toBeGreaterThanOrEqual(8);
    /* o maior trecho que uma edição refaz, do ponto anterior a ela, fica perto do custo de um dos passos caros */
    expect(Math.max(...pontos.map(([, c]) => c))).toBeLessThanOrEqual(50);
  });
  it('os dois últimos passos e o de antes da divergência entram sempre', () => {
    const memoria = criarMemoriaEmArmazem({ armazem: armazemComDisco(), serializar: serialize, desserializar: deserialize, versao: 'v1', rotulo: 'r', maximo: 1, limiarDeCustoMs: 0 });
    memoria.ultimaCadeia = ['k0', 'k1', 'k2', 'k3'];
    expect(memoria.deveGuardar(0, { ms: 50, antesDaDivergencia: false, total: 4 })).toBe(true); memoria.guardar('k0', 0, {});
    expect(memoria.deveGuardar(1, { ms: 1, antesDaDivergencia: true, total: 4 })).toBe(true);
    expect(memoria.deveGuardar(2, { ms: 1, antesDaDivergencia: false, total: 4 })).toBe(true);
    expect(memoria.estatisticas.naoSerializados).toBe(0);
  });
});

describe('o ponto que custa mais do que poupa não é guardado', () => {
  /* o relógio falso faz cada gravação de ponto custar `custo` ms; o tempo dos passos é dado à mão */
  function relogioDe(custo) {
    let agora = 0; let dentro = false;
    return () => { agora += dentro ? custo : 0; dentro = !dentro; return agora; };
  }
  const memoriaCom = (armazem, custo) => criarMemoriaEmArmazem({ armazem, serializar: serialize, desserializar: deserialize, versao: 'v1', rotulo: 'r', relogio: relogioDe(custo) });
  function rodarPassos(memoria, tempos, { divergencia = null } = {}) {
    const total = tempos.length;
    const guardados = [];
    tempos.forEach((ms, i) => { if (memoria.deveGuardar(i, { ms, antesDaDivergencia: divergencia !== null && i === divergencia - 1, total })) { memoria.guardar(`k${i}`, i, { passo: i }); guardados.push(i); } });
    return guardados;
  }

  it('defeito plantado: com o ponto de 900 ms, os passos baratos depois dele, o antes da divergência e o penúltimo não viram ponto; o último sim', () => {
    const armazem = armazemComDisco();
    const memoria = memoriaCom(armazem, 900);
    /* o primeiro passo custa 2 s e vira ponto pelo limiar; depois, vinte passos de 100 ms, com a divergência no 12 */
    const guardados = rodarPassos(memoria, [2000, ...Array(20).fill(100)], { divergencia: 12 });
    /* o ponto entra de novo quando os passos desde o anterior chegam aos 900 ms do ponto: o 9 e o 18 */
    expect(guardados).toEqual([0, 9, 18, 20]);
    /* a execução seguinte, outro processo, sabe o custo pelo índice antes do primeiro ponto dela */
    const outra = memoriaCom(armazem, 900);
    expect(outra.deveGuardar(5, { ms: 300, antesDaDivergencia: true, total: 21 })).toBe(false);
    expect(outra.deveGuardar(20, { ms: 1, antesDaDivergencia: false, total: 21 })).toBe(true);
  });

  it('com o ponto barato (o estado pequeno), o limiar e os pontos forçados de sempre valem', () => {
    const memoria = memoriaCom(armazemComDisco(), 50);
    expect(rodarPassos(memoria, [300, 10, 10, 10, 10], { divergencia: 2 })).toEqual([0, 1, 3, 4]);
  });
});

describe('a gravação do ponto que falha', () => {
  it('o índice não lista o ponto que não foi gravado, e a execução segue com o mesmo resultado', () => {
    const a = armazemComDisco();
    const gravar = a.gravar;
    a.gravar = (n, b) => { if (n.includes('-ponto-')) throw new Error('disco cheio'); gravar(n, b); };
    const memoria = memoriaDe(a);
    const { n } = rodar(receita(1), memoria);
    expect(memoria.estatisticas.falhas).toBeGreaterThan(0);
    expect(pontosDe(a)).toEqual([]);
    expect(memoria.tamanho).toBe(0);
    expect(JSON.stringify([...n.F])).toBe(JSON.stringify([...nucleo(receita(1), {}, {}, {}, null, []).F]));
  });
});
