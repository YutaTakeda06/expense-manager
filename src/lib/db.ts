import mysql, { type ResultSetHeader } from 'mysql2/promise';

// DB接続設定を環境変数から取得
const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  // DATE 型を JavaScript の Date ではなく文字列（例：'2026-12-01'）のまま受け取る
  // ※Date にすると JSON 化したときに UTC に変換され、日付が前日にずれるため
  dateStrings: true,
};

// DB接続プールを作成
const pool = mysql.createPool(dbConfig);

// SQL文を実行
export async function executeQuery<T = unknown>(
  sql: string,
  params: (string | number | null)[] = [],
): Promise<T[]> {
  try {
    const [rows] = await pool.execute(sql, params);
    return rows as T[];
  } catch (err) {
    console.error('SQL実行エラー：', err);
    throw err; // エラーを呼び出し元に投げる
  }
}

// INSERT・UPDATE・DELETE を実行し、実行結果（追加したID・変更した行数など）を返す
export async function executeMutation(
  sql: string,
  params: (string | number | null)[] = [],
): Promise<ResultSetHeader> {
  try {
    const [result] = await pool.execute<ResultSetHeader>(sql, params);
    return result;
  } catch (err) {
    console.error('SQL実行エラー：', err);
    throw err; // エラーを呼び出し元に投げる
  }
}
