![Midgard Brasil · laboratório de Victor Borsari](docs/capa.svg)

# Midgard Brasil

**Projeto de Victor Borsari** · Engenharia geoespacial, sistemas distribuídos e visão computacional aplicados à defesa civil.

[Executar](#executar) · [Primeiro experimento](#primeiro-experimento) · [Trilha e fontes](docs/laboratorio.md) · [Contribuir](CONTRIBUTING.md)

## v0.8 · Rios, estações e boias

[Abrir o Midgard Brasil no GitHub Pages](https://victor-enginner.github.io/Tecnologia-militar/) · [Publicações e testes do site](https://github.com/Victor-Enginner/Tecnologia-militar/actions/workflows/pages.yml)

O site é publicado a partir da branch `main`. Após a publicação, o GitHub Actions testa o globo 3D e a leitura dos dados em larguras de 1440 e 390 pixels. A coleta ambiental roda separadamente e pode sofrer atrasos. Confira a hora da coleta antes de interpretar os eventos.

O mapa 3D consulta a branch de dados diretamente. No painel de camadas, confira a data UTC e a hora da coleta. Para consultar outra região, mova o globo, abra **Calendário · INPE**, escolha o dia e o raio e consulte o recorte. **Hoje · Brasil** retoma a atualização automática. O mapa mostra os 150 focos mais recentes do recorte e informa o total.

Em **Brasil · medições**, clique na fonte para filtrar os pontos. Cada ponto apresenta horário UTC e unidade. O painel separa medições recentes das anteriores. A camada de rios compara o nível com a cota de inundação de cada posto. Não use essa comparação como alerta oficial. A cobertura é parcial.

Os mapas 3D e 2D usam o [arquivo brasileiro](https://github.com/Victor-Enginner/Tecnologia-militar/blob/dados-ambientais/brasil.json). Somente o laboratório NDWI usa uma estação simulada. Veja as [fontes, horários e limitações](docs/operacao.md).

## v0.6 · Coleta ambiental automática

O GitHub Actions consulta focos de calor do INPE e sismos globais do USGS a cada dez minutos, sujeito a atrasos e falhas. A coleta independe do PC. Confira o horário da observação e a última consulta bem-sucedida antes de usar os dados.

[Estado das fontes](https://github.com/Victor-Enginner/Tecnologia-militar/blob/dados-ambientais/status.json) · [Execuções](https://github.com/Victor-Enginner/Tecnologia-militar/actions/workflows/collect.yml) · [Instalação Docker e recuperação](docs/operacao.md)

O Docker Compose executa mapa, API, PostGIS e coletor em um computador ligado. O arquivo público e o banco local são independentes.

## Continuidade do projeto

[Plano de sprints](DOC/README.md) · [Como assumir uma tarefa](DOC/CONTINUIDADE.md) · [Ferramentas](DOC/FERRAMENTAS.md) · [Porto Alegre](DOC/PORTO-ALEGRE.md)

## Hoje · atualização automática

Na Terra 3D com FastAPI na porta 8789, abra a página para consultar o INPE do dia UTC e os sismos USGS das últimas 24 horas. A guia visível repete a consulta a cada 10 e 5 minutos, respectivamente. A publicação pode ter atraso. O calendário acompanha a virada UTC. Selecionar um recorte histórico pausa o INPE até clicar em Hoje. O comparador abre ontem e hoje em UTC, sem garantia de cobertura. A janela histórica de 2024 abaixo é um exercício opcional.

## Midgard 0.5 · Brasil em foco

[Instalar FastAPI e PostGIS](docs/backend.md) · [Nomes e comparação de imagens](docs/visualizacao.md) · [Biblioteca de referências](docs/arquitetura/referencias.md)

1. Execute a API e abra [Terra 3D](http://127.0.0.1:8789). Os rótulos municipais seguem o centro da câmera. Na camada Nomes de cidades, os textos periféricos têm menos contraste e nitidez.
2. Em **Histórico · INPE**, escolha a data e o raio. Importe as detecções ou consulte um dia já gravado no PostgreSQL. O recorte retorna até 150 observações e informa o total.
3. Em **Comparar imagens**, use Porto Alegre, 20/04/2024 e 06/05/2024. Deslize a divisória para comparar os mosaicos reais da NASA. Nuvens e resolução limitam a interpretação.

Este é um projeto de defesa civil de Victor Borsari. Os clones externos ficam na biblioteca de estudos local. As revisões e decisões de arquitetura estão documentadas no Git. A aplicação não integra plataformas militares proprietárias.

### Análise de ocorrências

[Arquitetura](docs/arquitetura/README.md) · [Referências e revisões](docs/arquitetura/referencias.md) · [Testes](docs/qualidade.md) · [Instruções para agentes](AGENTS.md)

Busque **Manaus** com a tecla /, escolha o resultado e clique em **Localizar**. Oculte Incêndios e atualize os sismos. A seleção, os filtros e a câmera permanecem no lugar. Os contadores separam registros recebidos e sismos no filtro. Erros mantêm os dados anteriores e permitem repetir a consulta.

Limpe os filtros e use **Ordenar por distância** para comparar as demais ocorrências com o ponto selecionado. O arquivo GeoJSON inclui apenas registros filtrados e identifica a origem de cada ponto. A lista inclui locais no outro hemisfério. A visibilidade da câmera não altera a exportação.

## Terra 3D

Na máquina preparada, execute **Iniciar-Midgard.cmd**. Para um clone novo, siga [a instalação](docs/backend.md). A visualização 3D requer internet e WebGL 2.

1. Escolha **Rio de Janeiro** e clique em **Explorar**. Aguarde a resolução se ajustar ao zoom.
2. Arraste para navegar, use a roda para aproximar e Ctrl + arraste para inclinar. Compare **Terreno 3D** ligado e desligado. A opção ×2 exagera as alturas apenas para visualização.
3. Use ⛶ para recolher os painéis e ⌖ para voltar à visão do planeta. **Offline** abre o globo simplificado.

[CesiumJS 1.132](https://cesium.com/learn/cesiumjs/) carrega via jsDelivr. As imagens de satélite e aéreas são do [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) e o relevo do [Esri Terrain3D](https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer). A cobertura, a resolução e a data variam por local. Não há vídeo ao vivo nem edifícios fotogramétricos. Os provedores recebem solicitações dos blocos vistos. Confira atribuições e condições dos serviços antes de implantar publicamente.

## Monitor global offline

Abra **offline.html** e arraste o globo. Use a roda ou os botões de zoom. Selecione um ponto ou busque Manaus e selecione o resultado e pressione Localizar para centralizar. O botão ⌖ retorna ao Brasil. No celular, abra Camadas ou Eventos no topo.

O globo usa projeção ortográfica em Canvas, com [NASA Earth Observatory / Joshua Stevens, Black Marble 2016, VIIRS Suomi NPP](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) e [Natural Earth Admin 0, 1:110m](https://www.naturalearthdata.com/). A imagem é histórica. As 17 ocorrências iniciais são fictícias. **Atualizar sismos USGS** exige internet e substitui os sismos simulados pela [consulta de magnitude 2,5 ou superior das últimas 24 h](https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson). A atualização é manual. As demais camadas continuam simuladas. Recarregue para restaurar a demonstração.

## Onde a água avançou?

Um rio já continha água antes da cheia. Como separar o leito habitual da expansão? O laboratório compara duas imagens sintéticas, destaca mudanças e mostra cada erro contra uma referência conhecida.

| Área | Implementação na v0.1 | Próximo experimento |
|---|---|---|
| 🟩 Geoespacial | Grade local de 480 × 300 células e cálculo em hectares | Validar projeção e alinhamento de dois GeoTIFFs |
| 🟪 Sistemas distribuídos | Servidor HTTP, fluxo SSE e rejeição de duplicatas | Medir mensagens perdidas após uma desconexão |
| 🟧 Visão computacional | Segmentação por NDWI e avaliação por IoU | Comparar com um modelo treinado em cenas distintas |

## Executar o laboratório

Baixe o ZIP da branch, extraia os arquivos e abra **lab.html** no navegador. O painel funciona offline. Com a API da v0.5 rodando, abra o NDWI em duas abas. Para uma alternativa sem banco, execute a versão Node.js 24 na porta 8788:

```sh
node --test
node server.js
```

Abra [127.0.0.1:8788](http://127.0.0.1:8788) em duas abas e abra o Laboratório NDWI em ambas. Compare o número da amostra nas duas telas. O servidor emite uma leitura a cada dois segundos. Encerre com Ctrl+C. Em arquivo local, cada aba simula seu próprio relógio.

## Primeiro experimento

1. Abra **Laboratório NDWI** e compare **Antes** e **Depois**. Anote onde você espera encontrar expansão.
2. Abra **Erros** com o limiar 0,10. Salve o CSV.
3. Mova o controle até 0,00 e exporte outra vez. Qual custo aumentou ao recuperar mais pixels de água?

| Limiar | Área estimada | Falsos positivos | Pixels perdidos | IoU |
|---|---:|---:|---:|---:|
| 0,10 | 139,05 ha | 1.542 | 6.521 | 60,53% |
| 0,00 | 241,60 ha | 6.514 | 1.238 | 69,48% |

O limiar menor recupera 5.283 pixels antes perdidos e inclui 4.972 falsos positivos adicionais. A referência sintética tem 188,84 ha. A maior IoU ainda pode coexistir com uma área superestimada.

**Limites** · A paisagem é fictícia, sem coordenadas reais. A telemetria é independente das imagens. O algoritmo usa uma regra espectral, sem modelo treinado ou conexão à Vantor. Uso educacional, sem validação para emergências.

Veja o [caderno de prática](docs/laboratorio.md) para passar do exemplo sintético a um estudo do Rio Grande do Sul.


