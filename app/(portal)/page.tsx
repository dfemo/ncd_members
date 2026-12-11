"use client";

import Link from "next/link";
import { Avatar, Card, StatusBadge } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/useApi";
import type { MarketplaceItem, Paged, RevealRequest, Wish } from "@/lib/types";

const QUICK = [
  { href: "/directory", label: "Find members", title: "Directory", n: "01", tone: "bg-ember" },
  { href: "/marketplace", label: "Give & receive", title: "Marketplace", n: "02", tone: "bg-rose" },
  { href: "/wishlist", label: "Ask for help", title: "Wishlist", n: "03", tone: "bg-violet" },
];

export default function HomePage() {
  const { user } = useAuth();
  const items = useApi<Paged<MarketplaceItem>>("/api/marketplace?pageSize=4");
  const wishes = useApi<Paged<Wish>>("/api/wishlist?pageSize=4");
  const incoming = useApi<RevealRequest[]>("/api/reveal-requests/incoming?pendingOnly=true");
  if (!user) return null;
  const pending = incoming.data?.length ?? 0;

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden px-6 py-10 sm:px-10">
        <div className="pointer-events-none absolute -right-16 -top-10 h-56 w-56 rotate-12 rounded-[2.5rem] bg-sun" aria-hidden />
        <div className="pointer-events-none absolute -right-4 top-6 h-56 w-56 rotate-[-6deg] rounded-[2.5rem] bg-rose" aria-hidden />
        <div className="pointer-events-none absolute right-10 top-16 h-48 w-48 rotate-[-14deg] rounded-[2.5rem] bg-violet-deep" aria-hidden />
        <div className="relative max-w-xl">
          <p className="text-sm text-muted">{user.branchName}</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Hello, {user.fullName.split(" ")[0]}</h1>
          <p className="mt-3 text-muted">Here&apos;s what&apos;s happening across the district.</p>
          {pending > 0 && (
            <Link href="/requests" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sun/40 px-4 py-2 text-sm">
              {pending} request{pending > 1 ? "s" : ""} to view contact details need your decision →
            </Link>
          )}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {QUICK.map((q) => (
          <Link key={q.href} href={q.href} className="group rounded-[1.5rem] bg-white p-3 pt-6 transition hover:-translate-y-1">
            <p className="mb-10 px-3 text-lg">{q.title}</p>
            <div className={`relative rounded-2xl ${q.tone} p-5 text-white`}>
              <p className="text-sm text-white/85">{q.label}</p>
              <p className="mt-3 text-6xl font-light leading-none">{q.n}</p>
              <span className="absolute bottom-4 right-4 transition group-hover:translate-x-1" aria-hidden>→</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl">New in the marketplace</h2>
            <Link href="/marketplace" className="text-sm text-muted hover:text-ink">See all</Link>
          </div>
          {items.data?.items.length ? (
            <ul className="divide-y divide-line">
              {items.data.items.map((i) => (
                <li key={i.id}>
                  <Link href={`/marketplace/${i.id}`} className="flex items-center gap-4 py-3">
                    {i.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={i.images[0].url} alt="" className="h-14 w-14 rounded-xl object-cover" />
                    ) : <span className="h-14 w-14 rounded-xl bg-rose/30" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{i.title}</span>
                      <span className="block text-xs text-muted">{i.ownerName} · {i.ownerBranch}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="py-6 text-sm text-muted">{items.loading ? "Loading…" : "Nothing listed yet."}</p>}
        </Card>
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl">Members asking for help</h2>
            <Link href="/wishlist" className="text-sm text-muted hover:text-ink">See all</Link>
          </div>
          {wishes.data?.items.length ? (
            <ul className="divide-y divide-line">
              {wishes.data.items.map((w) => (
                <li key={w.id}>
                  <Link href={`/wishlist/${w.id}`} className="flex items-center gap-4 py-3">
                    <Avatar name={w.requesterName} url={w.requesterPhotoUrl} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{w.title}</span>
                      <span className="block text-xs text-muted">{w.requesterName} · {w.requesterBranch}</span>
                    </span>
                    <StatusBadge status={w.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="py-6 text-sm text-muted">{wishes.loading ? "Loading…" : "No open requests right now."}</p>}
        </Card>
      </div>
    </div>
  );
}
