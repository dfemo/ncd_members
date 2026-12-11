"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ImagePicker } from "@/components/ImagePicker";
import { MarketplaceForm } from "@/components/MarketplaceForm";
import { Alert, Avatar, Button, Card, Field, Modal, PageLoader, StatusBadge, Textarea } from "@/components/ui";
import { api, errorMessage, formatDate } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { MarketplaceItem } from "@/lib/types";

export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const { data: item, setData, error, loading } = useApi<MarketplaceItem>(`/api/marketplace/${id}`);
  const [active, setActive] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  if (loading && !item) return <PageLoader />;
  if (error || !item) return <Alert>{error ?? "Item not found."}</Alert>;

  async function run(key: string, fn: () => Promise<MarketplaceItem>) {
    setBusy(key);
    setActionError(null);
    try { setData(await fn()); } catch (e) { setActionError(errorMessage(e)); } finally { setBusy(null); }
  }

  const setStatus = (status: string, recipientId?: string) =>
    run(status + (recipientId ?? ""), () => api<MarketplaceItem>(`/api/marketplace/${id}/status`, { method: "PUT", body: { status, recipientId: recipientId ?? null } }));

  const uploadImages = (files: File[]) => run("images", () => {
    const form = new FormData();
    files.forEach((f) => form.append("files", f));
    return api<MarketplaceItem>(`/api/marketplace/${id}/images`, { form });
  });

  const main = item.images[active] ?? item.images[0];

  return (
    <div className="space-y-6">
      <Link href="/marketplace" className="text-sm text-muted hover:text-ink">← Marketplace</Link>
      {actionError && <Alert>{actionError}</Alert>}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Card className="p-3 sm:p-3">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-rose/40 to-sun/40">
            {main && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={main.url} alt={item.title} className="h-full w-full object-cover" />
            )}
          </div>
          {(item.images.length > 1 || item.isMine) && (
            <div className="mt-3 flex flex-wrap items-center gap-2 px-1 pb-1">
              {item.images.map((img, i) => (
                <div key={img.id} className="relative">
                  <button onClick={() => setActive(i)} className={`overflow-hidden rounded-xl ring-2 ${i === active ? "ring-violet" : "ring-transparent"}`} aria-label={`Photo ${i + 1}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" className="h-16 w-16 object-cover" />
                  </button>
                  {item.isMine && (
                    <button
                      onClick={() => run("del" + img.id, () => api<MarketplaceItem>(`/api/marketplace/${id}/images/${img.id}`, { method: "DELETE" }))}
                      className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-ink text-xs text-white"
                      aria-label="Delete photo"
                    >✕</button>
                  )}
                </div>
              ))}
              {item.isMine && item.images.length < 6 && <ImagePicker multiple busy={busy === "images"} onFiles={(f) => uploadImages(f.slice(0, 6 - item.images.length))} />}
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={item.status} />
              {item.category && <span className="rounded-full bg-soft px-2.5 py-1 text-xs">{item.category}</span>}
              {item.condition && <span className="rounded-full bg-soft px-2.5 py-1 text-xs">{item.condition}</span>}
            </div>
            <h1 className="display mt-4 text-3xl">{item.title}</h1>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{item.description}</p>
            <Link href={`/directory/${item.ownerId}`} className="mt-6 flex items-center gap-3 rounded-2xl bg-soft p-3">
              <Avatar name={item.ownerName} url={item.ownerPhotoUrl} />
              <span className="text-sm">
                <span className="block font-medium">{item.ownerName}</span>
                <span className="block text-muted">{item.ownerBranch} · listed {formatDate(item.createdAt)}</span>
              </span>
            </Link>

            {!item.isMine && item.status === "Available" && (
              <div className="mt-6">
                {item.iAmInterested ? (
                  <div className="space-y-3">
                    <Alert tone="success">You&apos;ve shown interest. {item.ownerName.split(" ")[0]} will reach out if it&apos;s yours.</Alert>
                    <Button variant="outline" loading={busy === "uninterest"} onClick={() => run("uninterest", () => api<MarketplaceItem>(`/api/marketplace/${id}/interest`, { method: "DELETE" }))}>
                      Withdraw interest
                    </Button>
                  </div>
                ) : (
                  <form
                    className="space-y-3"
                    onSubmit={(e) => { e.preventDefault(); run("interest", () => api<MarketplaceItem>(`/api/marketplace/${id}/interest`, { body: { message: message || null } })); }}
                  >
                    <Field label="Message to the giver (optional)" htmlFor="msg">
                      <Textarea id="msg" maxLength={500} className="min-h-20" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Why it would help you, when you could pick it up…" />
                    </Field>
                    <Button type="submit" loading={busy === "interest"}>I&apos;m interested</Button>
                  </form>
                )}
              </div>
            )}

            {item.isMine && (
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => setEditing(true)}>Edit</Button>
                {item.status !== "Available" && <Button variant="outline" loading={busy === "Available"} onClick={() => setStatus("Available")}>Mark available</Button>}
                {item.status !== "Withdrawn" && <Button variant="ghost" loading={busy === "Withdrawn"} onClick={() => setStatus("Withdrawn")}>Withdraw listing</Button>}
              </div>
            )}
          </Card>

          {item.isMine && (
            <Card>
              <h2 className="text-xl">Interested members ({item.interests?.length ?? 0})</h2>
              {item.interests?.length ? (
                <ul className="mt-4 space-y-3">
                  {item.interests.map((x) => (
                    <li key={x.id} className="rounded-2xl bg-soft p-4">
                      <div className="flex items-center justify-between gap-3">
                        <Link href={`/directory/${x.userId}`} className="text-sm">
                          <span className="block font-medium">{x.userName}</span>
                          <span className="block text-muted">{x.branchName}</span>
                        </Link>
                        <div className="flex gap-2">
                          <Button variant="outline" className="px-3 py-1.5" loading={busy === "Reserved" + x.userId} onClick={() => setStatus("Reserved", x.userId)}>Reserve</Button>
                          <Button className="px-3 py-1.5" loading={busy === "Given" + x.userId} onClick={() => setStatus("Given", x.userId)}>Given</Button>
                        </div>
                      </div>
                      {x.message && <p className="mt-3 text-sm">“{x.message}”</p>}
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-sm text-muted">No one yet. Members will appear here when they show interest.</p>}
            </Card>
          )}
        </div>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit listing">
        <MarketplaceForm
          initial={{ title: item.title, description: item.description, category: item.category ?? "", condition: item.condition ?? "" }}
          submitLabel="Save changes"
          onSubmit={async (v) => {
            setData(await api<MarketplaceItem>(`/api/marketplace/${id}`, { method: "PUT", body: { ...v, category: v.category || null, condition: v.condition || null } }));
            setEditing(false);
          }}
        />
      </Modal>
    </div>
  );
}
