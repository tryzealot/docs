---
sidebar_label: Pro License
---

# Pro License Configuration

Zealot Pro unlocks multi-organization isolation, faster native app package analysis on Linux, priority support, and upcoming Pro features on your self-hosted Zealot instance.

## 1. Obtain Your License Token

After completing checkout on the [Pricing](/pricing) page:

- Your **License Token** is displayed immediately on the checkout confirmation page.
- A confirmation email is also sent to your purchase inbox with a direct link to view your License Token, subscription status, and order history on the [License & Orders](/claim) page (valid for 30 days).

## 2. Configure `ZEALOT_PRO_LICENSE`

Set the `ZEALOT_PRO_LICENSE` environment variable in your deployment and restart Zealot.

### Docker Compose

```yaml
services:
  zealot:
    image: ghcr.io/tryzealot/zealot:latest
    environment:
      ZEALOT_PRO_LICENSE: "your_license_token_here"
```

### `.env` File

```bash
ZEALOT_PRO_LICENSE=your_license_token_here
```

Restart the service to apply the change:

```bash
docker compose up -d
```

## 3. Activation, Instance Binding, and Automatic Refresh

- **Automatic activation**: On first boot with `ZEALOT_PRO_LICENSE`, Zealot verifies the signed License Token and binds it to your instance automatically.
- **Single-instance binding**: Each Pro License Token binds to one active Zealot instance at a time. By default, the instance identity is derived deterministically from `SECRET_KEY_BASE`, so routine container upgrades and recreations keep the same identity.
- **Offline lease & background refresh**: Once activated, Zealot caches a short-lived signed lease locally and refreshes it automatically in the background (default daily schedule). Brief network outages will not interrupt Pro features.

## 4. Optional Environment Variables

Most deployments only need `ZEALOT_PRO_LICENSE`. You can optionally fine-tune Pro license behavior with:

| Variable                    | Description                                                                                                                                                                                        | Default                                 |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `ZEALOT_PRO_LICENSE`        | Signed License Token from checkout or your purchase confirmation email.                                                                                                                         | Required for Pro                        |
| `ZEALOT_PRO_INSTANCE_NAME`  | Human-readable name for this deployment (for example, `prod-ap-northeast`).                                                                                                                     | —                                       |
| `ZEALOT_PRO_SUB_GRACE_DAYS` | Number of grace days after subscription expiration before Pro features fall back to Community behavior.                                                                                         | `14`                                    |
| `ZEALOT_PRO_REFRESH_CRON`   | Cron expression for automatic background lease refresh.                                                                                                                                         | `0 3 * * *`                             |

## 5. Server Migration & Expiration

### Migrating to a New Server

If you migrate Zealot to a new server with a different `SECRET_KEY_BASE`, activation on the second instance will be rejected until the previous binding is cleared. Contact [support](/contact) from your purchase email to unbind the old deployment and receive a fresh License Token.

### Subscription Expiration & Downgrade

If a Pro subscription expires, Zealot continues operating normally during the 14-day grace period. After the grace period ends, Pro-only features gracefully fall back to Community Plan behavior without deleting your existing apps, releases, or user data.
