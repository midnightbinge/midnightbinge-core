"use client";

import Link from "next/link";
import Image from "next/image";
import { useTheme } from "./ThemeProvider";
import { InstagramIcon, LinkedinIcon, YoutubeIcon } from "./SocialIcons";
import { COMPANY } from "@/lib/company";

export function Footer() {
  const { theme } = useTheme();
  
  const logoSrc = theme === "dark" ? "/assets/logo-tm-white.png" : "/assets/logo-tm-dark.png";

  return (
    <footer className="bg-background text-foreground pt-24 pb-12 border-t border-white/5 relative overflow-hidden">
      <div className="brand-pattern-bg" />
      
      <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8 relative z-10">
        
        {/* Left Column */}
        <div className="flex flex-col gap-6">
          <Link href="/" className="flex-shrink-0 relative w-32 md:w-40 h-10 md:h-12 transition-all duration-300">
            <Image 
              src={logoSrc} 
              alt="Midnight Logo" 
              fill
              className="object-contain"
            />
          </Link>
          <div className="space-y-2 max-w-sm">
            <p className="font-accent text-xl text-warm">Better that feels good.</p>
            <p className="text-muted leading-relaxed">Makhana for the quiet part of the night.</p>
          </div>
        </div>

        {/* Center Column */}
        <div className="flex flex-col gap-4">
          <h4 className="text-sm uppercase tracking-widest text-muted font-bold mb-2">Explore</h4>
          <Link href="/" className="hover:text-accent transition-colors w-fit text-sm">Home</Link>
          <Link href="/range" className="hover:text-accent transition-colors w-fit text-sm">The Range</Link>
          <Link href="/story" className="hover:text-accent transition-colors w-fit text-sm">Midnight Story</Link>
          <Link href="/whats-inside" className="hover:text-accent transition-colors w-fit text-sm">What’s Inside</Link>
          <Link href="/gifts" className="hover:text-accent transition-colors w-fit text-sm">Gifts</Link>
          <Link href="/contact" className="hover:text-accent transition-colors w-fit text-sm">Contact</Link>
          
          <div className="mt-4 pt-4 border-t border-muted/10 space-y-2">
            <a href={COMPANY.phoneHref} className="block text-sm text-muted hover:text-accent transition-colors">{COMPANY.phone}</a>
            <a href="mailto:wecare@midnightbinge.com" className="block text-sm text-muted hover:text-accent transition-colors">wecare@midnightbinge.com</a>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          <h4 className="text-sm uppercase tracking-widest text-muted font-bold mb-2">Join the Night</h4>
          <p className="text-muted max-w-xs text-sm">New flavours, and what we’re up to after dark.</p>
          <div className="flex gap-4">
            <a href="https://www.instagram.com/midnightbinge.in" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-muted/20 flex items-center justify-center hover:bg-accent/10 hover:border-accent transition-all group" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href="https://www.linkedin.com/company/midnight-solution/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-muted/20 flex items-center justify-center hover:bg-accent/10 hover:border-accent transition-all group" aria-label="LinkedIn">
              <LinkedinIcon />
            </a>
            <a href="https://youtube.com/@midnightbinge" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-muted/20 flex items-center justify-center hover:bg-accent/10 hover:border-accent transition-all group" aria-label="YouTube">
              <YoutubeIcon />
            </a>
          </div>
        </div>

      </div>
      
      {/* Bottom Bar */}
      <div className="container mx-auto px-6 md:px-12 mt-24 pt-8 pb-[env(safe-area-inset-bottom)] border-t border-muted/10 flex flex-col md:flex-row justify-between items-center text-xs text-muted gap-4 relative z-10">
        <div className="space-y-1 text-center md:text-left">
          <p>&copy; {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</p>
          <p>{COMPANY.address}. FSSAI licence {COMPANY.fssai}.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          <Link href="/shipping" className="hover:text-foreground transition-colors">Shipping</Link>
          <Link href="/returns" className="hover:text-foreground transition-colors">Returns</Link>
          <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Use</Link>
        </div>
      </div>
    </footer>
  );
}
