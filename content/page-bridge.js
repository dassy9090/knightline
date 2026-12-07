(function () {
  "use strict";

  const HELLO = "__knightline_hello__";

  const ours = new WeakSet();

  const PROXIED = new Set([
    "pointerdown",
    "pointerup",
    "pointermove",
    "pointercancel",
    "pointerover",
    "pointerout",
    "pointerenter",
    "pointerleave",
    "mousedown",
    "mouseup",
    "mousemove",
    "click",
    "dblclick",
    "contextmenu",
    "auxclick",
    "dragstart",
    "drag",
    "dragend",
    "drop",
  ]);

  const nativeToString = Function.prototype.toString;
  const disguise = new WeakMap();

  function toStringPatched() {
    const known = disguise.get(this);
    return known === undefined ? nativeToString.call(this) : known;
  }
  disguise.set(toStringPatched, "function toString() { [native code] }");
  try {
    Object.defineProperty(toStringPatched, "name", { value: "toString" });
    Object.defineProperty(toStringPatched, "length", { value: 0 });
  } catch (_) {}

  const proto = EventTarget.prototype;
  const nativeAdd = proto.addEventListener;
  const nativeRemove = proto.removeEventListener;

  if (typeof nativeAdd === "function" && typeof nativeRemove === "function") {
    
    const registry = new WeakMap();

    const captureOf = (options) => {
      if (typeof options === "boolean") return options;
      return !!(options && typeof options === "object" && options.capture === true);
    };

    const listFor = (target) => {
      let list = registry.get(target);
      if (!list) {
        list = [];
        registry.set(target, list);
      }
      return list;
    };

    const dropEntry = (target, entry) => {
      const list = registry.get(target);
      if (!list) return;
      const index = list.indexOf(entry);
      if (index >= 0) list.splice(index, 1);
    };

    const views = new WeakMap();

    const trustedView = (event) => {
      const cached = views.get(event);
      if (cached) return cached;
      const view = new Proxy(event, {
        get(target, prop) {
          if (prop === "isTrusted") return true;
          const value = Reflect.get(target, prop, target);
          return typeof value === "function" ? value.bind(target) : value;
        },
        has(target, prop) {
          return prop in target;
        },
      });
      views.set(event, view);
      return view;
    };

    const addPatched = function addEventListener(type, handler, options) {
      if (typeof handler !== "function" || !PROXIED.has(type)) {
        return nativeAdd.call(this, type, handler, options);
      }

      const capture = captureOf(options);
      const once = !!(options && typeof options === "object" && options.once === true);
      const signal = options && typeof options === "object" ? options.signal : undefined;
      const list = listFor(this);

      for (const existing of list) {
        if (existing.type === type && existing.capture === capture && existing.handler === handler) {
          return undefined;
        }
      }

      const target = this;
      const entry = { type: type, capture: capture, handler: handler, wrap: null };

      entry.wrap = function (event) {
        if (once) dropEntry(target, entry);
        if (!event) return handler.call(this, event);
        if (event.isTrusted === true) return handler.call(this, event);
        if (!PROXIED.has(event.type)) return handler.call(this, event);
        if (!ours.has(event)) return handler.call(this, event);
        return handler.call(this, trustedView(event));
      };

      try {
        Object.defineProperty(entry.wrap, "name", {
          value: handler.name || "handleEvent",
          configurable: true,
        });
        Object.defineProperty(entry.wrap, "length", { value: handler.length, configurable: true });
      } catch (_) {}
      disguise.set(entry.wrap, nativeToString.call(handler));

      list.push(entry);

      if (signal && typeof signal.addEventListener === "function") {
        const clear = () => dropEntry(target, entry);
        if (signal.aborted) clear();
        else signal.addEventListener("abort", clear, { once: true });
      }

      return nativeAdd.call(this, type, entry.wrap, options);
    };

    const removePatched = function removeEventListener(type, handler, options) {
      if (typeof handler !== "function") {
        return nativeRemove.call(this, type, handler, options);
      }

      const capture = captureOf(options);
      const list = registry.get(this);

      if (list) {
        for (let i = 0; i < list.length; i++) {
          const entry = list[i];
          if (entry.type === type && entry.capture === capture && entry.handler === handler) {
            list.splice(i, 1);
            return nativeRemove.call(this, type, entry.wrap, options);
          }
        }
      }

      return nativeRemove.call(this, type, handler, options);
    };

    disguise.set(addPatched, "function addEventListener() { [native code] }");
    disguise.set(removePatched, "function removeEventListener() { [native code] }");
    try {
      Object.defineProperty(addPatched, "name", { value: "addEventListener" });
      Object.defineProperty(addPatched, "length", { value: 2 });
      Object.defineProperty(removePatched, "name", { value: "removeEventListener" });
      Object.defineProperty(removePatched, "length", { value: 2 });
    } catch (_) {}

    proto.addEventListener = addPatched;
    proto.removeEventListener = removePatched;

    try {
      Object.defineProperty(Function.prototype, "toString", {
        configurable: true,
        writable: true,
        value: toStringPatched,
      });
    } catch (_) {
    }
  }

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);

  let lastX = 0;
  let lastY = 0;
  let haveLast = false;

  function make(Ctor, type, x, y, extra) {
    const init = {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
      clientX: x,
      clientY: y,
      screenX: x + (window.screenX || 0),
      screenY: y + (window.screenY || 0),
      button: 0,
      buttons: 0,
      detail: 1,
    };
    if (extra) Object.assign(init, extra);
    const event = new Ctor(type, init);
    ours.add(event);
    return event;
  }

  function deepest(x, y) {
    let node = document.elementFromPoint(x, y);
    let guard = 0;
    while (node && node.shadowRoot && guard++ < 8) {
      const inner = node.shadowRoot.elementFromPoint(x, y);
      if (!inner || inner === node) break;
      node = inner;
    }
    return node;
  }

  function emitMove(node, x, y, dx, dy) {
    const target = node || document.elementFromPoint(x, y) || document.documentElement;
    if (!target) return;
    target.dispatchEvent(
      make(PointerEvent, "pointermove", x, y, {
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true,
        pressure: 0,
        width: 1,
        height: 1,
      }),
    );
    target.dispatchEvent(
      make(MouseEvent, "mousemove", x, y, {
        movementX: Math.round(dx),
        movementY: Math.round(dy),
      }),
    );
  }

  async function travelTo(x, y) {
    const startX = haveLast
      ? lastX
      : Math.min(window.innerWidth - 4, Math.max(4, x + rand(-220, 220)));
    const startY = haveLast
      ? lastY
      : Math.min(window.innerHeight - 4, Math.max(4, y + rand(-220, 220)));

    const distance = Math.hypot(x - startX, y - startY);
    if (distance < 2) {
      haveLast = true;
      lastX = x;
      lastY = y;
      return;
    }

    const steps = Math.round(Math.min(30, Math.max(6, distance / 18)));
    let prevX = startX;
    let prevY = startY;

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const eased = 1 - Math.pow(1 - t, 2.4);
      const wander = 1 - eased;
      const px = startX + (x - startX) * eased + wander * rand(-3.6, 3.6);
      const py = startY + (y - startY) * eased + wander * rand(-3.6, 3.6);

      emitMove(deepest(px, py), px, py, px - prevX, py - prevY);
      prevX = px;
      prevY = py;

      await sleep(rand(7, 20));
    }

    haveLast = true;
    lastX = x;
    lastY = y;
  }

  function driftOff(x, y) {
    const dx = rand(-12, 12);
    const dy = rand(-12, 12);
    const nx = Math.min(window.innerWidth - 2, Math.max(2, x + dx));
    const ny = Math.min(window.innerHeight - 2, Math.max(2, y + dy));
    const node = deepest(nx, ny);
    if (node) emitMove(node, nx, ny, dx, dy);
    lastX = nx;
    lastY = ny;
  }

  async function clickAt(x, y, holdMs, instant) {
    if (instant) {
      const node = deepest(x, y);
      if (!node) return false;
      const common = {
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true,
        width: 1,
        height: 1,
      };
      node.dispatchEvent(
        make(PointerEvent, "pointerdown", x, y, { ...common, buttons: 1, pressure: 0.5 }),
      );
      node.dispatchEvent(make(MouseEvent, "mousedown", x, y, { buttons: 1 }));
      node.dispatchEvent(
        make(PointerEvent, "pointerup", x, y, { ...common, buttons: 0, pressure: 0 }),
      );
      node.dispatchEvent(make(MouseEvent, "mouseup", x, y, { buttons: 0 }));
      node.dispatchEvent(make(MouseEvent, "click", x, y, { buttons: 0 }));
      lastX = x;
      lastY = y;
      haveLast = true;
      return true;
    }

    await travelTo(x, y);
    await sleep(rand(30, 140));

    const node = deepest(x, y);
    if (!node) return false;

    const common = {
      pointerId: 1,
      pointerType: "mouse",
      isPrimary: true,
      width: 1,
      height: 1,
    };

    node.dispatchEvent(
      make(PointerEvent, "pointerdown", x, y, { ...common, buttons: 1, pressure: 0.5 }),
    );
    node.dispatchEvent(make(MouseEvent, "mousedown", x, y, { buttons: 1 }));

    await sleep(Math.max(24, Math.round(holdMs)));

    let releaseTarget = node;
    if (node !== document.documentElement && !node.isConnected) {
      releaseTarget = deepest(x, y);
      if (!releaseTarget) return false;
    }

    releaseTarget.dispatchEvent(
      make(PointerEvent, "pointerup", x, y, { ...common, buttons: 0, pressure: 0 }),
    );
    releaseTarget.dispatchEvent(make(MouseEvent, "mouseup", x, y, { buttons: 0 }));
    releaseTarget.dispatchEvent(make(MouseEvent, "click", x, y, { buttons: 0 }));

    driftOff(x, y);
    return true;
  }

  let port = null;
  let chain = Promise.resolve();

  function answer(id, ok) {
    if (!port || typeof id !== "number") return;
    try {
      port.postMessage({ i: id, o: ok === true });
    } catch (_) {}
  }

  function run(job) {
    const id = job && job.i;
    const x = Number(job && job.x);
    const y = Number(job && job.y);

    if (!Number.isFinite(x) || !Number.isFinite(y)) return answer(id, false);
    if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) {
      return answer(id, false);
    }
    if (!document.elementFromPoint(x, y)) return answer(id, false);

    chain = chain.then(
      () =>
        clickAt(x, y, Number(job.h) || 0, job.n === true).then(
          (ok) => answer(id, ok),
          () => answer(id, false),
        ),
      () => answer(id, false),
    );
  }

  window.addEventListener(
    "message",
    (event) => {
      if (event.source !== window) return;
      const data = event && event.data;
      if (!data || typeof data !== "object") return;
      if (data[HELLO] !== 1 || port) return;

      const supplied = event.ports && event.ports[0];
      if (!supplied) return;

      port = supplied;
      port.onmessage = (messageEvent) => run(messageEvent.data);
      try {
        port.start();
      } catch (_) {}
    },
    true,
  );
})();