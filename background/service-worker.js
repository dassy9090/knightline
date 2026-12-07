const DEFAULT_KEYBINDS = {
  analysisEnabled: null,
  autoMode: "F8",
  autoplayEnabled: "F2",
  antidetectEnabled: "F4",
};
const t = false,
  a = () => {},
  e = () => {},
  n = () => {},
  o = {
    TOKEN: "extensionToken",
    USER_PROFILE: "userProfile",
    LAST_PROFILE_FETCH: "lastProfileFetch",
  },
  s = 3e5;
let r = null,
  i = 0,
  c = false;
async function u() {
  if (!c) {
    c = true;
    try {
      const t = await fetch(chrome.runtime.getURL("config.json"));
      globalThis._cfg = await t.json();
    } catch {}
  }
}
async function l() {
  const { [o.TOKEN]: t } = await chrome.storage.local.get(o.TOKEN);
  return t || null;
}
async function d(t) {
  await chrome.storage.local.set({
    [o.TOKEN]: t,
  }),
    await E(true);
}
async function m() {
  await chrome.storage.local.remove([o.TOKEN, o.USER_PROFILE, o.LAST_PROFILE_FETCH]);
}
async function y() {
  return !!(await l());
}
async function h() {
  const { [o.USER_PROFILE]: t } = await chrome.storage.local.get(o.USER_PROFILE);
  return t || null;
}
async function w(t) {
  await chrome.storage.local.set({
    [o.USER_PROFILE]: t,
    [o.LAST_PROFILE_FETCH]: Date.now(),
  });
}
async function p() {
  if ((await u(), globalThis._cfg?.APP_URL)) return globalThis._cfg.APP_URL;
  const { apiBaseUrl: t } = await chrome.storage.local.get("apiBaseUrl");
  return t || "";
}
async function f(t, a = {}) {
  const e = await p(),
    n = await l(),
    o = {
      "Content-Type": "application/json",
      ...(a.headers || {}),
    };
  return (
    n && (o.Authorization = `Bearer ${n}`),
    fetch(`${e}${t}`, {
      ...a,
      headers: o,
    })
  );
}
async function E(t = false) {
  if (!(await y())) return null;
  if (!t) {
    const { [o.LAST_PROFILE_FETCH]: t } = await chrome.storage.local.get(o.LAST_PROFILE_FETCH);
    if (t && Date.now() - t < s) return h();
  }
  try {
    const t = await f("/api/me");
    if (401 === t.status) return await m(), null;
    if (t.ok) {
      const a = await t.json();
      return a.authenticated ? (await w(a.user), a.user) : (await m(), null);
    }
    return h();
  } catch {
    return h();
  }
}
async function g(t) {
  const { anonymousGameIds: a = [] } = await chrome.storage.local.get("anonymousGameIds");
  a.includes(t) ||
    (a.push(t),
    await chrome.storage.local.set({
      anonymousGameIds: a,
      anonymousGamesCount: a.length,
    }));
}
async function T(t) {
  const a = `gameId_${t}`,
    { [a]: e } = await chrome.storage.session.get(a);
  if (e) return e;
  const n = crypto.randomUUID();
  return (
    await chrome.storage.session.set({
      [a]: n,
    }),
    n
  );
}
async function I(t) {
  const a = `gameId_${t}`;
  await chrome.storage.session.remove(a);
}
async function b(t, n, o) {
  const s = n.tab?.id;
  switch ((a(t.type), t.type)) {
    case "GET_SETTINGS":
      s && (await M(s));
      break;
    case "API_ANALYZE":
      return void (await S(t, n, o));
    case "SET_EXTENSION_TOKEN":
      return void (await v(t, n, o));
    case "CLEAR_TOKEN":
      return (
        await m(),
        void o({
          success: true,
        })
      );
    case "GET_AUTH_STATE":
      return void (await _(o));
    case "GET_BASE_URL":
      return void o({
        baseUrl: await p(),
      });
    case "FETCH_PROFILE":
      return void (await O(t, o));
    case "GET_GAME_ID":
      return void (
        s &&
        o({
          gameId: await T(s),
        })
      );
    case "RESET_GAME_ID":
      return (
        (i = 0),
        void (
          s &&
          (await I(s),
          o({
            success: true,
          }))
        )
      );
    case "TRACK_ANONYMOUS_GAME":
      return void o({
        success: true,
      });
    case "GAME_STARTED":
      return (
        (i = 0),
        A(t).catch((t) => e()),
        void o({
          success: true,
        })
      );
    case "GAME_ENDED":
      return (
        C(t).catch((t) => e()),
        void o({
          success: true,
        })
      );
    case "DOM_HEALTH_REPORT":
      return (
        L(t).catch((t) => e()),
        void o({
          success: true,
        })
      );
    case "SELECTOR_DIAGNOSTICS":
      return (
        (r = {
          platform: t.platform,
          results: t.results,
          timestamp: Date.now(),
        }),
        void o({
          success: true,
        })
      );
    case "GET_SELECTOR_DIAGNOSTICS":
      return void o({
        diagnostics: r || null,
      });
    case "OPEN_AUTH_TAB":
      return void (await N(t, o));
    case "CLOSE_CONNECT_TAB":
      return void (await D());
    case "API_CHECKOUT":
      return void (await R(t, o));
    default:
      a(t.type);
  }
}
async function v(t, a, e) {
  try {
    await d(t.token),
      await chrome.storage.local.remove(["anonymousGameIds", "anonymousGamesCount"]),
      chrome.runtime
        .sendMessage({
          type: "TOKEN_CAPTURED",
        })
        .catch(() => {}),
      G({
        type: "TOKEN_CAPTURED",
      }),
      e({
        success: true,
      });
  } catch (t) {
    n(),
      e({
        success: false,
        error: t.message,
      });
  }
}
async function _(t) {
  try {
    const a = await y(),
      e = await h(),
      { anonymousGamesCount: n = 0 } = await chrome.storage.local.get("anonymousGamesCount");
    t({
      authenticated: a,
      profile: e,
      anonymousGamesCount: n,
    });
  } catch (a) {
    n(),
      t({
        authenticated: false,
        profile: null,
        anonymousGamesCount: 0,
      });
  }
}
async function O(t, a) {
  try {
    a({
      profile: await E(t.force || false),
    });
  } catch (t) {
    n(),
      a({
        profile: null,
      });
  }
}
async function ensureEngineDocument() {
  if (await chrome.offscreen.hasDocument()) return;
  try {
    await chrome.offscreen.createDocument({
      url: "engine/offscreen.html",
      reasons: ["WORKERS"],
      justification: "Run the built-in chess engine in a Web Worker",
    });
  } catch (t) {
    if (!/single offscreen|already exists/i.test(String(t && t.message))) throw t;
  }
}
const enginePending = new Map();
function requestLocalSearch(t) {
  const id = crypto.randomUUID();
  return new Promise((a) => {
    const timer = setTimeout(
      () => {
        enginePending.delete(id);
        a({
          success: false,
          error: "Engine timed out",
        });
      },
      (Number(t.maxTimeMs) || 2000) + 15000,
    );
    enginePending.set(id, (e) => {
      clearTimeout(timer);
      enginePending.delete(id);
      a(
        e || {
          success: false,
          error: "No engine response",
        },
      );
    });
    let tries = 0;
    const poke = () => {
      if (!enginePending.has(id)) return;
      chrome.runtime
        .sendMessage({
          type: "LOCAL_ENGINE_SEARCH",
          id: id,
          fen: t.fen,
          depth: t.depth,
          maxTimeMs: t.maxTimeMs,
          alternatives: t.alternatives === true,
        })
        .then((e) => {
          if (!(e && e.accepted)) throw new Error("not accepted");
        })
        .catch(() => {
          tries += 1;
          tries < 20 && setTimeout(poke, 100 * tries);
        });
    };
    poke();
  });
}

