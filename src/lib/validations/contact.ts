import * as z from "zod";

/**
 * 폼 데모(`/form-demo`)에서 사용하는 문의 폼 검증 스키마.
 * react-hook-form의 zodResolver와 함께 사용합니다.
 */
export const contactFormSchema = z.object({
  name: z
    .string()
    .min(2, "이름은 2자 이상 입력해 주세요.")
    .max(50, "이름은 50자를 넘을 수 없습니다."),
  email: z.email("올바른 이메일 주소를 입력해 주세요."),
  category: z.enum(["general", "bug", "feature"], {
    error: "문의 유형을 선택해 주세요.",
  }),
  message: z
    .string()
    .min(10, "메시지는 10자 이상 입력해 주세요.")
    .max(500, "메시지는 500자를 넘을 수 없습니다."),
});

/** 문의 폼의 입력값 타입. 스키마와 항상 동기화됩니다. */
export type ContactFormValues = z.infer<typeof contactFormSchema>;
