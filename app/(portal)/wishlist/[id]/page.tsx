"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { WishForm } from "@/components/WishForm";
import { Alert, Avatar, Button, Card, Field, Modal, PageLoader, StatusBadge, Textarea } from "@/components/ui";
import { api, errorMessage, formatDate } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Wish } from "@/lib/types";

export default function WishPage() {
  const { id } = useParams<{ id: string }>();
  const { data: w, setData, error, loading } = useApi<Wish>(`/api/wishlist/${id}`);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  if (loading && !w) return <PageLoader />;
  if (error || !w) return <Alert>{error ?? "Request not found."}</Alert>;

  async function run(key: string, fn: () => Promise<Wish>) {
    setBusy(key);
    setActionError(null);
    try { setData(await fn()); } catch (e) { setActionError(errorMessage(e)); } finally { setBusy(null); }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/wishlist" className="text-sm text-muted hover:text-ink">← Wishlist</Link>
      {actionError && <Alert>{actionError}</Alert>}
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={w.status} />
          {w.category && <span className="rounded-full bg-soft px-2.5 py-1 text-xs">{w.category}</span>}
          <span className="ml-auto text-xs text-muted">{formatDate(w.createdAt)}</span>
        </div>
        <h1 className="display mt-4 text-3xl">{w.title}</h1>
        <p className="mt-4 whitespace-pre-line leading-relaxed">{w.description}</p>
        <Link href={`/directory/${w.requesterId}`} className="mt-6 flex items-center gap-3 rounded-2xl bg-soft p-3">
          <Avatar name={w.requesterName} url={w.requesterPhotoUrl} />
          <span className="text-sm"><span className="block font-medium">{w.requesterName}</span><span className="block text-muted">{w.requesterBranch}</span></span>
        </Link>
        {w.reviewNote && w.isMine && <Alert tone={w.status === "Rejected" ? "warning" : "info"}><span className="font-medium">Note from your president:</span> {w.reviewNote}</Alert>}

        {w.isMine ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {(w.status === "PendingApproval" || w.status === "Rejected") && <Button variant="outline" onClick={() => setEditing(true)}>{w.status === "Rejected" ? "Edit and resubmit" : "Edit"}</Button>}
            {w.status === "Listed" && <Button loading={busy === "done"} onClick={() => run("done", () => api<Wish>(`/api/wishlist/${id}/fulfilled`, { method: "POST" }))}>Mark as fulfilled</Button>}
            {w.status !== "Withdrawn" && w.status !== "Fulfilled" && (
              <Button variant="ghost" loading={busy === "withdraw"} onClick={() => run("withdraw", () => api<Wish>(`/api/wishlist/${id}/withdraw`, { method: "POST" }))}>Withdraw</Button>
            )}
          </div>
        ) : w.status === "Listed" && (
          <div className="mt-6">
            {w.iPledged ? (
              <div className="space-y-3">
                <Alert tone="success">Thank you for pledging. {w.requesterName.split(" ")[0]} has been told you want to help.</Alert>
                <Button variant="outline" loading={busy === "unpledge"} onClick={() => run("unpledge", () => api<Wish>(`/api/wishlist/${id}/pledge`, { method: "DELETE" }))}>Withdraw pledge</Button>
              </div>
            ) : (
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run("pledge", () => api<Wish>(`/api/wishlist/${id}/pledge`, { body: { message: message || null } })); }}>
                <Field label="How can you help? (optional)" htmlFor="pmsg">
                  <Textarea id="pmsg" maxLength={500} className="min-h-20" value={message} onChange={(e) => setMessage(e.target.value)} />
                </Field>
                <Button type="submit" loading={busy === "pledge"}>Pledge to help</Button>
              </form>
            )}
          </div>
        )}
      </Card>

      {w.pledges && w.pledges.length > 0 && (
        <Card>
          <h2 className="text-xl">Pledges ({w.pledges.length})</h2>
          <ul className="mt-4 space-y-3">
            {w.pledges.map((p) => (
              <li key={p.id} className="rounded-2xl bg-soft p-4 text-sm">
                <Link href={`/directory/${p.userId}`} className="font-medium">{p.userName}</Link> <span className="text-muted">· {p.branchName}</span>
                {p.message && <p className="mt-2">“{p.message}”</p>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit request">
        <WishForm
          initial={{ title: w.title, description: w.description, category: w.category ?? "" }}
          submitLabel="Save and submit"
          onSubmit={async (v) => {
            setData(await api<Wish>(`/api/wishlist/${id}`, { method: "PUT", body: { ...v, category: v.category || null } }));
            setEditing(false);
          }}
        />
      </Modal>
    </div>
  );
}
