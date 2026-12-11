"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ROLE_LABEL, tokenStore } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Avatar } from "./ui";

const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://localhost:3002";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/directory", label: "Directory" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/requests", label: "Requests" },
];

export function PortalNav({ active }: { active: boolean }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenu(false);
  }
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  if (!user) return null;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const leadership = user.roles.filter((r) => r !== "Member");

  // Single sign-in: hand the session to the admin portal through the URL fragment (never sent to a server).
  const openAdmin = () => {
    const t = tokenStore.get();
    window.open(`${ADMIN_URL}/login#handoff=${encodeURIComponent(t ?? "")}`, "_blank", "noopener");
  };

  return (
    <>
      <header className="flex items-center justify-between gap-4 rounded-[1.75rem] bg-white px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="New Covenant District Youth — dashboard">
          <Image src="/crest.png" alt="" width={121} height={129} priority className="h-10 w-auto" />
          <span className="hidden whitespace-nowrap leading-none sm:block">
            <span className="block font-semibold">New Covenant</span>
            <span className="mt-1 block text-[0.7rem] font-medium uppercase tracking-[0.14em] text-violet">District Youth</span>
          </span>
        </Link>
        {active && (
          <nav aria-label="Portal" className="hidden md:block">
            <ul className="flex gap-1 rounded-2xl bg-soft px-1.5 py-1 text-sm">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={`block rounded-xl px-4 py-2 ${isActive(l.href) ? "bg-white font-medium shadow-sm" : "text-ink/75 hover:text-ink"}`}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="relative" ref={menuRef}>
          <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-3 rounded-full py-1 pl-1 pr-3 hover:bg-soft" aria-expanded={menu} aria-haspopup="menu">
            <Avatar name={user.fullName} url={user.photoUrl} size={36} />
            <span className="hidden text-left text-sm leading-tight sm:block">
              <span className="block font-medium">{user.fullName.split(" ")[0]}</span>
              <span className="block text-xs text-muted">{user.branchName}</span>
            </span>
          </button>
          {menu && (
            <div role="menu" className="absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl border border-line bg-white p-2 shadow-xl">
              <div className="px-3 py-2 text-xs text-muted">
                {leadership.length ? leadership.map((r) => ROLE_LABEL[r]).join(" · ") : "Member"}
              </div>
              <Link role="menuitem" href="/profile" className="block rounded-xl px-3 py-2 text-sm hover:bg-soft">My profile</Link>
              {user.isAdmin && active && (
                <button role="menuitem" onClick={openAdmin} className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-soft">Open admin dashboard ↗</button>
              )}
              <button role="menuitem" onClick={signOut} className="block w-full rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">Log out</button>
            </div>
          )}
        </div>
      </header>
      {active && (
        <nav aria-label="Portal mobile" className="fixed inset-x-3 bottom-3 z-30 rounded-2xl bg-ink p-1.5 shadow-2xl md:hidden">
          <ul className="grid grid-cols-5 text-center text-[0.7rem]">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`block rounded-xl px-1 py-2.5 ${isActive(l.href) ? "bg-white text-ink" : "text-white/75"}`}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
