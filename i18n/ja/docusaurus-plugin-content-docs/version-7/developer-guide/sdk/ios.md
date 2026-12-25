---
sidebar_label: "iOS"
---

# Zealot iOS SDK

iOS コンポーネントは、Zealot 上の新しいバージョンの確認とインストールを行うサービスを提供しており、Swift と Objective-C の両方に対応しています。

## インストール

### CocoaPods

`Podfile` に以下のコードを追加します。

```ruby
pod 'Zealot', :git => 'https://github.com/tryzealot/zealot-ios.git', :branch => 'master'
```

インストールを実行します。

```bash
pod install
```

## 使い方

### ヘッダーのインポート

1. `AppDelegate` に以下のコードを追加します。

```mdx-code-block
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

<Tabs groupId="ios-zealot-sdk">
<TabItem value="Swift">
```

```swift
import Zealot
```

```mdx-code-block
</TabItem>
<TabItem value="Objective-C">
```

```objectivec
// Objective-C
#import <Zealot/Zealot-Swift.h>
```

```mdx-code-block
</TabItem>
</Tabs>
```

### 設定

2. `application:didFinishLaunchingWithOptions:` メソッドブロック内に以下のコードを追加します。

```mdx-code-block
<Tabs groupId="ios-zealot-sdk">
<TabItem value="Swift">
```

```swift
// Single channel
let zealot = Zealot(endpoint: "https://zealot.example.com", channelKey: "...")
zealot.checkVersion()

// Multi-channel, such as beta, adhoc versions
let zealot = Zealot(endpoint: "https://zealot.example.com",
                 channelKeys: [
                   "beta": "xxxxxxx",
                   "test": "yyyyyyy"],
          default_enviroment: "beta")

// Active it
zealot.checkVersion()
```

```mdx-code-block
</TabItem>
<TabItem value="Objective-C">
```

```objectivec
// Single channel
Zealot *zealot = [[Zealot alloc] initWithEndpoint:@"https://zealot.example.com"
                                       channelKey:@"..."];

// Multi-channel, such as beta, adhoc versions
Zealot *zealot = [[Zealot alloc] initWithEndpoint:@"https://zealot.example.com"
                                      channelKeys:@{
                                              @"beta": @"xxxxxxx",
                                              @"gray": @"yyyyyyy"
                                          }
                               default_enviroment:@"beta"];

// Active it
[zealot checkVersion];
```

```mdx-code-block
</TabItem>
</Tabs>
```
