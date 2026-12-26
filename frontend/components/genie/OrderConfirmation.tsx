
"use client";

import {
  useEffect,
  useRef,
  useState
} from "react";

import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShoppingBag,
  Clock,
  Store,
  ReceiptText,
  CreditCard,
  LockKeyhole,
  PackageCheck,
  Info,
  ChevronDown
} from "lucide-react";

import type {
  OrderPreview
} from "@/lib/ai/types";

import LiveOrderTracker from
  "@/components/commerce/LiveOrderTracker";

// ======================================
// TYPES
// ======================================

interface Props {
  preview: OrderPreview;
  token: string;
  onPlaced?: (order: unknown) => void;
}

type CheckoutStage =
  | "review"
  | "extra"
  | "ready"
  | "placed";

type DataRecord = Record<string, unknown>;

// ======================================
// SAFE DATA HELPERS
// ======================================

function asRecord(value: unknown): DataRecord {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? value as DataRecord
    : {};
}

function asNumber(
  value: unknown
): number | undefined {

  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
    ? value
    : undefined;
}

function asText(
  value: unknown
): string | undefined {

  return typeof value === "string" &&
    value.trim()
    ? value.trim()
    : undefined;
}

function money(value: number): string {

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);
}

function formatCountdown(seconds: number) {

  const minutes = Math.floor(seconds / 60);

  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
}

// ======================================
// MAIN COMPONENT
// ======================================

