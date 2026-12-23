import { useEffect, useState } from "react";
export function usePwa() {
  const [online, setOnline] = useState(navigator.onLine);
  const [cacheState, setCacheState] = useState<"development" | "unavailable" | "preparing" | "ready" | "error">(import.meta.env.DEV ? "development" : "preparing");
  const [updateReady, setUpdateReady] = useState(false);
  const [standalone, setStandalone] = useState(false);
  useEffect(() => {
    let active = true, registration: ServiceWorkerRegistration | undefined;
    const media = matchMedia("(display-mode: standalone)");
    const display = () => setStandalone(media.matches || !!(navigator as Navigator & { standalone?: boolean }).standalone);
    const network = () => setOnline(navigator.onLine);
    const controlled = () => { if (active) setCacheState("ready"); };
    display();
    window.addEventListener("online", network); window.addEventListener("offline", network);
    media.addEventListener("change", display);
    const observe = () => {
      if (!active || !registration) return;
      if (registration.waiting) setUpdateReady(true);
      if (registration.active) setCacheState("ready");
      const worker = registration.installing;
      if (worker) worker.addEventListener("statechange", () => {
        if (!active) return;
        if (worker.state === "installed") { if (registration?.waiting && navigator.serviceWorker.controller) setUpdateReady(true); else setCacheState("ready"); }
        if (worker.state === "redundant" && !registration?.active) setCacheState("error");
      });
    };
    if (import.meta.env.PROD) {
      if (!("serviceWorker" in navigator) || !window.isSecureContext) setCacheState("unavailable");
      else {
        navigator.serviceWorker.addEventListener("controllerchange", controlled);
        navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).then(value => {
          if (!active) return;
          registration = value; observe(); registration.addEventListener("updatefound", observe);
        }).catch(() => { if (active) setCacheState("error"); });
      }
    }
    return () => {
      active = false; window.removeEventListener("online", network); window.removeEventListener("offline", network);
      media.removeEventListener("change", display);
      registration?.removeEventListener("updatefound", observe);
      if ("serviceWorker" in navigator) navigator.serviceWorker.removeEventListener("controllerchange", controlled);
    };
  }, []);
  return { online, cacheState, updateReady, standalone };
}
