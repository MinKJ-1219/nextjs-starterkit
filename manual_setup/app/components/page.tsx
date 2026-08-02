import { BellIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** 스타터킷에 포함된 shadcn/ui 컴포넌트를 섹션별로 모아 보여주는 쇼케이스 페이지. */
export default function ComponentsPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-12 px-4 py-16">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">컴포넌트</h1>
        <p className="text-muted-foreground mt-2">
          이 스타터킷에 설치된 shadcn/ui 컴포넌트 모음입니다.
        </p>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">버튼</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Tooltip>
            <TooltipTrigger render={<Button size="icon" variant="outline" />}>
              <BellIcon />
            </TooltipTrigger>
            <TooltipContent>알림</TooltipContent>
          </Tooltip>
        </div>
      </section>

      <Separator />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">폼</h2>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">이름</FieldLabel>
            <Input id="name" placeholder="홍길동" />
          </Field>
          <Field>
            <FieldLabel htmlFor="role">역할</FieldLabel>
            <Select defaultValue="developer">
              <SelectTrigger id="role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="developer">개발자</SelectItem>
                <SelectItem value="designer">디자이너</SelectItem>
                <SelectItem value="pm">기획자</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="message">메시지</FieldLabel>
            <Textarea id="message" placeholder="내용을 입력하세요" />
            <FieldDescription>최대 500자까지 입력할 수 있습니다.</FieldDescription>
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="agree" />
            <FieldLabel htmlFor="agree" className="font-normal">
              알림 수신에 동의합니다
            </FieldLabel>
          </Field>
        </FieldGroup>
      </section>

      <Separator />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">오버레이</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>
              다이얼로그 열기
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>변경 사항을 저장할까요?</DialogTitle>
                <DialogDescription>
                  저장하지 않으면 입력한 내용이 사라집니다.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>취소</DialogClose>
                <Button>저장</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </section>

      <Separator />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">데이터 표시</h2>

        <div className="flex flex-wrap items-center gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>

        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src="https://github.com/vercel.png" alt="Vercel" />
            <AvatarFallback>V</AvatarFallback>
          </Avatar>
          <Skeleton className="h-10 w-40" />
        </div>

        <Tabs defaultValue="account">
          <TabsList>
            <TabsTrigger value="account">계정</TabsTrigger>
            <TabsTrigger value="security">보안</TabsTrigger>
          </TabsList>
          <TabsContent value="account">
            <Card>
              <CardHeader>
                <CardTitle>계정 정보</CardTitle>
                <CardDescription>프로필과 기본 설정을 관리합니다.</CardDescription>
              </CardHeader>
              <CardContent className="text-muted-foreground text-sm">
                여기에 계정 관련 폼을 배치할 수 있습니다.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>보안 설정</CardTitle>
                <CardDescription>비밀번호와 2단계 인증을 관리합니다.</CardDescription>
              </CardHeader>
              <CardContent className="text-muted-foreground text-sm">
                여기에 보안 관련 폼을 배치할 수 있습니다.
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
