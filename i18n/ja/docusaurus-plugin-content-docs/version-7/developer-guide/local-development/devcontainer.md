# Visual Studio Code Dev Container セットアップ

```mdx-code-block
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
```

[Visual Studio Code Dev Containers](https://code.visualstudio.com/docs/devcontainers/containers) を使用すると、Docker コンテナーをフル機能の開発環境として利用できます。

![VSCode devcontainer](https://code.visualstudio.com/assets/docs/devcontainers/containers/architecture-containers.png)

## システム要件

進める前に、最新バージョンの Git、Visual Studio Code、Docker、および docker-compose がインストールされていることを確認してください。

### Git のインストール

公式サイトから[インストール](https://github.com/git-guides/install-git)してください。

### Docker と docker-compose のインストール

- Windows: Windows 10 Pro/Enterprise 上の [Docker Desktop](https://www.docker.com/products/docker-desktop) 2.0 以上。Windows 10 Home (2004 以上) では Docker Desktop 2.3 以上および [WSL 2 バックエンド](https://aka.ms/vscode-remote/containers/docker-wsl2) が必要です（Docker Toolbox および Windows コンテナーイメージはサポートされていません）。
- macOS: [Docker Desktop](https://www.docker.com/products/docker-desktop) 2.0 以上。
- Linux: [Docker CE/EE](https://docs.docker.com/install/#supported-platforms) 18.06 以上および [Docker Compose](https://docs.docker.com/compose/install) 1.21 以上（Ubuntu の snap パッケージはサポートされていません）。

### Visual Studio Code のインストール

Visual Studio Code は、macOS、Linux、Windows で動作する無料のコードエディターです。

以下のプラットフォーム別ガイドに従ってください。

```mdx-code-block
<Tabs groupId="install-vscode">
<TabItem value="MacOS">
```

1. macOS 向けの [Visual Studio Code](https://go.microsoft.com/fwlink/?LinkID=534106) をダウンロードします。
1. ブラウザーのダウンロード一覧を開き、ダウンロードしたアプリまたはアーカイブを確認します。
1. アーカイブの場合は展開します。ブラウザーによってはダブルクリックするか、Safari では虫眼鏡アイコンを選択します。
1. `Visual Studio Code.app` をアプリケーションフォルダーにドラッグし、macOS の Launchpad から起動できるようにします。
1. アプリケーションフォルダーからアイコンをダブルクリックして VS Code を起動します。

```mdx-code-block
</TabItem>
<TabItem value="Windows">
```

1. Windows 向けの [Visual Studio Code インストーラー](https://go.microsoft.com/fwlink/?LinkID=534107)をダウンロードします。
1. ダウンロードが完了したら、インストーラー（VSCodeUserSetup-\{version\}.exe）を実行します。インストールは 1 分ほどで完了します。
1. デフォルトでは、VS Code は `C:\Users\\{Username\}\AppData\Local\Programs\Microsoft VS Code` にインストールされます。

```mdx-code-block
</TabItem>
<TabItem value="Linux">
```

[公式の Linux インストールガイド](https://code.visualstudio.com/docs/setup/linux)に従ってください。

```mdx-code-block
</TabItem>
</Tabs>
```

### Remote Container 拡張機能のインストール

[Remote Container 拡張機能](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)をインストールします。

![VSCode extension](/img/vscode-install-remote-containers.png)

## Zealot Codespace の取得

Zealot Codespace は Zealot プロジェクトの `.devcontainer` フォルダーにあるため、まずソースコードをクローンする必要があります。

```bash
git clone https://github.com/tryzealot/zealot.git
```

Codespace 内のファイル構成は以下の通りです。

ファイル | 説明
---|---
`devcontainer.json` | VSCode devcontainer の設定ファイル
`Dockerfile.base` | ベース Dockerfile（変更後に複数のレジストリサーバーへ自動プッシュされます）
`Dockerfile` | 上記イメージに依存し、ビルド時間を短縮します
`docker-compose.yml` | Zealot のすべてのサービス定義
`create-db-user.sql` | Zealot 用のユーザーとロールを作成します

## コンテナー内でプロジェクトを開く

Visual Studio Code を起動し、[コマンドパレット](https://code.visualstudio.com/docs/getstarted/userinterface#_command-palette)で `Dev Containers: Open Folder in Container...` コマンドを実行して、Zealot のフォルダーを選択します。

![VSCode Command Palette](/img/vscode-command-palette.png)

**Starting Dev Container (show log)** をクリックすると、Zealot Codespace のビルドログをリアルタイムで確認できます。

![VSCode Command Palette](/img/vscode-devcontainer-log.png)


処理が完了すると、ファイルエクスプローラーと zsh ターミナルにプロジェクトファイルが読み込まれます。ログには次のようなメッセージが出力されます。

```
[7293 ms] Start: Run in container: cat /proc/344/environ
[9836 ms] Port forwarding connection from 53148 > 43379 > 43379 in the container.
[9836 ms] Start: Run in container: /home/vscode/.vscode-server/bin/5235c6bb189b60b01b1f49062f4ffa42384f8c91/node -e
[9981 ms] Port forwarding 53148 > 43379 > 43379 stderr: Connection established
[14988 ms] Port forwarding 53148 > 43379 > 43379 stderr: Remote close
[14999 ms] Port forwarding 53148 > 43379 > 43379 terminated with code 0 and signal null.
[29221 ms] Port forwarding 53148 > 43379 > 43379: Local close
```

ホスト側の Docker コンテナー一覧:

![Docker-Compose containers](/img/vscode-devcontainer-docker-containers.png)

## プロジェクトの起動

Visual Studio Code の統合ターミナルが開いていない場合は `` Ctrl + ` `` を押して開き、`bin/dev` を実行してすべてのサービスを起動します。

ターミナルのプロンプトは通常のローカル環境とは異なって表示される点にご注意ください。

![VSCode Zealot in Container](/img/vscode-devcontainer-zealot.png)

## ブラウザーで開く

`bin/dev` を実行してしばらくすると、**Ports** タブに転送されたすべてのポートが表示されます。そこから **Open in Browser** を選択してすぐに開くことができます。

![VSCode forwarded ports](/img/vscode-devcontainer-forwarded-ports.png)
