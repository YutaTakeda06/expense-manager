// id を持つデータの一覧を操作する関数（state の更新で使う。元の配列は変更せず新しい配列を返す）

type WithId = { id: number };

// 同じ id があれば置き換え、なければ末尾に追加する
export function upsertById<T extends WithId>(list: T[], item: T): T[] {
  return list.some((current) => current.id === item.id)
    ? list.map((current) => (current.id === item.id ? item : current))
    : [...list, item];
}

// 指定した id のデータを取り除く
export function removeById<T extends WithId>(list: T[], id: number): T[] {
  return list.filter((item) => item.id !== id);
}
