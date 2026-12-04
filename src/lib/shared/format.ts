// 表示や日付キーの書式（画面・集計のどこから使っても同じ形になるよう、ここだけで定義する）

// 金額を「1,234円」の形にする
export function formatYen(amount: number) {
  return `${amount.toLocaleString()}円`;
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
