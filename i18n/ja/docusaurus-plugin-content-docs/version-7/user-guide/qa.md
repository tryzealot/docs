# よくある質問（FAQ）

## HTTP でデプロイできないのはなぜですか

iOS アプリのダウンロードには SSL/TLS 証明書が必要なため、信頼された証明書サービスを利用してください。iOS や macOS アプリのインストールが不要であれば HTTP でも動作します。[Let's Encrypt](https://letsencrypt.org/) の無料証明書がおすすめです。

## 自己署名証明書では iOS アプリをインストールできません

自己署名証明書を使用する場合、アプリをダウンロード・インストールする前にすべての iOS デバイスへ証明書をインストールする必要があり、多数のテスト端末で維持管理するコストが高くなります。特別な理由がない限り、信頼された証明書を使用してください。

## ロードバランサー配下でダウンロード URL が HTTPS から HTTP になります

ロードバランサーは通常、HTTPS を終端して内部には HTTP で転送します。サービスが HTTPS リンクを生成できるよう、転送プロトコルヘッダーに `X-Forwarded-Proto: https` を設定してください。

## 外部の PostgreSQL に対応していますか

はい、対応しています。設定パラメーターについては[環境変数](/docs/self-hosted/configuration/environment-variables#postgres)を参照してください。

## Kubernetes デプロイに対応していますか

[Kubernetes デプロイに対応しています](/docs/self-hosted/deployment/kubernetes)が、スケールアウトには対応していません。アップロードファイルは Amazon S3 などのオブジェクトストレージではなく、コンテナ内のローカルストレージに保存されるためです。

## FIR や pgyer のような共有可能なアプリページはありますか

共有可能な URL は 2 種類あります。

**1. チャンネル詳細ページ**

`https://YOUR_ZEALOT_URL/channels/SLUG`

`SLUG` はチャンネルの一意な識別子です。

**2. ビルド詳細ページ**

`https://YOUR_ZEALOT_URL/channels/SLUG/releases/ID`

`ID` はビルドの識別子です。`ID` を省略すると最新ビルドを指すため、次の URL を共有できます。

`https://YOUR_ZEALOT_URL/channels/SLUG/releases`

## しばらく稼働すると CPU やメモリが急増します

ユーザー [Cleam](https://github.com/Cleam) により、アプリ数やアップロード頻度が少なくハードウェアも十分な環境でも CPU・メモリが急増してサーバーがフリーズする事象が[報告](https://github.com/tryzealot/zealot/issues/768#issuecomment-1161097162)されています。根本原因は未特定ですが、リソース制限を設けることで回避できます。Docker の場合は `docker-compose.yml` を以下のように編集してください。

```diff
zealot:
  <<: *defaults
+  deploy:
+    resources:
+      limits:
+        cpus: 2.0
+        memory: 2G
+      reservations:
+        cpus: 0.5
+        memory: 256M
```
