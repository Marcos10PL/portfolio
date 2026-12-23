import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Production only (dev needs eval). Inline stays allowed for Next and boot.ts: a nonce forces dynamic rendering
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.*"],
  poweredByHeader: false,
  // WebP, not AVIF: AVIF smears the small UI text in the screenshots
  images: { formats: ["image/webp"] },
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
      },
      { key: "X-Frame-Options", value: "DENY" },
    ];
    if (process.env.NODE_ENV === "production") {
      headers.push({
        key: "Content-Security-Policy",
        value: contentSecurityPolicy,
      });
    }
    return [{ source: "/:path*", headers }];
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
