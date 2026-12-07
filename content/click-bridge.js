(function (root) {
  "use strict";

  const HELLO = "__knightline_hello__";

  let port = null;
  let connecting = false;
  let seq = 0;
  let queue = [];

  const pending = new Map();

  function settle(id, ok) {
    const resolve = pending.get(id);
    if (!resolve) return;
    pending.delete(id);
    resolve(ok === true);
  }

  function push(job) {
    if (!port) {
      queue.push(job);
      return;
    }
    try {
      port.postMessage(job);
    } catch (_) {
      settle(job.i, false);
    }
  }

  function connect() {
    if (port || connecting) return;
    connecting = true;

    let channel;
    try {
      channel = new MessageChannel();
    } catch (_) {
      channel = null;
    }

    if (channel) {
      const client = channel.port1;
      client.onmessage = (event) => {
        const data = event.data;
        if (data && typeof data.i === "number") settle(data.i, data.o);
      };
      try {
        client.start();
      } catch (_) {}

      try {
        root.postMessage({ [HELLO]: 1 }, "*", [channel.port2]);
      } catch (_) {
        channel = null;
      }

      if (channel) {
        port = client;
        connecting = false;
        const backlog = queue;
        queue = [];
        for (const job of backlog) push(job);
        return;
      }
    }

    connecting = false;
  }

  function sampleHold(options) {
    const opts = options || {};
    let hold = 62 + Math.random() * 96;
    if (opts.promotion) hold += 40 + Math.random() * 120;
    if (opts.slide && opts.slide > 3) hold += Math.min(70, (opts.slide - 3) * 12);
    if (Math.random() < 0.08) hold += 60 + Math.random() * 140;
    return Math.round(hold);
  }

  function sampleInterClickGap(options) {
    const opts = options || {};
    let gap = 185 + Math.random() * 240;
    if (opts.distance && opts.distance > 1) {
      gap += Math.min(180, (opts.distance - 1) * 26);
    }
    if (opts.promotion) gap += 90 + Math.random() * 260;
    if (Math.random() < 0.07) gap += 200 + Math.random() * 520;
    return Math.round(gap);
  }

  root.KnightlineClick = {
    click(x, y, options) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return Promise.resolve(false);
      connect();
      const id = ++seq;
      const instant = !!(options && options.instant === true);
      const hold = instant ? 0 : sampleHold(options);
      return new Promise((resolve) => {
        pending.set(id, resolve);
        push({
          i: id,
          x: Math.round(x * 100) / 100,
          y: Math.round(y * 100) / 100,
          h: hold,
          n: instant,
        });
        setTimeout(() => settle(id, false), 8000);
      });
    },
    sampleHold: sampleHold,
    sampleInterClickGap: sampleInterClickGap,
    ready: () => typeof MessageChannel === "function",
  };
})(typeof globalThis !== "undefined" ? globalThis : this);