import type { ReactNode } from "react";

interface PolicyPageProps {
  title: string;
  intro: string;
  updated: string;
  children: ReactNode;
}

/** Shared layout for the policy pages. */
export function PolicyPage({ title, intro, updated, children }: PolicyPageProps) {
  return (
    <div className="bg-background min-h-screen pt-32 pb-24 selection:bg-accent selection:text-white relative overflow-hidden">
      <div className="brand-pattern-bg opacity-[0.03]" />

      <section className="container mx-auto px-6 max-w-3xl relative z-10">
        <h1 className="text-5xl md:text-7xl font-display text-foreground mb-12">
          {title}<span className="text-accent">.</span>
        </h1>

        <div className="prose prose-invert max-w-none space-y-8 text-muted leading-relaxed">
          <p className="text-xl text-foreground font-display">{intro}</p>
          {children}
          <p className="pt-12 border-t border-white/5 text-sm uppercase tracking-widest opacity-50">
            Last Updated: {updated}
          </p>
        </div>
      </section>
    </div>
  );
}

/** One titled part of a policy. */
export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-display text-foreground mb-4">{title}</h2>
      {children}
    </section>
  );
}
