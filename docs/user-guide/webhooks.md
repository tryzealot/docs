# Webhooks

## When this applies

Configure a webhook when an upload, download or changelog update needs to reach an external service. Zealot sends a JSON POST request to the target URL. The body can be the default event summary or a service-specific payload for Slack, Discord, Lark (Feishu), DingTalk or WeCom. See [Slack](/docs/next/user-guide/webhooks/slack), [Discord](/docs/next/user-guide/webhooks/discord), [Feishu](/docs/next/user-guide/webhooks/feishu), [DingTalk](/docs/next/user-guide/webhooks/dingtalk) and [WeCom](/docs/next/user-guide/webhooks/wecom) for templates.

7.0 has three webhook surfaces:

| Surface | Location | What you can do |
| --- | --- | --- |
| Channel Webhooks card | Webhooks card on the channel overview (records live under `/channels/:id/web_hooks`), with `Enabled`, `Shared` and `New` tabs | Create; enable or disable shared hooks; test; delete hooks owned by the current channel |
| App Webhooks page (new in 7.0) | `/apps/:app_id/web_hooks`, in the app-context sidebar | Create, edit, delete and test; multi-select channels, limited to this app |
| Global admin page | Admin → Webhooks (`/admin/web_hooks`), see [Administration](/docs/next/user-guide/administrator/settings) | System Admin only: list, edit and delete; no create or test |

When the global admin page is empty, it tells you to create a webhook from inside an app channel.

Community Edition puts every app in one implicit `Default` organization. Management permission comes from an [application collaborator](/docs/next/user-guide/collaborators) grant, a System Admin, or — in `Pro` — an organization role. Multiple organizations and organization roles are `Pro`; see [Organizations and roles](/docs/next/user-guide/organizations). A signed-out visitor with guest mode enabled is treated as `guest` and is read-only. A System Admin has full access. The complete rules are in the [permission matrix](/docs/next/user-guide/administrator/permissions).

## Prerequisites

- The app exists and is not archived. Archived apps are read-only: create, update, delete and test are all refused. [Unarchive it](/docs/next/user-guide/apps/archive) before making changes.
- You hold an app `developer` grant or higher on the app, or you are a System Admin (or hold a Pro organization role).
- The receiving URL is reachable and accepts a POST with `Content-Type: application/json`.
- The global admin page is available only to System Admins and can only edit or delete existing hooks. Create hooks from an app or channel.

## Steps

1. Open the app from the sidebar and select the target channel in the [scheme and channel tree](/docs/next/user-guide/apps/schemes-channels). The Webhooks card on the channel overview has `Enabled`, `Shared` and `New` tabs; you can also open `Webhooks` in the app sidebar to reach `/apps/:app_id/web_hooks`. Create and edit actions open modal forms over the current page, and saving updates the list automatically.
2. Fill in the fields in `New` or `New Webhook` (see below). The channel form fixes the current channel; the app form lets you select several channels, with at least one required.
3. After saving, `Enabled` on the channel card lists hooks for the current channel and `Shared` lists hooks shared from other channels. The app page lists every hook in the app. A System Admin can review and edit all hooks on the global admin page.
4. To verify a hook, choose one of the three event names from the inline test dropdown. The test is enqueued immediately and uses the channel's latest real release; when the channel has no release, it uses an example release named `Example App`, version `1.0.0`, build `5`. The test does not require the matching event flag to be enabled. An app test uses the hook's first attached channel; a channel test uses the current channel.
5. To stop notifications, edit or delete the hook on the app page. On the channel card you can delete a hook owned by the current channel, or disable and re-enable a shared hook. None of these write actions are allowed on an archived app.

## Fields

| Field | Meaning |
| --- | --- |
| `URL` | Address that receives the notification; required |
| `Body` | Custom JSON object template; when empty, the default payload is sent |
| `Enabled channels` | Channels that can trigger this hook; the app form allows multiple selections, at least one is required |
| `upload_events` | Fires after a build is uploaded and parsed successfully |
| `download_events` | Fires when a package is actually downloaded; opening the version page or passing a password check does not fire it |
| `changelog_events` | Changelog event; there is no production trigger in 7.0, it is only testable |

## Events

| Event | Fires when |
| --- | --- |
| `upload_events` | A build is uploaded and parsed successfully |
| `download_events` | A package is actually downloaded, including an older release; viewing the detail page or entering a password does not count |
| `changelog_events` | Semantically a changelog update; in 7.0 only the test button sends it, there is no production trigger |

:::note
You can enable and test `changelog_events` on its own, but do not rely on it for automated notifications.
:::

## Default payload

When `Body` is empty, Zealot generates this JSON object directly:

```ruby
{
  event: @event,
  username: @username,
  email: @email,
  title: @title,
  name: @app_name,
  app_name: @app_name,
  device_type: @device_type,
  release_type: @release_type,
  release_version: @release_version,
  build_version: @build_version,
  size: @file_size,
  branch: @branch,
  source: @source,
  changelog: @changelog,
  release_url: @release_url,
  install_url: @install_url,
  icon_url: @icon_url,
  qrcode_url: @qrcode_url,
  ci_url: @ci_url,
  uploaded_at: @uploaded_at
}
```

Example output:

```json
{
  "event": "upload_events",
  "username": "foobar",
  "email": "foobar@example.com",
  "title": "Zealot uploaded version 1.0.0",
  "name": "Zealot sample iOS adhoc build",
  "app_name": "Zealot sample iOS adhoc build",
  "device_type": "iOS",
  "release_type": "adhoc",
  "release_version": "1.0.0",
  "build_version": "1",
  "size": "30 MB",
  "branch": "develop",
  "source": "API",
  "changelog": "- Add feature A\n- Fix issue B\n- Release v1.0.0",
  "release_url": "https://zealot.example.com/apps/x3gd/100",
  "install_url": "https://zealot.example.com/api/apps/download/12354",
  "icon_url": "https://zealot.example.com/api/apps/icon.png",
  "qrcode_url": "https://zealot.example.com/api/apps/354/qrcode",
  "ci_url": "https://github.com/tryzealot/zealot/actions/runs/some-id",
  "uploaded_at": "2019-12-30 11:33:00"
}
```

## Custom payload

A custom `Body` must be a valid JSON object. Use `@key` or `{{key}}` to insert a variable. Values are JSON-escaped before insertion, and the rendered text must still parse as a JSON object. Available keys:

```text
event username email title name app_name device_type release_version build_version file_size changelog release_url install_url icon_url qrcode_url uploaded_at ci_url branch source release_type size
```

`name` and `app_name` both carry the app name; `size` and `file_size` both carry the file size. Templates do not run Ruby interpolation, ERB or conditional logic, and keys outside the allowlist are not replaced.

:::note
`@key` replaces every occurrence in the template. If a variable name is followed directly by another letter, use `{{key}}` to avoid ambiguity.
:::

## Delivery and failures

`WebHookService` finds the hooks enabled for the event and enqueues `AppWebHookJob` on the `webhook` queue. The job POSTs JSON with `Content-Type: application/json`. A non-2xx response raises `Faraday::Error`; delivery is retried up to 3 times with exponential backoff. After the final failure, the user who triggered the action receives an in-app alert containing the URL and the error. A missing URL or release aborts the job with an in-app alert. For a guest download there is no user to notify, and `username` is `guest`.

## Expected result

The target service receives a JSON notification for the event, the channel card's `Enabled` and `Shared` tabs reflect the current channel's state, and a System Admin can see every hook on the global admin page.
