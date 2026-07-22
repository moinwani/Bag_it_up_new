import type { NextConfig } from "next";

const remotePatterns: { protocol: "https"; hostname: string }[] = [
  { protocol: "https", hostname: "images.unsplash.com" },
];

// Allow next/image to optimize uploaded product/banner images served from the
// Cloudflare R2 public bucket. Hostname is read from the same env the app uses
// to build image URLs, so it stays in sync.
if (process.env.R2_PUBLIC_URL) {
  try {
    remotePatterns.push({ protocol: "https", hostname: new URL(process.env.R2_PUBLIC_URL).hostname });
  } catch {}
}

const nextConfig: NextConfig = {
  images: { remotePatterns },
};

export default nextConfig;
