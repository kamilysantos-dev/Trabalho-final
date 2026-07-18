export type DashboardData = {
  periodo: {
    inicio: string;
    fim: string;
  };
  indicadores: {
    faturamentoTotal: number;
    margemLucro: number;
    lucroTotal: number;
    custoMedioMarmita: number;
    ticketMedio: number;
    taxaCancelamento: number;
  };
  pedidosPorDia: Array<{
    data: string;
    quantidade: number;
  }>;
  metodosPagamento: Array<{
    metodo: string;
    quantidade: number;
    percentual: number;
  }>;
  marmitasMaisPedidas: Array<{
    idMarmita: number;
    nome: string;
    quantidade: number;
  }>;
};

export type DashboardPeriod = {
  inicio: string;
  fim: string;
};

export type DashboardRepository = {
  findPeriod: () => { inicio: string | null; fim: string | null };
  findIndicators: (period: DashboardPeriod) => {
    faturamentoTotal: number;
    margemLucro: number;
    lucroTotal: number;
    custoMedioMarmita: number;
    ticketMedio: number;
    taxaCancelamento: number;
  };
  findOrdersByDay: (period: DashboardPeriod) => Array<{ data: string; quantidade: number }>;
  findPaymentMethods: (period: DashboardPeriod) => Array<{ metodo: string; quantidade: number }>;
  findTopMeals: (period: DashboardPeriod) => Array<{ idMarmita: number; nome: string; quantidade: number }>;
};
