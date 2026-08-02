import { Skeleton } from "@/components/ui/skeleton";

/** api-demo 페이지가 서버 데이터를 조회하는 동안 보여주는 스트리밍 로딩 UI. */
export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-16">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80" />
      </div>
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
  );
}
