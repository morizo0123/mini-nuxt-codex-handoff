# 2-2：パッケージ境界と依存方向

## 1. 学習目標・承認済みの設計

第1章の Vue アプリはルートで動かしながら、フレームワーク本体と利用側アプリのパッケージ境界を設ける。依存方向は `@mini-nuxt/playground → @mini-nuxt/core` とする。core の公開 API とアプリの移設は 2-3 で扱う。

## 2. 処理フローと主要ファイル

| ファイル | 役割 |
| --- | --- |
| `packages/core/package.json` | 依存先の名前 `@mini-nuxt/core` を定義する。 |
| `playground/package.json` | 利用側の名前 `@mini-nuxt/playground` と、core への `workspace:*` 依存を宣言する。 |
| `pnpm-lock.yaml` | 新しい2パッケージの `importers` と、playground から見たリンク先 `link:../packages/core` を記録する。 |

1. pnpm が既存の `pnpm-workspace.yaml` を読み、宣言された場所で `package.json` を検出する。
2. playground の `dependencies` にある `@mini-nuxt/core` を、同じ workspace のパッケージ名から探す。
3. pnpm が playground の `node_modules/@mini-nuxt/core` にリンクを置き、解決結果を lockfile に記録する。

## 3. AI への指示・設計変更の経緯

ディレクトリの検出は 2-1、パッケージと依存の定義は 2-2、アプリの移設と公開 API の利用は 2-3 として進める。設計承認後、両パッケージにルートと同じ初期バージョン `0.0.0`、`private: true`、`type: "module"` を設定した。

## 4. 実装した仕組み

`private: true` は公開を防ぐ設定で、`type: "module"` はパッケージ内の JavaScript を ESM として扱う指定である。依存方向は、依存を使う側の `dependencies` に現れる。playground は core を参照し、core の manifest に依存の宣言はない。

`workspace:*` は同じ workspace 内のパッケージへの解決を要求する。該当するパッケージが見つからない場合、pnpm はインストールをエラーにする。[pnpm 10.x の Workspace 仕様](https://pnpm.io/10.x/workspaces)

## 5. テスト・実行コマンド・結果・未検証事項

pnpm 10.33.2 で確認した。以下のコマンドはプロジェクトルートで実行した。

| コマンド・確認 | 結果 |
| --- | --- |
| `pnpm install --no-frozen-lockfile --offline --store-dir /private/tmp/mini-nuxt-pnpm-store` | 初回は失敗。オフラインのメタデータで、既存依存 `@vue/compiler-dom@3.5.48` を解決できなかった。 |
| `pnpm install --no-frozen-lockfile --store-dir /private/tmp/mini-nuxt-pnpm-store` | 成功。pnpm が3つのプロジェクトを検出し、lockfile を更新した。 |
| `pnpm install --frozen-lockfile --offline --store-dir /private/tmp/mini-nuxt-pnpm-store` | 成功。更新した lockfile を使用して、オフラインで再実行できた。 |
| `pnpm -r list --depth -1` | ルート・core・playground の3パッケージを表示した。 |
| `pnpm --filter @mini-nuxt/playground list @mini-nuxt/core --depth 0` | `@mini-nuxt/core@link:../packages/core` を表示した。 |
| Node.js で manifest とリンク先の実パスを確認 | playground の依存を `workspace:*` として確認した。core に逆向きの依存がなく、実パスが `packages/core` に一致した。 |
| `pnpm test`、`pnpm typecheck`、`pnpm build` | すべて成功。既存テスト2件が通り、型検査とビルドが完了した。 |

ストアのパスは検証環境に固有。通常はルートで `pnpm install --frozen-lockfile` を実行できる。公開 API を import して使う検証は、実装を行う 2-3 で実施する。

## 6. Nuxt との比較

Nuxt 公式リポジトリでも、playground の manifest が `"nuxt": "workspace:*"` を指定している。利用側からフレームワーク本体をローカル参照する依存方向は共通する。Nuxt の playground には起動・ビルド用のスクリプトがあり、mini-nuxt では 2-2 で依存の解決までを扱う。[Nuxt の playground/package.json（main、コミット SHA 未固定）](https://github.com/nuxt/nuxt/blob/main/playground/package.json)

## 7. 理解度確認

1. `pnpm-workspace.yaml` と `playground/package.json` の `dependencies` は、それぞれ何を決めるか。
2. `workspace:*` の依存先が同じ workspace に見つからない場合、pnpm はどうするか。
3. `link:../packages/core` は、どのパッケージを基準にして、どこを指すか。
4. core が playground に依存すると、core の再利用にどんな影響があるか。

回答と補足

1. ワークスペース設定は `package.json` を探す範囲を定め、`dependencies` はそのパッケージからの依存方向を表す。
2. `workspace:*` の依存先が同じワークスペースに見つからなければ、インストールはエラーになる。
3. 回答ではワークスペースのルートを起点としていた。正しくは lockfile の該当 importer である `playground/` が起点で、`../packages/core` はそこからルートへ一段戻って core を指す。
4. core がサンプルアプリに依存すると、別のアプリで core を使う場合もその依存がついてくる。すでに playground は core に依存しているため、逆向きの依存を追加すると循環する。

## 8. 完了確認・残課題

実装・検証・理解度確認を終え、ユーザーの完了確認を受けて 2-2 をロードマップで完了に更新した。次の小章は 2-3「最小アプリの移設と利用確認」。
