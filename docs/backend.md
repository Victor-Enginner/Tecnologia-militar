# Midgard Brasil 0.5 · execução local

A API FastAPI serve a interface em [127.0.0.1:8789](http://127.0.0.1:8789/), a documentação interativa em [/docs](http://127.0.0.1:8789/docs) e a telemetria simulada em /events. O ambiente local de Victor inclui uma instalação portátil de PostgreSQL 17 e PostGIS 3.7. Os binários, credenciais, ambiente virtual e dados importados ficam fora do Git. O instalador local Iniciar-Midgard.cmd reconhece o ambiente preparado nesta máquina.

## Reproduzir em outro computador

Use Python 3.12 e PostgreSQL 17 com PostGIS disponível. Em uma instalação sua, crie uma base midgard pertencente a um papel com permissão de criar tabelas e índices. Como administrador, execute o seguinte dentro dessa base.

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
SELECT postgis_version();
```

No PowerShell, a partir da raiz do repositório, aponte DATABASE_URL para a base. O exemplo usa a porta padrão de PostgreSQL. Substitua os valores e codifique caracteres especiais da senha na URL. Não publique a conexão.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:DATABASE_URL = 'postgresql://USUARIO:SENHA@127.0.0.1:5432/midgard'
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8789
```

O esquema [schema.sql](../backend/schema.sql) é aplicado na inicialização. Abra o painel, expanda **Histórico · INPE**, escolha uma data passada e use **Importar do INPE**. Uma instalação nova começa sem observações. Um dia válido para experimentar é 19/12/2026. A consulta usa o centro do globo no instante do clique e preserva a câmera. Repita após navegar para outra área. Para reabrir o histórico, escolha um dia salvo, o raio desejado e **Consultar dia salvo**. A lista de dias contém apenas dias com registros.

## Contrato e origem

| Rota | Uso |
|---|---|
| GET /api/health | Confere PostGIS |
| POST /api/inpe/AAAA-MM-DD | Baixa o CSV diário brasileiro. Contagens de linhas recebidas e novas inserções |
| GET /api/days | Dias UTC e contagens no banco |
| GET /api/history?day=2026-12-19&x=-43&y=-22&km=250&limit=150 | Total no raio e ocorrências mais recentes. Longitude x, latitude y. Limite máximo 500 |

O [INPE](https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/diario/Brasil/) publica focos observados por satélites. O campo data_hora_gmt é interpretado em UTC. A geometria é Point EPSG:4326. ST_DWithin usa geography e metros, com índice GiST. A chave fonte e ID impede duplicação. Uma nova leitura de um ID existente mantém o registro original. Não se trata de um histórico de revisões. Focos são detecções térmicas, não uma contagem de incêndios independentes.

O dia atual pode estar incompleto. A interface traz até 150 pontos por consulta e identifica o total. Exportar baixa só o conjunto filtrado carregado. Consultas seguintes substituem o recorte em memória, preservando os dias no banco. Exemplos e sismos USGS continuam em memória. O histórico persistente desta versão cobre INPE. A opção de 6.000 km é um raio amplo, não um filtro de fronteira.

## Testes e limites

Execute **node --test**. Para rodar a suíte Python, configure TEST_DATABASE_URL para uma base descartável chamada midgard_test com PostGIS. Os testes truncam a tabela observations nessa base. Use **python -m unittest discover -s tests -v**. Para Playwright, configure MIDGARD_URL como http://127.0.0.1:8789/ e consulte [qualidade](qualidade.md). O servidor Node da versão anterior na porta 8788 permanece disponível para o teste isolado do Canvas e não oferece histórico.

Serviço local, sem autenticação ou gestão de usuários. Não exponha na internet. Para operação multiusuário faltam autenticação, controle de uso, migrações versionadas, monitoramento e política de cópias de segurança.
