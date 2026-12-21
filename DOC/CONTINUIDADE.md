# Como continuar com outro agente

## Mensagem pronta para copiar

> Continue o Midgard Brasil de Victor Borsari. Leia AGENTS.md, DOC/README.md, DOC/BASE.md e DOC/CONTINUIDADE.md. Confira o PR nº 1 e o HEAD remoto. Trabalhe na primeira tarefa aberta com pré-requisitos concluídos e sem responsável ativo, começando em S01-1. Leia a sprint, registre a reserva em uma branch própria e preserve alterações existentes. Faça a mudança mínima verificável, teste a falha e a recuperação e atualize a caixa da tarefa com evidência. Registre onde parou. Publique commit e PR quando autorizado pelo proprietário. Confirme o SHA remoto e a CI. Não faça merge, implantação, compra ou divulgação de dados pessoais por conta própria. Explique em português uma decisão técnica e um exercício de verificação.

## Recuperar o contexto

O repositório é [Victor-Enginner/Tecnologia-militar](https://github.com/Victor-Enginner/Tecnologia-militar). A última implementação conferida foi [ce4028d](https://github.com/Victor-Enginner/Tecnologia-militar/commit/ce4028d597325abb98b2eaf0afece85c282be7b8). Essa revisão antecede este plano. Na elaboração do documento, a versão 0.5 estava no [PR 1](https://github.com/Victor-Enginner/Tecnologia-militar/pull/1), em feat/midgard-lab-01.

1. Se o PR estiver aberto, baseie a continuação na ponta atual da branch do PR. Se ele tiver sido incorporado, use a branch de destino atualizada. Se houver divergência, compare as revisões antes de editar.
2. Com uma cópia existente, use `git status -sb`, `git remote -v`, `git fetch origin` e `git log -5 --oneline`. Não apague arquivos do usuário. Em outra máquina, enquanto o PR estiver aberto, use o exemplo abaixo.
3. Leia [instalação](../docs/backend.md), [testes](../docs/qualidade.md), [arquitetura](../docs/arquitetura/README.md), [licenças e referências](../docs/arquitetura/referencias.md). O ambiente original é Windows e PowerShell. Não assuma Kali Linux.
4. Até concluir S01-1, execute testes de banco apenas em base descartável exclusiva. Nunca aponte TEST_DATABASE_URL para a base de trabalho ou dados de outra pessoa. Sem banco, rode os testes unitários disponíveis e declare os testes omitidos.

```sh
git clone --branch feat/midgard-lab-01 https://github.com/Victor-Enginner/Tecnologia-militar.git Midgard
cd Midgard
git switch -c feat/s01-1-isolar-testes
python DOC/verificar.py
node --test
```

## Coordenação

- Um responsável por tarefa. Confira PRs abertos e a reserva no arquivo da sprint. Registre ID, responsável, branch e arquivos que pretende tocar no PR inicial. Um plano no disco de outro agente é invisível até ser compartilhado.
- Evite editar o mesmo arquivo simultaneamente. Para trabalho paralelo use branches e diretórios separados. Combine o contrato antes de alterar o adaptador e a interface.
- Nunca faça push forçado ou sobrescreva a ponta remota. Para publicar quando autorizado, confira o diff, adicione arquivos pelo nome, faça um commit descritivo e envie a branch. Confirme o SHA remoto, o destino do PR e a CI.
- Mantenha DOC para planejamento e docs para operação e arquitetura. O ZIP deve sair de um commit com git archive. Não envie a pasta work, clones externos, chaves, arquivos de conexão ou bancos.
- Se faltarem créditos, interrompa no primeiro ponto reproduzível. Não marque tarefas sem validação. Não diga que outra sessão já está em execução.

## Registro para colar no fim da sprint

```text
Tarefa e estado
Responsável, data UTC, branch e commit
O que mudou e arquivos afetados
Comandos, testes executados e resultado
Testes omitidos e motivo
Risco, como desfazer e dados preservados
PR, CI e evidência visual quando aplicável
Próxima ação exata e bloqueios reais
```

## Critério geral de entrega

Um fluxo funcional com estado normal, vazio, erro e recuperação. Para interfaces, conferir desktop, celular, console, foco e atalhos. Para dados, registrar fonte, licença, horário, unidade, precisão e limites. Para banco, testar migração, repetição e reversão em ambiente isolado. Acrescentar um aprendizado e explicar o próximo exercício. Marcar [x] somente se o aceite puder ser reproduzido.
