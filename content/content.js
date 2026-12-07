var _D = false,
  _log = () => {},
  _warn = () => {},
  _err = () => {},
  _info = () => {};

const _qbus = new EventTarget();

let currentPlatform = window.location.hostname.includes("lichess.org") ? "lichess" : "chess.com";

window._chPlatform = currentPlatform;

const _pos = globalThis.KnightlinePosition || null;

function isAnalyzablePage() {
 return !_pos || _pos.isAnalyzablePage(window.location.hostname, window.location.pathname);
}

const AUTO_DELAY_MIN = 1500,
 AUTO_DELAY_MAX = 7000,
 AUTO_ANALYSIS_ONLY_MS = 3000;
let currentFen = null,
 extensionEnabled = true,
 isAnalysisEnabled = true,
 analysisDepth = 30,
 difficultyLevel = "high",
 autoMode = true,
 autoplayEnabled = false,
 autoplayDelay = 1e3,
 autoplayDelayMin = 500,
 autoplayDelayMax = 2e3,
 autoplayVariationEnabled = true,
 isAnalyzing = false,
 boardObserver = null,
 pageObserver = null,
 debounceTimer = null,
 autoplayTimer = null,
 lastAutoplayedFen = null,
  autoplayExpectedTurn = null,
  autoplayMoveCount = null,
 pollingInterval = null,
 cachedBoard = null,
 isSettingUp = false,
 currentRequestId = 0,
 pendingRequestId = null,
 lastApiPosition = null,
 lastPolledPosition = null,
 currentGameId = null,
 detectedTimeControl = null,
 antidetectEnabled = false,
 keybinds = {},
 bindToastEl = null,
 bindToastTimer = 0,
 antidetectIntervalMin = 5,
 antidetectIntervalMax = 6,
 antidetectMoveCounter = 0,
 antidetectNextWeakAt = 0,
 antidetectIsWeakMove = false,
 isGameOver = false,
 gameOverReason = null,
 gameEndWinner = null,
 cachedGameResult = null,
 detectedGameOverTexts = new Set(),
 gameTrackingSent = false,
 lastGameUrl = null;
const DEBOUNCE_DELAY = 150;
let rateLimitedUntil = 0,
 lastBestMove = null,
 lastBestMoveFen = null,
 newGameGracePeriodUntil = 0,
 eventListenerController = null;
const PIECE_MAP = {
 wp: "P",
 wn: "N",
 wb: "B",
 wr: "R",
 wq: "Q",
 wk: "K",
 bp: "p",
 bn: "n",
 bb: "b",
 br: "r",
 bq: "q",
 bk: "k",
  },
 LICHESS_PIECE_MAP = {
"white king": "K",
"white queen": "Q",
"white rook": "R",
"white bishop": "B",
"white knight": "N",
"white pawn": "P",
"black king": "k",
"black queen": "q",
"black rook": "r",
"black bishop": "b",
"black knight": "n",
"black pawn": "p",
  },
 SELECTORS = {
"chess.com": {
 board: ["wc-chess-board", "chess-board", ".board"],
 pieces: ".piece",
 pieceSquarePrefix: "square-",
 moveList: ["wc-simple-move-list",
"wc-move-list",
".move-list",
"vertical-move-list",
        '[class*="move-list"]',
".play-controller-moveList",
".play-controller-moves-container",
".moves-wrapper",
".play-controller-moves",],
 moveNodes: [".move-san-san",
".move-san-component",
".node",
".move",
"[data-ply]",
        '[class*="node"]',
        '[class*="move-san"]',],
 clockActive:
        '[class*="clock"][class*="turn"], [class*="clock"][class*="active"], .clock-bottom.clock-player-turn, .clock-top.clock-player-turn',
 gameOver: [".game-over-modal",
        '[class*="game-over"]',
".modal-game-over",
        '.board-modal-container [class*="game-result"]',
".board-modal-container-container",
".board-modal-container",],
 promotionDialog: [".promotion-window",
".promotion-menu",
".promotion-area",
        '[class*="promotion-"]',
        '[class*="Promotion"]',
        'div[data-cy="promotion-window"]',
".board-modal-container",],
 promotionFallbackContainer: ['[class*="promotion"]',
".promotion-window",
".promotion-menu",
".board-modal-container",],
 timeControl: [".time-selector-next-component button", '[class*="time-selector"] button'],
 timeControlInfo: ['[data-cy="game-info-time"]',
".game-info-time",
        '[class*="time-control"]',
        '[class*="TimeControl"]',
        '[class*="game-info"] [class*="time"]',
".header-time-control",
".game-over-header-time",],
 clockDisplay: [".clock-time-monospace",
".clock-component",
        '[class*="clock"] [class*="time"]',],
 gameCategory: ['[class*="game-type"]', '[class*="GameType"]', '[class*="rating-category"]'],
 gameResult: [".game-over-header-component",
".game-over-modal-content",
".game-over-player-component",
".game-over-modal",
        '[class*="game-over"]',
".modal-game-over",
".board-modal-container-container",
".board-modal-container",
".result-wrap",],
 playerTop:
        '.board-player-default-top .user-tagline-username, [class*="playerTop"] [class*="username"], [class*="player-top"] [class*="user"]',
 playerBottom:
        '.board-player-default-bottom .user-tagline-username, [class*="playerBottom"] [class*="username"], [class*="player-bottom"] [class*="user"]',
    },
 lichess: {
 board: ["cg-board"],
 pieces: "piece",
 boardWrapper: ".cg-wrap",
 flippedClass: "orientation-black",
 promotionContainer: ["#promotion-choice", ".promotion-choice"],
 moveList: ["rm6", "l4x", ".tview2", ".moves", ".analyse__moves", ".round__app"],
 moveNodes: ["kwdb", "move", "san", ".move"],
 clockActive: ".rclock.running",
 clockWhiteClass: "rclock-white",
 clockDisplay: [".rclock .time"],
 gameOver: [".status", ".result-wrap .status"],
 promotionElement: "square",
 timeSetup: [".setup", ".game__meta__infos .header .setup"],
 players: ".ruser .username, .ruser-top name, .ruser-bottom name, .game__meta .user-link",
 animationSkipClasses: ["ghost", "fading"],
    },
  };
function queryFirst(e, t = document) {
 const n = Array.isArray(e) ? e : [e];
 for (const e of n)
 try {
 const n = t.querySelector(e);
 if (n) return n;
    } catch (e) {}
 return null;
}
function sel() {
 return SELECTORS[currentPlatform];
}
const SELECTOR_CATEGORIES = {
 board: "core",
 pieces: "core",
 moveList: "game",
 moveNodes: "game",
 clockActive: "optional",
 clockDisplay: "optional",
 playerTop: "optional",
 playerBottom: "optional",
 players: "optional",
 timeSetup: "optional",
 timeControl: "optional",
 timeControlInfo: "optional",
 gameCategory: "optional",
 gameOver: "event",
 gameResult: "event",
 promotionDialog: "event",
 promotionFallbackContainer: "event",
 promotionElement: "event",
 promotionContainer: "event",
};
function runSelectorDiagnostics() {
 const e = SELECTORS[currentPlatform],
 t = {};
 for (const n of Object.keys(SELECTOR_CATEGORIES)) {
 if (!(n in e)) continue;
 const o = e[n],
 a = Array.isArray(o) ? o : [o],
 l = [];
 let r = false;
 for (const e of a)
 try {
 const t = !!document.querySelector(e);
 l.push({
 selector: e,
 found: t,
        }),
 t && (r = true);
      } catch (t) {
 l.push({
 selector: e,
 found: false,
 error: true,
        });
      }
 const s = SELECTOR_CATEGORIES[n];
 t[n] = {
 selectors: l,
 working: r,
 category: s,
    };
  }
 return t;
}
function reportSelectorDiagnostics(e = false) {
 const t = runSelectorDiagnostics(),
 n = ["event", "optional"],
 o = Object.entries(t)
      .filter(([, e]) => !e.working && !n.includes(e.category))
      .map(([e]) => e),
 a = Object.entries(t)
      .filter(([, e]) => e.working)
      .map(([e]) => e),
 l = ["moveList", "moveNodes"],
 r = o.some((e) => l.includes(e));
 if (!e && r)
 return (
      _log("[Knightline] Move list not yet in DOM - will re-check in 5s"),
 void setTimeout(() => reportSelectorDiagnostics(true), 5e3)
    );
 o.length > 0 &&
    (_warn("[Knightline] Selector diagnostics - BROKEN features:", o.join(", ")),
    _warn(
"[Knightline] Broken selector details:",
 JSON.stringify(
 Object.fromEntries(
 Object.entries(t).filter(([, e]) => !e.working && !n.includes(e.category)),
        ),
 null,
        2,
      ),
    )),
 a.length > 0 && _log("[Knightline] Selector diagnostics - working features:", a.join(", ")),
 safeSendMessage({
 type: "SELECTOR_DIAGNOSTICS",
 platform: currentPlatform,
 results: t,
    });
}
function findBoard(e = true) {
 if (e && cachedBoard && document.contains(cachedBoard)) return cachedBoard;
 for (const e of SELECTORS[currentPlatform].board) {
 const t = document.querySelector(e);
 if (t) return (cachedBoard = t), t;
  }
 return (cachedBoard = null), null;
}
function isBoardFlipped(e) {
 if ("lichess" === currentPlatform) {
 const t = SELECTORS[currentPlatform].boardWrapper,
 n = e.closest(t) || e.parentElement?.closest(t);
 return !!n && n.classList.contains(SELECTORS[currentPlatform].flippedClass);
  }
 return (
    !!e.classList.contains("flipped") ||
    !(!e.hasAttribute("flipped") && "true" !== e.dataset.flipped) ||
    ("wc-chess-board" === e.tagName.toLowerCase() && "black" === e.getAttribute("orientation"))
  );
}
function parsePieceElement(e) {
 const t = e.className.split(" ");
 let n = null,
 o = null;
 for (const e of t) {
    /^[wb][pnbrqk]$/.test(e) && (n = e);
 const t = e.match(/^square-(\d)(\d)$/);
 t &&
      (o = {
 file: parseInt(t[1], 10),
 rank: parseInt(t[2], 10),
      });
  }
 return n && o
    ? {
 piece: PIECE_MAP[n],
 file: o.file,
 rank: o.rank,
      }
    : null;
}
function parseLichessPieceElement(e, t, n) {
 const o = e.classList;
 let a = null,
 l = null;
 for (const e of o)
"white" === e || "black" === e
      ? (a = e)
      : ("king" !== e &&
"queen" !== e &&
"rook" !== e &&
"bishop" !== e &&
"knight" !== e &&
"pawn" !== e) ||
        (l = e);
 if (!a || !l) return null;
 const r = LICHESS_PIECE_MAP[`${a} ${l}`];
 if (!r) return null;
 const s = (e.style.transform || "").match(/translate\(([0-9.]+)px,\s*([0-9.]+)px\)/);
 if (!s) return null;
 const i = parseFloat(s[1]),
 c = parseFloat(s[2]);
 let u, d;
 return (
 n
      ? ((u = 8 - Math.round(i / t)), (d = Math.round(c / t) + 1))
      : ((u = Math.round(i / t) + 1), (d = 8 - Math.round(c / t))),
 u < 1 || u > 8 || d < 1 || d > 8
      ? null
      : {
 piece: r,
 file: u,
 rank: d,
        }
  );
}
function boardToFenPosition(e) {
 const t = [];
 for (let n = 8; n >= 1; n--) {
 let o = "",
 a = 0;
 for (let t = 1; t <= 8; t++) {
 const l = e[n - 1][t - 1];
 l ? (a > 0 && ((o += a), (a = 0)), (o += l)) : a++;
    }
 a > 0 && (o += a), t.push(o);
  }
 return t.join("/");
}
function moveListTurn() {
  const moves = parseMoveList();
  if (moves.length === 0) return null;
  return moves.length % 2 === 1 ? "b" : "w";
}

