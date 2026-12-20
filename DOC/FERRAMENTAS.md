# Decisão de ferramentas

A prioridade é completar o fluxo de dados geoespaciais do Brasil e validar os resultados. Não instalar tudo por padrão. Uma ferramenta entra quando resolve um problema com dado disponível, licença compatível, teste e custo de manutenção claros.

## Núcleo e próximas dependências

| Recurso | Situação | Decisão e prova de utilidade |
|---|---|---|
| [CesiumJS](https://cesium.com/platform/cesiumjs/), WebGL e Canvas | Em uso | Manter globo online e alternativa offline. Medir desempenho em S01 e S09 antes de migrar |
| [PostGIS](https://postgis.net/), PostgreSQL, FastAPI | Em uso | Concentrar histórico e consultas espaciais. Criar migrações e paginação em S02 |
| [INPE](https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/diario/Brasil/), [USGS](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) | Em uso | Manter origens e tempos distintos. Incluir séries hidrológicas brasileiras em S07 |
| [NASA Worldview](https://worldview.earthdata.nasa.gov/) e GIBS | Comparador GIBS em uso | Worldview é conferência independente. Usar a mesma data e o mesmo produto. Não usar RGB como fonte de NIR |
| [QGIS](https://qgis.org/) | Próximo recurso de bancada | Abrir GeoJSON e validar CRS e áreas. Uso manual, sem dependência no servidor |
| [Copernicus Browser](https://browser.dataspace.copernicus.eu/) e [STAC](https://documentation.dataspace.copernicus.eu/APIs/STAC.html) | S04 | Consultar Sentinel-2, inventariar cenas e reproduzir o caso de Porto Alegre. Catálogo e acesso aos ativos são etapas diferentes |
| [PySTAC Client](https://pystac-client.readthedocs.io/en/stable/) e [PySTAC](https://pystac.readthedocs.io/) | S04, opcionais | Usar pystac-client para busca e pystac para objetos STAC se o adaptador HTTP já presente não bastar. Não presumir que stac-py é o nome desses pacotes |
| [Rasterio](https://rasterio.readthedocs.io/en/stable/topics/reproject.html) e [GDAL](https://gdal.org/) | S05 | Processar janelas pequenas, máscaras e projeções. Fixar combinação de versões após teste. Evitar instalar duas distribuições nativas incompatíveis |
| [Sentinel Hub](https://documentation.dataspace.copernicus.eu/Quotas.html) | Alternativa | Só adicionar processamento remoto se a leitura direta de ativos for insuficiente. Verificar autenticação, permissões, cotas e custo reais |
| [Vantor Open Data](https://vantor.com/company/open-data-program/) | Estudo de caso opcional | Verificar ativação, cobertura, bandas e atribuição. O programa indica CC BY-NC 4.0. Avaliar compatibilidade antes de redistribuir. Não presumir acesso ao Hub comercial |
| [Planet](https://www.planet.com/industries/education-and-research/) | Condicional | O programa educacional possui critérios de elegibilidade. Não bloquear o projeto aguardando aprovação |

## Experimentos condicionais

| Grupo | Decisão |
|---|---|
| [Eclipse Mosquitto](https://mosquitto.org/), MQTT, ESP32, Raspberry Pi | S08. Primeiro medir lacunas em uma estação ambiental simulada. MQTT chega ao backend e SSE continua servindo a tela |
| [OpenDroneMap](https://docs.opendronemap.org/), ortomosaicos e 3D Tiles | S12. Só implementar processamento fotogramétrico quando houver acervo autorizado, metadados e capacidade de processamento |
| Leaflet, MapLibre | Manter em avaliação para mapas 2D se Canvas deixar de atender a navegação local. Evitar um terceiro renderizador sem teste comparativo |
| OpenCV, PyTorch, YOLO, PaddlePaddle, MLflow | S11. Priorizar segmentação de água com validação independente. Caixas de detecção não medem bem superfícies irregulares. Comparar um framework por vez |
| Falcon e outros modelos de linguagem locais | Adiar até existir uma coleção de perguntas ambientais com respostas verificáveis. O modelo não substitui o catálogo, a procedência ou a avaliação |
| OpenCTI, Ushahidi, Aleph, FreeTAKServer, ATAK CIV, OSIRIS, God's Eye View | Referências em S03, S10 e S13. Ver [revisões estudadas](../docs/arquitetura/referencias.md) antes de copiar qualquer componente |
| Reticulum e Meshtastic | Só reavaliar se um ensaio de campo autorizado mostrar uma lacuna de conectividade não resolvida por armazenamento local e sincronização posterior |

## Fora do escopo do piloto

- ArduPilot, PX4, QGroundControl, MAVLink, DJI SDK, OpenHarmony e Apollo não são necessários para abrir ortomosaicos, validar enchentes ou registrar estações ambientais. Não há requisito de controlar veículos.
- AERIS-10, GNU Radio, OpenCPI, HackRF, USRP, SoapySDR, radar, SIGINT e guerra eletrônica não são dependências do fluxo ambiental. Nenhuma instalação ou integração prevista.
- ALEAPP, iLEAPP, Cellebrite, SpiderFoot e pesquisa de redes ou dispositivos pessoais não resolvem as histórias de usuário priorizadas.
- Índices como awesome-defense e alegações sobre governos, patrocinadores, autoria nacional ou equivalência de projetos não foram validados como evidência de capacidade. Evitar transformar origem alegada em requisito. Avaliar documentação, manutenção, licença e testes por projeto.

A lista descreve decisões de engenharia para o Midgard. Ela não é um inventário de instalações. O ambiente original não é Kali. Não executar blocos de instalação copiados de terceiros sem validar plataforma e necessidade.
