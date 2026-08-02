"use client";

import { BellIcon, DownloadIcon, TrashIcon } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** 설치된 shadcn/ui 핵심 컴포넌트를 한 화면에서 확인하는 쇼케이스 페이지. */
export default function ComponentsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-16">
      <div className="mb-10 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">컴포넌트 쇼케이스</h1>
        <p className="text-muted-foreground">
          이 프로젝트에 미리 설치된 shadcn/ui 컴포넌트들입니다. 필요 없는 항목은
          <code className="bg-muted mx-1 rounded px-1.5 py-0.5 text-sm">
            src/components/ui
          </code>
          에서 지우고, 새 컴포넌트는{" "}
          <code className="bg-muted rounded px-1.5 py-0.5 text-sm">
            npx shadcn@latest add [컴포넌트명]
          </code>
          로 추가하세요.
        </p>
      </div>

      <Tabs defaultValue="inputs">
        <TabsList>
          <TabsTrigger value="inputs">입력</TabsTrigger>
          <TabsTrigger value="feedback">피드백</TabsTrigger>
          <TabsTrigger value="overlay">오버레이</TabsTrigger>
          <TabsTrigger value="display">표시</TabsTrigger>
        </TabsList>

        <TabsContent value="inputs" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>버튼 & 입력 필드</CardTitle>
              <CardDescription>
                Button 변형, Input, Textarea, Label을 확인합니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap gap-2">
                <Button>Default</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="link">Link</Button>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="showcase-email">이메일</FieldLabel>
                  <Input id="showcase-email" type="email" placeholder="you@example.com" />
                </Field>
                <Field>
                  <Label htmlFor="showcase-name">이름</Label>
                  <Input id="showcase-name" placeholder="홍길동" />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="showcase-message">메시지</FieldLabel>
                <Textarea id="showcase-message" placeholder="내용을 입력하세요." />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="feedback" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>토스트 & 배지</CardTitle>
              <CardDescription>sonner 토스트와 Badge 변형입니다.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => toast.success("성공적으로 처리되었습니다.")}>
                  성공 토스트
                </Button>
                <Button
                  variant="outline"
                  onClick={() => toast.error("문제가 발생했습니다.")}
                >
                  에러 토스트
                </Button>
                <Button
                  variant="ghost"
                  onClick={() =>
                    toast("알림", {
                      description: "새 이벤트가 도착했습니다.",
                      icon: <BellIcon />,
                    })
                  }
                >
                  일반 토스트
                </Button>
              </div>

              <Separator />

              <div className="flex flex-wrap items-center gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="destructive">Destructive</Badge>
              </div>

              <Separator />

              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-sm">Skeleton 로딩 상태</span>
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overlay" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Dialog & Dropdown & Tooltip</CardTitle>
              <CardDescription>오버레이 계열 컴포넌트입니다.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Dialog>
                <DialogTrigger render={<Button variant="outline" />}>
                  다이얼로그 열기
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>정말 진행하시겠어요?</DialogTitle>
                    <DialogDescription>
                      이 작업은 되돌릴 수 없습니다. 계속하기 전에 다시 확인해 주세요.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter showCloseButton>
                    <Button variant="destructive">
                      <TrashIcon />
                      삭제
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" />}>
                  드롭다운 메뉴
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>
                    <DownloadIcon className="mr-1" />
                    내보내기
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive">
                    <TrashIcon className="mr-1" />
                    삭제
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Tooltip>
                <TooltipTrigger render={<Button variant="ghost" />}>
                  마우스를 올려보세요
                </TooltipTrigger>
                <TooltipContent>
                  lucide-react 아이콘과 함께 사용할 수 있습니다.
                </TooltipContent>
              </Tooltip>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="display" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Avatar & Card</CardTitle>
              <CardDescription>표시용 컴포넌트입니다.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
              <Avatar>
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
              <Avatar size="lg">
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <Avatar size="sm">
                <AvatarFallback>SK</AvatarFallback>
              </Avatar>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
