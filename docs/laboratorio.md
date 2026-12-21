# Caderno de prática · Midgard Brasil

## 01 · Geometria e visão

Abra [core.js](../core.js). Em scene(), a geometria do rio define a referência. As bandas simuladas incluem solos escuros e água turva que podem se confundir. A imagem colorida é uma representação da cena. A classificação usa as bandas simuladas.

O [NDWI de McFeeters](https://doi.org/10.1080/01431169608948714) divide a diferença entre verde e infravermelho próximo pela soma dessas bandas. Em measure(), um pixel entra na expansão quando estava no limiar ou abaixo dele e depois o ultrapassou. Uma soma zero invalida a leitura.

Cada pixel ocupa 100 m². Multiplique a contagem por 0,01 para obter hectares. Se dobrar o lado da célula mantendo a mesma máscara, a área quadruplica. Teste em uma cópia e identifique quais rótulos da interface também precisam mudar.

A IoU é TP / (TP + FP + FN). TP conta acertos de expansão, FP conta alarmes falsos e FN conta omissões. Nesta implementação a união vazia resulta em zero. Compare 0,00, 0,10 e 0,20. Registre uma hipótese antes de medir. A cena usada para escolher o limiar não mede generalização.

## 02 · Comunicação

Leia [server.js](../server.js) e procure EventSource em [app.js](../app.js). O servidor transmite {seq, meters} por HTTP em um só sentido. A ordem é validada por conexão. Ao reconectar, o cliente aceita uma nova sequência. Não há histórico persistente.

Interrompa o servidor e observe o estado da estação. Reinicie e confira a retomada. Como exercício, conte saltos de sequência durante uma sessão e teste as entradas 10, 10, 12, 11. O resultado esperado é uma lacuna e duas mensagens descartadas. Para evoluir, compare SSE com tópicos de um [broker MQTT local](https://mosquitto.org/).

## 03 · Dados reais do Rio Grande do Sul

1. Estude a [comparação da NASA em Porto Alegre](https://science.nasa.gov/earth/earth-observatory/floods-engulf-porto-alegre-152795/). Identifique uma mudança e uma possível confusão visual.
2. Consulte o [Open Data Program da Vantor](https://vantor.com/company/open-data-program/) e o [índice comunitário Brazil-Flooding-May24](https://github.com/opengeos/maxar-open-data/blob/master/datasets.csv). Confirme disponibilidade, atribuição e licença de cada cena. O programa indica CC BY-NC 4.0. Mantenha os arquivos brutos fora do Git.
3. Em [QGIS](https://qgis.org/), registre sensor, data, bandas, escala radiométrica, projeção, resolução e cobertura de nuvens. Verifique se há verde e infravermelho próximo. Uma prévia RGB não fornece o infravermelho. Uma alternativa é Sentinel-2 L2A no [Copernicus Browser](https://browser.dataspace.copernicus.eu/), bandas B03 e B08.
4. Alinhe as grades em projeção métrica adequada à área, corrija escalas e offsets conforme os metadados e mascare nuvens, sombras e dados ausentes nas duas datas. Compare com polígonos independentes e documente incertezas. O painel atual não importa GeoTIFF.
5. Só depois compare a regra com uma rede de segmentação. Separe treino e teste por região e evento. Publique IoU, erros, tempo de inferência e limitações para ambas as abordagens.

## 04 · Verificação da interface

Inspirado em [Lu et al., WebGen-Bench](https://arxiv.org/abs/2505.03733), use uma ação e um resultado observável por teste. O artigo trata de avaliação de sites.

| Ação | Resultado esperado |
|---|---|
| Abrir index.html | Simulação local, área de 139,05 ha |
| Selecionar Erros | Falsos positivos em laranja e omissões em lilás |
| Levar o limiar a zero | Área de 241,60 ha |
| Baixar CSV | Cabeçalho e uma linha com limiar, área e métricas |
| Abrir pelo servidor | Contador SSE avança e as imagens permanecem fixas |

