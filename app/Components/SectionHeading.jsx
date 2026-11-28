"use client"
// Shared building blocks so every section reads as one system:
//   <Section>         consistent padding, width and background tone
//   <Eyebrow>         small spaced-out mono label with a tan rule
//   <SectionHeading>  eyebrow + heading (left), description + link (right)
//   <ArrowLink>       the one text-link style used for "View all" actions
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import RevealText from './RevealText';

const SECTION_TONES = {
  white: 'bg-white dark:bg-darkTheme',
  paper: 'bg-paper dark:bg-white/[0.03]',
  navy: 'bg-dark dark:bg-deep text-white',
};

export const Section = ({ id, tone = 'white', className = '', children }) => {
  const sectionRef = useRef(null);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const section = sectionRef.current;
    if (!section) return;

    setShouldAnimate(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`w-full px-4 sm:px-6 lg:px-[8%] py-20 md:py-28 scroll-mt-20 ${SECTION_TONES[tone] || ''} ${className}`}
    >
      <div className={`max-w-7xl mx-auto ${shouldAnimate ? `section-motion ${isVisible ? 'is-visible' : ''}` : ''}`}>
        {children}
      </div>
    </section>
  );
};

export const Eyebrow = ({ children, tone = 'light', center = false, className = '' }) => (
  <p
    className={`flex items-center gap-3 font-eyebrow text-[11px] sm:text-xs font-bold uppercase tracking-[0.28em] ${
      tone === 'dark' ? 'text-secondary' : 'text-accent'
    } ${center ? 'justify-center' : ''} ${className}`}
  >
    <span className="h-px w-8 bg-secondary" aria-hidden="true" />
    {children}
    {center && <span className="h-px w-8 bg-secondary" aria-hidden="true" />}
  </p>
);

export const ArrowLink = ({ href, children, tone = 'light', external = false, className = '' }) => {
  // Outlined pill with the arrow in a filled circle; the pill fills on hover.
  const classes = `group inline-flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full border py-1.5 pl-5 pr-1.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:hover:translate-y-0 ${
    tone === 'dark'
      ? 'border-white/20 bg-white/[0.04] text-white hover:border-secondary hover:bg-secondary hover:text-dark focus-visible:ring-secondary focus-visible:ring-offset-dark'
      : 'border-dark/15 bg-white text-dark shadow-sm shadow-dark/5 hover:border-dark hover:bg-dark hover:text-white focus-visible:ring-dark dark:border-white/20 dark:bg-white/[0.04] dark:text-white dark:shadow-none dark:hover:border-secondary dark:hover:bg-secondary dark:hover:text-dark dark:focus-visible:ring-secondary dark:focus-visible:ring-offset-deep'
  } ${className}`;
  const circle =
    tone === 'dark'
      ? 'bg-secondary text-dark group-hover:bg-dark group-hover:text-secondary'
      : 'bg-dark text-white group-hover:bg-white group-hover:text-dark dark:bg-secondary dark:text-dark dark:group-hover:bg-dark dark:group-hover:text-secondary';
  const arrow = (
    <span className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-300 ${circle}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
      </svg>
    </span>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      {children}
      {arrow}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {children}
      {arrow}
    </Link>
  );
};

export const headingClass =
  'text-[2rem] leading-[1.15] sm:text-4xl lg:text-5xl lg:leading-[1.1] font-semibold tracking-tight';

const SectionHeading = ({
  eyebrow,
  heading,
  headingRotate,
  description,
  action,
  tone = 'light',
  align = 'split',
  className = '',
}) => {
  if (align === 'center') {
    return (
      <div className={`max-w-3xl mx-auto text-center mb-12 md:mb-16 ${className}`}>
        <Eyebrow tone={tone} center>{eyebrow}</Eyebrow>
        <RevealText text={heading} rotate={headingRotate} tone={tone} className={`mt-5 ${headingClass}`} />
        {description && (
          <p className={`mt-6 text-base md:text-lg leading-relaxed ${tone === 'dark' ? 'text-white/70' : 'text-gray-600 dark:text-gray-400'}`}>
            {description}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`grid gap-6 lg:grid-cols-12 lg:items-end mb-12 md:mb-16 ${className}`}>
      <div className={description || action ? 'lg:col-span-7' : 'lg:col-span-10'}>
        <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
        <RevealText text={heading} rotate={headingRotate} tone={tone} className={`mt-5 ${headingClass}`} />
      </div>
      {(description || action) && (
        <div className={`lg:col-span-4 lg:col-start-9 lg:pb-1.5 ${description ? '' : 'lg:flex lg:justify-end'}`}>
          {description && (
            <p className={`text-base leading-relaxed ${tone === 'dark' ? 'text-white/70' : 'text-gray-600 dark:text-gray-400'}`}>
              {description}
            </p>
          )}
          {action && (
            <ArrowLink href={action.href} tone={tone} className={description ? 'mt-5' : ''}>
              {action.label}
            </ArrowLink>
          )}
        </div>
      )}
    </div>
  );
};

export default SectionHeading;
