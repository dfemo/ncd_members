"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, Avatar, Button, Empty, Input, PageHeader, PageLoader, Pager, Select, StatusBadge, Tabs } from "@/components/ui";
import { qs } from "@/lib/api";
import { MARKET_CATEGORIES } from "@/lib/constants";
import { useApi } from "@/lib/useApi";
import type { MarketplaceItem, Paged } from "@/lib/types";

export default function MarketplacePage() {
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => { setDebounced(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const { data, error, loading } = useApi<Paged<MarketplaceItem>>(
    `/api/marketplace${qs({ q: debounced, category, mine: tab === "mine" || undefined, page })}`,
  );

  return (
    <div>
      <PageHeader
        title="Marketplace"
        lead="Give away things you no longer need to members in any branch, free of charge."
        action={<Link href="/marketplace/new"><Button>List an item</Button></Link>}
      />
      <Tabs value={tab} onChange={(v) => { setTab(v); setPage(1); }} tabs={[{ value: "all", label: "Available" }, { value: "mine", label: "My listings" }]} />
      <div className="mb-6 grid gap-3 rounded-[1.5rem] bg-white p-3 sm:grid-cols-[1fr_220px]">
        <Input type="search" placeholder="Search items" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search items" />
        <Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Category">
          <option value="">All categories</option>
          {MARKET_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </div>
      {error && <Alert>{error}</Alert>}
      {loading && !data ? <PageLoader /> : data?.items.length === 0 ? (
        <Empty title={tab === "mine" ? "You haven't listed anything" : "Nothing here yet"} action={<Link href="/marketplace/new"><Button>List an item</Button></Link>}>
          Clothes, books, gadgets, furniture: if you no longer need it, someone in the district might.
        </Empty>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data?.items.map((i) => (
              <li key={i.id}>
                <Link href={`/marketplace/${i.id}`} className="block h-full overflow-hidden rounded-[1.5rem] bg-white p-3 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-rose/40 to-sun/40">
                    {i.images[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={i.images[0].url} alt="" className="h-full w-full object-cover" />
                    )}
                    {i.category && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs">{i.category}</span>}
                    {tab === "mine" && <span className="absolute right-3 top-3"><StatusBadge status={i.status} /></span>}
                  </div>
                  <div className="px-2 pb-1 pt-4">
                    <p className="font-medium">{i.title}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                      <Avatar name={i.ownerName} url={i.ownerPhotoUrl} size={24} />
                      <span className="truncate">{i.ownerName} · {i.ownerBranch}</span>
                      {i.interestCount > 0 && <span className="ml-auto shrink-0">{i.interestCount} interested</span>}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {data && <Pager page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
        </>
      )}
    </div>
  );
}
