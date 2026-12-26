# Webhook

## 対象となるケース

アップロード、ダウンロード、または変更履歴の更新を外部サービスへ通知したい場合に Webhook を設定します。Zealot は指定された URL へ JSON の POST リクエストを送信します。リクエストボディにはデフォルトのイベントサマリー、または Slack、Discord、Lark（Feishu）、DingTalk、WeCom 向けのカスタムペイロードを指定できます。テンプレートについては [Slack](/docs/user-guide/webhooks/slack)、[Discord](/docs/user-guide/webhooks/discord)、[Feishu](/docs/user-guide/webhooks/feishu)、[DingTalk](/docs/user-guide/webhooks/dingtalk)、[WeCom](/docs/user-guide/webhooks/wecom) を参照してください。

7.0 には Webhook の操作画面が 3 か所あります。

| 画面 | 場所 | できること |
| --- | --- | --- |
| チャンネルの Webhook カード | チャンネル概要の Webhook カード（レコードは `/channels/:id/web_hooks` 配下）。`有効`、`共有`、`新規` タブあり | 作成、共有フックの有効化／無効化、テスト、現在のチャンネルが所有するフックの削除 |
| アプリの Webhook ページ（7.0 で新設） | `/apps/:app_id/web_hooks`（アプリコンテキストのサイドバー内） | 作成、編集、削除、テスト；このアプリ内の複数チャンネルを選択可能 |
| グローバル管理ページ | 管理 → Webhook（`/admin/web_hooks`）。[管理](/docs/user-guide/administrator/settings)参照 | システム管理者のみ：一覧、編集、削除（作成やテストは不可） |

グローバル管理ページが空の場合は、アプリチャンネル内から Webhook を作成するよう案内が表示されます。

コミュニティ版では、すべてのアプリが 1 つの暗黙の `Default` 組織に属します。管理権限は[アプリコラボレーター](/docs/user-guide/collaborators)の付与権限、システム管理者、または（`Pro` の場合）組織ロールによって決まります。複数組織と組織ロールは `Pro` 機能です（[組織とロール](/docs/user-guide/organizations)参照）。ゲストモード有効時のサインアウト訪問者は `guest`（読み取り専用）として扱われ、システム管理者はフルアクセスを持ちます。完全なルールは[権限マトリクス](/docs/user-guide/administrator/permissions)を参照してください。

## 前提条件

- 対象アプリが存在し、アーカイブされていないこと。アーカイブ済みアプリは読み取り専用となり、作成・更新・削除・テストはすべて拒否されます。変更前に[アーカイブを解除](/docs/user-guide/apps/archive)してください。
- 対象アプリで `developer` 以上の権限を持つか、システム管理者（または Pro 組織ロール保持者）であること。
- 受信先 URL に到達可能で、`Content-Type: application/json` の POST リクエストを受け付けられること。
- グローバル管理ページはシステム管理者のみ利用可能で、既存フックの編集・削除のみ行えます。フックの作成はアプリまたはチャンネルから行ってください。

## 手順

1. サイドバーからアプリを開き、[スキームとチャンネルツリー](/docs/user-guide/apps/schemes-channels)で対象チャンネルを選択します。チャンネル概要の Webhook カードには `有効`、`共有`、`新規` タブがあります。また、アプリサイドバーの `Webhook` から `/apps/:app_id/web_hooks` を開くこともできます。作成・編集は現在のページ上のモーダルフォームで開き、保存すると一覧が自動更新されます。
2. `新規` または `新規 Webhook` で各項目を入力します（下記参照）。チャンネルフォームでは対象チャンネルが現在のチャンネルに固定されますが、アプリフォームでは複数チャンネルを選択できます（1 つ以上必須）。
3. 保存後、チャンネルカードの `有効` には現在のチャンネルのフックが、`共有` には他チャンネルから共有されたフックが表示されます。アプリページにはそのアプリ内のすべてのフックが表示されます。システム管理者はグローバル管理ページですべてのフックを確認・編集できます。
4. フックの動作を検証するには、インラインのテストドロップダウンから 3 つのイベント名のいずれかを選択します。テストは直ちにキューへ投入され、そのチャンネルの最新の実リリースを使用します。チャンネルにリリースがない場合は、`Example App`（バージョン `1.0.0`、ビルド `5`）というサンプルリリースが使われます。テスト実行にあたり、該当イベントフラグが有効である必要はありません。アプリページからのテストではフックに紐づく最初のチャンネルが使われ、チャンネルからのテストでは現在のチャンネルが使われます。
5. 通知を停止するには、アプリページでフックを編集または削除します。チャンネルカードでは、現在のチャンネルが所有するフックの削除、または共有フックの無効化／再有効化を行えます。アーカイブ済みアプリではこれらの書き込み操作はすべて不可となります。

