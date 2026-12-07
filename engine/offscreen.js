let worker = null;
let busy = null;
const queue = [];
const seenIds = new Set();

function reply(id, result) {
  chrome.runtime
    .sendMessage({ type: "LOCAL_ENGINE_RESULT", id: id, result: result })
    .catch(() => {});
}

function spawn() {
  worker = new Worker("engine-worker.js");
  worker.onmessage = (event) => {
    const data = event.data || {};
    if (busy && data.id === busy.id) busy = null;
    reply(data.id, data.result);
    next();
  };
  worker.onerror = (event) => {
    const job = busy;
    busy = null;
    if (worker) worker.terminate();
    worker = null;
    if (job)
      reply(job.id, {
        success: false,
        error: "Engine worker error: " + (event.message || "unknown"),
      });
    next();
  };
}

function next() {
  if (busy || !queue.length) return;
  if (!worker) spawn();
  busy = queue.shift();
  worker.postMessage(busy);
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type !== "LOCAL_ENGINE_SEARCH") return false;
  sendResponse({ accepted: true });
  if (msg.id) {
    if (seenIds.has(msg.id)) return false;
    seenIds.add(msg.id);
    if (seenIds.size > 256) seenIds.delete(seenIds.values().next().value);
  }
  while (queue.length) reply(queue.shift().id, { success: false, stale: true });
  if (busy) {
    reply(busy.id, { success: false, stale: true });
    busy = null;
    worker.terminate();
    worker = null;
  }
  queue.push({
    id: msg.id,
    fen: msg.fen,
    depth: msg.depth,
    maxTimeMs: msg.maxTimeMs,
    alternatives: msg.alternatives === true,
  });
  next();
  return false;
});
