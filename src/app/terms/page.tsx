"use client";

import { motion } from "framer-motion";

export default function TermsPage() {
  return (
    <div className="bg-background min-h-screen pt-32 pb-24 selection:bg-accent selection:text-white relative overflow-hidden">
      <div className="brand-pattern-bg opacity-[0.03]" />
      
      <section className="container mx-auto px-6 max-w-3xl relative z-10">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-display text-foreground mb-12"
        >
          Terms of Use<span className="text-accent">.</span>
        </motion.h1>

        <div className="prose prose-invert max-w-none space-y-8 text-muted leading-relaxed">
          <p className="text-xl text-foreground italic font-display">
            Look around for as long as you like. These are the few rules that come with it.
          </p>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">1. Acceptance of Terms</h2>
            <p>
              This website is run by Midnight Solutions LLP, B-10, 1st Floor, Mahendru Enclave, Delhi 110009. By accessing and using it, you agree to comply with and be bound by these terms. If you do not agree, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">2. Intellectual Property</h2>
            <p>
              All content on this site, including the ’Midnight’ logo, designs, and copy, are the property of Midnight Solutions LLP and are protected by copyright laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">3. Use of Content</h2>
            <p>
              You may browse this site for personal, non-commercial use. Any unauthorized reproduction or distribution of our content is prohibited.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">4. Limitation of Liability</h2>
            <p>
              Midnight Solutions LLP shall not be liable for any damages arising out of the use or inability to use this website.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display text-foreground mb-4">5. Prices</h2>
            <p>
              Prices are in Indian rupees. They are MRP, inclusive of all taxes.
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
