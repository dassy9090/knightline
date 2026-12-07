(function (root) {
  "use strict";

  const MIN_MS = 260;

  const LEVELS = {
    low: { rank: 0, depth: 6, searchMs: 700, thinkScale: 0.55, slipScale: 3.2, altDepth: 4 },
    medium: { rank: 1, depth: 10, searchMs: 1400, thinkScale: 0.9, slipScale: 1.6, altDepth: 6 },
    high: { rank: 2, depth: 16, searchMs: 2600, thinkScale: 1.35, slipScale: 0.9, altDepth: 8 },
    extra: { rank: 3, depth: 22, searchMs: 4200, thinkScale: 1.9, slipScale: 0.45, altDepth: 9 },
    max: { rank: 4, depth: 30, searchMs: 6500, thinkScale: 2.6, slipScale: 0.2, altDepth: 10 },
  };

  const DEFAULT_LEVEL = "high";

  function levelProfile(name) {
    return LEVELS[String(name || "").toLowerCase()] || LEVELS[DEFAULT_LEVEL];
  }

  function levelNames() {
    return Object.keys(LEVELS);
  }

  function gauss() {
    let u = 0;
    let v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function clamp(value, lo, hi) {
    return Math.max(lo, Math.min(hi, value));
  }

  function thinkTime(ctx) {
    const legalMoves = Math.max(1, ctx.legalMoves || 20);
    const forcingMoves = ctx.forcingMoves || 0;
    const swing = Math.abs(ctx.evalSwingCp || 0);

    let median = 900 + 46 * Math.sqrt(legalMoves) * 2.6;
    median += forcingMoves * 120;
    median += Math.min(2600, swing * 2.2);
    if (ctx.isOpening) median *= 0.42;
    if (ctx.isRecapture && forcingMoves === 1) median *= 0.3;

    const sigma = 0.52;
    let sample = median * Math.exp(sigma * gauss() - (sigma * sigma) / 2);

    if (Math.random() < 0.055) sample *= 1.7 + Math.random() * 0.9;

    sample *= ctx.thinkScale !== undefined ? ctx.thinkScale : 1;

    return Math.max(MIN_MS, sample);
  }

  function applyClock(sample, clockMs, incrementMs) {
    if (!Number.isFinite(clockMs) || clockMs <= 0) return sample;

    const inc = Number.isFinite(incrementMs) ? incrementMs : 0;
    const hardCeiling = Math.max(140, clockMs - 900);
    const softCeiling = Math.min(clockMs * 0.2, hardCeiling);
    if (sample <= softCeiling) return sample;

    const overshoot = sample - softCeiling;
    const decayed = softCeiling + overshoot * Math.exp(-overshoot / Math.max(120, softCeiling * 0.5));
    const jittered = decayed * (0.82 + Math.random() * 0.36);
    return Math.max(140, Math.min(hardCeiling, jittered + inc * 0.5));
  }

  function splitPhases(total) {
    if (!(total > 0)) return { pauseMs: 0, moveMs: 0 };
    const jitter = 0.6 + Math.random() * 0.28;
    const moveMs = clamp(total * (1 - jitter), 120, 2200);
    return { pauseMs: Math.max(0, Math.round(total - moveMs)), moveMs: Math.round(moveMs) };
  }

  function slipChance(ctx) {
    const base = ctx.baseRate !== undefined ? ctx.baseRate : 0.04;
    const legalMoves = ctx.legalMoves || 20;
    const forcingMoves = ctx.forcingMoves || 0;

    const legalFactor = clamp(0.55 + legalMoves / 28 / 2.22, 0.6, 1.5);
    const forcingFactor = 1 - Math.min(0.55, forcingMoves * 0.09);

    let rate = base * legalFactor * forcingFactor;
    rate *= ctx.slipScale !== undefined ? ctx.slipScale : 1;

    if (Number.isFinite(ctx.clockMs) && ctx.clockMs > 0) {
      if (ctx.clockMs < 10000) rate *= 2.4;
      else if (ctx.clockMs < 30000) rate *= 1.55;
    }

    return clamp(rate, 0, 0.45);
  }

  root.KnightlineTiming = {
    thinkTime,
    applyClock,
    splitPhases,
    slipChance,
    levelProfile,
    levelNames,
    LEVELS,
    DEFAULT_LEVEL,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);