
# TODOアプリ 実装手順書（V1）

## 1. 実装の目的

01_requirements.mdと02_design.mdに基づき、
TODOアプリのV1を実装する。

REQ-01：TODO一覧表示
REQ-02：TODO登録
REQ-03：完了状態の部分更新
REQ-04：TODO削除

既存のExpress、TypeScript、EJS、Neon、
Vercelの環境を利用する。

既存の /、/api/db-check、/db-sample は維持する。

## 2. 作業用ブランチの作成

作業内容：
mainを最新の状態にして、V1用ブランチを作成する。

実行コマンド：

    git switch main
    git pull origin main
    git switch -c feature/todo-v1
    git branch

期待結果：
feature/todo-v1が現在のブランチになっている。

失敗時：
現在のブランチとGitの変更状態を確認する。

## 3. SQLファイルの作成

対象ファイル：
sql/todo/020_create_todo_tasks.sql

作業内容：
TODOを保存するtodo_tasksテーブルのSQLを作成する。

    CREATE TABLE IF NOT EXISTS todo_tasks (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      title TEXT NOT NULL CHECK (
        char_length(title) BETWEEN 1 AND 100
        AND char_length(btrim(title)) > 0
      ),
      is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

期待結果：
SQLファイルが指定された場所に保存されている。

失敗時：
ファイル名、保存場所、SQLの構文を確認する。

## 4. NeonでSQLを実行する

対象ファイル：
sql/todo/020_create_todo_tasks.sql
sql/README.md

作業内容：
NeonのSQL Editorを開き、作成したSQLを
貼り付けて手動で実行する。

確認用SQL：

    SELECT * FROM todo_tasks ORDER BY id;

期待結果：
todo_tasksテーブルが作成され、
初回はデータが0件となる。

sql/README.mdに実行日、対象ブランチ、
データベース名、実行結果を記録する。

失敗時：
Neonの接続先、SQLの構文、
テーブル名を確認する。

## 5. REQ-01：一覧APIの実装

対象ファイル：
src/apps/todo/todoModel.ts
src/apps/todo/todoController.ts
src/apps/todo/todoRouter.ts
index.ts

作業内容：
ModelにSELECT処理を作成する。
Controllerで取得結果をJSONに変換する。
RouterにGET処理を登録する。

index.tsでtodoRouterをimportし、
/api/v1/todosに登録する。
JSONを受け取るためexpress.json()も設定する。

確認コマンド：

    npm run build
    npm run dev

別のターミナルで実行：

    curl.exe http://localhost:3000/api/v1/todos

期待結果：
HTTP 200でTODO一覧が返される。
0件の場合は {"data":[]} が返される。

失敗時：
ルーティング、DB接続、SQLを確認する。

## 6. REQ-02：登録APIの実装

対象ファイル：
todoModel.ts
todoController.ts
todoRouter.ts

作業内容：
POST /api/v1/todosを実装する。

titleの前後の空白を取り除き、
1〜100文字であることを確認する。

SQLパラメーターを使用してINSERTを行う。
初期状態は未完了とする。

確認コマンド（PowerShell）：

    Invoke-RestMethod `
      -Method Post `
      -Uri http://localhost:3000/api/v1/todos `
      -ContentType "application/json" `
      -Body '{"title":"Test task"}'

期待結果：
HTTP 201で登録されたTODOが返される。
一覧に登録したTODOが表示される。

空文字や101文字の入力は422とする。
リクエスト形式が不正な場合は400とする。

失敗時：
入力検証、express.json()、
INSERT文を確認する。

## 7. REQ-03：部分更新APIの実装

対象ファイル：
todoModel.ts
todoController.ts
todoRouter.ts

作業内容：
PATCH /api/v1/todos/:idを実装する。

IDが1以上の整数であることを確認する。
isCompletedがboolean型であることを確認する。

SQLのUPDATEを使用して完了状態を変更する。
タイトルは変更しない。

確認コマンド（PowerShell）：

    Invoke-RestMethod `
      -Method Patch `
      -Uri http://localhost:3000/api/v1/todos/1 `
      -ContentType "application/json" `
      -Body '{"isCompleted":true}'

IDは実際に登録されたTODOのIDを使用する。

期待結果：
HTTP 200で更新されたTODOが返される。
isCompletedがtrueになる。

存在しないIDの場合は404を返す。

失敗時：
ID、入力値、UPDATE文を確認する。

## 8. REQ-04：削除APIの実装

対象ファイル：
todoModel.ts
todoController.ts
todoRouter.ts

作業内容：
DELETE /api/v1/todos/:idを実装する。

IDが1以上の整数であることを確認する。
SQLのDELETEを使用して対象データを削除する。

確認コマンド：

    curl.exe -i -X DELETE http://localhost:3000/api/v1/todos/1

IDは実際に登録されたTODOのIDを使用する。

期待結果：
HTTP 204が返され、レスポンス本文はない。
削除したTODOが一覧から消える。

存在しないIDの場合は404を返す。

失敗時：
ID、DELETE文、削除件数を確認する。

## 9. TodoApiクラスの実装

対象ファイル：
public/todo/todo.js

作業内容：
Fetch APIを利用してサーバーと通信する
TodoApiクラスを作成する。

実装するメソッド：

- getTodos()
- createTodo(title)
- updateTodo(id, isCompleted)
- deleteTodo(id)

各メソッドを設計書のAPI仕様に対応させる。

HTTP 204の場合はJSONの解析を行わない。
エラー時は画面にメッセージを表示する。

期待結果：
JavaScriptから4つのAPIを利用できる。

失敗時：
APIのURL、HTTPメソッド、
JSONの形式を確認する。

## 10. TODO画面の実装

対象ファイル：
views/todo/index.ejs
public/todo/todo.js
index.ts

作業内容：
EJSを使用してTODO画面を作成する。

画面には以下の項目を設置する。

- タイトル入力欄
- 登録ボタン
- TODO一覧
- 完了状態のチェックボックス
- 削除ボタン
- エラー表示欄

index.tsに/todoのルーティングを追加する。

TodoApiを使用して一覧取得、登録、
更新、削除を行う。

操作が成功したら一覧を再取得する。
入力された文字列はtextContentなどで
安全に表示する。

確認URL：
http://localhost:3000/todo

期待結果：
ブラウザ上でTODOの4操作が実行できる。

0件の場合は「TODOがありません」と表示する。

失敗時：
EJSの配置、JavaScriptの読み込み、
ルーティングを確認する。

## 11. ローカル環境のテスト

実行コマンド：

    npm run build
    npm run dev

確認項目：

- TODO一覧が表示される。
- 0件時の表示が正しい。
- TODOを登録できる。
- 空文字を登録できない。
- 101文字以上を登録できない。
- 完了状態を変更できる。
- 不正なIDを処理できる。
- 存在しないIDは404となる。
- TODOを削除できる。
- 再読み込み後もDBの内容が維持される。
- 既存のトップページとDB接続が動作する。

期待結果：
すべての必須機能が正常に動作する。

失敗時：
ブラウザの開発者ツールと
VS Codeのターミナルを確認する。

## 12. Vercel Previewでのテスト

作業内容：
.envがGitの管理対象外であることを確認する。

実行コマンド：

    git check-ignore .env
    git status
    git add .
    git status
    git commit -m "feat: TODOアプリV1実装"
    git push -u origin feature/todo-v1

VercelでPreviewのデプロイを確認する。

Preview URLの/todoを開き、
ローカル環境と同じテストを行う。

期待結果：
Preview環境で4つの機能が動作する。

失敗時：
VercelのBuild Logs、Runtime Logs、
Environment Variablesを確認する。

## 13. Pull Requestの作成

GitHubでfeature/todo-v1からmainへの
Pull Requestを作成する。

記載する内容：

- 実装した機能
- 変更したファイル
- SQLの実行先と結果
- ローカルのテスト結果
- Previewのテスト結果
- Preview URL

問題がないことを確認してmainへマージする。

期待結果：
mainにTODOアプリV1が反映される。

失敗時：
コンフリクトとテスト結果を確認する。

## 14. Productionでのテスト

mainへのマージ後、Vercelで自動再デプロイ
されることを確認する。

確認URL：

https://ai-drive-project2026-seven.vercel.app/todo

TODOの一覧、登録、更新、削除を確認する。

既存のトップページとDB接続も確認する。

期待結果：
Production環境で必須機能が正常に動作する。

失敗時：
最新のデプロイ状態、環境変数、
Vercelのログを確認する。

## 15. テスト結果の記録

対象ファイル：
docs/todo/04_test_results.md

Local、Preview、Productionの3環境について、
以下の情報を記録する。

- テストID
- 対応する要件ID
- テスト内容
- 期待結果
- 実際の結果
- 合否
- エラーと修正内容
- 実施日

実際に確認した結果のみを記載する。

PreviewとProductionは同じNeon DBを
使用するため、一方のデータ変更が
他方にも影響することに注意する。

## 16. 最終確認

- REQ-01〜REQ-04がすべて実装されている。
- 要件定義書、設計書、実装手順書が一致する。
- SQLファイルと実行記録が保存されている。
- TodoApiの4メソッドが実装されている。
- 3環境のテスト結果が記録されている。
- Pull Requestが作成されている。
- .envや秘密情報がGitHubに含まれていない。
- 個人情報を登録していない。
- 既存の機能が正常に動作する。

## 17. 要確認事項

授業資料のV1共通仕様とJSONの詳細形式、
400と422の判定条件を照合する。

現在のtsconfig.jsonと追加ファイルの配置で
正常にビルドできることを確認する。

資料に収録されていない仕様については、
実装前に確認する。
