import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Whole device pixels per picture pixel, or the full size where that would be much too small. `spare` is the height that text and
 * buttons need. On a low screen they stand beside the picture (style.css), so it only has to leave `low`.
 */
export function useZoom(w: number, h: number, spare = 170, low = 60) {
  // what the texts needed beyond `spare`: longer in one language than in the other
  const extra = useRef(0);
  const zoom = () => {
    const d = devicePixelRatio || 1;
    if (innerHeight <= 480) return Math.min((innerWidth - 300) / w, (innerHeight - low) / h);
    const full = Math.min(5 * d, ((innerWidth - 40) * d) / w, ((innerHeight - spare - extra.current) * d) / h);
    const whole = Math.max(1, Math.floor(full));
    return (whole / full < 0.8 ? full : whole) / d;
  };
  const [k, setK] = useState(zoom);
  useEffect(() => { const f = () => { extra.current = 0; setK(zoom()); }; addEventListener('resize', f); return () => removeEventListener('resize', f); });
  useLayoutEffect(() => {
    const box = document.querySelector('.dialog.puzzle'); if (!box || innerHeight <= 480 || extra.current > 300) return;
    const over = box.scrollHeight - box.clientHeight; if (over > 1) { extra.current += over + 2; setK(zoom()); }
  });
  return k;
}

/** A pixel-art panel; children place themselves in picture pixels through --z. */
export function Closeup({ img, w, h, k, children }: { img: string; w: number; h: number; k: number; children: ReactNode }) {
  return <div className="closeup" style={{ width: w * k, height: h * k, backgroundImage: `url(./assets/img/${img}.png)`, ['--z' as string]: `${k}px` }}>{children}</div>;
}

export const at = (x: number, y: number, w: number, h: number) => ({ left: `calc(${x} * var(--z))`, top: `calc(${y} * var(--z))`, width: `calc(${w} * var(--z))`, height: `calc(${h} * var(--z))` });
