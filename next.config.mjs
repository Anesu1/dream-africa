/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: import.meta.dirname,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
    // Next's server-side resize step (/_next/image) isn't used: it was unreliable here, and on
    // Cloudflare Workers it needs extra setup. The custom loader asks Sanity's and Unsplash's own
    // CDNs for the right width and a modern format instead, so the browser still fetches images
    // directly but no longer downloads full-size originals (the 48px logo was a 1080px JPEG).
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
  async redirects() {
    // /rentals moved to /car-rental-victoria-falls — permanent redirect so
    // existing indexing/backlinks transfer instead of hitting a dead page.
    return [
      { source: "/rentals", destination: "/car-rental-victoria-falls", permanent: true },
      { source: "/rentals/:vehicle", destination: "/car-rental-victoria-falls/:vehicle", permanent: true },
      // Land Cruiser 79 was removed from the fleet (replaced by the Quantum
      // Minibus), but the old vehicle page kept serving a stale cached
      // artifact instead of a 404 even after rebuilds that correctly
      // excluded it from generateStaticParams — an explicit redirect
      // intercepts the request at the routing layer, before Next.js would
      // otherwise reach for that stale cache entry.
      { source: "/car-rental-victoria-falls/land-cruiser-79", destination: "/car-rental-victoria-falls", permanent: true },
      { source: "/review", destination: "https://g.page/r/Cc4so9OdwapFEAI/review", permanent: false },
      { source: "/reviews", destination: "https://g.page/r/Cc4so9OdwapFEAI/review", permanent: false },
      { source: "/google-review", destination: "https://g.page/r/Cc4so9OdwapFEAI/review", permanent: false },
    ];
  },
};
export default nextConfig;
