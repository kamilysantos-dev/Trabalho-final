import Database from "better-sqlite3";
import { existsSync } from "node:fs";
import { join } from "node:path";

const databasePath = join(process.cwd(), "database", "fitbox.sqlite");

export function createReadOnlyDatabase() {
  if (!existsSync(databasePath)) {
    throw new Error("O banco de demonstração não está disponível.");
  }

  return new Database(databasePath, { readonly: true, fileMustExist: true });
}
