# Sorteio Equilibrado de Livros

Aplicação de página única para sortear livros em rodadas, com opção de agrupar participantes em um pote coletivo.

## Como usar

Abra o arquivo `index.html` em um navegador, informe as indicações e configure o sorteio. Não é necessário instalar dependências, iniciar um servidor ou configurar banco de dados. O Bootstrap 5 é carregado por CDN e requer conexão com a internet. Os dados permanecem na página e não são salvos ao recarregá-la.

Para copiar o resultado, o navegador precisa permitir o acesso à área de transferência. Caso não permita ao abrir o arquivo diretamente, sirva a pasta localmente por `localhost`.

## Estrutura

- `index.html`: conteúdo da página.
- `css/style.css`: estilos da interface.
- `js/script.js`: lógica do sorteio e da cópia do resultado.