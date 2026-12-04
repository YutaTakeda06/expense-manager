import 'server-only';
import mysql, { type ResultSetHeader } from 'mysql2/promise';

// DB接続設定を環境変数から取得
const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  // DB_SSL=true のときだけ暗号化して接続する（公開環境の TiDB Cloud では必須。手元の DB では不要）
  ssl:
    process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  // DATE 型を JavaScript の Date ではなく文字列（例：'2026-12-01'）のまま受け取る
  // ※Date にすると JSON 化したときに UTC に変換され、日付が前日にずれるため
  dateStrings: true,
};

// DB接続プールを作成
const pool = mysql.createPool(dbConfig);

// SQL文を実行
// ※エラーはそのまま呼び出し元に投げる（ログは API の withErrorHandling でまとめて出す。
//   UNIQUE 制約違反など、呼び出し元で想定して処理するエラーはログに出さないため）
export async function executeQuery<T = unknown>(
  sql: string,
  params: (string | number | null)[] = [],
): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

// INSERT・UPDATE・DELETE を実行し、実行結果（追加したID・変更した行数など）を返す
export async function executeMutation(
  sql: string,
  params: (string | number | null)[] = [],
): Promise<ResultSetHeader> {
  const [result] = await pool.execute<ResultSetHeader>(sql, params);
  return result;
}

// MySQL のエラー番号
// 1062：UNIQUE 制約違反（例：同じユーザーで同じカテゴリ名）
// 1451：外部キー制約違反（例：予算・支出で使用中のカテゴリを削除しようとした）
export const MYSQL_ERROR_DUPLICATE_ENTRY = 1062;
export const MYSQL_ERROR_ROW_IS_REFERENCED = 1451;

// MySQL のエラー番号を取り出す（MySQL のエラーでなければ null）
export function getMysqlErrno(err: unknown): number | null {
  if (typeof err === 'object' && err !== null && 'errno' in err && typeof err.errno === 'number') {
    return err.errno;
  }
  return null;
}
