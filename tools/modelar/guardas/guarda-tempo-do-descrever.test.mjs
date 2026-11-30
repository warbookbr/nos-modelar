/* guarda-tempo-do-descrever.test.mjs — o veredito da guarda de tempo reprova com o número medido e o orçamento, do descrever e da lataria, e a medida
   só vale para uma peça do tamanho que o orçamento supõe. A medição de verdade roda no CI (`npm run guarda:tempo`). */
import { describe, expect, it } from 'vitest';
import {
  FACES_MINIMAS, FACES_MINIMAS_DA_LATARIA, ORCAMENTO_DA_LATARIA, ORCAMENTO_EM_SEGUNDOS, PECA_DA_LATARIA, PECA_DA_MEDIDA,
  conferirTempo, conferirTempoDaLataria, lerMedidas,
} from './guarda-tempo-do-descrever.mjs';

describe('guarda de tempo do descrever', () => {
  it('passa dentro do orçamento e diz o tempo', () => {
    const v = conferirTempo({ segundos: ORCAMENTO_EM_SEGUNDOS / 2, faces: FACES_MINIMAS + 1 });
    expect(v.ok).toBe(true);
    expect(v.mensagem).toContain(PECA_DA_MEDIDA);
  });

  it('reprova acima do orçamento com o tempo medido e o orçamento', () => {
    const v = conferirTempo({ segundos: ORCAMENTO_EM_SEGUNDOS + 12.34, faces: FACES_MINIMAS + 1 });
    expect(v.ok).toBe(false);
    expect(v.mensagem).toContain(`${(ORCAMENTO_EM_SEGUNDOS + 12.34).toFixed(1)} s`);
    expect(v.mensagem).toContain(`orçamento é ${ORCAMENTO_EM_SEGUNDOS} s`);
  });

  it('reprova a peça que encolheu, em vez de passar com o tempo de uma peça pequena', () => {
    const v = conferirTempo({ segundos: 1, faces: FACES_MINIMAS - 1 });
    expect(v.ok).toBe(false);
    expect(v.mensagem).toContain('encolheu');
  });

  it('reprova a medida que não saiu', () => {
    expect(conferirTempo({ segundos: Number.NaN, faces: FACES_MINIMAS }).ok).toBe(false);
    expect(conferirTempo({ segundos: 5, faces: undefined }).ok).toBe(false);
  });

  it('o orçamento é positivo e finito', () => {
    expect(ORCAMENTO_EM_SEGUNDOS).toBeGreaterThan(0);
    expect(Number.isFinite(ORCAMENTO_EM_SEGUNDOS)).toBe(true);
  });
});

describe('orçamento de tempo da lataria do carro', () => {
  const dentro = { carga: 1.6, execucao: 20.9, imagem: 17.7, faces: FACES_MINIMAS_DA_LATARIA + 1 };

  it('passa dentro dos três tetos e diz os três tempos', () => {
    const v = conferirTempoDaLataria(dentro);
    expect(v.ok).toBe(true);
    expect(v.mensagem).toContain(PECA_DA_LATARIA);
    expect(v.mensagem).toContain('1.6 s');
    expect(v.mensagem).toContain(`teto ${ORCAMENTO_DA_LATARIA.imagem} s`);
  });

  it('reprova cada tempo que passa do teto, com o número, o teto e por onde começar', () => {
    const acima = (k) => conferirTempoDaLataria({ ...dentro, [k]: ORCAMENTO_DA_LATARIA[k] + 0.5 });
    const carga = acima('carga');
    expect(carga.ok).toBe(false);
    expect(carga.mensagem).toContain(`${(ORCAMENTO_DA_LATARIA.carga + 0.5).toFixed(1)} s e o teto é ${ORCAMENTO_DA_LATARIA.carga} s`);
    expect(carga.mensagem).toContain('receitaLida');
    expect(acima('execucao').mensagem).toContain('perfil-da-execucao');
    expect(acima('imagem').mensagem).toContain('ativação:');
    /* a lataria pesada com as leituras repetidas de antes (medida de 2026-11-30): a imagem com cache passa do teto */
    expect(conferirTempoDaLataria({ carga: 33.9, execucao: 106.0, imagem: 124.4, faces: 164920 }).ok).toBe(false);
    expect(conferirTempoDaLataria({ carga: 21.7, execucao: 82.9, imagem: 64.5, faces: 164920 }).ok).toBe(true);
  });

  it('reprova a segunda captura que não leu o cache, a lataria que encolheu e a medida que não saiu', () => {
    expect(conferirTempoDaLataria({ ...dentro, imagemDoCache: false }).mensagem).toMatch(/não leu a execução do cache/);
    expect(conferirTempoDaLataria({ ...dentro, faces: FACES_MINIMAS_DA_LATARIA - 1 }).mensagem).toMatch(/deixou de ser uma lataria inteira/);
    expect(conferirTempoDaLataria({ ...dentro, imagem: Number.NaN }).ok).toBe(false);
  });

  it('a linha de comando aceita só as medidas que conhece', () => {
    expect(lerMedidas([]).medidas).toEqual(['descrever', 'lataria']);
    expect(lerMedidas(['--medida=lataria']).medidas).toEqual(['lataria']);
    expect(() => lerMedidas(['--medida=furgao'])).toThrow(/argumento desconhecido/);
  });
});
