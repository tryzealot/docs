# Changelog

## Unreleased

:::tip

The following list of changes is the list that has not yet been released, code change history: [Unreleased]

:::

#### Security

- `Web/API` Locking a user now immediately invalidates that user's personal access tokens for REST and GraphQL requests.
- `Web` The one-time personal access token reveal is no longer restored from browser history after leaving the Developer page.

#### Added

- `Web/API` Added Personal Access Tokens for developer accounts: create multiple tokens with optional descriptions, choose scopes and expiration, regenerate or revoke each token individually, and view only masked token prefixes. In Zealot Pro, tokens can also be restricted to selected apps.
- `Web` Account settings are now split into dedicated Profile, Appearance, Security, and Developer pages with an Account sidebar.
- `Web` Added an Admin Console overview at `/admin` with platform totals, runtime details, and management shortcuts, plus a dedicated Admin sidebar and account-menu entry.

#### Fixed

- `Web` Fixed HTML form sign-in returning `422 InvalidAuthenticityToken` when CSRF protection is enabled by running CSRF verification before tenant callbacks.
- `Web` Fixed locking, unlocking, or updating a user on the Admin user edit page replacing the entire edit view with a table row.
- `Web` Fixed outgoing email links continuing to use the previous host/port after updating `site_domain` in Admin Settings without restarting the server.
- `Web` Fixed app activity scheme and channel filters so selecting a channel preserves the selected scheme, narrows channel options to that scheme, and omits the redundant scheme prefix when a scheme is selected.
- `Web` Fixed empty Account Security form submissions bypassing password validation.

## 7.0.0 (2026-12-26)

Full [commit changes][7.0.0].

#### Security

- `CVE-2026-85396` (High) Fixed a Zip-Slip path traversal in app-binary parsing that could write files outside the temporary directory and lead to remote code execution. Patched by upgrading the package parser to `app-info` 3.4.1. Thanks to [hackchang](https://github.com/hackchang).
- `CVE-2026-144268` (High) Fixed missing authorization in the collaborators API that let an authenticated user add themselves as an app admin.
- `CVE-2026-144269` (Medium) Fixed missing authorization in the releases API.
- `CVE-2026-144270` (Medium) Fixed an incorrect authorization check in the scheme API that exposed the channel keys of apps the caller does not belong to.
- `CVE-2026-144271` (Medium) Fixed an incorrect authorization check in the apps API that let a member create apps they were not allowed to create.
- `API` Enforced fail-closed authorization (`verify_authorized`, `show?`, and pre-save checks) across apps, schemes, channels, releases, collaborators, and debug files.
- `API` GraphQL queries now require a valid Bearer token, enforce Pundit authorization with tenant context, and remove dead field-level authorization hooks.
- `API` Fixed a download endpoint password bypass.
- `API` Debug-file existence lookups (`GET /api/debug_files/exists/binary` and `GET /api/debug_files/exists/uuid`) now require `channel_key`, are scoped to the channel's app, and return the standard serialized debug-file payload instead of raw internal columns.
- `Web` Enabled CSRF protection (`protect_from_forgery`) by default across browser controllers, leaving explicit opt-outs only for non-browser endpoints (`/graphql` and `POST /udid/retrieve`).
- `Web` Made ownership keys immutable after creation (`Collaborator`, `Channel`, `Scheme`, `Release`, and `DebugFile`), preventing cross-app collaborator reassignment and cross-scheme channel moves.
- `Web` Hardened the UDID enrollment module: `GET /udid/:udid` renders only stateless query parameters for non-admin visitors without querying `Device` or `AppleTeam` data, and `POST /udid/:udid/register` now requires System Admin authorization.
- `Web` Enforced authorization on teardown creation and prevented checksum-matched uploads from overwriting an existing record's owner or app.
- `Web` Moved readonly and demo-mode sensitive setting editability checks into the `Setting` model and policy so `PATCH /admin/settings/:id` cannot bypass them.
- `Web` Stopped treating a channel password as an access grant on channel `/versions`, `/branches`, and `/release_types` views.
- `Web` Sanitized Markdown changelog rendering to prevent stored XSS on release pages.
- `Webhook` Prevented a template RCE by replacing inline `jb` rendering with a safe payload builder and validator.

#### Added

- `Web/API` Added pluggable organization architecture. Community Edition runs a single implicit default organization, while Zealot Pro adds multi-organization workspaces with organization roles (`member`, `developer`, `admin`, `owner`) layered on top of per-app collaborators.
- `Web` New interface: app-aware multi-level sidebar, automatic breadcrumbs, light/dark theme settings, responsive mobile tables, app activity quick filters, and localized confirmation dialogs.
- `Web` Added Japanese (`ja`) localization.
- `Web/API` Added Android APK signature scheme v2/v3 verification.
- `Web` Added macOS teardown metadata, grouped debug files by platform, and streamed teardown metadata updates in real time.
- `Web/API` Added app scope filters (all, active, archived) to the apps list.
- `Web` Added web hook retry and failure notifications.
- `API` Added the `X-Accel-Buffering` response header to inhibit downstream proxy buffering.
- `Docker` Migrated to s6-overlay v3 with native s6-rc supervision and restored server and worker service logs.
- `Docker` Caddy now protects storage paths and injects `X-Accel-Mapping` for sendfile-accelerated downloads.
- `Docker` Backups gained concurrency control, live monitoring, and faster queries.

#### Fixed

- `Web` Fixed release changelogs rendering as plain text instead of Markdown.
- `Web` Preserved compatibility with legacy Ruby-hash webhook templates (`{ event: @event }`) and backslashes in webhook payloads, and rolled back channel assignments when webhook validation fails.
- `Web` Fixed admin service-restart and SMTP-verification requests to send CSRF tokens, restricted sample device/Apple key seeding to demo mode, and updated UDID visibility classes from Bootstrap `d-none` to Tailwind `hidden`.
- `Web` Fixed the macOS teardown page card locals and the signed-in teardown index.
- `API` Fixed a debug file download crash and made debug file upload asynchronous.
- `Docker` Fixed the multi-database schema backup.
- `Docker` Fixed s6-rc oneshot script execution and the user-bundles deprecation.

#### Changed

- `Permissions` Legacy global `developer` accounts are converted into per-app `developer` grants on the first start of 7.0; preview the conversion with `zealot:permissions:backfill DRY_RUN=1` or skip it with `ZEALOT_LEGACY_DEVELOPER_BACKFILL=off`.
- `API` Breaking: CI and crash-symbolication callers using `GET /api/debug_files/exists/binary` or `GET /api/debug_files/exists/uuid` must now pass `channel_key`.
- `Web` Web hooks now go through a `WebHookService` facade.
- `API` Release uploads now run through a single `ReleaseUploadService` parse context.
- `Development` Ruby upgraded to 4.0 and Rails upgraded to 8.1.
- `Development` Migrated the frontend to Vite, Tailwind CSS, and daisyUI; removed the legacy AdminLTE stylesheets and unused JavaScript.
- `Development` Removed the built-in database analytics page.
- `Development` Built Docker images from musl native gems for Alpine.

---

Looking for `6.x` or earlier release notes? See the [6.x Changelog](/docs/6/user-guide/changelog).

[Unreleased]: https://github.com/tryzealot/zealot/compare/7.0.0...HEAD
[7.0.0]: https://github.com/tryzealot/zealot/compare/6.2.2...7.0.0
