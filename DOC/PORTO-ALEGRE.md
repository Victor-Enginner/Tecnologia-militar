# Experimento reproduzível · Porto Alegre

**Hipótese** — Há locais onde a água cobre em maio de 2024 áreas que estavam secas em abril. Medir apenas a região observável comum. Uma diferença de cor pode resultar de nuvem, sombra, iluminação ou sedimento.

## Hoje · verificação qualitativa

Na Terra 3D, abra Comparar imagens e selecione Porto Alegre. Compare os mosaicos MODIS Terra de 20/04 e 06/05/2024. Registre no mínimo um trecho interpretável e uma área ambígua. Consulte o [relato independente da NASA](https://science.nasa.gov/earth/earth-observatory/floods-engulf-porto-alegre-152795/). As datas e os sensores do relato podem diferir dos mosaicos. O divisor não calcula hectares.

## S04 · consulta de metadados já experimentada

[Repetir a consulta STAC](https://stac.dataspace.copernicus.eu/v1/search?collections=sentinel-2-l2a&bbox=-51.27,-30.10,-51.15,-29.98&datetime=2024-03-01T00:00:00Z/2024-05-31T23:59:59Z&limit=100). A caixa de estudo em graus é oeste −51,27, sul −30,10, leste −51,15, norte −29,98. Não representa os limites administrativos da cidade.

| ID retornado no catálogo | Nuvens da cena | Uso proposto |
|---|---:|---|
| S2A_MSIL2A_20240418T132241_N0510_R038_T22JDM_20240418T182952 | 0,01% | Candidata anterior |
| S2A_MSIL2A_20240521T133151_N0510_R081_T22JDM_20240521T204601 | 4,09% | Candidata posterior, órbita diferente |
| S2B_MSIL2A_20240513T132229_N0510_R038_T22JDM_20240513T153222 | 99,49% | Teste de recusa por cobertura insuficiente |

Os registros foram encontrados por consulta de metadados. A disponibilidade de bandas para download, a área válida comum e o alinhamento ainda precisam de validação. O dia 21 não representa necessariamente o pico da cheia. Use outras datas se as candidatas não servirem.

## S05 e S06 · lista de verificação

- [ ] Verificar no [Copernicus Browser](https://browser.dataspace.copernicus.eu/) a cobertura da área em ambas as datas e identificar nuvens locais.
- [ ] Confirmar ativos B03_10m, B08_10m e SCL_20m. Verificar escalas, offsets, resolução e NoData por item. Aplicar a SCL por vizinho mais próximo e documentar as classes excluídas.
- [ ] Criar uma grade comum em CRS métrico adequado. Avaliar EPSG:32722 para a área. Verificar deslocamento de feições estáveis no QGIS e registrar a tolerância adotada.
- [ ] Aplicar NDWI = (verde − infravermelho próximo) / (verde + infravermelho próximo) somente na máscara válida comum e com denominador válido. Expansão é água em B e ausência de água em A.
- [ ] Calcular hectares pela área efetiva da célula e informar também a fração não observada. Dado ausente não é terreno seco.
- [ ] Salvar IDs, hash de entrada, horário, licença, parâmetros, métricas e versão do código. Não enviar imagens ou credenciais sem permissão. Não usar o limiar calibrado em dados sintéticos como resultado real.
