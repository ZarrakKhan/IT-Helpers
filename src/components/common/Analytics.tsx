"use client";

import { useEffect } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import { COMPANY } from "@/lib/constants";
import { isAnalyticsEnabled, trackEvent } from "@/lib/analytics";

/**
 * Loads GA4 (after hydration, so it never blocks rendering) and sends a
 * `phone_click` event for any `tel:` link on the site. One delegated listener
 * covers every phone link, including ones in server components like the footer.
 * Renders nothing outside production.
 */
export function Analytics() {
  useEffect(() => {
    if (!isAnalyticsEnabled) return;
    function handleClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('a[href^="tel:"]')) trackEvent("phone_click");
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  if (!isAnalyticsEnabled) return null;
  return <GoogleAnalytics gaId={COMPANY.gaMeasurementId} />;
}
