---
sidebar_label: "Android"
---

# Zealot Android SDK

Android SDK は、Android チャンネルに新しいビルドがあるかどうかを確認し、アップデートプロンプトを表示します。Kotlin と Java に対応しており、利用側アプリには Android API 21 以上および `compileSdk` 37 以上が必要です。現在の安定版リリースは v0.4.0 です。公開バージョン一覧は [GitHub Releases](https://github.com/tryzealot/zealot-android/releases) を、ソースコードは[アップストリームの README](https://github.com/tryzealot/zealot-android#readme) を参照してください。

## インストール

`settings.gradle.kts` の `dependencyResolutionManagement.repositories` に JitPack を追加します。

```kotlin
dependencyResolutionManagement {
  repositories {
    google()
    mavenCentral()
    maven("https://jitpack.io")
  }
}
```

アプリモジュールの `build.gradle.kts` に SDK を追加します。タグ部分は[現在の安定版バージョン](https://github.com/tryzealot/zealot-android/releases)に置き換えてください。

```kotlin
dependencies {
  implementation("com.github.tryzealot:zealot-android:v0.4.0")
}
```

Groovy プロジェクトでも同じ座標を使用します: `implementation 'com.github.tryzealot:zealot-android:v0.4.0'`。

## 前提条件

- アプリの `AndroidManifest.xml` の `<manifest>` 内に `android.permission.INTERNET` を宣言してください。
- サーバーのベース URL をコピーしてください。サブパス配下でホストされている場合は、そのパスも含めて指定します（SDK 側で `/api/apps/latest` を自動的に付与します）。
- 配布先となる Android チャンネルの **Channel KEY** をコピーしてください。
- テスト時にプロンプトを表示するには、より低い `versionCode` のビルドをインストールし、同じチャンネルにより高い `versionCode` のビルドを公開してください。

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

## クイックスタート

アクティブな Activity からクライアントを生成し、`super.onCreate(savedInstanceState)` の後に `checkAndShowUpdate()` を呼び出します。SDK は 1 回チェックを実行し、新しいリリースが存在する場合は組み込みダイアログを表示します。

```mdx-code-block
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

<Tabs groupId="android-zealot-sdk">
<TabItem value="Kotlin">
```

```kotlin
import im.ews.zealot.Zealot

Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("your-channel-key")
    .checkAndShowUpdate()
```

```mdx-code-block
</TabItem>
<TabItem value="Java">
```

```java
import im.ews.zealot.Zealot;
import okhttp3.Call;

Call updateCall = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("your-channel-key")
    .checkAndShowUpdate();
```

```mdx-code-block
</TabItem>
</Tabs>
```

安定版のダイアログは `ACTION_VIEW` を介してリリースリンクを Android に渡します。返される OkHttp の `Call` は、画面が閉じられる際にキャンセルできます。

## チェック API の選択

| API | 使用シーン |
| --- | --- |
| `checkAndShowUpdate()` | Zealot に 1 回チェックさせ、組み込みダイアログを表示したい場合。アプリ側でも結果を受け取りたい場合はコールバックを渡します。 |
| `checkForUpdate(callback)` | アプリ側で結果を処理し、表示する UI を独自に制御したい場合。Application コンテキストでも動作します。 |
| `launch()` | 既存の連携コードが従来のフルーエント API をすでに使用している場合。 |
| `enableUpdatePrompts()` | 開発用ビルドで、Activity に対するチェックとプロンプト表示を自動管理したい場合。 |

独自の UI を使用する場合は、型付きの結果を判定します。

```kotlin
zealot.checkForUpdate { result ->
    when (result) {
        is UpdateResult.UpdateAvailable -> showUpdate(result.release)
        UpdateResult.UpToDate -> showCurrentVersion()
        is UpdateResult.Error -> showCheckError(result.error)
    }
}
```

`ReleaseInfo` にはリリースバージョン、ビルド番号、インストール URL、および変更履歴が含まれます。Java では、`im.ews.zealot.UpdateCallback` を `checkForUpdate()` に渡し、`onUpdateAvailable(ReleaseInfo)`、`onUpToDate()`、`onError(UpdateError)` を実装します。

## 複数チャンネルとビルドバリアント

ビルドバリアントごとに異なるチャンネルへ配布する場合は、デフォルトのキーを登録したうえで、ビルドタイプ別のキーを追加します。選択されたビルドタイプに一致するキーがない場合、SDK はデフォルトキーにフォールバックします。

```kotlin
val zealot = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("default-channel-key")
    .setChannelKey("beta-channel-key", "beta")
    .setBuildType(BuildConfig.BUILD_TYPE)
```

実際に配布するバリアントのキーのみを登録してください。

## 自動プロンプト

メイン Activity から `enableUpdatePrompts()` を 1 回呼び出します。Zealot は Activity がフォアグラウンドにある間にチェックを行い、展開可能なリリースノート付きのカードを表示します。**Later** を選択すると、現在のアプリプロセス内ではそのビルドおよびチャンネルに対する自動プロンプトが抑制されますが、コールドスタート時には再び表示されるようになります。同じセッション内でも、明示的に `checkNow()` を呼び出すことで保留中のリリースを表示できます。

```kotlin
val updates = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("your-channel-key")
    .enableUpdatePrompts()

// 任意の「アップデートを確認」アクションから呼び出します。
updates.checkNow()
```

これらのメソッドはメインスレッドで呼び出してください。Activity が破棄されると、Zealot はプロンプトを削除します。早めに停止したい場合や、同じ Activity に別のチャンネルや設定をアタッチする前には `close()` を呼び出してください。詳細な動作については、[Automatic prompts and in-app updates](https://github.com/tryzealot/zealot-android/blob/master/documentation/automatic-updates.md) を参照してください。

## アプリ内 APK アップデート

この機能は Zealot 経由で配布するビルドでのみオプトインしてください。Google Play からのインストールには [Play アプリ内アップデート](https://developer.android.com/guide/playcore/in-app-updates) を使用してください。プロンプトハンドルでダウンロードフローを有効にします。

```kotlin
val updates = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("your-channel-key")
    .enableUpdatePrompts(downloadUpdates = true)
```

利用側アプリでは、アプリ内ダウンロードを使用するバリアントに WorkManager を宣言し、フォアグラウンドサービスをマニフェストにマージする必要があります。

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />
    <application>
        <service
            android:name="androidx.work.impl.foreground.SystemForegroundService"
            android:foregroundServiceType="dataSync"
            tools:node="merge" />
    </application>
</manifest>
```

オプトインが有効になったかどうかは `updates.downloadsEnabled`（Java では `getDownloadsEnabled()`）で確認できます。Google Play 経由のインストールやマニフェスト設定が不完全な場合、Zealot は `Zealot` タグで理由をログ出力し、通常のリリースリンク遷移フローを維持します。HTTPS 経由で配信される、最大 512 MiB の署名済みユニバーサル APK を使用してください。Android に APK を渡す前に、SDK はアプリケーション ID、より新しいバージョンコードであること、および署名者の互換性を検証します（Zealot のリリース API は APK ダイジェストを提供しません）。通知のセットアップやインストール手順については、[アップストリームガイド](https://github.com/tryzealot/zealot-android/blob/master/documentation/automatic-updates.md#download-apks-in-the-app)を参照してください。

## アップデート UI のカスタマイズ

組み込みダイアログでは `UpdateDialogOptions` を使ってタイトルやボタンをカスタマイズでき（`checkAndShowUpdate()` または `launch()`）、`setUpdatePresenter()` を使えばチェック処理は Zealot に任せたまま UI 全体を差し替えることができます。アップデートシートはカスタムカラーとフォント（Typeface）にも対応しています。

```kotlin
zealot.setUpdateSheetTheme(R.style.AppUpdateSheet)
    .setUpdateSheetFont(R.font.brand_font)
    .setLocale(Locale.forLanguageTag("fr-FR"))
```

組み込み UI には英語、簡体字中国語、ドイツ語、フランス語、ロシア語の文字列が含まれており、`setLocale()` で上書きしない限り Activity のロケールに従います。シート属性およびプレゼンターの完全な一覧については、[Customize the update UI](https://github.com/tryzealot/zealot-android/blob/master/documentation/customization.md) を参照してください。

## 旧バージョンからのアップグレード

パッケージ名 `im.ews.zealot` と依存座標 `com.github.tryzealot:zealot-android` は変わらず、変更されるのはタグのみです。既存の `create`、`setEndpoint`、`setChannelKey`、`setBuildType`、`launch`、およびコールバック呼び出しは引き続き利用できます。v0.4.0 では、サーバーのベース URL と空でないチャンネルキーを指定し、`compileSdk` 37 以上でコンパイルしてください。フォークや固定コミットから切り替える場合は、公式のグループとタグに戻してください。詳細は[アップグレードガイド](https://github.com/tryzealot/zealot-android/blob/master/documentation/migration.md)およびアップストリームの[変更履歴](https://github.com/tryzealot/zealot-android/blob/master/CHANGELOG.md)を参照してください。

## トラブルシューティング

| 症状 | 確認事項 |
| --- | --- |
| Gradle が SDK を解決できない | リポジトリに JitPack を追加し、[README](https://github.com/tryzealot/zealot-android#install) に記載されている公開タグを使用してください。 |
| サーバーがチェックを拒否する | ホスティング先のサブパスを含めたベース URL と Android チャンネルキーを指定し、API パスの付与は SDK に任せてください。 |
| Zealot が「最新バージョン」と報告する | インストール済みバリアントの `applicationId` と `versionCode` をチャンネル上のリリースと比較してください。 |
| 結果が返ってくるがダイアログが表示されない | アクティブな Activity で `checkAndShowUpdate()` を呼び出しているか、またカスタムプレゼンターが設定されていないか確認してください。 |

SDK はチャンネルキー、バンドル ID、バージョン情報、および `sdk=android-<version>` マーカーを付けて `/api/apps/latest` に GET リクエストを送信します。リリース一覧が空の場合、アプリは最新であると判断されます。コールバック、ライフサイクル管理、Flutter 連携、および完全な API 仕様については、[Integrate the Android SDK](https://github.com/tryzealot/zealot-android/blob/master/documentation/integration.md) を参照してください。
