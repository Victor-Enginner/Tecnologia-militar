# Foco cartográfico e comparação visual

## Rótulos de municípios

[Catálogo de Kelvin S. do Prado](https://github.com/kelvins/municipios-brasileiros) · [Licença MIT](municipios-LICENSE.txt). A versão empacotada contém 5.571 linhas com nome, longitude, latitude, indicador de capital e código municipal. Não é uma delimitação legal das cidades. Em Terra 3D, abra a lista de destinos e digite parte do nome para localizar uma sede brasileira.

Em [labels.js](../labels.js), o mesmo algoritmo organiza os nomes no Cesium e no Canvas. A distância normalizada ao centro da tela define tamanho, opacidade e raio do desfoque. Perto do centro, os caracteres permanecem nítidos. No limite da tela, o desfoque chega a 1,15 pixel. O cálculo afeta apenas o texto. A escala determina quais cidades participam da seleção. Os rótulos mais relevantes reservam espaço antes dos demais. O limite é 28 em telas largas e 10 em telas estreitas.

A projeção usa coordenadas aproximadas da sede no elipsoide, sem teste de oclusão por montanhas. A indicação de sede próxima em zoom urbano não equivale a identificar um bairro ou confirmar limites municipais. As cidades de fora do Brasil não participam desse catálogo.

**Exercício** · Centralize a região metropolitana do Rio e afaste a câmera até ver também Niterói e São Gonçalo. Arraste a câmera para uma cidade periférica. Observe a troca de nitidez. Desative Nomes de cidades e verifique se a textura de satélite permanece igual.

## Mosaicos históricos

Abra **Comparar imagens** em Terra 3D. Escolha o centro atual ou Porto Alegre e duas datas em ordem crescente. Arraste o divisor ou use as setas do teclado. À esquerda fica a cena A e à direita a B. Um novo recorte só aparece depois que as duas imagens carregam.

[ NASA GIBS](https://www.earthdata.nasa.gov/eosdis/science-system-description/eosdis-components/gibs) · [Worldview](https://worldview.earthdata.nasa.gov/). Camada MODIS Terra Corrected Reflectance True Color, matriz GoogleMapsCompatible_Level9, nível 9. A e B usam os mesmos nove blocos Web Mercator. O centro é aproximado pela grade. As imagens são obtidas pela rede sem arquivamento no PostgreSQL. A escala regional é independente do zoom da câmera. Datas válidas podem ter cobertura insuficiente. A comparação visual não segmenta alagamentos nem confirma causalidade. O laboratório NDWI usa outra fonte, inteiramente simulada.
