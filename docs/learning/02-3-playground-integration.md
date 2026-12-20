# 2-3：最小アプリの移設と利用確認

## 1. 学習目標・承認済みの設計

第1章の Vue アプリを `playground/` に移し、2-2 で定義した依存を実際の import と画面描画につなげる。フレームワーク側は Vue アプリを生成する。利用側はルートコンポーネントとマウント先を選び、画面と状態を管理する。

## 2. 処理フローと主要ファイル

1. ルートの `pnpm dev` が `--filter @mini-nuxt/playground` で playground の `dev` スクリプトを実行する。
2. Vite が `playground/index.html` を配信し、ブラウザが `playground/src/main.ts` を読み込む。
3. `main.ts` の `@mini-nuxt/core` への import は、pnpm のローカルリンクと core の `exports` を経由して `packages/core/src/index.ts` に解決される。
4. `createMiniNuxtApp(App)` が Vue アプリを返し、playground が `mount('#app')` を呼んで描画する。

| ファイル | 役割 |
| --- | --- |
| `packages/core/package.json`、`packages/core/src/index.ts` | パッケージの公開入口と Vue アプリ生成関数 |
| `playground/package.json` | Vite・Vitest・型検査のスクリプトと、アプリが直接使う依存 |
| `playground/index.html`、`playground/src/` | ブラウザの入口、画面、カウンターの状態、スタイル |
| `playground/vite.config.ts`、`playground/tsconfig*.json` | SFC 変換、テスト環境、型検査 |
| `playground/tests/App.spec.ts` | 初期表示、クリック時の更新、公開 API 経由の描画を検証 |
| ルートの `package.json`、`pnpm-lock.yaml` | コマンドの委譲と、ワークスペース全体の依存解決結果 |

## 3. AI への指示・設計変更の経緯

2-2 でパッケージの検出とリンクを確認し、2-3 の設計承認後にアプリと設定を移設した。普段のコマンドをルートから実行できるよう、既存のスクリプト名を委譲の入口として使った。

## 4. 実装した仕組み

`workspace:*` は依存先パッケージをローカルで解決する指定で、`exports` の `.` はパッケージ名で import したときの入口である。公開入口には TypeScript ソースを指定し、Vite がリンク先をアプリのソースとともに処理する。この構成はワークスペース内で利用するためのもの。 [Vite のリンクされた依存関係](https://vite.dev/guide/dep-pre-bundling.html#monorepos-and-linked-dependencies)

core は Vue の `Component` を受け取り、`createApp()` から得た Vue の `App` を返す。利用側が `App.vue` を渡してマウント先を選ぶ。core の `peerDependencies` は利用側に互換性のある Vue を要求し、開発用の Vue と playground の Vue はともに 3.5.48 を指定している。 [Vue Application API](https://vuejs.org/api/application.html)

## 5. テスト・実行コマンド・結果・未検証事項

Node.js 24.15.0、pnpm 10.33.2 で、プロジェクトルートから確認した。

| 実行内容 | 結果 |
| --- | --- |
| `CI=true pnpm install --no-frozen-lockfile --store-dir /private/tmp/mini-nuxt-pnpm-store` | 成功。ルート・core・playground の依存を lockfile に反映。既存の推移依存 `glob@13.0.7` の非推奨警告あり。 |
| `CI=true pnpm install --frozen-lockfile --offline --store-dir /private/tmp/mini-nuxt-pnpm-store` | 成功。更新した lockfile と既存ストアで再実行できた。 |
| `pnpm --filter @mini-nuxt/playground list @mini-nuxt/core vue --depth 0` | `@mini-nuxt/core@link:../packages/core` と `vue@3.5.48` を確認。 |
| `pnpm test` | 3件成功。既存の初期表示・クリックと、公開 API 経由でのマウントを確認。 |
| `pnpm typecheck`、`pnpm build` | 成功。型検査が通り、`playground/dist/` に成果物を生成した。 |
| `pnpm dev --host 127.0.0.1 --port 5173 --strictPort` | 成功。ブラウザで初期表示とクリック後の `count: 0` → `count: 1` を確認した。 |
| `pnpm preview --host 127.0.0.1 --port 4173 --strictPort` | 成功。ビルド版もブラウザで `count: 0` → `count: 1` を確認した。 |

通常は `pnpm install --frozen-lockfile` で依存を準備し、`pnpm dev` か `pnpm build` に続けて `pnpm preview` を使う。検証コマンドのストアパスはこの実行環境に固有。保存時の HMR と複数ブラウザ間の互換性は今回の確認項目に含めていない。

## 6. Nuxt との比較

Nuxt 4 は `app/app.vue` をアプリのルートコンポーネントとして扱う。この小章では `main.ts` が `App.vue` を明示的に公開関数へ渡すため、コンポーネントと起動処理の接続をコード上で追える。比較は Nuxt 4 の公式ドキュメントに基づく。 [Nuxt 4 の app.vue](https://nuxt.com/docs/4.x/directory-structure/app/app)

ルートからパッケージを指定してコマンドを実行する手順は、pnpm 10 の公式仕様を参照した。 [pnpm 10 の Filtering](https://pnpm.io/10.x/filtering)

## 7. 理解度確認

1. `workspace:*` と `exports` は、`@mini-nuxt/core` を import する流れのどこに関わるか。
2. `createMiniNuxtApp(App)` と `mount('#app')` は、それぞれ何をしているか。カウンターの状態はどこにあるか。
3. ルートから `pnpm build` を実行したとき、どのパッケージのスクリプトが動き、成果物はどこに出るか。
4. core が Vue を `peerDependencies` に宣言すると、利用側に何を求めることになるか。

回答と補足

1. `workspace:*` は依存先を同じワークスペース内のパッケージに指定する。`exports` はパッケージ名で import したときの入口を `./src/index.ts` に指定する。
2. `createMiniNuxtApp(App)` は Vue の `createApp` を呼び出してアプリを返す。`mount('#app')` が DOM に描画し、カウンターの状態は `App.vue` の `ref(0)` が持つ。
3. ルートの `pnpm build` は `playground` のスクリプトに委譲する。Vite が import された core のコードも処理し、成果物を `playground/dist/` に出力する。
4. `peerDependencies` で、core は利用側に互換性のある Vue（`^3.5.48`）を求める。

## 8. 完了確認・残課題

実装・検証・理解度確認を終え、ユーザーの完了確認を受けてロードマップの 2-3 と第2章を完了に更新した。次の小章は 3-1「CLI の入口と引数解析」。
