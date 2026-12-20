import { FileSearchIcon } from "lucide-react";

/**
 * 견적서 전용 404. 없는 토큰·형식이 틀린 토큰·비공개 상태가 모두 이 화면을 공유하므로,
 * 견적서 존재 여부를 짐작할 수 있는 문구를 넣지 않습니다 (FR-01, FR-02).
 */
export default function QuoteNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <FileSearchIcon className="text-muted-foreground size-10" aria-hidden />
      <h1 className="text-2xl font-semibold">견적서를 찾을 수 없습니다</h1>
      <p className="text-muted-foreground">링크를 다시 확인해 주세요.</p>
    </div>
  );
}
