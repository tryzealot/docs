# API

Access Zealot apps, debug files, users and other resources via API. All endpoints can be accessed with the authentication, but some of them are accessible publicly without authentication.

There are two versions of the API: `REST API` and `GraphQL`.

## REST 

The current version of the API is `1.x`. It is the recommended way to interact with Zealot. Version 1 does not requires clinets to pass the `v1` version to path of url.

Open [API docs](/api/v1).

### Authentication

Create a Personal Access Token under **Account → Developer** and select the **REST API** scope. Send it in the `Authorization` header:

```text
Authorization: Bearer YOUR_TOKEN
```

The legacy `token` query parameter is still accepted for compatibility, but the header is recommended. Read requests require `api:read`; write requests require `api:write`. Revoked or expired tokens, and tokens belonging to locked users, are rejected with `401`.

> example: `curl -H "Authorization: Bearer YOUR_TOKEN" https://YOUR_ZEALOT_URL/api/users/me`

## GraphQL

GraphGL API is being developed gradually for a long long long long time.