export default function OrderConfirmation({
  preview,
  token,
  onPlaced
}: Props) {

  const [stage, setStage] =
    useState<CheckoutStage>("review");

  const [challenge, setChallenge] =
    useState("");

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [order, setOrder] =
    useState<unknown>(null);

  const [now, setNow] =
    useState(() => Date.now());

  const requestLock = useRef(false);

  // ======================================
  // PREVIEW DATA
  // ======================================

  const previewData = asRecord(preview);

  const totals = asRecord(previewData.totals);

  const items = Array.isArray(previewData.items)
    ? previewData.items.map(asRecord)
    : [];

  const subtotal =
    asNumber(totals.subtotal) ??
    asNumber(previewData.subtotal);

  const deliveryFee =
    asNumber(totals.deliveryFee) ??
    asNumber(previewData.deliveryFee);

  const tax =
    asNumber(totals.tax) ??
    asNumber(previewData.tax);

  const discount =
    asNumber(totals.discount) ??
    asNumber(previewData.discount);

  const finalTotal = preview.total;

  const etaValues = items
    .map(item => asNumber(item.etaMinutes))
    .filter(
      (value): value is number =>
        value !== undefined
    );

  const estimatedDelivery =
    asNumber(previewData.etaMinutes) ??
    asNumber(previewData.estimatedDeliveryMinutes) ??
    (
      etaValues.length > 0
        ? Math.max(...etaValues)
        : undefined
    );

  // ======================================
  // CONFIRMATION EXPIRY
  // ======================================

  const expiryTime = preview.expiresAt
    ? new Date(preview.expiresAt).getTime()
    : NaN;

  const hasExpiry =
    Number.isFinite(expiryTime);

  const remainingSeconds = hasExpiry
    ? Math.max(
        0,
        Math.ceil((expiryTime - now) / 1000)
      )
    : 0;

  const expired =
    hasExpiry && now >= expiryTime;

  useEffect(() => {

    if (stage === "placed" || !hasExpiry) {
      return;
    }

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };

  }, [stage, hasExpiry, expiryTime]);

  // ======================================
  // CHECKOUT API
  // ======================================

  async function checkout(
    action: string,
    extra: Record<string, unknown> = {}
  ) {

    const response = await fetch(
      "/api/chat/checkout",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          action,
          confirmationId: preview.confirmationId,
          confirmed: true,
          ...extra
        }),

        cache: "no-store"
      }
    );

    const data = await response
      .json()
      .catch(() => null);

    if (!response.ok || !data || data.success === false) {

      throw new Error(
        typeof data?.error === "string"
          ? data.error
          : data?.error?.message ??
            data?.message ??
            "Checkout failed. Please try again."
      );
    }

    return data.data ?? data;
  }

  // ======================================
  // REQUEST PROTECTION
  // ======================================

  function beginRequest(): boolean {

    if (requestLock.current) {
      return false;
    }

    if (
      hasExpiry &&
      Date.now() >= expiryTime
    ) {

      setNow(Date.now());

      setError(
        "This order preview has expired. Please request a new preview."
      );

      return false;
    }

    requestLock.current = true;

    setBusy(true);
    setError("");

    return true;
  }

  function finishRequest() {

    requestLock.current = false;

    setBusy(false);
  }

  // ======================================
  // FIRST APPROVAL
  // ======================================

  async function approve() {

    if (
      stage !== "review" ||
      !beginRequest()
    ) {
      return;
    }

    try {

      const result =
        await checkout("approve");

      if (
        result.requiresExtraConfirmation ||
        preview.requiresExtraConfirmation
      ) {

        if (
          typeof result.approvalChallenge !== "string" ||
          !result.approvalChallenge
        ) {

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

      finishRequest();
    }
  }

  // ======================================
  // HIGH-VALUE ORDER APPROVAL
  // ======================================

  async function approveExtra() {

    if (
      stage !== "extra" ||
      !challenge ||
      !beginRequest()
    ) {
      return;
    }

    try {

      await checkout(
        "approve-extra",
        {
          approvalChallenge: challenge
        }
      );

      setChallenge("");

      setStage("ready");

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Additional approval failed"
      );

    } finally {

      finishRequest();
    }
  }

  // ======================================
  // FINAL ORDER PLACEMENT
  // ======================================

  async function placeOrder() {

    if (
      stage !== "ready" ||
      !beginRequest()
    ) {
      return;
    }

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

      finishRequest();
    }
  }

  // ======================================
  // ORDER SUCCESS DATA
  // ======================================

  const orderResponse = asRecord(order);

  const placedOrder = asRecord(
    orderResponse.order ?? orderResponse
  );

  const orderId =
    asText(placedOrder.orderId) ??
    asText(placedOrder.id);

  const orderStatus =
    asText(placedOrder.status);

  const placedTotals =
    asRecord(placedOrder.totals);

  const placedTotal =
    asNumber(placedOrder.total) ??
    asNumber(placedOrder.grandTotal) ??
    asNumber(placedTotals.total) ??
    asNumber(placedTotals.grandTotal) ??
    finalTotal;

  // ======================================
  // SUCCESS SCREEN
  // ======================================

  if (stage === "placed") {

    return (

      <div
        className="
          my-4 overflow-hidden rounded-2xl
          border border-emerald-500/20
          bg-surface text-foreground
          shadow-sm
        "
      >

        <div
          className="
            bg-emerald-500/10
            px-5 py-8 text-center
          "
        >

          <div
            className="
              mx-auto mb-4 flex h-16 w-16
              items-center justify-center
              rounded-full bg-emerald-500/15
            "
          >

            <CheckCircle2
              className="h-9 w-9 text-emerald-600"
            />

          </div>

          <h3 className="text-xl font-bold">
            Order placed successfully!
          </h3>

          <p className="mt-2 text-sm text-muted">
            Your simulated food order has been
            confirmed.
          </p>

        </div>

        <div className="space-y-4 p-5">

          {orderId && (

            <div className="flex items-start gap-3">

              <PackageCheck
                className="h-5 w-5 shrink-0 text-emerald-600"
              />

              <div className="min-w-0">

                <p className="text-xs text-muted">
                  Order reference
                </p>

                <p className="break-all text-sm font-semibold">
                  {orderId}
                </p>

              </div>

            </div>
          )}

          {orderStatus && (

            <div className="flex items-center justify-between">

              <span className="text-sm text-muted">
                Order status
              </span>

              <span
                className="
                  rounded-full bg-emerald-500/10
                  px-3 py-1 text-xs font-semibold
                  capitalize text-emerald-600
                "
              >
                {orderStatus.replace(/_/g, " ")}
              </span>

            </div>
          )}

          <div
            className="
              flex items-center justify-between
              border-t border-border pt-4
            "
          >

            <span className="text-sm font-medium">
              Order total
            </span>

            <span className="text-xl font-bold">
              {money(placedTotal)}
            </span>

          </div>

          {/* LIVE ORDER TRACKING */}

          {orderId && (
            <LiveOrderTracker
              orderId={orderId}
              token={token}
            />
          )}

          <a
            href="/orders"
            className="
              flex w-full items-center justify-center
              gap-2 rounded-xl bg-orange-600
              px-4 py-3 text-sm font-semibold
              text-white transition-colors
              hover:bg-orange-700
            "
          >

            <ShoppingBag className="h-4 w-4" />

            View my orders

          </a>

          <p className="text-center text-xs text-muted">
            Simulated order. No real payment was charged.
          </p>

        </div>

      </div>
    );
  }

  // ======================================
  // ORDER REVIEW SCREEN
  // ======================================

  return (

    <div
      className="
        my-4 overflow-hidden rounded-2xl
        border border-border bg-surface
        text-foreground shadow-sm
      "
    >

      {/* HEADER */}

      <div
        className="
          border-b border-border
          bg-orange-500/5 p-5
        "
      >

        <div className="flex items-start gap-3">

          <div
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl bg-orange-500/10
            "
          >

            <ShieldCheck
              className="h-6 w-6 text-orange-600"
            />

          </div>

          <div className="min-w-0 flex-1">

            <h3 className="text-lg font-bold">
              Review your order
            </h3>

            <p className="mt-1 text-xs text-muted">
              Check your items and total before
              confirming your order.
            </p>

          </div>

        </div>

        <div className="mt-4 flex flex-wrap gap-2">

          <span
            className="
              inline-flex items-center gap-1.5
              rounded-full bg-emerald-500/10
              px-3 py-1.5 text-xs font-medium
              text-emerald-600
            "
          >

            <LockKeyhole className="h-3.5 w-3.5" />

            Approval required

          </span>

          {hasExpiry && (

            <span
              className={`
                inline-flex items-center gap-1.5
                rounded-full px-3 py-1.5
                text-xs font-medium
                ${
                  expired || remainingSeconds <= 30
                    ? "bg-red-500/10 text-red-600"
                    : "bg-orange-500/10 text-orange-600"
                }
              `}
            >

              <Clock className="h-3.5 w-3.5" />

              {expired
                ? "Preview expired"
                : `Expires in ${formatCountdown(
                    remainingSeconds
                  )}`
              }

            </span>
          )}

        </div>

      </div>

      <div className="space-y-5 p-5">

        {/* CHECKOUT PROGRESS */}

        <div className="grid grid-cols-3 gap-2">

          {[
            {
              label: "Review",
              completed: stage !== "review",
              active: stage === "review"
            },
            {
              label: "Approval",
              completed: stage === "ready",
              active: stage === "extra"
            },
            {
              label: "Place order",
              completed: false,
              active: stage === "ready"
            }
          ].map((step, index) => (

            <div
              key={step.label}
              className="min-w-0 text-center"
            >

              <div
                className={`
                  mx-auto flex h-8 w-8
                  items-center justify-center
                  rounded-full text-xs font-bold
                  ${
                    step.completed
                      ? "bg-emerald-500/10 text-emerald-600"
                      : step.active
                        ? "bg-orange-600 text-white"
                        : "bg-background text-muted"
                  }
                `}
              >

                {step.completed
                  ? <CheckCircle2 className="h-4 w-4" />
                  : index + 1
                }

              </div>

              <p className="mt-2 text-xs text-muted">
                {step.label}
              </p>

            </div>
          ))}

        </div>

        {/* ORDER ITEMS */}

        <details
          open
          className="
            group rounded-xl border border-border
          "
        >

          <summary
            className="
              flex cursor-pointer list-none
              items-center justify-between gap-2
              px-4 py-3
            "
          >

            <div className="flex items-center gap-2">

              <ShoppingBag
                className="h-4 w-4 text-orange-600"
              />

              <span className="text-sm font-semibold">
                Order items
              </span>

              <span
                className="
                  rounded-full bg-orange-500/10
                  px-2 py-0.5 text-xs
                  text-orange-600
                "
              >
                {items.length}
              </span>

            </div>

            <ChevronDown
              className="
                h-4 w-4 text-muted transition-transform
                group-open:rotate-180
              "
            />

          </summary>

          <div className="divide-y divide-border">

            {items.length === 0 && (

              <p className="px-4 py-4 text-sm text-muted">
                Item details are unavailable.
                Review your cart before confirming.
              </p>
            )}

            {items.map((item, index) => {

              const name =
                asText(item.name) ??
                asText(item.dishName) ??
                "Food item";

              const restaurant =
                asText(item.restaurantName);

              const quantity =
                asNumber(item.quantity);

              const unitPrice =
                asNumber(item.unitPrice);

              const itemTotal =
                asNumber(item.itemTotal) ??
                (
                  quantity !== undefined &&
                  unitPrice !== undefined
                    ? quantity * unitPrice
                    : undefined
                );

              const eta =
                asNumber(item.etaMinutes);

              return (

                <div
                  key={`${asText(item.dishId) ?? "item"}-${index}`}
                  className="flex items-start gap-3 p-4"
                >

                  <div
                    className="
                      flex h-11 w-11 shrink-0
                      items-center justify-center
                      rounded-xl bg-orange-500/10
                    "
                  >

                    <ShoppingBag
                      className="h-5 w-5 text-orange-600"
                    />

                  </div>

                  <div className="min-w-0 flex-1">

                    {restaurant && (

                      <div
                        className="
                          mb-1 flex items-center
                          gap-1 text-xs text-muted
                        "
                      >

                        <Store className="h-3 w-3 shrink-0" />

                        <span className="break-words">
                          {restaurant}
                        </span>

                      </div>
                    )}

                    <p className="break-words text-sm font-semibold">
                      {name}
                    </p>

                    {quantity !== undefined && (

                      <p className="mt-1 text-xs text-muted">

                        Qty: {quantity}

                        {unitPrice !== undefined
                          ? ` × ${money(unitPrice)}`
                          : ""
                        }

                      </p>
                    )}

                    {eta !== undefined && (

                      <p
                        className="
                          mt-1 flex items-center gap-1
                          text-xs text-muted
                        "
                      >

                        <Clock className="h-3 w-3" />

                        {eta} mins

                      </p>
                    )}

                  </div>

                  {itemTotal !== undefined && (

                    <span className="shrink-0 text-sm font-bold">
                      {money(itemTotal)}
                    </span>
                  )}

                </div>
              );
            })}

          </div>

        </details>

        {/* ESTIMATED DELIVERY */}

        {estimatedDelivery !== undefined && (

          <div
            className="
              flex items-center gap-3
              rounded-xl border border-border
              bg-background p-4
            "
          >

            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-emerald-500/10
              "
            >

              <Clock className="h-5 w-5 text-emerald-600" />

            </div>

            <div className="flex-1">

              <p className="text-xs text-muted">
                Estimated delivery
              </p>

              <p className="text-sm font-bold">
                {estimatedDelivery} minutes
              </p>

            </div>

          </div>
        )}

        {/* BILL DETAILS */}

        <div
          className="
            rounded-xl border border-border
            p-4
          "
        >

          <div className="mb-4 flex items-center gap-2">

            <ReceiptText
              className="h-4 w-4 text-orange-600"
            />

            <h4 className="text-sm font-bold">
              Bill details
            </h4>

          </div>

          <div className="space-y-3 text-sm">

            {subtotal !== undefined && (

              <div className="flex justify-between gap-3">

                <span className="text-muted">
                  Item subtotal
                </span>

                <span className="font-medium">
                  {money(subtotal)}
                </span>

              </div>
            )}

            {deliveryFee !== undefined && (

              <div className="flex justify-between gap-3">

                <span className="text-muted">
                  Delivery fee
                </span>

                <span className="font-medium">
                  {money(deliveryFee)}
                </span>

              </div>
            )}

            {tax !== undefined && (

              <div className="flex justify-between gap-3">

                <span className="text-muted">
                  Taxes
                </span>

                <span className="font-medium">
                  {money(tax)}
                </span>

              </div>
            )}

            {discount !== undefined && discount > 0 && (

              <div className="flex justify-between gap-3">

                <span className="text-muted">
                  Discount
                </span>

                <span className="font-medium text-emerald-600">
                  -{money(discount)}
                </span>

              </div>
            )}

          </div>

          <div
            className="
              mt-4 flex items-center
              justify-between gap-3
              border-t border-dashed border-border
              pt-4
            "
          >

            <div>

              <p className="text-sm font-semibold">
                Final order total
              </p>

              <p className="mt-1 text-xs text-muted">
                Backend-calculated amount
              </p>

            </div>

            <span className="text-2xl font-bold text-orange-600">
              {money(finalTotal)}
            </span>

          </div>

        </div>

        {/* HIGH-VALUE WARNING */}

        {(preview.requiresExtraConfirmation ||
          stage === "extra") && (

          <div
            className="
              flex items-start gap-3
              rounded-xl border border-amber-500/20
              bg-amber-500/10 p-4
            "
          >

            <AlertTriangle
              className="h-5 w-5 shrink-0 text-amber-600"
            />

            <div>

              <p className="text-sm font-semibold text-amber-600">
                Additional approval required
              </p>

              <p className="mt-1 text-xs text-muted">
                This is a high-value order.
                Please confirm the total again
                before placing it.
              </p>

            </div>

          </div>
        )}

        {/* EXPIRY WARNING */}

        {expired && (

          <div
            role="alert"
            className="
              flex items-start gap-2 rounded-xl
              border border-red-500/20
              bg-red-500/10 p-3
              text-sm text-red-600
            "
          >

            <Clock className="h-5 w-5 shrink-0" />

            <span>
              Your order preview has expired.
              Ask Genie to review your cart again.
            </span>

          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (

          <div
            role="alert"
            className="
              flex items-start gap-2 rounded-xl
              border border-red-500/20
              bg-red-500/10 p-3
              text-sm text-red-600
            "
          >

            <AlertTriangle className="h-5 w-5 shrink-0" />

            <span>{error}</span>

          </div>
        )}

        {/* SIMULATION NOTICE */}

        <div
          className="
            flex items-start gap-2
            rounded-xl bg-background p-3
          "
        >

          <Info className="h-4 w-4 shrink-0 text-muted" />

          <p className="text-xs leading-relaxed text-muted">
            This is a simulated food order.
            No real payment will be charged.
            Your order will only be placed after
            your explicit approval.
          </p>

        </div>

        {/* CHECKOUT BUTTON */}

        <button

          type="button"

          disabled={
            busy ||
            expired ||
            items.length === 0 ||
            (stage === "extra" && !challenge)
          }

          onClick={
            stage === "review"
              ? approve
              : stage === "extra"
                ? approveExtra
                : placeOrder
          }

          className="
            flex w-full items-center justify-center
            gap-2 rounded-xl bg-orange-600
            px-4 py-3.5 text-sm font-semibold
            text-white transition-colors
            hover:bg-orange-700
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >

          {busy ? (

            <Loader2 className="h-4 w-4 animate-spin" />

          ) : stage === "ready" ? (

            <CreditCard className="h-4 w-4" />

          ) : (

            <ShieldCheck className="h-4 w-4" />

          )}

          {busy
            ? "Processing..."
            : expired
              ? "Preview expired"
              : stage === "review"
                ? "Confirm order details"
                : stage === "extra"
                  ? `Approve ${money(finalTotal)}`
                  : `Place order · ${money(finalTotal)}`
          }

        </button>

        <div
          className="
            flex items-center justify-center
            gap-1.5 text-xs text-muted
          "
        >

          <LockKeyhole className="h-3 w-3" />

          Final checkout requires your approval.

        </div>

      </div>

    </div>
  );
}
