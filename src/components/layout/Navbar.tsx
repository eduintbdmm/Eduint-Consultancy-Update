'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { navLinks } from '@/lib/data';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(false), 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass-strong shadow-lg shadow-black/20'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-24">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-4 group">
              <div className="relative flex items-center justify-center">
                {/* Glow ring behind logo */}
                <div className="absolute inset-[-6px] rounded-2xl bg-gradient-to-br from-[var(--color-accent-primary)]/20 via-[var(--color-accent-secondary)]/10 to-[var(--color-accent-cyan)]/15 blur-sm group-hover:from-[var(--color-accent-primary)]/30 group-hover:via-[var(--color-accent-secondary)]/20 group-hover:to-[var(--color-accent-cyan)]/25 transition-all duration-500" />
                {/* Glass container */}
                <div className="relative w-[68px] h-[68px] rounded-2xl bg-white/[0.06] border border-white/[0.1] backdrop-blur-sm flex items-center justify-center transition-all duration-300 group-hover:border-[var(--color-accent-primary)]/30 group-hover:bg-white/[0.1] group-hover:scale-105">
                  <Image
                    src="/logo.svg"
                    alt="Eduint Consultancy logo"
                    width={48}
                    height={52}
                    className="invert brightness-[1.15] drop-shadow-[0_0_6px_rgba(99,102,241,0.5)]"
                    priority
                  />
                </div>
              </div>
              <div>
                <span className="text-2xl font-extrabold text-[var(--color-text-primary)] block leading-tight tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                  Eduint
                </span>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[var(--color-accent-primary)] font-semibold">
                  Consultancy
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    pathname === link.href
                      ? 'text-[var(--color-accent-primary)] bg-[var(--color-accent-primary)]/10'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* CTA Button */}
            <div className="hidden lg:block">
              <Link
                href="/contact"
                className="glow-btn text-sm px-6 py-3"
              >
                Book Consultation
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors text-[var(--color-text-primary)]"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60" onClick={() => setIsOpen(false)} />

            {/* Menu panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="absolute right-0 top-0 bottom-0 w-80 bg-[var(--color-bg-secondary)] border-l border-[var(--color-border-glass)] p-6 pt-28"
            >
              <div className="flex flex-col gap-2">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      className={`block px-4 py-3 rounded-xl text-base font-medium transition-all ${
                        pathname === link.href
                          ? 'text-[var(--color-accent-primary)] bg-[var(--color-accent-primary)]/10'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/5'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 pt-4 border-t border-[var(--color-border-glass)]"
                >
                  <Link href="/contact" className="glow-btn block text-center text-sm">
                    Book Consultation
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
