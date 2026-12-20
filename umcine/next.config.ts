import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 상위 폴더(UMC-11th)에도 pnpm-lock.yaml이 있어서 Next.js가 루트를 잘못 잡아요.
  // 이 프로젝트 폴더를 루트로 지정해요.
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
