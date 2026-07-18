import Database from "better-sqlite3";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");
const databasePath = join(rootDirectory, "database", "fitbox.sqlite");
const expectedCounts = { clientes: 20, marmitas: 10, ingredientes: 15, marmita_ingredientes: 27, pedidos: 60, itens_pedido: 156, pagamentos: 60 };

if (!existsSync(databasePath)) {
  console.error("Banco não encontrado. Execute npm run db:setup.");
  process.exit(1);
}

const database = new Database(databasePath, { readonly: true, fileMustExist: true });
try {
  if (database.pragma("integrity_check", { simple: true }) !== "ok") throw new Error("integrity_check falhou.");
  if (database.pragma("foreign_key_check").length > 0) throw new Error("foreign_key_check encontrou referências inválidas.");
  for (const [table, expected] of Object.entries(expectedCounts)) {
    const count = database.prepare(`SELECT COUNT(*) AS quantidade FROM ${table}`).get().quantidade;
    if (count !== expected) throw new Error(`${table}: esperado ${expected}, encontrado ${count}.`);
  }
  console.log("Banco validado com sucesso.");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Falha inesperada ao validar o banco.");
  process.exitCode = 1;
} finally {
  database.close();
}
