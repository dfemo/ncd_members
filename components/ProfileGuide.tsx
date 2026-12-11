"use client";

import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Lookups, Me } from "@/lib/types";
import { Alert, Button, Field, Input, Modal, Select } from "./ui";

/** Shown after sign-in until the member has completed their profile. */
export function ProfileGuide() {
  const { user } = useAuth();
  if (!user || user.profileCompleted) return null;
  return <GuideForm user={user} />;
}

function GuideForm({ user }: { user: Me }) {
  const { setUser } = useAuth();
  const [lookups, setLookups] = useState<Lookups | null>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const p = user.profile;
  const [form, setForm] = useState({
    departmentId: p.departmentId ?? "", postId: p.postId ?? "", titleId: p.titleId ?? "",
    maritalStatusId: p.maritalStatusId ?? "", dateOfBirth: p.dateOfBirth ?? "", gender: p.gender as string,
  });

  useEffect(() => {
    api<Lookups>("/api/lookups").then(setLookups).catch((e) => setError(errorMessage(e)));
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (step === 0) return setStep(1);
    setBusy(true);
    setError(null);
    try {
      const me = await api<Me>("/api/profile", {
        method: "PUT",
        body: {
          departmentId: form.departmentId || null,
          postId: form.postId || null,
          titleId: form.titleId || null,
          maritalStatusId: form.maritalStatusId || null,
          dateOfBirth: form.dateOfBirth || null,
          gender: form.gender,
        },
      });
      setUser(me);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <Modal open title={step === 0 ? `Welcome, ${user.fullName.split(" ")[0]}!` : "A few more details"}>
      <p className="-mt-2 mb-6 text-sm text-muted">
        {step === 0
          ? "Let's set up your profile so your branch knows where you serve."
          : "Your birthday stays private: only your branch and district leadership see it, so they can celebrate with you."}
      </p>
      <div className="mb-6 flex gap-2" aria-hidden>
        <span className="h-1.5 flex-1 rounded-full bg-violet" />
        <span className={`h-1.5 flex-1 rounded-full ${step === 1 ? "bg-violet" : "bg-soft"}`} />
      </div>
      <form onSubmit={save} className="space-y-5">
        {error && <Alert>{error}</Alert>}
        {step === 0 ? (
          <>
            <Field label="Department" htmlFor="dept" hint="Choose “None” if you're not in a department yet.">
              <Select id="dept" value={form.departmentId} onChange={set("departmentId")}>
                <option value="">None</option>
                {lookups?.Department.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
            <Field label="Post (if any)" htmlFor="post">
              <Select id="post" value={form.postId} onChange={set("postId")}>
                <option value="">No post</option>
                {lookups?.Post.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
            <Field label="Title (if any)" htmlFor="title">
              <Select id="title" value={form.titleId} onChange={set("titleId")}>
                <option value="">No title</option>
                {lookups?.Title.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
          </>
        ) : (
          <>
            <Field label="Marital status" htmlFor="marital">
              <Select id="marital" required value={form.maritalStatusId} onChange={set("maritalStatusId")}>
                <option value="">Select…</option>
                {lookups?.MaritalStatus.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
            <Field label="Date of birth" htmlFor="dob">
              <Input id="dob" type="date" required max={today} value={form.dateOfBirth} onChange={set("dateOfBirth")} />
            </Field>
            <Field label="Gender" htmlFor="gender">
              <Select id="gender" value={form.gender} onChange={set("gender")}>
                <option value="Unspecified">Prefer not to say</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </Select>
            </Field>
          </>
        )}
        <div className="flex justify-between gap-3 pt-2">
          {step === 1 ? <Button type="button" variant="ghost" onClick={() => setStep(0)}>Back</Button> : <span />}
          <Button type="submit" loading={busy}>{step === 0 ? "Continue" : "Finish"}</Button>
        </div>
      </form>
    </Modal>
  );
}
