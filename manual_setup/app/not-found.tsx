import Link from "next/link";
import { CompassIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** App Router 전역 404 페이지. 알 수 없는 경로 접근 시 렌더링됩니다. */
export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <CompassIcon className="text-muted-foreground size-10" />
      <h1 className="text-2xl font-semibold">페이지를 찾을 수 없습니다</h1>
      <p className="text-muted-foreground">
        요청하신 주소가 존재하지 않거나 이동되었을 수 있습니다.
      </p>
      <Link href="/" className={cn(buttonVariants())}>
        홈으로 돌아가기
      </Link>
    </div>
  );
}
