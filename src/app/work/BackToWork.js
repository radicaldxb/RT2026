"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { requestWorkPlace } from "./workReturn";

export default function BackToWork() {
  const router = useRouter();
  return (
    <Link
      href="/work"
      className="rt-label rt-back"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        router.push(requestWorkPlace(), { scroll: false });
      }}
    >
      ← Back to work
    </Link>
  );
}
