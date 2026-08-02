"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { logger } from "@/lib/logger";
import { contactFormSchema, type ContactFormValues } from "@/lib/validations/contact";

const categoryOptions = [
  { value: "general", label: "일반 문의" },
  { value: "bug", label: "버그 제보" },
  { value: "feature", label: "기능 제안" },
] as const;

/**
 * react-hook-form + zod로 검증하는 문의 폼 데모.
 * 제출 성공 시 sonner 토스트로 입력값을 보여줍니다.
 */
export default function FormDemoPage() {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      category: "general",
      message: "",
    },
  });

  function onSubmit(values: ContactFormValues) {
    logger.info("contact form submitted", values);
    toast.success("문의가 접수되었습니다.", {
      description: `${values.name}님, 확인 후 회신 드리겠습니다.`,
    });
    form.reset();
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>문의하기</CardTitle>
          <CardDescription>
            react-hook-form과 zod로 검증되는 폼 예제입니다. 빈 값으로 제출해 에러 메시지를
            확인해 보세요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form id="contact-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="contact-name">이름</FieldLabel>
                    <Input
                      {...field}
                      id="contact-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="홍길동"
                      autoComplete="name"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="contact-email">이메일</FieldLabel>
                    <Input
                      {...field}
                      id="contact-email"
                      type="email"
                      aria-invalid={fieldState.invalid}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="category"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="contact-category">문의 유형</FieldLabel>
                    <Select
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger
                        id="contact-category"
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue placeholder="유형을 선택하세요" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="message"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="contact-message">메시지</FieldLabel>
                    <Textarea
                      {...field}
                      id="contact-message"
                      aria-invalid={fieldState.invalid}
                      placeholder="문의 내용을 10자 이상 입력해 주세요."
                      rows={4}
                    />
                    <FieldDescription>
                      최대 500자까지 입력할 수 있습니다.
                    </FieldDescription>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button type="button" variant="outline" onClick={() => form.reset()}>
              초기화
            </Button>
            <Button type="submit" form="contact-form">
              제출하기
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
