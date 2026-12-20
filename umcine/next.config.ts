import type { NextConfig } from "next";

// 10주차: Vercel은 HTTPS라서 EC2의 HTTP API를 브라우저에서 바로 부르면 혼합 콘텐츠로 막혀요.
// 브라우저는 같은 도메인의 /backend/* 로 요청하고, Vercel 서버가 EC2로 대신 넘겨줘요.
const backendUrl = process.env.BACKEND_URL;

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
  async rewrites() {
    if (!backendUrl) return [];
    return [
      {
        source: "/backend/:path*",
        destination: `${backendUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
