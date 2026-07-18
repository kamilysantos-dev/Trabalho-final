import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/dashboard/route";

describe("GET /api/dashboard", () => {
  it("retorna o contrato esperado", async () => {
    const response = GET(new Request("http://localhost/api/dashboard"));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      periodo: { inicio: "2025-01-04", fim: "2025-06-29" },
      indicadores: {
        faturamentoTotal: 9836,
        margemLucro: 74.98,
        lucroTotal: 7375.19,
        custoMedioMarmita: 6.51,
        ticketMedio: 209.28,
        taxaCancelamento: 21.67,
      },
    });
  });

  it("filtra os dados pelo intervalo solicitado", async () => {
    const response = GET(new Request("http://localhost/api/dashboard?inicio=2025-01-29&fim=2025-01-29"));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      periodo: { inicio: "2025-01-29", fim: "2025-01-29" },
      pedidosPorDia: [{ data: "2025-01-29", quantidade: 2 }],
    });
  });
});
