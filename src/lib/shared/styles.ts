// 画面共通のスタイル（全画面で見た目を揃えるため、ここだけで定義する）

// 白いカード（角丸＋薄い枠線＋影）。余白は使う側で付ける
export const cardStyle = 'rounded-2xl border border-gray-100 bg-white shadow-lg shadow-gray-200/70';

// クリックできるカード（ホバーで影を強くして青い枠を出す）
export const clickableCardStyle = `${cardStyle} transition hover:shadow-xl hover:ring-2 hover:ring-blue-100`;

// ページの見出し
export const pageTitleStyle = 'mb-6 text-2xl font-bold text-gray-900';

// 入力項目1つ分のかたまり（ラベル＋入力欄）
export const fieldStyle = 'mb-5';

// ラベル
export const labelStyle = 'block text-sm font-medium text-gray-700 mb-2';

// 入力欄・セレクトボックス（フォーカス時は背景を白にして青い枠と影を付ける）
export const inputStyle =
  'w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-gray-900 placeholder:text-gray-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100';

// メインのボタン（保存・追加など）
export const primaryButtonStyle =
  'px-4 py-2 bg-blue-600 text-white font-medium rounded-lg shadow-sm transition hover:bg-blue-700 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed';

// サブのボタン（キャンセルなど）
export const secondaryButtonStyle =
  'px-4 py-2 border border-gray-300 rounded-lg transition hover:bg-gray-100';

// 削除ボタン
export const dangerButtonStyle =
  'px-4 py-2 text-red-600 border border-red-600 rounded-lg transition hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed';

// 明細の種類ごとの色（text：見出し・金額の文字色、outlineButton：「＋追加」ボタン）
export const entryColorStyles = {
  budget: {
    text: 'text-blue-600',
    outlineButton: 'text-blue-600 border-blue-600 hover:bg-blue-50',
  },
  expense: {
    text: 'text-red-500',
    outlineButton: 'text-red-500 border-red-500 hover:bg-red-50',
  },
} as const;

// テキストリンク
export const linkStyle = 'text-blue-600 font-medium hover:underline';
