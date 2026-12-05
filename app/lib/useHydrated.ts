"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** 브라우저에서 화면이 준비됐는지 (서버 렌더링 중에는 false) */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
