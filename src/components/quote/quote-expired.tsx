import { CalendarXIcon, MailIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/quote/format";
import type { Quote } from "@/lib/quote/schema";

/**
 * 만료 안내 화면 (FR-05). 견적번호·유효기간만 보여 주고 금액은 표시하지 않습니다.
 * 금액이 새지 않도록 `quote` 전체가 아니라 필요한 필드만 받습니다.
 */
export function QuoteExpired({
  quoteNumber,
  validUntil,
}: Pick<Quote, "quoteNumber" | "validUntil">) {
  const { companyName, phone, email } = siteConfig.issuer;
  const subject = encodeURIComponent(`견적서 재발행 요청 (No. ${quoteNumber})`);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 text-center">
          <CalendarXIcon className="text-muted-foreground size-10" aria-hidden />
          <h1 className="text-xl font-semibold">유효기간이 지난 견적서입니다</h1>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-left text-sm">
            <dt className="text-muted-foreground">견적번호</dt>
            <dd className="tabular-nums">{quoteNumber}</dd>
            <dt className="text-muted-foreground">유효기간</dt>
            <dd className="tabular-nums">{formatDate(validUntil)}까지</dd>
          </dl>
          <p className="text-muted-foreground text-sm break-keep">
            {companyName}에 재발행을 요청해 주세요.
            <br />
            <span className="tabular-nums">{phone}</span> · {email}
          </p>
          <Button
            nativeButton={false}
            render={<a href={`mailto:${email}?subject=${subject}`} />}
            size="lg"
            className="px-4"
          >
            <MailIcon data-icon="inline-start" aria-hidden />
            재발행 요청 메일 보내기
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
