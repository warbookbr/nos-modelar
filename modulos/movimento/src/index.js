/* index.js — a porta pública do módulo de movimento: validar, resolver e medir. */
export { ErroDeMovimento, FORMATO_CLIPE, FORMATO_ESQUELETO, FORMATO_MOVIMENTO, validarClipe, validarEsqueleto, validarMovimento } from './validar.js';
export { angulosDoOsso, cinematicaDireta, lerClipe, misturarPosturas, pontoDoApoio, prepararEsqueleto, resolverCadeia, volumesNoCorpo } from './cinematica.js';
export { AMOSTRAS_POR_SEGUNDO, resolverMovimento } from './resolver.js';
export { ajustarClipe, ajustarMovimento } from './ajuste.js';
export { LIMITES, medirClipe, medirMistura, varrerMistura } from './medidas.js';
export { EXTENSAO_SEGURA } from './quadro.js';
export { FORMATO_ANATOMIA, angulosDaPostura, conferirAnatomia, prepararAnatomia, subidaEsperada } from './anatomia.js';
