import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  // 응답 헤더에서 프레임워크 정보(X-Powered-By)를 숨깁니다.
  poweredByHeader: false,

  // 'use cache' + cacheLife/cacheTag 기반 데이터 캐싱 (PRD §6.4, §8.2)
  cacheComponents: true,
  cacheLife: {
    // 견적서 전용 프로필 (PRD 흐름 C). revalidate가 지나면 첫 요청은 이전 값을 받고 백그라운드 갱신,
    // expire가 지나면 새 값을 기다려 받으므로 수정 반영은 최대 5분이다.
    quote: {
      stale: 60,
      revalidate: 60,
      expire: 60 * 5,
    },
  },

  // PDF Route Handler가 런타임에 fs로 읽는 폰트(P3-1)와 로고(P0-4)를 서버리스 함수 번들에 포함한다.
  outputFileTracingIncludes: {
    "/q/*/pdf": ["./src/assets/fonts/**/*", "./public/brand/**/*"],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
      },
      {
        // 견적서 페이지·PDF: 토큰이 Referer로 새거나 검색엔진에 색인되지 않게 합니다 (FR-06, §4 보안)
        source: "/q/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
});
