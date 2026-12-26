"use client";

import { motion } from "framer-motion";

export default function PrivacyPage() {
  return (
    <div className="bg-background min-h-screen pt-32 pb-24 selection:bg-accent selection:text-white relative overflow-hidden">
      <div className="brand-pattern-bg opacity-[0.03]" />
      
      <section className="container mx-auto px-6 max-w-3xl relative z-10">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-display text-foreground mb-12"
        >
          Privacy Policy<span className="text-accent">.</span>
        </motion.h1>

        <div className="prose prose-invert max-w-none space-y-8 text-muted leading-relaxed">
          <p className="text-xl text-foreground italic font-display">
            We ask for as little as we can, and we keep what you send us private.
          </p>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">1. Information We Collect</h2>
            <p>
              This website is run by Midnight Solutions LLP. Our contact forms open an email in your own email app, so we only receive what you send us, such as your name, email address and message.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">2. How We Use It</h2>
            <p>
              We use this information solely to respond to your inquiries and to improve what we do. We never sell your data to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">3. Cookies</h2>
            <p>
              We count visits with Vercel Web Analytics, which doesn’t use cookies. Your browser remembers whether you chose the light or dark look.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">4. Your Rights</h2>
            <p>
              You have the right to access, update, or delete your personal information at any time. Just drop us a line at <a href="mailto:wecare@midnightbinge.com" className="text-accent hover:underline">wecare@midnightbinge.com</a>.
            </p>
          </section>

          <p className="pt-12 border-t border-white/5 text-sm uppercase tracking-widest opacity-50">
            Last Updated: December 2026
          </p>
        </div>
      </section>
    </div>
  );
}
