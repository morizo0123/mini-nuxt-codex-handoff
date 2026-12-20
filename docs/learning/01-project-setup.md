# 第1章：プロジェクトの初期構築

## 1. 学習目標・承認済みの設計

Vue 3、Vite、TypeScript の最小構成を自分で起動し、`index.html` から Vue コンポーネントが描画されるまでを追える状態にする。

第1章では pnpm ワークスペース、`packages/core`、`playground`、独自 CLI、ルーティング、SSR、Hono は導入しない。これらはロードマップの対応する章で扱う。

採用した互換性のある構成は次のとおり。

| 項目 | 採用内容 | 理由 |
| --- | --- | --- |
| Node.js | `^24.15.0 || >=26.0.0` | Vite 8 と jsdom 31 の要求範囲を満たす。検証には Node.js 24.15.0 を使用した。 |
| パッケージ管理 | pnpm 10.33.2 | この環境で使用可能な pnpm。`packageManager` に明示した。 |
| UI | Vue 3.5.48 | Vue のコンポーネントとリアクティビティを利用する。 |
| 開発／ビルド | Vite 8.4.4、`@vitejs/plugin-vue` 6.1.2 | Vite がモジュールを変換・配信し、公式 Vue プラグインが `.vue` SFC を処理する。 |
| 型検査 | TypeScript 6.0.3、vue-tsc 3.4.3 | Vue SFC を含む型検査を行う。TypeScript 7 は vue-tsc の内部依存と互換性警告が出たため採用しない。 |
| テスト | Vitest 5.1.2、Vue Test Utils 2.6.0、jsdom 31.3.0 | Vite 設定を共有し、DOM 上の Vue コンポーネントを検証する。 |

## 2. 処理フローと主要ファイル

```mermaid
flowchart LR
  A[pnpm dev] --> B[Vite 開発サーバー]
  B --> C[index.html]
  C --> D[src/main.ts]
  D --> E[createApp App]
  E --> F[src/App.vue]
  F --> G[ブラウザの #app]
```

- `index.html`: Vite の HTML 入口。`#app` と `src/main.ts` を定義する。
- `src/main.ts`: `createApp(App).mount('#app')` で Vue アプリを DOM に接続し、全体スタイルを読み込む。
- `src/App.vue`: `<script setup lang="ts">` の `ref` とボタンを用意し、リアクティビティを観察できる最小コンポーネント。
- `vite.config.ts`: Vue SFC を処理する公式プラグインと、jsdom を使う Vitest 設定をまとめる。
- `tsconfig*.json`: ブラウザ向けコードと Node.js 上で読む Vite 設定の型検査対象を分ける。
- `tests/App.spec.ts`: 初期表示とクリック後の値更新を検証する。

`pnpm build` は型検査後に Vite がクライアント用アセットを `dist/` に生成する。`pnpm preview` は、その成果物をローカル HTTP サーバーで確認する。

## 3. AI への指示・設計変更の経緯

実装前に第1章の学習目標、対象外、依存関係、作成ファイル、処理フロー、テスト、完了条件を提示し、承認を受けた。

最初に TypeScript 7.1.2 を確認したが、インストール時に vue-tsc の内部依存（Volar）から `typescript@<7` の peer dependency 警告が出た。警告を残さず Vue の型検査を再現可能にするため、TypeScript 6.0.3 に固定した。ロードマップ外の機能は追加していない。

## 4. 実装した仕組み

`App.vue` の `count` は `ref(0)` で作られたリアクティブな値である。テンプレート内の `{{ count }}` は値の変更に追随し、ボタンのクリックイベントが `count += 1` を実行すると Vue が該当 DOM を更新する。

Vite は開発時に `index.html` のモジュールスクリプトを起点として TypeScript と Vue SFC を変換する。ファイル保存時には必要なモジュールを更新する。ここでは Vite の仕組みを設定として直接見えるようにし、Nuxt 相当の統合機能は使っていない。

## 5. テスト・実行コマンド・結果・未検証事項

実行環境：Node.js 24.15.0、pnpm 10.33.2。

| コマンド／確認 | 結果 |
| --- | --- |
| `pnpm test` | 成功。`tests/App.spec.ts` の2件（初期表示、クリック後の増加）が通過。 |
| `pnpm typecheck` | 成功。`vue-tsc -b` が完了。 |
| `pnpm build` | 成功。Vite 8.4.4 が `dist/index.html` と CSS／JavaScript アセットを生成。 |
| `pnpm dev --host 127.0.0.1` | 成功。`http://127.0.0.1:5173/` の HTML 入口を確認。 |
| ブラウザ確認 | 成功。見出し・説明・`count: 0` を確認し、クリック後に `count: 1` へ更新されることを確認。 |
| `pnpm preview --host 127.0.0.1 --port 4173` | 成功。ビルド済み JavaScript を参照する HTML を確認。 |

未検証事項：開発サーバーの HMR は Vite 標準機能として設定済みだが、この実行環境では `apply_patch` によるファイル書き込みイベントを、起動済みの Vite 開発サーバーが検知しなかったため、ソース保存後の自動差し替えは実測できなかった。最終ソースは復元済みである。第1章の範囲にブラウザ互換性・本番デプロイ検証は含めない。

## 6. Nuxt との比較

Nuxt は通常、Vite を開発時 HMR と本番バンドルに利用し、初期化・Vite 統合・TypeScript 設定の多くをフレームワーク側で提供する。本章の mini-nuxt は逆に、`index.html`、`main.ts`、Vite 設定、型検査設定を明示している。

共通点は Vue SFC と Vite を基盤にする点である。簡略化している点は、Nuxt の `app.vue` 規約、ファイルベースルーティング、生成型、SSR、サーバー統合を持たない点である。これらは以降の章で一つずつ自作する。

参照した公式情報（2026-12-19 確認）：

- [Vite Features](https://vite.dev/guide/features) — Vue は公式の `@vitejs/plugin-vue` によりサポートされる。
- [Vue SFC Syntax Specification](https://vuejs.org/api/sfc-spec) — `.vue` の `<template>`、`<script>`、`<style>` の役割。
- [Vue TypeScript overview](https://vuejs.org/guide/typescript/overview) — SFC の `lang="ts"` とテンプレート型検査。
- [Vitest Features](https://vitest.dev/guide/features) — Vite 設定の共有と Vue コンポーネントテスト。
- [Nuxt Tutorial: Concepts](https://learn.nuxt.com/en/concepts) — Nuxt が Vite、TypeScript、SSR 等を統合して提供する範囲。

Nuxt のソースコードやコミット SHA はこの章では調査していない。上記は公式ドキュメント上の概念比較であり、内部実装の断定ではない。

## 7. 理解度確認

1. ブラウザを開いたとき、`index.html`、`src/main.ts`、`src/App.vue` はどの順番で関わるか。
2. `createApp(App).mount('#app')` の `App` と `#app` はそれぞれ何を指すか。
3. `count` を通常の `let count = 0` ではなく `ref(0)` にする理由は何か。
4. `pnpm build` と `pnpm preview` は、どちらも開発サーバーではない。役割の違いは何か。
5. 第2章まで `packages/core` と pnpm workspace を作らない理由は何か。

## 8. 完了確認・残課題・関連ドキュメント

実装・自動テスト・型検査・ビルド・ブラウザ上の操作確認、理解度確認、ユーザーによる完了確認が完了した。`docs/roadmap.md` の第1章を完了へ更新済み。

第2章以降は小章単位で学習記録を作成し、Git による章単位の管理は行わない。
