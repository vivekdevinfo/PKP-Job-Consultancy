import type { NextConfig } from "next";

// The browser only ever talks to this origin; /api is proxied to Spring Boot,
// so the session cookie stays first-party and no CORS is needed.
const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8080";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// STATIC_EXPORT=1 builds plain HTML/JS into dist-static/ for the dev-only "local" API profile,
// which serves the site itself so a machine without Node.js can run the platform.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = staticExport ? {
  output: "export",
  distDir: "dist-static",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
} : {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  output: "standalone",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
