---
sidebar_label: "Step by step"
---

# Docker deployment guide

This is a handy guide to deploying with Docker, as well as a breakdown of the [on-premise deployment guide](/docs/self-hosted/deployment/docker).

## Versions

- Stable version - 6.2.2/latest - `ghcr.io/tryzealot/zealot:latest`
- Nightly version - develop - `ghcr.io/tryzealot/zealot:nightly` - Based on branch `develop` builds per commit.

## Registry

- Docker Container Registry: https://hub.docker.com/r/tryzealot/zealot/
- Github Container Registry: https://github.com/tryzealot/zealot/pkgs/container/zealot (**Recommended**)

## Step by Step

### Install Docker

Follows [official tutorial](https://get.docker.com/) to install docker.

### Install Docker-Compose

Follows [official tutorial](https://docs.docker.com/compose/install/) to install docker-compose.

### Configure .env file

Download a sample [config.env](https://github.com/tryzealot/zealot-docker/blob/master/config.env) file and customize it on your own.

### Configure site domain

The secondary verification will remind again if it is not configured

### Configure SSL certificate

Provides three ways to do this, even if the last one generates the https protocol header:

- Using Let's Encrypt SSL
- Using Self-signed SSL
- Using non-SSL with Zealot service (needs gateway or reverse proxy to manage SSL）

### Generate docker-compose.yml

The configuration file will generate at least three services, using the first two certificates will add an additional service.

- `zealot-zealot`: Use reverse-generation gateway services to deliver core Web and API services
- `zealot-postgres`: Database service
- `zealot-web`: Provides a reverse proxy gateway service for (services and certificates), optional.

### Create docker volumes for persistent storage

Persistent storage Data:

- `zealot-uploads`: Uploaded app file with extracted icon, uploaded debugging files.
- `zealot-backup`: backup files.
- `zealot-postgres`: Core database data.

### Pull images

The first time you use it, you will initialize the database,
load the sample application data and set up the administrator account,
which is required for subsequent zealot updates.

```bash
docker-compose pull
```

### Initialize or upgrade the database

The first container start initializes the database, loads the sample application data and creates the administrator account. Later releases apply pending migrations on the same start, so pulling the new image and restarting the container is the upgrade; no separate command is needed.

Upgrading from a release where `developer` was a global role? The first start of 7.0 converts those accounts into per-app `developer` grants. Preview the change with `docker-compose exec zealot bin/rails zealot:permissions:backfill DRY_RUN=1`, or skip it by setting `ZEALOT_LEGACY_DEVELOPER_BACKFILL=off` before the first start. Without the conversion those accounts stay read-only members, and `zealot:permissions:check` fails while any legacy developer remains.

### Launch docker-compose

Manual execution is required to run the service for security periods and user-defined operations:

```bash
docker-compose up -d
```

## Advanced

### Custom volumes

You have two t

There are two ways to customize the path: (Assuming that the custom path is `/data/zealot`)

#### 1. Create custom docker volume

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

#### 2. Change volumes part of docker-compose file

Open `docker-compose.yml` file and find `volumes:`:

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

## Complete example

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
    - ./log:/app/log                        # Optional: persisting log files.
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
    # Port mapping can be enabled without the need for reverse proxy,
    # mutually exclusive with the web reverse proxy service below.
    ports:
      - "80:80"
  # Optional: Use a reverse proxy to host SSL certificates and services.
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

# There are three methods of persistence:
volumes:
  # 1. docker compose inside volumes
  - zealot-uploads
  - zealot-backup
  - zealot-postgres

  # 2. docker compose external volumes
  zealot-uploads:
    external: true
  zealot-backup:
    external: true
  zealot-postgres:
    external: true

  # 3. mount local path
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

:::note PostgreSQL version
New installations use PostgreSQL 18 and store the database in a version-scoped directory. Existing deployments keep the PostgreSQL version they were installed with; upgrading an existing database requires a separate data migration.
:::


## Upgrading PostgreSQL on an existing deployment

New installations use PostgreSQL 18. An existing deployment keeps the version it was installed with. `./deploy` never changes a database image on its own: a major version changes the on-disk format, so the image change must be paired with a data migration.

The procedure below leaves the original data directory in place so you can roll back. Run it on a staging deployment first. It assumes the default credentials from `config.env` (`postgres` / `zealot` / `ze@l0t`) and the `zealot-postgres` named volume; replace them if you changed them.

1. Take a logical dump from the running database. `pg_dump` reads a consistent snapshot, so the app can stay up for this step.

```bash
docker compose exec -T postgres pg_dump -U postgres -Fc zealot > zealot-db.dump
```

2. Start a temporary PostgreSQL 18 container on the same volume, using a version-scoped data directory and a separate host port. The old data directory stays at `/var/lib/postgresql/data`; the new cluster is created alongside it.

```bash
docker run -d --name zealot-postgres-migrate \
  -v zealot-postgres:/var/lib/postgresql/data \
  -e PGDATA=/var/lib/postgresql/data/18 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=ze@l0t \
  -e POSTGRES_DB=zealot \
  -p 127.0.0.1:5433:5432 \
  postgres:18-alpine

# Wait until the new cluster is ready
docker exec zealot-postgres-migrate pg_isready -U postgres
```

3. Restore the dump into the new cluster.

```bash
docker exec -i zealot-postgres-migrate \
  pg_restore --no-owner -U postgres -d zealot < zealot-db.dump
```

4. Stop the stack, point the compose file at the new version, and recreate the containers:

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

5. Remove the temporary container and the local dump when you are satisfied with the result.

```bash
docker rm -f zealot-postgres-migrate
rm zealot-db.dump
```

To roll back, put the previous `image` and mount path back in `docker-compose.yml` and recreate the containers. The PostgreSQL 14 data directory was never removed.

:::note
`./deploy` preserves the PostgreSQL version already recorded in an existing `docker-compose.yml`, so it will keep your edited version on later runs.
:::
