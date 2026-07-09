declare module 'sql.js' {
  interface Database {
    run(sql: string, params?: any[]): void;
    prepare(sql: string): Statement;
    export(): Uint8Array;
    getRowsModified(): number;
    close(): void;
  }

  interface Statement {
    bind(params: any[]): void;
    step(): boolean;
    getAsObject(): any;
    free(): void;
  }

  interface SqlJsConfig {
    locateFile?: (file: string) => string;
  }

  function initSqlJs(config?: SqlJsConfig): Promise<{
    Database: typeof Database;
  }>;

  export = initSqlJs;
}