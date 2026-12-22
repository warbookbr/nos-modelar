/* A cota de parte curva ou inclinada na prancha dos contornos: a largura é horizontal, a altura é vertical, e a parte se mede de ponta a ponta.
 * ---
 * defeito: largura e altura escritas com a reta entre dois pontos desalinhados, parte curva sem cota da extensão, roteiro que pergunta de ponta a ponta sobre uma seção, e aviso de chamada que manda mexer num campo que o arquivo não tem
 * escopo: [tools/modelar/prancha/prancha-dos-contornos.mjs, tools/modelar/prancha/prancha.mjs]
 * camada: rapido
 * teto: 6
 * origem: teste cego do cérebro por etapa e técnica, 2026-12-22
 * prova: tools/modelar/prancha/cota-por-extensao.test.mjs, caso "dois pontos desalinhados dão a horizontal na largura e a vertical na altura, e só `distancia` mede a reta"
 * --- */
import { describe, expect, it } from 'vitest';
import { examinarDesenho, prancha } from './prancha.mjs';
import { linhasDeDesalinhadas, roteiroDaPrancha, specDosContornos } from './prancha-dos-contornos.mjs';

const ret = (z0, y0, z1, y1) => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
/* Um bico inclinado de 28 por 33 e uma alça em gancho, de 66 por 113 e traço fino, os dois ao lado de um corpo reto. */
const BICO = [[100, 160], [128, 193], [100, 185]];
const ALCA = [[0, 170], [-30, 190], [-66, 150], [-50, 100], [0, 77], [0, 87], [-42, 108], [-56, 150], [-30, 178], [0, 160]];
const contornos = {
  mmPorPx: 0.2, silhueta: { contornoMm: ret(-66, 0, 128, 193) },
  regioes: { corpo: { contornoMm: ret(0, 0, 100, 190) }, bico: { contornoMm: BICO }, alca: { contornoMm: ALCA } },
};
const montar = (cotas) => specDosContornos(contornos, { escolhas: { cotas } });
const cotaDe = (spec, dono) => spec.cotas.find((c) => c.dono === dono);
const extensoes = (spec, dono) => prancha(spec).desenho.linhas.filter((l) => l.dono === dono && l.tipo === 'extensao');
const pontas = { de: [100, 160], ate: [128, 193] };

describe('a cota de parte curva ou inclinada', () => {
  it('dois pontos desalinhados dão a horizontal na largura e a vertical na altura, e só `distancia` mede a reta', () => {
    const spec = montar([{ parte: 'bico', medida: 'largura', ...pontas }, { parte: 'bico', medida: 'altura', ...pontas }, { parte: 'bico', medida: 'distancia', ...pontas }]);
    expect(['largura', 'altura', 'distancia'].map((m) => cotaDe(spec, `bico.${m}`).texto)).toEqual(['28', '33', '43']);
    /* a linha fica na direção da medida, e cada extensão sai do ponto apontado */
    const { de, ate } = cotaDe(spec, 'bico.largura');
    expect(de[1]).toBe(ate[1]);
    expect(extensoes(spec, 'bico.largura')).toHaveLength(2);
    expect(linhasDeDesalinhadas(spec.resumo.desalinhadas)).toEqual([
      expect.stringMatching(/bico\.largura: 28 mm na horizontal, com 33 mm de desvio; a reta entre os pontos tem 43 mm/),
      expect.stringMatching(/bico\.altura: 33 mm na vertical, com 28 mm de desvio/)]);
    expect(montar([{ parte: 'bico', medida: 'largura', de: [100, 185], ate: [121.21, 185] }]).resumo.desalinhadas).toEqual([]);
    expect(() => montar([{ parte: 'corpo', medida: 'altura', de: [0, 50], ate: [100, 50] }])).toThrow(/corpo\.altura' mede 0 mm.*distancia/);
  });

  it('`em: "extensao"` mede a parte de ponta a ponta, por fora, e vale sozinha quando a seção padrão é recusada; a seção pedida segue recusada', () => {
    const spec = montar([{ parte: 'alca', medida: 'largura', em: 'extensao' }, { parte: 'alca', medida: 'altura', em: 'extensao', lado: 'esquerda' }]);
    expect(cotaDe(spec, 'alca.largura')).toMatchObject({ texto: '66', extensao: true, pe: [[-66, 150], [0, 170]] });
    expect(cotaDe(spec, 'alca.altura')).toMatchObject({ texto: '113', de: [-66, 77], pe: [[0, 77], [-30, 190]] });
    expect(extensoes(spec, 'alca.altura')).toHaveLength(2);
    /* num L de haste fina, a seção pedida na haste corta só a ponta */
    const ponta = [[0, 0], [40, 0], [40, 4], [4, 4], [4, 100], [0, 100]];
    const comPonta = (cota) => specDosContornos({ ...contornos, regioes: { ...contornos.regioes, el: { contornoMm: ponta } } }, { escolhas: { cotas: [{ parte: 'el', ...cota }] } });
    expect(cotaDe(comPonta({ medida: 'largura' }), 'el.largura')).toMatchObject({ texto: '40', medicao: 'extensao' });
    expect(() => comPonta({ medida: 'largura', em: 50 })).toThrow(/corta só a ponta.*"em": "extensao"/);
    expect(cotaDe(comPonta({ medida: 'largura', secaoParcial: 'a haste' }), 'el.largura')).toMatchObject({ texto: '4', medicao: 'secao' });
    expect(() => montar([{ parte: 'alca', medida: 'largura', em: 'extensao', lado: 'dentro' }])).toThrow(/abaixo ou acima/);
    expect(() => montar([{ parte: 'alca', medida: 'largura', em: 'meio' }])).toThrow(/posição em mm ou "extensao"/);
  });

  it('o roteiro do crítico diz se o número é de seção ou da extensão', () => {
    const r = roteiroDaPrancha({ alvo: 'a.png', prancha: 'p.png', spec: montar([{ parte: 'alca', medida: 'largura', em: 'extensao' }, { parte: 'corpo', medida: 'altura', em: 50 }]) });
    expect(r).toMatch(/cota 66\. O número é da extensão de alca, de ponta a ponta na horizontal/);
    expect(r).toMatch(/cota 190\. O número é da seção de corpo na linha desenhada/);
    expect(r).toMatch(/- comprimento: sem cota\.\n/);
  });

  it('a chamada do nome que só cruza a silhueta não avisa, e a que cruza outra parte cita os campos do .prancha.json', () => {
    const avisos = (nomes, mais = {}) => examinarDesenho(prancha(specDosContornos({ ...contornos, regioes: { corpo: contornos.regioes.corpo, ...mais } }, { escolhas: { nomes } })).desenho).avisos;
    expect(avisos({ corpo: { marca: [50, 90], coluna: 'direita' } })).toEqual([]);
    const aviso = avisos({ janela: { marca: [50, 90], coluna: 'direita' } }, { janela: { contornoMm: ret(40, 80, 60, 100) } }).find((a) => a.tipo === 'chamada cruza linha' && a.a === 'chamada de janela');
    expect(aviso).toMatchObject({ a: 'chamada de janela', b: 'corpo', motivo: expect.stringMatching(/da própria parte; mude `marca`, `coluna` ou `nivel` de janela, em "nomes"/) });
    expect(aviso.motivo).not.toMatch(/rotuloEm|nenhuma/);
  });
});
