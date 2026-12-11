"use client";

import { useAuth } from "@/lib/auth";
import { Button, Card } from "./ui";

const STEPS = [
  { key: "signup", label: "Account created" },
  { key: "branch", label: "Branch president review" },
  { key: "district", label: "District final approval" },
];

/** What a member sees until they are fully approved. */
export function PendingStatus() {
  const { user, refresh } = useAuth();
  if (!user) return null;
  const done = user.status === "PendingDistrictApproval" ? 2 : 1;

  if (user.status === "Rejected" || user.status === "Suspended") {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <h1 className="display text-3xl">{user.status === "Rejected" ? "Your request wasn't approved" : "Your account is suspended"}</h1>
        {user.rejectionReason && <p className="mt-4 rounded-xl bg-soft p-4 text-sm">{user.rejectionReason}</p>}
        <p className="mt-4 text-sm text-muted">Please speak with your branch president at {user.branchName}.</p>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-xl">
      <h1 className="display text-3xl">Almost there, {user.fullName.split(" ")[0]}</h1>
      <p className="mt-2 text-muted">
        Your request to join <strong className="font-medium text-ink">{user.branchName}</strong> is being reviewed.
        You&apos;ll have full access once the district approves it.
      </p>
      <ol className="mt-8 space-y-4">
        {STEPS.map((s, i) => {
          const state = i < done ? "done" : i === done ? "current" : "todo";
          return (
            <li key={s.key} className="flex items-center gap-4">
              <span className={`grid h-9 w-9 place-items-center rounded-full text-sm ${state === "done" ? "bg-violet text-white" : state === "current" ? "bg-sun" : "bg-soft text-muted"}`}>
                {state === "done" ? "✓" : i + 1}
              </span>
              <span className={state === "todo" ? "text-muted" : ""}>
                {s.label}
                {state === "current" && <span className="ml-2 text-xs text-muted">in progress</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <Button variant="outline" className="mt-8" onClick={() => refresh()}>Check again</Button>
    </Card>
  );
}
