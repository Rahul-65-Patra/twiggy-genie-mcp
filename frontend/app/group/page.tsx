"use client";

import {
  useState
} from "react";

import {
  useRouter
} from "next/navigation";

import {
  Users,
  Wallet,
  Link2,
  Plus,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Utensils,
  Clock
} from "lucide-react";

import { toast } from "sonner";

import DashboardShell from
  "@/components/layout/DashboardShell";

import { useAuth } from
  "@/context/AuthContext";

import { createGroup } from
  "@/lib/group-order";

export default function GroupPage() {
  const router = useRouter();

  const { token, user } = useAuth();

  const [title, setTitle] =
    useState("");

  const [budget, setBudget] =
    useState("");

  const [invitation, setInvitation] =
    useState("");

  const [busy, setBusy] =
    useState(false);

  async function handleCreate(
    event: React.FormEvent
  ) {
    event.preventDefault();

    if (!token) {
      router.push("/login");
      return;
    }

    const amount = Number(budget);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > (user?.budget ?? 500)
    ) {
      toast.error(
        "Enter a valid group budget"
      );

      return;
    }

    setBusy(true);

    try {
      const group =
        await createGroup(
          token,
          title.trim(),
          amount
        );

      toast.success(
        "Group created successfully"
      );

      router.push(
        `/group/${group.groupId}`
      );

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create group"
      );

    } finally {
      setBusy(false);
    }
  }

  function handleJoin(
    event: React.FormEvent
  ) {
    event.preventDefault();

    const value = invitation.trim();

    const groupId =
      value.split("/")
        .filter(Boolean)
        .pop() ?? "";

    if (
      !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
        .test(groupId)
    ) {
      toast.error(
        "Enter a valid invitation link"
      );

      return;
    }

    router.push(
      `/group/${groupId}`
    );
  }

  return (
    <DashboardShell>

      <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-8">

        {/* HERO */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-7 text-white shadow-xl sm:p-10">

          <Users className="absolute -bottom-8 -right-6 h-48 w-48 opacity-10" />

          <div className="relative">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-xs font-bold">

              <Users size={16} />

              GROUP ORDERING

            </div>

            <h1 className="max-w-xl text-3xl font-black tracking-tight sm:text-5xl">

              Good food.
              Better together.

            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-orange-50 sm:text-base">

              Invite your friends,
              build a shared food selection,
              and let Genie help you
              organize the perfect meal.

            </p>

          </div>

        </section>

        {/* FEATURE CARDS */}

        <div className="grid gap-4 sm:grid-cols-3">

          {[
            {
              icon: Users,
              title: "Invite friends",
              text: "Up to 10 participants"
            },
            {
              icon: Wallet,
              title: "Shared budget",
              text: "Keep spending under control"
            },
            {
              icon: ShieldCheck,
              title: "Safe ordering",
              text: "Diet and allergen protection"
            }
          ].map(feature => (

            <div
              key={feature.title}
              className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
            >

              <feature.icon
                size={25}
                className="text-primary"
              />

              <h3 className="mt-3 font-bold">

                {feature.title}

              </h3>

              <p className="mt-1 text-xs text-muted">

                {feature.text}

              </p>

            </div>

          ))}

        </div>

        <div className="grid gap-6 lg:grid-cols-2">

          {/* CREATE GROUP */}

          <form
            onSubmit={handleCreate}
            className="space-y-5 rounded-3xl border border-border bg-surface p-6 shadow-sm"
          >

            <div className="flex items-center gap-3">

              <div className="rounded-2xl bg-primary/10 p-3 text-primary">

                <Plus size={25} />

              </div>

              <div>

                <h2 className="text-xl font-black">

                  Create a group

                </h2>

                <p className="text-xs text-muted">

                  Become the group host

                </p>

              </div>

            </div>

            <div>

              <label className="mb-2 block text-sm font-bold">

                Group name

              </label>

              <input
                required
                minLength={3}
                maxLength={80}
                value={title}
                onChange={event =>
                  setTitle(event.target.value)
                }
                placeholder="Weekend Food Party"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-bold">

                Group budget (₹)

              </label>

              <input
                required
                type="number"
                min={1}
                max={user?.budget ?? 500}
                value={budget}
                onChange={event =>
                  setBudget(event.target.value)
                }
                placeholder="Enter group budget"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
              />

              <p className="mt-2 text-xs text-muted">

                Your meal budget: ₹
                {user?.budget ?? 500}

              </p>

            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 font-bold text-white transition hover:opacity-90 disabled:opacity-50"
            >

              {busy
                ? <Loader2 className="animate-spin" size={18} />
                : <Users size={18} />
              }

              Create group

              <ArrowRight size={18} />

            </button>

          </form>

          {/* JOIN GROUP */}

          <form
            onSubmit={handleJoin}
            className="space-y-5 rounded-3xl border border-border bg-surface p-6 shadow-sm"
          >

            <div className="flex items-center gap-3">

              <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-600">

                <Link2 size={25} />

              </div>

              <div>

                <h2 className="text-xl font-black">

                  Join a group

                </h2>

                <p className="text-xs text-muted">

                  Got an invitation from a friend?

                </p>

              </div>

            </div>

            <div>

              <label className="mb-2 block text-sm font-bold">

                Invitation link

              </label>

              <input
                required
                value={invitation}
                onChange={event =>
                  setInvitation(
                    event.target.value
                  )
                }
                placeholder="Paste your group link"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
              />

            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary bg-primary/5 px-5 py-3.5 font-bold text-primary transition hover:bg-primary/10"
            >

              Join group

              <ArrowRight size={18} />

            </button>

            <div className="flex items-center gap-2 text-xs text-muted">

              <Clock size={15} />

              Group invitations expire
              after two hours.

            </div>

          </form>

        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-muted">

          <Utensils size={15} />

          Powered by Twiggy Genie

        </div>

      </div>

    </DashboardShell>
  );
}