function clockTurn() {
  const el = document.querySelector(SELECTORS[currentPlatform].clockActive);
  if (!el) return null;
  if ("lichess" === currentPlatform) {
    return el.classList.contains(SELECTORS[currentPlatform].clockWhiteClass) ? "w" : "b";
  }
  const board = findBoard();
  if (!board) return null;
  const flipped = isBoardFlipped(board);
  const bottom = el.classList.contains("clock-bottom") || el.closest('[class*="bottom"]');
  return bottom ? (flipped ? "b" : "w") : flipped ? "w" : "b";
}

function detectTurn() {
  const fromList = moveListTurn();
  const fromClock = clockTurn();

  if (fromList && fromClock && fromList !== fromClock) {
    _warn("[Knightline] Turn mismatch: move list says", fromList, "clock says", fromClock, "- using move list");
    return fromList;
  }
  if (fromList) return fromList;
  if (fromClock) return fromClock;
  return "w";
}
function detectCastlingRights(e) {
 const t = parseMoveList();
 let n = true,
 o = true,
 a = true,
 l = true;
 for (let e = 0; e < t.length; e++) {
 const r = t[e],
 s = e % 2 == 0;
 if (r.isKingsideCastle || r.isQueensideCastle)
 s ? ((n = false), (o = false)) : ((a = false), (l = false));
 else if (
      (r.notation.startsWith("K") && (s ? ((n = false), (o = false)) : ((a = false), (l = false))),
 r.notation.startsWith("R"))
    ) {
 const e = r.notation;
      (e.includes("a1") || (s && e.match(/^Ra[^8]/))) && (o = false),
        (e.includes("h1") || (s && e.match(/^Rh[^8]/))) && (n = false),
        (e.includes("a8") || (!s && e.match(/^Ra/))) && (l = false),
        (e.includes("h8") || (!s && e.match(/^Rh/))) && (a = false);
    }
  }
 const r = e.split("/"),
 s = expandFenRow(r[7] || ""),
 i = expandFenRow(r[0] || "");
"K" !== s[4] && ((n = false), (o = false)),
"R" !== s[7] && (n = false),
"R" !== s[0] && (o = false),
"k" !== i[4] && ((a = false), (l = false)),
"r" !== i[7] && (a = false),
"r" !== i[0] && (l = false);
 let c = "";
 return n && (c += "K"), o && (c += "Q"), a && (c += "k"), l && (c += "q"), c || "-";
}
function detectEnPassant(e) {
 const t = parseMoveList();
 if (0 === t.length) return "-";
 const n = t[t.length - 1];
 if (!n.isPawnMove) return "-";
 const o = n.notation,
 a = o.match(/^([a-h])([27])-?\1([45])$/);
 if (a) {
 const e = a[1],
 t = parseInt(a[2]),
 n = parseInt(a[3]);
 if (2 === Math.abs(n - t)) return e + (2 === t ? 3 : 6);
  }
 const l = o.match(/^([a-h])([45])$/);
 if (l) {
 const t = l[1],
 n = parseInt(l[2]);
 if ("w" === e && 5 === n) return t + "6";
 if ("b" === e && 4 === n) return t + "3";
  }
 return "-";
}
function expandFenRow(e) {
 const t = [];
 for (const n of e)
 if (/\d/.test(n)) {
 const e = parseInt(n, 10);
 for (let n = 0; n < e; n++) t.push(null);
    } else t.push(n);
 return t;
}
let cachedMoveList = null,
 cachedMoveListLength = -1;
