# Conferências de cena — o formato e as medidas

Provas do plano [encaixe com giro e conferências de cena](../../planos/2026-12-24-encaixe-com-giro-e-conferencias-de-cena.md).

## O comando

`npm run conferir:cena -- <cena.json> [--json]` lê uma cena declarada e acusa cinco defeitos que a medida da peça sozinha não vê, cada um com a regra, as peças, a medida e o limite. Sai com 0 quando a cena passa, com 1 quando alguma conferência acusa e com 2 quando a declaração ou um arquivo não pode ser lido. O exemplo que roda é [`exemplo.json`](exemplo.json): `npm run conferir:cena -- docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/exemplo.json`. A conta mora em `src/autoria/conferencias-de-cena/`, em funções puras.

## O formato da declaração

A unidade é o metro, o y aponta para cima e o giro é em graus, em y, positivo de +z para +x, como o `rotY` da âncora do exportador glTF. Todo campo desconhecido e todo nome que não existe na cena é recusado. A cena abre com `"formato": "mecanifica.cena-declarada"` e `"versao": 1`, e pode levar uma `nota`.

| Campo | O que declara |
|---|---|
| `pecas` | A lista de peças: `id`, `glb` (caminho a partir da pasta da cena) ou `caixa` (`{ "min", "max" }`), `posicao` `[x, y, z]`, `giro` (qualquer ângulo, padrão 0), `grupos` (nomes livres, que as regras citam) e `topoDoPiso` (a altura do piso da peça, a partir da posição dela, só na peça que é chão). |
| `camera` | `elevacao` (0 a 90) e `azimute`, numa câmera ortogonal: azimute 0 é a câmera do lado de +z e 90 a do lado de +x. Obrigatória quando há `tela`. |
| `tela` | Regras `{ nome, cobre, alvos, exceto, fracaoMaxima, fracaoDe, qualquerOrdem }`: a peça de `cobre` que está na frente da de `alvos` e tapa mais que `fracaoMaxima` (padrão 0) da caixa projetada. A fração é da caixa do alvo, ou da peça que cobre com `"fracaoDe": "cobre"`. `qualquerOrdem` acusa também a peça que está atrás. |
| `faixas` | Faixas livres `{ nome, centro, tamanho, giro, altura, impede, exceto }`, com `centro` e `tamanho` em x e z. Sem `altura` a faixa vale em toda a altura, e sem `impede` vale para todas as peças. |
| `apoios` | Apoios esperados `{ peca, sobre, altura }`: a base de `peca` na altura do topo da caixa de `sobre`, ou em `altura` contada da posição de `sobre`, com a pegada inteira dentro da dela. Sem `sobre`, `altura` é a do mundo e só a altura se confere. |
| `cruzamentos` | Regras `{ nome, entre, com, exceto, vista, acusa, esperados }`: os pares de `entre` (padrão todas as peças) entre si, ou de `entre` com `com`. `vista` é `volume` (padrão) ou `pegada`, sem a altura; `acusa` é `cruzar` (padrão) ou `conter`, só a peça inteira dentro da outra. `esperados` lista os pares que se cruzam de propósito, `{ "par": [a, b], "motivo" }`. |
| `tolerancias` | `encosto` (0,000001 m), `mesmoPlano` (0,005 m), `areaComum` (0,0001 m²) e `apoio` (0,005 m), cada uma com o padrão que está entre parênteses. |

`cobre`, `alvos`, `impede`, `entre`, `com` e `exceto` são listas de ids de peça ou de grupos. Os pisos no mesmo plano não têm regra a declarar: conferem-se todas as peças com `topoDoPiso`. O resultado diz quais conferências a cena não declarou, e a cena sem nenhuma é recusada.

A medida é entre caixas envolventes giradas. A peça oca ou em L acusa também o vazio dela, e a resposta para isso é o par em `esperados`, com o motivo. O contato exato entre malhas continua na auditoria de interseções da montagem.
