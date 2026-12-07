# FAQ

## Why can't I deploy over HTTP

iOS downloads depend on SSL/TLS certificates, so use a trusted certificate service. If your service does not need to install iOS or macOS apps, HTTP is workable. Free certificates from [Let's Encrypt](https://letsencrypt.org/) are a good option.

## iOS apps will not install with a self-signed certificate

With a self-signed certificate, every iOS device must install the certificate before it can download and install an app. That is expensive to maintain across a test fleet. Unless you have a specific reason, use a trusted certificate instead.

## Downloads switch from HTTPS to HTTP behind a load balancer

A load balancer commonly terminates HTTPS and forwards HTTP internally. Set the forwarded protocol header to `X-Forwarded-Proto: https` so the service generates HTTPS links.

## Is an external PostgreSQL supported

Yes. See [environment variables](/docs/self-hosted/configuration/environment-variables#postgres) for the parameters.

## Is Kubernetes deployment supported

[Kubernetes deployment is supported](/docs/self-hosted/deployment/kubernetes), but scaling out is not: uploads use local storage inside the container and are not backed by object storage such as Amazon S3.

## Is there a shareable app page like FIR or pgyer

There are two shareable addresses:

**1 Channel detail page**

`https://YOUR_ZEALOT_URL/channels/SLUG`

where `SLUG` is the channel's unique identifier.

**2 Build detail page**

`https://YOUR_ZEALOT_URL/channels/SLUG/releases/ID`

where `ID` is the build identifier. Leave `ID` empty to point at the latest build, so you can share:

`https://YOUR_ZEALOT_URL/channels/SLUG/releases`

## CPU or memory spikes after running for a while

User [Cleam](https://github.com/Cleam) [reported](https://github.com/tryzealot/zealot/issues/768#issuecomment-1161097162) CPU or memory spikes and server freezes even with few apps, infrequent uploads and adequate hardware. The cause is still unknown, but limiting resources is a workaround. For Docker, edit `docker-compose.yml`:

```diff
zealot:
  <<: *defaults
+  deploy:
+    resources:
+      limits:
+        cpus: 2.0
+        memory: 2G
+      reservations:
+        cpus: 0.5
+        memory: 256M
```
