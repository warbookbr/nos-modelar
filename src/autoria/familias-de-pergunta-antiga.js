/* familias-de-pergunta-antiga.js — as famílias anteriores à conferência das perguntas do crítico, que a leitura do `familia.json`
   dispensa do validador de `perguntas-do-critico.js` porque ainda têm pergunta que se responde com sim ou não.

   A lista só diminui: a família nova não entra, e a que tiver todas as perguntas reescritas como perguntas abertas sai daqui. O
   teste `familias-de-pergunta-antiga.test.js` guarda o que ela tinha quando foi escrita e recusa as duas coisas. */

export const FAMILIAS_DE_PERGUNTA_ANTIGA = Object.freeze([
  'aparelho-de-caixa',
  'armario',
  'atuador-de-junta',
  'balcao',
  'cabo',
  'cadeira',
  'cadeira-giratoria',
  'cama',
  'carro-lowpoly',
  'cilindro-hidraulico',
  'componente-eletronico',
  'corrente',
  'cremalheira',
  'dobradica',
  'elo-entre-juntas',
  'engrenagem',
  'estante',
  'esteira',
  'estofado',
  'fixador',
  'fuso',
  'gabinete',
  'guia-linear',
  'mesa',
  'mola',
  'movel-de-caixa',
  'perfil-estrutural',
  'polia-e-correia',
  'porta-e-vao',
  'roda-dentada',
  'roda-pneu',
  'rolamento',
  'superficie-aerodinamica',
  'tecido',
  'tubulacao',
]);
