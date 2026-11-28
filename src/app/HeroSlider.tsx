"use client";
import { useEffect, useState } from "react";

export default function HeroSlider({ urls, alt, interval }: { urls: string[]; alt: string; interval: number }) {
  const [i, setI] = useState(0);
  const n = urls.length;

  useEffect(() => {
    if (n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ms = Math.max(2, interval) * 1000;
    const t = setInterval(() => {
      if (!document.hidden) setI((v) => (v + 1) % n);
    }, ms);
    return () => clearInterval(t);
  }, [n, interval]);

  if (n === 0) return null;
  return (
    <>
      {urls.map((u, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={u + k}
          src={u}
          alt={k === i ? alt : ""}
          loading={k === 0 ? "eager" : "lazy"}
          className={"slide" + (k === i ? " on" : "")}
        />
      ))}
      {n > 1 && (
        <div className="dots" aria-hidden="true">
          {urls.map((_, k) => (
            <button key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} tabIndex={-1} />
          ))}
        </div>
      )}
    </>
  );
}
