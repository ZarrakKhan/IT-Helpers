import { sendGAEvent } from "@next/third-parties/google";

/** GA4 only loads in production builds, so local `npm run dev` adds no fake visits. */
export const isAnalyticsEnabled = process.env.NODE_ENV === "production";

/** Lead-tracking events. Keep these free of personal details (no name, email, phone or message). */
export type AnalyticsEvent = "generate_lead" | "phone_click";

/** Sends a GA4 event with no parameters. No-op outside production. */
export function trackEvent(name: AnalyticsEvent): void {
  if (!isAnalyticsEnabled || typeof window === "undefined") return;
  sendGAEvent("event", name);
}
