# 変更履歴

## Unreleased

:::tip

以下はまだリリースされていない変更の一覧です。コードの変更履歴: [Unreleased]

:::

コミットなし

## 7.0.0 (2026-12-26)

すべての[コミット変更][7.0.0]。

#### セキュリティ

- `CVE-2026-85396` (High) アプリバイナリ解析における Zip-Slip パストラバーサルを修正しました。一時ディレクトリ外へファイルを書き込め、リモートコード実行につながる問題でした。パッケージパーサーを `app-info` 3.4.1 へアップグレードして修正しています。[hackchang](https://github.com/hackchang) に感謝します。
- `CVE-2026-144268` (High) コラボレーター API の認可欠落により、認証済みユーザーが自身をアプリ管理者として追加できてしまう問題を修正しました。
- `CVE-2026-144269` (Medium) リリース API における認可チェック欠落を修正しました。
- `CVE-2026-144270` (Medium) スキーム API の認可チェック不備により、所属していないアプリのチャンネルキーが露出する問題を修正しました。
- `CVE-2026-144271` (Medium) アプリ API の認可チェック不備により、権限のないメンバーがアプリを作成できてしまう問題を修正しました。
- `API` アプリ、スキーム、チャンネル、リリース、コラボレーター、デバッグファイル全般でフェイルクローズな認可（`verify_authorized`、`show?`、保存前チェック）を徹底しました。
- `API` GraphQL クエリで有効な Bearer トークンを必須化し、テナントコンテキスト付きの Pundit 認可を適用、無効なフィールドレベル認可フックを削除しました。
- `API` ダウンロードエンドポイントのパスワードバイパスを修正しました。
- `API` デバッグファイル存在確認エンドポイント（`GET /api/debug_files/exists/binary` および `GET /api/debug_files/exists/uuid`）で `channel_key` を必須化し、対象チャンネルのアプリにスコープを限定したうえで、生の内部カラムではなく標準のシリアライズ済みデバッグファイルペイロードを返すようにしました。
- `Web` ブラウザー向けコントローラー全体で CSRF 保護（`protect_from_forgery`）をデフォルト有効化し、非ブラウザーエンドポイント（`/graphql` および `POST /udid/retrieve`）のみ明示的に除外しました。
- `Web` 作成後の所有権キー（`Collaborator`、`Channel`、`Scheme`、`Release`、`DebugFile`）を不変にし、アプリをまたいだコラボレーターの再割り当てやスキームをまたいだチャンネル移動を防止しました。
- `Web` UDID 登録モジュールを強化しました。非管理者ビジター向けの `GET /udid/:udid` は `Device` や `AppleTeam` のデータを照会せずステートレスなクエリパラメーターのみを表示し、`POST /udid/:udid/register` はシステム管理者権限を必須としました。
- `Web` Teardown 作成時の認可を徹底し、チェックサム一致のアップロードで既存レコードのオーナーやアプリが上書きされることを防止しました。
- `Web` 読み取り専用およびデモモードにおける機密設定の編集可否チェックを `Setting` モデルとポリシーへ移動し、`PATCH /admin/settings/:id` によるバイパスを防止しました。
- `Web` チャンネルの `/versions`、`/branches`、`/release_types` ビューでチャンネルパスワードをアクセス権付与として扱う挙動を廃止しました。
- `Web` Markdown 変更履歴のレンダリング結果をサニタイズし、リリースページでの格納型 XSS を防止しました。
- `Webhook` インライン `jb` レンダリングを安全なペイロードビルダーとバリデーターへ置き換え、テンプレート RCE を防止しました。

#### 追加

- `Web/API` プラガブルな組織アーキテクチャを追加しました。コミュニティ版は単一の暗黙デフォルト組織で動作し、Zealot Pro ではアプリ単位のコラボレーターの上位に組織ロール（`member`、`developer`、`admin`、`owner`）を持つ複数組織ワークスペースを追加します。
- `Web` 新インターフェースを追加しました。アプリ対応の多階層サイドバー、自動パンくずリスト、ライト／ダークテーマ設定、レスポンシブなモバイルテーブル、アプリアクティビティのクイックフィルター、ローカライズされた確認ダイアログを備えます。
- `Web` 日本語（`ja`）ローカライズを追加しました。
- `Web/API` Android APK 署名スキーム v2/v3 の検証を追加しました。
- `Web` macOS の Teardown メタデータ、プラットフォーム別のデバッグファイルグループ化、Teardown メタデータ更新のリアルタイムストリーミングを追加しました。
- `Web/API` アプリ一覧にスコープフィルター（すべて、アクティブ、アーカイブ済み）を追加しました。
- `Web` Webhook のリトライと失敗通知を追加しました。
- `API` 下流プロキシのバッファリングを抑止する `X-Accel-Buffering` レスポンスヘッダーを追加しました。
- `Docker` ネイティブ s6-rc 監視を備えた s6-overlay v3 へ移行し、サーバーおよびワーカーのサービスログを復元しました。
- `Docker` Caddy でストレージパスを保護し、sendfile 高速ダウンロード用の `X-Accel-Mapping` を注入するようにしました。
- `Docker` バックアップに同時実行制御、ライブ監視、クエリ高速化を追加しました。

#### 修正

- `Web` リリースの変更履歴が Markdown ではなくプレーンテキストとして表示される問題を修正しました。
- `Web` 旧形式の Ruby ハッシュ風 Webhook テンプレート（`{ event: @event }`）との互換性およびペイロード内のバックスラッシュを保持し、Webhook のバリデーション失敗時にチャンネル関連の変更をロールバックするように修正しました。
- `Web` 管理画面のサービス再起動・SMTP テスト送信に CSRF トークンを付与し、サンプルデバイスおよび Apple Key の自動作成をデモモード限定に修正し、UDID コントローラーの Bootstrap `d-none` を Tailwind の `hidden` に置き換えました。
- `Web` macOS Teardown ページのカードローカル変数と、サインイン時の Teardown 一覧を修正しました。
- `API` デバッグファイルのダウンロード時のクラッシュを修正し、デバッグファイルのアップロードを非同期化しました。
- `Docker` マルチデータベーススキーマのバックアップを修正しました。
- `Docker` s6-rc oneshot スクリプトの実行と user-bundles 非推奨警告を修正しました。

#### 変更

- `Permissions` 7.0 の初回起動時に、レガシーのグローバル `developer` アカウントはアプリ単位の `developer` 付与へ自動変換されます。変換内容は `zealot:permissions:backfill DRY_RUN=1` で事前確認でき、`ZEALOT_LEGACY_DEVELOPER_BACKFILL=off` でスキップできます。
- `API` 破壊的変更: `GET /api/debug_files/exists/binary` または `GET /api/debug_files/exists/uuid` を使用する CI やクラッシュシンボル化クライアントは、`channel_key` を渡す必要があります。
- `Web` Webhook が `WebHookService` ファサード経由で処理されるようになりました。
- `API` リリースアップロードが単一の `ReleaseUploadService` 解析コンテキスト経由で実行されるようになりました。
- `Development` Ruby を 4.0、Rails を 8.1 へアップグレードしました。
- `Development` フロントエンドを Vite、Tailwind CSS、daisyUI へ移行し、レガシーな AdminLTE スタイルシートと未使用 JavaScript を削除しました。
- `Development` 組み込みのデータベース分析ページを削除しました。
- `Development` Alpine 向け Docker イメージを musl ネイティブ gem からビルドするようにしました。

---

`6.x` 以前のリリースノートをお探しですか？[6.x 変更履歴](/docs/6/user-guide/changelog)をご覧ください。

[Unreleased]: https://github.com/tryzealot/zealot/compare/7.0.0...HEAD
[7.0.0]: https://github.com/tryzealot/zealot/compare/6.2.2...7.0.0
