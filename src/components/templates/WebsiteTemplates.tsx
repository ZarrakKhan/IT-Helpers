"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, MonitorSmartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import type { WebsiteTemplate } from "@/lib/constants";
import { fadeUp, revealTrigger, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Categories in first-seen order, each with every site that belongs to it. */
function groupByCategory(templates: WebsiteTemplate[]) {
  return templates.reduce<{ name: string; sites: WebsiteTemplate[] }[]>((groups, site) => {
    const group = groups.find((g) => g.name === site.category);
    if (group) group.sites.push(site);
    else groups.push({ name: site.category, sites: [site] });
    return groups;
  }, []);
}

/** Virtual viewport widths the sample site is rendered at before scaling down. */
const DESKTOP_WIDTH = 1280;
const PHONE_WIDTH = 390;
/** Below this container width, preview the phone layout instead of the desktop one. */
const PHONE_BREAKPOINT = 640;
/** If the frame hasn't loaded by then, show the fallback card instead. */
const LOAD_TIMEOUT_MS = 15000;

function hostOf(url: string) {
  return new URL(url).host;
}

function OpenSiteButton({ site }: { site: WebsiteTemplate }) {
  return (
    <Button href={site.url} target="_blank" rel="noopener noreferrer" size="md">
      Open full site
      <ExternalLink className="h-4 w-4" aria-hidden />
      <span className="sr-only"> (opens {site.name} in a new tab)</span>
    </Button>
  );
}

/**
 * Live preview of one sample site in a browser-style frame. The site is
 * rendered at a real desktop (or, on narrow screens, phone) width and scaled
 * down to fit, so it looks like the actual site rather than a squashed one.
 */
function SitePreview({ site }: { site: WebsiteTemplate }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">("loading");
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const resize = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width));
    resize.observe(el);
    // The iframe is lazy-loaded, so only start the "failed to load" timer once it's on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        visibility.disconnect();
      }
    });
    visibility.observe(el);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(
      () => setStatus((current) => (current === "loading" ? "failed" : current)),
      LOAD_TIMEOUT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [inView]);

  const isPhone = containerWidth > 0 && containerWidth < PHONE_BREAKPOINT;
  const virtualWidth = isPhone ? PHONE_WIDTH : DESKTOP_WIDTH;
  const scale = containerWidth > 0 ? Math.min(containerWidth / virtualWidth, 1) : 0;
  // Desktop: 16:10 window. Phone: a tall viewport, capped so it fits on screen.
  const frameHeight = isPhone ? 560 : Math.round(containerWidth * 0.625);
  const virtualHeight = scale > 0 ? frameHeight / scale : 0;

  return (
    <div className="overflow-hidden rounded-container-sm border border-grey-200 bg-paper shadow-lg">
      <div className="flex items-center gap-3 border-b border-grey-200 bg-paper-bright px-4 py-2.5">
        <div className="flex shrink-0 gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-grey-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-grey-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-grey-300" />
        </div>
        <span className="min-w-0 flex-1 truncate rounded-pill border border-grey-200 bg-paper px-3 py-1 text-center text-xs text-muted">
          {hostOf(site.url)}
        </span>
      </div>

      <div ref={frameRef} className="relative w-full overflow-hidden" style={{ height: frameHeight || undefined }}>
        {status === "failed" ? (
          <div className="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4 p-8 text-center">
            <MonitorSmartphone className="h-10 w-10 text-accent-ui" aria-hidden />
            <p className="max-w-sm text-sm text-muted">
              The preview couldn&rsquo;t load here. You can still view the full {site.name} website.
            </p>
            <OpenSiteButton site={site} />
          </div>
        ) : (
          <>
            {status === "loading" && (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-muted" aria-hidden>
                Loading preview…
              </div>
            )}
            {scale > 0 && (
              <iframe
                key={site.url}
                src={site.url}
                title={`Live preview of the ${site.name} sample website`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                onLoad={() => setStatus("loaded")}
                className={cn(
                  "absolute left-0 top-0 origin-top-left border-0 bg-white transition-opacity duration-300",
                  status === "loaded" ? "opacity-100" : "opacity-0",
                )}
                style={{ width: virtualWidth, height: virtualHeight, transform: `scale(${scale})` }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

/**
 * /website-templates body: category tabs, a live preview of the selected site, and its details.
 * `templates` is passed from the server page (rather than imported here) so every site's
 * details are in the page's HTML, not only the selected one.
 */
export function WebsiteTemplates({ templates }: { templates: WebsiteTemplate[] }) {
  const CATEGORIES = groupByCategory(templates);
  const reduceMotion = useReducedMotion();
  const baseId = useId();
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [siteIndex, setSiteIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const category = CATEGORIES[categoryIndex];
  const site = category.sites[Math.min(siteIndex, category.sites.length - 1)];

  function selectCategory(index: number) {
    setCategoryIndex(index);
    setSiteIndex(0);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = CATEGORIES.length - 1;
    const next =
      event.key === "ArrowRight" ? (categoryIndex === last ? 0 : categoryIndex + 1)
      : event.key === "ArrowLeft" ? (categoryIndex === 0 ? last : categoryIndex - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (next === null) return;
    event.preventDefault();
    selectCategory(next);
    tabRefs.current[next]?.focus();
  }

  const tabId = (i: number) => `${baseId}-tab-${i}`;
  const panelId = `${baseId}-panel`;

  return (
    <Section spacing="lg" className="bg-paper-bright">
      <Container>
        <motion.div
          {...revealTrigger(reduceMotion, "scroll")}
          variants={staggerContainer(0.08)}
          className="mx-auto max-w-2xl text-center"
        >
          <motion.span
            variants={fadeUp}
            className="text-sm font-semibold uppercase tracking-wider text-accent-ui"
          >
            Our Work
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl"
          >
            Sample websites built by IT Helpers
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-muted">
            These are sample websites designed and built by IT Helpers. Pick a business type to
            preview one — we can build one like it for your business.
          </motion.p>
        </motion.div>

        <motion.div
          {...revealTrigger(reduceMotion, "scroll")}
          variants={staggerContainer(0.08)}
          className="mx-auto mt-12 max-w-5xl"
        >
          <motion.div
            variants={fadeUp}
            role="tablist"
            aria-label="Website templates by business type"
            className="flex flex-wrap justify-center gap-2"
          >
            {CATEGORIES.map((c, i) => {
              const selected = i === categoryIndex;
              return (
                <button
                  key={c.name}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  id={tabId(i)}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectCategory(i)}
                  onKeyDown={handleTabKeyDown}
                  className={cn(
                    "min-h-[44px] rounded-pill border px-5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ui focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    selected
                      ? "border-ink bg-ink text-white"
                      : "border-grey-200 bg-paper text-foreground hover:border-grey-300",
                  )}
                >
                  {c.name}
                </button>
              );
            })}
          </motion.div>

          <motion.div
            variants={fadeUp}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId(categoryIndex)}
            className="mt-8"
          >
            {category.sites.length > 1 && (
              <div className="mb-4 flex flex-wrap justify-center gap-2" aria-label={`${category.name} websites`}>
                {category.sites.map((s, i) => (
                  <button
                    key={s.url}
                    type="button"
                    aria-pressed={s.url === site.url}
                    onClick={() => setSiteIndex(i)}
                    className={cn(
                      "min-h-[40px] rounded-pill border px-4 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ui",
                      s.url === site.url
                        ? "border-accent-ui text-accent-ui"
                        : "border-grey-200 text-muted hover:border-grey-300",
                    )}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            )}

            <SitePreview key={site.url} site={site} />

            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold uppercase tracking-wider text-accent-ui">
                    {site.category}
                  </span>
                  <span className="rounded-pill border border-grey-200 px-3 py-0.5 text-xs font-medium text-muted">
                    Sample website
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">{site.name}</h3>
                <p className="mt-1.5 max-w-xl text-sm text-muted sm:text-base">{site.description}</p>
              </div>
              <div className="shrink-0">
                <OpenSiteButton site={site} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </Container>
    </Section>
  );
}
