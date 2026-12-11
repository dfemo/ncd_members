"use client";

import { useState } from "react";
import { RevealList } from "@/components/RevealList";
import { Alert, PageHeader, PageLoader, Tabs } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/useApi";
import type { RevealRequest } from "@/lib/types";

export default function RequestsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"incoming" | "outgoing">("incoming");
  const incoming = useApi<RevealRequest[]>("/api/reveal-requests/incoming");
  const outgoing = useApi<RevealRequest[]>("/api/reveal-requests/outgoing");
  const current = tab === "incoming" ? incoming : outgoing;
  const pending = incoming.data?.filter((r) => r.status === "Pending").length ?? 0;

  return (
    <div>
      <PageHeader title="Contact requests" lead="Members' phone numbers, emails, birthdays and addresses are private until the member or their branch president agrees to share them." />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "incoming", label: "To review", count: pending }, { value: "outgoing", label: "Sent" }]} />
      {current.error && <Alert>{current.error}</Alert>}
      {current.loading && !current.data ? <PageLoader /> : current.data && (
        <RevealList items={current.data} mode={tab} meId={user?.id} onChange={() => { incoming.reload(); outgoing.reload(); }} />
      )}
    </div>
  );
}
