"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ImagePicker } from "@/components/ImagePicker";
import { Alert, Avatar, Button, Card, Field, Input, PageHeader, Select, Textarea } from "@/components/ui";
import { api, errorMessage, ROLE_LABEL, STATUS_LABEL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Lookups, Me } from "@/lib/types";

const MAX_GALLERY = 5;

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [lookups, setLookups] = useState<Lookups | null>(null);
  const [form, setForm] = useState<Record<string, string>>(() => toForm(user));
  // Re-sync the form when the saved profile changes (not on photo uploads).
  const savedKey = JSON.stringify(toForm(user));
  const [formFor, setFormFor] = useState(savedKey);
  if (savedKey !== formFor) {
    setFormFor(savedKey);
    setForm(toForm(user));
  }
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [pwMsg, setPwMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  useEffect(() => { api<Lookups>("/api/lookups").then(setLookups).catch(() => {}); }, []);

  if (!user) return null;
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setSaved(false); setForm({ ...form, [k]: e.target.value }); };
  const nul = (s: string) => (s ? s : null);

  async function run(key: string, fn: () => Promise<Me>) {
    setBusy(key);
    setError(null);
    try { setUser(await fn()); return true; } catch (e) { setError(errorMessage(e)); return false; } finally { setBusy(null); }
  }

  const upload = (path: string, key: string) => (files: File[]) => {
    const fd = new FormData();
    fd.append("file", files[0]!);
    run(key, () => api<Me>(path, { form: fd }));
  };

  return (
    <div className="space-y-6">
      <PageHeader title="My profile" lead={user.status !== "Active" ? <>Status: {STATUS_LABEL[user.status]} · <Link href="/" className="underline">see progress</Link></> : undefined} />
      {error && <Alert>{error}</Alert>}
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="space-y-6">
          <Card className="text-center">
            <div className="flex justify-center"><Avatar name={user.fullName} url={user.photoUrl} size={128} /></div>
            <p className="mt-4 text-xl">{user.fullName}</p>
            <p className="text-sm text-muted">{user.branchName} · {user.phoneNumber}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-1">
              {user.roles.map((r) => <span key={r} className="rounded-full bg-soft px-2.5 py-1 text-xs">{ROLE_LABEL[r]}</span>)}
            </div>
            <div className="mt-5"><ImagePicker label={user.photoUrl ? "Change photo" : "Upload photo"} busy={busy === "photo"} onFiles={upload("/api/profile/photo", "photo")} /></div>
          </Card>
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg">Photos</h2>
              <span className="text-xs text-muted">{user.gallery.length}/{MAX_GALLERY}</span>
            </div>
            <ul className="grid grid-cols-3 gap-2">
              {user.gallery.map((g) => (
                <li key={g.id} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.url} alt="" className="aspect-square w-full rounded-xl object-cover" />
                  <button
                    onClick={() => run("del" + g.id, () => api<Me>(`/api/profile/gallery/${g.id}`, { method: "DELETE" }))}
                    className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-ink text-xs text-white"
                    aria-label="Remove photo"
                  >✕</button>
                </li>
              ))}
            </ul>
            {user.gallery.length < MAX_GALLERY && (
              <div className="mt-3"><ImagePicker label="Add photo" busy={busy === "gallery"} onFiles={upload("/api/profile/gallery", "gallery")} /></div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-5 text-xl">Details</h2>
            <form
              className="grid gap-5 sm:grid-cols-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await run("save", () => api<Me>("/api/profile", {
                  method: "PUT",
                  body: {
                    email: form.email ?? "", departmentId: nul(form.departmentId), postId: nul(form.postId), titleId: nul(form.titleId),
                    maritalStatusId: nul(form.maritalStatusId), dateOfBirth: nul(form.dateOfBirth), gender: form.gender,
                    occupation: nul(form.occupation), address: nul(form.address), bio: nul(form.bio),
                  },
                }));
                setSaved(ok);
              }}
            >
              <LookupSelect label="Title" k="titleId" none="No title" items={lookups?.Title} form={form} set={set} />
              <LookupSelect label="Department" k="departmentId" none="None" items={lookups?.Department} form={form} set={set} />
              <LookupSelect label="Post" k="postId" none="No post" items={lookups?.Post} form={form} set={set} />
              <LookupSelect label="Marital status" k="maritalStatusId" none="Select…" items={lookups?.MaritalStatus} form={form} set={set} required />
              <Field label="Date of birth" htmlFor="dob"><Input id="dob" type="date" required value={form.dateOfBirth ?? ""} onChange={set("dateOfBirth")} /></Field>
              <Field label="Gender" htmlFor="gender">
                <Select id="gender" value={form.gender ?? "Unspecified"} onChange={set("gender")}>
                  <option value="Unspecified">Prefer not to say</option><option value="Male">Male</option><option value="Female">Female</option>
                </Select>
              </Field>
              <Field label="Email" htmlFor="email"><Input id="email" type="email" value={form.email ?? ""} onChange={set("email")} /></Field>
              <Field label="Occupation" htmlFor="occ"><Input id="occ" value={form.occupation ?? ""} onChange={set("occupation")} /></Field>
              <div className="sm:col-span-2"><Field label="Address" htmlFor="addr" hint="Private: only your branch leadership sees it."><Input id="addr" value={form.address ?? ""} onChange={set("address")} /></Field></div>
              <div className="sm:col-span-2"><Field label="About me" htmlFor="bio"><Textarea id="bio" maxLength={600} value={form.bio ?? ""} onChange={set("bio")} /></Field></div>
              <div className="flex items-center gap-3 sm:col-span-2">
                <Button type="submit" loading={busy === "save"}>Save changes</Button>
                {saved && <span className="text-sm text-emerald-700">Saved</span>}
              </div>
            </form>
          </Card>

          <Card>
            <h2 className="mb-5 text-xl">Change password</h2>
            <form
              className="grid gap-5 sm:grid-cols-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setPwMsg(null);
                try {
                  await api("/api/auth/change-password", { body: pw });
                  setPw({ currentPassword: "", newPassword: "" });
                  setPwMsg({ tone: "success", text: "Password updated." });
                } catch (err) { setPwMsg({ tone: "error", text: errorMessage(err) }); }
              }}
            >
              {pwMsg && <div className="sm:col-span-2"><Alert tone={pwMsg.tone}>{pwMsg.text}</Alert></div>}
              <Field label="Current password" htmlFor="cur"><Input id="cur" type="password" required autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
              <Field label="New password" htmlFor="new"><Input id="new" type="password" required minLength={8} autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
              <div className="sm:col-span-2"><Button type="submit" variant="dark">Update password</Button></div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

function toForm(user: Me | null): Record<string, string> {
  if (!user) return {};
  const p = user.profile;
  return {
    email: user.email ?? "", departmentId: p.departmentId ?? "", postId: p.postId ?? "", titleId: p.titleId ?? "",
    maritalStatusId: p.maritalStatusId ?? "", dateOfBirth: p.dateOfBirth ?? "", gender: p.gender,
    occupation: p.occupation ?? "", address: p.address ?? "", bio: p.bio ?? "",
  };
}

function LookupSelect({ label, k, none, items, form, set, required }: {
  label: string; k: string; none: string; items?: { id: string; name: string }[];
  form: Record<string, string>; set: (k: string) => (e: React.ChangeEvent<HTMLSelectElement>) => void; required?: boolean;
}) {
  return (
    <Field label={label} htmlFor={k}>
      <Select id={k} required={required} value={form[k] ?? ""} onChange={set(k)}>
        <option value="">{none}</option>
        {items?.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
      </Select>
    </Field>
  );
}
