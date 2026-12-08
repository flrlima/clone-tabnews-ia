"use client";

import { useEffect, useState } from "react";
import Confetti from "react-confetti";

const COLORS = ["#6366f1", "#d946ef", "#f59e0b", "#22d3ee", "#34d399"];
const MAX_DURATION_MS = 12000;

export default function ConfettiCanvas() {
  const [size, setSize] = useState(() => ({
    width: typeof window === "undefined" ? 0 : window.innerWidth,
    height: typeof window === "undefined" ? 0 : window.innerHeight,
  }));
  const [done, setDone] = useState(false);

  // Atualiza o canvas no máximo uma vez por frame (resize é disparado em rajada).
  useEffect(() => {
    let frame = 0;

    const onResize = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setSize((prev) =>
          prev.width === window.innerWidth && prev.height === window.innerHeight
            ? prev
            : { width: window.innerWidth, height: window.innerHeight },
        );
      });
    };

    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Respeita a preferência de movimento reduzido caso ela mude em tempo real,
  // e garante que o canvas nunca fique rodando para sempre.
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (motionQuery.matches) setDone(true);
    };
    const timeoutId = setTimeout(() => setDone(true), MAX_DURATION_MS);

    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      clearTimeout(timeoutId);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  if (done || size.width === 0) return null;

  return (
    <Confetti
      width={size.width}
      height={size.height}
      numberOfPieces={180}
      colors={COLORS}
      // Um único disparo: a animação termina sozinha e o canvas é removido,
      // encerrando o loop de requestAnimationFrame.
      recycle={false}
      onConfettiComplete={() => setDone(true)}
    />
  );
}
