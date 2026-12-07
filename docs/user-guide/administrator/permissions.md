---
sidebar_label: "Permissions"
---

# Permission matrix

## When this applies

Use this table to check who can perform a specific action. The "effective role" is not a fixed account label: it is resolved as described in [Organizations and roles](/docs/next/user-guide/organizations) and elevated by any [application collaborator](/docs/next/user-guide/collaborators) grant.

## Roles

| Effective role | Meaning |
| --- | --- |
| Guest | Signed out; read-only when guest mode is enabled |
| `member` | View apps and builds, download and install |
| `developer` | Create apps, schemes and channels; upload builds and debug files |
| `admin` | Manage apps, collaborators, webhooks and in-organization settings |
| `owner` | `Pro` organization owner, or the creator of an app |
| System admin | Global administrator with every permission |

## Actions

| Action | Guest | `member` | `developer` | `admin` / `owner` | System admin |
| --- | --- | --- | --- | --- | --- |
| View the dashboard | When enabled | ✓ | ✓ | ✓ | ✓ |
| View apps and builds | When enabled | Own apps | ✓ | ✓ | ✓ |
| Download and install | When enabled | Own apps | ✓ | ✓ | ✓ |
| Create apps, schemes and channels | ✕ | ✕ | ✓ | ✓ | ✓ |
| Upload builds and debug files | ✕ | ✕ | ✓ | ✓ | ✓ |
| Archive and unarchive apps | ✕ | ✕ | ✕ | ✓ | ✓ |
| Manage app collaborators | ✕ | ✕ | ✕ | ✓ | ✓ |
| Manage app and channel webhooks | ✕ | ✕ | ✓ | ✓ | ✓ |
| View debug files | When enabled | Own apps | ✓ | ✓ | ✓ |
| View teardowns | When enabled | ✓ | ✓ | ✓ | ✓ |
| Manage users, settings and backups | ✕ | ✕ | ✕ | ✕ | ✓ |
| View system information and logs | ✕ | ✕ | ✕ | ✕ | ✓ |

"Own apps" means the action is allowed only for an app you have been granted access to.

## Application collaborators

A collaborator grant elevates one app only: a `member` can become a `developer` or `admin` on that app without gaining access to any other. See [Application collaborators](/docs/next/user-guide/collaborators).

:::note
An archived app is read-only. Uploads and webhook changes are refused even when the role would otherwise allow them.
:::
