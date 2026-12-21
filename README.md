# mini-nuxt

Vue 3 ベースのメタフレームワークの仕組みを理解するための学習プロジェクト。

Nuxt の主要機能を参考に、小さなフレームワークを AI 駆動開発で段階的に実装する。Nuxt と同等の機能・互換性を目指すのではなく、ルーティング、ビルド時のコード生成、SSR、Hydration、サーバー処理などがどのようにつながるかを自分で説明できるようになることを目指す。

## 技術スタック

Vue 3 / TypeScript / Vite / Vue Router / Hono / Node.js / Vitest / pnpm

Nuxt 本体や Nitro は実行時の依存として利用しない。既存ライブラリは活用し、フレームワークとしての統合部分を中心に自作する。

## ドキュメント

| ファイル | 内容 |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Codex が守る開発・学習ルール |
| [docs/requirements.md](docs/requirements.md) | 目的、機能要件、対象外 |
| [docs/architecture.md](docs/architecture.md) | ディレクトリ構成、責務、処理フロー |
| [docs/roadmap.md](docs/roadmap.md) | 全15章の開発順序、完了条件、進捗 |

## 開発方針

- Codex を主な実装担当とし、人間が設計を承認し、実装を理解する。
- 1章ずつ進める。設計 → 承認 → 実装 → テスト → 技術解説 → Nuxt との比較 → 理解度確認 → 章の完了。
- フレームワーク本体は `packages/core`、利用側のサンプルアプリは `playground` に分離する。
- Nuxt の公式ドキュメント・GitHub のソース・コミット履歴を参考にする。
- 各章・小章の成果と学びは `docs/learning/`、進捗は `docs/roadmap.md` に記録する。
- コードと文書の変更履歴は Git で管理する。章・小章の完了確認後に対象の変更をまとめてコミットし、ユーザーの指示に応じて GitHub へ push する。

## Codex で開発を始める

GitHub からクローンしたプロジェクトのルートを Codex で開く。手元にクローン済みの作業コピーがある場合は、そのフォルダを開く。

最初の指示例：

> README.md、AGENTS.md、docs/requirements.md、docs/architecture.md、docs/roadmap.md を読み、全15章の開発方針を理解してください。第1章の目的・設計・変更ファイル・処理フロー・テスト計画・完了条件を提示してください。私が承認するまで、コードの実装や依存関係の追加を始めないでください。

## 現在の状況

第1章（プロジェクトの初期構築）が完了。第2章以降は、必要な粒度で `2-1`、`2-2` のような小章に分けて進める。

### CLI の入口

```sh
pnpm mini-nuxt --help
pnpm mini-nuxt dev --cwd playground
```

`dev --cwd playground` は `playground` を対象に Vite の開発サーバーを起動する。表示されたローカル URL を開き、停止するときは `Ctrl+C` を押す。ルートの `pnpm dev` からも同じアプリを起動できる。`build` と `preview` の実行処理は 3-3 で扱う。
