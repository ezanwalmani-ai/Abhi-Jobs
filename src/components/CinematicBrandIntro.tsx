import React, { useEffect, useRef, useState, useCallback, useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const INTRO_SESSION_KEY = 'abhijobs_cinematic_intro_seen';

const TOTAL_DURATION_MS = 8200;

// Exact choreography beats (ms) — unbroken, fluid motion from first bounce to final lockup
const T_HOP1_HIT = 380; // Hits DISCOVER. -> flips to BLUE
const T_IMPACT1_END = 460;
const T_HOP2_HIT = 900; // Hits APPLY. -> flips to WHITE
const T_IMPACT2_END = 980;
const T_HOP3_HIT = 1420; // Hits GROW. -> flips to BLUE
const T_IMPACT3_END = 1500;
const T_CATCH_HIT = 1920; // Flips to WHITE & arcs smoothly over APPLY. with continuous motion
const T_DROP_PEAK = 2220; // Smooth elastic anticipation lift (zero freeze frame!)
const T_DROP_EXPAND = 2400; // Plunges straight to exact screen center & bursts into blue circle
const T_BLUE_FULL = 2820; // Full electric blue viewport

const T_FLICK_START = 2700; // White kinetic flick enters continuously as flood completes
const T_WORDMARK_START = 2860; // Official "abhi Jobs" sequential rounded stroke draw-on
const T_WORDMARK_END = 4460;

const T_RETURN_ARC_START = 4440; // Spark launches UP from 's', arcs LEFT overhead
const T_JOBS_IGNITE_START = 4760; // As arc crosses overhead, "Jobs" ignites orange-amber
const T_JOBS_IGNITE_END = 5240;
const T_AJ_DRAW_START = 4920; // Spark lands on left & draws compact white "aJ" emblem
const T_AJ_DRAW_END = 5620;
const T_LOCKUP_GLIDE_START = 4840; // Wordmark glides smoothly right so [aJ] + abhi Jobs stays centered
const T_LOCKUP_GLIDE_END = 5540;
const T_RETURN_ARC_END = 5720;

const T_IRIS_START = 5720; // Giant blue circle shrinks directly onto the circular aJ badge
const T_IRIS_END = 6680;
const T_ORBIT_START = 6560; // Crisp orange micro-spark orbits badge rim as it clicks shut
const T_ORBIT_END = 7180;
const T_TUCK_START = 6660; // Magnetic subtle tightening of badge <-> wordmark gap
const T_TUCK_END = 7060;
const T_TAGLINE_IN = 6800;

const ELECTRIC_BLUE = '#0B43E6';
const BRAND_NAVY = '#0A2A73';
const TAGLINE_WORDS = ['DISCOVER.', 'APPLY.', 'GROW.'] as const;

// Easing utilities
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOutQuart = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rangeP = (ms: number, start: number, end: number) =>
  clamp01((ms - start) / Math.max(1, end - start));

interface CinematicBrandIntroProps {
  isOpen: boolean;
  onComplete: () => void;
}

interface StrokeSpec {
  key: string;
  kind: 'circle' | 'path';
  cx?: number;
  cy?: number;
  r?: number;
  d?: string;
  start: number;
  end: number;
  group: 'abhi' | 'jobs';
}

// Exact official "abhi Jobs" rounded-stroke paths from AbhiJobsLogo.tsx
const WORDMARK_STROKES: StrokeSpec[] = [
  { key: 'a-c', kind: 'circle', cx: 40, cy: 90, r: 30, start: 0.0, end: 0.22, group: 'abhi' },
  { key: 'a-s', kind: 'path', d: 'M70 60V120', start: 0.13, end: 0.27, group: 'abhi' },
  { key: 'b-s', kind: 'path', d: 'M105 20V120', start: 0.18, end: 0.34, group: 'abhi' },
  { key: 'b-c', kind: 'circle', cx: 135, cy: 90, r: 30, start: 0.25, end: 0.44, group: 'abhi' },
  { key: 'h-s', kind: 'path', d: 'M185 20V120', start: 0.32, end: 0.48, group: 'abhi' },
  {
    key: 'h-a',
    kind: 'path',
    d: 'M185 88C185 50 245 50 245 88V120',
    start: 0.4,
    end: 0.57,
    group: 'abhi',
  },
  { key: 'i-s', kind: 'path', d: 'M285 60V120', start: 0.47, end: 0.61, group: 'abhi' },
  {
    key: 'J',
    kind: 'path',
    d: 'M380 20V88C380 118 345 126 332 104',
    start: 0.52,
    end: 0.71,
    group: 'jobs',
  },
  { key: 'o', kind: 'circle', cx: 440, cy: 90, r: 30, start: 0.61, end: 0.79, group: 'jobs' },
  { key: 'b2-s', kind: 'path', d: 'M480 20V120', start: 0.68, end: 0.82, group: 'jobs' },
  { key: 'b2-c', kind: 'circle', cx: 510, cy: 90, r: 30, start: 0.74, end: 0.9, group: 'jobs' },
  {
    key: 's',
    kind: 'path',
    d: 'M612 74C602 52 568 56 568 76C568 96 615 86 615 108C615 130 575 130 564 108',
    start: 0.79,
    end: 1.0,
    group: 'jobs',
  },
];

interface WordPoints {
  xs: [number, number, number];
  baselineY: number;
  centerX: number;
}

interface BallKinematics {
  x: number;
  y: number;
  angleDeg: number;
  scaleX: number;
  scaleY: number;
  borderRadiusPct: number;
}

/**
 * Exact crisp Swiss-vector gravity ball physics inspired by the reference frames:
 * - True constant horizontal velocity + parabolic gravity arc y = -4H*u*(1-u)
 * - Tilted capsule stretched along travel direction on takeoff & landing
 * - Crisp circle at peak apex (zero weird sideways stretch!)
 * - Snappy tactile squash right on word contact
 */
function sampleOpeningBall(
  ms: number,
  pts: WordPoints,
  viewportW: number,
  viewportH: number
): BallKinematics {
  const [x0, x1, x2] = pts.xs;
  const cx = pts.centerX;
  const hopH = Math.min(126, Math.max(76, viewportH * 0.14));
  const hoverY = pts.baselineY - Math.min(44, Math.max(30, viewportH * 0.055));

  const arcSample = (
    fromX: number,
    toX: number,
    uRaw: number,
    peakH: number,
    fromYOffset = 0,
    toYOffset = 0
  ): BallKinematics => {
    const u = clamp01(uRaw);
    const x = lerp(fromX, toX, u);
    const baseLine = lerp(pts.baselineY + fromYOffset, pts.baselineY + toYOffset, u);
    const arc = 4 * u * (1 - u);
    const y = baseLine - arc * peakH;

    // Velocity tangent -> crisp tilt along motion arc
    const vx = toX - fromX;
    const vy = toYOffset - fromYOffset - 4 * peakH * (1 - 2 * u);
    const rawAngle = (Math.atan2(vy, vx) * 180) / Math.PI;
    const speedMag = Math.hypot(vx * 0.35, vy);
    const speedNorm = clamp01(speedMag / Math.max(1, peakH * 3.8));

    return {
      x,
      y,
      angleDeg: rawAngle,
      scaleX: 1 + speedNorm * 0.56,
      scaleY: 1 - speedNorm * 0.14,
      borderRadiusPct: 999,
    };
  };

  const impactSample = (x: number, uRaw: number): BallKinematics => {
    const u = clamp01(uRaw);
    const s = Math.sin(u * Math.PI);
    return {
      x,
      y: pts.baselineY + s * 4,
      angleDeg: 0,
      scaleX: 1 + s * 0.42,
      scaleY: 1 - s * 0.32,
      borderRadiusPct: 999,
    };
  };

  // Entrance fall from top-left toward DISCOVER.
  if (ms < T_HOP1_HIT) {
    const startX = Math.max(24, x0 - Math.min(180, viewportW * 0.3));
    return arcSample(startX, x0, ms / T_HOP1_HIT, hopH * 0.45, -hopH * 1.15, 0);
  }
  if (ms < T_IMPACT1_END) {
    return impactSample(x0, (ms - T_HOP1_HIT) / (T_IMPACT1_END - T_HOP1_HIT));
  }

  // Hop 2: DISCOVER. -> APPLY.
  if (ms < T_HOP2_HIT) {
    return arcSample(x0, x1, (ms - T_IMPACT1_END) / (T_HOP2_HIT - T_IMPACT1_END), hopH * 0.96);
  }
  if (ms < T_IMPACT2_END) {
    return impactSample(x1, (ms - T_HOP2_HIT) / (T_IMPACT2_END - T_HOP2_HIT));
  }

  // Hop 3: APPLY. -> GROW.
  if (ms < T_HOP3_HIT) {
    return arcSample(x1, x2, (ms - T_IMPACT2_END) / (T_HOP3_HIT - T_IMPACT2_END), hopH * 1.08);
  }
  if (ms < T_IMPACT3_END) {
    return impactSample(x2, (ms - T_HOP3_HIT) / (T_IMPACT3_END - T_HOP3_HIT));
  }

  // Smooth continuous catch arc back to exact horizontal viewport center above APPLY.
  const targetCenterX = viewportW * 0.5;
  if (ms < T_CATCH_HIT) {
    const u = (ms - T_IMPACT3_END) / (T_CATCH_HIT - T_IMPACT3_END);
    const s = arcSample(x2, targetCenterX, u, hopH * 0.9, 0, hoverY - pts.baselineY);
    if (u > 0.6) {
      const k = easeInOutCubic((u - 0.6) / 0.4);
      s.angleDeg = lerp(s.angleDeg, 0, k);
      s.scaleX = lerp(s.scaleX, 0.94, k);
      s.scaleY = lerp(s.scaleY, 1.38, k);
    }
    return s;
  }

  // Seamless elastic rise + pill coil -> straight into vertical anticipation peak (ZERO dead pause!)
  if (ms < T_DROP_PEAK) {
    const u = rangeP(ms, T_CATCH_HIT, T_DROP_PEAK);
    const rise = easeOutCubic(u);
    // Pill squashes briefly on entry then stretches cleanly into a round spring-loaded orb at apex
    const squashDip = Math.sin(clamp01(u / 0.48) * Math.PI) * 0.24;
    return {
      x: targetCenterX,
      y: lerp(hoverY, hoverY - 22, rise),
      angleDeg: 0,
      scaleX: lerp(0.94, 0.96, rise) + squashDip,
      scaleY: lerp(1.38, 0.96, rise) - squashDip * 0.7,
      borderRadiusPct: 999,
    };
  }

  // Gravity plunge straight into exact viewport center with natural droplet elongation
  const u = easeInCubic(rangeP(ms, T_DROP_PEAK, T_DROP_EXPAND));
  const dropletStretch = Math.sin(u * Math.PI * 0.75) * 0.34;
  return {
    x: targetCenterX,
    y: lerp(hoverY - 22, viewportH * 0.5, u),
    angleDeg: 0,
    scaleX: lerp(0.96, 1.0, u) - dropletStretch * 0.45,
    scaleY: lerp(0.96, 1.0, u) + dropletStretch,
    borderRadiusPct: 999,
  };
}

/**
 * Exact official "abhi Jobs" rounded geometric wordmark with deterministic stroke write-on
 * and directional left-to-right orange-amber ignition across "Jobs".
 */
const KineticAbhiWordmark: React.FC<{
  drawProgress: number;
  abhiColor: string;
  jobsIgniteProgress: number; // 0 = white, 1 = full orange-amber gradient left->right
  forceJobsGradient?: boolean;
  className?: string;
}> = ({ drawProgress, abhiColor, jobsIgniteProgress, forceJobsGradient = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `intro-abhi-grad-${uid}`;
  const clipId = `intro-jobs-clip-${uid}`;
  const dotP = clamp01((drawProgress - 0.55) / 0.14);
  const dotScale = dotP <= 0 ? 0 : Math.max(0, easeOutBack(dotP));

  // Sweeping left-to-right clip box across "Jobs" (x: 315 -> 640)
  const wipeRightX = forceJobsGradient ? 640 : lerp(315, 640, jobsIgniteProgress);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 5 632 136"
      role="img"
      aria-label="abhi Jobs"
      className={`block shrink-0 overflow-visible select-none ${className}`}
    >
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1="330"
          y1="140"
          x2="620"
          y2="10"
        >
          <stop offset="0" stopColor="#FF4D00" />
          <stop offset="1" stopColor="#FFB400" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="315" y="0" width={Math.max(0, wipeRightX - 315)} height="150" />
        </clipPath>
      </defs>

      <g fill="none" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round">
        {/* "abhi" */}
        {WORDMARK_STROKES.filter((s) => s.group === 'abhi').map((s) => {
          const localP = clamp01((drawProgress - s.start) / (s.end - s.start));
          const len = easeOutCubic(localP);
          if (len <= 0.001) return null;
          const opacity = Math.min(1, localP * 5);
          return s.kind === 'circle' ? (
            <circle
              key={s.key}
              cx={s.cx}
              cy={s.cy}
              r={s.r}
              stroke={abhiColor}
              strokeOpacity={opacity}
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - len}
            />
          ) : (
            <path
              key={s.key}
              d={s.d}
              stroke={abhiColor}
              strokeOpacity={opacity}
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - len}
            />
          );
        })}

        {/* "Jobs" white base (when not fully ignited) */}
        {!forceJobsGradient &&
          WORDMARK_STROKES.filter((s) => s.group === 'jobs').map((s) => {
            const localP = clamp01((drawProgress - s.start) / (s.end - s.start));
            const len = easeOutCubic(localP);
            if (len <= 0.001) return null;
            const opacity = Math.min(1, localP * 5);
            return s.kind === 'circle' ? (
              <circle
                key={`${s.key}-w`}
                cx={s.cx}
                cy={s.cy}
                r={s.r}
                stroke="#FFFFFF"
                strokeOpacity={opacity}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - len}
              />
            ) : (
              <path
                key={`${s.key}-w`}
                d={s.d}
                stroke="#FFFFFF"
                strokeOpacity={opacity}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - len}
              />
            );
          })}

        {/* "Jobs" vivid Fire Orange-to-Amber sweep */}
        {(forceJobsGradient || jobsIgniteProgress > 0.005) && (
          <g clipPath={`url(#${clipId})`}>
            {WORDMARK_STROKES.filter((s) => s.group === 'jobs').map((s) => {
              const localP = clamp01((drawProgress - s.start) / (s.end - s.start));
              const len = easeOutCubic(localP);
              if (len <= 0.001) return null;
              const opacity = Math.min(1, localP * 5);
              return s.kind === 'circle' ? (
                <circle
                  key={`${s.key}-g`}
                  cx={s.cx}
                  cy={s.cy}
                  r={s.r}
                  stroke={`url(#${gradId})`}
                  strokeOpacity={opacity}
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - len}
                />
              ) : (
                <path
                  key={`${s.key}-g`}
                  d={s.d}
                  stroke={`url(#${gradId})`}
                  strokeOpacity={opacity}
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - len}
                />
              );
            })}
          </g>
        )}
      </g>

      {/* Dot of "i" pops cleanly with elastic overshoot */}
      {dotScale > 0.01 && (
        <circle
          cx="285"
          cy="26"
          r="13"
          fill={abhiColor}
          style={{
            transformOrigin: '285px 26px',
            transform: `scale(${dotScale})`,
          }}
        />
      )}
    </svg>
  );
};

