/**
 * 공유 토큰 발급 스크립트 (PRD FR-09, §6.6 · ROADMAP P1-9).
 *
 * `상태 = 발송`이고 `공유 토큰`이 비어 있는 견적서에 22자 무작위 토큰을 저장하고 공유 URL을 출력한다.
 * - 이미 토큰이 있는 견적서는 건드리지 않는다. 링크를 재발급하려면 Notion에서 토큰을 지운 뒤 다시 실행한다.
 * - 로컬 전용. 배포된 앱에는 Notion 쓰기 경로를 두지 않는다 (공개 앱에 쓰기 권한을 두지 않기 위해).
 *   그래서 이 스크립트에 쓰는 `.env.local`의 Notion 키에는 "콘텐츠 업데이트" 권한이 필요하지만,
 *   Vercel에 등록한 키는 읽기 전용이어도 된다.
 *
 * 실행: `npm run issue-tokens` (미리보기만: `npm run issue-tokens -- --dry-run`)
 * `NEXT_PUBLIC_SITE_URL`이 localhost면 발급을 멈춘다 (로컬 테스트는 `-- --allow-localhost`).
 * `--conditions=react-server`로 실행해 `server-only` 모듈(Notion 클라이언트·속성 상수)을 앱과 공유한다.
 */
import { randomBytes } from "node:crypto";
import { isFullPage, type PageObjectResponse } from "@notionhq/client";

import { getServerEnv } from "@/lib/env";
import { getDataSourceId, getNotionClient } from "@/lib/notion/client";
import { QUOTE_PROPS, readShareToken } from "@/lib/notion/mappers";
import { isValidShareToken } from "@/lib/quote/status";

/** 공유 토큰을 발급할 상태. 작성중·승인·만료 견적서에는 새 링크를 만들지 않는다. */
const ISSUABLE_STATUS = "발송";

/** 스크립트 출력. 로그가 아니라 사용자에게 보여 줄 결과이므로 logger 대신 표준 출력에 그대로 쓴다. */
function print(line = ""): void {
  process.stdout.write(`${line}\n`);
}

/** 오류 출력. 표준 에러에 쓴다. */
function printError(line: string): void {
  process.stderr.write(`${line}\n`);
}

/** 128비트 무작위 공유 토큰 (base64url 22자). 형식은 앱의 토큰 검사와 같아야 한다. */
function createShareToken(): string {
  const token = randomBytes(16).toString("base64url");
  if (!isValidShareToken(token)) throw new Error("생성한 토큰 형식이 올바르지 않습니다.");
  return token;
}

/** Title·Rich text 속성을 평문으로 읽는다 (출력용). */
function readPlainText(page: PageObjectResponse, name: string): string {
  const prop = page.properties[name];
  if (!prop) return "";
  const parts =
    prop.type === "title" ? prop.title : prop.type === "rich_text" ? prop.rich_text : [];
  return parts.map((part) => part.plain_text).join("");
}

/** 견적서를 사람이 알아볼 수 있게 표시한다: "Q-2026-0001 쇼핑몰 리뉴얼 견적" */
function describeQuote(page: PageObjectResponse): string {
  const quoteNumber = readPlainText(page, QUOTE_PROPS.quoteNumber) || "(견적번호 없음)";
  const title = readPlainText(page, QUOTE_PROPS.title) || "(제목 없음)";
  return `${quoteNumber} ${title}`;
}

/** 토큰 발급 대상(`발송` + 토큰 비어 있음)을 모두 조회한다. 100건 단위 페이지네이션을 따라간다. */
async function findIssuableQuotes(dataSourceId: string): Promise<PageObjectResponse[]> {
  const notion = getNotionClient();
  const pages: PageObjectResponse[] = [];
  let cursor: string | undefined;

  do {
    const result = await notion.dataSources.query({
      data_source_id: dataSourceId,
      filter: {
        and: [
          { property: QUOTE_PROPS.status, status: { equals: ISSUABLE_STATUS } },
          { property: QUOTE_PROPS.shareToken, rich_text: { is_empty: true } },
        ],
      },
      start_cursor: cursor,
      page_size: 100,
    });
    pages.push(...result.results.filter(isFullPage));
    cursor = result.has_more ? (result.next_cursor ?? undefined) : undefined;
  } while (cursor);

  // Notion 필터 결과에 기대지 않고, 기존 토큰이 있는 페이지는 한 번 더 걸러 절대 덮어쓰지 않는다.
  return pages.filter((page) => readShareToken(page) === undefined);
}

