import Image from "next/image";
import Link from "next/link";
import { PageShell } from "@/components/PageParts";

export default function NotFound() {
  return (
    <PageShell className="rt-not-found">
      <Image src="/Images/RT-404.webp" alt="" width={768} height={581} priority />
      <h1>404: Even our AI couldn’t find this page.</h1>
      <p>It’s either a bold idea that hasn’t been born yet, or you’ve wandered off the grid.</p>
      <div className="rt-actions">
        <Link href="/" className="rt-btn rt-btn-dark">Back to homepage</Link>
        <Link href="/work" className="rt-btn">See our work</Link>
      </div>
    </PageShell>
  );
}
