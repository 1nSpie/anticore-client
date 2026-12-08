// API клиент для админ-панели

import axios, { AxiosError, AxiosInstance, type AxiosRequestConfig } from "axios";
import { API_BASE_URL, AUTH_TOKEN_KEY, ADMIN_API_TIMEOUT } from "./constants";

// Создаем экземпляр axios с настройками
export function isAuthRejected(error: unknown): boolean {
  return axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0);
}

export const createAdminApi = (token?: string): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    timeout: ADMIN_API_TIMEOUT,
    withCredentials: true,
  });

  // Добавляем токен в заголовки если есть
  if (token) {
    instance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }

  // Interceptor для обработки 401 ошибок
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as (AxiosRequestConfig & { _adminRetry?: boolean }) | undefined;
      if (error.response?.status === 401 && original && !original._adminRetry && !String(original.url).includes("/admin/refresh")) {
        try {
          const token = await refreshAdminAccessToken();
          original._adminRetry = true;
          original.headers = { ...original.headers, Authorization: `Bearer ${token}` };
          return instance(original);
        } catch (refreshError) {
          if (isAuthRejected(refreshError)) window.dispatchEvent(new CustomEvent("admin_session_expired"));
          return Promise.reject(refreshError);
        }
      } else if (error.response?.status === 401) {
        window.dispatchEvent(new CustomEvent("admin_session_expired"));
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

// Инициализируем без токена - он будет установлен при необходимости
// Это нужно, чтобы избежать проблем с SSR, когда localStorage недоступен
export const adminApi = createAdminApi();

let refreshPromise: Promise<string> | null = null;
let refreshTimer: ReturnType<typeof setTimeout> | null = null;

/** Планирует обновление access-токена заранее, чтобы WebSocket не ждал первого 401. */
export function scheduleAdminTokenRefresh(token: string): void {
  if (refreshTimer) clearTimeout(refreshTimer);
  try {
    const encoded = (token.split(".")[1] ?? "").replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(encoded)) as { exp?: number };
    if (!payload.exp) return;
    const delay = Math.max(30_000, payload.exp * 1000 - Date.now() - 5 * 60 * 1000);
    // Таймер браузера не вмещает полный срок 30-дневного токена.
    const maxDelay = 2 ** 31 - 1;
    if (delay > maxDelay) {
      refreshTimer = setTimeout(() => scheduleAdminTokenRefresh(token), maxDelay);
      return;
    }
    refreshTimer = setTimeout(() => {
      void refreshAdminAccessToken().catch((error) => {
        if (isAuthRejected(error)) window.dispatchEvent(new CustomEvent("admin_session_expired"));
      });
    }, delay);
  } catch {
    /* Некорректный токен будет обработан обычным запросом к API. */
  }
}

/** Обновляет админский access-токен по httpOnly refresh-cookie; параллельные 401 используют один запрос. */
export async function refreshAdminAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ token: string }>(`${API_BASE_URL}/admin/refresh`, {}, { withCredentials: true, timeout: ADMIN_API_TIMEOUT })
      .then(({ data }) => {
        if (!data.token) throw new Error("Сервер не вернул токен");
        localStorage.setItem(AUTH_TOKEN_KEY, data.token);
        updateApiToken(data.token);
        scheduleAdminTokenRefresh(data.token);
        window.dispatchEvent(new CustomEvent("admin_token_refreshed"));
        return data.token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Обновление токена в API клиенте
export const updateApiToken = (token: string | null): void => {
  if (token) {
    adminApi.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    if (refreshTimer) clearTimeout(refreshTimer);
    delete adminApi.defaults.headers.common["Authorization"];
  }
};
