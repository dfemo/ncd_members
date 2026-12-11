"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImagePicker } from "@/components/ImagePicker";
import { MarketplaceForm } from "@/components/MarketplaceForm";
import { Card, PageHeader } from "@/components/ui";
import { api } from "@/lib/api";
import type { MarketplaceItem } from "@/lib/types";

export default function NewItemPage() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/marketplace" className="text-sm text-muted hover:text-ink">← Marketplace</Link>
      <PageHeader title="List an item" lead="Visible only to signed-in members of the district." />
      <Card>
        <MarketplaceForm
          submitLabel="Publish listing"
          onSubmit={async (v) => {
            const item = await api<MarketplaceItem>("/api/marketplace", { body: { ...v, category: v.category || null, condition: v.condition || null } });
            if (files.length) {
              const form = new FormData();
              files.forEach((f) => form.append("files", f));
              await api(`/api/marketplace/${item.id}/images`, { form });
            }
            router.replace(`/marketplace/${item.id}`);
          }}
        >
          <div>
            <p className="mb-2 text-sm font-medium">Photos <span className="font-normal text-muted">(up to 6)</span></p>
            <div className="flex flex-wrap items-center gap-3">
              {files.map((f, i) => (
                <div key={i} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={URL.createObjectURL(f)} alt="" className="h-20 w-20 rounded-xl object-cover" />
                  <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-ink text-xs text-white" aria-label="Remove photo">✕</button>
                </div>
              ))}
              {files.length < 6 && <ImagePicker multiple onFiles={(f) => setFiles([...files, ...f].slice(0, 6))} />}
            </div>
          </div>
        </MarketplaceForm>
      </Card>
    </div>
  );
}
