// 表示や日付キーの書式（画面・集計のどこから使っても同じ形になるよう、ここだけで定義する）

// 数値を3桁区切りにする（例：1234 → '1,234'）
export function formatNumber(amount: number) {
  return amount.toLocaleString();
}

// 金額を「1,234円」の形にする
export function formatYen(amount: number) {
  return `${formatNumber(amount)}円`;
}

// 数値を2桁の文字列にする（例：1 → '01'）
function pad2(value: number) {
  return String(value).padStart(2, '0');
}

// 年・月を「YYYY-MM」形式にする
export function toMonthKey(year: number, month: number) {
  return `${year}-${pad2(month)}`;
}

// 年・月・日を「YYYY-MM-DD」形式にする
export function toDateKey(year: number, month: number, day: number) {
  return `${toMonthKey(year, month)}-${pad2(day)}`;
}

// 月（YYYY-MM）の期間を返す（start：その月の1日、end：翌月の1日。end の日は含まない）
// ※DB で「date >= start AND date < end」と絞り込むため（インデックスが効く形）
export function getMonthRange(monthKey: string) {
  const [year, month] = monthKey.split('-').map(Number);
  const next = new Date(year, month, 1); // 翌月の1日（12月なら翌年1月）
  return {
    start: `${monthKey}-01`,
    end: `${toMonthKey(next.getFullYear(), next.getMonth() + 1)}-01`,
  };
}
