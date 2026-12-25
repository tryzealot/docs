---
sidebar_label: "オンプレミス (Docker)"
---

# Docker による Zealot デプロイガイド

> :bell: このサービスの技術スタックに精通していない限り、[Docker](https://www.docker.io/) を使用して Zealot をデプロイすることを強く推奨します。
> iOS/iPadOS デバイスのアプリ保護ポリシー設定上、SSL を用いたパブリックネットワークが必要となります。
> 無料の [Let's Encrypt](https://letsencrypt.org/) を利用できます。
>
> 自己署名証明書を使用する場合は、アプリをインストールする前に各 iOS デバイスへ[自己署名証明書をインストール](https://support.apple.com/en-us/HT204477)する必要があります。

## なぜ Docker イメージのみをサポートするのか？

Rails ベースのアプリケーションのデプロイは非常に複雑であり、多数の依存関係をインストールするだけでなく、
起動方法やバックグラウンドでのデーモン化まで考慮する必要があります。

## ソフトウェア要件

- Git 2.0+
- Docker 20.10.0+
- Docker Compose 1.28.0+

:::note Zealot Pro のプラットフォーム要件

Zealot Pro にはプリコンパイル済みのネイティブパッケージパーサーが含まれており、**Linux**（`x86_64` および `aarch64`、`glibc` および `musl` の両方、公式 Docker イメージを含む）のみをサポートします。非対応プラットフォームでは純粋な Ruby パーサーへのフォールバックはなく、macOS や Windows で Zealot Pro をネイティブ実行すると起動時に `AppInfo::UnsupportedPlatformError` で失敗します。

:::

## Docker でのインストール

ワンクリックインストールの思想を目指していますが、実際には Zealot の設定が `ENV` 環境変数に依存するため、
必要な項目を設定したうえでワンクリックデプロイ生成スクリプトを実行する必要があります。

まず、[デプロイスクリプト](https://github.com/tryzealot/zealot-docker.git)をクローンします。
`zealot-docker` ディレクトリに移動したら、`example.env` ファイルを開いて
必要なパラメーターを設定し、`./deploy.sh` スクリプトを直接実行できます。

> デフォルトでは、管理者アカウント `admin@zealot.com`・パスワード `ze@l0t`（変更可能）と、
> いくつかのデモアプリケーションが生成されます。

```bash
$ git clone https://github.com/tryzealot/zealot-docker.git
$ cd zealot-docker
$ ./deploy
```

ワンクリックデプロイ生成スクリプトには、デフォルトで 3 つのテンプレートが組み込まれています。

- Let's Encrypt SSL を使用する構成
- 自己署名 SSL を使用する構成
- 非 SSL 構成（ゲートウェイまたはリバースプロキシ側で SSL を管理する必要があります）

ワンクリックインストール用のデプロイスクリプトの詳細を知りたい場合は、
[Docker デプロイドキュメント（ステップバイステップ）](/docs/self-hosted/deployment/docker/step-by-step)を参照してください。

## SSL

### Let's Encrypt

> **最適な選択肢**

**ステップ 1**: デプロイスクリプトを実行します。

```bash
$ ./deploy
```

**ステップ 2**: `.env` ファイルを確認・編集し、主に `ZEALOT_DOMAIN` と `ZEALOT_CERT_EMAIL` が正しく入力されているか確認します。
その他の項目も実際の環境に合わせて調整してください。

**ステップ 3**: Zealot サービスを起動します。

```bash
$ docker-compose up -d
```

### リバースプロキシで SSL を管理する場合

[リバースプロキシガイド](/docs/self-hosted/reverse-proxies)ページを参照してください。

### 信頼されない自己署名 SSL 証明書

:::caution

回避できる状況であれば、どのような場合でもこの方法は推奨されません。

アプリを正常にインストールするには、**iOS デバイス側で自己署名証明書を手動でインストールする必要があり**、
アプリが自己署名証明書を使用するすべての Web サービスに対してこの作業を行う必要があります。

:::

ドメイン名が未登録の場合は、アクセスするためにホストを紐付ける必要があります。
通常はシステムの `/etc/hosts` ファイルを編集します。

```bash title="/etc/hosts"
$ sudo vim /etc/hosts

# highlight-start
127.0.0.1 zealot.example.com
# highlight-end
```

また、API にリクエストを送信する際は SSL 検証をスキップする必要があります。
