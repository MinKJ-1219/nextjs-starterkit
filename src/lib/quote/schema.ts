import { z } from "zod";

/** 품목 최대 개수. Notion 페이지네이션(100건 단위)을 피하기 위한 MVP 제한 (PRD §6.4). */
export const MAX_QUOTE_ITEMS = 100;

/** 견적서 상태. Notion `상태`(Status) 속성의 네 값과 일치해야 합니다 (PRD §5.1). */
export const quoteStatusSchema = z.enum(["작성중", "발송", "승인", "만료"]);

/** 견적 품목 한 행. 금액은 앱에서 계산하므로 수량·단가만 받습니다 (PRD §5.2). */
export const quoteItemSchema = z.object({
  name: z.string().min(1),
  spec: z.string().optional(),
  quantity: z.number().int().nonnegative(),
  unitPrice: z.number().int().nonnegative(),
  order: z.number().optional(),
});

/** 웹·PDF가 공유하는 견적서 데이터. Notion 페이지 ID 등 내부 식별자는 포함하지 않습니다 (PRD §5.3). */
export const quoteSchema = z.object({
  title: z.string().min(1),
  quoteNumber: z.string().min(1),
  clientName: z.string().min(1),
  contactName: z.string().optional(),
  /** "YYYY-MM-DD" (시간 없음, Asia/Seoul 기준 날짜) */
  issuedAt: z.iso.date(),
  /** "YYYY-MM-DD" — 이 날짜 23:59:59(Asia/Seoul)까지 유효 */
  validUntil: z.iso.date(),
  status: quoteStatusSchema,
  note: z.string().optional(),
  items: z.array(quoteItemSchema).max(MAX_QUOTE_ITEMS),
});

export type QuoteStatus = z.infer<typeof quoteStatusSchema>;
export type QuoteItem = z.infer<typeof quoteItemSchema>;
export type Quote = z.infer<typeof quoteSchema>;
