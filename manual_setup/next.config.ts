import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // 상위 디렉터리에도 package-lock.json이 있어 워크스페이스 루트가
    // 잘못 추정되는 것을 방지하기 위해 이 프로젝트 자체를 루트로 고정한다.
    root: __dirname,
  },
};

export default nextConfig;
