"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type Fuse from "fuse.js";
import type { AdminSearchItem } from "@/app/types/search";

type Status = "idle" | "loading" | "ready" | "error";

// Fuse and the index are fetched on the first open only, so sessions that never search pay nothing.
// `load(true)` refetches so newly created items show up; previous results stay visible meanwhile.
export function useAdminSearch(
  query: string,
  {
    endpoint = "/api/admin/search-index",
    limit = 12,
  }: { endpoint?: string; limit?: number } = {},
) {
  const [fuse, setFuse] = useState<Fuse<AdminSearchItem> | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const loading = useRef<Promise<void> | null>(null);

  const load = useCallback(
    (refresh = false) => {
      if (loading.current && !refresh) return loading.current;
      setStatus((prev) => (prev === "ready" ? prev : "loading"));
      loading.current = Promise.all([
        import("fuse.js"),
        fetch(endpoint, { cache: "no-store" }).then((res) => {
          if (!res.ok) throw new Error(`Search index ${res.status}`);
          return res.json() as Promise<AdminSearchItem[]>;
        }),
      ])
        .then(([{ default: FuseCtor }, items]) => {
          setFuse(
            new FuseCtor(items, {
              keys: [
                { name: "title", weight: 0.6 },
                { name: "keywords", weight: 0.2 },
                { name: "description", weight: 0.15 },
                { name: "type", weight: 0.05 },
              ],
              threshold: 0.35,
              ignoreLocation: true,
              minMatchCharLength: 2,
            }),
          );
          setStatus("ready");
        })
        .catch(() => {
          // allow a retry on the next open
          loading.current = null;
          setStatus("error");
        });
      return loading.current;
    },
    [endpoint],
  );

  const results = useMemo(() => {
    const q = query.trim();
    if (!fuse || q.length < 2) return [];
    return fuse.search(q, { limit }).map((r) => r.item);
  }, [fuse, query, limit]);

  return { results, status, load };
}