/** 공유 URL의 호스트가 로컬 주소인지 확인한다. 이런 URL을 클라이언트에게 보내면 열리지 않는다. */
function isLocalSiteUrl(siteUrl: string): boolean {
  const { hostname } = new URL(siteUrl);
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/**
 * 견적서 페이지의 `공유 토큰` 속성에 토큰을 저장하고, 저장된 값을 다시 읽어 확인한다.
 * 조회와 저장 사이에 누군가 토큰을 넣었을 수 있으므로 저장 직전에 한 번 더 비어 있는지 확인한다.
 */
async function saveShareToken(page: PageObjectResponse, token: string): Promise<void> {
  const latest = await getNotionClient().pages.retrieve({ page_id: page.id });
  if (!isFullPage(latest) || readShareToken(latest) !== undefined) {
    throw new Error("그사이 공유 토큰이 채워져 건너뜁니다.");
  }
  const updated = await getNotionClient().pages.update({
    page_id: page.id,
    properties: {
      [QUOTE_PROPS.shareToken]: { rich_text: [{ text: { content: token } }] },
    },
  });
  if (!isFullPage(updated) || readShareToken(updated) !== token) {
    throw new Error("저장한 토큰을 다시 읽어 확인하지 못했습니다.");
  }
}

/** 진입점. 발급 결과를 출력하고, 하나라도 실패하면 종료 코드 1로 끝난다. */
async function main(): Promise<void> {
  const dryRun = process.argv.includes("--dry-run");
  const allowLocalhost = process.argv.includes("--allow-localhost");
  const env = getServerEnv();
  if (!dryRun && !allowLocalhost && isLocalSiteUrl(env.NEXT_PUBLIC_SITE_URL)) {
    // 발급한 URL을 그대로 클라이언트에게 보내므로, 로컬 주소면 저장하기 전에 멈춘다.
    printError(
      `NEXT_PUBLIC_SITE_URL이 로컬 주소입니다 (${env.NEXT_PUBLIC_SITE_URL}). .env.local을 배포 도메인으로 바꾸거나,` +
        " 로컬 테스트라면 --allow-localhost를 붙여 실행하세요."
    );
    process.exitCode = 1;
    return;
  }
  const dataSourceId = await getDataSourceId(env.NOTION_QUOTES_DB_ID);
  const targets = await findIssuableQuotes(dataSourceId);

  if (targets.length === 0) {
    print(`발급 대상이 없습니다 (상태 '${ISSUABLE_STATUS}' + 공유 토큰 비어 있음 0건).`);
    return;
  }

  if (dryRun) {
    print(`[미리보기] 발급 대상 ${targets.length}건 — Notion에 저장하지 않습니다.`);
    for (const page of targets) print(`  - ${describeQuote(page)}`);
    return;
  }

  print(`발급 대상 ${targets.length}건`);
  let failed = 0;
  for (const page of targets) {
    const token = createShareToken();
    try {
      await saveShareToken(page, token);
      print(`  ✔ ${describeQuote(page)}`);
      print(`    ${env.NEXT_PUBLIC_SITE_URL}/q/${token}`);
    } catch (error) {
      failed += 1;
      const reason = error instanceof Error ? error.message : String(error);
      printError(`  ✖ ${describeQuote(page)} — ${reason}`);
    }
  }

  print();
  print(`완료: 성공 ${targets.length - failed}건, 실패 ${failed}건`);
  if (failed > 0) {
    printError(
      "실패한 견적서가 있습니다. Notion Integration에 '콘텐츠 업데이트' 권한과 DB 연결이 있는지 확인하세요."
    );
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  printError(`토큰 발급 실패: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
