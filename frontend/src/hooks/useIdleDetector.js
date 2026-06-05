import { useEffect, useRef, useCallback } from 'react';

const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes of no activity
const WARNING_MS = 30 * 1000;          // 30-second countdown before auto-logout

const ACTIVITY_EVENTS = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll', 'click'];

export function useIdleDetector({ onWarning, onIdle, onActive }) {
  const idleTimer = useRef(null);
  const warningTimer = useRef(null);
  const inWarning = useRef(false);

  const reset = useCallback(() => {
    if (inWarning.current) {
      inWarning.current = false;
      onActive?.();
    }
    clearTimeout(idleTimer.current);
    clearTimeout(warningTimer.current);

    idleTimer.current = setTimeout(() => {
      inWarning.current = true;
      onWarning?.();
      warningTimer.current = setTimeout(() => {
        onIdle?.();
      }, WARNING_MS);
    }, IDLE_TIMEOUT_MS);
  }, [onWarning, onIdle, onActive]);

  useEffect(() => {
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, reset));
      clearTimeout(idleTimer.current);
      clearTimeout(warningTimer.current);
    };
  }, [reset]);
}
