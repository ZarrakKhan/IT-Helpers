"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { CTA, COMPANY } from "@/lib/constants";
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion";

interface CTASectionProps {
  title?: string;
  description?: string;
  buttonLabel?: string;
}

/** Mid-page conversion band — high-contrast call to action. Text defaults to the IT support pitch. */
export function CTASection({
  title = "Ready for IT support that just works?",
  description = "Book a free consultation and we\u2019ll map out the right support plan for your business \u2014 no jargon, no lock-in pressure.",
  buttonLabel = CTA.consultation.label,
}: CTASectionProps = {}) {
  return (
    <Section spacing="md" className="relative overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-accent-ui/20 blur-3xl" />

      <Container className="relative text-center">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={staggerContainer(0.1)}
        >
          <motion.h2
            variants={fadeUp}
            className="text-gradient mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl"
          >
            {title}
          </motion.h2>
          <motion.p variants={fadeUp} className="mx-auto mt-4 max-w-xl text-neutral-100/70">
            {description}
          </motion.p>
          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Button href={CTA.consultation.href} size="lg">
              {buttonLabel}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
            <a
              href={COMPANY.phoneHref}
              className="link-animated text-sm font-semibold text-neutral-100/80 transition-colors hover:text-white"
            >
              or call {COMPANY.phone}
            </a>
          </motion.div>
        </motion.div>
      </Container>
    </Section>
  );
}
