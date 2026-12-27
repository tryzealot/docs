# API

API を介して、Zealot のアプリ、デバッグファイル、ユーザーなどのリソースにアクセスできます。すべてのエンドポイントは認証付きでアクセスできますが、一部は認証なしで公開アクセスも可能です。

API には `REST API` と `GraphQL` の 2 種類があります。

## REST

現在の API バージョンは `1.x` です。Zealot と連携する際の推奨手段です。バージョン 1 では、クライアント側で URL パスに `v1` を含める必要はありません。

[API ドキュメント](/api/v1)を開く。

### 認証 {#authentication}

**アカウント → 開発者** でパーソナルアクセストークンを作成し、**REST API** スコープを選択します。作成したトークンは `Authorization` ヘッダーで送信します:

```text
Authorization: Bearer YOUR_TOKEN
```

従来の `token` クエリパラメータも互換性のため利用できますが、ヘッダーでの送信を推奨します。読み取りリクエストには `api:read`、書き込みリクエストには `api:write` が必要です。無効化・期限切れのトークン、またはロックされたユーザーのトークンは `401` で拒否されます。

> 例: `curl -H "Authorization: Bearer YOUR_TOKEN" https://YOUR_ZEALOT_URL/api/users/me`

## GraphQL

GraphQL API は長期間にわたり段階的に開発が進められています。
