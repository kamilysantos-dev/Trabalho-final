import type { DashboardData, DashboardPeriod, DashboardRepository } from "@/lib/dashboard/types";

function round(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function createDayRange(start: string, end: string, counts: Map<string, number>) {
  const days: DashboardData["pedidosPorDia"] = [];
  const current = new Date(`${start}T00:00:00Z`);
  const final = new Date(`${end}T00:00:00Z`);

  while (current <= final) {
    const date = current.toISOString().slice(0, 10);
    days.push({ data: date, quantidade: counts.get(date) ?? 0 });
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return days;
}

export function getDashboardData(repository: DashboardRepository, selectedPeriod?: DashboardPeriod): DashboardData {
  const availablePeriod = repository.findPeriod();

  if (!availablePeriod.inicio || !availablePeriod.fim) {
    return {
      periodo: { inicio: "", fim: "" },
      indicadores: { faturamentoTotal: 0, margemLucro: 0, lucroTotal: 0, custoMedioMarmita: 0, ticketMedio: 0, taxaCancelamento: 0 },
      pedidosPorDia: [],
      metodosPagamento: [],
      marmitasMaisPedidas: [],
    };
  }

  const period = selectedPeriod ?? { inicio: availablePeriod.inicio, fim: availablePeriod.fim };
  const indicators = repository.findIndicators(period);
  const ordersByDay = repository.findOrdersByDay(period);
  const paymentMethods = repository.findPaymentMethods(period);

  const totalPayments = paymentMethods.reduce((total, payment) => total + payment.quantidade, 0);
  return {
    periodo: { inicio: period.inicio, fim: period.fim },
    indicadores: {
      faturamentoTotal: round(indicators.faturamentoTotal),
      margemLucro: round(indicators.margemLucro),
      lucroTotal: round(indicators.lucroTotal),
      custoMedioMarmita: round(indicators.custoMedioMarmita),
      ticketMedio: round(indicators.ticketMedio),
      taxaCancelamento: round(indicators.taxaCancelamento),
    },
    pedidosPorDia: createDayRange(period.inicio, period.fim, new Map(ordersByDay.map((item) => [item.data, item.quantidade]))),
    metodosPagamento: paymentMethods.map((payment) => ({
      ...payment,
      percentual: totalPayments === 0 ? 0 : round((payment.quantidade / totalPayments) * 100),
    })),
    marmitasMaisPedidas: repository.findTopMeals(period),
  };
}
