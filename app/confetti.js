"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// O canvas de confete (react-confetti + tween-functions) é pesado e puramente
// decorativo: fica fora do bundle inicial e só é carregado após o primeiro paint.
const ConfettiCanvas = dynamic(() => import("./confetti-canvas"), {
  ssr: false,
});

export default function ConfettiRain() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let idleId;
    let timeoutId;

    const enable = () => setEnabled(true);

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(enable, { timeout: 2000 });
    } else {
      timeoutId = setTimeout(enable, 1000);
    }

    return () => {
      if (idleId !== undefined) window.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, []);

  return enabled ? <ConfettiCanvas /> : null;
}
