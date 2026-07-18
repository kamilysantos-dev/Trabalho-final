# FitBox Marmitas — Dashboard BI

Aplicação de demonstração acadêmica que apresenta indicadores de negócio da FitBox Marmitas. Ela usa Next.js como interface e backend, SQLite para consulta somente leitura e dados fictícios versionados no repositório.

## Execução local

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Nenhuma variável de ambiente ou configuração adicional é necessária: o banco `database/fitbox.sqlite` já está incluído no Git.

## Comandos

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia a aplicação em desenvolvimento. |
| `npm run build` | Gera o build de produção. |
| `npm run start` | Inicia o build de produção. |
| `npm run lint` | Executa as regras de lint. |
| `npm run typecheck` | Verifica os tipos TypeScript. |
| `npm run test` | Executa os testes unitários e de integração. |
| `npm run test:e2e` | Executa o smoke test em desktop e móvel. Requer os navegadores do Playwright instalados. |
| `npm run db:setup` | Regenera o banco SQLite a partir dos CSVs. |
| `npm run db:validate` | Verifica integridade, chaves estrangeiras e contagens do banco. |

Para preparar testes ponta a ponta pela primeira vez, execute `npx playwright install` após instalar as dependências.

## Indicadores e gráficos

- **Faturamento total:** soma de `valor_total` dos pedidos entregues ou em preparo.
- **Margem de lucro:** lucro total dividido pelo faturamento total, em percentual.
- **Lucro total:** faturamento total menos o custo dos ingredientes das marmitas vendidas em pedidos válidos.
- **Custo médio por marmita:** custo da receita (ingredientes × custo unitário), ponderado pelas quantidades dos itens em pedidos entregues ou em preparo.
- **Ticket médio de venda:** média do valor total de pedidos entregues ou em preparo.
- **Taxa de cancelamento:** quantidade de pedidos cancelados dividida pela quantidade total de pedidos.
- **Pedidos por dia:** total diário de pedidos entregues ou em preparo; dias sem pedidos são apresentados como zero.
- **Métodos de pagamento:** distribuição dos pagamentos aprovados.
- **Marmitas mais pedidas:** as cinco marmitas com mais unidades em pedidos entregues ou em preparo.

O cabeçalho permite selecionar a data inicial e final do período. A alteração atualiza todos os cards e gráficos pela API, sem recarregar a página.

Com a base atual, os indicadores esperados são faturamento de **R$ 9.836,00**, margem de lucro de **74,98%**, lucro total de **R$ 7.375,19**, custo médio de **R$ 6,51**, ticket médio de **R$ 209,28** e taxa de cancelamento de **21,67%**.

## Arquitetura

```text
src/app/page.tsx                 Página única e composição do dashboard
src/components/dashboard.tsx     Cliente, estados de tela e gráficos
src/app/api/dashboard/route.ts   Endpoint GET /api/dashboard
src/lib/dashboard/               Serviço, tipos e consultas SQL
src/lib/database.ts              Conexão SQLite somente leitura
database/schema.sql              Schema SQLite reproduzível
database/fitbox.sqlite           Banco populado versionado
scripts/                         Carga e validação do banco
dados/                           Fonte CSV dos dados fictícios
```

O endpoint retorna exclusivamente dados agregados para o dashboard. Não existem rotas ou operações de escrita.

## Banco de dados

O schema é adaptado de `PROJETO/modelo_fisico.sql` e mantém as sete tabelas propostas: `clientes`, `marmitas`, `ingredientes`, `marmita_ingredientes`, `pedidos`, `itens_pedido` e `pagamentos`.

A coluna `clientes.objetivo` é uma extensão intencional: ela existe em `dados/clientes.csv` e foi preservada para que todo o conjunto de dados seja carregado. O arquivo SQLite é versionado por se tratar de uma demonstração com dados fictícios.

Ao modificar qualquer CSV ou o schema, execute:

```bash
npm run db:setup
npm run db:validate
```

Revise e inclua no commit o banco atualizado junto da alteração de origem.

## Validação

Antes de entregar alterações, execute:

```bash
npm run db:validate
npm run lint
npm run typecheck
npm run test
npm run build
```