function parseMoveList(e = false) {
 let t = null,
 n = [];
 if (((t = queryFirst(SELECTORS[currentPlatform].moveList)), t)) {
 for (const e of SELECTORS[currentPlatform].moveNodes)
 try {
 if (((n = t.querySelectorAll(e)), n.length > 0)) break;
      } catch (e) {}
    0 === n.length &&
      ("lichess" === currentPlatform &&
        _warn(
"[Knightline] Known Lichess move node selectors failed - using notation regex fallback. Update SELECTORS.lichess.moveNodes.",
        ),
      (n = Array.from(t.querySelectorAll("*")).filter((e) => {
 if (e.children.length > 0) return false;
 const t = e.textContent.trim();
 return (
          /^[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]([+#]|=[QRBN])?$/.test(t) || /^O-O(-O)?[+#]?$/.test(t)
        );
      })));
  } else {
 const e =
"lichess" === currentPlatform
        ? document
        : document.querySelector(".board-layout-sidebar") ||
 document.querySelector("#board-layout-sidebar") ||
 document;
 if (e) {
 const o = e.querySelectorAll("div, section, main, wc-simple-move-list, wc-move-list");
 for (const e of o) {
 const o = Array.from(e.querySelectorAll("*")).filter((e) => {
 if (e.children.length > 0) return false;
 const t = e.textContent.trim();
 return (
            /^[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]([+#]|=[QRBN])?$/.test(t) || /^O-O(-O)?[+#]?$/.test(t)
          );
        });
 if (o.length >= 2) {
          (t = e), (n = o);
 break;
        }
      }
    }
  }
 if (!t) return (cachedMoveList = []), (cachedMoveListLength = 0), [];
 if (!e && cachedMoveList && n.length === cachedMoveListLength) return cachedMoveList;
 const o = [];
 for (const e of n) {
 const t = e.textContent.trim();
 t &&
      !/^\d+\.?$/.test(t) &&
      (/^[\s…\.]+$/.test(t) ||
 o.push({
 notation: t,
 isCastle: "O-O" === t || "O-O-O" === t || "0-0" === t || "0-0-0" === t,
 isKingsideCastle: "O-O" === t || "0-0" === t,
 isQueensideCastle: "O-O-O" === t || "0-0-0" === t,
 isCapture: t.includes("x"),
 isPawnMove: /^[a-h]/.test(t) && !/^[KQRBN]/.test(t),
        }));
  }
 return (cachedMoveList = o), (cachedMoveListLength = n.length), o;
}
function clearMoveListCache() {
  (cachedMoveList = null), (cachedMoveListLength = -1);
}
function extractFen() {
 const e = findBoard();
 if (!e) return null;
 const t = Array(8)
    .fill(null)
    .map(() => Array(8).fill(null));
 if ("lichess" === currentPlatform) {
 const n = e.querySelectorAll(SELECTORS[currentPlatform].pieces);
 if (0 === n.length) return null;
 const o = e.closest("cg-container") || e,
 a = (o.clientWidth || o.getBoundingClientRect().width) / 8,
 l = isBoardFlipped(e);
 let r = 0;
 for (const e of n) {
 const n = SELECTORS[currentPlatform].animationSkipClasses || [];
 if (e.cgDragging || n.some((t) => e.classList.contains(t))) continue;
 const o = parseLichessPieceElement(e, a, l);
 o && ((t[o.rank - 1][o.file - 1] = o.piece), r++);
    }
 if (r < 2) return null;
  } else {
 const n = (e.shadowRoot || e).querySelectorAll(SELECTORS[currentPlatform].pieces);
 if (0 === n.length) return null;
 for (const e of n) {
 const n = parsePieceElement(e);
 n && (t[n.rank - 1][n.file - 1] = n.piece);
    }
  }
 const n = boardToFenPosition(t),
 o = detectTurn(),
 a = detectCastlingRights(n),
 l = detectEnPassant(o),
 r = parseMoveList();
 return `${n} ${o} ${a} ${l} 0 ${Math.max(1, Math.floor(r.length / 2) + 1)}`;
}
function isValidFen(e) {
 try {
 if ("undefined" != typeof Chess) {
 if (!new Chess().load(e)) return false;
 const t = _pos ? _pos.getPositionLegalityError(e) : null;
 return !t || (_warn("[Knightline] Skipping impossible position:", t, e), false);
    }
 return 6 === e.split(" ").length;
  } catch (e) {
 return false;
  }
}
function detectGameEndState(e) {
 try {
 if ("undefined" == typeof Chess)
 return {
 isOver: false,
 reason: null,
      };
 const t = new Chess();
 return t.load(e)
      ? t.in_checkmate()
        ? {
 isOver: true,
 reason: "checkmate",
 winner: "w" === t.turn() ? "black" : "white",
          }
        : t.in_stalemate()
          ? {
 isOver: true,
 reason: "stalemate",
            }
          : t.in_draw()
            ? t.insufficient_material()
              ? {
 isOver: true,
 reason: "insufficient_material",
                }
              : t.in_threefold_repetition()
                ? {
 isOver: true,
 reason: "threefold_repetition",
                  }
                : {
 isOver: true,
 reason: "draw",
                  }
            : {
 isOver: false,
 reason: null,
              }
      : {
 isOver: false,
 reason: null,
        };
  } catch (e) {
 return {
 isOver: false,
 reason: null,
    };
  }
}
function detectGameEndFromUI() {
 if ("lichess" === currentPlatform) {
 const e = queryFirst(SELECTORS[currentPlatform].gameOver);
 if (e) {
 const t = e.textContent.toLowerCase();
 if (t.includes("checkmate"))
 return {
 isOver: true,
 reason: "checkmate",
        };
 if (t.includes("stalemate"))
 return {
 isOver: true,
 reason: "stalemate",
        };
 if (t.includes("draw") || t.includes("drawn") || t.includes("fifty move"))
 return {
 isOver: true,
 reason: "draw",
        };
 if (t.includes("resign"))
 return {
 isOver: true,
 reason: "resignation",
        };
 if (t.includes("time out") || t.includes("timeout") || t.includes("ran out of time"))
 return {
 isOver: true,
 reason: "timeout",
        };
 if (t.includes("didn't move") || t.includes("did not move"))
 return {
 isOver: true,
 reason: "timeout",
        };
 if (t.includes("left the game"))
 return {
 isOver: true,
 reason: "opponent_left",
        };
 if (t.includes("abort"))
 return {
 isOver: true,
 reason: "aborted",
        };
 if (t.includes("victorious") || t.includes("wins"))
 return {
 isOver: true,
 reason: "ended",
        };
    }
 return null;
  }
 const e = SELECTORS[currentPlatform].gameOver;
 let t = false;
 for (const n of e) {
 const o = document.querySelector(n);
 if (o) {
 const a = o.getBoundingClientRect();
 if (0 === a.width || 0 === a.height) continue;
 const l = window.getComputedStyle(o);
 if ("none" === l.display || "hidden" === l.visibility || "0" === l.opacity) continue;
 const r = a.left + a.width / 2,
 s = a.top + a.height / 2;
 if (r > 0 && s > 0) {
 const e = document.elementFromPoint(r, s);
 if (e && e !== o && !o.contains(e) && !e.contains(o)) continue;
      }
 t = true;
 const i = o.textContent.toLowerCase();
 if (".board-modal-container" === n && !i.trim()) continue;
 if (detectedGameOverTexts.has(i)) continue;
 let c = "ended";
 if (
        (i.includes("checkmate")
          ? (c = "checkmate")
          : i.includes("stalemate")
            ? (c = "stalemate")
            : i.includes("draw") ||
 i.includes("drawn") ||
 i.includes("repetition") ||
 i.includes("insufficient") ||
 i.includes("agreement")
              ? (c = "draw")
              : i.includes("resigned") || i.includes("resigns") || i.includes("resignation")
                ? (c = "resignation")
                : i.includes("timeout") ||
 i.includes("on time") ||
 i.includes("out of time") ||
 i.includes("time out") ||
 i.includes("ran out")
                  ? (c = "timeout")
                  : (i.includes("abandoned") || i.includes("abort")) && (c = "abandoned"),
"ended" === c)
      )
 continue;
 for (const t of e) {
 const e = document.querySelector(t);
 e && detectedGameOverTexts.add(e.textContent.toLowerCase());
      }
 return (
 cachedGameResult ||
          ((cachedGameResult = detectGameResultFromElement(o)),
 cachedGameResult &&
            _log("[Knightline] Cached game result from modal:", cachedGameResult)),
        {
 isOver: true,
 reason: c,
        }
      );
    }
  }
 return t || detectedGameOverTexts.clear(), null;
}
function algebraicToCoords(e) {
 if (!e || e.length < 2) return null;
 const t = e.charCodeAt(0) - "a".charCodeAt(0) + 1,
 n = parseInt(e[1], 10);
 return t < 1 || t > 8 || n < 1 || n > 8
    ? null
    : {
 file: t,
 rank: n,
      };
}
function parseUciMove(e) {
 if (!e || e.length < 4) return null;
 const t = e.substring(0, 2),
 n = e.substring(2, 4),
 o = e.length > 4 ? e[4] : null,
 a = algebraicToCoords(t),
 l = algebraicToCoords(n);
 return a && l
    ? {
 from: {
 square: t,
          ...a,
        },
 to: {
 square: n,
          ...l,
        },
 promotion: o,
      }
    : null;
}
function getSquarePixelCoords(e, t, n) {
 const o = n.getBoundingClientRect(),
 a = o.width / 8;
 let l, r;
 return (
 isBoardFlipped(n)
      ? ((l = o.left + (8 - e) * a + a / 2), (r = o.top + (t - 1) * a + a / 2))
      : ((l = o.left + (e - 1) * a + a / 2), (r = o.top + (8 - t) * a + a / 2)),
    {
 x: l,
 y: r,
    }
  );
}
function clickBridgeApi() {
 return globalThis.KnightlineClick || null;
}

function bridgeMissing(reason) {
  _warn("[Knightline] [Input] bridge unavailable:", reason);
 return false;
}

function overlayRegistry() {
 try {
 return globalThis.KnightlineOverlay || null;
  } catch (_) {
 return null;
  }
}

function muteOverlayAt(x, y) {
 const registry = overlayRegistry();
 const host = registry && registry.host();
 if (!host || !host.isConnected) return () => {};

 const hit = document.elementFromPoint(x, y);
 if (hit !== host) return () => {};

 const pills = (registry.pills() || []).filter(Boolean);
 const restore = [];
 for (const pill of pills) {
 restore.push([pill, pill.style.pointerEvents]);
 pill.style.pointerEvents = "none";
  }
  _log("[Knightline] [Input] overlay pill over target - muted for gesture");

 return () => {
 for (const [pill, previous] of restore) pill.style.pointerEvents = previous;
  };
}

async function clickSquare(square, board, options = {}) {
 const coords = algebraicToCoords(square);
 if (!coords) {
    _log("[Knightline] [Input] invalid square", square);
 return false;
  }

 const bridge = clickBridgeApi();
 if (!bridge) return bridgeMissing("no bridge script");

 const point = getSquarePixelCoords(coords.file, coords.rank, board);
 if (!point) {
    _log("[Knightline] [Input] no pixel coords for", square);
 return false;
  }

  if (point.x < 0 || point.y < 0 || point.x > window.innerWidth || point.y > window.innerHeight) {
    _warn("[Knightline] [Input] square off-screen:", square);
 return false;
  }

 const release = muteOverlayAt(point.x, point.y);
 try {
 const ok = await bridge.click(point.x, point.y, options);
    _log("[Knightline] [Input] press", square, "at", Math.round(point.x), Math.round(point.y), "->", ok);
 return ok;
  } finally {
 release();
  }
}
async function waitForPromotionDialog(e = 20, t = 50) {
 for (let n = 0; n < e; n++) {
 if ("lichess" === currentPlatform) {
 const e = queryFirst(SELECTORS[currentPlatform].promotionContainer);
 if (e && e.querySelectorAll(SELECTORS[currentPlatform].promotionElement).length >= 4)
 return (
          _log("[Knightline] [Autoplay] Lichess promotion dialog found after", n + 1, "attempts"), e
        );
    } else
 for (const e of SELECTORS[currentPlatform].promotionDialog) {
 const t = document.querySelector(e);
 if (t && null !== t.offsetParent)
 return (
            _log(
"[Knightline] [Autoplay] Promotion dialog found with selector:",
 e,
"after",
 n + 1,
"attempts",
            ),
 t
          );
      }
 await new Promise((e) => setTimeout(e, t));
  }
 return _log("[Knightline] [Autoplay] Promotion dialog not found after", e, "attempts"), null;
}

async function pressPoint(clientX, clientY, options = {}) {
 const bridge = clickBridgeApi();
 if (!bridge) return bridgeMissing("no bridge script");
 const ok = await bridge.click(clientX, clientY, { promotion: true, ...options });
  _log("[Knightline] [Input] press point", Math.round(clientX), Math.round(clientY), "->", ok);
 return ok;
}

async function selectPromotionPiece(e = "q", t = null) {
  _log("[Knightline] [Autoplay] Attempting to select promotion piece:", e);
 const n =
    {
 q: "queen",
 r: "rook",
 b: "bishop",
 n: "knight",
    }[e] || "queen";

 if ("lichess" === currentPlatform) {
 const o =
 t && t.querySelectorAll ? t : queryFirst(SELECTORS[currentPlatform].promotionContainer);
 if (!o) return false;
 const a = o.querySelectorAll(SELECTORS[currentPlatform].promotionElement);
 if (a.length < 4) return false;
 for (const e of a) {
 const t = e.querySelector("piece");
 if (t && t.className.includes(n)) {
 const t = e.getBoundingClientRect();
 const ok = await pressPoint(t.left + t.width / 2, t.top + t.height / 2);
 if (ok) _log("[Knightline] [Autoplay] Lichess promotion: clicked", n);
 return ok;
      }
    }
 const l =
      {
 q: 0,
 n: 1,
 r: 2,
 b: 3,
      }[e] ?? 0;
 if (a[l]) {
 const e = a[l].getBoundingClientRect();
 const ok = await pressPoint(e.left + e.width / 2, e.top + e.height / 2);
 if (ok) _log("[Knightline] [Autoplay] Lichess promotion: clicked index", l);
 return ok;
    }
 return false;
  }

 const o = [`[data-piece="${e}"]`,
      `[data-piece="${n}"]`,
      `[data-cy="${n}"]`,
      `.promotion-piece.${e}`,
      `.promotion-piece.${n}`,
      `.promotion-piece[class*="${e}"]`,
      `[class*="promotion"] [class*="${n}"]`,
      `[class*="promotion"] [class*="${e}"]`,
      `.${n}`,
      `[class*="${n}"]`,],
 a = t || document;

 for (const e of o)
 try {
 const t = a.querySelector(e);
 if (t && null !== t.offsetParent) {
 const n = t.getBoundingClientRect();
 const ok = await pressPoint(n.left + n.width / 2, n.top + n.height / 2);
 if (ok) _log("[Knightline] [Autoplay] Found promotion piece with selector:", e);
 return ok;
      }
    } catch (e) {}

  _log("[Knightline] [Autoplay] Trying positional fallback for promotion");
 for (const t of SELECTORS[currentPlatform].promotionFallbackContainer || []) {
 const n = a.querySelector(t);
 if (n) {
 const t = n.querySelectorAll('[class*="piece"], .piece, button, [role="button"]'),
 o =
          {
 q: 0,
 r: 1,
 b: 2,
 n: 3,
          }[e] ?? 0;
 if (t.length > o && t[o]) {
 const e = t[o];
        _log(
"[Knightline] [Autoplay] Using positional fallback, clicking index:",
 o,
"of",
 t.length,
"pieces",
        );
 const n = e.getBoundingClientRect();
 const ok = await pressPoint(n.left + n.width / 2, n.top + n.height / 2);
 if (ok) _log("[Knightline] [Autoplay] Positional fallback: pressed index", o, "of", t.length);
 return ok;
      }
    }
  }
 return _log("[Knightline] [Autoplay] FAILED: No promotion piece found for", e), false;
}
function cancelAutoplay() {
 autoplayTimer &&
    (_log("[Knightline] [Autoplay] Cancelling pending autoplay"),
 clearTimeout(autoplayTimer),
    (autoplayTimer = null));
 autoplayPhaseTimers.forEach((t) => clearTimeout(t));
 autoplayPhaseTimers.length = 0;
}

const autoplayPhaseTimers = [];
const sleepMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function squareDistance(from, to) {
 if (!from || !to) return 0;
 return Math.max(Math.abs(from.file - to.file), Math.abs(from.rank - to.rank));
}

async function executeAutoplay(uci, fen, context = {}) {
  _log("[Knightline] [Autoplay] Attempting to execute:", uci);

 if (!autoplayEnabled) return void _log("[Knightline] [Autoplay] ABORT: autoplay disabled");
 if (currentFen !== fen)
 return void _log("[Knightline] [Autoplay] ABORT: FEN changed", {
 expected: fen?.slice(0, 30),
 current: currentFen?.slice(0, 30),
    });
 if (lastAutoplayedFen === fen)
 return void _log("[Knightline] [Autoplay] ABORT: already played this position");

 const board = findBoard();
 if (!board) return void _log("[Knightline] [Autoplay] ABORT: board not found");

 const move = parseUciMove(uci);
 if (!move) return void _log("[Knightline] [Autoplay] ABORT: invalid move format:", uci);

 const turn = fen.split(" ")[1] || "w";
 const flipped = isBoardFlipped(board);
 const ourColor = flipped ? "b" : "w";

  _log("[Knightline] [Autoplay] Turn check:", { currentTurn: turn, ourColor, flipped });

 if (turn !== ourColor)
 return void _log("[Knightline] [Autoplay] ABORT: not our turn (turn:", turn, "we are:", ourColor, ")");

  lastAutoplayedFen = fen;

  const zeroDelay = !(context.plannedGestureMs > 0) && context.instant === true;
  if (!zeroDelay) {
    const approachMs =
      70 + Math.random() * Math.min(340, Math.max(120, (context.plannedGestureMs || 400) * 0.35));
    await sleepMs(approachMs);
  }
  if (!autoplayEnabled || currentFen !== fen) {
    lastAutoplayedFen = null;
    return void _log("[Knightline] [Autoplay] ABORT: state changed before first press");
  }

 const distance = squareDistance(move.from, move.to);
 const dragSlide = distance > 3;

  _log("[Knightline] [Autoplay] Executing move", move.from.square, "->", move.to.square);

  const sourceOk = await clickSquare(move.from.square, board, {
    promotion: !!move.promotion,
    slide: distance,
    instant: context.instant === true,
  });

 if (!sourceOk) {
 lastAutoplayedFen = null;
 return void _log("[Knightline] [Autoplay] FAILED: could not press source square");
  }

  const gapSampler = clickBridgeApi();
  if (!context.instant) {
    await sleepMs(
      gapSampler
        ? gapSampler.sampleInterClickGap({ distance, promotion: !!move.promotion })
        : 240,
    );
  }
 if (!autoplayEnabled || currentFen !== fen) {
 lastAutoplayedFen = null;
 return void _log("[Knightline] [Autoplay] ABORT: FEN changed during gesture");
  }

 const targetOk = await clickSquare(move.to.square, board, {
 promotion: !!move.promotion,
 slide: distance,
    instant: context.instant === true,
  });

 if (!targetOk) {
 lastAutoplayedFen = null;
 return void _log("[Knightline] [Autoplay] FAILED: could not press destination square");
  }

  _log("[Knightline] [Autoplay] Destination pressed - move complete");

 const expectedTurn = turn === "w" ? "b" : "w";
 autoplayExpectedTurn = expectedTurn;
 autoplayMoveCount = parseMoveList().length;

  _log(
"[Knightline] [Autoplay] Post-autoplay guard set: expectedTurn=",
 autoplayExpectedTurn,
"moveCount=",
 autoplayMoveCount,
  );

  _qbus.dispatchEvent(
 new CustomEvent("_qw", {
 detail: { playerColor: turn, currentTurn: expectedTurn },
    }),
  );

 const verify = setTimeout(() => {
 clearMoveListCache();
 const now = extractFen();
 if (now && now === fen) {
      _warn(
"[Knightline] [Autoplay] Move verification FAILED: FEN unchanged after",
 move.from.square,
"->",
 move.to.square,
      );
 lastAutoplayedFen = null;
 autoplayExpectedTurn = null;
 autoplayMoveCount = null;
    } else {
      _log("[Knightline] [Autoplay] Move verified: FEN changed");
    }
  }, 500);
 autoplayPhaseTimers.push(verify);

 const clearGuard = setTimeout(() => {
 if (!autoplayExpectedTurn) return;
    _warn("[Knightline] [Autoplay] Safety timeout: clearing stale post-autoplay guard");
 autoplayExpectedTurn = null;
 autoplayMoveCount = null;
  }, 3000);
 autoplayPhaseTimers.push(clearGuard);

 if (move.promotion) {
    _log("[Knightline] [Autoplay] Waiting for promotion dialog...");
 const dialog = await waitForPromotionDialog(20, 50);
 if (dialog) {
 const promoted = await selectPromotionPiece(move.promotion, dialog);
      _log("[Knightline] [Autoplay] Promotion to", move.promotion, promoted ? "succeeded" : "failed");
    } else {
      _log("[Knightline] [Autoplay] FAILED: Promotion dialog never appeared");
    }
  }
}
function difficultyProfile() {
  const timing = globalThis.KnightlineTiming;
  if (!timing || typeof timing.levelProfile !== "function") {
    return { rank: 2, depth: 16, searchMs: 2600, thinkScale: 1.35, slipScale: 0.9, altDepth: 8 };
  }
  return timing.levelProfile(difficultyLevel);
}

function randomAutoDelay() {
 return Math.round(AUTO_DELAY_MIN + Math.random() * (AUTO_DELAY_MAX - AUTO_DELAY_MIN));
}

function calculateAutoplayDelay(context = {}) {
  const timing = globalThis.KnightlineTiming;
  const profile = difficultyProfile();

  if (autoMode) {
    const raw = timing
      ? timing.thinkTime({
          legalMoves: context.legalMoves,
          forcingMoves: context.forcingMoves,
          evalSwingCp: context.evalSwingCp,
          isRecapture: context.isRecapture,
          isOpening: context.isOpening,
          thinkScale: profile.thinkScale,
        })
      : randomAutoDelay();
    const bounded = timing ? timing.applyClock(raw, context.clockMs, context.incrementMs) : raw;
    return Math.max(0, Math.round(bounded));
  }

  if (!autoplayVariationEnabled) return autoplayDelay;

  const lo = Math.max(0, autoplayDelayMin);
  const hi = Math.max(lo + 1, autoplayDelayMax);
  if (lo <= 0 && autoplayDelay <= 0) return 0;
  const mid = Math.sqrt(Math.max(1, lo) * hi);
  const spread = Math.log(hi / Math.max(1, lo)) / 4;
  let sample = mid * Math.exp(spread * gaussSample());
  if (Math.random() < 0.07) sample = lo + Math.random() * (hi - lo);
  return Math.round(Math.max(lo, Math.min(hi, sample)));
}

function gaussSample() {
 let u = 0;
 let v = 0;
 while (u === 0) u = Math.random();
 while (v === 0) v = Math.random();
 return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function scheduleAutoplay(move, fen, context = {}) {
 if ((cancelAutoplay(), !autoplayEnabled))
 return void _log("[Knightline] [Autoplay] Disabled, skipping schedule");
 if (!move) return void _log("[Knightline] [Autoplay] No best move provided, skipping");

  const delay = calculateAutoplayDelay(context);

  if (!(delay > 0)) {
    context.plannedGestureMs = 0;
    context.instant = true;
    _log("[Knightline] [Autoplay] Delay is 0 - playing immediately");
    executeAutoplay(move, fen, context);
    return;
  }

  const timing = globalThis.KnightlineTiming;
  const phases = timing ? timing.splitPhases(delay) : { pauseMs: delay, moveMs: 0 };
  context.plannedGestureMs = phases.moveMs;

  _log(
"[Knightline] [Autoplay] Scheduling move:",
 move,
"pause:",
 phases.pauseMs,
"gesture:",
 phases.moveMs,
 autoMode ? "(position-derived)" : `(range: ${autoplayDelayMin}-${autoplayDelayMax})`,
  );

 autoplayTimer = setTimeout(() => {
 executeAutoplay(move, fen, context);
  }, phases.pauseMs);
}
function generateNewGameId() {
 return (
    (currentGameId = crypto.randomUUID()),
    (detectedTimeControl = null),
 antidetectEnabled && rollNextWeakMoveThreshold(),
    _log("[Knightline] New game detected, generated game ID:", currentGameId),
 currentGameId
  );
}
function rollNextWeakMoveThreshold() {
  antidetectMoveCounter = 0;
  antidetectNextWeakAt = Math.max(
    2,
    Math.round(((antidetectIntervalMin + antidetectIntervalMax) / 2) * 2),
  );
}

function legalMoveCount(fen) {
 try {
 if (typeof Chess === "undefined") return 20;
 const game = new Chess();
 if (!game.load(fen)) return 20;
 return game.moves().length;
  } catch (_) {
 return 20;
  }
}

function forcingMoveCount(fen) {
 try {
 if (typeof Chess === "undefined") return 0;
 const game = new Chess();
 if (!game.load(fen)) return 0;
 let count = 0;
 for (const move of game.moves({ verbose: true })) {
 if (move.flags.includes("c") || move.flags.includes("e") || move.san.includes("+")) count++;
    }
 return count;
  } catch (_) {
 return 0;
  }
}

function plyCount(fen) {
 try {
 const parts = String(fen).trim().split(/\s+/);
 const full = parseInt(parts[5], 10) || 1;
 const side = parts[1] === "b" ? 1 : 0;
 return Math.max(0, (full - 1) * 2 + side);
  } catch (_) {
 return 0;
  }
}

let lastRootScore = null;

function evalSwingCp(current) {
 if (lastRootScore === null || typeof current !== "number") return 0;
 return Math.abs(current - lastRootScore);
}

function slipBand(referenceScore, timeControl) {
 const category = timeControl ? timeControl.category : null;
 let band = category === "bullet" ? 90 : category === "blitz" ? 70 : category === "rapid" ? 45 : 35;
 if (referenceScore < -200) band *= 0.5;
 if (referenceScore > 400) band *= 0.6;
 return Math.round(band);
}
function parseClockToSeconds(e) {
 if (!e) return 0;
 const t = e.split(":").map((e) => parseInt(e.trim(), 10));
 return 2 !== t.length || isNaN(t[0]) || isNaN(t[1])
    ? 3 !== t.length || isNaN(t[0]) || isNaN(t[1]) || isNaN(t[2])
      ? 0
      : 3600 * t[0] + 60 * t[1] + t[2]
    : 60 * t[0] + t[1];
}
function parseTimeControlText(e) {
 if (!e) return null;
 let t = e.match(/(\d+)\s*\|\s*(\d+)/);
 return t
    ? categorizeTimeControl(60 * parseInt(t[1]), parseInt(t[2]))
    : ((t = e.match(/(\d+)\s*\+\s*(\d+)/)),
 t
        ? categorizeTimeControl(60 * parseInt(t[1]), parseInt(t[2]))
        : ((t = e.match(/(\d+)\s*min/i)),
 t ? categorizeTimeControl(60 * parseInt(t[1]), 0) : null));
}
function categorizeTimeControl(e, t) {
 const n = e + 40 * t;
 let o;
 return (
    (o = n < 180 ? "bullet" : n < 600 ? "blitz" : n < 1800 ? "rapid" : "classical"),
    {
 baseTime: e,
 increment: t,
 category: o,
    }
  );
}
function detectTimeControl() {
 if ("lichess" === currentPlatform) {
 const e = queryFirst(SELECTORS[currentPlatform].timeSetup);
 if (e) {
 const t = e.textContent.match(/(\d+)\+(\d+)/);
 if (t) return categorizeTimeControl(60 * parseInt(t[1]), parseInt(t[2]));
    }
 for (const e of SELECTORS[currentPlatform].clockDisplay) {
 const t = document.querySelectorAll(e);
 if (t.length >= 2) {
 let e = 0;
 for (const n of t) {
 const t = parseClockToSeconds(n.textContent.trim());
 t > e && (e = t);
        }
 if (e > 0) return categorizeTimeControl(e, 0);
      }
    }
 const t = window.location.href;
 return t.includes("bullet")
      ? categorizeTimeControl(60, 0)
      : t.includes("blitz")
        ? categorizeTimeControl(300, 0)
        : t.includes("rapid")
          ? categorizeTimeControl(600, 0)
          : t.includes("classical")
            ? categorizeTimeControl(1800, 0)
            : null;
  }
 const e = queryFirst(SELECTORS[currentPlatform].timeControl);
 if (e) {
 const t = e.textContent.trim(),
 n = t.match(/(\d+)\s*min\s*\((\w+)\)/i);
 if (n) return categorizeTimeControl(60 * parseInt(n[1]), 0);
 const o = parseTimeControlText(t);
 if (o) return o;
  }
 for (const e of SELECTORS[currentPlatform].timeControlInfo) {
 const t = document.querySelector(e);
 if (t) {
 const e = parseTimeControlText(t.textContent.trim());
 if (e) return e;
    }
  }
 for (const e of SELECTORS[currentPlatform].clockDisplay) {
 const t = document.querySelectorAll(e);
 if (t.length >= 2) {
 let e = 0;
 for (const n of t) {
 const t = parseClockToSeconds(n.textContent.trim());
 t > e && (e = t);
      }
 if (e > 0) return categorizeTimeControl(e, 0);
    }
  }
 const t = window.location.href;
 if (t.includes("bullet")) return categorizeTimeControl(60, 0);
 if (t.includes("blitz")) return categorizeTimeControl(300, 0);
 if (t.includes("rapid")) return categorizeTimeControl(600, 0);
 for (const e of SELECTORS[currentPlatform].gameCategory) {
 const t = document.querySelector(e);
 if (t) {
 const e = t.textContent.toLowerCase();
 if (e.includes("bullet")) return categorizeTimeControl(60, 0);
 if (e.includes("blitz")) return categorizeTimeControl(300, 0);
 if (e.includes("rapid")) return categorizeTimeControl(600, 0);
 if (e.includes("classical") || e.includes("daily")) return categorizeTimeControl(1800, 0);
    }
  }
 return null;
}

function getMaxTimeForTimeControl() { if (!detectedTimeControl) detectedTimeControl = detectTimeControl();
 if (!detectedTimeControl) {
    _log("[Knightline] Time control not detected, using default maxTimeMs: ~2000");
 return Math.round(1500 + Math.random() * 1100);
  }

 const { baseTime, category } = detectedTimeControl;
 let base;
 if (category === "bullet") base = baseTime <= 60 ? 500 : 800;
 else if (category === "blitz") base = baseTime <= 180 ? 1000 : 2000;
 else if (category === "rapid" && baseTime <= 600) base = 3000;
 else base = 5000;

 const jittered = base * (0.75 + Math.random() * 0.5);
 const ceiling = Math.max(400, Math.round(jittered));

  _log(
"[Knightline] Time control:",
 category,
    `(${baseTime}s +${detectedTimeControl.increment}s)`,
" maxTimeMs:",
 ceiling,
  );
  return ceiling;
}

function readClockMs() {
  const nodes = [];
  const seen = new Set();
  for (const sel of SELECTORS[currentPlatform].clockDisplay) {
    const found = document.querySelectorAll(sel);
    for (const node of found) {
      if (seen.has(node)) continue;
      seen.add(node);
      nodes.push(node);
    }
    if (nodes.length >= 2) break;
  }
  if (nodes.length < 2) return 0;

  const board = findBoard();
  if (!board) return 0;
  const ourColor = isBoardFlipped(board) ? "b" : "w";

  let ours = null;
  if ("lichess" === currentPlatform) {
    for (const node of nodes) {
      const holder = node.closest(".rclock") || node;
      const cls = holder.className || "";
      if (typeof cls !== "string") continue;
      if (cls.includes("rclock-white") && ourColor === "w") ours = node;
      else if (cls.includes("rclock-black") && ourColor === "b") ours = node;
    }
  } else {
    let bottom = null;
    let top = null;
    for (const node of nodes) {
      const holder = node.closest('[class*="clock"]') || node;
      const cls = holder.className || "";
      if (typeof cls !== "string") continue;
      if (cls.includes("bottom")) bottom = node;
      else if (cls.includes("top")) top = node;
    }
    ours = ourColor === "w" ? bottom : top;
    if (!ours && nodes.length === 2) ours = ourColor === "w" ? nodes[1] : nodes[0];
  }

  if (!ours) return 0;
  const seconds = parseClockToSeconds((ours.textContent || "").trim());
  if (!(seconds > 0)) return 0;
  return Math.round(seconds * 1000);
}

function safeSendMessage(e) {
 try {
 return !!chrome.runtime?.id && (chrome.runtime.sendMessage(e), true);
  } catch (e) {
 return false;
  }
}
let extensionContextDead = false;
function extensionAlive() {
 try {
 return !!(chrome.runtime && chrome.runtime.id);
  } catch (e) {
 return false;
  }
}
function markExtensionDead() {
 if (extensionContextDead) return;
 extensionContextDead = true;
 isAnalyzing = false;
 pendingRequestId = null;
  _qbus.dispatchEvent(
 new CustomEvent("_xj3", {
 detail: {
 error: "please refresh the page",
 canRetry: true,
      },
    }),
  );
}
async function requestAnalysis(e, t = false) {
 if (extensionContextDead) return;
 if (!extensionAlive()) return void markExtensionDead();
 if (!extensionEnabled)
 return void _log("[Knightline] Analysis skipped - extension is disabled");
 if (!isAnalysisEnabled) return;
 if (!isValidFen(e)) return;
 if (!(!_pos || _pos.isAnalyzablePage(window.location.hostname, window.location.pathname))) return;
 const n = findBoard();
 if (n) {
 const t = e.split(" "),
 o = t[1] || "w",
 a = isBoardFlipped(n) ? "b" : "w",
 l = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR" === t[0];
 if (o !== a)
 return void _qbus.dispatchEvent(
 new CustomEvent("_qw", {
 detail: {
 playerColor: a,
 currentTurn: o,
          },
        }),
      );
 const r = e.split(" ")[0];
 if (lastApiPosition && _pos && _pos.isOwnMoveOnly(lastApiPosition, r, a))
 return void _log("[Knightline] Position is our own move awaiting the opponent - skipping");
 l && "w" === a && _log("[Knightline] Game start - _knh first move");
  }
 const o = detectGameEndState(e),
 a = Date.now() < newGameGracePeriodUntil ? null : detectGameEndFromUI();
 if (o.isOver || a?.isOver)
 return (
      (isGameOver = true),
      (gameOverReason = o.reason || a?.reason),
      (gameEndWinner = o.winner || null),
 sendGameEnded("finished"),
      _qbus.dispatchEvent(
 new CustomEvent("_vws", {
 detail: {
 reason: gameOverReason,
 winner: o.winner,
          },
        }),
      ),
      _qbus.dispatchEvent(new CustomEvent("_qc")),
 void cancelAutoplay()
    );
  (isGameOver = false), (gameOverReason = null), (gameEndWinner = null), (cachedGameResult = null);
 const l = e.split(" ")[0];
 if (lastApiPosition === l)
 return void _log("[Knightline] Already analyzed this position, skipping duplicate request");
 currentRequestId++;
 const r = currentRequestId;
  (pendingRequestId = r),
    (isAnalyzing = true),
    (lastApiPosition = l),
    _qbus.dispatchEvent(new CustomEvent("_qz"));
 try {
    const apiUrl = window._cfg?.API_URL || "";
    const analysisDepthCap = analysisDepth || window._cfg?.API_DEPTH || 15;
    const profile = difficultyProfile();

    antidetectIsWeakMove = false;
    if (antidetectEnabled) {
      antidetectMoveCounter++;
      const timing = globalThis.KnightlineTiming;
      const lo = Math.max(1, Math.min(antidetectIntervalMin, antidetectIntervalMax));
      const hi = Math.max(1, Math.max(antidetectIntervalMin, antidetectIntervalMax));
      const meanInterval = (lo + hi) / 2;
      const baseRate = 1 / meanInterval;

      const chance = timing
        ? timing.slipChance({
            baseRate: baseRate,
            legalMoves: legalMoveCount(e),
            forcingMoves: forcingMoveCount(e),
            clockMs: readClockMs(),
            slipScale: profile.slipScale,
          })
        : baseRate;

      const rolled = Math.random() < chance;
      const forced = antidetectMoveCounter >= Math.max(2, Math.round(meanInterval * 2));

      if (rolled || forced) {
        antidetectIsWeakMove = true;
        _log(
          "[Knightline] [Antidetect] Slip:",
          forced ? "forced after" : "rolled at",
          antidetectMoveCounter,
          "chance",
          chance.toFixed(3),
        );
      }
    }

    const wantsAlternatives = antidetectEnabled;

    let searchDepth = Math.max(analysisDepthCap, profile.depth);
    let maxTimeMs = Math.max(getMaxTimeForTimeControl(), profile.searchMs);

    if (autoMode) {
      searchDepth = Math.max(profile.depth, 12);
      if (!autoplayEnabled) maxTimeMs = Math.max(profile.searchMs, AUTO_ANALYSIS_ONLY_MS);
    }

    _log(
      "[Knightline] Level:",
      difficultyLevel,
      "depth:",
      searchDepth,
      "budget:",
      maxTimeMs + "ms",
    );

 currentGameId || generateNewGameId();

 const response = await chrome.runtime.sendMessage({
 type: "API_ANALYZE",
 fen: e,
 depth: searchDepth,
 apiUrl: apiUrl,
 gameId: currentGameId,
 maxTimeMs: maxTimeMs,
 alternatives: wantsAlternatives,
    });

 if (!response)
 return (
        _warn("[Knightline] No response from service worker"),
        (isAnalyzing = false),
        (pendingRequestId = null),
 void _qbus.dispatchEvent(
 new CustomEvent("_xj3", {
 detail: {
 error: "Connection lost",
 canRetry: true,
            },
          }),
        )
      );

 if (!response.success) {
 if (response.stale) return;
 response.serverOverloaded &&
        _warn("[Knightline] Server overloaded, analysis unavailable temporarily");
 response.timeout && _warn("[Knightline] Analysis timed out for this position");
 response.forbidden && _warn("[Knightline] Access denied (403)");
 const error = new Error(response.error || "Analysis failed");
 throw ((error._canRetry = !response.rateLimited), error);
    }

 const payload = response.data;

 if (r !== pendingRequestId)
 return void _warn(
"[Knightline] Ignoring stale result - Request ID:",
 r,
"!==",
 pendingRequestId,
      );

 if (((isAnalyzing = false), (pendingRequestId = null), payload.success && payload.analysis?.bestMove)) {
 const { bestMove, ponder, evaluation, mate, depth } = payload.analysis;
 const { fallbackUsed, alternativeUsed, cached, alternatives, rootScore } = payload.meta || {};

 fallbackUsed && _warn("[Knightline] Fallback analysis used - move quality may be lower");
 alternativeUsed && _info("[Knightline] Alternative move chosen to avoid draw by repetition");
 cached && _log("[Knightline] Result from cache");

 const confidence = fallbackUsed || alternativeUsed ? "medium" : "high";

 const evalInfo =
 null != mate
          ? { type: "mate", value: mate, depth: depth }
          : { type: "cp", value: evaluation || 0, depth: depth };

 let chosenMove = bestMove;
 let slipPicked = false;

 if (antidetectIsWeakMove && Array.isArray(alternatives) && alternatives.length > 1) {
 const reference =
 alternatives.find((entry) => entry.move === bestMove) || alternatives[0];
 const referenceScore = typeof reference.score === "number" ? reference.score : 0;
 const band = slipBand(referenceScore, detectedTimeControl);
 const referenceIsMate = reference.mate !== null && reference.mate !== undefined;

 for (const candidate of alternatives) {
 if (candidate.move === bestMove) continue;
 if (typeof candidate.score !== "number") continue;
          if (candidate.mate !== null && candidate.mate !== undefined) continue;
 if (referenceIsMate) continue;
 if (referenceScore - candidate.score <= band) {
 chosenMove = candidate.move;
 slipPicked = true;
            _log(
"[Knightline] [Antidetect] Slip:",
 candidate.move,
"score",
 candidate.score,
"vs played",
 referenceScore,
"band",
 band,
            );
 break;
          }
        }
 if (!slipPicked) {
          _log("[Knightline] [Antidetect] No alternative inside the band - playing best");
        }
      }

      _log("MOVE:", chosenMove, slipPicked ? "(slip)" : "");
      _log("Evaluation:", evalInfo);
      _log("Confidence:", confidence);

      _qbus.dispatchEvent(
 new CustomEvent("_qa", {
 detail: {
 bestMove: chosenMove,
 ponderMove: ponder,
 evaluation: evalInfo,
 fen: e,
 isWeakMove: slipPicked,
          },
        }),
      );

 lastBestMove = chosenMove;
 lastBestMoveFen = e;

 const swing = evalSwingCp(typeof rootScore === "number" ? rootScore : 0);
 if (typeof rootScore === "number") lastRootScore = rootScore;

    if (autoplayEnabled) {
      scheduleAutoplay(chosenMove, e, {
        legalMoves: legalMoveCount(e),
        forcingMoves: forcingMoveCount(e),
        evalSwingCp: swing,
        isOpening: plyCount(e) < 10,
        clockMs: readClockMs(),
        incrementMs: (detectedTimeControl ? detectedTimeControl.increment : 0) * 1000,
      });
    }

    if (antidetectIsWeakMove) rollNextWeakMoveThreshold();
    } else {
      _warn("[Knightline] No analysis available from API");
 isAnalyzing = false;
 lastApiPosition = null;
    }
  } catch (e) {
 if (!extensionAlive() || /context invalidated/i.test(String(e && e.message)))
 return void markExtensionDead();
    _err("[Knightline] Analysis error:", e),
      (isAnalyzing = false),
      (pendingRequestId = null),
      _qbus.dispatchEvent(
 new CustomEvent("_xj3", {
 detail: {
 error: e.message,
 canRetry: void 0 === e._canRetry || e._canRetry,
          },
        }),
      );
  }
}
function handlePositionChange() {
 debounceTimer && clearTimeout(debounceTimer),
 cancelAutoplay(),
    (debounceTimer = setTimeout(() => {
 clearMoveListCache();
 const e = extractFen();
 if (!e) return;
 let t = e;
 if (null !== autoplayExpectedTurn && null !== autoplayMoveCount) {
 const n = e.split(" "),
 o = n[1];
 parseMoveList().length <= autoplayMoveCount
          ? o !== autoplayExpectedTurn &&
            (_log(
"[Knightline] [Autoplay] Correcting stale turn in debounce:",
 o,
"->",
 autoplayExpectedTurn,
            ),
            (n[1] = autoplayExpectedTurn),
            (t = n.join(" ")))
          : ((autoplayExpectedTurn = null), (autoplayMoveCount = null));
      }
 if (t !== currentFen) {
 const e = !currentFen || isGameOver;
        (currentFen = t),
 e &&
 resetForNewGame({
 source: "handlePositionChange",
            }),
 requestAnalysis(t, e);
      }
    }, 150));
}
function waitForPiecesToLoad(e = 20, t = 250) {
 const n = findBoard();
 if (!n)
 return (
      _warn("[Knightline] Board not found while waiting for pieces"),
 void (e > 0 && setTimeout(() => waitForPiecesToLoad(e - 1, t), t))
    );
 const o = "lichess" === currentPlatform ? n : n.shadowRoot || n,
 a = SELECTORS[currentPlatform].pieces,
 l = o.querySelectorAll(a);
  _log(`[Knightline] Waiting for pieces... Found ${l.length} pieces (attempt ${21 - e}/20)`),
 l.length > 0
      ? (_log("[Knightline] Pieces loaded! Starting position extraction..."),
 reportSelectorDiagnostics(),
 handlePositionChange())
      : e > 0
        ? setTimeout(() => waitForPiecesToLoad(e - 1, t), t)
        : (_err("[Knightline] Timeout: Pieces never loaded after 5 seconds"),
 sendDomHealthReport("pieces_timeout"));
}
function tickPosition() {
  if (!isGameOver && gameTrackingSent && Date.now() >= newGameGracePeriodUntil) {
    const ended = detectGameEndFromUI();
    if (ended?.isOver) {
      isGameOver = true;
      gameOverReason = ended.reason;
      sendGameEnded("finished");
      _qbus.dispatchEvent(
        new CustomEvent("_vws", {
          detail: { reason: gameOverReason },
        }),
      );
      _qbus.dispatchEvent(new CustomEvent("_qc"));
      cancelAutoplay();
      return;
    }
  }

  if (!isAnalysisEnabled) return;

  clearMoveListCache();
  const fen = extractFen();
  if (!fen) return;

  const boardKey = fen.split(" ")[0];
  if (boardKey !== lastPolledPosition) {
    lastPolledPosition = boardKey;
    _qbus.dispatchEvent(new CustomEvent("_qca"));
  }
  lastPolledPosition = boardKey;

  let next = fen;

  if (null !== autoplayExpectedTurn && null !== autoplayMoveCount) {
    const parts = fen.split(" ");
    const side = parts[1];
    const counted = parseMoveList().length;
    if (counted <= autoplayMoveCount) {
      if (side !== autoplayExpectedTurn) {
        _log("[Knightline] [Autoplay] Correcting stale turn:", side, "->", autoplayExpectedTurn);
        parts[1] = autoplayExpectedTurn;
        next = parts.join(" ");
      }
    } else {
      _log("[Knightline] [Autoplay] Move list caught up, clearing guard");
      autoplayExpectedTurn = null;
      autoplayMoveCount = null;
    }
  }

  if (next !== currentFen) {
    const fresh = !currentFen || isGameOver;
    currentFen = next;
    if (fresh) resetForNewGame({ source: "tickPosition" });
    requestAnalysis(next, fresh);
  }
}
function setupBoardObserver() {
  if (pollingInterval || isSettingUp) {
    _log("[Knightline] Setup already in progress or polling active, skipping");
    return;
  }
  if (_pos && !_pos.isAnalyzablePage(window.location.hostname, window.location.pathname)) {
    _log("[Knightline] Not a game page, not starting analysis:", window.location.pathname);
    return;
  }

  isSettingUp = true;

  const board = findBoard(false);
  if (!board) {
    _log("[Knightline] Board not found, will retry in 1s");
    sendDomHealthReport("board_not_found");
    isSettingUp = false;
    setTimeout(setupBoardObserver, 1e3);
    return;
  }

  _log("[Knightline] Setting up polling (every 500ms) for position changes");
  startPeriodicHealthCheck();
  _log("[Knightline] Waiting for pieces to load...");
  waitForPiecesToLoad();

  pollingInterval = setInterval(tickPosition, 500);

  boardObserver = new MutationObserver(() => {
    if (!isAnalysisEnabled || isGameOver) return;
    clearMoveListCache();
    const now = extractFen();
    if (!now) return;
    if (now.split(" ")[0] === lastPolledPosition) return;
    tickPosition();
  });
  boardObserver.observe(board, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "style"],
  });

  isSettingUp = false;
}
function cleanupState() {
  _log("[Knightline] Cleaning up state..."),
 isAnalyzing &&
      (safeSendMessage({
 type: "STOP_ANALYSIS",
      }),
      (isAnalyzing = false),
      (lastApiPosition = null)),
    (lastPolledPosition = null),
 debounceTimer && (clearTimeout(debounceTimer), (debounceTimer = null)),
 pollingInterval && (clearInterval(pollingInterval), (pollingInterval = null)),
 cancelAutoplay(),
 boardObserver && (boardObserver.disconnect(), (boardObserver = null)),
    (currentFen = null),
    (pendingRequestId = null),
    (currentGameId = null),
    (detectedTimeControl = null),
    (isGameOver = false),
    (gameOverReason = null),
    (gameEndWinner = null),
    (cachedGameResult = null),
 detectedGameOverTexts.clear(),
    (lastAutoplayedFen = null),
    (autoplayExpectedTurn = null),
    (autoplayMoveCount = null),
    (lastGameUrl = null),
    (cachedBoard = null),
    (isSettingUp = false),
    (antidetectMoveCounter = 0),
    (antidetectNextWeakAt = 0),
    (antidetectIsWeakMove = false),
    _qbus.dispatchEvent(new CustomEvent("_qc"));
}
function resetForNewGame({
 source: e = "unknown",
 sendGameStartedDelay: t = false,
 resetUrlTracking: n = false,
 skipGameEnded: o = false,
} = {}) {
  _log(`[Knightline] New game reset (source: ${e})`),
    !o && gameTrackingSent && sendGameEnded("finished"),
    (lastAutoplayedFen = null),
    (autoplayExpectedTurn = null),
    (autoplayMoveCount = null),
    (isGameOver = false),
    (gameOverReason = null),
    (gameEndWinner = null),
    (cachedGameResult = null),
    (lastApiPosition = null),
    (lastPolledPosition = null),
    (lastBestMove = null),
    (lastBestMoveFen = null),
    (newGameGracePeriodUntil = Date.now() + 5e3),
    (autoplayEnabled = false),
 cancelAutoplay(),
 chrome.storage.local.set({
 autoplayEnabled: false,
    }),
    _qbus.dispatchEvent(
 new CustomEvent("_qs", {
 detail: {
 autoplayEnabled: false,
 antidetectEnabled: antidetectEnabled,
        },
      }),
    ),
    (currentGameId = null),
 generateNewGameId(),
    (gameTrackingSent = false),
    (antidetectMoveCounter = 0),
    (antidetectNextWeakAt = 0),
 antidetectEnabled && rollNextWeakMoveThreshold(),
    (detectedTimeControl = null),
    (rateLimitedUntil = 0),
    (cachedBoard = null),
    _qbus.dispatchEvent(new CustomEvent("_qng")),
 n &&
 safeSendMessage({
 type: "RESET_GAME_ID",
      }),
 t
      ? setTimeout(() => sendGameStarted(), 1500)
      : extractGamePath() || setTimeout(() => sendGameStarted(), 1500);
}
function fullCleanup() {
 cleanupState(),
 pageObserver && (pageObserver.disconnect(), (pageObserver = null)),
 eventListenerController && (eventListenerController.abort(), (eventListenerController = null));
}
function extractGamePath() {
 const e = window.location.href;
 if (!(!_pos || _pos.isAnalyzablePage(window.location.hostname, window.location.pathname)))
 return null;
 const t = e.match(/chess\.com\/game\/(live|daily)\/(\d+)/);
 if (t) return `chess.com/game/${t[1]}/${t[2]}`;
 const n = e.match(/lichess\.org\/(?:game\/)?([a-zA-Z0-9]{8})/);
 return n ? `lichess.org/${n[1]}` : null;
}
function extractPlatformInfo() {
 const e = window.location.href,
 t = e.match(/chess\.com\/game\/(live|daily)\/(\d+)/);
 if (t)
 return {
 platform: "chess.com",
 platformGameId: t[2],
    };
 const n = e.match(/lichess\.org\/(?:game\/)?([a-zA-Z0-9]{8})/);
 return n
    ? {
 platform: "lichess",
 platformGameId: n[1],
      }
    : window.location.hostname.includes("chess.com")
      ? {
 platform: "chess.com",
 platformGameId: null,
        }
      : window.location.hostname.includes("lichess.org")
        ? {
 platform: "lichess",
 platformGameId: null,
          }
        : null;
}
function detectPlayerColorForTracking() {
 const e = findBoard();
 return e ? (isBoardFlipped(e) ? "black" : "white") : null;
}
function detectOpponentName() {
 const e = findBoard();
 if (!e) return null;
 const t = isBoardFlipped(e);
 if ("chess.com" === currentPlatform) {
 const e = [{
 selector: SELECTORS[currentPlatform].playerTop,
 isTop: true,
      },
      {
 selector: SELECTORS[currentPlatform].playerBottom,
 isTop: false,
      },];
 for (const { selector: n, isTop: o } of e) {
 const e = n.split(", ");
 for (const n of e) {
 const e = document.querySelector(n);
 if (e) {
 const n = e.textContent.trim();
 if (n && (o ? !t : t)) return n;
        }
      }
    }
  } else {
 const e = document.querySelectorAll(SELECTORS[currentPlatform].players);
 if (e.length >= 2) {
 const n = t ? 1 : 0,
 o = e[n]?.textContent?.trim();
 if (o) return o;
    }
  }
 return null;
}
function extractPGN() {
 const e = parseMoveList(true);
 if (0 === e.length) return null;
 let t = "";
 for (let n = 0; n < e.length; n++)
 n % 2 == 0 && (t += `${Math.floor(n / 2) + 1}. `), (t += e[n].notation + " ");
 return t.trim() || null;
}
function detectGameResultFromElement(e) {
 if (!e) return null;
 const t = e.textContent.toLowerCase(),
 n =
 e.closest?.(".game-over-header-component") ||
 e.querySelector?.(".game-over-header-component") ||
 e;
 if (n) {
 const e = n.className || "";
 if (e.includes("game-over-header-userWon")) return "win";
 if (e.includes("game-over-header-whiteWon") || e.includes("game-over-header-blackWon")) {
 const t = findBoard();
 if (t) {
 const n = isBoardFlipped(t) ? "black" : "white";
 if (e.includes("game-over-header-whiteWon")) return "white" === n ? "win" : "loss";
 if (e.includes("game-over-header-blackWon")) return "black" === n ? "win" : "loss";
      }
    }
  }
 const o = e.querySelector?.(".game-over-player-win");
 if (o) {
 const e = o.querySelector?.(".game-over-player-white"),
 t = o.querySelector?.(".game-over-player-black");
 if (e || t) {
 const n = findBoard();
 if (n) {
 const o = isBoardFlipped(n) ? "black" : "white";
 if (e) return "white" === o ? "win" : "loss";
 if (t) return "black" === o ? "win" : "loss";
      }
    }
  }
 if (t.includes("you won") || t.includes("you win")) return "win";
 if (t.includes("you lost") || t.includes("you lose")) return "loss";
 const a = findBoard();
 if (a) {
 const n = isBoardFlipped(a) ? "black" : "white";
 if (t.includes("white wins") || t.includes("white won") || t.includes("white is victorious"))
 return "white" === n ? "win" : "loss";
 if (t.includes("black wins") || t.includes("black won") || t.includes("black is victorious"))
 return "black" === n ? "win" : "loss";
 if (t.includes(" won")) {
 const t = e.querySelector('[class*="header"], [class*="result"]');
 if (t) {
 const e = t.textContent.toLowerCase();
 if (e.includes("white")) return "white" === n ? "win" : "loss";
 if (e.includes("black")) return "black" === n ? "win" : "loss";
      }
    }
  }
 if (
 t.includes("draw") ||
 t.includes("drawn") ||
 t.includes("stalemate") ||
 t.includes("repetition") ||
 t.includes("insufficient") ||
 t.includes("agreement")
  )
 return "draw";
 const l = e.querySelector('[class*="win"], [class*="success"], [class*="green"]'),
 r = e.querySelector('[class*="lose"], [class*="loss"], [class*="red"]');
 return l ? "win" : r ? "loss" : null;
}
function detectGameResult(e) {
 if (cachedGameResult)
 return _log("[Knightline] Using cached game result:", cachedGameResult), cachedGameResult;
 if (!e) return null;
 if (["stalemate", "draw", "insufficient_material", "threefold_repetition"].includes(e))
 return "draw";
 if ("checkmate" === e && gameEndWinner) {
 const e = findBoard();
 if (e) {
 const t = isBoardFlipped(e) ? "black" : "white",
 n = gameEndWinner === t ? "win" : "loss";
 return (
        _log(
"[Knightline] Result from FEN checkmate: winner=" +
 gameEndWinner +
" ourColor=" +
 t +
"" +
 n,
        ),
 n
      );
    }
  }
 for (const e of SELECTORS[currentPlatform].gameResult || []) {
 const t = document.querySelector(e);
 if (t) {
 const e = detectGameResultFromElement(t);
 if (e) return e;
    }
  }
 const t = queryFirst(SELECTORS[currentPlatform].gameOver);
 if (t) {
 const e = t.textContent.toLowerCase();
 if (e.includes("draw") || e.includes("stalemate") || e.includes("fifty move")) return "draw";
 if (e.includes("game aborted")) return null;
 const n = findBoard();
 if (n) {
 const t = isBoardFlipped(n) ? "black" : "white",
 o = (e) => (t === e ? "loss" : "win");
 if (e.includes("white is victorious") || e.includes("white wins"))
 return "white" === t ? "win" : "loss";
 if (e.includes("black is victorious") || e.includes("black wins"))
 return "black" === t ? "win" : "loss";
 if (e.includes("white resigned")) return o("white");
 if (e.includes("black resigned")) return o("black");
 if (e.includes("white time out") || e.includes("white ran out")) return o("white");
 if (e.includes("black time out") || e.includes("black ran out")) return o("black");
 if (e.includes("white didn't move") || e.includes("white did not move")) return o("white");
 if (e.includes("black didn't move") || e.includes("black did not move")) return o("black");
 if (e.includes("white left")) return o("white");
 if (e.includes("black left")) return o("black");
    }
  }
 return null;
}
function sendGameStarted(e = 0) {
 if (gameTrackingSent || !currentGameId) return;
 const t = extractPlatformInfo();
 if (!t) return;
 const n = detectTimeControl(),
 o = detectPlayerColorForTracking(),
 a = detectOpponentName();
 if (!n && e < 5) {
 const t = [1500, 2e3, 3e3, 4e3, 5e3][e] || 3e3;
 return (
      _log(`[Knightline] Time control not detected, retrying in ${t}ms (attempt ${e + 1}/5)`),
 void setTimeout(() => sendGameStarted(e + 1), t)
    );
  }
  (gameTrackingSent = true),
 safeSendMessage({
 type: "GAME_STARTED",
 gameId: currentGameId,
 platform: t.platform,
 platformGameId: t.platformGameId,
 timeControl: n?.category || null,
 playerColor: o,
 opponentName: a,
    }),
    _log("[Knightline] Game tracking: GAME_STARTED sent", {
 gameId: currentGameId,
 platform: t.platform,
 timeControl: n?.category,
 playerColor: o,
 opponentName: a,
    });
}
function sendGameEnded(e = "finished") {
 if (!currentGameId || !gameTrackingSent) return;
 const t = detectGameResult(gameOverReason);
"abandoned" === e && t && (e = "finished");
 const n = extractPGN(),
 o = detectTimeControl();
 safeSendMessage({
 type: "GAME_ENDED",
 gameId: currentGameId,
 result: t,
 status: e,
 pgn: n,
 lastFen: currentFen || null,
 timeControl: o?.category || null,
  }),
    _log("[Knightline] Game tracking: GAME_ENDED sent", {
 gameId: currentGameId,
 result: t,
 status: e,
 timeControl: o?.category,
 lastFen: currentFen ? currentFen.substring(0, 30) + "..." : null,
 pgn: n ? n.substring(0, 50) + "..." : null,
    });
}
function checkForNewGameUrl() {
 const e = extractGamePath();
 e && e !== lastGameUrl
    ? (_log("[Knightline] New game URL detected:", e),
 lastGameUrl && gameTrackingSent && sendGameEnded("abandoned"),
      (lastGameUrl = e),
 resetForNewGame({
 source: "checkForNewGameUrl",
 sendGameStartedDelay: true,
 resetUrlTracking: true,
 skipGameEnded: true,
      }))
    : !e &&
 lastGameUrl &&
      (gameTrackingSent && sendGameEnded("abandoned"),
      (lastGameUrl = null),
      (gameTrackingSent = false)),
    (!_pos || _pos.isAnalyzablePage(window.location.hostname, window.location.pathname)) &&
    !pollingInterval &&
 findBoard()
      ? setupBoardObserver()
      : !(!_pos || _pos.isAnalyzablePage(window.location.hostname, window.location.pathname)) &&
 pollingInterval &&
 cleanupState();
}
const BINDABLE_SETTINGS = {
 analysisEnabled: "Overlay",
 autoMode: "Auto",
 autoplayEnabled: "Autoplay",
 antidetectEnabled: "AD",
};
function currentBindableValue(key) {
 switch (key) {
 case "analysisEnabled":
 return isAnalysisEnabled;
 case "autoMode":
 return autoMode;
 case "autoplayEnabled":
 return autoplayEnabled;
 case "antidetectEnabled":
 return antidetectEnabled;
  }
 return false;
}
function showBindToast(text, on) {
 if (!bindToastEl || !bindToastEl.isConnected) {
 bindToastEl = document.createElement("div");
 bindToastEl.className = "kl-toast";
 document.documentElement.appendChild(bindToastEl);
  }
 bindToastEl.textContent = text;
 bindToastEl.classList.toggle("kl-on", on);
 bindToastEl.classList.add("kl-visible");
 clearTimeout(bindToastTimer);
 bindToastTimer = setTimeout(() => bindToastEl.classList.remove("kl-visible"), 1400);
}
function onBindKeydown(e) {
 if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
 const target = e.target;
 if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)))
 return;
 const key = Object.keys(BINDABLE_SETTINGS).find((k) => keybinds[k] === e.code);
 if (!key || !extensionAlive()) return;
 e.preventDefault();
 e.stopPropagation();
 const next = !currentBindableValue(key);
 chrome.storage.local.set({ [key]: next }).catch(() => {});
 showBindToast(`${BINDABLE_SETTINGS[key]}  ${next ? "ON" : "OFF"}`, next);
}
function init() {
 eventListenerController = new AbortController();
 const e = eventListenerController.signal;
 window.addEventListener("keydown", onBindKeydown, { capture: true, signal: e });
 safeSendMessage({
 type: "GET_SETTINGS",
  }),
"loading" === document.readyState
      ? document.addEventListener("DOMContentLoaded", setupBoardObserver, {
 signal: e,
        })
      : setupBoardObserver();
 let t = !!findBoard();
  (pageObserver = new MutationObserver(() => {
 const e = !!findBoard();
 e !== t &&
      (_log("[Knightline] Board state changed:", t ? "removed" : "appeared"),
      (t = e),
 e && !pollingInterval ? setupBoardObserver() : !e && pollingInterval && cleanupState());
  })),
 pageObserver.observe(document.body, {
 childList: true,
 subtree: true,
    }),
    (lastGameUrl = extractGamePath()),
 lastGameUrl &&
      !gameTrackingSent &&
      (currentGameId || generateNewGameId(), setTimeout(() => sendGameStarted(), 2e3)),
 window.addEventListener(
"popstate",
      () => {
 checkForNewGameUrl();
      },
      {
 signal: e,
      },
    );
 const n = setInterval(() => {
 checkForNewGameUrl();
  }, 2e3);
 e.addEventListener("abort", () => {
 clearInterval(n);
  }),
 window.addEventListener(
"beforeunload",
      () => {
 gameTrackingSent && !isGameOver && sendGameEnded("abandoned"), fullCleanup();
      },
      {
 signal: e,
      },
    ),
  document.addEventListener(
    "visibilitychange",
    () => {
      if (!document.hidden) {
        if (currentFen && isAnalysisEnabled && !isGameOver) {
          lastApiPosition = null;
          requestAnalysis(currentFen, false);
        }
        return;
      }
      if (isAnalyzing) {
        safeSendMessage({ type: "STOP_ANALYSIS" });
        isAnalyzing = false;
        lastApiPosition = null;
      }
    },
    {
      signal: e,
    },
  ),
 window.addEventListener("pagehide", fullCleanup, {
 signal: e,
    }),
    _qbus.addEventListener(
"_qt",
      (e) => {
 const t = e.detail.enabled;
        _log("[Knightline] [Autoplay] Toggle requested:", t),
          (autoplayEnabled = t),
 t
            ? ((lastAutoplayedFen = null),
              (autoplayExpectedTurn = null),
              (autoplayMoveCount = null),
 lastBestMove &&
 lastBestMoveFen &&
 lastBestMoveFen === currentFen &&
              scheduleAutoplay(lastBestMove, lastBestMoveFen, {
                legalMoves: legalMoveCount(lastBestMoveFen),
                forcingMoves: forcingMoveCount(lastBestMoveFen),
                isOpening: plyCount(lastBestMoveFen) < 10,
                clockMs: readClockMs(),
                incrementMs: (detectedTimeControl ? detectedTimeControl.increment : 0) * 1000,
              }))
            : cancelAutoplay();
 try {
 chrome.storage.local.set({
 autoplayEnabled: t,
          });
        } catch (e) {
          _err("[Knightline] Failed to save autoplay setting:", e);
        }
        _qbus.dispatchEvent(
 new CustomEvent("_qs", {
 detail: {
 autoplayEnabled: t,
            },
          }),
        );
      },
      {
 signal: e,
      },
    ),
    _qbus.addEventListener(
"_qd",
      (e) => {
 const t = e.detail.enabled;
        _log("[Knightline] [Antidetect] Toggle requested:", t),
          (antidetectEnabled = t),
 t && rollNextWeakMoveThreshold();
 try {
 chrome.storage.local.set({
 antidetectEnabled: t,
          });
        } catch (e) {
          _err("[Knightline] Failed to save antidetect setting:", e);
        }
        _qbus.dispatchEvent(
 new CustomEvent("_qs", {
 detail: {
 antidetectEnabled: t,
            },
          }),
        );
      },
      {
 signal: e,
      },
    ),
    _qbus.addEventListener(
"_qr",
      () => {
 if (extensionContextDead || !extensionAlive()) return void location.reload();
 currentFen &&
          (_log("[Knightline] Retry requested for FEN:", currentFen),
          (lastApiPosition = null),
 requestAnalysis(currentFen, false));
      },
      {
 signal: e,
      },
    ),
    _qbus.addEventListener(
"_qcheckout",
 async (e) => {
 const { priceId: t } = e.detail;
        _log("[Knightline] Checkout requested:", t);
 try {
 const e = await chrome.runtime.sendMessage({
 type: "API_CHECKOUT",
 priceId: t,
          });
 e?.success
            ? (_log("[Knightline] Checkout URL opened in new tab"),
              _qbus.dispatchEvent(
 new CustomEvent("_qcheckout_result", {
 detail: {
 success: true,
                  },
                }),
              ))
            : (_warn("[Knightline] Checkout failed:", e?.error),
              _qbus.dispatchEvent(
 new CustomEvent("_qcheckout_result", {
 detail: {
 success: false,
 error: e?.error,
                  },
                }),
              ));
        } catch (e) {
          _err("[Knightline] Checkout message failed:", e),
            _qbus.dispatchEvent(
 new CustomEvent("_qcheckout_result", {
 detail: {
 success: false,
 error: "Connection error",
                },
              }),
            );
        }
      },
      {
 signal: e,
      },
    );
}
chrome.runtime.onMessage.addListener((e, t, n) => {
 switch (e.type) {
 case "SETTINGS_RESPONSE":
 case "SETTINGS_CHANGED":
 const t = e.settings;
 if ((_log("[Knightline] Settings received:", t), void 0 !== t.extensionEnabled)) {
 const e = extensionEnabled;
        (extensionEnabled = t.extensionEnabled),
 e && !extensionEnabled && (_qbus.dispatchEvent(new CustomEvent("_qc")), cancelAutoplay());
      }
 if (
        (void 0 !== t.analysisEnabled && (isAnalysisEnabled = t.analysisEnabled),
        void 0 !== t.depth && (analysisDepth = t.depth),
        void 0 !== t.level && (difficultyLevel = String(t.level).toLowerCase()),
 void 0 !== t.autoMode && (autoMode = t.autoMode),
 void 0 !== t.keybinds && (keybinds = t.keybinds || {}),
 void 0 !== t.autoplayEnabled)
      ) {
 const e = autoplayEnabled;
        (autoplayEnabled = t.autoplayEnabled),
 e && !autoplayEnabled && cancelAutoplay(),
          !e &&
 autoplayEnabled &&
            ((lastAutoplayedFen = null), (autoplayExpectedTurn = null), (autoplayMoveCount = null));
      }
 void 0 !== t.autoplayDelay && (autoplayDelay = t.autoplayDelay),
 void 0 !== t.autoplayDelayMin && (autoplayDelayMin = t.autoplayDelayMin),
 void 0 !== t.autoplayDelayMax && (autoplayDelayMax = t.autoplayDelayMax),
 void 0 !== t.autoplayVariationEnabled &&
          (autoplayVariationEnabled = t.autoplayVariationEnabled),
 void 0 !== t.antidetectEnabled &&
          ((antidetectEnabled = t.antidetectEnabled),
        antidetectEnabled && 0 === antidetectNextWeakAt && rollNextWeakMoveThreshold()),
        void 0 !== t.antidetectIntervalMin && (antidetectIntervalMin = t.antidetectIntervalMin),
        void 0 !== t.antidetectIntervalMax && (antidetectIntervalMax = t.antidetectIntervalMax),
        _qbus.dispatchEvent(
 new CustomEvent("_qs", {
 detail: t,
          }),
        ),
        isAnalysisEnabled
          ? !currentFen ||
            (void 0 === t.depth &&
              void 0 === t.level &&
              void 0 === t.analysisEnabled &&
              void 0 === t.autoMode) ||
            ((lastApiPosition = null), requestAnalysis(currentFen, false))
          : (_qbus.dispatchEvent(new CustomEvent("_qc")), cancelAutoplay());
 break;
 case "TOKEN_CAPTURED":
      _log("[Knightline] Token captured"),
        _qbus.dispatchEvent(new CustomEvent("_qc")),
        (rateLimitedUntil = 0),
 currentFen &&
 isAnalysisEnabled &&
          ((lastApiPosition = null), requestAnalysis(currentFen, false));
  }
 return false;
});
const PERIODIC_HEALTH_INTERVAL = 9e6,
 HEALTH_REPORT_COOLDOWN = 3e5;
