"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, isAuthRejected, updateApiToken } from "../_lib/api";
import { AUTH_TOKEN_KEY } from "../_lib/constants";
import { MASTER_HOME, hasStaffToken } from "../_lib/session";

/**
 * Гвард админ-панели. Нет сессии — на общий вход `/admin`; вошёл мастер — в его кабинет (`/admin/master`),
 * админка ему закрыта (и на API тоже: токен мастера `/crm/*` не открывает).
 */
export function useRequireAdmin() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let retry: ReturnType<typeof setTimeout>;
    const run = async () => {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        router.replace(hasStaffToken() ? MASTER_HOME : "/admin");
        return;
      }
      updateApiToken(token);
      try {
        await adminApi.get("/admin/check-auth");
        if (!cancelled) setReady(true);
      } catch (error) {
        if (cancelled) return;
        if (!isAuthRejected(error)) {
          retry = setTimeout(run, 5000);
          return;
        }
        localStorage.removeItem(AUTH_TOKEN_KEY);
        updateApiToken(null);
        router.replace("/admin");
      }
    };
    void run();
    return () => { cancelled = true; clearTimeout(retry); };
  }, [router]);

  return ready;
}
