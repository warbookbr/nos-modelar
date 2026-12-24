/* lugar.mjs — a entrada do repositório no MCP: em que lugar do mapa o trabalho está, com a ficha do que se faz ali.
 *
 * Chama a mesma função de `npm run lugar` com os mesmos argumentos, e por isso o texto é o da linha de comando, letra por letra; `resultado`
 * é o que `--json` daria. Só lê.
 */
import { z } from 'zod';
import { PAPEIS, rodar, TRABALHOS } from '../../cerebro/lugar.mjs';

export const lugarEntrada = z.object({
  peca: z.string().min(1).optional(),
  nova: z.boolean().optional(),
  familia: z.string().min(1).optional(),
  papel: z.enum(PAPEIS).optional(),
  parte: z.string().min(1).optional(),
  trabalho: z.enum(TRABALHOS).optional(),
}).strict();

const argumentos = ({ peca, nova, familia, papel, parte, trabalho }) => [
  ...(peca === undefined ? [] : [peca]), ...(nova ? ['--nova'] : []),
  ...Object.entries({ familia, papel, parte, trabalho }).filter(([, v]) => v !== undefined).map(([nome, v]) => `--${nome}=${v}`),
];

export async function lugarPorMcp(entrada = {}, opcoes = {}) {
  const argv = argumentos(entrada);
  const { codigo, texto } = await rodar(argv, opcoes);
  if (codigo !== 0) return { ok: false, codigo, texto, erro: { codigo: 'lugar_recusado', mensagem: texto, acao: 'Acerte o que a mensagem pede e chame lugar de novo.' } };
  return { ok: true, codigo, texto, resultado: JSON.parse((await rodar([...argv, '--json'], opcoes)).texto) };
}

export function criarFerramentasLugar() {
  return Object.freeze([
    {
      nome: 'lugar',
      descricao:
        'Por onde começar qualquer trabalho no Modelar. Com `peca`, diz em que etapa do mapa a peça está, a parte em foco e o fato que '
        + 'falta, e traz a ficha da etapa: o que fazer, com que comandos, o que se pode gravar e quando se sai dela. `nova` é para o nome '
        + 'que ainda não tem pasta, e `familia`, junto dela, o gerador que faz a peça; `papel` e `parte` pedem a ficha de quem vai fazer e de outra parte. Sem peça, traz os planos ativos e '
        + 'as tarefas abertas, e `trabalho` dá a ficha do que não é peça: plano, defeito, documentar ou pesquisar.',
      inputSchema: lugarEntrada,
      outputSchema: z.object({
        ok: z.boolean(),
        codigo: z.number().int(),
        texto: z.string(),
        resultado: z.record(z.string(), z.unknown()).optional(),
        erro: z.object({ codigo: z.string(), mensagem: z.string(), acao: z.string() }).optional(),
      }).strict(),
      executar: async (entrada) => lugarPorMcp(entrada),
      conteudo: (executado) => [{ type: 'text', text: executado.texto }],
      anotacoes: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
  ]);
}
