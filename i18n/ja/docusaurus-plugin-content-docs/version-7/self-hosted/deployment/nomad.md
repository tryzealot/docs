---
sidebar_label: "Nomad"
---

# Nomad による Zealot デプロイガイド

Zealot は [Nomad](https://www.nomadproject.io/) を使用したデプロイをサポートしており、設定には [HCL](https://developer.hashicorp.com/nomad/docs/job-specification/hcl2) 言語を使用します。

## セットアップ

### Nomad を使用する場合

まず公式チュートリアルに従って [Nomad](https://developer.hashicorp.com/nomad/docs/install) をインストールします。このバイナリにはクライアントとサーバーの両方が含まれています。Nomad に慣れていない場合は、[チュートリアル](https://developer.hashicorp.com/nomad/tutorials/get-started)を一通り確認することをおすすめします。

以下のファイルでは、PostgreSQL と Zealot のサービスを作成します。既存の外部データベースやキャッシュサービスを利用する場合は、
該当する `port`、`service`、`task` を削除し、`zealot` タスク内のテンプレート変数を編集してください。

```hcl title="zealot.nomad"
job "zealot" {
  type        = "service"
  datacenters = "dc1"     // modify

  update {
    max_parallel      = 1
    min_healthy_time  = "30s"
    auto_revert       = true
  }

  group "zealot" {
    network {
      port "zealot" {
        to = 80
      }

      port "postgres" {
        to = 5678
      }
    }

    service {
      name = "zealot"
      port = "zealot"
      provider = "nomad"

      // Register to traefik
      // tags = [
      //   "traefik.enable=true",
      //   "traefik.http.routers.zealot.entrypoints=web, websecure",
      //   "traefik.http.routers.zealot.rule=Host(`zealot.example.com`)",
      // ]
    }

    service {
      name = "postgres"
      port = "postgres"
      provider = "nomad"

      // Register to traefik
      // tags = [
      //   "traefik.enable=true",
      //   "traefik.tcp.routers.postgres.rule=HostSNI(`*`)",
      //   "traefik.tcp.routers.postgres.entrypoints=postgres",
      // ]
    }

    task "zealot" {
      driver = "docker"

      config {
        image = "ghcr.io/tryzealot/zealot:latest"
        ports = ["zealot"]

        // modify
        volumes = [
          "/tmp/zealot/uploads:/app/public/uploads",
          "/tmp/zealot/backups:/app/public/backups",
        ]

        // Register to homepage dashboard
        // labels = {
        //   "homepage.group"        = "Dev"
        //   "homepage.name"         = "Zealot"
        //   "homepage.icon"         = "mdi-progress-download"
        //   "homepage.href"         = "https://zealot.example.com"
        //   "homepage.description"  = "Beta App Distribution"
        // }
      }

      // Zealot example config
      // https://github.com/tryzealot/zealot-docker/blob/master/config.env
      template {
        destination = "local/config.env"
        change_mode = "restart"
        env         = true
        data        = <<-EOF
        ZEALOT_APPEARANCE = dark
        ZEALOT_DOMAIN = zealot.example.com

        ZEALOT_GUEST_MODE = false
        ZEALOT_REGISTER_ENABLED = true
        ZEALOT_LOGIN_ENABLED = true
        EOF
      }

      template {
        destination = "secrets/secret.env"
        change_mode = "restart"
        env         = true
        data        = <<-EOF
        # admin account
        ZEALOT_ADMIN_EMAIL = admin@zealot.com
        ZEALOT_ADMIN_PASSWORD = ze@l0t

        # datbase
        ZEALOT_POSTGRES_HOST = {{ env "NOMAD_IP_postgres" }}
        ZEALOT_POSTGRES_PORT = {{ env "NOMAD_PORT_postgres" }}
        ZEALOT_POSTGRES_USERNAME = "zealot"
        ZEALOT_POSTGRES_PASSWORD = "zealot"
        ZEALOT_POSTGRES_DB_NAME = "zealot"

        # secret token
        SECRET_TOKEN = $${ sha256(uuidv5("url", "zealot.ews.im")) }
        EOF
      }

      resources {
        cpu         = 500
        memory      = 500
        memory_max  = 1000
      }
    }

    task "postgres" {
      driver = "docker"

      lifecycle {
        hook = "prestart"
        sidecar = true
      }

      config {
        image = "postgres:15-alpine"
        ports = ["postgres"]
        volumes = [
          "secrets/init-role.sql:/init-role.sql",
          "secrets/init-db.sql:/init-db.sql"
        ]
      }

      env {
        POSTGRES_INITDB_ARGS  = "--data-checksums"
        POSTGRES_USER         = "zealot"
        POSTGRES_PASSWORD     = "zealot"
        POSTGRES_DB           = "zealot"
      }

      resources{
        cpu         = 512
        memory      = 200
        memory_max  = 512
      }
    }
  }
}
```

ファイルを保存し、`nomad job run zealot.nomad` コマンドを実行します。

### Terraform を使用する場合

> Terraform と Nomad はいずれも同じ HashiCorp 社が提供しています。

公式チュートリアルに従って [Terraform](https://www.terraform.io/) と [Nomad プラグイン](https://registry.terraform.io/providers/hashicorp/nomad/) をインストールし、
前の手順の `zealot.nomad` をコピーしたうえで `main.tf` という新しいファイルを作成して以下を記述します。


```hcl
resource "nomad_job" "jobs" {
  jobspec = file("${path.module}/zealot.nomad")
}
```

`terraform plan` で変更内容を確認してから、`terraform apply` でデプロイします。

## 外部ストレージ

Nomad はマルチクラスタ管理をサポートしており、サービスが利用するストレージをローカルファイルシステムに直接マウントできないケースが多いため、SMB、NFS、S3 などの共有ファイルストレージプロトコル上に配置することが一般的です。

### CSI

Nomad は現在 [CSI](https://developer.hashicorp.com/nomad/tutorials/stateful-workloads/stateful-workloads-csi-volumes) を[限定的な機能範囲で](https://github.com/democratic-csi/democratic-csi/blob/master/docs/nomad.md)サポートしています（Nomad 1.5）。
Nomad は CSI ボリュームを利用できますが、自動的な作成・削除・管理は行えません。ボリュームは外部で事前に作成し、Nomad に登録する必要があります。
プラグインの一覧は [Kubernetes CSI Developer Documentation](https://kubernetes-csi.github.io/docs/drivers.html) で確認できます。

プラグイン | スキーム | 互換性 | Terraform Nomad リソース
---|---|---|---
[kubernetes-csi-driver-smb](https://github.com/kubernetes-csi/csi-driver-smb) | smb | 不明 | 不明
[kubernetes-csi-driver-nfs](https://github.com/kubernetes-csi/csi-driver-nfs) | nfs | 対応 | [nomad_csi_volume_registration](https://registry.terraform.io/providers/hashicorp/nomad/latest/docs/resources/csi_volume_registration)
[kubernetes-csi-driver-iscsi](https://github.com/kubernetes-csi/csi-driver-iscsi) | iscsi | 対応 | 対応
[democraticcsi/democratic-csi](https://github.com/democratic-csi/democratic-csi) | smb/nfs/iscsi | 対応 | [nomad_csi_volume](https://registry.terraform.io/providers/hashicorp/nomad/latest/docs/resources/csi_volume)
[rocketduck/csi-plugin-nfs](https://gitlab.com/rocketduck/csi-plugin-nfs) | nfs | 対応 | [nomad_csi_volume](https://registry.terraform.io/providers/hashicorp/nomad/latest/docs/resources/csi_volume)
