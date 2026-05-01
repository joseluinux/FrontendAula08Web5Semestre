"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type DateTimePayload = {
  iso: string;
  timestamp: number;
  timezone: string;
  locale: string;
  date: string;
  time: string;
  formatted: string;
};

type ApiError = {
  error: string;
  message?: string;
  details?: string;
};

const TIMEZONES = [
  "America/Sao_Paulo",
  "UTC",
  "America/New_York",
  "Europe/London",
  "Europe/Lisbon",
  "Asia/Tokyo",
];

const LOCALES = ["pt-BR", "en-US", "es-ES", "ja-JP"];

type Props = {
  apiBaseUrl: string;
};

export default function DateTimeViewer({ apiBaseUrl }: Props) {
  const [timezone, setTimezone] = useState("America/Sao_Paulo");
  const [locale, setLocale] = useState("pt-BR");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [data, setData] = useState<DateTimePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const fetchDateTime = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const url = new URL("/api/datetime", apiBaseUrl);
      url.searchParams.set("tz", timezone);
      url.searchParams.set("locale", locale);

      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url.toString(), { signal: controller.signal });
      clearTimeout(timeoutId);
      const body = (await res.json()) as DateTimePayload | ApiError;

      if (!res.ok) {
        const apiErr = body as ApiError;
        throw new Error(apiErr.message || apiErr.error || `HTTP ${res.status}`);
      }

      setData(body as DateTimePayload);
      setError(null);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError((err as Error).message);
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, [apiBaseUrl, timezone, locale]);

  useEffect(() => {
    fetchDateTime();
  }, [fetchDateTime]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      if (!loading) fetchDateTime();
    }, 1000);
    return () => clearInterval(id);
  }, [autoRefresh, fetchDateTime, loading]);

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm p-6 sm:p-8">
      <div className="text-center">
        <div className="font-mono text-5xl sm:text-6xl tabular-nums tracking-tight">
          {data?.time ?? "--:--:--"}
        </div>
        <div className="mt-2 text-lg text-neutral-700 dark:text-neutral-300">
          {data?.date ?? "--/--/----"}
        </div>
        <div className="mt-3 text-sm text-neutral-500 dark:text-neutral-400 min-h-[1.25rem]">
          {error
            ? `Erro: ${error}`
            : loading && !data
              ? "Carregando…"
              : (data?.formatted ?? "")}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-2 text-sm">
        <div className="flex justify-between gap-4 border-t border-neutral-100 dark:border-neutral-900 pt-2">
          <dt className="text-neutral-500 dark:text-neutral-400">Timezone</dt>
          <dd className="font-mono">{data?.timezone ?? "—"}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-neutral-100 dark:border-neutral-900 pt-2">
          <dt className="text-neutral-500 dark:text-neutral-400">Locale</dt>
          <dd className="font-mono">{data?.locale ?? "—"}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-neutral-100 dark:border-neutral-900 pt-2">
          <dt className="text-neutral-500 dark:text-neutral-400">ISO</dt>
          <dd className="font-mono text-xs break-all text-right">
            {data?.iso ?? "—"}
          </dd>
        </div>
      </dl>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-neutral-500 dark:text-neutral-400">
            Timezone
          </span>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-2 py-1.5"
          >
            {TIMEZONES.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-neutral-500 dark:text-neutral-400">Locale</span>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-2 py-1.5"
          >
            {LOCALES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={fetchDateTime}
          disabled={!autoRefresh && loading}
          className="rounded-md bg-neutral-900 dark:bg-neutral-100 text-white dark:text-black px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {!autoRefresh && loading ? "Atualizando…" : "Atualizar"}
        </button>

        <label className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
          />
          Atualizar a cada 1s
        </label>
      </div>
    </section>
  );
}
