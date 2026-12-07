# 常见问题

## 为什么不能用 HTTP 部署

iOS 的下载依赖 SSL/TLS 证书，建议使用受信任的证书服务。如果你的服务不提供 iOS 或 macOS 安装，用 HTTP 部署也可以。免费证书可以考虑 [Let's Encrypt](https://letsencrypt.org/)。

## 自签名证书导致 iOS 应用无法安装

使用自签名证书时，每台 iOS 设备都必须先安装该证书才能下载并安装应用，维护成本很高。既然有免费证书服务，除非确实需要，否则不建议使用自签名证书。

## 负载均衡部署时下载链接从 HTTPS 变成 HTTP

负载均衡器在前端终止 HTTPS，后端仍使用 HTTP。把负载均衡器转发的协议头改成 `X-Forwarded-Proto: https`，服务会按这个请求头生成链接。

## 是否支持外部 PostgreSQL

支持。参数见[环境变量](/docs/self-hosted/configuration/environment-variables#postgres)。

## 是否支持 Kubernetes 部署

[支持 K8S 部署](/docs/self-hosted/deployment/kubernetes)，但不支持多副本扩容：应用上传使用容器内的本地存储，没有对接 Amazon S3 之类的对象存储。

## 应用有没有类似 FIR 或蒲公英的分享页

有两个可直接分享的地址：

**1 渠道详情页**

`https://YOUR_ZEALOT_URL/channels/SLUG`

其中 `SLUG` 是渠道的唯一标识。

**2 版本详情页**

`https://YOUR_ZEALOT_URL/channels/SLUG/releases/ID`

其中 `ID` 是版本编号；留空时会自动指向最新版本，因此可以直接分享：

`https://YOUR_ZEALOT_URL/channels/SLUG/releases`

## 运行一段时间后 CPU 或内存暴涨怎么办

有用户 [Cleam](https://github.com/Cleam) [反馈](https://github.com/tryzealot/zealot/issues/768#issuecomment-1161097162)：托管应用不多、上传频率也不高、硬件规格达标，服务仍出现 CPU 或内存暴涨并导致卡死。原因目前不明，可以通过限制资源缓解。Docker 部署时编辑 `docker-compose.yml`：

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
