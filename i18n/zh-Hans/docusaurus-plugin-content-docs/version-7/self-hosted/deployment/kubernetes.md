---
sidebar_label: "Kubernetes"
---

# Kubernetes 部署 Zealot 指南

推荐使用官方的 [Zealot Helm Chart](https://github.com/tryzealot/helm-charts) 在 Kubernetes 中部署 Zealot，支持社区版（CE）与专业版（Pro）、内置可选 PostgreSQL 18、持久化存储以及 Ingress / TLS 配置。

## 环境要求

- Kubernetes 1.24+
- Helm 3.12+
- 默认 `StorageClass`（用于挂载 `uploads`、`backup` 与内置 PostgreSQL 数据卷）
- Ingress Controller（如 `ingress-nginx` 或 Traefik）并配置 HTTPS（iOS/iPadOS 在线安装应用强制要求 HTTPS）

## 使用 Helm 安装

### 方式一：OCI Registry（推荐）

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

### 方式二：传统 Helm 仓库

```bash
helm repo add zealot https://tryzealot.github.io/helm-charts
helm repo update
helm install zealot zealot/zealot \
  --namespace zealot \
  --create-namespace \
  --set zealot.domain=zealot.example.com
```

## 使用外部 PostgreSQL

Chart 默认内置一个轻量级 PostgreSQL 18 `StatefulSet`（`postgresql.enabled: true`）。如需接入外部或托管 PostgreSQL，请创建 `values.yaml`：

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

随后通过 `-f values.yaml` 安装或升级：

```bash
helm upgrade --install zealot oci://ghcr.io/tryzealot/charts/zealot \
  --namespace zealot \
  --create-namespace \
  -f values.yaml
```

## Zealot Pro 配置

如需启用 Zealot Pro，配置 `pro.license`（或通过 `existingSecret` 引用包含 `ZEALOT_PRO_LICENSE` 的已有 Secret）；若使用多组织子域名路由，同时配置通配符域名与 TLS：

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

## 手工 YAML 清单（备选参考）

如果不使用 Helm，也可以直接用 `helm template` 渲染出完整 YAML 清单后再按需调整：

```bash
helm template zealot oci://ghcr.io/tryzealot/charts/zealot --namespace zealot > zealot.yaml
```

<details>
<summary>旧版手工 YAML 示例（仅社区版基础配置）</summary>

### 10-zealot-namespace.yml

```yaml title="10-zealot-namespace.yml"
apiVersion: v1
kind: Namespace
metadata:
  name: zealot
```

### 20-zealot-secrets.yml

`data` 中的所有值都需要经过 base64 编码，具体变量说明请参考[环境变量](/docs/self-hosted/configuration/environment-variables)。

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
