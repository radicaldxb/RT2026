"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuButtonRef = useRef(null);
  const overlayRef = useRef(null);
  const firstLinkRef = useRef(null);

  const [menuPathname, setMenuPathname] = useState(pathname);
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return undefined;

    const menuButton = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      firstLinkRef.current?.focus();
    }, 0);

    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !overlayRef.current) return;

      const focusable = overlayRef.current.querySelectorAll(
        'a[href], button:not([disabled])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      menuButton?.focus();
    };
  }, [open]);

  const isChatPage = pathname === "/chat";

  const links = [
    { label: "How We Work", href: "/how-we-work" },
    { label: "Services", href: "/services" },
    { label: "Chat", href: "/chat" },
    { label: "Insights", href: "/insights" },
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
  ];

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 md:py-5 transition-all duration-500 bg-transparent"
      >
        <Link href="/">
          <Image
            src="/logos/RT-Logo-New.svg"
            alt="Radical Thinking"
            width={44}
            height={44}
            className="w-10 h-10 md:w-11 md:h-11"
            priority
          />
        </Link>
        <div className="flex items-center gap-3">
          {!isChatPage && (
            <Link
              href="/chat?ref=nav&source=nav"
              className="inline-flex items-center gap-2 bg-black text-white px-4 py-2.5 md:px-5 rounded-full text-xs font-semibold uppercase tracking-widest hover:opacity-80 transition-opacity"
            >
              <span className="md:hidden">Chat</span>
              <span className="hidden md:inline">Start a conversation</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </Link>
          )}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-nav-overlay"
            className="flex items-center justify-center transition-colors w-11 h-11 rounded-full border-0 bg-white hover:bg-gray-50 md:w-auto md:h-auto md:gap-2.5 md:px-4 md:py-2.5 md:rounded-full md:border md:border-black/20 md:bg-transparent md:hover:bg-black/5"
          >
            <span className="hidden md:inline text-xs font-semibold uppercase tracking-widest">
              {open ? "Close" : "Menu"}
            </span>
            <span className="flex flex-col gap-[3.5px]" aria-hidden>
              <span className={`block w-3.5 h-[1.5px] bg-black transition-all duration-300 ${open ? "rotate-45 translate-y-[5px]" : ""}`} />
              <span className={`block w-3.5 h-[1.5px] bg-black transition-all duration-300 ${open ? "-rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            ref={overlayRef}
            id="site-nav-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-white flex flex-col items-center justify-center"
          >
            <nav className="flex flex-col items-center gap-6 md:gap-8" aria-label="Primary">
              {links.map((l, i) => (
                <motion.div
                  key={l.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.4 }}
                >
                  <Link
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block text-[clamp(2.5rem,7vw,5rem)] font-bold text-black hover:text-[#8a8780] transition-colors leading-none"
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="absolute bottom-8 flex gap-8 text-xs uppercase tracking-widest text-[#8a8780]"
            >
              <Link href="/privacy-policy" onClick={() => setOpen(false)} className="hover:text-black transition-colors">Privacy</Link>
              <Link href="/terms-of-use" onClick={() => setOpen(false)} className="hover:text-black transition-colors">Terms</Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
