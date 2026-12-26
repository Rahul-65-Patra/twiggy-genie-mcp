"use client";

import {
  useEffect,
  useState
} from "react";

import type {
  OrderStatus
} from "@/lib/types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000"
).replace(/\/$/, "");

const VALID_STATUSES = new Set([
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED"
]);

const TERMINAL_STATUSES = new Set([
  "DELIVERED",
  "CANCELLED"
]);

type ConnectionState =
  | "connecting"
  | "live"
  | "reconnecting"
  | "completed"
  | "offline";

export function useOrderStream(
  orderId: string,
  token: string | null,
  initialStatus: OrderStatus = "PLACED"
) {
  const [status, setStatus] =
    useState<OrderStatus>(initialStatus);

  const [connection, setConnection] =
    useState<ConnectionState>("connecting");

  const [lastUpdated, setLastUpdated] =
    useState<string | null>(null);

  useEffect(() => {
    setStatus(initialStatus);
    setLastUpdated(null);

    if (TERMINAL_STATUSES.has(initialStatus)) {
      setConnection("completed");
      return;
    }

    if (!token || !orderId) {
      setConnection("offline");
      return;
    }

    const controller = new AbortController();

    let disposed = false;
    let finished = false;
    let retryTimer: ReturnType<typeof setTimeout>;

    let attempts = 0;

    async function connect() {
      if (disposed || finished) return;

      setConnection(
        attempts === 0
          ? "connecting"
          : "reconnecting"
      );

      try {
        const response = await fetch(
          `${API_URL}/api/orders/${encodeURIComponent(orderId)}/stream`,
          {
            headers: {
              Accept: "text/event-stream",
              Authorization: `Bearer ${token}`
            },

            cache: "no-store",
            signal: controller.signal
          }
        );

        if ([401, 403, 404].includes(response.status)) {
          finished = true;

          if (!disposed) {
            setConnection("offline");
          }

          return;
        }

        if (
          !response.ok ||
          !response.body ||
          !response.headers
            .get("content-type")
            ?.includes("text/event-stream")
        ) {
          throw new Error(
            "Unable to connect to order tracking"
          );
        }

        if (disposed) return;

        setConnection("live");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let buffer = "";

        try {
          while (!disposed && !finished) {
            const { done, value } =
              await reader.read();

            if (done) break;

            buffer += decoder.decode(
              value,
              { stream: true }
            );

            const events = buffer.split("\n\n");

            buffer = events.pop() ?? "";

            for (const event of events) {
              const data = event
                .split("\n")
                .filter(line =>
                  line.startsWith("data:")
                )
                .map(line =>
                  line.slice(5).trim()
                )
                .join("\n");

              if (!data) continue;

              try {
                const payload = JSON.parse(data);

                if (
                  payload.orderId !== orderId ||
                  !VALID_STATUSES.has(payload.status)
                ) {
                  continue;
                }

                if (disposed) break;

                attempts = 0;

                setStatus(
                  payload.status as OrderStatus
                );

                setLastUpdated(
                  payload.timestamp
                );

                if (
                  TERMINAL_STATUSES.has(
                    payload.status
                  )
                ) {
                  finished = true;

                  setConnection("completed");

                  break;
                }

              } catch {
                // Ignore malformed events.
              }
            }
          }

        } finally {
          await reader.cancel().catch(() => {});
          reader.releaseLock();
        }

      } catch {
        // Retry temporary connection failures.
      }

      if (!disposed && !finished) {
        attempts += 1;

        if (attempts > 8) {
          setConnection("offline");
          return;
        }

        setConnection("reconnecting");

        retryTimer = setTimeout(
          connect,
          Math.min(2000 * attempts, 15000)
        );
      }
    }

    void connect();

    return () => {
      disposed = true;

      controller.abort();

      clearTimeout(retryTimer);
    };

  }, [orderId, token, initialStatus]);

  return {
    status,
    connection,
    lastUpdated
  };
}