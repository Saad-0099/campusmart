import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are static by default. Only the parts inside <Suspense> that need fresh data are dynamic.
  cacheComponents: true,
  partialPrefetching: true,
  // Our cache rule for public data, in seconds: refresh after 60, never use data older than 1 hour
  cacheLife: {
    catalogue: { stale: 60, revalidate: 60, expire: 3600 },
  },
  // Our loading.tsx files are shared by the pages of a section, so skip the per-page advice in development
  experimental: {
    instantInsights: { validationLevel: "manual-warning" },
    serverActions: { bodySizeLimit: "4.5mb" }, // product images can be 4 MB
  },
  images: {
    // next/image may load pictures only from our own online storage
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  async redirects() {
    return [
      // Redirect: the address changed, so the browser must learn the new one
      { source: "/shop/:id", destination: "/products/:id", permanent: true },
      { source: "/old-help/:path*", destination: "/help/:path*", permanent: false },
    ];
  },
  async rewrites() {
    // Rewrite: shows the vendor page, but the short address stays in the address bar
    return [{ source: "/s/:slug", destination: "/vendors/:slug" }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
