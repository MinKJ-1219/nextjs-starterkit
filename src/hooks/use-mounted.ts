"use client";

import { useSyncExternalStore } from "react";

/** 구독할 외부 변화가 없으므로 아무 동작도 하지 않는 빈 subscribe 함수. */
function subscribe() {
  return () => {};
}

function subscribe_2() {
  return () => {};
}

/**
 * 컴포넌트가 클라이언트에 마운트된 이후에만 true를 반환합니다.
 * next-themes처럼 서버와 클라이언트의 초기 렌더 결과가 다를 수 있는
 * 값을 다룰 때 hydration mismatch를 방지하기 위해 사용합니다.
 * useEffect + setState 대신 useSyncExternalStore로 구현해
 * 불필요한 렌더 연쇄(cascading render)를 피합니다.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
