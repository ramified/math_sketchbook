import type { DatabaseSync, SQLInputValue } from "node:sqlite";

/** Run application D1 statements and batches against SQLite in memory. */
export function sqliteD1(sql: DatabaseSync, queries: string[] = []): D1Database {
  function prepare(text: string) {
    queries.push(text);
    const statement = sql.prepare(text);
    const bound = (params: SQLInputValue[]) => ({
      bind: (...values: SQLInputValue[]) => bound(values),
      first: async () => statement.get(...params) ?? null,
      all: async () => ({ results: statement.all(...params) }),
      run: async () => ({ results: [], meta: statement.run(...params) }),
      execute: () => ({ results: statement.all(...params) }),
    });
    return bound([]);
  }
  return {
    prepare,
    async batch(statements: { execute: () => unknown }[]) {
      sql.exec("BEGIN");
      try {
        const results = statements.map((statement) => statement.execute());
        sql.exec("COMMIT");
        return results;
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  } as unknown as D1Database;
}
