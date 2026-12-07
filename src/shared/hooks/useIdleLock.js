import { useEffect } from "react";

/** Calls onIdle after `minutes` without mouse / keyboard / touch activity. */
export function useIdleLock(onIdle, minutes = 10) {
  useEffect(() => {
    let timer;
    const reset = () => { clearTimeout(timer); timer = setTimeout(onIdle, minutes * 60_000); };
    const events = ["mousemove", "mousedown", "keydown", "touchstart", "wheel"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => { clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, reset)); };
  }, [onIdle, minutes]);
}
