'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export interface CarouselSlide {
  src: string;
  alt: string;
  caption?: string;
  tag?: string;
}

/**
 * Header hero image carousel.
 * Multiple images scrolling — seamless infinite loop, auto-advance,
 * swipe / keyboard / buttons, pause-on-hover, dots + captions.
 */
export const HERO_SLIDES: CarouselSlide[] = [
  { src: '/hero/New-1-19.jpg', alt: 'SoleVibe leather chappal in warm tan', caption: 'Handcrafted Peshawari Chappal', tag: 'Best Seller' },
  { src: '/hero/New-1-18.jpg', alt: 'SoleVibe brown leather footwear', caption: 'Leather that ages with you', tag: 'Handcrafted' },
  { src: '/hero/New-1-17.jpg', alt: 'SoleVibe black leather shoe', caption: 'Executive dress shoes', tag: 'Formal' },
  { src: '/hero/New-1-16.jpg', alt: 'SoleVibe tan leather slip-on', caption: 'Cushioned leather loafer', tag: 'Loafer' },
  { src: '/hero/New-1-8.jpg', alt: 'SoleVibe brown shoe side view', caption: 'Everyday comfort', tag: 'COD Nationwide' },
  { src: '/hero/New-1-22.jpg', alt: 'SoleVibe shoe detail', caption: 'Premium stitching & sole', tag: 'Quality' },
  { src: '/hero/New-2-17.jpg', alt: 'SoleVibe sneaker in grey', caption: 'Breathable everyday sneakers', tag: 'Sneakers' },
  { src: '/hero/New-2-16.jpg', alt: 'SoleVibe sneaker side', caption: 'Responsive cushioning', tag: 'Sneakers' },
  { src: '/hero/New-3-16.jpg', alt: 'SoleVibe sandal strap detail', caption: 'Sandals & slippers', tag: 'Sandals' },
  { src: '/hero/New-4-16.jpg', alt: 'SoleVibe formal shoe in black', caption: 'Sharp formal slip-ons', tag: 'Formal' },
  { src: '/hero/New-5-10.jpg', alt: 'SoleVibe shoe on-foot', caption: 'Worn comfort, all day', tag: 'On-Foot' },
  { src: '/hero/New-6-11.jpg', alt: 'SoleVibe shoe display', caption: 'Footwear for every occasion', tag: 'Collection' },
];

