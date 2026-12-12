---
sidebar_label: "详细步骤"
---

# Docker 手把手部署文档

这是一篇手把手来指导使用 Docker 部署文档，同时也是解释[Docker 部署 Zealot 指南](/docs/self-hosted/deployment/docker)的分解

## 版本列表

- 稳定版本 - 6.2.2/latest - `ghcr.io/tryzealot/zealot:latest`
- 测试版本 - develop - `ghcr.io/tryzealot/zealot:nightly` - 基于 develop 分支每次提交构建的版本

## 镜像仓库

> Docker hub [取消了免费组织计划](https://web.docker.com/rs/790-SSB-375/images/privatereposfaq.pdf)，不再同步更新推送。

- Docker Container Registry: https://hub.docker.com/r/tryzealot/zealot/
- Github Container Registry: https://github.com/tryzealot/zealot/pkgs/container/zealot (**推荐**)

## 步骤解析

### 安装 Docker

按照[官方教程](https://get.docker.com/)安装

### 安装 Docker-Compose

按照[官方教程](https://docs.docker.com/compose/install/)安装

### 生成 .env 配置文件

从预先 `config.env` 配置文件复制一份部署使用的配置文件

### 配置域名

二次校验如果没有配置会再提醒

### 配置证书

部署脚本提供三种方式，就算使用最后一种生成的也是 https 的协议头

- 使用 Let's Encrypt 证书
- 使用自签名证书
- 纯 Zealot 服务（需反代网关或负载均衡生成 SSL 证书）

### 生成 docker-compose.yml

配置文件会生成至少三个服务（service），使用上面前两个证书方式会额外增加一个服务：

- `zealot-zealot`: 核心 Web 和 API 服务
- `zealot-postgres`: 数据库和缓存服务
- `zealot-web`: 提供（服务和证书）反代的网关服务，非必需

### 创建持久化存储的 docker volumes

存储持久化数据

- `zealot-uploads`: 上传应用和解析后的应用图标、上传的调试文件
- `zealot-backup`: 备份计划生成备份文件
- `zealot-postgres`: 数据库数据

### 拉取（更新）镜像

第一次使用会自动从容器镜像服务网站下载镜像，后续是更新操作，通常只会更新 zealot 镜像。其他几个依赖服务镜像都是固定版本号

```bash
docker-compose pull
```

### 初始化或升级数据库

首次启动会自动初始化数据库、加载范例应用数据并创建管理员账号。后续版本升级也会在启动时执行待处理的数据库迁移，所以拉取新镜像后重启容器即可完成升级，无需单独执行命令。

如果旧版本里 `developer` 还是全局角色，7.0 首次启动会把这些账号转换成应用级的 `developer` 授权。可用 `docker-compose exec zealot bin/rails zealot:permissions:backfill DRY_RUN=1` 预览，或在首次启动前设置 `ZEALOT_LEGACY_DEVELOPER_BACKFILL=off` 跳过。不做转换时这些账号会按 `member` 保持只读，`zealot:permissions:check` 在仍有遗留账号时返回失败。

### 运行 docker-compose

为了安全期间和用户的自定义操作需要手动执行来运行服务:

```bash
docker-compose up -d
```

## 高级配置

### 自定义 volume 路径

自定义路径有两种方法: (假设自定义的路径是 `/data/zealot`)

#### 1. 创建 volume 自定义路径

```sh
docker volume create --name zealot-uploads \
  --opt type=none \
  --opt o=bind \
  --opt device=/data/zealot/zealot-uploads

docker volume create --name zealot-backup \
  --opt type=none \
  --opt o=bind \
  --opt device=/data/zealot/zealot-backup

docker volume create --name zealot-postgres \
  --opt type=none \
  --opt o=bind \
  --opt device=/data/zealot/postgres
```

#### 2. 修改 docker-compose 的 volumes 部分

打开 `docker-compose.yml` 拉到最底部找到 `volumes:` 开头的部分，修改为如下内容：

```yaml
volumes:
  zealot-uploads:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /data/zealot/uploads

  zealot-backup:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /data/zealot/backup

  zealot-postgres:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /data/zealot/postgres
```

## 完整范例

```yaml
version: "3.8"

x-restart-policy: &restart_policy
  restart: unless-stopped

x-defaults: &defaults
  <<: *restart_policy
  image: ghcr.io/tryzealot/zealot:nightly
  depends_on:
    - postgres
  env_file: .env
  volumes:
    - zealot-uploads:/app/public/uploads
    - zealot-backup:/app/public/backup
    - ./log:/app/log                        # 持久化日志文件，可选
  healthcheck:
    test: ["CMD-SHELL", "wget -q --spider --proxy=off localhost/health || exit 1"]

services:
  postgres:
    <<: *restart_policy
    image: postgres:18-alpine
    volumes:
      - zealot-postgres:/var/lib/postgresql/data
    environment:
      PGDATA: /var/lib/postgresql/data/18
      POSTGRES_PASSWORD: ze@l0t
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
  zealot:
    <<: *defaults
    # 无需反代可开启端口映射，与下面 web 反代服务互斥
    ports:
      - "80:80"
  # 可选：使用反代托管 SSL 证书和服务
  web:
    image: caddy:2-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./caddy/etc/caddy/Caddyfile:/etc/caddy/Caddyfile:ro
      - ./caddy/etc/caddy/certs:/etc/caddy/certs:ro
    env_file: .env
    environment:
      ACME_AGREE: "true"


# 持久化有三种方式：
volumes:
  # 1. docker compose 内部自动生成 volumes
  - zealot-uploads
  - zealot-backup
  - zealot-postgres

  # 2. docker compose 外部创建的 volumes
  zealot-uploads:
    external: true
  zealot-backup:
    external: true
  zealot-postgres:
    external: true

  # 3. 挂载自定义本地路径
  zealot-uploads:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /tmp/zealot/uploads
  zealot-backup:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /tmp/zealot/backup
  zealot-postgres:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /tmp/postgres
```

:::note PostgreSQL 版本
新安装使用 PostgreSQL 18，数据库存放在按版本划分的目录中。已有部署保留安装时的 PostgreSQL 版本；升级已有数据库需要单独做数据迁移。
:::


## 已有部署升级 PostgreSQL

新安装使用 PostgreSQL 18，已有部署保留安装时的版本。`./deploy` 不会自行更换数据库镜像：大版本会改变数据目录格式，换镜像必须和数据迁移一起做。

下面的流程保留原始数据目录，便于回滚。请先在一个 staging 部署上演练。示例使用 `config.env` 的默认账号（`postgres` / `zealot` / `ze@l0t`）和 `zealot-postgres` 命名卷；如果改过这些值，请自行替换。

1. 从运行中的数据库做逻辑备份。`pg_dump` 读的是一致性快照，这一步应用可以继续运行。

```bash
docker compose exec -T postgres pg_dump -U postgres -Fc zealot > zealot-db.dump
```

2. 用同一个卷启动一个临时的 PostgreSQL 18 容器，数据目录按版本放到 `/data/18`，并换一个宿主机端口。旧数据仍在 `/var/lib/postgresql/data`，新集群会建在它旁边。

```bash
docker run -d --name zealot-postgres-migrate \
  -v zealot-postgres:/var/lib/postgresql/data \
  -e PGDATA=/var/lib/postgresql/data/18 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=ze@l0t \
  -e POSTGRES_DB=zealot \
  -p 127.0.0.1:5433:5432 \
  postgres:18-alpine

# 等待新集群就绪
docker exec zealot-postgres-migrate pg_isready -U postgres
```

3. 把备份恢复到新集群。

```bash
docker exec -i zealot-postgres-migrate \
  pg_restore --no-owner -U postgres -d zealot < zealot-db.dump
```

4. 停服，把 compose 里的数据库版本和挂载路径改好，再重建容器：

```yaml
services:
  postgres:
    image: postgres:18-alpine
    volumes:
      - zealot-postgres:/var/lib/postgresql/data
    environment:
      PGDATA: /var/lib/postgresql/data/18
```

```bash
docker compose down
docker compose up -d
```

5. 确认无误后删除临时容器和本地备份文件。

```bash
docker rm -f zealot-postgres-migrate
rm zealot-db.dump
```

如需回滚，把 `docker-compose.yml` 里的 `image` 和挂载路径改回原值并重建容器即可。PostgreSQL 14 的数据目录从未被删除。

:::note
`./deploy` 会保留已有 `docker-compose.yml` 中记录的 PostgreSQL 版本，因此后续运行不会覆盖你改好的版本号。
:::
