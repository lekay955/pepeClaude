import { useEffect, useRef } from 'react';
import { HeroScene } from '@/components/HeroScene';

// ─────────────────────────────────────────────────────────────────────────
// Extra scroll distance while Hero is pinned (vh), i.e. how much scroll
// room the shrink-and-reveal animation gets before it hands off to the
// next section.
//
// IMPORTANT: this must stay >= 100 (a full viewport) AND the section that
// follows the hero (Impressions, in App.tsx) must be pulled up by exactly
// this many vh via a negative margin-top. That's what makes Impressions
// already be sitting — fully in place, just hidden behind the hero card —
// by the time the hero finishes shrinking, instead of popping in late.
// See HERO_PEEL_VH usage in App.tsx.
// ─────────────────────────────────────────────────────────────────────────
export const HERO_PEEL_VH = 120;

// Shrink animation window, expressed as a fraction of the pin's scroll
// progress (0 → 1). Nothing happens before SHRINK_START (lets the hero
// breathe normally for the first bit of scroll); the card reaches its
// final small size at SHRINK_END and just holds there until the pin
// releases.
const SHRINK_START = 0.08;
const SHRINK_END = 0.82;

const MIN_SCALE = 0.55;   // how small the card gets at the end
const MAX_RADIUS = 40;    // px, corner rounding at full shrink
const MAX_DRIFT = 24;     // px, small upward drift while shrinking

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function HeroCurtain() {
  const pinRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);

  const rafRef = useRef<number>(0);
  const activeRef = useRef(false);
  const peelRef = useRef<number>(0);

  useEffect(() => {
    const pin = pinRef.current;
    const wrapper = wrapperRef.current;
    const clip = clipRef.current;
    if (!pin || !wrapper || !clip) return;

    // ── Cache layout: read once per measure, not per frame ──
    const measure = () => {
      peelRef.current = Math.max(1, pin.offsetHeight - window.innerHeight);
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });

    // ── Single rAF loop — reads layout once, writes styles once ──
    const update = () => {
      const rect = pin.getBoundingClientRect();
      const peel = peelRef.current;
      const progress = Math.max(0, Math.min(1, -rect.top / peel));

      // Remap the pin's raw scroll progress into the shrink window, then ease.
      const t = Math.max(
        0,
        Math.min(1, (progress - SHRINK_START) / (SHRINK_END - SHRINK_START)),
      );
      const eased = easeOutCubic(t);

      const scale = 1 - eased * (1 - MIN_SCALE);
      const radius = eased * MAX_RADIUS;
      const ty = -eased * MAX_DRIFT;
      const shadowStrength = eased;

      // Outer wrapper — scale + drift + shadow. Shrinks toward bottom-center,
      // so the card stays anchored near the bottom of the viewport and
      // "shrivels" upward/inward, exactly like the reference.
      wrapper.style.transform =
        `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      wrapper.style.borderRadius = `${radius.toFixed(1)}px`;
      wrapper.style.boxShadow =
        `0 ${(24 + shadowStrength * 48).toFixed(0)}px ${(48 + shadowStrength * 96).toFixed(0)}px rgba(0,0,0,${(shadowStrength * 0.55).toFixed(2)})`;

      // Inner clip — same radius, actually clips HeroScene's contents
      // (all the parallax layers, particles, spotlight — everything)
      // so the whole hero rounds off as one flat card.
      clip.style.borderRadius = `${radius.toFixed(1)}px`;

      if (progress > 0.001 && progress < 0.999) {
        rafRef.current = requestAnimationFrame(update);
      } else {
        activeRef.current = false;
      }
    };

    const kick = () => {
      if (!activeRef.current) {
        activeRef.current = true;
        rafRef.current = requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', kick, { passive: true });
    kick(); // set initial state

    return () => {
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={pinRef}
      className="relative"
      style={{ height: `calc(100vh + ${HERO_PEEL_VH}vh)`, backgroundColor: '#032312' }}
    >
      {/* Sticky — never transformed, never animated. Higher z-index than
          whatever follows (Impressions), so it visually sits ON TOP of it
          while shrinking, revealing Impressions in the gaps as it shrinks. */}
      <div className="sticky top-0 h-screen overflow-hidden z-30">
        {/* HeroWrapper — scale / drift / shadow live here */}
        <div
          ref={wrapperRef}
          className="h-screen"
          style={{
            willChange: 'transform, border-radius, box-shadow',
            transformOrigin: '50% 100%',
          }}
        >
          {/* Clip layer — border-radius + overflow hidden, actually masks
              HeroScene's contents into a rounded card. */}
          <div
            ref={clipRef}
            className="h-full w-full overflow-hidden"
            style={{ willChange: 'border-radius' }}
          >
            <HeroScene />
          </div>
        </div>
      </div>
    </div>
  );
}
