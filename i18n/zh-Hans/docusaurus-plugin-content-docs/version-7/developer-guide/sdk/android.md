---
sidebar_label: "Android"
---

# Zealot Android SDK

Android SDK 用于检查 Android 渠道的新版本并弹出更新提示，支持 Kotlin 和 Java。接入方需要 Android API 21+、`compileSdk` 37+，当前稳定版为 v0.4.0；发布版本见 [GitHub Releases](https://github.com/tryzealot/zealot-android/releases)，源码见[上游 README](https://github.com/tryzealot/zealot-android#readme)。

## 安装

在 `settings.gradle.kts` 的 `dependencyResolutionManagement.repositories` 添加 JitPack：

```kotlin
dependencyResolutionManagement {
  repositories {
    google()
    mavenCentral()
    maven("https://jitpack.io")
  }
}
```

在 app 模块的 `build.gradle.kts` 添加依赖，版本号以[当前稳定版](https://github.com/tryzealot/zealot-android/releases)为准：

```kotlin
dependencies {
  implementation("com.github.tryzealot:zealot-android:v0.4.0")
}
```

Groovy 项目使用同样的坐标：`implementation 'com.github.tryzealot:zealot-android:v0.4.0'`。

## 前提

- 在 app 的 `AndroidManifest.xml` 的 `<manifest>` 内声明 `android.permission.INTERNET`。
- 复制服务器的基础地址。如果部署在子路径下要把路径带上，SDK 会自己追加 `/api/apps/latest`。
- 复制要分发的 Android 渠道里的 **Channel KEY**。
- 想看到提示，先安装一个 `versionCode` 较低的版本，再往同一渠道上传一个更高的版本。

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

## 快速开始

从存活的 Activity 创建客户端，在 `super.onCreate(savedInstanceState)` 之后调用 `checkAndShowUpdate()`。SDK 检查一次，发现新版本就显示内置对话框。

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

稳定版对话框通过 `ACTION_VIEW` 把版本链接交给 Android。返回的 OkHttp `Call` 可以在页面关闭时取消检查。

## 选择检查接口

| 接口 | 适用场景 |
| --- | --- |
| `checkAndShowUpdate()` | 让 Zealot 检查一次并显示内置对话框；app 也需要结果时可以传回调。 |
| `checkForUpdate(callback)` | app 自己处理结果并决定展示什么 UI，用 application context 也可以。 |
| `launch()` | 已有集成仍在使用早期的链式接口。 |
| `enableUpdatePrompts()` | 开发版需要让 Activity 自动管理检查和提示。 |

自己写 UI 时检查带类型的结果：

```kotlin
zealot.checkForUpdate { result ->
    when (result) {
        is UpdateResult.UpdateAvailable -> showUpdate(result.release)
        UpdateResult.UpToDate -> showCurrentVersion()
        is UpdateResult.Error -> showCheckError(result.error)
    }
}
```

`ReleaseInfo` 包含版本、构建号、安装地址和变更日志。Java 里给 `checkForUpdate()` 传 `im.ews.zealot.UpdateCallback`，实现 `onUpdateAvailable(ReleaseInfo)`、`onUpToDate()` 和 `onError(UpdateError)`。

## 多渠道与多构建变体

不同变体分发到不同渠道时，先注册一个默认 key，再按构建类型追加对应的 key。选中的构建类型没有匹配 key 时，SDK 回退到默认 key。

```kotlin
val zealot = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("default-channel-key")
    .setChannelKey("beta-channel-key", "beta")
    .setBuildType(BuildConfig.BUILD_TYPE)
```

只注册实际会发布的变体即可。

## 自动提示

在主 Activity 调用一次 `enableUpdatePrompts()`。Zealot 在 Activity 前台时检查，发现新版本就显示一张可展开变更日志的卡片。**稍后**会在当前 app 进程内，对同一版本和渠道关闭自动提示；冷启动后重新允许。显式调用 `checkNow()` 可以在同一会话里再次显示被推迟的版本。

```kotlin
val updates = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("your-channel-key")
    .enableUpdatePrompts()

// 在可选的「检查更新」动作里调用。
updates.checkNow()
```

这些方法要在主线程调用。Activity 销毁时 Zealot 会移除提示；提前停止，或者在同一 Activity 上换渠道和换配置前，调用 `close()`。完整行为见[自动提示与应用内更新](https://github.com/tryzealot/zealot-android/blob/master/documentation/automatic-updates.md)。

## 应用内 APK 更新

只对通过 Zealot 分发的构建开启；Google Play 安装应使用 [Play 应用内更新](https://developer.android.com/guide/playcore/in-app-updates)。在提示句柄上打开下载流程：

```kotlin
val updates = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("your-channel-key")
    .enableUpdatePrompts(downloadUpdates = true)
```

使用应用内下载的变体必须在 Gradle 中声明 WorkManager，并在 manifest 合并前台服务：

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

读取 `updates.downloadsEnabled`（Java 为 `getDownloadsEnabled()`）确认开关生效。Google Play 安装或 manifest 配置不完整时，Zealot 会在 `Zealot` 标签下记录原因，并保留打开版本链接的流程。APK 要是 HTTPS 提供、不超过 512 MiB 的已签名通用包。交给 Android 安装前，SDK 会校验 application ID、严格更新的版本号和签名兼容性；Zealot 版本接口不提供 APK 摘要。通知配置与安装步骤见[上游指南](https://github.com/tryzealot/zealot-android/blob/master/documentation/automatic-updates.md#download-apks-in-the-app)。

## 自定义更新界面

内置对话框通过 `UpdateDialogOptions` 设置标题和按钮（用于 `checkAndShowUpdate()` 或 `launch()`），`setUpdatePresenter()` 可以替换 UI，检查仍由 Zealot 负责。更新卡片支持自定义颜色和字体：

```kotlin
zealot.setUpdateSheetTheme(R.style.AppUpdateSheet)
    .setUpdateSheetFont(R.font.brand_font)
    .setLocale(Locale.forLanguageTag("fr-FR"))
```

内置界面自带英语、简体中文、德语、法语和俄语，默认跟随 Activity 的语言，除非用 `setLocale()` 覆盖。卡片属性和 presenter 的完整列表见[自定义更新界面](https://github.com/tryzealot/zealot-android/blob/master/documentation/customization.md)。

## 从旧版升级

包名仍是 `im.ews.zealot`，坐标仍是 `com.github.tryzealot:zealot-android`，只改版本号。原有的 `create`、`setEndpoint`、`setChannelKey`、`setBuildType`、`launch` 和回调接口都保留。v0.4.0 要求传服务器基础地址和非空渠道 key，`compileSdk` 至少 37。从 fork 或固定提交切换回来时，把 group 和版本号改回官方值。详见[升级指南](https://github.com/tryzealot/zealot-android/blob/master/documentation/migration.md)和上游[变更日志](https://github.com/tryzealot/zealot-android/blob/master/CHANGELOG.md)。

## 故障排查

| 现象 | 检查 |
| --- | --- |
| Gradle 解析不到 SDK | 把 JitPack 加到仓库列表，并使用 [README](https://github.com/tryzealot/zealot-android#install) 里列出的发布版本。 |
| 服务器拒绝检查 | 基础地址包含部署子路径，并使用 Android 渠道 key；追加的 API 路径交给 SDK。 |
| Zealot 提示已是最新版 | 对比已安装变体的 `applicationId` 和 `versionCode` 与渠道里的版本。 |
| 拿到结果但不显示对话框 | 用 `checkAndShowUpdate()` 并在存活的 Activity 上调用，检查是否配置了自定义 presenter。 |

SDK 向 `/api/apps/latest` 发送 GET 请求，带上渠道 key、包名、版本和 `sdk=android-<version>` 标记；返回空版本列表表示已是最新。回调、生命周期、Flutter 和完整接口约定见[集成 Android SDK](https://github.com/tryzealot/zealot-android/blob/master/documentation/integration.md)。