export function HeroCarousel({
  slides = HERO_SLIDES,
  extraSlides = [],
  interval = 3200,
  className = '',
}: {
  slides?: CarouselSlide[];
  extraSlides?: CarouselSlide[];
  interval?: number;
  className?: string;
}) {
  const allSlides = useMemo(() => {
    const merged = [...slides, ...extraSlides];
    const seen = new Set<string>();
    const unique: CarouselSlide[] = [];
    for (const s of merged) {
      if (!s.src || seen.has(s.src)) continue;
      seen.add(s.src);
      unique.push(s);
    }
    return unique.length > 0
      ? unique
      : [{ src: '/hero/New-1-19.jpg', alt: 'SoleVibe footwear' }];
  }, [slides, extraSlides]);

  const slidesKey = useMemo(() => allSlides.map((s) => s.src).join('|'), [allSlides]);
  const n = allSlides.length;

  // render list: cloned-last + real + cloned-first for seamless infinite scrolling
  const renderSlides = useMemo(() => {
    if (n === 0) return [];
    if (n === 1) return [allSlides[0]];
    return [allSlides[n - 1], ...allSlides, allSlides[0]];
  }, [allSlides, n, slidesKey]);

  const [pos, setPos] = useState(n > 1 ? 1 : 0);
  const [withTransition, setWithTransition] = useState(true);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const infinite = n > 1;
  const totalRendered = renderSlides.length;

  // reset when slides change
  useEffect(() => {
    setWithTransition(false);
    setPos(infinite ? 1 : 0);
    const raf1 = requestAnimationFrame(() =>
      requestAnimationFrame(() => setWithTransition(true)),
    );
    return () => cancelAnimationFrame(raf1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slidesKey]);

  const reenableTransition = useCallback(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => setWithTransition(true)));
  }, []);

  const goNext = useCallback(() => {
    if (!infinite) return;
    setPos((p) => Math.min(p + 1, totalRendered - 1));
  }, [infinite, totalRendered]);

  const goPrev = useCallback(() => {
    if (!infinite) return;
    setPos((p) => Math.max(p - 1, 0));
  }, [infinite]);

  const goToReal = useCallback(
    (realIndex: number) => {
      if (!infinite) return;
      setPos(realIndex + 1);
    },
    [infinite],
  );

  // auto-advance
  useEffect(() => {
    if (!infinite || paused || userPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    const id = window.setInterval(goNext, interval);
    return () => window.clearInterval(id);
  }, [infinite, paused, userPaused, interval, goNext, pos]);

  const onTransitionEnd = useCallback(
    (e: React.TransitionEvent<HTMLDivElement>) => {
      if (e.target !== trackRef.current || e.propertyName !== 'transform') return;
      if (!infinite) return;

      if (pos === totalRendered - 1) {
        // arrived at cloned-first; snap back to real first
        setWithTransition(false);
        setPos(1);
        reenableTransition();
      } else if (pos === 0) {
        // arrived at cloned-last; snap back to real last
        setWithTransition(false);
        setPos(n);
        reenableTransition();
      }
    },
    [infinite, pos, totalRendered, n, reenableTransition],
  );

  const activeDot = infinite ? ((((pos - 1) % n) + n) % n) : 0;
  const shownSlide = renderSlides[Math.min(pos, totalRendered - 1)];

  // keyboard
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  // touch swipe
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <div
      className={`hero-carousel relative w-full h-full overflow-hidden rounded-3xl ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="SoleVibe footwear gallery"
    >
      {/* Screen-reader live current slide */}
      <p className="sr-only" aria-live="polite">
        {shownSlide?.caption ?? shownSlide?.alt ?? ''} ({activeDot + 1} of {n})
      </p>

      <div
        ref={trackRef}
        className="flex h-full w-full"
        style={{
          transform: `translateX(-${pos * 100}%)`,
          transition: withTransition ? 'transform 850ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
        onTransitionEnd={onTransitionEnd}
      >
        {renderSlides.map((slide, i) => (
          <div
            key={`${slide.src}-${i}`}
            className="carousel-slide relative shrink-0 basis-full min-w-full h-full"
            aria-hidden={i === pos ? undefined : true}
          >
            <img
              src={slide.src}
              alt={slide.alt}
              draggable={false}
              className="carousel-img w-full h-full object-cover"
              loading="eager"
              decoding="async"
            />
            {/* scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/80 via-[#141413]/10 to-[#141413]/25" />
            {(slide.tag || slide.caption) && (
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3">
                <div className="text-white">
                  {slide.tag && (
                    <span className="inline-block px-2.5 py-1 mb-2 rounded-full bg-[#C48341] text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
                      {slide.tag}
                    </span>
                  )}
                  {slide.caption && (
                    <div className="font-serif text-lg sm:text-xl font-bold drop-shadow-md">
                      {slide.caption}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {infinite && (
        <>
          {/* controls */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            className="carousel-btn absolute left-3 top-1/2 -translate-y-1/2 z-10"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            className="carousel-btn absolute right-3 top-1/2 -translate-y-1/2 z-10"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* dots + pause */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setUserPaused((p) => !p);
              }}
              className="carousel-btn !w-8 !h-8"
              aria-label={userPaused ? 'Resume auto-scroll' : 'Pause auto-scroll'}
            >
              {userPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
            {allSlides.map((s, realIndex) => (
              <button
                key={s.src}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goToReal(realIndex);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  realIndex === activeDot
                    ? 'w-7 bg-[#C48341]'
                    : 'w-1.5 bg-white/50 hover:bg-white/80'
                }`}
                aria-label={`Go to image ${realIndex + 1}`}
                aria-current={realIndex === activeDot ? 'true' : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
