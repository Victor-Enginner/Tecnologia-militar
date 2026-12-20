# Verificação da versão 0.5

Para o banco, siga [a suíte de integração](backend.md). Execute `node --test` com Node 24. Para os testes de interface, instale Playwright como ferramenta de desenvolvimento, por exemplo `npm install --no-save --package-lock=false playwright@1.56.1`. Com o Chrome instalado e `node server.js` em outro terminal, execute `node tests/interface.cjs`. Use `--offline` para testar apenas o Canvas.

O teste intercepta o USGS localmente e cria respostas controladas. A mensagem ERR_FAILED é esperada na etapa de desconexão induzida. As páginas 3D usam Cesium e provedores de terreno e imagem reais. A suíte percorre resoluções de 1440 × 900 e 390 × 844 em Chromium. Isso não equivale a testar hardware móvel real.

| Ação | Resultado observado esperado |
|---|---|
| Pesquisar Manaus, selecionar, ocultar Incêndios e Sismos, atualizar | Câmera, busca e seleção preservadas. Um recebido, zero sismos no filtro |
| Ativar a fonte USGS, selecionar e repetir consulta | Identidade e detalhe preservados |
| Derrubar a rede e depois enviar JSON inválido | Último conjunto válido e horário mantidos |
| Responder com coleção vazia | Sismos removidos, detalhe limpo com aviso |
| Recuperar a fonte e baixar GeoJSON | Um ponto e ID usgs:abc na amostra controlada |
| Ordenar por distância | Distâncias aproximadas exibidas sem alterar o mapa |
| Pressionar / | Busca recebe foco |

## Exercício para Victor

Em domain/catalog.js, estude a diferença entre identidade do registro e identidade do objeto JavaScript. No teste de seleção, altere apenas o nome do segundo objeto, preserve o ID e confira se o detalhe traz o novo nome. Depois troque o ID. O teste deve demonstrar que a seleção anterior foi removida. Evite comparar registros por nome, pois dois fenômenos podem compartilhar o mesmo local.

## Verificação manual de integração

Abra Terra 3D, atualize sismos e confira o contador e o horário. Escolha Rio de Janeiro e pressione Explorar. Inspecione visualmente o relevo. Abra NDWI e confirme que a sequência SSE avança. Volte ao globo offline sem rede e confira a textura. Quantidade de sismos e tempos de carregamento variam.
