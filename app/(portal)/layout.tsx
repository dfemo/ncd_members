"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { PendingStatus } from "@/components/PendingStatus";
import { PortalNav } from "@/components/PortalNav";
import { ProfileGuide } from "@/components/ProfileGuide";
import { PageLoader } from "@/components/ui";
import { useAuth } from "@/lib/auth";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <PageLoader />;
  const active = user.status === "Active";

  return (
    <div className="mx-auto max-w-[1280px] p-3 pb-28 sm:p-6 md:pb-6">
      <PortalNav active={active} />
      <main className="mt-6">{active || pathname === "/profile" ? children : <PendingStatus />}</main>
      <ProfileGuide />
    </div>
  );
}
