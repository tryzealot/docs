---
sidebar_label: "Kubernetes"
---

# Kubernetes による Zealot デプロイガイド

Zealot は Kubernetes を使用したデプロイをサポートしていますが、現在は `.yaml` 設定ファイルのみ提供されています。

## チェックリスト

- 環境変数を設定するための `ConfigMap` および `Secret`
- `public/uploads`、`public/backup` を設定するための `PersistentVolumeClaim`
- `zealot` Pod を管理するための `Deployment`

## 手順

### 10-zealot-namespace.yml

Zealot 用の Namespace を作成します。

```yaml title="10-zealot-namespace.yml"
api Version: v1
kind: Namespace
metadata:
name: zealot
```

### 20-zealot-secrets.yml

Zealot の機密環境変数（Secret）です。機密性の高い[環境変数](/docs/self-hosted/configuration/environment-variables)をすべて読み込みます。**すべての値は Base64 でエンコードする必要があります**。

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
  SECRET_TOKEN: ODVkYmUxNWQ3NWVmOTMwOGM3YWUwZjMzYzdhMzI0Y2M2ZjRiZjUxOWEyZWQyZjMwMjdiZDMzYzE0MGE0ZjlhYQ==
```

### 21-zealot-configmap.yml

Zealot の環境変数用 ConfigMap です。機密性のない[環境変数](/docs/self-hosted/configuration/environment-variables)を読み込みます。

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

アップロードされたファイル（アプリ・デバッグファイル）およびバックアップファイル用の PersistentVolumeClaim を作成します。必要に応じて容量を増やしてください。StorageClass が事前にインストールされていることを前提としています。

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

Zealot の Deployment を作成します。必要に応じて `replicas` と `image` タグを編集してください。

```yaml title="40-zealot-deployment.yml"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: zealot
  namespace: zealot
spec:
  restartPolicy: Always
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
          image: ghcr.io/tryzealot/zealot:nightly
          # imagePullPolicy: Always
          ports:
            - containerPort: 80
              protocol: TCP
              name: http
          envFrom:
            - configMapRef:
              name: zealot-env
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

Zealot の Service を作成します。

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

Zealot サービス用の Ingress を設定します。

```yaml title="50-zealot-ingress.yml"
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: zealot
  namespace: zealot
  annotations:
    #cert-manager.io/cluster-issuer: letsencrypt-prod
    #kubernetes.io/ingress.class: nginx
spec:
  rules:
  - host: zealot.example.com
    http:
      paths:
      - web:
          service:
            name: zealot
            port:
              number: 80
        path: /
        pathType: Prefix
```
