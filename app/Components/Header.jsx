"use client"
import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { assets } from '../Assets/assets'

// "Md Shakil *Hossen*" -> plain text + serif italic accent spans.
const renderAccent = (text = '') =>
  text.split('*').map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-display-serif tracking-normal text-primary dark:text-secondary">
        {part}
      </span>
    ) : (
      part
    )
  );

const BADGE_ICONS = {
  chart: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  search: 'M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z',
  sparkles: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z',
};

// Floating icon badges around the portrait (positions are % of the portrait box).
const BADGES = [
  { icon: 'chart', label: 'Web intelligence', position: 'top-[6%] right-[2%]', delay: '0s' },
  { icon: 'search', label: 'SEO and AEO', position: 'top-[40%] -left-[3%]', delay: '-2.5s' },
  { icon: 'sparkles', label: 'AI automation', position: 'bottom-[4%] right-[12%]', delay: '-5s' },
];

// Soft fade on both edges of the logo strip.
const MARQUEE_FADE = 'linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)';

const enter = 'opacity-0 animate-slide-up motion-reduce:animate-none motion-reduce:opacity-100';

const Header = ({ content }) => {
  const [failedLogos, setFailedLogos] = useState({});
  const marqueeItems = content.marqueeItems || [];
  const roles = content.roles || [];
  const [roleIndex, setRoleIndex] = useState(0);
  const marqueeTrackRef = useRef(null);

  // Cycle the displayed role; stays on the first one for reduced motion.
  useEffect(() => {
    if (roles.length < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => setRoleIndex((i) => (i + 1) % roles.length), 2800);
    return () => clearTimeout(timer);
  }, [roleIndex, roles.length]);
  const marqueeOffsetRef = useRef(0);
  const marqueeDragRef = useRef(null);
  const marqueeWasDraggedRef = useRef(false);

  useEffect(() => {
    const track = marqueeTrackRef.current;
    if (!track || marqueeItems.length === 0) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId;
    let lastTimestamp = performance.now();

    const loopWidth = () => track.firstElementChild?.offsetWidth || 0;
    const normalizeOffset = (offset) => {
      const width = loopWidth();
      if (!width) return 0;
      while (offset <= -width) offset += width;
      while (offset > 0) offset -= width;
      return offset;
    };
    const paint = () => {
      track.style.transform = `translate3d(${marqueeOffsetRef.current}px, 0, 0)`;
    };
    const animate = (timestamp) => {
      const elapsed = timestamp - lastTimestamp;
      lastTimestamp = timestamp;
      if (!prefersReducedMotion && !marqueeDragRef.current) {
        marqueeOffsetRef.current = normalizeOffset(marqueeOffsetRef.current - elapsed * 0.025);
        paint();
      }
      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, [marqueeItems.length]);

  const handleMarqueePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    marqueeDragRef.current = { x: event.clientX, offset: marqueeOffsetRef.current };
    marqueeWasDraggedRef.current = false;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleMarqueePointerMove = (event) => {
    const drag = marqueeDragRef.current;
    const track = marqueeTrackRef.current;
    if (!drag || !track) return;

    const delta = event.clientX - drag.x;
    if (Math.abs(delta) > 3) marqueeWasDraggedRef.current = true;
    const width = track.firstElementChild?.offsetWidth || 0;
    let offset = drag.offset + delta;
    while (width && offset <= -width) offset += width;
    while (width && offset > 0) offset -= width;
    marqueeOffsetRef.current = offset;
    track.style.transform = `translate3d(${offset}px, 0, 0)`;
  };

  const handleMarqueePointerUp = (event) => {
    marqueeDragRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleMarqueeClick = (event) => {
    if (!marqueeWasDraggedRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    marqueeWasDraggedRef.current = false;
  };

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden bg-paper dark:bg-deep">
      {/* Soft background glow */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-secondary/25 blur-3xl dark:bg-secondary/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-40 h-[30rem] w-[30rem] rounded-full bg-white/70 blur-3xl dark:bg-white/[0.03]" />

      <div className="relative z-10 flex flex-1 items-center px-4 pb-16 pt-28 sm:px-6 lg:px-[8%] lg:pt-32">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-8 sm:gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Copy: greeting, name, rotating role, roles list */}
          <div>
            {content.greeting && (
              <p className={`${enter} font-eyebrow flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-accent sm:text-sm`}>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary" />
                </span>
                {content.greeting}
              </p>
            )}

            <h1 className={`${enter} mt-5 whitespace-nowrap text-[clamp(1.75rem,9vw,3rem)] font-bold leading-[1.05] tracking-tight text-dark dark:text-white sm:whitespace-normal sm:text-6xl xl:text-7xl`} style={{ animationDelay: '80ms' }}>
              {renderAccent(content.title)}
            </h1>

            {roles.length > 0 && (
              <p className={`${enter} mt-5 flex items-center gap-4 text-[1.375rem] text-primary dark:text-secondary sm:text-3xl xl:text-4xl`} style={{ animationDelay: '160ms' }}>
                <span className="sr-only">{roles.join(', ')}</span>
                <span className="h-px w-10 shrink-0 bg-current sm:w-14" aria-hidden="true" />
                <span className="relative block h-[1.45em] overflow-hidden" aria-hidden="true">
                  <span key={roleIndex} className="block whitespace-nowrap font-semibold leading-[1.45em] tracking-tight animate-role-in motion-reduce:animate-none">
                    {roles[roleIndex]}
                  </span>
                </span>
              </p>
            )}

            <p className={`${enter} mt-6 max-w-xl text-lg leading-relaxed text-dark/70 dark:text-white/70 sm:text-xl`} style={{ animationDelay: '240ms' }}>
              {content.subtitle}
            </p>

            <div className={`${enter} mt-10 flex flex-wrap items-center gap-3 sm:gap-4`} style={{ animationDelay: '320ms' }}>
              {content.ctaPrimary && (
                <Link
                  href={content.ctaPrimary.href}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-dark py-3.5 pl-6 pr-4 text-sm sm:pl-7 sm:pr-5 font-semibold text-white shadow-lg shadow-dark/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primaryDark hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-dark focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:translate-y-0 motion-reduce:hover:translate-y-0 dark:bg-secondary dark:text-dark dark:shadow-secondary/10 dark:hover:bg-light dark:focus-visible:ring-secondary dark:focus-visible:ring-offset-deep"
                >
                  {content.ctaPrimary.text}
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-x-0.5 dark:bg-dark/10" aria-hidden="true">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </Link>
              )}
              {content.ctaSecondary && (
                <Link
                  href={content.ctaSecondary.href}
                  className="inline-flex items-center rounded-full border border-dark/20 px-6 py-3.5 text-sm sm:px-7 font-semibold text-dark transition-all duration-300 hover:-translate-y-0.5 hover:border-dark hover:bg-dark hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-dark focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:translate-y-0 motion-reduce:hover:translate-y-0 dark:border-white/25 dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-dark dark:focus-visible:ring-white dark:focus-visible:ring-offset-deep"
                >
                  {content.ctaSecondary.text}
                </Link>
              )}
            </div>
          </div>

          {/* Portrait: above the copy and smaller on phones/tablets, right column on desktop */}
          <div className="order-first lg:order-none opacity-0 animate-scale-in motion-reduce:animate-none motion-reduce:opacity-100" style={{ animationDelay: '200ms' }}>
            <div className="relative mx-auto aspect-square w-full max-w-[15rem] sm:max-w-[18rem] md:max-w-xs lg:max-w-[30rem]">
              {/* Partial gradient ring */}
              <svg className="absolute inset-0 h-full w-full -rotate-[100deg]" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#C8B99A" />
                    <stop offset="100%" stopColor="#4B4F56" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="48.5" fill="none" stroke="currentColor" strokeWidth="0.4" className="text-dark/10 dark:text-white/10" />
                <circle cx="50" cy="50" r="48.5" fill="none" stroke="url(#hero-ring)" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="210 305" />
              </svg>

              {/* Photo */}
              <div className="absolute inset-[6%] overflow-hidden rounded-full bg-[#a6a6a6] shadow-2xl shadow-dark/20">
                <Image
                  src={assets.profile_img}
                  alt={content.profileAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 30rem, (min-width: 640px) 28rem, 24rem"
                  className="object-cover"
                />
              </div>

              {/* Floating badges */}
              {BADGES.map((badge) => (
                <span
                  key={badge.icon}
                  className={`focus-tag-float absolute ${badge.position} flex h-10 w-10 items-center justify-center rounded-full border border-dark/5 bg-white text-dark shadow-xl shadow-dark/10 dark:border-white/10 dark:bg-[#171719] dark:text-secondary sm:h-12 sm:w-12 lg:h-16 lg:w-16`}
                  style={{ animationDelay: badge.delay }}
                  title={badge.label}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-7 lg:w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d={BADGE_ICONS[badge.icon]} />
                  </svg>
                  <span className="sr-only">{badge.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {marqueeItems.length > 0 && (
        <section
          className="relative z-10 px-4 pb-8 sm:px-6 lg:px-[8%]"
          aria-label={content.marqueeLabel || 'Selected teams and products'}
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-5 border-t border-dark/10 pt-7 dark:border-white/10 md:flex-row md:items-center md:gap-8">
          <p className="font-eyebrow shrink-0 text-[11px] uppercase leading-relaxed tracking-[0.2em] text-dark/50 dark:text-white/50 md:max-w-[11rem]">
            {content.marqueeLabel || 'Selected teams and products'}
          </p>
          <span aria-hidden="true" className="hidden h-10 w-px shrink-0 bg-dark/10 dark:bg-white/10 md:block" />
          <div
            className="min-w-0 flex-1 cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
            style={{ maskImage: MARQUEE_FADE, WebkitMaskImage: MARQUEE_FADE }}
            onPointerDown={handleMarqueePointerDown}
            onPointerMove={handleMarqueePointerMove}
            onPointerUp={handleMarqueePointerUp}
            onPointerCancel={handleMarqueePointerUp}
            onClickCapture={handleMarqueeClick}
          >
            <div ref={marqueeTrackRef} className="flex w-max will-change-transform">
              {[0, 1, 2].map((group) => (
                <ul
                  key={group}
                  className="flex shrink-0"
                  aria-hidden={group !== 0}
                >
                  {marqueeItems.map((item) => {
                    const name = typeof item === 'string' ? item : item.name;
                    const logo = typeof item === 'string' ? null : item.logo;
                    const logoClass = typeof item === 'string' ? '' : item.logoClass;
                    const showName = typeof item === 'string' ? true : item.showName;
                    const showMark = typeof item === 'string' ? true : item.showMark !== false;
                    const isLargeLogo = typeof item !== 'string' && item.logoSize === 'large';
                    const logoScale = typeof item === 'string' ? 1 : item.logoScale || 1;
                    const logoCrop = typeof item === 'string' ? '' : item.logoCrop;
                    const logoOffsetY = typeof item === 'string' ? 0 : item.logoOffsetY || 0;
                    const isWordmarkCrop = logoCrop === 'wordmark';
                    const logoSize = showName ? 'h-9 w-9' : isWordmarkCrop ? 'h-6 w-40' : isLargeLogo ? 'h-10 w-40' : 'h-9 w-32';
                    const hasFailed = Boolean(failedLogos[name]);
                    // logoClass was tuned for a dark background; derive the light-theme
                    // filter from it, and reveal original colors on hover where they suit a light bg.
                    const darkFilter = logoClass === 'white' ? 'brightness(0) invert(1)' : logoClass === 'invert' ? 'grayscale(1) invert(1)' : logoClass === 'none' ? 'none' : 'grayscale(1)';
                    const lightFilter = logoClass === 'white' ? 'brightness(0)' : logoClass === 'invert' ? 'grayscale(1)' : darkFilter === 'none' ? 'invert(1)' : `${darkFilter} invert(1)`;
                    const lightHoverFilter = logoClass === 'invert' ? 'none' : lightFilter;
                    const itemContent = (
                      <>
                        {logo && !hasFailed ? (
                          <span className={`relative block shrink-0 ${logoSize} ${logoCrop ? 'overflow-hidden' : ''}`}>
                            <Image
                              src={logo}
                              alt={`${name} logo`}
                              fill
                              sizes={isLargeLogo ? '160px' : '128px'}
                              unoptimized={logo.endsWith('.svg')}
                              onError={() => setFailedLogos((current) => ({ ...current, [name]: true }))}
                              style={{
                                '--logo-light': lightFilter,
                                '--logo-light-hover': lightHoverFilter,
                                '--logo-dark': darkFilter,
                                transform: `scale(${logoScale}) translateY(${logoOffsetY}px)`,
                                objectPosition: isWordmarkCrop ? 'center top' : undefined,
                              }}
                              className={`brand-logo ${isWordmarkCrop ? 'object-cover' : 'object-contain'}`}
                            />
                          </span>
                        ) : null}
                        <span hidden={Boolean(logo) && !showName && !hasFailed} className="text-base font-semibold tracking-tight text-dark/55 transition-colors duration-300 group-hover:text-dark dark:text-white/60 dark:group-hover:text-white sm:text-lg">
                          {name}
                        </span>
                        {!logo && showMark && (
                          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-dark/20 text-[10px] font-bold text-primary dark:border-white/20 dark:text-secondary">
                            {name.charAt(0)}
                          </span>
                        )}
                      </>
                    );

                    return (
                      <li
                        key={`${group}-${name}`}
                        className="brand-item group flex items-center justify-center"
                      >
                        <span className="flex items-center justify-center gap-2.5 px-7 py-3 sm:px-9">
                          {itemContent}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ))}
            </div>
          </div>
          </div>
        </section>
      )}
    </section>
  )
}

export default Header