## フィールド

| フィールド | 内容 |
| --- | --- |
| `URL` | 通知を受信する宛先アドレス（必須） |
| `Body` | カスタム JSON オブジェクトテンプレート（空の場合はデフォルトペイロードを送信） |
| `Enabled channels` | このフックをトリガーするチャンネル（アプリフォームでは複数選択可、1 つ以上必須） |
| `upload_events` | ビルドのアップロードおよび解析が成功した後に発火 |
| `download_events` | パッケージが実際にダウンロードされたときに発火（バージョン詳細ページの閲覧やパスワード通過では発火しません） |
| `changelog_events` | 変更履歴イベント（7.0 では本番トリガーはなく、テスト送信のみ可能） |

## イベント

| イベント | 発火タイミング |
| --- | --- |
| `upload_events` | ビルドのアップロードおよび解析が成功したとき |
| `download_events` | パッケージが実際にダウンロードされたとき（過去のリリースも含む。詳細ページの閲覧やパスワード入力は対象外） |
| `changelog_events` | 意味上は変更履歴の更新ですが、7.0 ではテストボタンからのみ送信され、本番トリガーはありません |

:::note
`changelog_events` は単独で有効化・テストできますが、自動通知の用途には依存しないでください。
:::

## デフォルトペイロード

`Body` が空の場合、Zealot は以下の JSON オブジェクトを直接生成します。

```ruby
{
  event: @event,
  username: @username,
  email: @email,
  title: @title,
  name: @app_name,
  app_name: @app_name,
  device_type: @device_type,
  release_type: @release_type,
  release_version: @release_version,
  build_version: @build_version,
  size: @file_size,
  branch: @branch,
  source: @source,
  changelog: @changelog,
  release_url: @release_url,
  install_url: @install_url,
  icon_url: @icon_url,
  qrcode_url: @qrcode_url,
  ci_url: @ci_url,
  uploaded_at: @uploaded_at
}
```

出力例:

```json
{
  "event": "upload_events",
  "username": "foobar",
  "email": "foobar@example.com",
  "title": "Zealot uploaded version 1.0.0",
  "name": "Zealot sample iOS adhoc build",
  "app_name": "Zealot sample iOS adhoc build",
  "device_type": "iOS",
  "release_type": "adhoc",
  "release_version": "1.0.0",
  "build_version": "1",
  "size": "30 MB",
  "branch": "develop",
  "source": "API",
  "changelog": "- Add feature A\n- Fix issue B\n- Release v1.0.0",
  "release_url": "https://zealot.example.com/apps/x3gd/100",
  "install_url": "https://zealot.example.com/api/apps/download/12354",
  "icon_url": "https://zealot.example.com/api/apps/icon.png",
  "qrcode_url": "https://zealot.example.com/api/apps/354/qrcode",
  "ci_url": "https://github.com/tryzealot/zealot/actions/runs/some-id",
  "uploaded_at": "2019-12-30 11:33:00"
}
```

## カスタムペイロード {#custom-payload}

カスタム `Body` は有効な JSON オブジェクトである必要があります。変数を挿入するには `@key` または `{{key}}` を使用します。各値は挿入前に JSON エスケープされ、展開後のテキストも有効な JSON オブジェクトとしてパースできる必要があります。利用可能なキーは次のとおりです。

```text
event username email title name app_name device_type release_version build_version file_size changelog release_url install_url icon_url qrcode_url uploaded_at ci_url branch source release_type size
```

`name` と `app_name` はどちらもアプリ名、`size` と `file_size` はどちらもファイルサイズを表します。テンプレートでは Ruby の式展開、ERB、条件分岐は実行されず、許可リスト外のキーは置換されません。

:::note
`@key` はテンプレート内のすべての出現箇所を置換します。変数名の直後に別の英字が続く場合は、曖昧さを避けるため `{{key}}` を使用してください。
:::

## 配信と失敗時の挙動

`WebHookService` は対象イベントに対して有効なフックを検索し、`webhook` キューへ `AppWebHookJob` を投入します。ジョブは `Content-Type: application/json` で JSON を POST します。2xx 以外のレスポンスは `Faraday::Error` を送出し、指数バックオフで最大 3 回までリトライされます。最終的にも失敗した場合、操作をトリガーしたユーザーに URL とエラー内容を含むアプリ内アラートが通知されます。URL またはリリースが欠落している場合はアプリ内アラートを出してジョブを中断します。ゲストによるダウンロードの場合は通知対象ユーザーが存在せず、`username` は `guest` になります。

## 期待される結果

宛先サービスが対象イベントの JSON 通知を受信し、チャンネルカードの `有効`・`共有` タブに現在のチャンネルの状態が反映され、システム管理者はグローバル管理ページですべてのフックを確認できます。