function deliverEngineResult(t) {
  const a = t && enginePending.get(t.id);
  if (a) a(t.result);
}

async function S(t, o, s) {
  try {
    await ensureEngineDocument();
    s(
      await requestLocalSearch({
        fen: t.fen,
        depth: t.depth,
        maxTimeMs: t.maxTimeMs,
        alternatives: t.alternatives === true,
      }),
    );
  } catch (t) {
    s({
      success: false,
      error: t.message || String(t),
    });
  }
}

async function A(t) {
  return;
  const n = await l();
  if (!n) return void a();
  const o = await p(),
    s = {
      gameId: t.gameId,
      platform: t.platform,
      timeControl: t.timeControl || null,
      playerColor: t.playerColor || null,
      opponentName: t.opponentName || null,
      platformGameId: t.platformGameId || null,
    };
  a();
  const r = await fetch(`${o}/api/games`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${n}`,
    },
    body: JSON.stringify(s),
  });
  r.ok ? a() : e(r.status);
}
async function C(t) {
  return;
  const n = await l();
  if (!n) return void a();
  const o = await p(),
    s = {
      gameId: t.gameId,
      result: t.result || null,
      status: t.status || "finished",
      pgn: t.pgn || null,
      lastFen: t.lastFen || null,
      timeControl: t.timeControl || null,
    };
  a();
  const r = await fetch(`${o}/api/games`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${n}`,
    },
    body: JSON.stringify(s),
  });
  r.ok ? a() : e(r.status);
}
async function R(t, a) {
  return void a({
    success: false,
    error: "Checkout removed",
  });
  const o = await l();
  if (!o)
    return void a({
      success: false,
      error: "Not authenticated",
    });
  const s = await p(),
    r = t.priceId;
  try {
    const t = await fetch(`${s}/api/stripe/create-checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${o}`,
      },
      body: JSON.stringify({
        priceId: r,
      }),
    });
    if (!t.ok) {
      const n = await t.json().catch(() => ({}));
      return (
        e(t.status),
        void a({
          success: false,
          error: n.error || "Checkout failed",
        })
      );
    }
    const n = await t.json();
    "string" == typeof n.url && /^https:\/\//i.test(n.url)
      ? (chrome.tabs.create({
          url: n.url,
        }),
        a({
          success: true,
          url: n.url,
        }))
      : a({
          success: false,
          error: "No checkout URL returned",
        });
  } catch (t) {
    n(),
      a({
        success: false,
        error: "Network error",
      });
  }
}
async function L(t) {
  return;
  const a = await p(),
    n = await l(),
    o = {
      "Content-Type": "application/json",
    };
  n && (o.Authorization = `Bearer ${n}`);
  try {
    await fetch(`${a}/api/extension/dom-health`, {
      method: "POST",
      headers: o,
      body: JSON.stringify(t.report),
    });
  } catch (t) {
    e(t.message);
  }
}
async function P(t) {
  try {
    const a = new URL(String(t)),
      e = new URL(await p());
    if (a.protocol !== e.protocol) return false;
    const n = (t) => t.replace(/^www\./, "");
    return n(a.hostname) === n(e.hostname);
  } catch {
    return false;
  }
}
async function N(t, a) {
  if (!(await P(t.url)))
    return (
      e(t.url),
      void a({
        success: false,
        error: "Refusing to open a URL outside the app",
      })
    );
  try {
    const [e] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    e?.id &&
      (await chrome.storage.session.set({
        gameTabId: e.id,
      }));
    const n = await chrome.tabs.create({
      url: t.url,
    });
    await chrome.storage.session.set({
      connectTabId: n.id,
    }),
      a({
        success: true,
      });
  } catch (e) {
    n();
    try {
      await chrome.tabs.create({
        url: t.url,
      });
    } catch {}
    a({
      success: false,
      error: e.message,
    });
  }
}
async function D() {
  const { connectTabId: t, gameTabId: a } = await chrome.storage.session.get([
    "connectTabId",
    "gameTabId",
  ]);
  if (t)
    try {
      await chrome.tabs.remove(t);
    } catch {}
  if (a)
    try {
      await chrome.tabs.update(a, {
        active: true,
      });
    } catch {}
  await chrome.storage.session.remove(["connectTabId", "gameTabId"]);
}
async function M(t) {
  try {
    const a = await chrome.storage.local.get([
      "extensionEnabled",
      "analysisEnabled",
      "autoMode",
      "depth",
      "level",
      "autoplayEnabled",
      "autoplayDelay",
      "autoplayDelayMin",
      "autoplayDelayMax",
      "autoplayVariationEnabled",
      "antidetectEnabled",
      "antidetectIntervalMin",
      "antidetectIntervalMax",
      "keybinds",
    ]);
    chrome.tabs
      .sendMessage(t, {
        type: "SETTINGS_RESPONSE",
        settings: {
          extensionEnabled: false !== a.extensionEnabled,
          analysisEnabled: false !== a.analysisEnabled,
          autoMode: false !== a.autoMode,
          depth: a.depth || 30,
          level: a.level || "high",
          autoplayEnabled: a.autoplayEnabled || false,
          autoplayDelay: a.autoplayDelay === undefined ? 1e3 : a.autoplayDelay,
          autoplayDelayMin: a.autoplayDelayMin === undefined ? 500 : a.autoplayDelayMin,
          autoplayDelayMax: a.autoplayDelayMax || 2e3,
          autoplayVariationEnabled: false !== a.autoplayVariationEnabled,
          antidetectEnabled: a.antidetectEnabled || false,
          antidetectIntervalMin: a.antidetectIntervalMin || 5,
          antidetectIntervalMax: a.antidetectIntervalMax || 6,
          keybinds: a.keybinds || DEFAULT_KEYBINDS,
        },
      })
      .catch(() => {});
  } catch (t) {
    n();
  }
}
async function G(t) {
  try {
    const a = await chrome.tabs.query({
        url: "*://*.chess.com/*",
      }),
      e = await chrome.tabs.query({
        url: "*://*.lichess.org/*",
      }),
      n = [...a, ...e];
    for (const a of n) a.id && chrome.tabs.sendMessage(a.id, t).catch(() => {});
  } catch (t) {
    n();
  }
}
chrome.runtime.onMessage.addListener((t, a, e) => {
  if (t && "LOCAL_ENGINE_RESULT" === t.type) {
    deliverEngineResult(t);
    return false;
  }
  if (t && "LOCAL_ENGINE_SEARCH" === t.type) return false;
  return b(t, a, e), true;
});
const U = new Set([
  "extensionEnabled",
  "analysisEnabled",
  "autoMode",
  "depth",
  "level",
  "autoplayEnabled",
  "autoplayDelay",
  "autoplayDelayMin",
  "autoplayDelayMax",
  "autoplayVariationEnabled",
  "antidetectEnabled",
  "antidetectIntervalMin",
  "antidetectIntervalMax",
  "keybinds",
]);
chrome.storage.onChanged.addListener((t, e) => {
  if ("local" === e) {
    const e = {};
    for (const a in t) U.has(a) && (e[a] = t[a].newValue);
    Object.keys(e).length > 0 &&
      (a(),
      G({
        type: "SETTINGS_CHANGED",
        settings: e,
      }));
  }
}),
  chrome.runtime.onInstalled.addListener(async (t) => {
    "install" === t.reason
      ? (a(),
        await chrome.storage.local.set({
          extensionEnabled: true,
          analysisEnabled: true,
          autoMode: true,
          depth: 30,
          level: "high",
          autoplayEnabled: false,
          autoplayDelay: 1e3,
          autoplayDelayMin: 500,
          autoplayDelayMax: 2e3,
          autoplayVariationEnabled: true,
          antidetectEnabled: false,
          antidetectIntervalMin: 5,
          antidetectIntervalMax: 6,
          keybinds: DEFAULT_KEYBINDS,
        }))
      : "update" === t.reason && a(chrome.runtime.getManifest().version);
  }),
  chrome.tabs.onRemoved.addListener(async (t) => {
    try {
      const a = `gameId_${t}`;
      await chrome.storage.session.remove(a);
    } catch {}
  }),
  a();
