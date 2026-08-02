import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HelloButton } from "./hello-button";

/** 인위적인 지연을 두어 서버 렌더링 스트리밍을 시연하는 데이터 조회 함수. */
async function getServerGreeting() {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return {
    message: "서버 컴포넌트에서 직접 조회한 데이터입니다.",
    generatedAt: new Date().toLocaleTimeString("ko-KR"),
  };
}

/**
 * 데이터 페칭 패턴 예제 페이지.
 * 1) Server Component에서 직접 비동기 조회 → app/api-demo/loading.tsx로 스트리밍
 * 2) 클라이언트 버튼으로 /api/hello Route Handler 호출
 */
export default async function ApiDemoPage() {
  const greeting = await getServerGreeting();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-16">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">API 데모</h1>
        <p className="text-muted-foreground mt-2">
          Server Component 데이터 페칭과 Route Handler 호출 두 가지 패턴을 보여줍니다.
        </p>
      </div>

      <Card>
        <CardHeader>
          <Badge variant="secondary">Server Component</Badge>
          <CardTitle>{greeting.message}</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          생성 시각: {greeting.generatedAt}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Badge variant="secondary">Route Handler</Badge>
          <CardTitle>/api/hello 호출하기</CardTitle>
        </CardHeader>
        <CardContent>
          <HelloButton />
        </CardContent>
      </Card>
    </div>
  );
}
