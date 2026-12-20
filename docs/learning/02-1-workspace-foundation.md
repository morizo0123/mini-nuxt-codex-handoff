# 2-1：ワークスペースの土台

## 1. 学習目標・承認済みの設計

pnpm workspace が、複数パッケージを検出するための宣言であることを理解する。第1章のルート直下アプリを変更せず、将来の `packages/core` と `playground` を pnpm が認識できる土台だけを追加する。

今回の対象外は、`packages/core`・`playground` ディレクトリの作成、個別 `package.json`、`workspace:` 依存、ファイル移設、CLI である。これらは 2-2 と 2-3 で扱う。

## 2. 処理フローと主要ファイル

```mermaid
flowchart TD
  A[pnpm コマンド] --> B[pnpm-workspace.yaml]
  B --> C[packages/* を対象として宣言]
  B --> D[playground を対象として宣言]
  A --> E[現在のルート package.json]
  C --> F[2-2 で packages/core を追加]
  D --> G[2-2 / 2-3 で playground を追加・移設]
```

`pnpm-workspace.yaml` の `packages` は、pnpm が workspace の候補を探すパスパターンである。現在は該当ディレクトリが存在しないため、pnpm が認識する実パッケージはルートの `mini-nuxt` だけである。2-2 で各ディレクトリに `package.json` を置くと、その時点で同じ宣言に従って workspace へ加わる。

## 3. AI への指示・設計変更の経緯

第2章以降を小章ごとに進める運用に変更した。ユーザーの承認後、2-1 の範囲を workspace 宣言の追加だけに限定して実装した。依存追加、アプリコード、lockfile の変更は行っていない。

## 4. 実装した仕組み

追加した `pnpm-workspace.yaml` は次の二つの将来のパッケージ配置を宣言する。

```yaml
packages:
  - 'packages/*'
  - 'playground'
```

`packages/*` は将来の `packages/core` 用、`playground` は利用側サンプルアプリ用である。これはパッケージ間の依存やリンクを作る設定ではない。ローカル依存を `workspace:*` として定義するのは 2-2 の責務である。

## 5. テスト・実行コマンド・結果・未検証事項

| コマンド／確認 | 結果 |
| --- | --- |
| `pnpm install --frozen-lockfile --offline --store-dir /private/tmp/mini-nuxt-pnpm-store` | 成功。lockfile は最新で、依存解決の変更なし。 |
| `pnpm -r list --depth -1` | 成功。現時点で実在するルートパッケージ `mini-nuxt@0.0.0` のみを表示。 |
| `pnpm test` | 成功。2件のテストが通過。 |
| `pnpm typecheck` | 成功。`vue-tsc -b` が完了。 |
| `pnpm build` | 成功。Vite が `dist/` を生成。 |

未検証事項：子パッケージの検出と `workspace:` によるローカル依存は、2-2 で `packages/core` と `playground` の package manifest を追加して検証する。

## 6. Nuxt との比較

Nuxt の公式リポジトリも `pnpm-workspace.yaml` を持ち、`packages/**`、`playground`、ドキュメントやテスト用ディレクトリなど、複数の範囲を workspace として宣言している。本プロジェクトは学習目的に合わせ、最初は `packages/*` と `playground` の二つだけを宣言する。

共通点は、workspace 設定が複数パッケージの検出起点になる点である。簡略化した点は、Nuxt にある overrides、catalogs、patched dependencies、テスト fixture などの大規模リポジトリ用設定を導入しない点である。

参照元（2026-12-19 確認）：

- [pnpm Workspace](https://pnpm.io/workspaces/) — `pnpm-workspace.yaml` と `packages` の公式仕様。
- [Nuxt の pnpm-workspace.yaml（main）](https://github.com/nuxt/nuxt/blob/main/pnpm-workspace.yaml) — Nuxt リポジトリの現在の workspace 宣言。コミット SHA は未固定。

## 7. 理解度確認

1. `pnpm-workspace.yaml` の `packages` は、依存関係そのものではなく何を定義するか。
2. 2-1 の時点で `packages/core` がまだ存在しなくても、`packages/*` を先に宣言できるのはなぜか。
3. `pnpm -r list --depth -1` がルートパッケージだけを表示した理由は何か。
4. `workspace:*` のローカル依存を 2-1 で追加せず、2-2 で扱う理由は何か。

## 8. 完了確認・残課題・関連ドキュメント

実装・検証・理解度確認・ユーザーによる小章完了確認が完了した。`docs/roadmap.md` の 2-1 を完了へ更新済み。

次の小章は 2-2「パッケージ境界と依存方向」である。
