# De onde partimos

A ideia inicial usava o nome ATLAS. Victor Borsari escolheu Midgard Brasil. O produto de estudo combina engenharia geoespacial, sistemas distribuídos e visão computacional. O primeiro problema foi medir a expansão de água durante enchentes. O Rio Grande do Sul continua sendo o caso de referência para sair de imagens sintéticas e trabalhar com cenas observadas.

| Marco | Evidência no Git | O que conferir |
|---|---|---|
| 0.1 | [e7c910f](https://github.com/Victor-Enginner/Tecnologia-militar/commit/e7c910f09e6cf75fc7629884f5812da4fb618e9c) | NDWI em grade sintética, IoU, CSV e telemetria SSE simulada |
| 0.2 | [81c3459](https://github.com/Victor-Enginner/Tecnologia-militar/commit/81c345905d295c1eecbce2cdef05545643dc7075) | Canvas offline, NASA Black Marble 2016, fronteiras e sismos USGS por consulta manual |
| 0.3 | [8f1da58](https://github.com/Victor-Enginner/Tecnologia-militar/commit/8f1da58ed49069cbe4ee2c81f3734bf73121396d) | CesiumJS e WebGL, imagens e terreno Esri, navegação por cidades |
| 0.4 | [a81717f](https://github.com/Victor-Enginner/Tecnologia-militar/commit/a81717f3dd53c31e8680aaabf2e0017f57e91898) | Catálogo compartilhado, seleção por ID, filtros, distância, GeoJSON e testes de interface |
| 0.5 | [ce4028d](https://github.com/Victor-Enginner/Tecnologia-militar/commit/ce4028d597325abb98b2eaf0afece85c282be7b8) | FastAPI, PostGIS, histórico do INPE, 5.571 entradas municipais e comparação MODIS por divisor |

## Verificação registrada na v0.5

- Na máquina original, os dias UTC 18 e 19/12/2026 retornaram 6.789 e 6.161 registros INPE. A segunda importação do dia 19 inseriu zero duplicatas. Essas contagens são evidência local, não uma fixture nem promessa de resultado futuro. O Git não contém o banco.
- Havia 11 testes Node e 4 de Python com banco isolado, além de quatro combinações de mapa e resolução em Chrome. [Execução de CI da v0.5](https://github.com/Victor-Enginner/Tecnologia-militar/actions/runs/50670844734). Diferencie teste local de teste em CI.
- API principal em 127.0.0.1:8789. A interface interativa da API fica em /docs. O servidor Node em 8788 é compatibilidade. O modo offline não baixa eventos nem imagens novas sem rede.
- O histórico persiste só focos térmicos do INPE. A consulta traz até 150 pontos na interface e a API aceita até 500. GeoJSON exporta o filtro carregado. USGS, filtros e seleção são de sessão.
- As imagens Esri são mosaicos de datas variáveis. O comparador usa mosaicos NASA GIBS. A lógica NDWI atual usa dados fictícios. Não há segmentação real de enchentes, edifícios fotogramétricos próprios, sensores físicos, MQTT ativo ou implantação pública.
- Interface em preto absoluto e vermelho neon. Preservar cor natural da imagem e nitidez no centro da câmera. O painel explicita simulação, origem e cobertura. Detecção térmica não equivale à confirmação de um incêndio independente.

## Referências e escopo

[Inventário das nove revisões](../docs/arquitetura/referencias.md). Na máquina de desenvolvimento, a pasta Referencias fica ao lado da pasta do projeto. Há oito clones rasos com código e um checkout documental parcial do SpiderFoot. O Git do Midgard registra as referências, não os clones.

A Palantir inspira vínculos e identidade. A Vantor inspira consulta por área e data. A Shield inspira cenários reproduzíveis. A Anduril inspira separação entre fontes. God's Eye View e OSIRIS orientam o globo. Ushahidi e Aleph orientam o fluxo de relatos e proveniência. ATAK CIV e FreeTAKServer são referências de organização. A existência de código público não fornece acesso ao núcleo proprietário dessas empresas.

[WebGen-Bench](https://arxiv.org/abs/2505.03733) foi usado como referência metodológica para especificar uma ação e um resultado visível. O objetivo educacional permanece explicar a decisão, o teste e o exercício em cada entrega.
