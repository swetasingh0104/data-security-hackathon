import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { IncomingMessage, ServerResponse } from "http";
import { maskSensitiveData } from "./agent/utils/masker";

const app = express();

app.use(
  "/",
  createProxyMiddleware({
    target: "https://jsonplaceholder.typicode.com",
    changeOrigin: true,
    selfHandleResponse: true,
    onProxyRes(
      proxyRes: IncomingMessage,
      req: IncomingMessage,
      res: ServerResponse
    ) {
      let body = Buffer.from("");
      proxyRes.on("data", (chunk) => (body = Buffer.concat([body, chunk])));
      proxyRes.on("end", () => {
        const contentType = proxyRes.headers["content-type"] || "";
        if (contentType.includes("application/json")) {
          const data = JSON.parse(body.toString("utf8"));
          const masked = JSON.stringify(
            JSON.parse(maskSensitiveData(JSON.stringify(data)))
          );
          res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
          res.end(masked);
        } else {
          res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
          res.end(body);
        }
      });
    },
  })
);

app.listen(3001, () => {
  console.log("[Proxy] Listening on http://localhost:3001");
});
