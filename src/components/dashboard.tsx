"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Banknote, CalendarDays, CircleDollarSign, PackageCheck, Percent, RefreshCw, TrendingUp, WalletCards } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardData } from "@/lib/dashboard/types";

const colors = ["#1d4ed8", "#ea580c", "#7c3aed", "#059669", "#be123c"];

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const percentFormatter = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "2-digit", month: "2-digit" });
const longDateFormatter = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric" });

function formatDate(date: string) {
  return dateFormatter.format(new Date(`${date}T00:00:00Z`));
}

function MetricCard({ title, value, description, icon: Icon }: { title: string; value: string; description: string; icon: typeof Banknote }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
        <Icon aria-hidden="true" className="size-5 text-emerald-700" />
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold tracking-tight text-slate-950">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </CardContent>
    </Card>
  );
}

function DashboardLoading() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8" aria-label="Carregando dashboard">
      <Skeleton className="h-20 w-full" />
      <div className="grid gap-4 md:grid-cols-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-36" />)}</div>
      <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-96" /><Skeleton className="h-96" /></div>
      <Skeleton className="h-96" />
    </main>
  );
}

function EmptyChart({ message }: { message: string }) {
  return <div className="flex h-full items-center justify-center text-center text-sm text-slate-500">{message}</div>;
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inicio, setInicio] = useState("");
  const [fim, setFim] = useState("");
  const [periodoDisponivel, setPeriodoDisponivel] = useState<{ inicio: string; fim: string } | null>(null);

  const loadDashboard = useCallback(async (period?: { inicio: string; fim: string }) => {
    setError(false);
    setLoading(true);
    try {
      const search = period ? `?${new URLSearchParams(period).toString()}` : "";
      const response = await fetch(`/api/dashboard${search}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Falha ao carregar o dashboard.");
      const dashboard = await response.json() as DashboardData;
      setData(dashboard);
      if (!period) {
        setInicio(dashboard.periodo.inicio);
        setFim(dashboard.periodo.fim);
        setPeriodoDisponivel(dashboard.periodo);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadDashboard(); }, [loadDashboard]);

  if (error) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-10">
        <Card className="w-full">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <AlertCircle aria-hidden="true" className="size-10 text-red-600" />
            <div><h1 className="text-lg font-semibold">Não foi possível carregar o dashboard</h1><p className="mt-1 text-sm text-slate-600">Verifique se o banco de demonstração está disponível e tente novamente.</p></div>
            <Button onClick={() => void loadDashboard()}><RefreshCw aria-hidden="true" className="mr-2 size-4" />Tentar novamente</Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (!data && loading) return <DashboardLoading />;
  if (!data) return null;

  const hasData = data.pedidosPorDia.length > 0;
  const range = periodoDisponivel ?? data.periodo;
  const periodLabel = hasData ? `${longDateFormatter.format(new Date(`${data.periodo.inicio}T00:00:00Z`))} a ${longDateFormatter.format(new Date(`${data.periodo.fim}T00:00:00Z`))}` : "Sem período disponível";

  function handlePeriodChange(field: "inicio" | "fim", value: string) {
    const nextPeriod = { inicio: field === "inicio" ? value : inicio, fim: field === "fim" ? value : fim };
    if (field === "inicio") setInicio(value); else setFim(value);
    if (nextPeriod.inicio && nextPeriod.fim && nextPeriod.inicio <= nextPeriod.fim) void loadDashboard(nextPeriod);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-2 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">Visão de negócios</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">FitBox Marmitas</h1></div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"><CalendarDays aria-hidden="true" className="size-4 text-emerald-700" />Período analisado</div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-slate-600">Início<input aria-label="Data inicial" type="date" value={inicio} min={range.inicio} max={fim || range.fim} onChange={(event) => handlePeriodChange("inicio", event.target.value)} className="mt-1 block rounded-md border border-slate-300 px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700" /></label>
            <span aria-hidden="true" className="mt-5 text-slate-400">—</span>
            <label className="text-xs text-slate-600">Fim<input aria-label="Data final" type="date" value={fim} min={inicio || range.inicio} max={range.fim} onChange={(event) => handlePeriodChange("fim", event.target.value)} className="mt-1 block rounded-md border border-slate-300 px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700" /></label>
            <Button className="mt-5 h-8 px-3 text-xs" onClick={() => void loadDashboard()}>Todo o período</Button>
          </div>
          <p className="mt-2 text-xs text-slate-500">{loading ? "Atualizando dados…" : periodLabel}</p>
        </div>
      </header>

      <section aria-label="Indicadores financeiros" className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Faturamento total" value={currencyFormatter.format(data.indicadores.faturamentoTotal)} description="Receita dos pedidos válidos" icon={WalletCards} />
        <MetricCard title="Margem de lucro" value={`${percentFormatter.format(data.indicadores.margemLucro)}%`} description="Lucro sobre o faturamento" icon={Percent} />
        <MetricCard title="Lucro total" value={currencyFormatter.format(data.indicadores.lucroTotal)} description="Faturamento menos custo das marmitas" icon={TrendingUp} />
      </section>

      <section aria-label="Indicadores operacionais" className="mt-4 grid gap-4 md:grid-cols-3">
        <MetricCard title="Custo médio por marmita" value={currencyFormatter.format(data.indicadores.custoMedioMarmita)} description="Ponderado pelas unidades de pedidos válidos" icon={PackageCheck} />
        <MetricCard title="Ticket médio de venda" value={currencyFormatter.format(data.indicadores.ticketMedio)} description="Pedidos entregues e em preparo" icon={CircleDollarSign} />
        <MetricCard title="Taxa de cancelamento" value={`${percentFormatter.format(data.indicadores.taxaCancelamento)}%`} description="Pedidos cancelados sobre o total" icon={Banknote} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Pedidos por dia</CardTitle><p className="text-sm text-slate-500">Pedidos entregues e em preparo no período.</p></CardHeader>
          <CardContent><ChartContainer>{hasData ? <ResponsiveContainer><LineChart data={data.pedidosPorDia} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="data" tickFormatter={formatDate} minTickGap={32} /><YAxis allowDecimals={false} /><Tooltip labelFormatter={(value) => formatDate(String(value))} formatter={(value) => [value, "Pedidos"]} /><Line type="monotone" dataKey="quantidade" name="Pedidos" stroke="#047857" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} /></LineChart></ResponsiveContainer> : <EmptyChart message="Não há pedidos para exibir." />}</ChartContainer></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Métodos de pagamento utilizados</CardTitle><p className="text-sm text-slate-500">Somente pagamentos aprovados.</p></CardHeader>
          <CardContent><ChartContainer>{data.metodosPagamento.length > 0 ? <ResponsiveContainer><PieChart><Pie data={data.metodosPagamento} dataKey="quantidade" nameKey="metodo" cx="50%" cy="45%" outerRadius={88} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percentual }) => { const radius = Number(innerRadius) + (Number(outerRadius) - Number(innerRadius)) * 0.56; const angle = (-Number(midAngle) * Math.PI) / 180; return <text x={Number(cx) + radius * Math.cos(angle)} y={Number(cy) + radius * Math.sin(angle)} fill="#ffffff" textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="700">{percentual}%</text>; }}>{data.metodosPagamento.map((payment, index) => <Cell key={payment.metodo} fill={colors[index % colors.length]} />)}</Pie><Tooltip formatter={(value, _name, item) => [`${value} (${item.payload.percentual}%)`, "Pagamentos"]} /><Legend verticalAlign="bottom" height={36} /></PieChart></ResponsiveContainer> : <EmptyChart message="Não há pagamentos aprovados para exibir." />}</ChartContainer></CardContent>
        </Card>
      </section>

      <section className="mt-6"><Card><CardHeader><CardTitle>Marmitas mais pedidas</CardTitle><p className="text-sm text-slate-500">Top 5 por unidades em pedidos válidos.</p></CardHeader><CardContent><ChartContainer className="h-[330px]">{data.marmitasMaisPedidas.length > 0 ? <ResponsiveContainer><BarChart data={data.marmitasMaisPedidas} layout="vertical" margin={{ top: 8, right: 24, left: 70, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="nome" width={160} tick={{ fontSize: 12 }} /><Tooltip formatter={(value) => [value, "Unidades"]} /><Bar dataKey="quantidade" name="Unidades" fill="#047857" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer> : <EmptyChart message="Não há marmitas em pedidos válidos para exibir." />}</ChartContainer></CardContent></Card></section>
    </main>
  );
}
