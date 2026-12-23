"use client";

import { useEffect } from "react";
import { pushAnalyticsEvent } from "@/lib/visitTracking";

const ALLOWED = new Set(["service", "project", "entry"]);

/**
 * Records clicks on links marked with data-track-event.
 * Only service, project and entry point are sent. No free text or contact details.
 * These are click events, separate from confirmed enquiries.
 */
export default function ClickTracker() {
  useEffect(() => {
    const onClick = (event) => {
      const link = event.target?.closest?.("[data-track-event]");
      if (!link) return;
      const payload = { event: `rt_${link.dataset.trackEvent}` };
      for (const key of ALLOWED) {
        const value = link.dataset[key];
        if (value) payload[key] = value;
      }
      try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(payload);
      } catch {
        pushAnalyticsEvent(link.dataset.trackEvent);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}