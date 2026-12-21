# 3-1：CLI の入口と引数解析

## 1. 学習目標・承認済みの設計

ターミナルから渡したコマンドと対象フォルダを、Node.js がどのように受け取り、実行に使える値へ変えるかを追う。3-1 は `dev`、`build`、`preview` の判別と対象ディレクトリの解決まで。Vite の起動は 3-2、`build` と `preview` の処理は 3-3 で扱う。

## 2. 処理フローと主要ファイル

### コマンドを打ってから対象フォルダが決まるまで

```mermaid
flowchart TD
    A["ターミナルで実行<br/>pnpm mini-nuxt dev --cwd playground"]
    B["pnpm がルートの package.json を読み<br/>Node.js で cli/index.ts を起動"]
    C["index.ts が渡す入力<br/>argv.slice(2) と現在の作業ディレクトリ"]
    D{"args.ts<br/>引数なし、またはヘルプ指定？"}
    E["ヘルプを返す<br/>index.ts が使い方を表示して終了"]
    F["コマンドとオプションを確認<br/>対象の絶対パスを求め、フォルダの存在を確認"]
    G["理由を表示して終了コード 1"]
    H["index.ts に返す結果<br/>コマンド dev と playground の絶対パス"]

    A --> B --> C --> D
    D -->|はい| E
    D -->|いいえ| F
    F -->|引数やパスが不正| G
    F -->|有効| H
```

この例で `process.argv.slice(2)` に入る値は `['dev', '--cwd', 'playground']`。先頭の `pnpm mini-nuxt` はスクリプトを起動するための呼び出しで、CLI が受け取るのはその後ろの3つ。ルートから実行すれば、相対パスの `playground` はプロジェクトルートを基準に解決される。`--cwd` を省略した場合は現在の作業ディレクトリ自体が対象になる。

図の最後は **引数解析の出力**。3-1 時点では `dev` を認識して準備中と表示する。3-2 では、同じ出力から `index.ts` が `startDevServer(args.cwd)` を呼ぶ。[3-2 の起動シーケンス](03-2-vite-dev-server.md#2-処理フローと主要ファイル)

- `packages/core/src/cli/index.ts` はターミナルとの接点で、表示先と終了コードを決める。
- `packages/core/src/cli/args.ts` は引数を検証し、ヘルプまたはコマンド名と対象ディレクトリを返す。
- `playground/tests/cli-args.spec.ts` は解析関数を Node.js 環境で検証する。

## 3. AI への指示・設計変更の経緯

設計の承認を受け、ルートの pnpm スクリプトを入口として追加した。初回の型検査では CLI テストがブラウザ用の設定に含まれ、`node:fs` などの型を解決できなかった。既存の Node.js 用設定に CLI ソースと CLI テストを含め、プロジェクトに備わっている `@types/node` を明示して解決した。

CLI ソースをエディタで直接開くと、TypeScript が core の設定を見つけられず、`process` や拡張子付きの import にエラーを出した。そこで `packages/core/tsconfig.json` と core の開発依存 `@types/node` を追加した。既存の一括型検査からも core を参照し、CLI テストは引き続き playground の Node.js 用設定で検査する。

VS Code の JSON スキーマ取得警告には、4つの `tsconfig` で取得可能な `https://www.schemastore.org/tsconfig.json` を明示して対処した。core と playground の各設定で型検査が通り、ユーザーがエディタの警告が消えたことを確認した。

## 4. 実装した仕組み

`process.argv` の先頭2要素は Node.js の実行ファイルとスクリプトのパス。残りが CLI に渡した引数である。`process.cwd()` は Node.js プロセスの現在の作業ディレクトリを返す。相対指定の `--cwd playground` はそのディレクトリを基準に、絶対パスの指定はその場所に解決する。`--cwd` を省略した場合の対象も現在の作業ディレクトリである。 [Node.js の process.argv](https://nodejs.org/docs/latest-v24.x/api/process.html#processargv) · [Node.js の process.cwd()](https://nodejs.org/docs/latest-v24.x/api/process.html#processcwd)

引数なし、`--help`、`-h` は使い方を標準出力に表示して `0` で終了する。引数の誤りや準備中の処理は標準エラーに表示して `1` で終了する。現在の開発サーバーは `pnpm dev` で起動できる。

## 5. テスト・実行コマンド・結果

Node.js 24.15.0、pnpm 10.33.2 で確認した。

| 実行内容 | 結果 |
| --- | --- |
| `pnpm test` | 19件成功。CLI の解析16件と既存アプリの3件。 |
| `pnpm typecheck`、`pnpm build` | core と playground の型設定で成功。 |
| TypeScript 言語サーバーで CLI ソースとテストを個別に開く | それぞれ対応する `tsconfig` が選ばれ、構文・型の診断は0件。 |
| `pnpm --silent mini-nuxt`、`pnpm --silent mini-nuxt --help` | 使い方を標準出力に表示して終了コード `0`。 |
| `pnpm --silent mini-nuxt dev --cwd playground` と `build`、`preview` | コマンド名と対象の絶対パスを標準エラーに表示して終了コード `1`。 |
| 未知コマンド、未知オプション、`--cwd` の値なし、存在しないディレクトリ | 各理由を標準エラーに表示して終了コード `1`。 |

## 6. Nuxt との比較

Nuxt 4 の `nuxt dev` は対象フォルダを引数で指定できる。mini-nuxt でも `--cwd` を使って対象を指定でき、この小章では絶対パスを確定するところまで実装した。 [Nuxt 4 の dev コマンド](https://nuxt.com/docs/4.x/api/commands/dev)

## 7. 理解度確認

1. `pnpm mini-nuxt dev --cwd playground` を実行すると、`process.argv.slice(2)` には何が入るか。
2. ルートで `--cwd playground` を指定すると、どこを基準に絶対パスが決まるか。省略した場合はどうなるか。
3. `pnpm dev` と `pnpm mini-nuxt dev --cwd playground` を今実行すると、それぞれどうなるか。

回答と補足

1. コマンド、オプション、ディレクトリの順に `['dev', '--cwd', 'playground']` が入る。
2. `--cwd playground` は Node.js の現在の作業ディレクトリを基準に解決する。ルートから実行すれば `<プロジェクトルート>/playground` が対象になり、省略時は現在の作業ディレクトリが対象になる。
3. `pnpm dev` は playground の Vite を起動する。`pnpm mini-nuxt dev --cwd playground` は対象フォルダと準備中のメッセージを表示して終了する。CLI から Vite を起動する処理は 3-2 で追加する。

## 8. 完了確認・残課題

実装・検証・理解度確認を終え、ユーザーの完了確認を受けてロードマップの 3-1 を完了に更新した。次の小章は 3-2「dev コマンドと Vite 起動」。
