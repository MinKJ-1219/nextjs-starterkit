import "server-only";
import { Client, isFullDatabase } from "@notionhq/client";

import { getServerEnv } from "@/lib/env";

/**
 * Notion API 버전 고정 (P1-3 스파이크, 2026-12-20).
 * - `@notionhq/client` 5.35.0의 기본값과 같지만, SDK 업데이트로 바뀌지 않도록 명시한다.
 * - 2025-09-03부터 DB 조회는 data source 기반이다: DB ID → `databases.retrieve` →
 *   `data_sources[0].id`를 얻은 뒤 `dataSources.query`로 조회한다.
 */
export const NOTION_API_VERSION = "2025-09-03";

let client: Client | undefined;

/** 서버 전용 Notion Client 싱글턴. 첫 호출 시 환경변수를 검증합니다. */
export function getNotionClient(): Client {
  if (!client) {
    client = new Client({
      auth: getServerEnv().NOTION_API_KEY,
      notionVersion: NOTION_API_VERSION,
    });
  }
  return client;
}

/** DB ID별 data source ID. 프로세스(서버 인스턴스)당 한 번만 조회합니다. */
const dataSourceIds = new Map<string, Promise<string>>();

/**
 * DB ID로 첫 번째 data source ID를 조회합니다.
 * 환경변수를 늘리지 않으려고 DB ID만 받고, 결과는 메모리에 메모이즈합니다 (실패하면 다음 호출에서 재시도).
 */
export function getDataSourceId(databaseId: string): Promise<string> {
  const cached = dataSourceIds.get(databaseId);
  if (cached) return cached;

  const pending = getNotionClient()
    .databases.retrieve({ database_id: databaseId })
    .then((database) => {
      const dataSource = isFullDatabase(database) ? database.data_sources[0] : undefined;
      if (!dataSource) throw new Error("Notion DB에서 data source를 찾을 수 없습니다.");
      return dataSource.id;
    });
  pending.catch(() => dataSourceIds.delete(databaseId));
  dataSourceIds.set(databaseId, pending);
  return pending;
}
