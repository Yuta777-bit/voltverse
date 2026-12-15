import { useState, useEffect } from "react";
export function Timer() {
  const [start, set] = useState(0),
    [left, show] = useState(180);
  useEffect(() => {
    if (!start) return;
    const timer = setInterval(
      () => show(Math.max(0, 180 - Math.floor((Date.now() - start) / 1000))),
      500,
    );
    return () => clearInterval(timer);
  }, [start]);
  return (
    <button
      onClick={() => {
        show(180);
        set(start ? 0 : Date.now());
      }}
    >
      {start
        ? left
          ? left + " s · Cancel timer"
          : "Time up · Retry freely"
        : "Start 3-minute timer"}
    </button>
  );
}
