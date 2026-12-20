/**
 * 사이트 전역 설정의 단일 소스.
 * 루트 메타데이터, 헤더·푸터, 견적서 웹 화면과 PDF가 이 값을 함께 참조합니다.
 */
export const siteConfig = {
  name: "견적서 뷰어",
  description:
    "Notion에 작성한 견적서를 링크 하나로 공유하고, 클라이언트가 웹에서 확인·PDF로 내려받을 수 있는 서비스.",
  /**
   * 공급자(견적서 발행자) 정보 — 웹 화면과 PDF에 동일하게 표시됩니다 (PRD FR-10, FR-13).
   * TODO: 실제 사업자 정보로 교체할 것.
   */
  issuer: {
    companyName: "상호명",
    representative: "대표자명",
    businessNumber: "000-00-00000",
    address: "사업장 주소",
    phone: "010-0000-0000",
    email: "hello@example.com",
    bankAccount: "은행명 000-000000-00-000 (예금주)",
    /**
     * public/ 기준 정적 로고 경로(예: "/brand/logo.png"). Notion 파일 URL은 1시간 뒤 만료되므로 사용하지 않습니다.
     * null이면 웹·PDF에서 로고 영역을 생략합니다. TODO(P0-4): 로고 파일 추가 후 경로 지정.
     */
    logoPath: null as string | null,
  },
} as const;

/** 공급자 정보 타입. 웹·PDF 컴포넌트의 props 타입으로 사용합니다. */
export type Issuer = (typeof siteConfig)["issuer"];
