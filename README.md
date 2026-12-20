![Midgard Brasil · laboratório de Victor Borsari](docs/capa.svg)

# Midgard Brasil

**Projeto de Victor Borsari** · Engenharia geoespacial, sistemas distribuídos e visão computacional aplicados à defesa civil.

[Executar](#executar) · [Primeiro experimento](#primeiro-experimento) · [Trilha e fontes](docs/laboratorio.md) · [Contribuir](CONTRIBUTING.md)

## Onde a água avançou?

Um rio já continha água antes da cheia. Como separar o leito habitual da expansão? O laboratório compara duas imagens sintéticas, destaca mudanças e mostra cada erro contra uma referência conhecida.

| Área | Implementação na v0.1 | Próximo experimento |
|---|---|---|
| 🟩 Geoespacial | Grade local de 480 × 300 células e cálculo em hectares | Validar projeção e alinhamento de dois GeoTIFFs |
| 🟪 Sistemas distribuídos | Servidor HTTP, fluxo SSE e rejeição de duplicatas | Medir mensagens perdidas após uma desconexão |
| 🟧 Visão computacional | Segmentação por NDWI e avaliação por IoU | Comparar com um modelo treinado em cenas distintas |

## Executar

Baixe o ZIP da branch, extraia os arquivos e abra **index.html** no navegador. O painel funciona offline. Para experimentar a comunicação entre processos, execute na raiz com Node.js 24, sem instalar pacotes:

```sh
node --test
node server.js
```

Abra [127.0.0.1:8787](http://127.0.0.1:8787) em duas abas. Compare o número da amostra nas duas telas. O servidor emite uma leitura a cada dois segundos. Encerre com Ctrl+C. Em arquivo local, cada aba simula seu próprio relógio.

## Primeiro experimento

1. Compare **Antes** e **Depois**. Anote onde você espera encontrar expansão.
2. Abra **Erros** com o limiar 0,10. Salve o CSV.
3. Mova o controle até 0,00 e exporte outra vez. Qual custo aumentou ao recuperar mais pixels de água?

| Limiar | Área estimada | Falsos positivos | Pixels perdidos | IoU |
|---|---:|---:|---:|---:|
| 0,10 | 139,05 ha | 1.542 | 6.521 | 60,53% |
| 0,00 | 241,60 ha | 6.514 | 1.238 | 69,48% |

O limiar menor recupera 5.283 pixels antes perdidos e inclui 4.972 falsos positivos adicionais. A referência sintética tem 188,84 ha. A maior IoU ainda pode coexistir com uma área superestimada.

**Limites** · A paisagem é fictícia, sem coordenadas reais. A telemetria é independente das imagens. O algoritmo usa uma regra espectral, sem modelo treinado ou conexão à Vantor. Uso educacional, sem validação para emergências.

Veja o [caderno de prática](docs/laboratorio.md) para passar do exemplo sintético a um estudo do Rio Grande do Sul.
