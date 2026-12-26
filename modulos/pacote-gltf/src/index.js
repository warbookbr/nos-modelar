/* index.js — porta pública do pacote para o jogo.
 *
 * FICHA montarPacote
 * serve: transforma .glb já exportados e o movimentos.json deles na pasta de um pacote conferido: um arquivo por nível sem clipes, os clipes
 *   numa pasta comum por classe de esqueleto, um material quando a fusão é possível, manifesto `modelar.pacote@1` e relatório.
 * quando: para levar um objeto exportado a um motor de jogo sem repetir os clipes em cada cópia e com nomes que não mudam entre versões.
 * campos: id e versao (maior.menor.correção); niveis, lista de { nome, bytes, fracaoDaTela? }; movimentos, obrigatório quando o .glb tem
 *   clipes; perfil (só registrado), commit, ficha { nome, sha256 }, licenca, autoria e mapaDeOssos { nomeDeFora: osso }, opcionais.
 * devolve: { arquivos, manifesto, relatorio }; `arquivos` leva os bytes por caminho relativo à pasta de saída.
 * recusa: nome ausente ou repetido, esqueleto ou clipes diferentes entre níveis, clipe sem par no movimentos.json e o que o módulo não
 *   sabe reescrever (câmera, morfo, compressão, arquivo de fora).
 * exemplo: montarPacote({ id: 'caixa', versao: '1.0.0', niveis: [{ nome: 'perto', bytes }] })
 * linha de comando: npm run pacote -- montar|conferir|comparar
 * FIM DA FICHA
 */
export { ErroDoPacote, sha256 } from './base.js';
export { montarPacote, FRACAO_DA_TELA } from './montar.js';
export { conferirPacote, caminhoNaSaida } from './conferir.js';
export { compararPacotes, CLASSES } from './comparar.js';
export { validarManifesto, FORMATO, LICENCA_PADRAO, PERFIS, FORMA } from './manifesto.js';
export { idaEVolta } from './ida-e-volta.js';
export { NOME_DA_CENA } from './fundir.js';
