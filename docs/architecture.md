# アーキテクチャ設計

## 基本方針

フレームワーク本体と利用アプリを pnpm ワークスペースで分離する。初期は packages/core に集約し、必要が生じた場合だけ責務に応じたパッケージ分割を検討する。Nuxt 本体・Nitro は利用せず、Vue 3・Vite・Vue Router・Hono の連携を自作する。

## 目標ディレクトリ構成

以下は最終的な構成案であり、初期化時にすべての空ディレクトリや機能を作成する必要はない。実装ファイルは各章で決める。

```text
mini-nuxt/
├── packages/
│   └── core/
│       ├── src/
│       │   ├── cli/
│       │   ├── routing/
│       │   ├── plugins/
│       │   ├── runtime/
│       │   └── server/
│       └── package.json
├── playground/
│   ├── pages/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── middleware/
│   ├── plugins/
│   ├── server/
│   │   └── api/
│   ├── app.vue
│   ├── mini-nuxt.config.ts
│   └── package.json
├── docs/
│   ├── requirements.md
│   ├── architecture.md
│   ├── roadmap.md
│   └── learning/
├── tests/
├── AGENTS.md
├── README.md
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
└── package.json
```

| 領域 | 責務 |
| --- | --- |
| packages/core/src/cli | コマンド受付、プロジェクト設定、開発／ビルド／preview の起動 |
| packages/core/src/routing | pages/ の走査・ルート生成 |
| packages/core/src/plugins | Vite プラグイン、仮想モジュール、自動 import・型生成 |
| packages/core/src/runtime | Vue アプリの生成、ページ・レイアウト、ルーター、データ取得 |
| packages/core/src/server | Hono、SSR、Server API、静的成果物の配信 |
| playground | フレームワークを使うサンプルアプリ。固有のページ・API・コンポーネント |
| tests | 機能単位のテスト、統合テスト（必要に応じてソースと併置） |
| docs/learning | 章ごとの設計・検証・学習記録 |

パッケージ名は @mini-nuxt/core を候補とする。CLI のコマンド名は mini-nuxt。実際のパッケージ設定や公開入口は該当章で合意する。

## 全体像

```mermaid
flowchart TD
    A[playground] --> P[pages]
    A --> C[components / composables]
    A --> S[server/api]
    P --> R[Route Generator]
    C --> I[Auto Import]
    R --> V[Vite Plugin / Module Generation]
    I --> V
    V --> U[Vue App + Vue Router]
    U --> SSR[Vue SSR Renderer]
    U --> H[Client Hydration]
    S --> API[Hono API Registration]
    SSR --> N[Node.js / Hono HTTP Server]
    API --> N
    N --> B[Browser]
    H --> B
```

## 主な処理フロー

### ファイルベースルーティング

1. フレームワークが playground の pages/ を走査する。
2. ファイルパスから URL パターン・コンポーネントの対応を生成する。
3. 生成されたルート情報を Vue Router に渡す。
4. Vue Router が現在の URL と照合し、対応する Vue コンポーネントを描画する。

初期は静的ルート、続いて動的セグメントと基本的なネストを扱う。衝突時のエラー、並び順、404 の方針は設計段階で決める。

### ビルド時の自動 import

1. components/・composables/ 等を走査する。
2. 名前とファイル位置、公開シンボルを対応付ける。
3. 利用箇所を解析し、必要な import を生成する（Vite の変換処理など）。
4. エディタと型チェックで参照できる型定義を必要に応じて生成する。

明示 import を尊重し、名前衝突や誤変換に注意する。第4章でルートを生成する最小の仕組みを作り、第7章で Vite プラグインとしての設計を深める。

### SSR と Hydration

```mermaid
sequenceDiagram
    participant B as Browser
    participant H as Hono / Node.js
    participant V as Vue SSR + Router
    B->>H: GET /users/123
    H->>V: リクエスト単位のアプリ・ルーター生成
    V->>V: URL 解決・準備・HTML レンダリング
    V-->>H: HTML + 必要な初期状態
    H-->>B: HTML + クライアント用 JS
    B->>B: createSSRApp で既存 DOM を Hydrate
    B->>B: イベント操作・クライアント遷移
```

サーバー側は createSSRApp と Vue Server Renderer の renderToString を利用する。クライアント側も createSSRApp を利用して既存 HTML を引き継ぐ。ルーターはサーバー側とブラウザ側で適切な history を使い分け、初期 URL と解決済みルートを揃える。SSR ではリクエストごとの状態分離を守り、ブラウザ専用 API の直接参照を避ける。

### Server API とデータ取得

- server/api/users.ts といった利用側のファイルを規約に従い Hono の /api/users に登録する。
- HTTP リクエストは API または SSR の処理へ振り分ける。
- useFetch / useAsyncData の簡易版は SSR で取得した結果を安全に引き継ぎ、Hydration 時の不要な重複取得を抑える。エラー・ローディングの扱いも定義する。
- API モジュール、秘密情報、サーバー専用依存はクライアント用ビルドから分離する。

### Middleware・Plugin・ビルド

- Middleware / Plugin は目的と実行順、サーバー／クライアントの実行環境を明確にする。
- 本番ビルドではクライアント用アセットとサーバー用エントリーの役割を分離し、preview で動作確認する。
- SSG は指定対象ルートをレンダリングして静的 HTML を出力し、配信時の動作とリンク・Hydration を確認する。

## 設計の確定方法

この文書は初期アーキテクチャ案である。細かなモジュール構成、エントリーポイント、Hono と Vite の開発時連携、生成先、エラー応答、設定形式などは各章の設計承認で確定する。先に機能を作り込みすぎず、必要に応じて文書を更新する。
