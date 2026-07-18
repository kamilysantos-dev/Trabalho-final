import Database from "better-sqlite3";
import { readFileSync, renameSync, rmSync, existsSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDirectory = join(rootDirectory, "dados");
const databaseDirectory = join(rootDirectory, "database");
const databasePath = join(databaseDirectory, "fitbox.sqlite");
const temporaryPath = join(databaseDirectory, "fitbox.sqlite.tmp");

const tableDefinitions = [
  { file: "clientes.csv", table: "clientes", columns: ["id_cliente", "nome", "cpf", "email", "telefone", "objetivo"], numeric: ["id_cliente"] },
  { file: "marmitas.csv", table: "marmitas", columns: ["id_marmita", "nome", "preco", "calorias_kcal", "categoria"], numeric: ["id_marmita", "preco", "calorias_kcal"] },
  { file: "ingredientes.csv", table: "ingredientes", columns: ["id_ingrediente", "nome", "unidade_medida", "custo_unitario"], numeric: ["id_ingrediente", "custo_unitario"] },
  { file: "marmita_ingredientes.csv", table: "marmita_ingredientes", columns: ["id_marmita", "id_ingrediente", "quantidade"], numeric: ["id_marmita", "id_ingrediente", "quantidade"] },
  { file: "pedidos.csv", table: "pedidos", columns: ["id_pedido", "id_cliente", "data_pedido", "status", "valor_total"], numeric: ["id_pedido", "id_cliente", "valor_total"] },
  { file: "itens_pedido.csv", table: "itens_pedido", columns: ["id_item", "id_pedido", "id_marmita", "quantidade", "preco_unitario"], numeric: ["id_item", "id_pedido", "id_marmita", "quantidade", "preco_unitario"] },
  { file: "pagamentos.csv", table: "pagamentos", columns: ["id_pagamento", "id_pedido", "forma_pagamento", "valor", "status_pagamento"], numeric: ["id_pagamento", "id_pedido", "valor"] },
];

function parseCsv(fileName) {
  const content = readFileSync(join(dataDirectory, fileName), "utf8").replace(/^\uFEFF/, "").trim();
  const [headerLine, ...lines] = content.split(/\r?\n/);
  const headers = headerLine.split(",");
  return { headers, rows: lines.filter(Boolean).map((line) => line.split(",")) };
}

function validateValue(value, column, numericColumns, fileName) {
  if (value === undefined || value.trim() === "") {
    throw new Error(`${fileName}: valor obrigatório ausente na coluna ${column}.`);
  }
  if (numericColumns.includes(column) && !Number.isFinite(Number(value))) {
    throw new Error(`${fileName}: valor numérico inválido na coluna ${column}.`);
  }
  if (column === "data_pedido" && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) {
    throw new Error(`${fileName}: data_pedido deve estar no formato YYYY-MM-DD HH:mm.`);
  }
}

function setupDatabase() {
  mkdirSync(databaseDirectory, { recursive: true });
  if (existsSync(temporaryPath)) rmSync(temporaryPath);
  const database = new Database(temporaryPath);

  try {
    database.exec(readFileSync(join(databaseDirectory, "schema.sql"), "utf8"));
    const loadAll = database.transaction(() => {
      for (const definition of tableDefinitions) {
        const { headers, rows } = parseCsv(definition.file);
        if (headers.join(",") !== definition.columns.join(",")) {
          throw new Error(`${definition.file}: cabeçalho não corresponde ao esperado.`);
        }
        const placeholders = definition.columns.map(() => "?").join(", ");
        const statement = database.prepare(`INSERT INTO ${definition.table} (${definition.columns.join(", ")}) VALUES (${placeholders})`);
        for (const row of rows) {
          if (row.length !== definition.columns.length) {
            throw new Error(`${definition.file}: linha com quantidade inválida de colunas.`);
          }
          row.forEach((value, index) => validateValue(value, definition.columns[index], definition.numeric, definition.file));
          statement.run(...row.map((value, index) => definition.numeric.includes(definition.columns[index]) ? Number(value) : value));
        }
      }
    });
    loadAll();
    const integrity = database.pragma("integrity_check", { simple: true });
    const foreignKeys = database.pragma("foreign_key_check");
    if (integrity !== "ok" || foreignKeys.length > 0) throw new Error("A validação de integridade do SQLite falhou.");
  } finally {
    database.close();
  }

  renameSync(temporaryPath, databasePath);
  console.log(`Banco criado com sucesso em ${basename(databasePath)}.`);
}

try {
  setupDatabase();
} catch (error) {
  if (existsSync(temporaryPath)) rmSync(temporaryPath);
  console.error(error instanceof Error ? error.message : "Falha inesperada ao criar o banco.");
  process.exitCode = 1;
}