/**
 * Compact "aJ" Brand Mark drawn stroke-by-stroke right when the overhead spark
 * loops around to the left side of the wordmark (verbatim paths from AbhiJobsLogo.tsx).
 */
const KineticAbhiMark: React.FC<{ drawProgress: number; className?: string }> = ({
  drawProgress,
  className = '',
}) => {
  const aCircle = easeOutCubic(rangeP(drawProgress, 0.0, 0.48));
  const aStem = easeOutCubic(rangeP(drawProgress, 0.34, 0.64));
  const jHook = easeOutCubic(rangeP(drawProgress, 0.5, 1.0));

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 180 140"
      aria-hidden="true"
      className={`block shrink-0 select-none ${className}`}
    >
      <g fill="none" stroke="#FFFFFF" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round">
        {aCircle > 0.001 && (
          <circle
            cx="48"
            cy="86"
            r="30"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - aCircle}
          />
        )}
        {aStem > 0.001 && (
          <path
            d="M78 56V116"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - aStem}
          />
        )}
        {jHook > 0.001 && (
          <path
            d="M150 22V86C150 116 116 124 104 102"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - jHook}
          />
        )}
      </g>
    </svg>
  );
};

export const CinematicBrandIntro: React.FC<CinematicBrandIntroProps> = ({
  isOpen,
  onComplete,
}) => {
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const badgeAnchorRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([null, null, null]);

  const [elapsedMs, setElapsedMs] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewport, setViewport] = useState({ width: 1280, height: 720 });
  const [wordPoints, setWordPoints] = useState<WordPoints>({
    xs: [470, 640, 810],
    baselineY: 340,
    centerX: 640,
  });
  const [badgeRect, setBadgeRect] = useState<{ cx: number; cy: number; r: number }>({
    cx: 410,
    cy: 360,
    r: 30,
  });

  useEffect(() => {
    try {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    } catch {
      return undefined;
    }
  }, []);

  const effectiveMs = reducedMotion ? TOTAL_DURATION_MS : elapsedMs;
  const inOpening = effectiveMs < T_BLUE_FULL;
  const inWordmarkStage = reducedMotion || effectiveMs >= T_BLUE_FULL - 40;

  const measureGeometry = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    setViewport({ width: w, height: h });

    const rects = wordRefs.current.map((el) => el?.getBoundingClientRect() || null);
    if (rects[0] && rects[1] && rects[2] && rects[0].width > 0) {
      setWordPoints({
        xs: [
          rects[0].left + rects[0].width / 2,
          rects[1].left + rects[1].width / 2,
          rects[2].left + rects[2].width / 2,
        ],
        baselineY: rects[0].top - 14,
        centerX: (rects[0].left + rects[2].right) / 2,
      });
    }

    if (badgeAnchorRef.current) {
      const r = badgeAnchorRef.current.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setBadgeRect({
          cx: r.left + r.width / 2,
          cy: r.top + r.height / 2,
          r: r.width / 2,
        });
      }
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    measureGeometry();
    const id = requestAnimationFrame(measureGeometry);
    window.addEventListener('resize', measureGeometry);
    document.fonts?.ready?.then(measureGeometry).catch(() => {});
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', measureGeometry);
    };
  }, [isOpen, inOpening, inWordmarkStage, measureGeometry]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (isOpen) {
      completedRef.current = false;
      startTimeRef.current = null;
      setElapsedMs(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finishIntro();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, finishIntro]);

  useEffect(() => {
    if (!isOpen) return;
    const totalMs = reducedMotion ? 1600 : TOTAL_DURATION_MS;
    const tick = (now: number) => {
      if (startTimeRef.current === null) startTimeRef.current = now;
      const ms = now - startTimeRef.current;
      setElapsedMs(Math.min(ms, totalMs));
      if (ms >= totalMs) {
        finishIntro();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isOpen, reducedMotion, finishIntro]);

  // --- Phase 1 Exact Hard-Cut Background Flips (White -> Blue -> White -> Blue -> White) ---
  const isOpeningBlue =
    (effectiveMs >= T_HOP1_HIT && effectiveMs < T_HOP2_HIT) ||
    (effectiveMs >= T_HOP3_HIT && effectiveMs < T_CATCH_HIT);

  const openingBall = sampleOpeningBall(effectiveMs, wordPoints, viewport.width, viewport.height);
  const ballPx = viewport.width < 480 ? 17 : viewport.width < 768 ? 20 : 22;

  // Smooth magnetic exit of DISCOVER. APPLY. GROW. as the ball gathers energy at center
  const wordHitTimes = [T_HOP1_HIT, T_HOP2_HIT, T_HOP3_HIT];
  const taglineExitP = easeInOutCubic(rangeP(effectiveMs, T_CATCH_HIT - 60, T_DROP_EXPAND - 40));
  const taglineOpacity = 1 - taglineExitP;
  const taglineScale = lerp(1, 0.93, taglineExitP);
  const taglineLiftY = lerp(0, -10, taglineExitP);

  // Subtle inward-contracting energy ring while the ball coils before plunging
  const coilRingP = rangeP(effectiveMs, T_CATCH_HIT - 20, T_DROP_PEAK + 40);
  const coilRingRadius = lerp(ballPx * 2.8, ballPx * 0.52, easeInCubic(coilRingP));

  // Expanding perfect blue circle + shockwave ring from EXACT viewport center (matching ball handoff!)
  const maxCoverR = Math.hypot(viewport.width, viewport.height) * 1.15;
  const expandCircleP = rangeP(effectiveMs, T_DROP_EXPAND, T_BLUE_FULL);
  const expandCircleR = lerp(ballPx * 0.5, maxCoverR, easeInOutQuart(expandCircleP));
  const shockRingP = rangeP(effectiveMs, T_DROP_EXPAND, T_DROP_EXPAND + 360);
  const shockRingR = lerp(ballPx * 0.55, Math.min(viewport.width, viewport.height) * 0.65, easeOutCubic(shockRingP));

  // --- Phase 3: Flick + Official "abhi Jobs" Wordmark + Overhead Spark + aJ Draw-On ---
  const flickP = rangeP(effectiveMs, T_FLICK_START, T_WORDMARK_START + 220);
  const wordmarkDrawP = rangeP(effectiveMs, T_WORDMARK_START, T_WORDMARK_END);

  // Overhead white spark ribbon sweeping RIGHT ('s') -> UP -> LEFT -> UNDER ('aJ')
  const returnArcP = rangeP(effectiveMs, T_RETURN_ARC_START, T_RETURN_ARC_END);
  const jobsIgniteP = easeInOutCubic(rangeP(effectiveMs, T_JOBS_IGNITE_START, T_JOBS_IGNITE_END));
  const ajDrawP = reducedMotion ? 1 : rangeP(effectiveMs, T_AJ_DRAW_START, T_AJ_DRAW_END);

  // --- Phase 4: Smooth Glide + Giant Blue Circle Iris Collapsing Around aJ Emblem ---
  const lockupGlideP = easeInOutCubic(rangeP(effectiveMs, T_LOCKUP_GLIDE_START, T_LOCKUP_GLIDE_END));
  const gapPx = viewport.width < 640 ? 10 : viewport.width < 768 ? 12 : 16;
  const badgeRadius = badgeRect.r;
  const initialCenterShift = -(badgeRadius + gapPx * 0.5);
  const sharedShiftX = reducedMotion ? 0 : lerp(initialCenterShift, 0, lockupGlideP);

  // Magnetic final tuck once the blue circle snaps into badge size (frames 19->20 of ending.png!)
  const tuckP = reducedMotion ? 0 : easeOutBack(rangeP(effectiveMs, T_TUCK_START, T_TUCK_END));
  const tuckAmt = (viewport.width < 640 ? 2.5 : 4) * Math.max(0, Math.min(1.25, tuckP));

  // Collapsing giant blue circle (sweeps from left-biased massive circle straight onto badgeRect!)
  const irisP = reducedMotion ? 1 : rangeP(effectiveMs, T_IRIS_START, T_IRIS_END);
  const irisEased = easeInOutQuart(irisP);
  // Start slightly right of center so its sweeping right edge crosses 'Jobs' -> 'abhi' -> lands cleanly on 'aJ'!
  const irisStartCx = viewport.width * 0.16;
  const irisStartCy = viewport.height * 0.5;
  const irisCx = lerp(irisStartCx, badgeRect.cx + tuckAmt * 0.5, irisEased);
  const irisCy = lerp(irisStartCy, badgeRect.cy, irisEased);
  const irisR = lerp(maxCoverR, badgeRect.r, irisEased);

  // Final orbit accent spark + delicate halo ring right as the circular badge clicks shut
  const orbitP = rangeP(effectiveMs, T_ORBIT_START, T_ORBIT_END);
  const orbitAngle = -Math.PI * 0.75 + easeOutCubic(orbitP) * Math.PI * 2.1;
  const orbitR = badgeRect.r + 3.5;
  const haloP = rangeP(effectiveMs, T_IRIS_END - 90, T_IRIS_END + 520);

  // Subtle tagline below completed final lockup
  const finalTaglineP = reducedMotion
    ? 1
    : easeOutCubic(rangeP(effectiveMs, T_TAGLINE_IN, T_TAGLINE_IN + 420));

  const progressPct = reducedMotion
    ? Math.min(100, (elapsedMs / 1600) * 100)
    : Math.min(100, (elapsedMs / TOTAL_DURATION_MS) * 100);

  // Light chrome (Skip button / hint) matches the active background contrast
  const isLightChrome =
    (inOpening && !isOpeningBlue && expandCircleP < 0.45) ||
    (inWordmarkStage && irisP > 0.5);

  // Responsive fluid sizing across Mobile (320px) -> Desktop (1920px)
  const badgeSizeClass = 'w-10 h-10 sm:w-[52px] sm:h-[52px] md:w-[60px] md:h-[60px]';
  const wordmarkSizeClass = 'w-[min(60vw,310px)] sm:w-[min(54vw,390px)] md:w-[420px]';
  const lockupGapClass = 'gap-2.5 sm:gap-3 md:gap-4';
  const settledBadgeColor =
    irisP > 0.8
      ? `linear-gradient(140deg, ${ELECTRIC_BLUE} 0%, ${BRAND_NAVY} 100%)`
      : ELECTRIC_BLUE;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="ABHI JOBS Brand Introduction"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.015 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] overflow-hidden select-none bg-white"
        >
          {/* ================================================================
              ACT 1 & 2: Hard-Cut Flipping Bounce on DISCOVER. APPLY. GROW.
              + Anticipation Drop & Pure Circle Flood to Electric Blue
              ================================================================ */}
          {inOpening && (
            <div
              className="absolute inset-0 flex items-center justify-center overflow-hidden"
              style={{ backgroundColor: isOpeningBlue ? ELECTRIC_BLUE : '#FFFFFF' }}
            >
              {/* Centered Official Tagline — snaps in on each impact, then pulls smoothly inward */}
              <div
                className="relative z-10 flex items-center justify-center gap-3 sm:gap-6 md:gap-8 px-4 max-w-full will-change-transform"
                style={{
                  opacity: taglineOpacity,
                  transform: `translateY(${taglineLiftY}px) scale(${taglineScale})`,
                }}
              >
                {TAGLINE_WORDS.map((word, idx) => {
                  const hitAt = wordHitTimes[idx];
                  const visible = effectiveMs >= hitAt - 12;
                  const dipP = rangeP(effectiveMs, hitAt, hitAt + 220);
                  const dipY =
                    dipP > 0 && dipP < 1 ? Math.sin(dipP * Math.PI) * 5.5 : 0;
                  const isGrow = idx === 2;
                  const stem = isGrow ? 'GROW' : word.slice(0, -1);

                  return (
                    <span
                      key={word}
                      ref={(el) => {
                        wordRefs.current[idx] = el;
                      }}
                      className="inline-block font-extrabold uppercase tracking-[0.06em] text-[clamp(1.05rem,4.6vw,2.15rem)] leading-none whitespace-nowrap will-change-transform"
                      style={{
                        opacity: visible ? 1 : 0,
                        color: isOpeningBlue ? '#FFFFFF' : ELECTRIC_BLUE,
                        transform: `translateY(${dipY}px)`,
                      }}
                    >
                      {stem}
                      <span
                        style={{
                          color: isGrow && isOpeningBlue ? '#FFB400' : isOpeningBlue ? '#FFFFFF' : ELECTRIC_BLUE,
                        }}
                      >
                        .
                      </span>
                    </span>
                  );
                })}
              </div>

              {/* Inward-contracting energy ring pulling into the pill before the plunge */}
              {coilRingP > 0 && coilRingP < 1 && (
                <div
                  aria-hidden="true"
                  className="fixed z-10 rounded-full border-2 pointer-events-none"
                  style={{
                    left: `${openingBall.x}px`,
                    top: `${openingBall.y}px`,
                    width: `${coilRingRadius * 2}px`,
                    height: `${coilRingRadius * 2}px`,
                    borderColor: ELECTRIC_BLUE,
                    opacity: Math.sin(coilRingP * Math.PI) * 0.42,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              )}

              {/* Crisp Swiss-Vector Gravity Pill / Ball */}
              {expandCircleP === 0 && (
                <div
                  className="fixed z-20 pointer-events-none will-change-transform"
                  style={{
                    left: `${openingBall.x}px`,
                    top: `${openingBall.y}px`,
                    width: `${ballPx}px`,
                    height: `${ballPx}px`,
                    borderRadius: `${openingBall.borderRadiusPct}px`,
                    backgroundColor: isOpeningBlue ? '#FFFFFF' : ELECTRIC_BLUE,
                    transform: `translate(-50%, -50%) rotate(${openingBall.angleDeg}deg) scale(${openingBall.scaleX}, ${openingBall.scaleY})`,
                  }}
                />
              )}

              {/* Expanding blue shockwave ring just ahead of the circle flood */}
              {shockRingP > 0 && shockRingP < 1 && (
                <div
                  aria-hidden="true"
                  className="fixed z-20 rounded-full border-2 pointer-events-none"
                  style={{
                    left: `${viewport.width * 0.5}px`,
                    top: `${viewport.height * 0.5}px`,
                    width: `${shockRingR * 2}px`,
                    height: `${shockRingR * 2}px`,
                    borderColor: ELECTRIC_BLUE,
                    opacity: (1 - shockRingP) * 0.5,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              )}

              {/* Seamless Expanding Blue Circle from EXACT drop coordinates */}
              {expandCircleP > 0 && (
                <div
                  className="fixed inset-0 z-30 pointer-events-none"
                  style={{
                    backgroundColor: ELECTRIC_BLUE,
                    clipPath: `circle(${expandCircleR}px at ${viewport.width * 0.5}px ${viewport.height * 0.5}px)`,
                  }}
                />
              )}
            </div>
          )}

          {/* ================================================================
              ACT 3, 4 & 5: Sequential Draw-On -> Overhead Return Spark ->
              aJ Emblem Write-On -> Giant Blue Circle Iris -> Dead-Center Lockup
              ================================================================ */}
          {inWordmarkStage && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white overflow-hidden">
              {/* Unshifted invisible mirror row for exact dead-center badge coordinates */}
              <div
                aria-hidden="true"
                className="fixed inset-0 flex flex-col items-center justify-center px-4 w-full opacity-0 pointer-events-none"
              >
                <div className={`flex items-center justify-center ${lockupGapClass}`}>
                  <div
                    ref={badgeAnchorRef}
                    className={`${badgeSizeClass} shrink-0 rounded-full`}
                  />
                  <div className={`${wordmarkSizeClass} aspect-[632/136] shrink-0`} />
                </div>
                <p className="mt-4 sm:mt-5 text-[11px] sm:text-xs md:text-sm font-semibold uppercase tracking-[0.26em]">
                  Discover · Apply · Grow
                </p>
              </div>

              {/* Layer A (White Canvas Base): Official Navy "abhi" + Orange-Amber "Jobs" */}
              <div className="relative z-10 flex flex-col items-center justify-center px-4 w-full">
                <div
                  className={`flex items-center justify-center ${lockupGapClass} will-change-transform`}
                  style={{
                    transform: `translateX(${sharedShiftX - tuckAmt * 0.5}px)`,
                  }}
                >
                  <div
                    aria-hidden="true"
                    className={`${badgeSizeClass} shrink-0 rounded-full opacity-0 pointer-events-none`}
                  />
                  <KineticAbhiWordmark
                    drawProgress={reducedMotion ? 1 : wordmarkDrawP}
                    abhiColor={BRAND_NAVY}
                    jobsIgniteProgress={1}
                    forceJobsGradient={true}
                    className={wordmarkSizeClass}
                  />
                </div>

                {/* Soft tagline beneath mathematically dead-center final lockup */}
                <p
                  className="mt-4 sm:mt-5 flex items-center gap-2 text-[11px] sm:text-xs md:text-sm font-semibold uppercase tracking-[0.26em] text-[#64748B] will-change-transform"
                  style={{
                    opacity: finalTaglineP,
                    transform: `translateY(${(1 - finalTaglineP) * 8}px)`,
                  }}
                >
                  <span>Discover</span>
                  <span className="w-1 h-1 rounded-full bg-[#F47A24]" aria-hidden="true" />
                  <span>Apply</span>
                  <span className="w-1 h-1 rounded-full bg-[#F47A24]" aria-hidden="true" />
                  <span>Grow</span>
                </p>
              </div>

              {/* Expanding subtle blue halo ring right when circular badge locks */}
              {haloP > 0 && haloP < 1 && (
                <div
                  aria-hidden="true"
                  className="fixed z-10 rounded-full border-2 border-[#0B43E6] pointer-events-none"
                  style={{
                    left: `${badgeRect.cx + tuckAmt * 0.5}px`,
                    top: `${badgeRect.cy}px`,
                    width: `${badgeRect.r * 2}px`,
                    height: `${badgeRect.r * 2}px`,
                    opacity: (1 - haloP) * 0.42,
                    transform: `translate(-50%, -50%) scale(${lerp(1, 1.85, easeOutCubic(haloP))})`,
                  }}
                />
              )}

              {/* Subtle Orange Orbiting Spark Dot kissing the badge rim on lock! */}
              {orbitP > 0 && orbitP < 1 && (
                <div
                  aria-hidden="true"
                  className="fixed z-30 rounded-full pointer-events-none"
                  style={{
                    left: `${badgeRect.cx + tuckAmt * 0.5 + Math.cos(orbitAngle) * orbitR}px`,
                    top: `${badgeRect.cy + Math.sin(orbitAngle) * orbitR}px`,
                    width: '6px',
                    height: '6px',
                    background: 'linear-gradient(135deg, #FF4D00, #FFB400)',
                    opacity: Math.sin(orbitP * Math.PI),
                    transform: 'translate(-50%, -50%)',
                    boxShadow: '0 0 10px rgba(244, 122, 36, 0.65)',
                  }}
                />
              )}

              {/* Layer B (Overlay Clipped Inside Shrinking Blue Circle Iris!)
                  Matches ending.png: white "abhi Jobs" + overhead spark + white "aJ" mark,
                  collapsing straight around the aJ emblem so "abhi" slices cleanly white -> navy! */}
              <div
                aria-hidden="true"
                className="fixed inset-0 z-20 flex flex-col items-center justify-center overflow-hidden pointer-events-none will-change-[clip-path]"
                style={{
                  background: settledBadgeColor,
                  clipPath: `circle(${irisR}px at ${irisCx}px ${irisCy}px)`,
                }}
              >
                {/* Opening White Kinetic Entry Flick bottom-left (middle.png top row!) */}
                {!reducedMotion && flickP > 0 && flickP < 1 && (
                  <svg
                    viewBox="0 0 600 260"
                    className="absolute w-[min(86vw,540px)] h-auto pointer-events-none"
                    fill="none"
                  >
                    <path
                      d="M110 198 C162 178, 198 130, 232 104"
                      stroke="#FFFFFF"
                      strokeWidth="12"
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray="0.34 1"
                      strokeDashoffset={1 - flickP * 1.4}
                      strokeOpacity={1 - Math.max(0, (flickP - 0.65) / 0.35)}
                    />
                  </svg>
                )}

                {/* White Wordmark + Overhead Return Spark + aJ Draw-On (locked to Layer A coords!) */}
                <div
                  className="relative flex flex-col items-center justify-center px-4 w-full"
                  style={{
                    opacity: irisP < 0.88 ? 1 : Math.max(0, 1 - (irisP - 0.88) / 0.12),
                  }}
                >
                  <div
                    className={`relative flex items-center justify-center ${lockupGapClass} will-change-transform`}
                    style={{
                      transform: `translateX(${sharedShiftX - tuckAmt * 0.5}px)`,
                    }}
                  >
                    {/* Left badge slot — holds the spark-drawn white "aJ" mark while iris > 0 */}
                    <div
                      className={`${badgeSizeClass} shrink-0 flex items-center justify-center`}
                    >
                      {ajDrawP > 0.01 && irisP === 0 && (
                        <KineticAbhiMark
                          drawProgress={ajDrawP}
                          className="w-[64%] h-[64%]"
                        />
                      )}
                    </div>

                    <KineticAbhiWordmark
                      drawProgress={reducedMotion ? 1 : wordmarkDrawP}
                      abhiColor="#FFFFFF"
                      jobsIgniteProgress={jobsIgniteP}
                      className={wordmarkSizeClass}
                    />

                    {/* Overhead Return Spark Arc: launches from 's' (right) -> arcs high LEFT -> curls under 'aJ'! */}
                    {!reducedMotion && returnArcP > 0 && returnArcP < 1 && (
                      <svg
                        viewBox="0 0 800 300"
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[132%] h-auto overflow-visible pointer-events-none"
                        fill="none"
                      >
                        <path
                          d="M 702 152 C 745 58, 560 22, 390 26 C 210 30, 82 68, 72 156 C 64 218, 126 246, 174 202"
                          stroke="#FFFFFF"
                          strokeWidth="12"
                          strokeLinecap="round"
                          pathLength={1}
                          strokeDasharray="0.16 1"
                          strokeDashoffset={1 - returnArcP * 1.18}
                          strokeOpacity={Math.sin(returnArcP * Math.PI)}
                        />
                      </svg>
                    )}
                  </div>

                  {/* Spacer matching tagline height so vertical center stays mathematically locked */}
                  <p className="mt-4 sm:mt-5 text-[11px] sm:text-xs md:text-sm opacity-0 select-none">
                    Discover · Apply · Grow
                  </p>
                </div>

                {/* Final Compact White "aJ" Mark anchored strictly inside the circular blue badge */}
                {(irisP > 0 || reducedMotion) && (
                  <div
                    className="fixed flex items-center justify-center pointer-events-none will-change-transform"
                    style={{
                      left: `${badgeRect.cx + tuckAmt * 0.5}px`,
                      top: `${badgeRect.cy}px`,
                      width: `${badgeRect.r * 2}px`,
                      height: `${badgeRect.r * 2}px`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <KineticAbhiMark drawProgress={1} className="w-[62%] h-[62%]" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Top-Right Accessible Skip Intro Control (44px+ touch target) */}
          <div className="absolute top-0 inset-x-0 z-30 flex items-center justify-end px-4 sm:px-8 pt-4 sm:pt-6 pointer-events-none">
            <button
              type="button"
              onClick={finishIntro}
              className={`pointer-events-auto min-h-[44px] px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F47A24] ${
                isLightChrome
                  ? 'bg-[#0A2A73]/8 hover:bg-[#0A2A73]/14 text-[#0A2A73] border border-[#0A2A73]/15'
                  : 'bg-white/14 hover:bg-white/22 text-white border border-white/25 backdrop-blur-xs'
              }`}
            >
              Skip Intro
            </button>
          </div>

          {/* Bottom Subtle Hint + Razor-Thin Progress Hairline */}
          <div className="absolute bottom-0 inset-x-0 z-30 px-4 sm:px-8 pb-4 sm:pb-6 flex items-center justify-end pointer-events-none">
            <span
              className={`text-[11px] tracking-wide transition-colors duration-200 ${
                isLightChrome ? 'text-[#0A2A73]/45' : 'text-white/50'
              }`}
            >
              Press Esc to skip
            </span>
          </div>
          <div
            className={`absolute bottom-0 inset-x-0 h-[2px] z-30 ${
              isLightChrome ? 'bg-[#0A2A73]/10' : 'bg-white/20'
            }`}
          >
            <div
              className="h-full bg-gradient-to-r from-[#FF4D00] via-[#F47A24] to-[#FFB400] transition-[width] duration-75 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CinematicBrandIntro;
