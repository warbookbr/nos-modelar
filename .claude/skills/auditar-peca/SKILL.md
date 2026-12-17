---
name: auditar-peca
description: Verificar uma peça do Modelar pelo fluxo atual de descrição, bancada neutra, revisão do pacote e gates do repositório.
tipo: skill
assuntos: [auditoria]
vigencia: vigente
substitui: []
apoia-se: []
abertura: roteiro
---

# Verificar peça

Use esta skill para obter evidência objetiva antes de publicar ou homologar uma peça isolada; ela não inventa validade global de uma montagem, e árvore de composição, relações entre peças ou impacto de revalidação vão para `../auditar-montagem/SKILL.md`.

## Regras

- Peça sempre `--cores` numa peça de mais de uma parte, e cite a peça pelo nome da LEGENDA que o comando imprime, nunca pela posição.
- Leia as imagens produzidas; não conclua apenas pela existência de um PNG.
- Não use uma URL pública com `?peca=` para validar receita privada; use um pacote de modelagem, o harness autorizado ou o perfil MCP correspondente.
- Peça com vizinho nunca é aprovada só em `isolar`.
- A paleta não é gate atual, e a bancada Three não exige `meta.colisao`, `colisaoDe` nem que toda face seja `solido`.
- Não trate câmera, material, geometria ou identidade semântica como defeito sem evidência correspondente no fluxo atual.
- Receita privada não é peça homologada: relate a ausência no catálogo separadamente da falha geométrica.
- Depois de mudar silhueta, encontro, corte, união ou arredondamento, e antes de dar por pronto, faça o passo de `docs/modelar/usar/PARE-E-ANALISE.md` (`npm run bancada -- <peça> --analise`) e abra as imagens.
- Valem as regras de `docs/modelar/usar/LACO-VISUAL.md`, e achado reexecutável segue `docs/modelar/usar/CRITICA-VISUAL-CONTRATO-E-CASOS.md`.

## Passos

1. `npm run descrever -- <peca>`; confira contagens, órfãos, partes, portas, materiais e o envelope.
2. `npm run bancada -- <peca> --vistas=isometrica,frontal,direita,superior --cores`; leia as quatro vistas e verifique enquadramento, escala, cortes, legibilidade das partes e coerência da forma.
3. Isole por pergunta, nos três modos, a parte sob suspeita: `npm run bancada -- <peca> --cores --selecionadas=<parte> --modo=isolar --focar`, depois `--modo=contexto`, e `--par=<parte>,<vizinha>`. Para aproximar numa parte, use `--modo=isolar --focar`.
4. Antes de propor alteração de valor, confira o que está ligado: `npm run parametros -- <peca>`; com parâmetro vivo, meça o efeito com `npm run varrer -- <peca> --criterio=menor-folga` antes de recomendar. A varredura não aplica o vencedor: relate o candidato e a evidência, e decida com a imagem.
5. Peça com vários corpos ou encaixes: `npm run conferir:juntas -- <peca> [--entre=parteA,parteB] [--estrito]`.
6. Se existir pacote de modelagem: `npm run revisar:modelagem -- <pacote> --revisao=r001`. A promoção deve ser feita pelo fluxo; não crie `revisao.json` manualmente.
7. Rode os gates: `npm run gates`, e, para uma peça nova ou alterada, `npm run malha:conferir -- <peca>`. `porteiro` não faz parte da auditoria.

## Relato

Registre comandos, medidas, vistas lidas, falhas e decisões. Diferencie um gate reprodutível de uma observação visual. Se o briefing exigir algo que as vistas não conseguem mostrar, registre a divergência honestamente em vez de alterar a peça ou simular a capacidade.

## Apoios

- `references/modos.md`: leia antes do primeiro `--modo=` ou `--par=` do passo 3.
- `references/parametros.md`: ao rodar `npm run parametros` ou `npm run varrer`.
- `references/gates.md`: ao rodar `npm run gates` ou `npm run malha:conferir`.
