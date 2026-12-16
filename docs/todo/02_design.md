
# TODOアプリ 設計書（V1）

## 1. 作るものとファイルの役割

01_requirements.mdのREQ-01〜REQ-04に基づき、
TODOの一覧表示、登録、完了状態の変更、削除を実装する。

既存のExpress、TypeScript、EJS、Neonの環境を利用し、
MVCの考え方に基づいて処理を分割する。

### ファイル構成

| ファイル | 役割 |
|---|---|
| index.ts | サーバー起動とルーティングの登録 |
| db.ts | Neon DBへの接続 |
| src/apps/todo/todoRouter.ts | APIのルーティング |
| src/apps/todo/todoController.ts | 入力検証とレスポンス処理 |
| src/apps/todo/todoModel.ts | SQLによるDB操作 |
| views/todo/index.ejs | TODO一覧画面 |
| public/todo/todo.js | Fetch APIと画面操作 |
| sql/todo/020_create_todo_tasks.sql | テーブル作成 |
| sql/README.md | SQLの実行記録 |
| docs/todo/01_requirements.md | 要件定義書 |
| docs/todo/02_design.md | 設計書 |
| docs/todo/03_implementation_plan.md | 実装手順書 |
| docs/todo/04_test_results.md | テスト結果 |

## 2. リクエストの処理の流れ

ブラウザ
  ↓ Fetch API
index.ts
  ↓
todoRouter.ts
  ↓
todoController.ts
  ↓
todoModel.ts
  ↓
db.ts
  ↓
Neon PostgreSQL

DBの処理結果は逆の順序でブラウザへ返す。

index.tsではtodoRouterをimportし、
/api/v1/todosに登録する。

既存の /、/api/db-check、/db-sample は維持する。

## 3. DBの設計

テーブル名：todo_tasks

| カラム名 | データ型 | 制約 |
|---|---|---|
| id | INTEGER | PRIMARY KEY、自動採番 |
| title | TEXT | NOT NULL、1〜100文字 |
| is_completed | BOOLEAN | NOT NULL、初期値FALSE |
| created_at | TIMESTAMPTZ | NOT NULL、初期値NOW() |

titleは前後の空白を除いて1〜100文字とする。
IDは1以上の整数とする。

DBのカラム名はsnake_caseとし、
APIのJSONではcamelCaseに変換する。

| DB | JSON |
|---|---|
| id | id |
| title | title |
| is_completed | isCompleted |
| created_at | createdAt |

## 4. APIの共通ルール

画面URL：/todo
API URL：/api/v1/todos

リクエストとレスポンスにはJSONを使用する。

成功レスポンスの設計案：

{
  "data": {
    "id": 1,
    "title": "課題を提出する",
    "isCompleted": false,
    "createdAt": "2026-10-28T10:00:00.000Z"
  }
}

エラーレスポンスの設計案：

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力内容が正しくありません"
  }
}

成功JSONとエラーJSONの詳細は、
授業のV1共通仕様と照合して確定する。

### HTTPステータス

| ステータス | 意味 |
|---|---|
| 200 | 取得・更新成功 |
| 201 | 登録成功 |
| 204 | 削除成功、本文なし |
| 400 | リクエスト形式が不正 |
| 422 | 入力値が制約を満たさない |
| 404 | 対象のTODOが存在しない |
| 500 | サーバー内部エラー |
| 503 | DBが利用できない |

## 5. APIの機能設計

### 5.1 REQ-01：TODO一覧表示

| 項目 | 内容 |
|---|---|
| メソッド | GET |
| URL | /api/v1/todos |
| リクエスト本文 | なし |
| 成功 | 200 |
| 失敗 | 500、503 |
| DB処理 | SELECT |
| TodoApiメソッド | getTodos() |
| 確認方法 | 一覧表示と0件時の表示を確認 |

レスポンス例：

