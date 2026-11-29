import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // next/image로 TMDB 포스터를 최적화하려면 외부 도메인을 허용해야 해요.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
    ],
  },
};

export default nextConfig;
