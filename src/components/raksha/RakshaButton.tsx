import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

export type RakshaState = "idle" | "listening" | "danger";

const SIZE = 92;
const DRAG_THRESHOLD = 6;

const STATUS: Record<RakshaState, { hi: string; en: string }> = {
  idle: { hi: "शक हो तो दबाइए", en: "Tap if suspicious" },
  listening: { hi: "रक्षा सुन रहा है", en: "Raksha is listening" },
  danger: { hi: "धोखा! कॉल काटिए", en: "Fraud – cut the call" },
};

/**
 * The floating Raksha button. Drag it anywhere inside its container; a tap
 * (no drag) toggles listening.
 */
export function RakshaButton({ state, onTap }: { state: RakshaState; onTap: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    dragged.current = false;
    start.current = { px: e.clientX, py: e.clientY, x: wrap.offsetLeft, y: wrap.offsetTop };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    const wrap = wrapRef.current;
    const parent = wrap?.offsetParent as HTMLElement | null;
    if (!s || !wrap || !parent) return;
    const dx = e.clientX - s.px;
    const dy = e.clientY - s.py;
    if (!dragged.current && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    dragged.current = true;
    const maxX = parent.clientWidth - wrap.offsetWidth;
    const maxY = parent.clientHeight - wrap.offsetHeight;
    setPos({
      x: Math.max(0, Math.min(maxX, s.x + dx)),
      y: Math.max(0, Math.min(maxY, s.y + dy)),
    });
  };

  const onPointerUp = () => {
    start.current = null;
  };

  const status = STATUS[state];

  return (
    <div
      ref={wrapRef}
      className={cn("absolute z-20 flex w-36 flex-col items-center gap-2", !pos && "right-1 top-4")}
      style={pos ? { left: pos.x, top: pos.y } : undefined}
    >
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        {state === "listening" && (
          <>
            <span className="absolute inset-0 rounded-full bg-safe animate-ripple" aria-hidden />
            <span
              className="absolute inset-0 rounded-full bg-safe animate-ripple [animation-delay:0.9s]"
              aria-hidden
            />
          </>
        )}
        <button
          type="button"
          aria-label={`Raksha – ${status.en}`}
          aria-pressed={state !== "idle"}
          data-state={state}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            onTap();
          }}
          className={cn(
            "relative grid size-full touch-none cursor-grab select-none place-items-center rounded-full border-4 border-call-foreground/80 shadow-phone transition-colors focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-saffron active:cursor-grabbing",
            state === "danger"
              ? "bg-danger text-danger-foreground animate-danger"
              : "bg-safe text-safe-foreground",
          )}
        >
          <span className="flex flex-col items-center leading-none">
            {state === "danger" ? (
              <ShieldAlert className="size-9" aria-hidden />
            ) : (
              <ShieldCheck className="size-9" aria-hidden />
            )}
            <span className="mt-1 font-display text-base font-bold" lang="hi">
              रक्षा
            </span>
          </span>
        </button>
      </div>
      <span
        className={cn(
          "rounded-full px-3 py-1 text-center text-sm leading-tight shadow-soft",
          state === "danger" ? "bg-danger text-danger-foreground" : "bg-call-foreground text-call",
        )}
      >
        <span className="block font-semibold" lang="hi">
          {status.hi}
        </span>
        <span className="block text-xs opacity-80">{status.en}</span>
      </span>
    </div>
  );
}
