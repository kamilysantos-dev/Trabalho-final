import type Database from "better-sqlite3";
import type { DashboardRepository } from "@/lib/dashboard/types";

const validOrderStatuses = ["entregue", "em preparo"] as const;

export function createDashboardRepository(database: Database.Database): DashboardRepository {
  const validStatusPlaceholders = validOrderStatuses.map(() => "?").join(", ");

  return {
    findPeriod: () => database.prepare(`
      SELECT MIN(date(data_pedido)) AS inicio, MAX(date(data_pedido)) AS fim
      FROM pedidos
    `).get() as { inicio: string | null; fim: string | null },

    findIndicators: (period) => database.prepare(`
      WITH custo_por_marmita AS (
        SELECT mi.id_marmita, SUM(mi.quantidade * i.custo_unitario) AS custo
        FROM marmita_ingredientes mi
        INNER JOIN ingredientes i ON i.id_ingrediente = mi.id_ingrediente
        GROUP BY mi.id_marmita
      ), pedidos_validos AS (
        SELECT id_pedido, valor_total
        FROM pedidos
        WHERE status IN (${validStatusPlaceholders})
          AND date(data_pedido) BETWEEN ? AND ?
      ), itens_validos AS (
        SELECT ip.id_marmita, ip.quantidade
        FROM itens_pedido ip
        INNER JOIN pedidos_validos pv ON pv.id_pedido = ip.id_pedido
      ), totais AS (
        SELECT
          COALESCE((SELECT SUM(valor_total) FROM pedidos_validos), 0) AS faturamento,
          COALESCE((SELECT SUM(cpm.custo * iv.quantidade)
            FROM itens_validos iv
            INNER JOIN custo_por_marmita cpm ON cpm.id_marmita = iv.id_marmita), 0) AS custo
      )
      SELECT
        COALESCE((SELECT SUM(cpm.custo * iv.quantidade) / SUM(iv.quantidade)
          FROM itens_validos iv
          INNER JOIN custo_por_marmita cpm ON cpm.id_marmita = iv.id_marmita), 0) AS custoMedioMarmita,
        COALESCE((SELECT AVG(valor_total) FROM pedidos_validos), 0) AS ticketMedio,
        COALESCE((SELECT 100.0 * SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0)
          FROM pedidos WHERE date(data_pedido) BETWEEN ? AND ?), 0) AS taxaCancelamento,
        totais.faturamento AS faturamentoTotal,
        totais.faturamento - totais.custo AS lucroTotal,
        CASE WHEN totais.faturamento > 0
          THEN 100.0 * (totais.faturamento - totais.custo) / totais.faturamento
          ELSE 0
        END AS margemLucro
      FROM totais
    `).get(...validOrderStatuses, period.inicio, period.fim, period.inicio, period.fim) as {
      faturamentoTotal: number;
      margemLucro: number;
      lucroTotal: number;
      custoMedioMarmita: number;
      ticketMedio: number;
      taxaCancelamento: number;
    },

    findOrdersByDay: (period) => database.prepare(`
      SELECT date(data_pedido) AS data, COUNT(*) AS quantidade
      FROM pedidos
      WHERE status IN (${validStatusPlaceholders})
        AND date(data_pedido) BETWEEN ? AND ?
      GROUP BY date(data_pedido)
      ORDER BY data ASC
    `).all(...validOrderStatuses, period.inicio, period.fim) as Array<{ data: string; quantidade: number }>,

    findPaymentMethods: (period) => database.prepare(`
      SELECT forma_pagamento AS metodo, COUNT(*) AS quantidade
      FROM pagamentos pg
      INNER JOIN pedidos p ON p.id_pedido = pg.id_pedido
      WHERE pg.status_pagamento = 'aprovado'
        AND date(p.data_pedido) BETWEEN ? AND ?
      GROUP BY forma_pagamento
      ORDER BY quantidade DESC, metodo ASC
    `).all(period.inicio, period.fim) as Array<{ metodo: string; quantidade: number }>,

    findTopMeals: (period) => database.prepare(`
      SELECT ip.id_marmita AS idMarmita, m.nome, SUM(ip.quantidade) AS quantidade
      FROM itens_pedido ip
      INNER JOIN pedidos p ON p.id_pedido = ip.id_pedido
      INNER JOIN marmitas m ON m.id_marmita = ip.id_marmita
      WHERE p.status IN (${validStatusPlaceholders})
        AND date(p.data_pedido) BETWEEN ? AND ?
      GROUP BY ip.id_marmita, m.nome
      ORDER BY quantidade DESC, m.nome ASC
      LIMIT 5
    `).all(...validOrderStatuses, period.inicio, period.fim) as Array<{ idMarmita: number; nome: string; quantidade: number }>,
  };
}
