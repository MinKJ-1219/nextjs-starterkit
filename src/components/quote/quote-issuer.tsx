import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";

/** 공급자(견적서 발행자) 정보. `siteConfig.issuer` 단일 소스를 읽습니다 (FR-10). */
export function QuoteIssuer() {
  const issuer = siteConfig.issuer;

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>공급자</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-muted-foreground">상호</dt>
          <dd className="font-medium wrap-anywhere break-keep">{issuer.companyName}</dd>
          <dt className="text-muted-foreground">대표자</dt>
          <dd>{issuer.representative}</dd>
          <dt className="text-muted-foreground">사업자등록번호</dt>
          <dd className="tabular-nums">{issuer.businessNumber}</dd>
          <dt className="text-muted-foreground">주소</dt>
          <dd className="wrap-anywhere break-keep">{issuer.address}</dd>
          <dt className="text-muted-foreground">연락처</dt>
          <dd className="wrap-anywhere">
            <a
              href={`tel:${issuer.phone}`}
              className="underline-offset-4 hover:underline"
            >
              {issuer.phone}
            </a>
            {" · "}
            <a
              href={`mailto:${issuer.email}`}
              className="underline-offset-4 hover:underline"
            >
              {issuer.email}
            </a>
          </dd>
        </dl>
      </CardContent>
    </Card>
  );
}
