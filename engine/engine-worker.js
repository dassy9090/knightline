importScripts("engine.js");

const engine = new ChessEngine.Engine();

function clamp(value, lo, hi, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

function flattenMate(score) {
  if (Math.abs(score) < 29000) return score;
  const sign = score > 0 ? 1 : -1;
  const plies = Math.max(1, 30000 - Math.abs(score));
  return sign * (10000 - Math.min(9999, plies * 100));
}

function analyze(msg) {
  const depth = clamp(msg.depth, 1, 30, 15);
  const maxTimeMs = clamp(msg.maxTimeMs, 50, 30000, 2000);
  const wantAlternatives = msg.alternatives === true;
  const r = engine.think(msg.fen, depth, maxTimeMs, wantAlternatives);

  if (!r.bestMove) {
    return {
      success: false,
      error: r.mate === 0 ? "Checkmate - no legal moves" : "Stalemate - no legal moves",
    };
  }

  const blackToMove = msg.fen.trim().split(/\s+/)[1] === "b";
  const pov = blackToMove ? -1 : 1;

  return {
    success: true,
    data: {
      success: true,
      analysis: {
        bestMove: r.bestMove,
        ponder: r.ponder,
        evaluation: r.mate === null ? r.score * pov : null,
        mate: r.mate === null ? null : r.mate * pov,
        depth: r.depth,
        nodes: r.nodes,
        pv: r.pv,
        analysisTime: r.timeMs,
      },
      meta: {
        requestedDepth: depth,
        actualDepth: r.depth,
        tier: "local",
        cached: false,
        fallbackUsed: false,
        alternativeUsed: false,
        engine: "knightline-local",
        rootScore: flattenMate(r.score),
        alternatives: wantAlternatives ? r.alternatives : [],
      },
    },
  };
}

self.onmessage = (event) => {
  const msg = event.data || {};
  let result;
  try {
    result = analyze(msg);
  } catch (err) {
    result = { success: false, error: (err && err.message) || String(err) };
  }
  self.postMessage({ id: msg.id, result: result });
};
