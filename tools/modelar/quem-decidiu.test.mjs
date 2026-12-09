/* quem-decidiu.test.mjs — o `por` das declarações da pessoa nomeia uma pessoa: papel de agente, modelo, produto de modelo, quem os faz, robô e a
 * pessoa sem nome são recusados nos dois gates que a usam (a receita sem rodada e a superfície em código provisória). */
import { describe, expect, it } from 'vitest';
import { defeitoDoPor, nomeiaPessoa } from './quem-decidiu.mjs';

describe('quem decidiu', () => {
  it('defeito plantado: recusa papel de agente, modelo, produto de modelo, quem os faz e robô, e aceita o nome de uma pessoa', () => {
    for (const quem of ['ChatGPT', 'Codex', 'Copilot', 'DeepSeek', 'Grok', 'o3', 'o1-mini', 'AI agent', 'Anthropic', 'OpenAI', 'Robô', 'robo', 'gpt-4o',
      'o modelador', 'Claude', 'a pessoa', 'o usuário', 'agente de IA', 'Gemini', 'assistant']) {
      expect(nomeiaPessoa(quem), quem).toBe(false);
    }
    for (const quem of ['brigsd', 'Fulana de Tal', 'Maria', 'João Silva', 'Otávio', 'Robson']) expect(nomeiaPessoa(quem), quem).toBe(true);
  });

  it('o por fora do molde, de data futura ou sem nome não vale', () => {
    const agora = '2026-12-06T12:00:00.000Z';
    expect(defeitoDoPor('brigsd, 2026-12-06: "pode sim"', { agora })).toBeNull();
    expect(defeitoDoPor('brigsd, 2027-01-01: "pode"', { agora })).toMatch(/futura/);
    expect(defeitoDoPor('Codex, 2026-12-06: "pode"', { agora })).toMatch(/não nomeia quem decidiu/);
    expect(defeitoDoPor('pode sim', { agora })).toMatch(/fora do molde/);
  });
});
