# Midgard 0.8 · mapa público e coleta sem navegador

## Medições brasileiras

O workflow Coleta ambiental executa `python -m backend.brasil DIRETORIO` e salva a última observação válida de cada ponto em brasil.json na branch dados-ambientais. As revisões ficam no Git. O calendário do mapa é exclusivo do INPE. A v0.8 lê essas novas séries pelo arquivo, inclusive no Docker, sem criar histórico delas no PostGIS.

| Fonte | Cobertura prevista | Leitura |
|---|---|---|
| [SGB/SACE](https://sace.sgb.gov.br/index_bacias_monitoradas.php) | Rio Branco, Xapuri, Manaus, Encantado e Estrela | Nível em cm e referência de inundação do próprio posto. Horários sem fuso interpretados como Brasília (UTC−3), uma hipótese que exige conferência. |
| [NOAA Aviation Weather Center](https://aviationweather.gov/data/api/) | 27 aeroportos brasileiros selecionados | Temperatura do ar em °C do boletim METAR. Não representa toda a cidade. |
| [SiMCosta / FURG](https://simcosta.furg.br/home) | RJ-4, Rio de Janeiro | Altura significativa de onda em metros. Dados cortesia do Sistema de Monitoramento da Costa Brasileira, Universidade Federal do Rio Grande. |
| [NOAA NDBC / PIRATA](https://www.ndbc.noaa.gov/station_page.php?station=31003) | Boia 31003, Atlântico ao largo do Nordeste | Vento em m/s ou temperatura do ar em °C. Integra uma rede internacional. |

As coordenadas de rios e da RJ-4 são as cadastradas nos mapas dos provedores. A comparação de cota não confirma extensão de inundação ou risco individual. Consulte a Defesa Civil para orientações. O SGB publica HTML e o SiMCosta pode recusar conexões. Mudanças nas fontes exigem revisar os adaptadores.

O navegador verifica a cada dez minutos com a aba visível. O GitHub pode atrasar a coleta por horas. Uma leitura com mais de três horas, ou recuperada de uma cópia anterior, aparece como anterior. Após 24 horas ela sai do mapa. Se faltar a RJ-4 ou a leitura estiver antiga, o navegador tenta consultar diretamente o SiMCosta. A leitura direta só atualiza o dispositivo. As contagens do painel mostram recentes sobre previstas por fonte e o número de anteriores. O workflow registra aviso para cobertura parcial e falha se uma categoria inteira ficar sem leituras válidas. Um resultado vazio não comprova ausência de cheias.

Para conferir, filtre SGB e compare o horário, o nível e a cota de um ponto com seu relatório no campo url do arquivo. Exporte GeoJSON e confira a origem e o horário. A ação Atualizar Brasil relê o arquivo remoto, sem disparar uma coleta no servidor.

## Publicação estática

Em Settings → Pages, selecione GitHub Actions como fonte. O workflow Midgard Pages testa e empacota o frontend em cada push na main. Para repetir uma publicação, use Run workflow na main. Para reverter, reverta o commit da interface e acompanhe a nova execução. Os dados são independentes da publicação do site.

O navegador lê status.json e os JSONL necessários em raw.githubusercontent.com. O índice files indica quantos registros existem por fonte e dia. Um arquivo sem índice ou com contagem divergente é tratado como indisponível. Um zero confirmado é uma resposta válida. Não há token no cliente. As consultas INPE usam distância de grande círculo em quilômetros e podem diferir do PostGIS nas bordas. Os sismos cobrem as 24 horas anteriores à coleta mais recente do USGS. O arquivo pode conter registros posteriormente retirados pela fonte.

Com a aba visível, o painel verifica o INPE a cada dez minutos e o USGS a cada cinco. Atrasos de agendamento, cache, rede ou da própria fonte são possíveis. Se os dados parecerem antigos, compare o horário do coletor com o arquivo e o histórico de Actions. O globo requer WebGL 2 e acesso aos provedores de imagens. O Pages serve arquivos estáticos, sem executar FastAPI ou PostgreSQL.

Para testar localmente, rode node server.js e abra http://127.0.0.1:8788/?archive=1. Selecione USGS, atualize e confirme que o filtro continua ativo. Desconecte a rede e repita. O painel deve sinalizar a falha e manter a lista anterior.

## Coleta pública com orçamento zero

O workflow [Coleta ambiental](https://github.com/Victor-Enginner/Tecnologia-militar/actions/workflows/collect.yml) roda em ubuntu-latest no repositório público, sem runner pago, sem armazenamento de artefatos de Actions e sem serviço de hospedagem contratado. A frequência solicitada é nos minutos 07, 17, 27, 37, 47 e 57 de cada hora UTC. Também admite Run workflow na main. Um push na main que modifique os arquivos de coleta dispara a primeira execução.

Consulte [status.json](https://github.com/Victor-Enginner/Tecnologia-militar/blob/dados-ambientais/status.json) e a [branch de dados](https://github.com/Victor-Enginner/Tecnologia-militar/tree/dados-ambientais). Os arquivos inpe/AAAA-MM-DD.jsonl e usgs/AAAA-MM-DD.jsonl têm uma linha por identificador. Cada linha contém origem, identificador, local, leitura, instante UTC, longitude e latitude. As fontes são o [INPE](https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/diario/Brasil/) e o [USGS](https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson). Focos de calor não são contagens de incêndios independentes.

- attempt indica a tentativa. success é a última execução bem-sucedida. latest é a hora da última observação disponível. error identifica falha. O campo count indica o tamanho do lote retornado, não o total histórico.
- A rotina lê o INPE do dia, reconcilia o dia anterior uma vez por dia após sucesso e lê as últimas 24 horas do USGS. Observações revisadas substituem o mesmo ID no arquivo daquele dia. Quedas prolongadas podem deixar lacunas. Os arquivos preservam registros que desapareçam do feed. Não os trate como catálogo final revisado.
- O GitHub pode atrasar ou descartar execuções. Em repositórios públicos, 60 dias sem atividade podem desativar o agendamento. Confira a última execução e o crescimento da branch periodicamente. Para pausar, desative o workflow no GitHub. Se necessário, reative e execute manualmente. Não há garantia de disponibilidade contínua.
- O agendamento usa permissão de escrita apenas no job de publicação. A branch de dados não dispara a CI da aplicação. A coleta não usa arquivos privados, cartão ou credenciais externas. As regras de gratuidade dependem de o repositório continuar público e usar runners padrão. [Agendamento](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) · [Cobrança](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
- O arquivo remoto é independente do PostGIS da máquina. O GitHub não fornece uma API FastAPI permanente. Ao abrir o Midgard local, consulte a data desejada ou importe os dias pelo histórico do INPE. Para examinar os arquivos públicos sem banco, use um clone raso separado da branch dados-ambientais.

## Docker Compose em uma máquina Linux com Docker

Na raiz do projeto, com Python 3 e Compose v2, use os comandos abaixo. O primeiro gera duas senhas aleatórias em um arquivo local ignorado pelo Git. Execute-o apenas na primeira instalação. Guarde o .env com segurança junto do backup. O banco do Compose começa vazio, separado do banco portátil do Windows.

```sh
python3 -m backend.configure
docker compose config --quiet
docker compose up -d --build --wait
docker compose ps
curl -fsS http://127.0.0.1:8789/api/collector
docker compose logs --tail=30 worker
```

O endereço é [127.0.0.1:8789](http://127.0.0.1:8789/). Para coexistir com outro servidor local, acrescente MIDGARD_PORT=8790 ao .env e use a porta 8790. O banco usa volume nomeado. A API escuta somente no loopback do host. Não abra a porta para a internet. Não há autenticação multiusuário.

A API e o worker compartilham uma imagem sem privilégios de administrador. O banco cria a extensão PostGIS e um papel separado para a aplicação. O worker agenda INPE a cada 600 segundos após a conclusão e USGS a cada 300. Em falha, tenta de novo após aproximadamente um minuto. O heartbeat mede o processo. Confira também o campo problem em /api/collector. O Docker reinicia processos encerrados, mas marcar unhealthy sozinho não reinicia o contêiner.

Para parar sem apagar dados, use docker compose down. Para reiniciar a coleta, use docker compose up -d. Evite down -v. Antes de trocar versões, faça backup e teste a restauração em outra base.

```sh
docker compose exec -T db pg_dump -U postgres -Fc midgard > midgard.dump
```

Não versionar cópias de segurança. Não altere senhas do .env sem alterar também os papéis já existentes no volume.

## Escolha de hospedagem

[Altare Workstations](https://docs.altare.gg/workstations) oferece Linux e Docker, porém o programa gratuito beta tem vagas limitadas e [desligamento por ociosidade](https://docs.altare.gg/workstations/auto-stop). O suporte do Postgres gerenciado à extensão PostGIS não foi confirmado. Não há dependência do Altare nesta versão. O Compose precisa de um host ligado para servir o mapa e a API. A coleta do GitHub é o caminho independente do PC.

## Recuperação

Se o coletor for interrompido, confira primeiro o histórico de Actions ou /api/collector conforme o ambiente. Corrija a fonte, repita a coleta e compare IDs com o dia anterior. Para reverter o código, use uma branch baseada no último commit validado preservando a branch de dados e o volume. Para executar apenas um ciclo contra uma DATABASE_URL já configurada, use python -m backend.worker --once.
