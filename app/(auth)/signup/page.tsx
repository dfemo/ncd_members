"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/AuthShell";
import { BranchSelect } from "@/components/BranchSelect";
import { Alert, Button, Field, Input } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthResponse } from "@/lib/types";

export default function SignupPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [form, setForm] = useState({ fullName: "", phoneNumber: "", email: "", branchId: "", password: "", confirm: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) return setError("Passwords don't match.");
    setBusy(true);
    setError(null);
    try {
      const res = await api<AuthResponse>("/api/auth/signup", {
        body: { fullName: form.fullName, phoneNumber: form.phoneNumber, email: form.email || null, branchId: form.branchId, password: form.password },
      });
      signIn(res);
      router.replace("/");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Join the youth"
      lead="Your branch president will review your request, then the district gives final approval."
      footer={<>Already a member? <Link href="/login" className="text-ink underline underline-offset-4">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <Field label="Full name" htmlFor="fullName">
          <Input id="fullName" required minLength={3} autoComplete="name" value={form.fullName} onChange={set("fullName")} />
        </Field>
        <Field label="Mobile number" htmlFor="phone" hint="You'll use this to log in.">
          <Input id="phone" type="tel" required autoComplete="tel" value={form.phoneNumber} onChange={set("phoneNumber")} placeholder="0803 123 4567" />
        </Field>
        <Field label="Branch" htmlFor="branch">
          <BranchSelect id="branch" required value={form.branchId} onChange={set("branchId")} />
        </Field>
        <Field label="Email (optional)" htmlFor="email">
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Password" htmlFor="password" hint="At least 8 characters.">
            <Input id="password" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={set("password")} />
          </Field>
          <Field label="Confirm password" htmlFor="confirm">
            <Input id="confirm" type="password" required minLength={8} autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
          </Field>
        </div>
        <Button type="submit" loading={busy} className="w-full py-3.5">Create account</Button>
      </form>
    </AuthShell>
  );
}
