'use client';

import { useEffect } from 'react';
import { captureEntry, trackStep } from '@/lib/visitTracking';

/** Counts one site visit per browser session and remembers how it arrived. */
export default function VisitTracker() {
    useEffect(() => {
        if (/^\/ops(\/|$)/.test(window.location.pathname)) return;
        if (captureEntry()) trackStep('site_session');
    }, []);

    return null;
}
