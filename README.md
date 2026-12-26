# Code Entry

Plataforma educacional interativa de programação e tecnologia. O aplicativo funciona inteiramente no navegador, sem servidor ou chamadas para uma API própria.

## Recursos

- 8 trilhas com 66 aulas, 24 desafios e 20 conquistas.
- Execução local no navegador para Portugol, JavaScript, HTML/CSS/JS (Web), Python, C++, Linux virtual, redes e SQL.
- Roadmaps, Projetos guiados, Plano de Estudos e Módulo Preparação offline (flashcards, simulados cronometrados, caderno de erros e importação de pacotes `.ceprep.json`).
- 8 paletas de tema, personalização, tour interativo, metas, progresso e histórico.
- Dados mantidos no próprio navegador usando IndexedDB (SQLite compilado para WebAssembly). As preferências pequenas de tema e layout usam `localStorage`.
- Exportação e importação de backup JSON para levar os dados entre navegadores ou dispositivos.

## Executar durante o desenvolvimento

Requer Node.js 22.5 ou superior para ferramentas de build e verificação.

~~~bash
npm ci
npm run dev
~~~

Abra o endereço informado pelo Vite. Para validar o projeto:

~~~bash
npm run typecheck
npm run verify
npm run build
~~~

### Desenvolvimento vs. Produção

Ferramentas internas de apoio ao desenvolvimento (`Perfil de teste` e `Eventos da Lia (Teste)`) ficam visíveis apenas em `npm run dev` (`import.meta.env.DEV`) e são removidas automaticamente dos builds de produção (`npm run build`).

## GitHub Pages

O workflow `.github/workflows/pages.yml` compila o projeto com a base `/Code-Entry/`, executa `typecheck`, `verify` e `build`, gera `dist/404.html` para suportar rotas diretas do React Router e realiza o deploy automático quando há push na branch `main` (ou execução manual via `workflow_dispatch`).

## Dados locais e backups

O progresso fica isolado por navegador e dispositivo e não é enviado a serviços externos. Limpar os dados do site ou trocar de navegador remove o acesso ao banco local, por isso exporte backups JSON periodicamente.

Para migrar dados do antigo aplicativo local, abra a versão antiga enquanto ela ainda tem o arquivo SQLite disponível, use Perfil e Preferências → Exportar e importe o JSON no Code Entry publicado. O site não consegue ler arquivos SQLite do computador sem o usuário selecionar e importar um arquivo; o backup JSON preserva o formato v4 e também aceita backups legados compatíveis.

## SQL

A bancada SQL usa SQLite compilado para WebAssembly no navegador. Os datasets didáticos E-commerce TechStore e Corporação NexusRH são recriados para cada execução, preservando o comportamento atual do sandbox em memória. As demais preferências, rascunhos, progresso, atividades e workspaces persistem localmente.


## Evolução futura (backlog)

Itens mapeados para próximas rodadas de evolução do produto, em ordem orientativa para revisão:

- **Introdução narrativa interativa na entrada** (*Prioridade média*): substituir o resumo estático de boas-vindas por uma abertura visual opcional com cenas e exemplos vivos que demonstrem o Code Entry executando código e simulações diretamente no navegador.
- **Favoritar Trilhas no catálogo e no Início** (*Prioridade média*): permitir que o estudante fixe trilhas de interesse para retomá-las rapidamente no Início e filtrá-las em `/trilhas`, aproveitando o mesmo padrão já usado em Roadmaps salvos.
- **Retorno contextual explícito entre Aulas e Roadmaps** (*Prioridade média*): mostrar uma referência clara de retorno (ex.: voltar para a aula de origem) ao abrir um tópico do Roadmap a partir de uma lição, reduzindo a desorientação na navegação cruzada.
- **Redesenho do catálogo de Desafios** (*Prioridade média*): organizar a arena independente com curadoria por tema/objetivo e progressão mais clara em relação às aulas guiadas e aos projetos integradores.
- **Evolução visual e de feedback do Laboratório de Redes** (*Prioridade baixa/média*): aprimorar a legibilidade visual da bancada e investigar o relato de comandos rápidos que parecem desaparecer antes de deixar a resposta clara no console de diagnóstico.
- **Paginação do Histórico** (*Prioridade baixa*): dividir o histórico de atividades em blocos menores (como 10 registros por página) para facilitar a leitura em uso prolongado, considerando que o bootstrap atual já limita a carga exibida a 250 eventos recentes.
- **Canvas com pan e zoom livre nos Roadmaps** (*Prioridade baixa*): avaliar a adoção de mapa arrastável caso futuros roadmaps cresçam para dezenas de nós e ramificações que excedam o formato atual em etapas.
- **Polimentos visuais secundários** (*Prioridade baixa*): ajustar o alinhamento do 8º botão no seletor de Laboratórios, evitar duplicação entre área e título no breadcrumb do Roadmap e melhorar o desvio das conexões SVG ao cruzar títulos de etapa.
