---
sidebar_label: "Permissions"
---

# Permission matrix

## When this applies

Use the tables below to check who can perform a specific action. The "effective role" is not a fixed account label: it is resolved as described in [Organizations and roles](/docs/user-guide/organizations) and can be elevated on one app by an [application collaborator](/docs/user-guide/collaborators) grant.

## Roles

Community Edition has two assignable global roles:

| Global role | Meaning |
| --- | --- |
| System Admin (`admin`) | Install-level administrator. Manages users, settings, backups and webhooks under `/admin`, can manage every app, and is protected by the last-admin rule. |
| `member` | Normal account. Can open any app in the default workspace read-only and download and install from it; the Apps list and dashboard are scoped to collaborator apps. Creates apps when **Members can create apps** is enabled, becoming that app's owner. |
| Guest | Unauthenticated visitor when guest mode is enabled. Read-only, and only for the pages guest mode exposes. |

A stored legacy `developer` value is not assignable: it is shown and authorized as `member`.

Application collaborators are the per-app write mechanism. A grant adds a role on one app:

| App collaborator role | Meaning |
| --- | --- |
| `member` | View and download this app only. |
| `developer` | Create and manage schemes and channels, upload builds and debug files, and manage this app's webhooks. |
| `admin` | Manage this app's settings, collaborators, ownership and archive state. |
| Owner flag | Set on the creator or a transferred owner; carries the same app management rights as `admin`. |

Grants are additive: one person can hold different roles on different apps, and an app grant can raise a member on one app without changing the global role. Outside collaborators are supported.

Pro organization roles (`member`, `developer`, `admin`, `owner`) are added on top of this model. They are Pro-only, and a Pro organization `member` remains read-only. Community Edition has no organization table and no organization role records.

Developer capability is an account-wide qualification for the Developer settings page and Personal Access Tokens. A user has it when they are a System Admin, have an app `developer`/`admin` or owner grant on any non-deleted app (archived apps still count), or — with Pro multi-organization licensed — hold an organization `developer`/`admin`/`owner` role. All other app, organization, or global `member` roles, the legacy global `developer` value, pending invitations, and **Members can create apps** alone do not grant it. A Pro license downgrade removes the organization-role contribution, but app collaborator grants and System Admin still qualify.

## Actions

| Action | Guest | `member` (global) | App `developer` grant | App `admin` / owner grant | System Admin |
| --- | --- | --- | --- | --- | --- |
| View the dashboard | When enabled | ✓ | ✓ | ✓ | ✓ |
| View apps and builds | When enabled | ✓ | ✓ | ✓ | ✓ |
| Download and install | When enabled | ✓ | ✓ | ✓ | ✓ |
| Create apps | ✕ | When **Members can create apps** is on | When **Members can create apps** is on | When **Members can create apps** is on | ✓ |
| Create schemes and channels | ✕ | ✕ | ✓ | ✓ | ✓ |
| Upload builds and debug files | ✕ | ✕ | ✓ | ✓ | ✓ |
| Archive and unarchive apps | ✕ | ✕ | ✕ | ✓ | ✓ |
| Manage app collaborators | ✕ | ✕ | ✕ | ✓ | ✓ |
| Manage app and channel webhooks | ✕ | ✕ | ✓ | ✓ | ✓ |
| View debug files | When enabled | Own apps | ✓ | ✓ | ✓ |
| View teardowns | When enabled | ✓ | ✓ | ✓ | ✓ |
| Open Developer settings and manage personal access tokens | ✕ | ✕ | ✓ | ✓ | ✓ |
| Manage users, settings and backups | ✕ | ✕ | ✕ | ✕ | ✓ |
| View system information and logs | ✕ | ✕ | ✕ | ✕ | ✓ |

API and GraphQL requests follow the same permission matrix, but every request must authenticate with a valid Personal Access Token whose owner still has Developer capability, and the token's scopes (plus any Pro organization/app restrictions) must allow the target. Losing Developer capability immediately and permanently invalidates all of that user's existing tokens, including Legacy Tokens; regaining the role does not revive them. Without Developer capability, `/users/developer` and token management endpoints return `404`, and the Account sidebar has no Developer link.

A signed-in member can open any app in the default workspace by direct link. The Apps list and dashboard are scoped to apps they collaborate on, and debug files remain collaboration-scoped. An app `developer` collaborator is a global member, so the **Members can create apps** setting applies to them too. A Pro organization `developer`, `admin` or `owner` can also create apps in that organization, independent of the member setting.

:::note
An archived app is read-only. Uploads and webhook changes are refused even when the role would otherwise allow them.
:::
