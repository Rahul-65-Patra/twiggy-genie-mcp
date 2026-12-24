
"use client";

import { useState } from "react";

import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Loader2
} from "lucide-react";

import type {
  OrderPreview
} from "@/lib/ai/types";

interface Props {

  preview: OrderPreview;

  token: string;

  onPlaced?: (order: unknown) => void;
}

export default function OrderConfirmation({
  preview,
  token,
  onPlaced
}: Props) {

  const [stage, setStage] = useState<
    "review" | "extra" | "ready" | "placed"
  >("review");

  const [challenge, setChallenge] =
    useState("");

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [order, setOrder] =
    useState<unknown>(null);

  async function checkout(
    action: string,
    extra: Record<string, unknown> = {}
  ) {

    const response = await fetch(
      "/api/checkout",
      {
        method: "POST",

        headers: {

          "Content-Type":
            "application/json",

          Authorization:
            `Bearer ${token}`
        },

        body: JSON.stringify({

          action,

          confirmationId:
            preview.confirmationId,

          confirmed: true,

          ...extra
        })
      }
    );

    const data = await response.json();

    if (
      !response.ok ||
      data.success === false
    ) {

      throw new Error(

        typeof data.error === "string"
          ? data.error
          : data.error?.message ??
            data.message ??
            "Checkout failed"
      );
    }

    return data.data ?? data;
  }

  async function approve() {

    setBusy(true);
    setError("");

    try {

      const result =
        await checkout("approve");

      if (
        result.requiresExtraConfirmation
      ) {

        if (!result.approvalChallenge) {

          throw new Error(
            "Additional approval challenge missing"
          );
        }

        setChallenge(
          result.approvalChallenge
        );

        setStage("extra");

      } else {

        setStage("ready");
      }

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Approval failed"
      );

    } finally {

      setBusy(false);
    }
  }

  async function approveExtra() {

    setBusy(true);
    setError("");

    try {

      await checkout(
        "approve-extra",
        {
          approvalChallenge: challenge
        }
      );

      setStage("ready");

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Additional approval failed"
      );

    } finally {

      setBusy(false);
    }
  }

  async function placeOrder() {

    setBusy(true);
    setError("");

    try {

      const result =
        await checkout("place");

      setOrder(result);

      setStage("placed");

      onPlaced?.(result);

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Order placement failed"
      );

    } finally {

      setBusy(false);
    }
  }

  return (

    <div
      className="
        my-4 rounded-2xl border
        border-orange-200
        bg-orange-50 p-5
        text-slate-900
      "
    >

      <div className="flex items-center gap-2">

        <ShieldCheck
          className="text-orange-600"
        />

        <h3 className="font-bold">
          Review your order
        </h3>

      </div>

      <p className="mt-4 text-sm text-slate-600">
        Final order total
      </p>

      <p className="text-3xl font-bold">
        ₹{preview.total.toLocaleString("en-IN")}
      </p>

      {preview.expiresAt && (

        <p className="mt-2 text-xs text-slate-500">
          Preview expires:{" "}
          {new Date(
            preview.expiresAt
          ).toLocaleTimeString()}
        </p>
      )}

      <details className="mt-3 text-sm">

        <summary className="cursor-pointer">
          View complete order details
        </summary>

        <pre className="mt-2 max-h-64 overflow-auto text-xs">
          {JSON.stringify(preview, null, 2)}
        </pre>

      </details>

      {preview.requiresExtraConfirmation && (

        <div
          className="
            mt-3 flex gap-2 rounded-lg
            bg-amber-100 p-3
            text-sm text-amber-900
          "
        >

          <AlertTriangle className="h-5 w-5" />

          Additional approval is required
          for this high-value order.

        </div>
      )}

      {error && (

        <p className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {stage !== "placed" && (

        <button
          disabled={busy}

          onClick={
            stage === "review"
              ? approve
              : stage === "extra"
                ? approveExtra
                : placeOrder
          }

          className="
            mt-4 flex w-full items-center
            justify-center gap-2
            rounded-xl bg-orange-600
            px-4 py-3 font-semibold
            text-white hover:bg-orange-700
            disabled:opacity-50
          "
        >

          {busy && (

            <Loader2
              className="h-4 w-4 animate-spin"
            />
          )}

          {stage === "review"
            ? "Confirm order details"
            : stage === "extra"
              ? `Confirm high-value order ₹${preview.total}`
              : "Place order"}

        </button>
      )}

      {stage === "placed" && (

        <div className="mt-4">

          <p
            className="
              flex items-center gap-2
              font-semibold text-green-700
            "
          >

            <CheckCircle2 />

            Order placed successfully

          </p>

          <pre className="mt-3 overflow-auto text-xs">
            {JSON.stringify(order, null, 2)}
          </pre>

        </div>
      )}

      <p className="mt-3 text-xs text-slate-500">
        This is a simulated food order.
        No real payment will be charged.
      </p>

    </div>
  );
}
