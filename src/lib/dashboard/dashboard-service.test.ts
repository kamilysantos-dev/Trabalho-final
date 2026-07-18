import Database from "better-sqlite3";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createDashboardRepository } from "@/lib/dashboard/dashboard-repository";
import { getDashboardData } from "@/lib/dashboard/dashboard-service";

describe("getDashboardData", () => {
  it("calcula os indicadores e agrega os dados do banco de demonstração", () => {
    const database = new Database(join(process.cwd(), "database", "fitbox.sqlite"), { readonly: true });
    try {
      const dashboard = getDashboardData(createDashboardRepository(database));
      expect(dashboard.indicadores).toEqual({
        faturamentoTotal: 9836,
        margemLucro: 74.98,
        lucroTotal: 7375.19,
        custoMedioMarmita: 6.51,
        ticketMedio: 209.28,
        taxaCancelamento: 21.67,
      });
      expect(dashboard.periodo).toEqual({ inicio: "2025-01-04", fim: "2025-06-29" });
      expect(dashboard.pedidosPorDia).toHaveLength(177);
      expect(dashboard.pedidosPorDia.find((item) => item.data === "2025-01-05")).toEqual({ data: "2025-01-05", quantidade: 0 });
      expect(dashboard.marmitasMaisPedidas[0]).toMatchObject({ nome: "Panqueca de frango integral", quantidade: 63 });
      expect(dashboard.metodosPagamento.reduce((sum, item) => sum + item.quantidade, 0)).toBe(42);
    } finally {
      database.close();
    }
  });

  it("recalcula os dados para o período selecionado", () => {
    const database = new Database(join(process.cwd(), "database", "fitbox.sqlite"), { readonly: true });
    try {
      const dashboard = getDashboardData(createDashboardRepository(database), { inicio: "2025-01-29", fim: "2025-01-29" });
      expect(dashboard.periodo).toEqual({ inicio: "2025-01-29", fim: "2025-01-29" });
      expect(dashboard.pedidosPorDia).toEqual([{ data: "2025-01-29", quantidade: 2 }]);
      expect(dashboard.indicadores.ticketMedio).toBe(228.05);
    } finally {
      database.close();
    }
  });
});
