"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SERVICES } from "@/lib/offer";

/** Sends old /services#brand, #digital and #ai links to the matching page, keeping query parameters. */
export default function LegacyServiceHash() {
  const router = useRouter();
  useEffect(() => {
    const open = () => {
      const service = SERVICES.find((item) => `#${item.id}` === window.location.hash);
      if (service) router.replace(`${service.href}${window.location.search}`);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [router]);
  return null;
}
