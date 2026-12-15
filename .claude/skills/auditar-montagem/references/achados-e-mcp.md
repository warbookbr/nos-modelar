# O achado reexecutável e as ferramentas MCP

Apoio da skill `auditar-montagem`. Abra ao escrever um achado `achados-critica-visual` ou usar o perfil `autoria`.

## O achado

Quando a observação precisar sobreviver a outra execução, use `mecanifica.achados-critica-visual` v1: alvo semântico, vista, severidade, observação objetiva, decisão, estado, hash opcional da evidência e vínculo `antes/depois`. Reexecute o mesmo achado após a correção.

## As ferramentas de leitura

- `descrever_montagem`: contexto inteiro ou recorte;
- `planejar_revalidacao_montagem`: impacto e pendências do alvo;
- `catalogar_montagens`: relações entre raízes explicitamente autorizadas;
- `renderizar_montagem`: uma a quatro vistas em memória entre as sete direções suportadas;
- `revisar_montagem`: verificações declaradas, auditoria de interseções, cobertura, recomendações e vistas.

A configuração confiável mantém as raízes. O perfil padrão é somente leitura e não materializa arquivos, publica revisão nem faz commit.

## O perfil de autoria

Quando o host habilitar explicitamente o perfil `autoria`, use `observar_autoria_montagem`, `planejar_*`, `inspecionar_proposta_montagem` e `aplicar_autoria_montagem` somente na sequência observação → plano → inspeção → aplicação; a aplicação exige confirmação, gates e revalidação. Isso é opt-in, não uma permissão implícita do catálogo e não é veto permanente ao MCP.
