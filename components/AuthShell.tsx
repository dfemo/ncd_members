import Image from "next/image";
import Link from "next/link";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function AuthShell({ title, lead, children, footer }: { title: string; lead?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-[1280px] gap-4 p-3 sm:p-6 lg:grid-cols-[1fr_1.05fr]">
      <section className="relative hidden overflow-hidden rounded-[2rem] bg-violet-deep p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <a href={SITE_URL} className="relative z-10 flex items-center gap-3">
          <Image src="/crest.png" alt="" width={121} height={129} priority className="h-14 w-auto" />
          <span className="leading-tight">
            <span className="block text-xl font-semibold">New Covenant District Youth</span>
            <span className="block text-sm italic text-white/70">&ldquo;Shaping Every Race&rdquo;</span>
          </span>
        </a>
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -right-24 top-24 h-80 w-80 rotate-12 rounded-[3rem] bg-rose/90" />
          <div className="absolute -right-10 top-40 h-80 w-80 rotate-[-8deg] rounded-[3rem] bg-sun" />
          <div className="absolute right-10 top-56 h-72 w-72 rotate-[-16deg] rounded-[3rem] bg-violet" />
          <div className="absolute right-28 top-80 h-28 w-28 rounded-full bg-gradient-to-br from-white to-periwinkle" />
          <div className="absolute right-12 top-[17rem] h-64 w-64 rounded-full border border-white/40" />
        </div>
        <div className="relative z-10 max-w-sm">
          <p className="display text-5xl">One youth. Every branch.</p>
          <p className="mt-4 text-white/70">Find members across the district, share what you no longer need, and ask for help when you need it.</p>
        </div>
      </section>
      <section className="flex flex-col justify-center rounded-[2rem] bg-white px-6 py-12 sm:px-14">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-10 flex items-center gap-2.5 text-lg font-semibold lg:hidden"><Image src="/crest.png" alt="" width={121} height={129} priority className="h-11 w-auto" />New Covenant District Youth</Link>
          <h1 className="display text-4xl">{title}</h1>
          {lead && <p className="mt-2 text-muted">{lead}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-sm text-muted">{footer}</div>}
        </div>
      </section>
    </main>
  );
}
