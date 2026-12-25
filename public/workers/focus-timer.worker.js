/* Dedicated Web Worker for Kindy Focus Timer ticks (immune to background tab throttling) */
let intervalId = null;

self.onmessage = function (event) {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "START") {
    if (intervalId !== null) {
      clearInterval(intervalId);
    }
    const ms =
      typeof data.intervalMs === "number" &&
      data.intervalMs >= 100 &&
      data.intervalMs <= 1000
        ? data.intervalMs
        : 250;

    self.postMessage({ type: "TICK", now: Date.now() });
    intervalId = setInterval(function () {
      self.postMessage({ type: "TICK", now: Date.now() });
    }, ms);
  } else if (data.type === "STOP") {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }
};
