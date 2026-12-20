import "server-only";
import type { PageObjectResponse } from "@notionhq/client";

import { toSeoulDate } from "@/lib/quote/status";

/**
 * Notion 속성 이름 상수 — PRD §5와 1:1로 일치해야 합니다.
 * 속성 이름을 바꾸면 이 파일, `src/lib/quote/schema.ts`, PRD §5를 함께 수정하세요.
 */
export const QUOTE_PROPS = {
  title: "제목",
  quoteNumber: "견적번호",
  clientName: "클라이언트",
  contactName: "담당자",
  issuedAt: "발행일",
  validUntil: "유효기간",
  status: "상태",
  shareToken: "공유 토큰",
  items: "품목",
  note: "비고",
} as const;

/** `견적 품목` DB 속성 이름 상수 (PRD §5.2). */
export const ITEM_PROPS = {
  name: "품목명",
  quote: "견적서",
  spec: "규격",
  quantity: "수량",
  unitPrice: "단가",
  order: "순서",
} as const;

type PageProperty = PageObjectResponse["properties"][string] | undefined;

/** Title·Rich text 속성의 텍스트 조각을 이어 붙입니다. 비어 있으면 undefined. */
function readText(prop: PageProperty): string | undefined {
  if (!prop) return undefined;
  const parts =
    prop.type === "title" ? prop.title : prop.type === "rich_text" ? prop.rich_text : [];
  const text = parts
    .map((part) => part.plain_text)
    .join("")
    .trim();
  return text === "" ? undefined : text;
}

/**
 * Date 속성의 시작일을 Asia/Seoul 기준 "YYYY-MM-DD"로 읽습니다.
 * 시간이 포함된 값(예: UTC로 정규화된 "2026-11-14T15:30:00.000+00:00")은 서울 날짜로 바꿔 하루 밀리지 않게 합니다.
 */
function readDate(prop: PageProperty): string | undefined {
  if (prop?.type !== "date" || !prop.date) return undefined;
  const { start } = prop.date;
  if (!start.includes("T")) return start;
  const time = Date.parse(start);
  return Number.isNaN(time) ? start : toSeoulDate(new Date(time));
}

/** Number 속성. 비어 있으면 undefined. */
function readNumber(prop: PageProperty): number | undefined {
  if (prop?.type !== "number") return undefined;
  return prop.number ?? undefined;
}

/** Status 속성의 옵션 이름. */
function readStatus(prop: PageProperty): string | undefined {
  if (prop?.type !== "status") return undefined;
  return prop.status?.name;
}

/** 견적서 페이지의 `공유 토큰` 값. 조회 결과를 요청 토큰과 다시 비교할 때 씁니다. */
export function readShareToken(page: PageObjectResponse): string | undefined {
  return readText(page.properties[QUOTE_PROPS.shareToken]);
}

/**
 * 견적서 페이지를 평평한 객체로 변환합니다 (검증 전 값).
 * 누락 값은 undefined로 남겨 zod가 필드명과 함께 실패를 보고하게 합니다. Notion 페이지 ID는 포함하지 않습니다.
 */
export function mapQuotePage(page: PageObjectResponse) {
  const props = page.properties;
  return {
    title: readText(props[QUOTE_PROPS.title]),
    quoteNumber: readText(props[QUOTE_PROPS.quoteNumber]),
    clientName: readText(props[QUOTE_PROPS.clientName]),
    contactName: readText(props[QUOTE_PROPS.contactName]),
    issuedAt: readDate(props[QUOTE_PROPS.issuedAt]),
    validUntil: readDate(props[QUOTE_PROPS.validUntil]),
    status: readStatus(props[QUOTE_PROPS.status]),
    note: readText(props[QUOTE_PROPS.note]),
  };
}

/** 품목 페이지를 평평한 객체로 변환합니다 (검증 전 값). */
export function mapItemPage(page: PageObjectResponse) {
  const props = page.properties;
  return {
    name: readText(props[ITEM_PROPS.name]),
    spec: readText(props[ITEM_PROPS.spec]),
    quantity: readNumber(props[ITEM_PROPS.quantity]),
    unitPrice: readNumber(props[ITEM_PROPS.unitPrice]),
    order: readNumber(props[ITEM_PROPS.order]),
  };
}
