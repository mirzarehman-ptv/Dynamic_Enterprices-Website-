'use client';

import { STAGGER } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';

interface SplitTextProps {
  /** Use "\n" to force a line break; each line masks independently. */
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  delay?: number;
  /** Words matching this string render in mustard — e.g. "HERITAGE." */
  accent?: string;
}

/**
 * Word-level reveal under a per-line mask, so words rise out of the line
 * rather than fading in place. This is the site's headline motion — the one
 * gesture that repeats, because a house style needs one thing that repeats.
 *
 * Driven by a CSS keyframe (`split-word` in tailwind.config.ts) rather than
 * framer-motion: the stagger is just a per-word `animation-delay`, so the
 * reveal starts at paint time instead of waiting on JS hydration — this text
 * is the LCP candidate on every hero that uses it.
 */
export function SplitText({
  text,
  className,
  as: Tag = 'h2',
  delay = 0,
  accent,
}: SplitTextProps) {
  const prefersReduced = useReducedMotion();
  const lines = text.split('\n');

  if (prefersReduced) {
    return (
      <Tag className={className}>
        {lines.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag className={className}>
      {lines.map((line, lineIndex) => {
        const words = line.split(' ');
        return (
          <span key={lineIndex} className="block overflow-hidden pb-[0.06em]">
            <span className="block">
              {words.flatMap((word, wordIndex) => {
                // The space must be its OWN text node, as a sibling after
                // the word's closing </span>, not trailing content inside
                // it: a space that is the last character inside an
                // inline-block box sits right at that box's own content
                // edge, and browsers collapse it away there, so two
                // adjacent inline-block words render with zero gap between
                // them (confirmed live: "LET'S" + "CREATE" rendered as
                // "LET'SCREATE" with 0px measured between the boxes).
                // A bare " " between two inline-level boxes in normal flow
                // keeps its full width, so that's where it has to live.
                const span = (
                  <span
                    key={`w-${wordIndex}`}
                    className={cn(
                      'inline-block motion-safe:animate-split-word',
                      accent && word === accent && 'text-mustard',
                    )}
                    style={{
                      animationDelay: `${
                        delay + lineIndex * 0.06 + wordIndex * STAGGER.tight
                      }s`,
                    }}
                  >
                    {word}
                  </span>
                );
                return wordIndex < words.length - 1 ? [span, ' '] : [span];
              })}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
