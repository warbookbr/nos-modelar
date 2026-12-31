/* index.js — porta pública do pacote para o jogo.
 *
 * FICHA montarPacote
 * serve: transforma .glb já exportados e o movimentos.json deles na pasta de um pacote conferido: um arquivo por nível sem clipes, os clipes
 *   numa pasta comum por classe de esqueleto, um material quando a fusão é possível, manifesto `modelar.pacote@1` e relatório.
 * quando: para levar um objeto exportado a um motor de jogo sem repetir os clipes em cada cópia e com nomes que não mudam entre versões.
 * campos: id e versao (maior.menor.correção); niveis, lista de { nome, bytes, fracaoDaTela? }, com a fração obrigatória fora de perto,
 *   medio e longe; movimentos, obrigatório quando o .glb tem clipes; classe (nome da pasta comum), obrigatória quando há esqueleto;
 *   perfil (computador, o de sempre, web ou celular: o nível acima dos tetos dele é recusado), commit, ficha { nome, sha256 }, licenca, autoria, mapaDeOssos { nomeDeFora: osso }, avatar ('generico', o de sempre, ou o do motor para bípede, com o mapa), importador,
 *   versaoAnterior, tabela e declaracoes { encaixes, colisores, boneco, dados, pecas, zonas }, opcionais.
 * devolve: { arquivos, manifesto, relatorio }; `arquivos` leva os bytes por caminho relativo à pasta de saída, e cada clipe do manifesto, o espaço
 *   que a malha do nível de perto ocupa nele (`medidas`: largura, lado maior, altura, frente e atrás; ver medidas.js).
 * recusa: nome ausente ou repetido, esqueleto ou clipes diferentes entre níveis, clipe sem par no movimentos.json ou de duração
 *   contrária à dele, cor fora de 0 a 1, cor mudada acima do teto e o que o módulo não sabe reescrever (câmera, morfo, compressão,
 *   arquivo de fora).
 * exemplo: montarPacote({ id: 'caixa', versao: '1.0.0', niveis: [{ nome: 'perto', bytes }] })
 * linha de comando: npm run pacote -- montar|conferir|comparar
 * FIM DA FICHA
 */
export { ErroDoPacote, sha256 } from './base.js';
export { montarPacote } from './montar.js';
export { conferirPacote, caminhoNaSaida, AVISOS_ACEITOS } from './conferir.js';
export { compararPacotes, textoDoAlargamento, CLASSES } from './comparar.js';
export { medirClipes, PASSO } from './medidas.js';
export { validarManifesto, validarTabela, declaradoDe, FORMATO, LICENCA_PADRAO, PERFIS, DECLARACOES, FORMA } from './manifesto.js';
export { idaEVolta, TETO_DE_COR } from './ida-e-volta.js';
export { NOME_DA_CENA } from './fundir.js';
export { FRACOES, TETOS, medirNivel, excessos, PERFIS_COM_PESO_DE_8_BITS } from './perfis.js';
export { pontosDoPng, recomprimirPng } from './png.js';
