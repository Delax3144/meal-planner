"use client";

import { useEffect, useState } from "react";

/**
 * Просит браузер не гасить экран, пока открыта страница. Возвращает true, если получилось.
 * Работает только на localhost и по https. Где нельзя, экран гаснет как обычно.
 */
export function useWakeLock(): boolean {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let isClosed = false;

    async function request() {
      if (document.visibilityState !== "visible") return;
      try {
        const newLock = await navigator.wakeLock.request("screen");
        // Пока ждали ответа, страницу могли закрыть.
        if (isClosed) {
          void newLock.release();
          return;
        }
        lock = newLock;
        setIsActive(true);
        newLock.addEventListener("release", () => setIsActive(false));
      } catch {
        // Отказ, например при низком заряде, готовить не мешает.
      }
    }

    void request();
    // Если свернуть браузер, он сам снимает запрет. Вернулись — просим снова.
    document.addEventListener("visibilitychange", request);
    return () => {
      isClosed = true;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, []);

  return isActive;
}
