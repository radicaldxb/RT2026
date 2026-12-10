const ENTRY_KEY = 'rt_entry';

/** GTM dataLayer event `rt_<name>`, picked up by a GA4 event tag in Tag Manager. */
export function pushAnalyticsEvent(name) {
    try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: `rt_${name}` });
    } catch {
        // Tracking is best-effort.
    }
}

/**
 * Fire-and-forget funnel ping; survives page navigation.
 * Also pushed to the GTM dataLayer as `rt_<step>` so GA4 can record it.
 */
export function trackStep(step) {
    pushAnalyticsEvent(step);
    try {
        fetch('/api/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ step }),
            keepalive: true,
        }).catch(() => {});
    } catch {
        // Tracking is best-effort.
    }
}

/**
 * Records where this browser session arrived from (referrer host only, no full URL).
 * @returns {boolean} true when this is the first page of the session
 */
export function captureEntry() {
    try {
        if (sessionStorage.getItem(ENTRY_KEY)) return false;
        const params = new URLSearchParams(window.location.search);
        let referrerHost = '';
        try {
            referrerHost = document.referrer ? new URL(document.referrer).hostname : '';
        } catch {
            referrerHost = '';
        }
        const entry = {
            referrer_host: referrerHost,
            landing_path: window.location.pathname,
            utm_source: params.get('utm_source') || '',
            utm_medium: params.get('utm_medium') || '',
            utm_campaign: params.get('utm_campaign') || '',
        };
        sessionStorage.setItem(ENTRY_KEY, JSON.stringify(entry));
        return true;
    } catch {
        return false;
    }
}

export function readEntry() {
    try {
        const raw = sessionStorage.getItem(ENTRY_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}
