"use client";

import { useRef } from "react";
import { Button } from "./ui";

export function ImagePicker({ onFiles, disabled, multiple, label = "Add photos", busy }: { onFiles: (files: File[]) => void; disabled?: boolean; multiple?: boolean; label?: string; busy?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/heic"
        multiple={multiple}
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
      <Button type="button" variant="outline" disabled={disabled} loading={busy} onClick={() => ref.current?.click()}>{label}</Button>
    </>
  );
}
