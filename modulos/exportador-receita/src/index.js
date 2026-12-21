/* index.js — a porta pública do exportador de receita (fatia 1, modo de leitura): a tabela e a classificação. */
export { CLASSES, FORA_DO_CONTRATO_V0, GRUPOS_DO_CONTRATO_V0, REESCRITA_POR_TECNICA, TABELA_POR_CATEGORIA, TABELA_POR_OPERACAO } from './tabela.js';
export { ErroOperacaoDesconhecida, classificarReceita, conferirOperacoes, entradaDaTabela, reescritasDaTecnica, tecnicasDoPlano } from './classificar.js';
