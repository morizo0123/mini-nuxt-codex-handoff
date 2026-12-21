# 3-2：dev コマンドと Vite 起動

## 1. 学習目標・承認済みの設計

3-1 で解析した `dev` と対象ディレクトリを使って、playground の Vite 開発サーバーを CLI から起動する。アクセス先の表示と、`Ctrl+C` による終了までを追う。

## 2. 処理フローと主要ファイル

1. `pnpm mini-nuxt dev --cwd playground` を実行する。
2. `cli/args.ts` が `playground` を絶対パスに解決し、`cli/index.ts` が `dev` の処理を呼ぶ。
3. `cli/dev.ts` が対象の `index.html` を確認し、Vite の `root` に対象の絶対パスを渡す。
4. Vite が対象の設定を読み込み、`listen()` で配信を開始する。`printUrls()` がアクセス先を表示する。
5. `Ctrl+C` で Node.js が `SIGINT` を受け取ると、`server.close()` が待ち受けと監視を閉じる。

## 3. 設計上の判断

CLI が Vite を直接 import するため、`packages/core/package.json` に実行時依存として playground と同じ Vite 8.4.4 を指定した。`pnpm-lock.yaml` には core の依存としてその解決結果が加わった。`cli/index.ts` は `dev` が選ばれた時点で Vite を使うモジュールを読み込む。

## 4. 実装した仕組み

`createServer({ root: cwd })` の `root` は、Vite が `index.html` や設定ファイルを探す基準である。CLI はプロセスの作業ディレクトリを変更せず、解析済みのパスを引数で渡す。接続先は `127.0.0.1`。対象の HTML 入口がなければ、そのパスを標準エラーに表示して終了する。 [Vite の JavaScript API](https://vite.dev/guide/api-javascript.html#createserver)

`SIGINT` を受けた Node.js の CLI は終了コード `130` を設定し、Vite の `close()` を呼ぶ。Vite の起動準備と公開 URL の表示が済んだあとに、HTTP でアプリを開ける。

## 5. テスト・実行コマンド・結果

Node.js 24.15.0、pnpm 10.33.2、Vite 8.4.4 で確認した。

| 検証 | 結果 |
| --- | --- |
| `pnpm install --frozen-lockfile --offline --store-dir /private/tmp/mini-nuxt-pnpm-store` | 検証環境のストアと更新した lockfile で成功。 |
| `pnpm test` | 21件成功。追加した2件で起動・HTTP 取得・停止と、HTML 入口がない場合のエラーを確認。 |
| `pnpm typecheck`、`pnpm build` | 成功。 |
| `pnpm mini-nuxt dev --cwd playground` | 表示された URL をブラウザで開き、クリックで `count: 0` → `count: 1` を確認。 |
| `Ctrl+C` | 起動したコマンドが終了し、確認用 URL への再接続で接続拒否を確認。 |

## 6. Nuxt との比較

Nuxt 4 の `nuxt dev` も対象ディレクトリを指定して開発サーバーを起動できる。この章では、対象の `index.html` と Vite 設定を使って Vue アプリを配信する部分を実装した。 [Nuxt 4 の dev コマンド](https://nuxt.com/docs/4.x/api/commands/dev)

## 7. 理解度確認

1. `--cwd playground` から得た絶対パスは、Vite のどの設定に渡されるか。その設定で何が決まるか。
2. `createServer()` と `listen()` は、それぞれ何をするか。
3. ローカルで `Ctrl+C` を押すと、CLI はどのシグナルを受け取り、Vite のどのメソッドを呼ぶか。

回答と補足

1. 対象フォルダの絶対パスは Vite の `root` に渡す。Vite はそこを基準に設定ファイルや `index.html` を探し、`printUrls()` でアクセス先を表示する。
2. `createServer()` が設定を読み込んでサーバーを準備し、`listen()` が HTTP 接続の待ち受けを始める。
3. `Ctrl+C` で CLI が `SIGINT` を受け取り、`server.close()` が待ち受けとファイル監視を閉じる。

## 8. 完了確認・残課題

実装・検証・理解度確認を終え、ユーザーの完了確認を受けてロードマップの 3-2 を完了に更新した。`build` と `preview` の CLI 処理は 3-3 で扱う。
