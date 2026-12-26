# ベストプラクティス

## ワークフロー

### iOS および Android アプリ

#### Zealot SDK

Zealot SDK を組み込むことで、クライアント側の実装負担を抑えながら、新バージョンの自動チェック、変更履歴の表示、インストール機能を導入できます。

#### Fastlane のインストール

アプリやデバッグファイルのアップロードに必要な `fastlane-plugin-zealot` に加え、以下の Fastlane プラグインの併用も強く推奨します。

- [ci_changelog](https://github.com/icyleaf/fastlane-plugin-ci_changelog) | 複数の CI システムに対応し、変更履歴を自動生成
- [update_jenkins_build](https://github.com/icyleaf/fastlane-plugin-update_jenkins_build) | Jenkins のビルド説明を自動更新
- [humanable_build_number](https://github.com/icyleaf/fastlane-plugin-humanable_build_number) | 開発者が判別しやすいビルド番号を生成
- [app_info](https://github.com/icyleaf/fastlane-plugin-app_info) | パッケージング完了後にアプリのメタデータを確認
- [ram_disk](https://github.com/icyleaf/fastlane-plugin-ram_disk) | メモリ上に仮想ディスクを作成し、アプリのビルド速度を向上（メモリに余裕がある場合に検討）
- [debug_file](https://github.com/icyleaf/fastlane-plugin-debug_file) | iOS/macOS の dSYM や Android の ProGuard（難読化マッピング）を自動検索して Zip 化

```ruby
# Build and upload ipa to zealot service
lane :upload_app do
  # Building the package file, using gym in iOS, gradle in Android
  gym

  # Uploading to Zealot
  zealot(
    endpoint: '...',
    token: '...',
    channel_key: '...'
  )

  # Uploading dSYM file to Zealot
  zealot_debug_file(
    scheme: 'AppName'
  )
end

# Build android package file and generate ProGuard then upload to zealot service
lane :upload_debug_file do
  # Building the package file, using gym in iOS, gradle in Android
  gradle

  #  Automated search for iOS/macOS dSYM or Android Proguard (obfuscation) and packaging of Zip files
  debug_file

  # Uploading to Zealot
  zealot(
    endpoint: '...',
    token: '...',
    channel_key: '...'
  )

  # Uploading Proguard file to Zealot
  zealot_debug_file(
    build_type: 'release',
    flavor: 'googleplay'
  )
end
```

### CI/CD サービス

たとえば Jenkins を使う場合は、プロジェクトを構成し、Git フックを設定してパッケージングを自動トリガーします。具体的な設定はご利用の CI サービスのドキュメントを参照してください。

### Zealot サービス

アップロードされた各アプリとデバッグファイルを管理できるだけでなく、新しいアプリがアップロードされるたびに、設定済みの Webhook が発火して外部サービスへ新バージョンの通知を送信します。また、Zealot SDK を組み込んだモバイルクライアントでは、アプリを初回起動した際に新バージョンのインストール通知を受け取れます。
