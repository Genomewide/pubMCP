/**
 * CURIE parsing and formatting utilities.
 */

export function parseCurie(curie: string): { prefix: string; id: string } {
  const idx = curie.indexOf(":");
  if (idx === -1) {
    return { prefix: "", id: curie };
  }
  return { prefix: curie.slice(0, idx), id: curie.slice(idx + 1) };
}

export function formatCurie(prefix: string, id: string): string {
  return `${prefix}:${id}`;
}

export function isValidCurie(s: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_.]*:.+$/.test(s);
}
