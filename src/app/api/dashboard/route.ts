import { NextResponse } from "next/server";
import { createReadOnlyDatabase } from "@/lib/database";
import { createDashboardRepository } from "@/lib/dashboard/dashboard-repository";
import { getDashboardData } from "@/lib/dashboard/dashboard-service";
import type { DashboardPeriod } from "@/lib/dashboard/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getSelectedPeriod(request: Request): DashboardPeriod | undefined {
  const url = new URL(request.url);
  const inicio = url.searchParams.get("inicio");
  const fim = url.searchParams.get("fim");
  if (!inicio && !fim) return undefined;
  if (!inicio || !fim || !/^\d{4}-\d{2}-\d{2}$/.test(inicio) || !/^\d{4}-\d{2}-\d{2}$/.test(fim) || inicio > fim) {
    throw new Error("Período inválido.");
  }
  return { inicio, fim };
}

export function GET(request: Request) {
  let database: ReturnType<typeof createReadOnlyDatabase> | undefined;
  try {
    database = createReadOnlyDatabase();
    return NextResponse.json(getDashboardData(createDashboardRepository(database), getSelectedPeriod(request)));
  } catch {
    return NextResponse.json({ erro: "Não foi possível carregar os dados do dashboard." }, { status: 500 });
  } finally {
    database?.close();
  }
}
