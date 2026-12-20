# 要件定義

## 目的・成功の基準

Nuxt の主要機能の原理を AI 駆動開発を通じて理解する。Vue コンポーネントがルートとして登録され、サーバーで HTML が生成され、クライアントで操作可能になり、API とデータ取得につながる過程を追跡・説明できる状態を目指す。

## 採用技術

| 技術 | 用途 |
| --- | --- |
| Vue 3 | UI・リアクティビティ・コンポーネント |
| TypeScript | フレームワーク・利用側の型定義 |
| Vite | 開発サーバー・モジュール変換・ビルド |
| Vue Router | ルートマッチング・ページ遷移 |
| Hono | HTTP リクエスト処理・API・SSR 連携 |
| Node.js | CLI・ビルド・サーバーの実行環境 |
| Vue Server Renderer | Vue アプリの HTML 生成 |
| Vitest | 単体・統合テスト |
| pnpm | 依存管理・ワークスペース |
| Codex / docs/learning | 小章単位の学習記録・AI 駆動開発 |

具体的なバージョン、Node.js の要件、ビルド設定は各章で必要なタイミングに決定し、初期化時は互換性を確認する。

## 機能要件

以下は完成時の目標であり、実装時期はロードマップに従う。

| ID | 要件 | 到達目標 |
| --- | --- | --- |
| F01 | フレームワークと利用アプリの分離 | playground が packages/core の機能を利用できる |
| F02 | CLI | dev / build / preview のコマンド入口を備え、関連機能の完成に合わせて有効化する |
| F03 | ファイルベースルーティング | pages/index.vue → /、pages/about.vue → /about |
| F04 | 動的・ネストルーティング | pages/users/[id].vue → /users/:id、パラメータ取得と基本的なネストを扱う |
| F05 | レイアウト | layouts/、MiniNuxtPage で共通 UI とページ描画を分離する |
| F06 | Vite 連携 | プラグインの transform、resolveId、load を理解し、必要な変換・仮想モジュールを実装する |
| F07 | コンポーネント自動 import | components/ のコンポーネントを明示 import なしで利用できる |
| F08 | 関数の自動 import | Vue の主要 API、composables/ の公開関数を自動 import し、型定義を生成する |
| F09 | SSR | HTTP リクエストされた URL に対応する HTML をサーバーで生成する |
| F10 | Hydration | 生成済み HTML をクライアント Vue が引き継ぎ、操作に反応する |
| F11 | Server API | server/api/ の規約で Hono にエンドポイントを登録し、JSON を返す |
| F12 | データ取得 | useFetch / useAsyncData の簡易版で SSR とクライアントの取得・状態を扱う |
| F13 | Middleware / Plugin | 基本的な処理の実行順序と拡張機構を実装する |
| F14 | SSG・本番ビルド | 対象ルートの HTML 生成、クライアント／サーバー成果物、preview を検証する |

設定ファイル `mini-nuxt.config.ts` は必要な章で最小限の設定形式を定義する。Nuxt の API が参考になるが、具体的な API 名、オプション、ネスト規約、動的 SSG の対象指定、対応 HTTP メソッドは各章の設計承認で確定する。

## 品質・学習上の要件

- TypeScript による型の明示、実装した範囲の再現可能なテスト。
- ファイル名の正規化、衝突や未対応ケースの明示、ルート生成結果の決定性。
- 明示 import を壊さない自動 import、名前衝突の扱い、エディタ向け型定義。
- SSR のリクエスト間で状態を共有しない。Hydration の初期状態を一致させる。
- HTML への状態埋め込みは適切にエスケープし、秘密情報をクライアントへ送らない。
- サーバー用コードを意図せずクライアントへバンドルしない。
- 学習用の簡略化・既知の制約・未検証部分を明示する。
- 章ごとに設計承認、実装、テスト、技術解説、Nuxt 比較、理解度確認を実施する。

## スコープ外

- Nuxt の完全互換、高度なモジュールエコシステム、Nitro の全機能。
- Vue や Vue Router、Vite、Node.js、Hono の内部を再実装すること。
- 大規模アプリ向け最適化、全環境へのデプロイ対応、すべての Nuxt API。
- npm への公開、商用運用、認証・DB の実装（必要なら別途合意）。
- 開発計画の承認なしに次章の機能を追加すること。

## 受け入れ

章ごとの完了条件は docs/roadmap.md を参照する。最終的には独立した playground が、ファイルベースルーティング、自動 import、SSR・Hydration、Server API、データ取得を利用でき、開発・本番ビルド・preview・SSG の基本フローを確認できること。
