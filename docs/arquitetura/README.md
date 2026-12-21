# Arquitetura · Midgard Brasil 0.5

[Decisões](decisoes.md) · [Referências examinadas](referencias.md) · [Verificação](../qualidade.md) · [Laboratório](../laboratorio.md)

A versão 0.5 inclui [FastAPI e persistência espacial](../backend.md) e [projeção de nomes e comparação de cenas](../visualizacao.md). O servidor principal é backend/main.py em 8789. O servidor Node em 8788 é uma alternativa de compatibilidade.

## Como ler o projeto

| Responsabilidade | Arquivo | Limite |
|---|---|---|
| Exemplos | [sources/examples.js](../../sources/examples.js) | 17 pontos fictícios, sem horário do fenômeno |
| Integração | [sources/usgs.js](../../sources/usgs.js) | HTTP, validação do GeoJSON e conversão para ocorrências |
| Regras | [domain/catalog.js](../../domain/catalog.js) | Transições, filtros, distância e exportação. Sem DOM, rede ou câmera |
| Interface comum | [events.js](../../events.js) | Controles, lista, seleção, painel contextual, acessibilidade |
| Renderização | [earth.js](../../earth.js) e [map.js](../../map.js) | Cesium/WebGL e Canvas. Cada visualizador possui a própria câmera |
| Laboratório | [core.js](../../core.js) e [app.js](../../app.js) | NDWI, comparação com referência e telemetria |
| Transporte | [server.js](../../server.js) | Lista permitida de arquivos públicos e SSE em loopback |

## Ciclo de atualização

1. A interface envia `begin` e mantém o catálogo. A requisição recebe um número sequencial.
2. O adaptador aceita somente uma coleção válida de pontos. Um registro inválido invalida o lote inteiro. A camada antiga permanece disponível.
3. `receive` troca somente sismos. Uma lista vazia válida retira os sismos. `fail` mantém a última consulta válida ou os exemplos iniciais. Respostas de tentativas anteriores são descartadas.
4. A seleção é identificada por ID. Se o ID desaparecer, o detalhe é limpo e a interface informa o motivo. Um filtro pode ocultar temporariamente uma seleção.
5. A mesma projeção filtrada alimenta a lista e o globo. O GeoJSON exporta o mesmo conjunto em ordem de catálogo. Ordenar por distância só afeta a visualização. A câmera só se desloca por comando explícito.

## Contrato de uma ocorrência

| Campo | Convenção |
|---|---|
| id | Texto único por fonte. Prefixos demo ou usgs. Os IDs dos exemplos valem para esta versão da lista |
| type | Índice interno de categoria. Na exportação vira category legível |
| x, y | Longitude e latitude WGS84 em graus, nessa ordem. Intervalos fechados de ±180 e ±90 |
| name, value | Local e valor para exibição. Magnitude M sem unidade e demais unidades nos exemplos. Não interpretar o rótulo como medição bruta |
| source | Simulado ou USGS. O mapa de fundo tem procedência independente |
| observedAt | Hora UTC do fenômeno em ISO 8601. Nula nos exemplos |
| receivedAt | Momento da última consulta válida em UTC, incluído no GeoJSON do USGS. Nulo nos exemplos |

A fonte externa cobre a janela de 24 horas no momento da consulta. O usuário aciona a atualização. A aplicação não assegura atualidade depois disso. Falhas não apagam a hora anterior. A imagem de fundo não indica a data da ocorrência.

## Limites de operação

O INPE tem persistência em PostGIS. Filtros, exemplos, seleção e USGS permanecem em memória. Recarregar inicia uma nova sessão de visualização. O modo offline dispensa internet para a visualização e requer rede para o USGS. A camada real depende de disponibilidade externa. Não use o protótipo como sistema oficial de alerta.