let _periodicHealthTimer = null;
const _healthReportTimestamps = {};
function runDomHealthCheck() {
 const e = {
 platform: currentPlatform,
 url: window.location.hostname,
 extensionVersion: (() => {
 try {
 return chrome.runtime.getManifest().version;
        } catch (e) {
 return "unknown";
        }
      })(),
 timestamp: Date.now(),
 checks: {},
    },
 t = queryFirst(SELECTORS[currentPlatform].board);
 if (((e.checks.boardFound = !!t), !t)) return e;
"lichess" !== currentPlatform && (e.checks.shadowRootAccessible = !!t.shadowRoot);
 const n = ("lichess" === currentPlatform ? t : t.shadowRoot || t).querySelectorAll(
 SELECTORS[currentPlatform].pieces,
  );
 if (((e.checks.piecesFound = n.length), n.length > 0)) {
 const t = n[0];
 if ("lichess" === currentPlatform) e.checks.piecePositionReadable = !!t.style.transform;
 else {
 const n = Array.from(t.classList);
      (e.checks.squareClassFound = n.some((e) => /^square-\d\d$/.test(e))),
        (e.checks.pieceClassFound = n.some((e) => /^[wb][pnbrqk]$/.test(e)));
    }
  }
 const o = document.querySelector(SELECTORS[currentPlatform].clockActive);
 e.checks.clockFound = !!o;
 const a = queryFirst(SELECTORS[currentPlatform].moveList);
 return (e.checks.moveListFound = !!a || parseMoveList().length > 0), e;
}
function sendDomHealthReport(e) {
 if (!(!_pos || _pos.isAnalyzablePage(window.location.hostname, window.location.pathname))) return;
 if ("periodic" !== e) {
 const t = Date.now();
 if (t - (_healthReportTimestamps[e] || 0) < HEALTH_REPORT_COOLDOWN) return;
    _healthReportTimestamps[e] = t;
  }
 const t = runDomHealthCheck();
  (t.failureType = e),
    (t.reportType = "periodic" === e ? "periodic" : "failure"),
    _log("[Knightline] Sending DOM health report:", e, t.checks);
 try {
 chrome.runtime
      .sendMessage({
 type: "DOM_HEALTH_REPORT",
 report: t,
      })
      .catch(() => {});
  } catch {}
}
function startPeriodicHealthCheck() {
  _periodicHealthTimer ||
    (setTimeout(() => sendDomHealthReport("periodic"), 3e4),
    (_periodicHealthTimer = setInterval(() => {
 sendDomHealthReport("periodic");
    }, PERIODIC_HEALTH_INTERVAL)));
}
_log("[Knightline] Initializing content script..."),
 init(),
  _log("[Knightline] Content script initialization complete");
