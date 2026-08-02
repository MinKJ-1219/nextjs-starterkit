"use client";

import { RefreshCwIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { logger } from "@/lib/logger";

type HelloResponse = {
  message: string;
  timestamp: string;
};

/** `/api/hello`를 호출해 응답을 반환합니다. 실패 시 예외를 던져 React Query가 에러 상태로 처리하게 합니다. */
async function fetchHello(): Promise<HelloResponse> {
  const res = await fetch("/api/hello");
  if (!res.ok) {
    throw new Error(`요청 실패: ${res.status}`);
  }
  return res.json();
}

/** TanStack Query로 서버 상태를 페칭·캐싱·리페칭하는 데모 페이지. */
export default function QueryDemoPage() {
  const { data, isPending, isError, error, isFetching, refetch } = useQuery({
    queryKey: ["hello"],
    queryFn: fetchHello,
  });

  if (isError) {
    logger.error("query-demo fetch failed", error);
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>TanStack Query 데모</CardTitle>
          <CardDescription>
            useQuery로 /api/hello를 호출합니다. React Query Devtools에서 쿼리 상태도
            확인해 보세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isPending ? (
            <>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </>
          ) : isError ? (
            <p className="text-destructive text-sm">
              데이터를 불러오지 못했습니다: {error.message}
            </p>
          ) : (
            <>
              <p className="text-sm">{data.message}</p>
              <p className="text-muted-foreground text-xs">
                받은 시각: {new Date(data.timestamp).toLocaleTimeString("ko-KR")}
              </p>
            </>
          )}
        </CardContent>
        <CardFooter>
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCwIcon className={isFetching ? "animate-spin" : undefined} />
            다시 불러오기
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
