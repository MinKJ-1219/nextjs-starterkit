import { DownloadIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DownloadButtonProps = {
  token: string;
  className?: string;
};

/**
 * PDF 다운로드 링크 버튼. `<a href download>`라서 상태가 없으므로 Server Component로 둡니다.
 * PDF는 Route Handler가 `Content-Disposition: attachment`로 응답합니다 (FR-04).
 */
export function DownloadButton({ token, className }: DownloadButtonProps) {
  return (
    <Button
      nativeButton={false}
      render={<a href={`/q/${token}/pdf`} download />}
      size="lg"
      className={cn("px-4", className)}
    >
      <DownloadIcon data-icon="inline-start" aria-hidden />
      PDF 다운로드
    </Button>
  );
}

/** 모바일(md 미만) 하단 고정 다운로드 바. 본문에는 이 높이만큼 하단 여백(pb-24)을 둡니다 (FR-08). */
export function MobileDownloadBar({ token }: { token: string }) {
  return (
    <div className="bg-background/95 fixed inset-x-0 bottom-0 z-10 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden print:hidden">
      <DownloadButton token={token} className="w-full" />
    </div>
  );
}
