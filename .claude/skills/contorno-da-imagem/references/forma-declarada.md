# A forma declarada de um trecho de borda

Apoio da skill `contorno-da-imagem`. Abra quando o desenhador declarar `formas` no arquivo de regiões ou o comando avisar desvio de forma.

O desenhador de contorno entende a referência e pode declarar, em `<imagem>.regioes.json`, a forma de um trecho da borda de uma parte:

```json
"formas": { "asaEsq": [ { "nome": "bordo de ataque", "de": [104, 152], "ate": [200, 147.7], "forma": "reta" } ] },
"toleranciaDaForma": 1.5
```

`de` e `ate` são dois pontos da borda da parte, em pixel da imagem, como as sementes (a ferramenta recusa o que fica a mais de 3 px da borda), e o trecho é o arco mais curto do contorno entre eles. `forma` é `reta`, `curva` (arco ou spline cúbica) ou `detalhe`, que mantém a borda como a imagem dá e é o que vale sem declaração. A ferramenta ajusta a reta ou a curva nos pontos da borda subpixel do trecho. Se a imagem se afasta do declarado mais que a tolerância (1,5 px por padrão), nada é ajustado e o comando avisa, na saída e em `medidas.json`, o trecho, a parte e o desvio em pixel e em milímetro, para o desenhador conferir se aquilo é detalhe, como o volume escuro na frente da asa esquerda do avião, e trocar a declaração por `detalhe` ou corrigir os pontos. Subir a tolerância para calar o aviso esconde o detalhe.

A junção com uma terceira região no meio do trecho vai para a reta ou a curva, e as duas partes de uma divisa seguem juntas, de modo que cada divisa se declara uma vez só. O que foi ajustado e o que foi avisado também fica em `<imagem>.contornos.json`, em `formas`. O crítico não recebe a declaração e continua sem saber como a linha foi traçada. Com `"bordaSubpixel": false` não há borda subpixel e a declaração é recusada.

## O que a definição do desenhador dizia da forma declarada

O texto do agente `desenhador-de-contorno` antes de 2026-12-16; a regra de não subir a tolerância e a de declarar cada divisa uma vez ficam no corpo dele.

A linha de cada borda sai pelo meio-tom da imagem, dentro do pixel, e já sai reta onde a imagem é reta: semente não conserta degrau de borda inclinada.

Quando você sabe, olhando a imagem ampliada, que um trecho da borda de uma parte é reto ou curvo (o bordo de ataque de uma asa, a capota), declare-o em `formas` do arquivo de regiões, com dois pontos da borda dessa parte em pixel da imagem, como nas sementes, e `"forma": "reta"` ou `"curva"` (`"detalhe"` mantém a borda como a imagem dá).

Se o comando avisar que a imagem se afasta do declarado mais que a tolerância, nada foi ajustado: olhe o trecho ampliado e troque a declaração por `detalhe` quando aquilo é um detalhe da imagem, como um volume escuro na borda, ou corrija os pontos quando erraram.

Quem julga a linha é o crítico, que não sabe da declaração.
