# Midgard Brasil · Plano de desenvolvimento

**Victor Borsari** · Inteligência geoespacial para pesquisa, defesa civil e aprendizagem.

**Comece por [S01-1](sprints/S01.md)**. O primeiro risco é a suíte de banco que executa `TRUNCATE observations` em uma base chamada midgard_test. Verificar o nome não protege uma tabela compartilhada. Isole os testes antes de ampliar o histórico.

[Instruções para o próximo agente](CONTINUIDADE.md) · [O que já existe](BASE.md) · [Tecnologias avaliadas](FERRAMENTAS.md) · [Experimento no RS](PORTO-ALEGRE.md) · [Documentação técnica](../docs/arquitetura/README.md) · [AGENTS.md](../AGENTS.md)

## Ordem recomendada

O plano descreve entregas propostas, sem prazos ou equipes presumidos. S01, S02, S03, S04, S05, S06, S07, S09, S14 e S15 formam o caminho até o piloto. S08 e S10 a S13 são opcionais. Cada arquivo de sprint é a fonte de verdade para suas quatro tarefas. A sequência numérica organiza o material. Para executar, siga as dependências.

| Sprint | Entrega | Prioridade | Pré-requisitos |
|---|---|---|---|
| [S01](sprints/S01.md) | Estabilização da v0.5 | P0 | Livre |
| [S02](sprints/S02.md) | Histórico geográfico completo | P0 | S01 |
| [S03](sprints/S03.md) | Espaços de trabalho e cartografia | P1 | S01 |
| [S04](sprints/S04.md) | Catálogo Sentinel-2 via STAC | P1 | S01 |
| [S05](sprints/S05.md) | Raster real e controle de qualidade | P1 | S04 |
| [S06](sprints/S06.md) | NDWI real e validação no RS | P1 | S05 |
| [S07](sprints/S07.md) | Séries temporais e fontes brasileiras | P1 | S02, S03 |
| [S08](sprints/S08.md) | Telemetria ambiental MQTT | P2 | S02 |
| [S09](sprints/S09.md) | Qualidade e observabilidade | P1 | S02 |
| [S10](sprints/S10.md) | Relações e rastreabilidade | P2 | S02, S03 |
| [S11](sprints/S11.md) | Visão computacional ambiental | P2 | S06 |
| [S12](sprints/S12.md) | Fotogrametria e cidades 3D | P2 | S03, S09 |
| [S13](sprints/S13.md) | Modo offline e colaboração | P2 | S03, S07 |
| [S14](sprints/S14.md) | Operação e segurança de produção | P1 | S01, S02, S09 |
| [S15](sprints/S15.md) | Piloto e versão 1.0 | P1 | S06, S07, S14 |

P0 protege a base. P1 habilita o piloto. P2 testa uma hipótese ou capacidade opcional. Só marque uma tarefa concluída com evidência. Use `python DOC/verificar.py` para conferir dependências, links e progresso.

## Como aproveitar uma sessão curta

Se houver tempo para uma única tarefa, entregue S01-1 com teste de isolamento. Depois de S01, a equipe pode trabalhar em S02, S03 e S04 separadamente. Se houver apenas uma pessoa, a ordem indicada evita trabalho simultâneo. Nenhuma sprint exige ter todas as ferramentas instaladas.

