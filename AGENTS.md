# Diretrizes do Repositório

O produto se chama **FitBox Marmitas**. Trata-se de uma aplicação de BI para uma empresa de marmitas fitness voltada a pessoas que desejam praticidade e alimentação saudável, incluindo praticantes de atividade física, pessoas em emagrecimento ou hipertrofia e profissionais com rotina agitada.

## Objetivo e escopo atual

O repositório contém uma única aplicação Next.js que exibe indicadores de negócio a partir de uma base SQLite local. A aplicação é **somente leitura**: não há autenticação, filtros, paginação, cadastros, edições ou exclusões.

Não adicione APIs de escrita ou funcionalidades de manipulação de dados sem mudança explícita de escopo. Nenhuma API deve importar código de outra API; lógica reutilizável deve ficar em `src/lib`.

## Estrutura do projeto

| Diretório | Responsabilidade |
| --- | --- |
| `src/app` | Rotas App Router, layout e endpoint interno `GET /api/dashboard`. |
| `src/components` | Interface e componentes visuais reutilizáveis. |
| `src/lib/database.ts` | Abertura da conexão SQLite somente leitura. |
| `src/lib/dashboard` | Tipos, repositório SQL e serviço de agregação do dashboard. |
| `database/schema.sql` | Schema SQLite reproduzível. |
| `database/fitbox.sqlite` | Banco populado, versionado para a demonstração. |
| `dados` | CSVs fictícios que são a fonte da carga. |
| `scripts` | Scripts de criação e validação do banco. |
| `e2e` | Smoke tests Playwright para desktop e celular. |
| `PROJETO` | Materiais originais do trabalho, incluindo empreendimento e modelo físico. |

## Comandos de build, testes e desenvolvimento

| Comando | Finalidade |
| --- | --- |
| `npm install` | Instala as dependências. |
| `npm run dev` | Inicia a aplicação localmente. |
| `npm run build` | Gera o build de produção. |
| `npm run start` | Inicia o build de produção. |
| `npm run lint` | Executa o ESLint. |
| `npm run typecheck` | Executa a checagem estrita de TypeScript. |
| `npm run test` | Executa testes unitários e de integração. |
| `npm run test:e2e` | Executa o smoke test Playwright. |
| `npm run db:setup` | Recria `database/fitbox.sqlite` com os CSVs. |
| `npm run db:validate` | Valida integridade, referências e contagens do banco. |

Para testes ponta a ponta, instale os navegadores uma vez com `npx playwright install`.

## Banco, carga e métricas

O schema SQLite preserva as sete tabelas do modelo físico: `clientes`, `marmitas`, `ingredientes`, `marmita_ingredientes`, `pedidos`, `itens_pedido` e `pagamentos`. A coluna `clientes.objetivo` é uma extensão documentada para preservar a coluna adicional do CSV.

`database/fitbox.sqlite` deve permanecer versionado no Git, pois permite que o avaliador execute a demonstração sem carga prévia. Mudanças em `dados`, `database/schema.sql` ou scripts de carga exigem obrigatoriamente:

```bash
npm run db:setup
npm run db:validate
```

Inclua no mesmo commit a fonte alterada e o banco regenerado. A aplicação abre esse arquivo em modo somente leitura e não deve regenerá-lo em `dev`, `build` ou `start`.

As regras oficiais do dashboard são:

- Pedidos válidos: status `entregue` ou `em preparo`.
- Faturamento total: soma de `valor_total` dos pedidos válidos.
- Lucro total: faturamento total menos o custo dos ingredientes das marmitas vendidas em pedidos válidos; despesas operacionais não fazem parte da base atual.
- Margem de lucro: lucro total dividido pelo faturamento total, com resultado zero quando não houver faturamento.
- Custo médio por marmita: custo de cada receita ponderado pela quantidade vendida em pedidos válidos.
- Ticket médio: média de `valor_total` dos pedidos válidos.
- Taxa de cancelamento: pedidos `cancelado` sobre todos os pedidos.
- Pedidos por dia: pedidos válidos, preenchendo datas sem pedido com zero.
- Métodos de pagamento: somente pagamentos com status `aprovado`.
- Marmitas mais pedidas: cinco maiores quantidades em pedidos válidos.
- O intervalo selecionado no cabeçalho é aplicado a todos os indicadores e gráficos por `GET /api/dashboard?inicio=YYYY-MM-DD&fim=YYYY-MM-DD`.

## Estilo de código e arquitetura

- Use TypeScript estrito e prefira `type` a `interface`, exceto quando uma classe precisar implementar uma estrutura.
- Use camelCase para variáveis e funções, PascalCase para tipos e componentes exportados e kebab-case para arquivos.
- A rota deve coordenar HTTP; SQL pertence ao repositório; regras de agregação pertencem ao serviço; componentes não devem consultar SQLite diretamente.
- Siga SOLID e mantenha dependências orientadas da interface para `lib`, nunca na direção inversa.
- Use componentes shadcn/ui e Tailwind para a interface. Preserve responsividade, contraste, texto alternativo/atributos acessíveis e estados de loading, erro e dados vazios.
- Mantenha mensagens, documentação e textos da interface em português.

## Testes e qualidade

- Adicione testes às regras de negócio, especialmente para agregações, filtros de status e contratos de API.
- Ao alterar a interface, mantenha ou atualize o smoke test desktop e móvel.
- Antes de concluir uma alteração relevante, execute `db:validate`, `lint`, `typecheck`, `test` e `build`.
- Atualize `README.md` e este arquivo quando houver mudança de arquitetura, comandos, regras de negócio ou estrutura de dados.

## Segurança e configuração

- Mantenha arquivos `.env` fora do controle de versão e nunca inclua segredos no código ou no histórico.
- A aplicação atual não exige variáveis de ambiente para a demonstração.
- Erros de API devem ser sanitizados: nunca exponha SQL, caminhos internos, dados sensíveis ou detalhes de conexão ao cliente.

## Commits e pull requests

- Use rótulos de commit, por exemplo `FEAT: Add dashboard indicators`, com mensagens concisas e no imperativo.
- Todo pull request deve informar objetivo, mudanças principais, impactos no ambiente, tickets relacionados quando existirem e evidências de testes manuais para fluxos visuais ou de dados.
