'use client';

import { useCallback, useEffect, useRef } from 'react';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TOKEN_WAIT_MS = 15_000;

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';

let scriptPromise = null;

function loadTurnstileScript() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (!scriptPromise) {
        scriptPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = SCRIPT_SRC;
            script.async = true;
            script.onload = () => resolve(window.turnstile);
            script.onerror = () => {
                scriptPromise = null;
                reject(new Error('turnstile-load-failed'));
            };
            document.head.appendChild(script);
        });
    }
    return scriptPromise;
}

/**
 * Invisible Cloudflare Turnstile. Only shows a checkbox when Cloudflare is unsure.
 * Returns getToken(): a single-use token, or null when Turnstile is off or blocked.
 */
export function useTurnstile(containerRef) {
    const widgetIdRef = useRef(null);
    const tokenRef = useRef(null);
    const waitersRef = useRef([]);

    useEffect(() => {
        if (!TURNSTILE_SITE_KEY || !containerRef.current) return undefined;
        let cancelled = false;

        const settleWaiters = (token) => {
            waitersRef.current.splice(0).forEach((resolve) => resolve(token));
        };

        loadTurnstileScript()
            .then((turnstile) => {
                if (cancelled || !containerRef.current) return;
                widgetIdRef.current = turnstile.render(containerRef.current, {
                    sitekey: TURNSTILE_SITE_KEY,
                    appearance: 'interaction-only',
                    callback: (token) => {
                        if (waitersRef.current.length) settleWaiters(token);
                        else tokenRef.current = token;
                    },
                    'expired-callback': () => { tokenRef.current = null; },
                    'error-callback': () => { tokenRef.current = null; },
                });
            })
            .catch(() => settleWaiters(null));

        return () => {
            cancelled = true;
            if (widgetIdRef.current != null) window.turnstile?.remove(widgetIdRef.current);
            widgetIdRef.current = null;
        };
    }, [containerRef]);

    return useCallback(() => {
        if (!TURNSTILE_SITE_KEY) return Promise.resolve(null);

        const resetWidget = () => {
            if (widgetIdRef.current != null) window.turnstile?.reset(widgetIdRef.current);
        };

        if (tokenRef.current) {
            const token = tokenRef.current;
            tokenRef.current = null;
            resetWidget();
            return Promise.resolve(token);
        }

        return new Promise((resolve) => {
            let done = false;
            const finish = (token) => {
                if (done) return;
                done = true;
                clearTimeout(timer);
                waitersRef.current = waitersRef.current.filter((w) => w !== finish);
                if (token) resetWidget();
                resolve(token);
            };
            const timer = setTimeout(() => finish(null), TOKEN_WAIT_MS);
            waitersRef.current.push(finish);
        });
    }, []);
}
