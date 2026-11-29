import type { NextConfig } from "next";

// create-next-app(16.4) 기본 설정을 가져오고, TMDB 이미지 서버를 허용 목록에 추가했어요.
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // next dev가 AGENTS.md를 만들지 않도록 꺼요.
  agentRules: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org", pathname: "/t/p/**" }],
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
