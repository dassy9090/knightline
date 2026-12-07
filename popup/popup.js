const DEFAULTS = {
  extensionEnabled: true,
  analysisEnabled: true,
  autoMode: true,
  depth: 16,
  level: "high",
  autoplayEnabled: false,
  autoplayDelay: 1000,
  autoplayDelayMin: 500,
  autoplayDelayMax: 2000,
  autoplayVariationEnabled: true,
  antidetectEnabled: false,
  antidetectIntervalMin: 5,
  antidetectIntervalMax: 6,
  keybinds: {
    analysisEnabled: null,
    autoMode: "F8",
    autoplayEnabled: "F2",
    antidetectEnabled: "F4",
  },
};

const LEVELS = {
  low: { depth: 6, text: "Low: shallow search, quick replies" },
  medium: { depth: 10, text: "Medium: balanced depth and speed" },
  high: { depth: 16, text: "High: deeper search, considers tactics" },
  extra: { depth: 22, text: "Extra: deep search, slower, stronger" },
  max: { depth: 30, text: "Max: full depth for the available time" },
};

const LINKED_SLIDERS = {
  autoplayDelayMin: { other: "autoplayDelayMax", gap: 50 },
  autoplayDelayMax: { other: "autoplayDelayMin", gap: -50 },
  antidetectIntervalMin: { other: "antidetectIntervalMax", gap: 1 },
  antidetectIntervalMax: { other: "antidetectIntervalMin", gap: -1 },
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

let settings = structuredClone(DEFAULTS);
let listeningBind = null;
let statusTimer = 0;

function depthToLevel(depth) {
  return depth <= 6 ? "low" : depth <= 10 ? "medium" : depth <= 16 ? "high" : depth <= 22 ? "extra" : "max";
}

function currentLevel() {
  const value = settings.level;
  if (value && LEVELS[value]) return value;
  return depthToLevel(settings.depth);
}

function keyLabel(code) {
  if (!code) return "-";
  return code
    .replace(/^Key/, "")
    .replace(/^Digit/, "")
    .replace(/^Numpad/, "Num")
    .replace(/^Arrow/, "");
}

function setStatus(text, kind = "") {
  $("#status-text").textContent = text;
  $("#status-dot").className = `status-dot ${kind}`;
  clearTimeout(statusTimer);
  if (kind) statusTimer = setTimeout(() => setStatus("Ready"), 1600);
}

async function loadSettings() {
  try {
    const stored = await chrome.storage.local.get(Object.keys(DEFAULTS));
    return {
      ...DEFAULTS,
      ...stored,
      keybinds: { ...DEFAULTS.keybinds, ...(stored.keybinds || {}) },
    };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

async function save(patch) {
  Object.assign(settings, patch);
  render();
  try {
    await chrome.storage.local.set(patch);
    setStatus("Saved", "ok");
  } catch {
    setStatus("Save failed", "error");
  }
}

function sliderBounds(root) {
  return {
    min: Number(root.dataset.min),
    max: Number(root.dataset.max),
    step: Number(root.dataset.step || 1),
  };
}

function sliderText(root, value) {
  $(".slider-value", root).textContent = root.dataset.unit
    ? `${value} ${root.dataset.unit}`
    : String(value);
}

function renderSlider(root) {
  const input = $("input", root);
  const { min, max, step } = sliderBounds(root);
  Object.assign(input, { min, max, step });
  input.value = settings[root.dataset.setting];
  sliderText(root, Number(input.value));
}

function render() {
  for (const box of $$("input[type=checkbox][data-setting]")) {
    box.checked = Boolean(settings[box.dataset.setting]);
  }
  $$(".slider[data-setting]").forEach(renderSlider);

  const level = currentLevel();
  for (const radio of $$("input[name=level]")) radio.checked = radio.value === level;
  $("#level-text").textContent = LEVELS[level].text;

  for (const button of $$(".bind")) {
    const key = button.dataset.bind;
    const listening = listeningBind === key;
    button.textContent = listening ? "[...]" : `[${keyLabel(settings.keybinds[key])}]`;
    button.classList.toggle("listening", listening);
  }

  $("#level-group").hidden = settings.autoMode;
  $("#delay-group").hidden = settings.autoMode;
  $("#auto-delay-note").hidden = !settings.autoMode;
  $("#jitter-delays").hidden = !settings.autoplayVariationEnabled;
  $("#fixed-delay").hidden = settings.autoplayVariationEnabled;
  $("#ad-group").hidden = !settings.antidetectEnabled;
  document.body.classList.toggle("disabled", !settings.extensionEnabled);
}

function onSliderChange(root) {
  const key = root.dataset.setting;
  const value = Number($("input", root).value);
  const patch = { [key]: value };
  const link = LINKED_SLIDERS[key];
  if (link) {
    const otherRoot = $(`.slider[data-setting="${link.other}"]`);
    const { min, max } = sliderBounds(otherRoot);
    const other = settings[link.other];
    if ((link.gap > 0 && value >= other) || (link.gap < 0 && value <= other)) {
      patch[link.other] = Math.min(max, Math.max(min, value + link.gap));
    }
  }
  save(patch);
}

function assignBind(code) {
  const keybinds = { ...settings.keybinds };
  if (code) {
    for (const key of Object.keys(keybinds)) if (keybinds[key] === code) keybinds[key] = null;
  }
  keybinds[listeningBind] = code;
  listeningBind = null;
  save({ keybinds });
}

function bindEvents() {
  for (const box of $$("input[type=checkbox][data-setting]")) {
    box.addEventListener("change", () => save({ [box.dataset.setting]: box.checked }));
  }

  for (const radio of $$("input[name=level]")) {
    radio.addEventListener("change", () =>
      save({ level: radio.value, depth: LEVELS[radio.value].depth }),
    );
  }

  for (const root of $$(".slider[data-setting]")) {
    const input = $("input", root);
    input.addEventListener("input", () => sliderText(root, Number(input.value)));
    input.addEventListener("change", () => onSliderChange(root));
  }

  for (const button of $$(".bind")) {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      listeningBind = listeningBind === button.dataset.bind ? null : button.dataset.bind;
      render();
    });
  }

  document.addEventListener("click", () => {
    if (!listeningBind) return;
    listeningBind = null;
    render();
  });

  window.addEventListener(
    "keydown",
    (event) => {
      if (!listeningBind) return;
      event.preventDefault();
      assignBind(event.code === "Escape" ? null : event.code);
    },
    true,
  );
}

async function refreshTabStatus() {
  const element = $("#tab-status");
  try {
    const [chessCom, lichess] = await Promise.all([
      chrome.tabs.query({ url: "*://*.chess.com/*" }),
      chrome.tabs.query({ url: "*://*.lichess.org/*" }),
    ]);

    const open = chessCom.length + lichess.length;

    element.textContent = open ? `${open} open` : "none";
    element.className = open ? "text-ok" : "text-warn";
    
  } catch {
    element.textContent = "unknown";
  }
}

async function refreshDomStatus() {
  const element = $("#dom-status");
  try {
    const response = await chrome.runtime.sendMessage({ type: "GET_SELECTOR_DIAGNOSTICS" });
    const results = response?.diagnostics?.results;
    if (!results) return;
    const broken = Object.keys(results).filter(
      (name) => results[name].category !== "event" && !results[name].working,
    );
    const critical = broken.filter((name) => name === "board" || name === "pieces");
    if (critical.length) {
      element.textContent = `broken: ${critical.join(", ")}`;
      element.className = "text-error";
    } else {
      element.textContent = `ok (${response.diagnostics.platform})`;
      element.className = "text-ok";
    }
  } catch {}
}

async function main() {
  $("#version").textContent = `v${chrome.runtime.getManifest().version}`;
  settings = await loadSettings();
  render();
  bindEvents();
  refreshTabStatus();
  refreshDomStatus();
}

main();