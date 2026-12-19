---
sidebar_label: Pro License
---

# Pro License Configuration

Zealot Pro unlocks multi-organization isolation, faster native app package analysis on Linux, priority support, and upcoming Pro features on your self-hosted Zealot instance.

:::tip Where to try

Try Zealot Pro on the [hosted Pro demo](https://tryzealot.ews.im), or use the free self-hosted [Community Edition](/docs/next/self-hosted).

:::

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

### Supported Docker install and upgrade path

The supported commercial path is the official Docker image.

- **Fresh Community Edition**: set `ZEALOT_PRO_LICENSE` as above and start the container. On boot, Zealot installs the Pro gems, runs Pro migrations, and activates the license.
- **Existing Community Edition deployment**: upgrade the deployment to Zealot 7.0 first, then set `ZEALOT_PRO_LICENSE` and restart. Pro migrations backfill the default organization and memberships; existing apps, users, collaborators, and global roles are preserved.

Manual source installs are best-effort only and are not part of the commercial support promise.

If you use organization subdomains in Pro, the canonical `ZEALOT_DOMAIN` base host, real wildcard DNS/TLS, and a `Host`-preserving reverse proxy are prerequisites; see [Environment Variables](/docs/next/self-hosted/configuration/environment-variables) and [Organizations and roles](/docs/next/user-guide/organizations).

## 3. Activation and Automatic Renewal

- **Automatic activation**: On first boot, Zealot activates the License Token and binds it to this deployment.
- **One deployment per token**: A License Token can be active on one Zealot deployment at a time.
- **Automatic renewal**: After activation, Zealot renews the license in the background. Short network interruptions do not affect Pro features.

You do not need to configure anything else for normal use.

## 4. Subscription Expiry and Downgrade

Entitlement follows the Paddle Subscription status of your License Token:

- **`trialing` or `active`**: Pro is entitled and all Pro features remain available.
- **`canceled` or `paused`**: Entitlement is lost. The deployment downgrades to Community behavior on the next successful daily license refresh, which takes up to 24 hours while the server is online. If the server stays offline, Pro features remain available at most until the current 14-day Lease snapshot expires; the deployment downgrades when that snapshot expires.
- **`past_due`**: Entitlement is kept until the billing period end plus 14 days, leaving time to fix the failed payment.

After a downgrade, Zealot falls back to Community behavior:

- Only the default organization is shown. Other organizations are hidden, not deleted; an existing non-default slug or subdomain returns 404 (System Admin keeps cross-organization access).
- Pro-only actions, such as creating an organization, are unavailable. Organization memberships and roles are ignored and authorization falls back to the normalized global role.
- Your apps, releases, users, organizations, memberships, and other data remain intact.
- Re-activation restores organizations, routing, and roles without a migration.

### Operator opt-out

To disable Pro deliberately, remove `ZEALOT_PRO_LICENSE` and restart Zealot. The environment variable is authoritative: Pro is disabled even if a cached lease remains on disk, and all existing data is retained. Re-adding a valid License Token and restarting restores Pro (and the same bound lease when it is still valid).

Install-time Pro components such as the native package parser remain active until the container is recreated or reinstalled without a valid license.

## 5. Renewal

Renew the subscription from the [License & Orders](/claim) page or the link in your purchase email. After the payment succeeds, Pro features return automatically; you do not need a new License Token or a new activation.

If Pro does not return within a day, restart the Zealot service. If it still does not return, contact [support](/contact) with your purchase email.

## 6. Moving to a New Server

A License Token is tied to one deployment. If you move Zealot to a new server or change the deployment identity, the new deployment is rejected until the old binding is cleared.

Contact [support](/contact) from your purchase email to unbind the old deployment and receive a fresh License Token. The old deployment stops using Pro at its next license check.

## 7. Troubleshooting

| Symptom | What to do |
| --- | --- |
| Pro stopped working after a payment failure | Check the subscription status on the [License & Orders](/claim) page. Pro resumes after the payment succeeds. |
| Pro did not return after renewal | Restart the Zealot service. If it still does not return, contact support. |
| Pro stopped working after moving servers | The License Token is still bound to the old deployment. Contact support to unbind it and get a new token. |
| Two deployments share one token | Only one deployment can use a token at a time. Request a separate token for each deployment. |
