"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SERVICES, chatHref } from "@/lib/offer";
import { trackAttrs } from "@/lib/trackAttrs";

const TABS = [
  ["Services", "/services"],
  ["Work", "/work"],
  ["How we work", "/how-we-work"],
  ["About", "/about"],
];

function current(pathname, href) {
  if (pathname === href) return "page";
  return pathname?.startsWith(`${href}/`) ? "true" : undefined;
}

/** `fixed` keeps the header in view on the homepage scenes. */
export default function Nav({ fixed = false }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  const headerRef = useRef(null);
  const buttonRef = useRef(null);

  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onOutside = (event) => {
      if (!headerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open]);

  const close = () => setOpen(false);
  const item = (label, href) => (
    <Link href={href} aria-current={current(pathname, href)} onClick={close}>{label}</Link>
  );

  return (
    <header ref={headerRef} className={`rt-header${fixed ? " is-fixed" : ""}`}>
      <Link href="/" className="rt-header-logo" aria-label="Radical Thinking home">
        <Image src="/logos/RT-Logo-New.svg" alt="" width={55} height={51} priority unoptimized />
      </Link>
      {fixed ? null : (
        <nav className="rt-tabs" aria-label="Main">
          {TABS.map(([label, href]) => (
            <Link key={href} href={href} aria-current={current(pathname, href)}><span>{label}</span></Link>
          ))}
        </nav>
      )}
      <div className="rt-header-actions">
        {pathname === "/chat" ? null : (
          <Link href={chatHref("nav", "nav")} className="rt-btn rt-btn-dark" {...trackAttrs("agent_start", { entry: "nav" })}>
            Start a conversation <span className="rt-dot" aria-hidden />
          </Link>
        )}
        <button
          ref={buttonRef}
          type="button"
          className="rt-btn"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
        >
          Menu <span className="rt-burger" aria-hidden />
        </button>
      </div>
      <nav id="site-menu" className="rt-menu" aria-label="Menu" hidden={!open}>
        <ul>
          <li>
            {item("Services", "/services")}
            <ul>
              {SERVICES.map((service) => <li key={service.id}>{item(service.shortName, service.href)}</li>)}
            </ul>
          </li>
          <li>{item("Work", "/work")}</li>
          <li>{item("How we work", "/how-we-work")}</li>
          <li>{item("About", "/about")}</li>
          <li>{item("Insights", "/insights")}</li>
          <li>{item("Contact", "/chat?ref=menu&source=nav")}</li>
        </ul>
      </nav>
    </header>
  );
}
