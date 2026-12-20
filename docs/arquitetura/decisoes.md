# Registro de decisões · 0.4

### 01 · Um catálogo para duas superfícies

Na v0.3 a atualização chamava reset e focusEvent. Assim, um evento de rede também alterava a câmera e os filtros. Removemos esse acoplamento. Catalog.reduce aplica transições puras, o adaptador converte dados e cada renderizador recebe o conjunto visível. No Cesium, objetos são reconciliados por ID. Um filtro não precisa destruir todas as entidades. Mantivemos scripts clássicos para permitir abrir o modo Canvas por arquivo local. Essa escolha preserva algumas variáveis globais na camada de apresentação.

### 02 · Relações explícitas e explicáveis

O vínculo entre ocorrência, fonte, ponto, seleção e exportação usa a mesma identidade. Ordenar por distância usa o arco de grande círculo, com raio médio de 6.371 km. O cálculo ignora altitude e vias. Proximidade não demonstra causa, risco ou vínculo entre dois eventos. A precisão visual do marcador não representa precisão do dado.

### 03 · Integração por contratos

As referências possuem domínios, licenças, linguagens e serviços distintos. Os clones são material de estudo e ficam fora do repositório. A v0.4 combina padrões em uma implementação própria, sem instalar os servidores, importar módulos de reconhecimento ou republicar o código desses projetos. Para introduzir um novo provedor, documente sua permissão de uso, acrescente um adaptador, valide dados e teste falhas com exemplos determinísticos.

### 04 · Visibilidade e acessibilidade

O preto e o vermelho organizam o espaço de trabalho. Texto, fonte, estado do botão e indicador de seleção complementam a cor. Em telas estreitas, abra um painel por vez. A busca aceita acentos opcionais. A tecla / abre a busca e Esc fecha o detalhe. O controle de movimento reduzido elimina a animação de voo. A paleta original das imagens é preservada.

### 05 · Escopo técnico

Na dimensão atual, evitar migração de framework mantém a execução local simples. Avaliar armazenamento persistente quando houver necessidade demonstrada de histórico ou sincronização. A porta 8788 evita conflito com o servidor 8787 da v0.3. O servidor local não deve ser exposto diretamente na internet.