{
  "data": [
    {
      "id": 1,
      "title": "課題を提出する",
      "isCompleted": false,
      "createdAt": "2026-10-28T10:00:00.000Z"
    }
  ]
}

0件の場合：

{
  "data": []
}

画面には「TODOがありません」と表示する。

### 5.2 REQ-02：TODO登録

| 項目 | 内容 |
|---|---|
| メソッド | POST |
| URL | /api/v1/todos |
| リクエスト本文 | title |
| 成功 | 201 |
| 失敗 | 400、422、500、503 |
| DB処理 | INSERT |
| TodoApiメソッド | createTodo(title) |
| 確認方法 | 正常入力、空文字、101文字を確認 |

リクエスト例：

{
  "title": "課題を提出する"
}

登録時はisCompletedをfalseにする。
登録されたTODOを成功レスポンスのdataに格納する。

### 5.3 REQ-03：完了状態の部分更新

| 項目 | 内容 |
|---|---|
| メソッド | PATCH |
| URL | /api/v1/todos/:id |
| リクエスト本文 | isCompleted |
| 成功 | 200 |
| 失敗 | 400、422、404、500、503 |
| DB処理 | UPDATE |
| TodoApiメソッド | updateTodo(id, isCompleted) |
| 確認方法 | 完了状態の切り替え、不正IDを確認 |

リクエスト例：

{
  "isCompleted": true
}

isCompletedはboolean型のみ許可する。
タイトルの変更は行わない。
更新されたTODOをdataに格納して返す。

### 5.4 REQ-04：TODO削除

| 項目 | 内容 |
|---|---|
| メソッド | DELETE |
| URL | /api/v1/todos/:id |
| リクエスト本文 | なし |
| 成功 | 204 |
| 失敗 | 400、422、404、500、503 |
| DB処理 | DELETE |
| TodoApiメソッド | deleteTodo(id) |
| 確認方法 | 削除後に一覧から消えることを確認 |

削除成功時はレスポンス本文を返さない。

## 6. 画面とTodoApiの設計

画面URL：/todo

### 画面構成

- TODOアプリの見出し
- タイトル入力欄
- 登録ボタン
- TODO一覧
- 完了状態のチェックボックス
- 削除ボタン
- エラーメッセージ表示欄

### TodoApiクラス

public/todo/todo.jsにTodoApiクラスを作成する。

| メソッド | 使用するAPI |
|---|---|
| getTodos() | GET |
| createTodo(title) | POST |
| updateTodo(id, isCompleted) | PATCH |
| deleteTodo(id) | DELETE |

Fetch APIを使用してサーバーと通信する。

登録、更新、削除が成功した後は、
一覧を再取得して画面に反映する。

204の場合はレスポンス本文をJSONとして解析しない。

## 7. エラー処理

RouterではHTTPメソッドとURLを振り分ける。

Controllerでは入力値の検証を行い、
適切なHTTPステータスを返す。

ModelではSQLによるDB操作を行う。

DB接続に失敗した場合は503、
予期しない内部エラーの場合は500を返す。

ブラウザ側ではエラーメッセージを表示する。
接続文字列やパスワードはレスポンスに含めない。

## 8. 実装への注意事項

- index.tsへの変更は最低限にする。
- 既存のルーティングを削除しない。
- SQLにはパラメーターを使用する。
- .envをGitHubにプッシュしない。
- ユーザーが入力した文字列は安全に表示する。
- 個人情報は登録しない。
- V1では認証、優先度、絞り込み、
  タイトル更新を実装しない。
- PreviewとProductionは同じNeon DBを使用する。
- Local、Preview、Productionで4機能を確認する。

## 9. 要確認事項

- 授業のV1共通仕様におけるJSONの詳細形式。
- 400と422の詳細な判定条件。
- 現在のtsconfig.jsonで追加ファイルが
  正常にコンパイルできること。
- 既存のファイル構成とVercelの動作。

実装前に要件定義書、設計書、実装手順書の
内容が一致していることを確認する。
