"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WishForm } from "@/components/WishForm";
import { Alert, Avatar, Button, Empty, Input, Modal, PageHeader, PageLoader, Pager, StatusBadge, Tabs } from "@/components/ui";
import { api, formatDate, qs } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Paged, Wish } from "@/lib/types";

export default function WishlistPage() {
  const [tab, setTab] = useState<"listed" | "mine">("listed");
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => { setDebounced(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const listed = useApi<Paged<Wish>>(tab === "listed" ? `/api/wishlist${qs({ q: debounced, page })}` : null);
  const mine = useApi<Wish[]>(tab === "mine" ? "/api/wishlist/mine" : null);

  return (
    <div>
      <PageHeader
        title="Wishlist"
        lead="Members asking for help. Pledge to support someone in any branch."
        action={<Button onClick={() => setCreating(true)}>Ask for help</Button>}
      />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "listed", label: "Open requests" }, { value: "mine", label: "My requests" }]} />

      {tab === "listed" ? (
        <>
          <div className="mb-6 rounded-[1.5rem] bg-white p-3">
            <Input type="search" placeholder="Search requests" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search requests" />
          </div>
          {listed.error && <Alert>{listed.error}</Alert>}
          {listed.loading && !listed.data ? <PageLoader /> : listed.data?.items.length === 0 ? (
            <Empty title="No open requests">When a member&apos;s request is approved by their branch president, it appears here.</Empty>
          ) : (
            <>
              <ul className="grid gap-4 md:grid-cols-2">
                {listed.data?.items.map((w) => <WishCard key={w.id} w={w} />)}
              </ul>
              {listed.data && <Pager page={page} pageSize={listed.data.pageSize} total={listed.data.total} onPage={setPage} />}
            </>
          )}
        </>
      ) : mine.loading && !mine.data ? <PageLoader /> : mine.data?.length === 0 ? (
        <Empty title="You haven't asked for anything yet" action={<Button onClick={() => setCreating(true)}>Ask for help</Button>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">{mine.data?.map((w) => <WishCard key={w.id} w={w} showStatus />)}</ul>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Ask for help">
        <WishForm
          submitLabel="Submit for approval"
          onSubmit={async (v) => {
            await api("/api/wishlist", { body: { ...v, category: v.category || null } });
            setCreating(false);
            setTab("mine");
            mine.reload();
          }}
        />
      </Modal>
    </div>
  );
}

function WishCard({ w, showStatus }: { w: Wish; showStatus?: boolean }) {
  return (
    <li>
      <Link href={`/wishlist/${w.id}`} className="flex h-full flex-col rounded-[1.5rem] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5">
        <div className="flex items-center gap-2">
          {w.category && <span className="rounded-full bg-soft px-2.5 py-1 text-xs">{w.category}</span>}
          {showStatus && <StatusBadge status={w.status} />}
          <span className="ml-auto text-xs text-muted">{formatDate(w.createdAt)}</span>
        </div>
        <p className="mt-4 text-lg">{w.title}</p>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{w.description}</p>
        <div className="mt-auto flex items-center gap-3 pt-5">
          <Avatar name={w.requesterName} url={w.requesterPhotoUrl} size={32} />
          <span className="text-xs text-muted">{w.requesterName} · {w.requesterBranch}</span>
          {w.pledgeCount > 0 && <span className="ml-auto rounded-full bg-rose/15 px-2.5 py-1 text-xs text-rose">{w.pledgeCount} pledged</span>}
        </div>
      </Link>
    </li>
  );
}
