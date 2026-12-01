declare module 'pg' {
  export const types: {
    setTypeParser(oid: number, parseFn: (val: string) => unknown): void;
  };
}
