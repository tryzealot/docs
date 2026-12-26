---
sidebar_label: "ソースコード"
---

# ソースコード

```mdx-code-block
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
```

以下は、各オペレーティングシステムでローカル開発環境を構築するためのチュートリアルです。

## 依存関係の準備

### macOS

#### Homebrew のインストール

まず Xcode Command Line Tools をインストールする必要があります。

```bash
$ xcode-select --install
```

次に、macOS 向けのパッケージ管理ツールである Homebrew をインストールします。

```bash
$ ruby -e "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/master/install)"
```

#### 依存パッケージのインストール

```bash
$ brew install postgresql webp imagemagick node git
```

#### データベースおよびキャッシュサービスのセットアップ

PostgreSQL サービスを起動します。

```bash
$ brew services start postgresql
```

PostgreSQL にデフォルトユーザーを作成する必要があります。

```bash
$ createuser --superuser zealot

# 権限が強すぎる点が気になる場合は、データベース作成権限のみ付与できます
$ createuser --createdb zealot
```

#### yarn

```bash
$ npm install -g yarn
```


### Debian (Ubuntu)

#### システム依存パッケージ

```bash
$ apt update
$ apt install -y libssl-dev tar tzdata git imagemagick libjpeg-dev libpng-dev libtiff-dev libwebp-dev
```

#### 依存パッケージのインストール

```bash
$ apt install -y postgresql-client node
```

#### データベースおよびキャッシュサービスのセットアップ

PostgreSQL サービスを起動します。

```bash
$ systemctl postgres start
```

PostgreSQL にデフォルトユーザーを作成する必要があります。

```bash
$ initdb -D /var/lib/postgresql/data
$ createuser --superuser zealot

# 権限が強すぎる点が気になる場合は、データベース作成権限のみ付与できます
$ createuser --createdb zealot
```

#### node

```bash
$ npm install -g yarn
```

### Alpine Linux

#### システム依存パッケージ

```bash
$ apk --update --no-cache add build-base libxml2 libxslt git \
    libxml2-dev libxslt-dev yaml-dev postgresql-dev nodejs npm yarn libwebp-dev libpng-dev tiff-dev \
    tzdata
```

`arm` アーキテクチャを使用する場合は `gcompat` をインストールする必要があります。インストールしないと「[Error loading shared library](https://nokogiri.org/tutorials/installing_nokogiri.html#linux-musl-error-loading-shared-library)」のような例外が発生します。

#### 依存パッケージのインストール

```bash
$ apk --update --no-cache postgresql
```

#### データベースおよびキャッシュサービスのセットアップ

PostgreSQL サービスを起動します。

```bash
$ rc-service postgres start
```

PostgreSQL にデフォルトユーザーを作成する必要があります。

```bash
$ initdb -D /var/lib/postgresql/data
$ createuser --superuser zealot

# 権限が強すぎる点が気になる場合は、データベース作成権限のみ付与できます
$ createuser --createdb zealot
```

## Ruby のインストール

Ruby バージョン管理ツールとして asdf または rvm のいずれかを使用してインストールできます。

```mdx-code-block
<Tabs groupId="install-ruby">
<TabItem value="asdf">
```

[公式のインストールガイド](http://asdf-vm.com/guide/getting-started.html)に従ってセットアップした後、以下を実行します。

```bash
# Enable Ruby 3.3.0 YJIT need install Rust 1.58+
# Optinal install:
asdf plugin add rust
asdf install rust latest
asdf global rust latest
export RUBY_CONFIGURE_OPTS=--enable-yjit

# Required:
asdf plugin add ruby
asdf install ruby 3.3.0
asdf global ruby 3.3.0
```

```mdx-code-block
</TabItem>
<TabItem value="rvm">
```

```bash
$ curl -sSL https://get.rvm.io | bash -s stable
$ rvm install 3.3.0 --disable-binary
```

```mdx-code-block
</TabItem>
</Tabs>
```

## ソースコードの取得

```bash
git clone https://github.com/tryzealot/zealot.git
```

## Zealot の初期化

以下の手順はすべて Zealot のルートディレクトリで実行してください。

### bundler

Ruby の gem をインストールします。

```bash
$ [sudo] gem install bundler
$ bundle install
```

### yarn

JavaScript パッケージをインストールします。

```bash
$ yarn install
```

### データベースの初期化

データベースへの接続情報に問題がないことを確認したうえで、データベースとテーブル構造を作成します。

```bash
$ rails db:create
$ rails db:migrate
```

データベース接続の設定は、[環境変数](/docs/self-hosted/configuration/environment-variables)または `config/database.yml` ファイルを変更することで行えます。

### デフォルトアカウントとデモデータの初期化

管理者アカウントとサンプルアプリケーションを初期化します。

```bash
$ rails db:seed
```

### サービスの起動

```bash
$ bin/dev
```

ブラウザーで `http://localhost:3000` を開きます。
