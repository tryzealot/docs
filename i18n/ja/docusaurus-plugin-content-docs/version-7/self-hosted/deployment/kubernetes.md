---
sidebar_label: "Kubernetes"
---

# Kubernetes での Zealot デプロイガイド

Kubernetes で Zealot をデプロイする場合は、公式の [Zealot Helm Chart](https://github.com/tryzealot/helm-charts) の利用を推奨します。Community Edition（CE）および Zealot Pro の両方に対応しており、オプションの組み込み PostgreSQL 18、永続ストレージ、Ingress / TLS 設定を備えています。

## 前提条件

- Kubernetes 1.24+
- Helm 3.12+
- デフォルトの `StorageClass`（`uploads`、`backup`、および組み込み PostgreSQL 用）
- TLS 対応の Ingress Controller（`ingress-nginx` や Traefik など。iOS / iPadOS の OTA インストールには HTTPS が必須です）

## Helm でインストール

### 方法 1: OCI Registry（推奨）

```bash
helm install zealot oci://ghcr.io/tryzealot/charts/zealot \
  --namespace zealot \
  --create-namespace \
  --set zealot.domain=zealot.example.com \
  --set ingress.enabled=true \
  --set ingress.className=nginx \
  --set "ingress.hosts[0].host=zealot.example.com" \
  --set "ingress.hosts[0].paths[0].path=/" \
  --set "ingress.hosts[0].paths[0].pathType=Prefix"
```

### 方法 2: Helm リポジトリ

```bash
helm repo add zealot https://tryzealot.github.io/helm-charts
helm repo update
helm install zealot zealot/zealot \
  --namespace zealot \
  --create-namespace \
  --set zealot.domain=zealot.example.com
```

## 外部 PostgreSQL の使用

デフォルトでは、Chart は軽量の PostgreSQL 18 `StatefulSet`（`postgresql.enabled: true`）をデプロイします。外部またはマネージド PostgreSQL を使用する場合は `values.yaml` を作成します：

```yaml title="values.yaml"
postgresql:
  enabled: false

externalDatabase:
  host: postgres.example.com
  port: 5432
  username: zealot
  password: "change-me"
  database: zealot
  sslMode: require
```

`-f values.yaml` を指定してインストールまたはアップグレードします：

```bash
helm upgrade --install zealot oci://ghcr.io/tryzealot/charts/zealot \
  --namespace zealot \
  --create-namespace \
  -f values.yaml
```

## Zealot Pro の設定

Zealot Pro を有効にするには `pro.license` を設定（または `existingSecret` で `ZEALOT_PRO_LICENSE` を含む既存の Secret を参照）し、組織サブドメインルーティングを使用する場合はワイルドカード DNS と TLS を設定します：

```yaml title="values-pro.yaml"
zealot:
  domain: zealot.example.com

pro:
  license: "your_license_token_here"

ingress:
  enabled: true
  className: nginx
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/proxy-body-size: "0"
  hosts:
    - host: zealot.example.com
      paths:
        - path: /
          pathType: Prefix
    - host: "*.zealot.example.com"
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: zealot-tls
      hosts:
        - zealot.example.com
        - "*.zealot.example.com"
```

## 手動 YAML マニフェスト（レガシー参考）

Helm を使用しない場合は、`helm template` で完全な YAML マニフェストを生成できます：

```bash
helm template zealot oci://ghcr.io/tryzealot/charts/zealot --namespace zealot > zealot.yaml
```

<details>
<summary>従来の手動 YAML サンプル（Community Edition 基本構成のみ）</summary>

### 10-zealot-namespace.yml

```yaml title="10-zealot-namespace.yml"
apiVersion: v1
kind: Namespace
metadata:
  name: zealot
```

### 20-zealot-secrets.yml

`data` 内のすべての値は base64 エンコードする必要があります。詳細は[環境変数](/docs/self-hosted/configuration/environment-variables)を参照してください。

```yaml title="20-zealot-secrets.yml"
apiVersion: v1
kind: Secret
metadata:
  namespace: zealot
  name: zealot-secrets
data:
  ZEALOT_ADMIN_EMAIL: V1ZkU2RHRlhOVUZsYlZab1lrYzVNRXh0VG5aaVVUMDk=
  ZEALOT_ADMIN_PASSWORD: emVAbDB0
  ZEALOT_POSTGRES_HOST: cG9zdGdyZXM=
  ZEALOT_POSTGRES_PORT: NTQzMg==
  ZEALOT_POSTGRES_USERNAME: emVhbG90
  ZEALOT_POSTGRES_PASSWORD: emVAbDB0
  ZEALOT_POSTGRES_DB_NAME: emVhbG90

  # echo -n 'secret-key' | sha256sum | awk '{ printf $1 }' | base64
  SECRET_KEY_BASE: ODVkYmUxNWQ3NWVmOTMwOGM3YWUwZjMzYzdhMzI0Y2M2ZjRiZjUxOWEyZWQyZjMwMjdiZDMzYzE0MGE0ZjlhYQ==
```

### 21-zealot-configmap.yml

```yaml title="21-zealot-configmap.yml"
apiVersion: v1
kind: ConfigMap
metadata:
  namespace: zealot
  name: zealot-config
data:
  ZEALOT_DOMAIN: zealot.example.com
  DEFAULT_LOCALE: en
  ZEALOT_REGISTER_ENABLED: "true"
  ZEALOT_LOGIN_ENABLED: "true"
```

### 30-zealot-storage.yml

```yaml title="30-zealot-storage.yml"
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: zealot-uploads
  namespace: zealot
  labels:
    app: zealot
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 20Gi
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: zealot-backup
  namespace: zealot
  labels:
    app: zealot
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 20Gi
```

### 40-zealot-deployment.yml

```yaml title="40-zealot-deployment.yml"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: zealot
  namespace: zealot
spec:
  strategy:
    type: Recreate
  replicas: 1
  selector:
    matchLabels:
      app: zealot
  template:
    metadata:
      labels:
        app: zealot
    spec:
      containers:
        - name: zealot
          image: ghcr.io/tryzealot/zealot:7.1.0
          ports:
            - containerPort: 80
              protocol: TCP
              name: http
          envFrom:
            - configMapRef:
                name: zealot-config
            - secretRef:
                name: zealot-secrets
          volumeMounts:
            - mountPath: /app/public/uploads
              name: uploads
            - mountPath: /app/public/backup
              name: backup
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: zealot-uploads
        - name: backup
          persistentVolumeClaim:
            claimName: zealot-backup
```

### 50-zealot-service.yml

```yaml title="50-zealot-service.yml"
apiVersion: v1
kind: Service
metadata:
  name: zealot
  namespace: zealot
  labels:
    app: zealot
spec:
  selector:
    app: zealot
  ports:
    - port: 80
      targetPort: http
      name: http
      protocol: TCP
```

### 60-zealot-ingress.yml

```yaml title="60-zealot-ingress.yml"
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: zealot
  namespace: zealot
  annotations:
    #cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  rules:
    - host: zealot.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: zealot
                port:
                  number: 80
```

</details>
