'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FiArrowUpRight, FiInstagram } from 'react-icons/fi';
import { NAV_LINKS, SITE, DISCIPLINES } from '@/lib/site';
import { Reveal } from '@/components/motion/Reveal';

type NewsletterStatus = 'idle' | 'submitting' | 'success' | 'error';

/**
 * Navy close. The site opens dark, spends its life in the light, and closes
 * dark — the footer is the back cover, not another section.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<NewsletterStatus>('idle');

  const handleNewsletterSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    setNewsletterStatus('submitting');

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });

      if (!response.ok) {
        setNewsletterStatus('error');
        return;
      }

      setNewsletterStatus('success');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
    }
  };

  return (
    <footer className="relative overflow-hidden bg-navy text-cream">
      {/* Gradient washes so the flat navy never reads as a solid block. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(12,92,87,0.9),transparent_60%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-1/3 right-0 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(212,183,74,0.10),transparent_60%)]"
      />

      <div className="shell relative pb-20 pt-section">
        <Reveal className="text-center">
          <p className="text-[clamp(1.5rem,0.6rem+3vw,3.75rem)] font-bold uppercase leading-[0.95] tracking-[-0.035em] text-white lg:whitespace-nowrap">
            <span className="block lg:inline">Spaces designed.</span>{' '}
            <span className="block text-mustard lg:inline">Stories delivered.</span>
          </p>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">
          <Reveal delay={0.05}>
            <p className="max-w-prose text-body text-cream/60">
              {DISCIPLINES.join(' · ')} — one studio, full accountability.
            </p>

            {newsletterStatus === 'success' ? (
              <p className="mt-10 max-w-md text-body text-mustard">
                Thanks — you&rsquo;re on the list.
              </p>
            ) : (
              <form
                className="mt-10 flex max-w-md items-center gap-4 border-b border-cream/20 pb-3 focus-within:border-mustard"
                onSubmit={handleNewsletterSubmit}
              >
                <label htmlFor="newsletter" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter"
                  type="email"
                  required
                  placeholder="Your email"
                  value={newsletterEmail}
                  onChange={(event) => setNewsletterEmail(event.target.value)}
                  disabled={newsletterStatus === 'submitting'}
                  className="w-full bg-transparent text-body text-cream placeholder:text-cream/35 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  disabled={newsletterStatus === 'submitting'}
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-mustard transition-transform duration-normal ease-expo hover:translate-x-1 disabled:opacity-50"
                >
                  <FiArrowUpRight size={20} />
                </button>
              </form>
            )}
            {newsletterStatus === 'error' && (
              <p className="mt-3 max-w-md text-[0.6875rem] text-red-400">
                Could not subscribe — please try again or email us directly.
              </p>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            <h2 className="eyebrow text-mustard">Menu</h2>
            <ul className="mt-8 space-y-4">
              {[...NAV_LINKS, { href: '/contact', label: 'Contact' }].map(
                (link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-body text-cream/70 transition-colors duration-normal hover:text-mustard"
                    >
                      <span
                        aria-hidden
                        className="h-px w-0 bg-mustard transition-[width] duration-500 ease-expo group-hover:w-5"
                      />
                      {link.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </Reveal>

          <Reveal delay={0.2}>
            <h2 className="eyebrow text-mustard">Studio</h2>
            <address className="mt-8 space-y-4 not-italic text-body text-cream/70">
              <p>{SITE.address}</p>
              <p>
                <a
                  href={`mailto:${SITE.email}`}
                  className="transition-colors hover:text-mustard"
                >
                  {SITE.email}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${SITE.phone.replace(/\s/g, '')}`}
                  className="transition-colors hover:text-mustard"
                >
                  {SITE.phone}
                </a>
              </p>
            </address>

            <div className="mt-8 flex gap-4">
              <a
                href={SITE.social.instagram}
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-cream/15 transition-colors duration-normal hover:bg-mustard hover:text-navy hover:ring-mustard"
              >
                <FiInstagram size={16} />
              </a>
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col gap-3 border-t border-cream/10 py-8 text-[0.625rem] uppercase tracking-[0.22em] text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {SITE.city} · {SITE.country}
          </span>
          <span>
            &copy; {year} {SITE.name}
          </span>
          <span>
            Est · <b className="text-mustard">{SITE.foundedRoman}</b>
          </span>
        </div>
      </div>
    </footer>
  );
}
