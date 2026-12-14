import path from "path";

const isDev = process.env.NODE_ENV !== "production";

// Same intent as Aura's Helmet config: CSP, no framing, no MIME sniffing, strict referrer, HSTS in production.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'" + (isDev ? " ws: wss:" : ""),
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

/** @type {import("next").NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.resolve("."),
  poweredByHeader: false,
  // The round "N" dev-tools button only appears while developing; hidden because it covers the phone menu. Build errors still show.
  devIndicators: false,
  // Dev only: lets phones on the laptop's hotspot (192.168.137.x) or the same Wi-Fi open the dev site
  allowedDevOrigins: ["192.168.137.1", "192.168.*.*"],
  // Photos are shrunk before upload, so the resizing service isn't needed and strangers can't use up its monthly allowance
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/(admin|account)/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
