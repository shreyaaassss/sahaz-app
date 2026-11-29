import Link from "next/link";
import { Logo } from "@/components/Brand";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 p-6 text-center">
      <Logo size="lg" />
      <h1 className="text-3xl font-extrabold">We couldn’t find that page.</h1>
      <p className="text-lg text-muted">The link may be old or mistyped.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/home" className="inline-flex min-h-12 items-center rounded-2xl bg-brand px-5 font-bold text-white hover:bg-brand-dark">Go to Home</Link>
        <Link href="/help" className="inline-flex min-h-12 items-center rounded-2xl border-2 border-line bg-card px-5 font-bold hover:border-brand">Help</Link>
      </div>
    </main>
  );
}
