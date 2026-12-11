"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BranchSelect } from "@/components/BranchSelect";
import { Alert, Avatar, Empty, Input, PageHeader, PageLoader, Pager } from "@/components/ui";
import { qs } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { MemberSummary, Paged } from "@/lib/types";

export default function DirectoryPage() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [branchId, setBranchId] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => { setDebounced(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const { data, error, loading } = useApi<Paged<MemberSummary>>(`/api/members${qs({ q: debounced, branchId, page, pageSize: 24 })}`);

  return (
    <div>
      <PageHeader title="Member directory" lead="Find youth members in every branch. Contact details are shared only with permission." />
      <div className="mb-6 grid gap-3 rounded-[1.5rem] bg-white p-3 sm:grid-cols-[1fr_260px]">
        <Input type="search" placeholder="Search by name, department or post" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search members" />
        <BranchSelect placeholder="All branches" value={branchId} onChange={(e) => { setBranchId(e.target.value); setPage(1); }} aria-label="Filter by branch" />
      </div>
      {error && <Alert>{error}</Alert>}
      {loading && !data ? <PageLoader /> : data && data.items.length === 0 ? (
        <Empty title="No members found">Try a different name or branch.</Empty>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">{data?.total ?? 0} member{data?.total === 1 ? "" : "s"}</p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data?.items.map((m) => (
              <li key={m.id}>
                <Link href={`/directory/${m.id}`} className="flex h-full flex-col items-center rounded-[1.5rem] bg-white p-6 text-center transition hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5">
                  <Avatar name={m.fullName} url={m.photoUrl} size={84} />
                  <p className="mt-4 font-medium">{m.title ? `${m.title} ` : ""}{m.fullName}</p>
                  <p className="text-sm text-muted">{m.branchName}</p>
                  {(m.department || m.post) && (
                    <p className="mt-3 rounded-full bg-soft px-3 py-1 text-xs">{[m.post, m.department].filter(Boolean).join(" · ")}</p>
                  )}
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
