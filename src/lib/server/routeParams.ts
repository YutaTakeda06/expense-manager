import 'server-only';

// URL の [id] を数値に変換する（不正な値なら null）
export function parseId(id: string): number | null {
  const value = Number(id);
  return Number.isInteger(value) && value > 0 ? value : null;
}
