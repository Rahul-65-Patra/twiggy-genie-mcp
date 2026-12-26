"use client";

import {
  useEffect,
  useState,
  useCallback,
  useRef
} from "react";

import {
  useParams,
  useRouter
} from "next/navigation";

import {
  Users,
  Copy,
  Check,
  Crown,
  Wallet,
  Plus,
  Minus,
  Search,
  Loader2,
  RefreshCw,
  ArrowRight,
  Clock,
  ShieldCheck,
  ShoppingBag,
  XCircle
} from "lucide-react";

import { toast } from "sonner";

import DashboardShell from
  "@/components/layout/DashboardShell";

import { useAuth } from
  "@/context/AuthContext";

import {
  getRestaurants,
  getMenu
} from "@/lib/commerce";

import {
  money
} from "@/lib/api";

import {
  joinGroup,
  getGroup,
  updateGroupItem,
  prepareGroup,
  closeGroup
} from "@/lib/group-order";

import type {
  Group,
  GroupCheckout
} from "@/lib/group-order";

import type {
  Restaurant,
  Dish
} from "@/lib/types";

export default function SharedGroupPage() {
  const params = useParams<{
    groupId: string;
  }>();

  const router = useRouter();

  const groupId = params.groupId;

  const { token, user } = useAuth();

  const [group, setGroup] =
    useState<Group | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [busy, setBusy] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const [error, setError] =
    useState("");

  const [restaurants, setRestaurants] =
    useState<Restaurant[]>([]);

  const [dishes, setDishes] =
    useState<Dish[]>([]);

  const [restaurantId, setRestaurantId] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [menuLoading, setMenuLoading] =
    useState(false);

  const [checkout, setCheckout] =
    useState<GroupCheckout | null>(null);

  const [now, setNow] =
    useState(Date.now());

  const mutationLock = useRef(false);

  // ======================================
  // JOIN GROUP
  // ======================================

  useEffect(() => {
    if (!token || !groupId) return;

    let active = true;

    setLoading(true);

    setGroup(null);

    setCheckout(null);

    setError("");

    joinGroup(token, groupId)
      .then(result => {
        if (active) {
          setGroup(result);
        }
      })
      .catch(error => {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to join group"
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };

  }, [token, groupId]);

  // ======================================
  // REFRESH GROUP
  // ======================================

  const refresh = useCallback(
    async (manual = false) => {
      if (
        !token ||
        !groupId ||
        mutationLock.current
      ) {
        return;
      }

      if (manual) {
        setRefreshing(true);
      }

      try {
        const result =
          await getGroup(
            token,
            groupId
          );

        if (!mutationLock.current) {
          setGroup(result);
        }

        setError("");

      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to refresh group"
        );

      } finally {
        if (manual) {
          setRefreshing(false);
        }
      }
    },
    [token, groupId]
  );

  useEffect(() => {
    if (!group || !token) return;

    const timer = setInterval(() => {
      if (!document.hidden) {
        void refresh();
      }
    }, 3000);

    return () => clearInterval(timer);

  }, [group?.groupId, token, refresh]);

  // ======================================
  // EXPIRY COUNTDOWN
  // ======================================

  useEffect(() => {
    const timer = setInterval(
      () => setNow(Date.now()),
      1000
    );

    return () => clearInterval(timer);
  }, []);

  // ======================================
  // LOAD RESTAURANTS
  // ======================================

  useEffect(() => {
    if (!token || !user?.city) return;

    let active = true;

    getRestaurants(
      token,
      user.city
    )
      .then(result => {
        if (active) {
          setRestaurants(result);
        }
      })
      .catch(() => {
        if (active) {
          toast.error(
            "Unable to load restaurants"
          );
        }
      });

    return () => {
      active = false;
    };

  }, [token, user?.city]);

  // ======================================
  // LOAD MENU
  // ======================================

  useEffect(() => {
    setDishes([]);

    if (!token || !restaurantId) {
      setMenuLoading(false);
      return;
    }

    let active = true;

    setMenuLoading(true);

    getMenu(token, restaurantId)
      .then(result => {
        if (active) {
          setDishes(result);
        }
      })
      .catch(() => {
        if (active) {
          toast.error(
            "Unable to load menu"
          );
        }
      })
      .finally(() => {
        if (active) {
          setMenuLoading(false);
        }
      });

    return () => {
      active = false;
    };

  }, [token, restaurantId]);

  // ======================================
  // UPDATE ITEM
  // ======================================

  async function changeQuantity(
    dishId: string,
    quantity: number
  ) {
    if (
      !token ||
      mutationLock.current
    ) {
      return;
    }

    mutationLock.current = true;

    setBusy(true);

    try {
      const result =
        await updateGroupItem(
          token,
          groupId,
          dishId,
          quantity
        );

      setGroup(result);

      toast.success(
        quantity === 0
          ? "Item removed"
          : "Group selection updated"
      );

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update item"
      );

    } finally {
      mutationLock.current = false;

      setBusy(false);

      void refresh();
    }
  }

  // ======================================
  // COPY INVITATION
  // ======================================

  async function copyInvitation() {
    try {
      const link =
        `${window.location.origin}/group/${groupId}`;

      await navigator.clipboard
        .writeText(link);

      setCopied(true);

      toast.success(
        "Invitation link copied"
      );

      setTimeout(
        () => setCopied(false),
        2000
      );

    } catch {
      toast.error(
        "Unable to copy invitation"
      );
    }
  }

  // ======================================
  // PREPARE CHECKOUT
  // ======================================

  async function handlePrepare() {
    if (
      !token ||
      !group?.isHost ||
      mutationLock.current
    ) {
      return;
    }

    mutationLock.current = true;

    setBusy(true);

    try {
      const result =
        await prepareGroup(
          token,
          groupId
        );

      setCheckout(result);

      setGroup(previous =>
        previous
          ? {
              ...previous,
              status: "READY"
            }
          : previous
      );

      toast.success(
        "Group selection is ready"
      );

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to prepare checkout"
      );

    } finally {
      mutationLock.current = false;

      setBusy(false);
    }
  }

  function continueWithGenie() {
    if (!checkout) return;

    const selection =
      checkout.items.map(
        item =>
          `${item.quantity} x ${item.dishId}`
      ).join(", ");

    const prompt =
      `Help me prepare my group meal. ` +
      `Selected dishes: ${selection}. ` +
      `Group budget: ₹${checkout.budget}. ` +
      `Check my current cart first. ` +
      `Do not remove existing items without asking. ` +
      `Revalidate all prices, diet and allergens. ` +
      `Prepare an order preview and wait for my explicit confirmation. ` +
      `Do not place the order automatically.`;

    sessionStorage.setItem(
      "twiggy_pending_prompt",
      prompt
    );

    router.push("/chat");
  }

  async function handleClose() {
    if (
      !token ||
      !group?.isHost ||
      mutationLock.current
    ) {
      return;
    }

    if (
      !window.confirm(
        "Close this group? Participants will no longer be able to edit it."
      )
    ) {
      return;
    }

    mutationLock.current = true;

    setBusy(true);

    try {
      setGroup(
        await closeGroup(
          token,
          groupId
        )
      );

      setCheckout(null);

      toast.success(
        "Group closed"
      );

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to close group"
      );

    } finally {
      mutationLock.current = false;

      setBusy(false);
    }
  }

  if (!token) {
    return (
      <DashboardShell>

        <div className="mx-auto max-w-md p-8 text-center">

          <Users
            size={45}
            className="mx-auto text-primary"
          />

          <h1 className="mt-4 text-xl font-black">

            Join your friend's group

          </h1>

          <p className="mt-2 text-sm text-muted">

            Log in first, then reopen
            the invitation link.

          </p>

          <button
            onClick={() =>
              router.push("/login")
            }
            className="mt-5 rounded-xl bg-primary px-6 py-3 font-bold text-white"
          >

            Log in

          </button>

        </div>

      </DashboardShell>
    );
  }

  if (loading) {
    return (
      <DashboardShell>

        <div className="flex min-h-80 items-center justify-center gap-3 text-muted">

          <Loader2
            className="animate-spin text-primary"
          />

          Loading group...

        </div>

      </DashboardShell>
    );
  }

  if (!group) {
    return (
      <DashboardShell>

        <div className="mx-auto max-w-md p-8 text-center">

          <XCircle
            size={40}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 font-bold">

            Unable to open group

          </h2>

          <p className="mt-2 text-sm text-muted">

            {error}

          </p>

          <button
            onClick={() =>
              router.push("/group")
            }
            className="mt-5 rounded-xl bg-primary px-5 py-3 font-bold text-white"
          >

            Back to groups

          </button>

        </div>

      </DashboardShell>
    );
  }

  const remainingSeconds =
    Math.max(
      0,

      Math.floor(
        (
          Date.parse(group.expiresAt) -
          now
        ) / 1000
      )
    );

  const expired =
    remainingSeconds === 0;

  const canEdit =
    group.status === "OPEN" &&
    !expired &&
    !error;

  const budgetPercentage =
    Math.min(
      100,

      group.subtotal /
      group.budget * 100
    );

  const filteredDishes =
    dishes.filter(dish =>
      dish.name.toLowerCase().includes(
        search.toLowerCase()
      )
    );

  return (
    <DashboardShell>

      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-8">

        {/* GROUP HEADER */}

        <section className="rounded-3xl bg-gradient-to-br from-slate-900 to-emerald-950 p-6 text-white shadow-lg">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>

              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">

                <Users size={16} />

                SHARED GROUP ORDER

              </div>

              <h1 className="mt-3 break-words text-3xl font-black">

                {group.title}

              </h1>

              <p className="mt-2 text-sm text-slate-300">

                {group.participants.length}
                {" "}participants · {group.city}

              </p>

            </div>

            <button
              onClick={copyInvitation}
              disabled={!canEdit}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-bold hover:bg-white/20 disabled:opacity-50"
            >

              {copied
                ? <Check size={18} />
                : <Copy size={18} />
              }

              {copied
                ? "Copied"
                : "Invite friends"
              }

            </button>

          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">

            <span className="rounded-full bg-white/10 px-3 py-2 text-xs font-bold">

              {expired
                ? "EXPIRED"
                : group.status
              }

            </span>

            <span className="flex items-center gap-2 text-xs text-slate-300">

              <Clock size={15} />

              {Math.floor(
                remainingSeconds / 60
              )}m{" "}

              {remainingSeconds % 60}s remaining

            </span>

          </div>

        </section>

        {error && (

          <div className="rounded-xl bg-red-500/10 p-4 text-sm text-red-600">

            {error}

          </div>

        )}

        {/* BUDGET */}

        <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm">

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">

            {[
              {
                label: "Group budget",
                value: group.budget
              },
              {
                label: "Food subtotal",
                value: group.subtotal
              },
              {
                label: "Remaining",
                value: group.remainingBudget
              }
            ].map(item => (

              <div
                key={item.label}
                className="rounded-2xl bg-background p-4"
              >

                <p className="text-xs text-muted">

                  {item.label}

                </p>

                <p className="mt-2 text-xl font-black">

                  {money(item.value)}

                </p>

              </div>

            ))}

          </div>

          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">

            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${budgetPercentage}%`
              }}
            />

          </div>

          <p className="mt-2 text-xs text-muted">

            {budgetPercentage.toFixed(1)}%
            {" "}of group budget selected

          </p>

        </section>

        <div className="grid gap-6 lg:grid-cols-3">

          {/* FOOD EXPLORER */}

          <section className="space-y-5 rounded-3xl border border-border bg-surface p-5 shadow-sm lg:col-span-2">

            <div>

              <h2 className="text-xl font-black">

                Explore food

              </h2>

              <p className="mt-1 text-xs text-muted">

                Add dishes to the shared selection

              </p>

            </div>

            <select
              value={restaurantId}
              disabled={!canEdit}
              onChange={event =>
                setRestaurantId(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-border bg-background p-3 text-sm"
            >

              <option value="">

                Select a restaurant

              </option>

              {restaurants.map(restaurant => (

                <option
                  key={restaurant.id}
                  value={restaurant.id}
                >

                  {restaurant.name}

                </option>

              ))}

            </select>

            <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3">

              <Search
                size={18}
                className="text-muted"
              />

              <input
                value={search}
                onChange={event =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="Search dishes"
                className="w-full bg-transparent py-3 text-sm outline-none"
              />

            </div>

            {menuLoading && (

              <Loader2
                className="mx-auto animate-spin text-primary"
              />

            )}

            <div className="grid gap-3 sm:grid-cols-2">

              {filteredDishes.map(dish => {
                const selected =
                  group.items.find(
                    item =>
                      item.isMine &&
                      item.dishId === dish.id
                  );

                return (

                  <div
                    key={dish.id}
                    className="rounded-2xl border border-border bg-background p-4 transition hover:border-primary/40"
                  >

                    <h3 className="text-sm font-bold">

                      {dish.name}

                    </h3>

                    <p className="mt-2 font-black text-primary">

                      {money(dish.price)}

                    </p>

                    <button
                      disabled={
                        busy ||
                        !canEdit
                      }
                      onClick={() =>
                        void changeQuantity(
                          dish.id,
                          (selected?.quantity ?? 0) + 1
                        )
                      }
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 py-2.5 text-xs font-bold text-primary hover:bg-primary/10 disabled:opacity-50"
                    >

                      <Plus size={16} />

                      Add to group

                    </button>

                  </div>

                );
              })}

            </div>

          </section>

          {/* GROUP SIDEBAR */}

          <div className="space-y-5">

            {/* PARTICIPANTS */}

            <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm">

              <div className="mb-4 flex items-center gap-2">

                <Users
                  size={20}
                  className="text-primary"
                />

                <h2 className="font-black">

                  Participants

                </h2>

              </div>

              <div className="space-y-4">

                {group.participants.map(
                  (participant, index) => (

                    <div
                      key={index}
                      className="flex items-center gap-3"
                    >

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-black text-primary">

                        {participant.name
                          .slice(0, 1)
                          .toUpperCase()}

                      </div>

                      <div className="min-w-0 flex-1">

                        <div className="flex items-center gap-1 text-sm font-bold">

                          {participant.name}

                          {participant.isHost && (

                            <Crown
                              size={15}
                              className="text-amber-500"
                            />

                          )}

                        </div>

                        <p className="text-xs text-muted">

                          {participant.isYou
                            ? "You"
                            : "Participant"
                          }

                        </p>

                      </div>

                      <p className="text-sm font-bold">

                        {money(
                          participant.contribution
                        )}

                      </p>

                    </div>

                  )
                )}

              </div>

            </section>

            {/* SHARED CART */}

            <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm">

              <div className="mb-5 flex items-center justify-between">

                <h2 className="flex items-center gap-2 font-black">

                  <ShoppingBag
                    size={20}
                    className="text-primary"
                  />

                  Shared selection

                </h2>

                <button
                  aria-label="Refresh group"
                  disabled={refreshing || busy}
                  onClick={() =>
                    void refresh(true)
                  }
                  className="rounded-lg border border-border p-2"
                >

                  <RefreshCw
                    size={16}
                    className={
                      refreshing
                        ? "animate-spin"
                        : ""
                    }
                  />

                </button>

              </div>

              {group.items.length === 0 && (

                <p className="py-8 text-center text-sm text-muted">

                  No food selected yet.

                </p>

              )}

              <div className="space-y-4">

                {group.items.map(
                  (item, index) => (

                    <div
                      key={`${item.dishId}-${index}`}
                      className="border-b border-border pb-4"
                    >

                      <p className="text-sm font-bold">

                        {item.name}

                      </p>

                      <p className="mt-1 text-xs text-muted">

                        Added by {item.addedBy}

                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">

                        <p className="text-sm font-black">

                          {money(item.itemTotal)}

                        </p>

                        {item.isMine && canEdit ? (

                          <div className="flex items-center gap-3">

                            <button
                              disabled={busy}
                              aria-label="Decrease quantity"
                              onClick={() =>
                                void changeQuantity(
                                  item.dishId,
                                  item.quantity - 1
                                )
                              }
                              className="rounded-lg border border-border p-1.5"
                            >

                              <Minus size={15} />

                            </button>

                            <span className="text-sm font-bold">

                              {item.quantity}

                            </span>

                            <button
                              disabled={busy}
                              aria-label="Increase quantity"
                              onClick={() =>
                                void changeQuantity(
                                  item.dishId,
                                  item.quantity + 1
                                )
                              }
                              className="rounded-lg border border-border p-1.5"
                            >

                              <Plus size={15} />

                            </button>

                          </div>

                        ) : (

                          <span className="text-xs text-muted">

                            Qty: {item.quantity}

                          </span>

                        )}

                      </div>

                    </div>

                  )
                )}

              </div>

              <div className="mt-5 flex items-center justify-between">

                <span className="flex items-center gap-2 font-bold">

                  <Wallet size={17} />

                  Subtotal

                </span>

                <span className="text-xl font-black">

                  {money(group.subtotal)}

                </span>

              </div>

              {group.isHost && canEdit && (

                <button
                  disabled={
                    busy ||
                    group.items.length === 0
                  }
                  onClick={() =>
                    void handlePrepare()
                  }
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-bold text-white disabled:opacity-50"
                >

                  {busy
                    ? <Loader2 size={18} className="animate-spin" />
                    : <ArrowRight size={18} />
                  }

                  Review group order

                </button>

              )}

              {checkout && !expired && (

                <div className="mt-4 rounded-xl bg-emerald-500/10 p-4">

                  <p className="text-sm font-bold text-emerald-600">

                    Group selection validated

                  </p>

                  <p className="mt-2 text-xs text-muted">

                    Estimated total:{" "}

                    {money(checkout.total)}

                  </p>

                  <button
                    onClick={continueWithGenie}
                    className="mt-4 w-full rounded-xl bg-primary py-3 text-sm font-bold text-white"
                  >

                    Continue with Genie

                  </button>

                </div>

              )}

              {!group.isHost && (

                <p className="mt-4 text-center text-xs text-muted">

                  Only the host can prepare
                  the group checkout.

                </p>

              )}

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-500/5 p-3">

                <ShieldCheck
                  size={17}
                  className="shrink-0 text-emerald-600"
                />

                <p className="text-[11px] text-muted">

                  All items must pass dietary,
                  allergen and budget checks.
                  Final ordering requires
                  explicit confirmation.

                </p>

              </div>

              {group.isHost &&
                group.status !== "CLOSED" && (

                <button
                  disabled={busy}
                  onClick={() =>
                    void handleClose()
                  }
                  className="mt-4 w-full rounded-xl border border-red-500/20 py-2.5 text-xs font-bold text-red-500"
                >

                  Close group

                </button>

              )}

            </section>

          </div>

        </div>

      </div>

    </DashboardShell>
  );
}