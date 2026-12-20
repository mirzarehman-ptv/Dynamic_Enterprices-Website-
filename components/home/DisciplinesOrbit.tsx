'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/motion/Reveal';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { SERVICES } from '@/content/services';

const DisciplinesScene3D = dynamic(
  () => import('./DisciplinesScene3D').then((mod) => mod.DisciplinesScene3D),
  { ssr: false },
);

/**
 * The bridge beat between the dark hero and the white "Four disciplines"
 * cards below — one slow-orbiting 3D composition naming the same four
 * disciplines a second time, in form rather than photograph. WebGL only
 * mounts once the section is scrolled near and only without reduced motion;
 * either way the four names are present as plain text, so nothing is lost
 * for a visitor who gets neither.
 */
export function DisciplinesOrbit() {
  const prefersReduced = useReducedMotion();
  const [isNear, setIsNear] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Four disciplines, one signature"
      className="relative overflow-hidden bg-navy-deeper py-24 sm:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(212,183,74,0.08),transparent_55%)]"
      />

      <div className="shell relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <SectionHeading
            eyebrow="One signature"
            title={'FOUR CRAFTS.\nMOVING AS ONE.'}
            tone="dark"
            align="center"
            as="h2"
          />
        </Reveal>

        <div className="relative mt-16 h-[26rem] sm:h-[30rem]">
          {isNear && !prefersReduced ? (
            <DisciplinesScene3D />
          ) : (
            <div className="grid h-full grid-cols-2 place-items-center gap-6 sm:grid-cols-4">
              {SERVICES.map((service) => (
                <div key={service.id} className="flex flex-col items-center gap-3 text-center">
                  <span
                    aria-hidden
                    className="h-16 w-16 rounded-2xl bg-gradient-to-br from-mustard/70 to-cream/40"
                  />
                  <span className="text-[0.625rem] uppercase tracking-[0.25em] text-cream/70">
                    {service.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
