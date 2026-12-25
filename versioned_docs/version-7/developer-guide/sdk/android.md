---
sidebar_label: "Android"
---

# Zealot Android SDK

The Android SDK checks an Android channel for a newer build and presents an update prompt. It supports Kotlin and Java, requires Android API 21+ and `compileSdk` 37+ in the consuming app. The current stable release is v0.4.0; see [GitHub Releases](https://github.com/tryzealot/zealot-android/releases) for the published versions and the [upstream README](https://github.com/tryzealot/zealot-android#readme) for the source.

## Install

Add JitPack to `dependencyResolutionManagement.repositories` in `settings.gradle.kts`:

```kotlin
dependencyResolutionManagement {
  repositories {
    google()
    mavenCentral()
    maven("https://jitpack.io")
  }
}
```

Add the SDK to your app module's `build.gradle.kts`, replacing the tag with the [current stable version](https://github.com/tryzealot/zealot-android/releases):

```kotlin
dependencies {
  implementation("com.github.tryzealot:zealot-android:v0.4.0")
}
```

Groovy projects use the same coordinate: `implementation 'com.github.tryzealot:zealot-android:v0.4.0'`.

## Prerequisites

- Declare `android.permission.INTERNET` inside `<manifest>` in your app's `AndroidManifest.xml`.
- Copy your server's base URL. If it is hosted under a path, include that path; the SDK appends `/api/apps/latest` itself.
- Copy the **Channel KEY** from the Android channel you distribute to.
- To see the prompt while testing, install a build with a lower `versionCode` and publish a build with a higher one to the same channel.

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

## Quickstart

Create the client from a live Activity and call `checkAndShowUpdate()` after `super.onCreate(savedInstanceState)`. The SDK checks once and shows its built-in dialog when a newer release exists.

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

The stable dialog hands the release link to Android through `ACTION_VIEW`. The returned OkHttp `Call` can be cancelled when your screen closes.

## Choose a check API

| API | Use it when |
| --- | --- |
| `checkAndShowUpdate()` | Zealot should check once and display its built-in dialog. Pass a callback if the app also needs the result. |
| `checkForUpdate(callback)` | The app handles the result and decides what UI to show; an application context also works. |
| `launch()` | An existing integration already uses the original fluent API. |
| `enableUpdatePrompts()` | A development build should manage checks and prompts for an Activity. |

For your own UI, inspect the typed result:

```kotlin
zealot.checkForUpdate { result ->
    when (result) {
        is UpdateResult.UpdateAvailable -> showUpdate(result.release)
        UpdateResult.UpToDate -> showCurrentVersion()
        is UpdateResult.Error -> showCheckError(result.error)
    }
}
```

`ReleaseInfo` carries the release version, build number, install URL and changelog. In Java, pass an `im.ews.zealot.UpdateCallback` to `checkForUpdate()` and implement `onUpdateAvailable(ReleaseInfo)`, `onUpToDate()` and `onError(UpdateError)`.

## Multiple channels and variants

Register a default key and add per-build-type keys when variants ship to different channels. The SDK falls back to the default key when no key matches the selected build type.

```kotlin
val zealot = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("default-channel-key")
    .setChannelKey("beta-channel-key", "beta")
    .setBuildType(BuildConfig.BUILD_TYPE)
```

Only register keys for the variants you actually ship.

## Automatic prompts

Call `enableUpdatePrompts()` once from your main Activity. Zealot checks while the Activity is in the foreground and shows a card with expandable release notes. **Later** suppresses automatic prompts for that build and channel for the current app process; a cold launch allows them again. An explicit `checkNow()` can show the deferred release during the same session.

```kotlin
val updates = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("your-channel-key")
    .enableUpdatePrompts()

// Call from an optional "Check for updates" action.
updates.checkNow()
```

Call these methods on the main thread. Zealot removes the prompt when the Activity is destroyed; call `close()` to stop earlier or before attaching a different channel or configuration to the same Activity. See [Automatic prompts and in-app updates](https://github.com/tryzealot/zealot-android/blob/master/documentation/automatic-updates.md) for the full behaviour.

## In-app APK updates

Opt in only for builds you distribute through Zealot; Google Play installs should use [Play in-app updates](https://developer.android.com/guide/playcore/in-app-updates). Enable the download flow on the prompt handle:

```kotlin
val updates = Zealot.create(this)
    .setEndpoint("https://zealot.example.com")
    .setChannelKey("your-channel-key")
    .enableUpdatePrompts(downloadUpdates = true)
```

The consuming app must declare WorkManager for the variants that use in-app downloads and merge the foreground service into its manifest:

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

Read `updates.downloadsEnabled` (`getDownloadsEnabled()` in Java) to confirm the opt-in took effect. For Google Play installs or an incomplete manifest, Zealot logs the reason under the `Zealot` tag and keeps the release-link flow. Use a signed universal APK of up to 512 MiB served over HTTPS. Before handing the APK to Android, the SDK checks its application ID, exact newer version code and signer compatibility; the Zealot release API does not supply an APK digest. See the [upstream guide](https://github.com/tryzealot/zealot-android/blob/master/documentation/automatic-updates.md#download-apks-in-the-app) for notification setup and installation steps.

## Customize the update UI

The built-in dialog uses `UpdateDialogOptions` for its title and buttons (`checkAndShowUpdate()` or `launch()`), and `setUpdatePresenter()` replaces the UI while Zealot still handles the check. The update sheet supports custom colors and a typeface:

```kotlin
zealot.setUpdateSheetTheme(R.style.AppUpdateSheet)
    .setUpdateSheetFont(R.font.brand_font)
    .setLocale(Locale.forLanguageTag("fr-FR"))
```

The built-in UI ships English, Simplified Chinese, German, French and Russian strings and follows the Activity locale unless `setLocale()` overrides it. See [Customize the update UI](https://github.com/tryzealot/zealot-android/blob/master/documentation/customization.md) for the full list of sheet attributes and presenters.

## Upgrade from older versions

The package stays `im.ews.zealot` and the coordinate stays `com.github.tryzealot:zealot-android`; only the tag changes. Existing `create`, `setEndpoint`, `setChannelKey`, `setBuildType`, `launch` and callback calls remain available. With v0.4.0, pass the server base URL and a nonempty channel key, and compile with `compileSdk` 37 or newer. When switching from a fork or a pinned commit, restore the official group and tag. See the [upgrade guide](https://github.com/tryzealot/zealot-android/blob/master/documentation/migration.md) and the upstream [changelog](https://github.com/tryzealot/zealot-android/blob/master/CHANGELOG.md).

## Troubleshoot

| Symptom | Check |
| --- | --- |
| Gradle cannot resolve the SDK | Add JitPack to your repositories and use the published tag shown in the [README](https://github.com/tryzealot/zealot-android#install). |
| The server rejects the check | Use the base URL including any hosting subpath and the Android channel key; leave the appended API path to the SDK. |
| Zealot reports the app is current | Compare the installed variant's `applicationId` and `versionCode` with the channel. |
| A result arrives but no dialog is shown | Use `checkAndShowUpdate()` with a live Activity and check whether a custom presenter is configured. |

The SDK sends a GET request to `/api/apps/latest` with the channel key, bundle id, versions and an `sdk=android-<version>` marker; an empty release list means the app is up to date. For callbacks, lifecycle handling, Flutter and the full API contract, see [Integrate the Android SDK](https://github.com/tryzealot/zealot-android/blob/master/documentation/integration.md).
