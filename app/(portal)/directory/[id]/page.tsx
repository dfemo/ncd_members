"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Alert, Avatar, Button, Card, Field, PageLoader, Textarea } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/useApi";
import type { MemberDetail } from "@/lib/types";

export default function MemberPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: m, error, loading, reload } = useApi<MemberDetail>(`/api/members/${id}`);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [reqError, setReqError] = useState<string | null>(null);

  if (loading && !m) return <PageLoader />;
  if (error || !m) return <Alert>{error ?? "Member not found."}</Alert>;
  const isMe = m.id === user?.id;

  async function requestReveal(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setReqError(null);
    try {
      await api("/api/reveal-requests", { body: { targetUserId: m!.id, reason } });
      setReason("");
      reload();
    } catch (err) {
      setReqError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Link href="/directory" className="text-sm text-muted hover:text-ink">← Directory</Link>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-violet-deep via-violet to-rose" aria-hidden />
          <div className="relative pt-12">
            <div className="rounded-full bg-white p-1.5 inline-block"><Avatar name={m.fullName} url={m.photoUrl} size={112} /></div>
            <h1 className="display mt-4 text-3xl">{m.title ? `${m.title} ` : ""}{m.fullName}</h1>
            <p className="text-muted">{m.branchName}</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Info label="Department" value={m.department ?? "None"} />
              <Info label="Post" value={m.post ?? "—"} />
              <Info label="Marital status" value={m.maritalStatus ?? "—"} />
              <Info label="Occupation" value={m.occupation ?? "—"} />
            </dl>
            {m.bio && <p className="mt-6 whitespace-pre-line text-sm leading-relaxed">{m.bio}</p>}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl">Contact details</h2>
          {m.sensitiveVisible ? (
            <dl className="mt-5 space-y-4">
              <Info label="Mobile" value={<a href={`tel:${m.phoneNumber}`} className="underline underline-offset-4">{m.phoneNumber}</a>} />
              <Info label="Email" value={m.email ? <a href={`mailto:${m.email}`} className="underline underline-offset-4">{m.email}</a> : "—"} />
              <Info label="Birthday" value={m.birthday ?? "—"} />
              <Info label="Address" value={m.address ?? "—"} />
            </dl>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="rounded-2xl bg-soft p-4">
                <p className="text-xs text-muted">Mobile</p>
                <p className="font-mono text-lg tracking-wider">{m.phoneNumber}</p>
                <p className="mt-3 text-xs text-muted">Email, birthday and address are hidden.</p>
              </div>
              {m.myRevealRequestStatus === "Pending" ? (
                <Alert tone="info">Your request is waiting for {m.fullName.split(" ")[0]} or their branch president to respond.</Alert>
              ) : (
                <form onSubmit={requestReveal} className="space-y-4">
                  {m.myRevealRequestStatus === "Rejected" && <Alert tone="warning">Your last request was declined. You can ask again with more context.</Alert>}
                  {reqError && <Alert>{reqError}</Alert>}
                  <Field label="Ask to see contact details" htmlFor="reason" hint={`${m.fullName.split(" ")[0]} or the president of ${m.branchName} will decide.`}>
                    <Textarea id="reason" required minLength={5} maxLength={500} placeholder="Why would you like to connect?" value={reason} onChange={(e) => setReason(e.target.value)} />
                  </Field>
                  <Button type="submit" loading={busy}>Send request</Button>
                </form>
              )}
            </div>
          )}
          {isMe && <p className="mt-4 text-xs text-muted">This is how other members see your profile. <Link href="/profile" className="underline">Edit profile</Link></p>}
        </Card>
      </div>

      {m.gallery.length > 0 && (
        <Card>
          <h2 className="mb-4 text-xl">Photos</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {m.gallery.map((g) => (
              <li key={g.id}>
                <a href={g.url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.url} alt="" className="aspect-square w-full rounded-2xl object-cover" />
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5">{value}</dd>
    </div>
  );
}
