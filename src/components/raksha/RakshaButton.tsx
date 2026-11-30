import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type RakshaState = "idle" | "listening" | "danger";

const SIZE = 92;
// Fingers wobble while tapping, especially for older users, so touch needs a
// much larger move before it counts as a drag than a mouse does.
const MOUSE_DRAG_THRESHOLD = 6;
const TOUCH_DRAG_THRESHOLD = 24;

const STATUS: Record<RakshaState, { hi: string; en: string }> = {
  idle: { hi: "रक्षा चालू करें", en: "Turn Raksha on" },
  listening: { hi: "रक्षा सुन रहा है", en: "Raksha is listening" },
  danger: { hi: "धोखा! कॉल काटिए", en: "Fraud – cut the call" },
};

/**
 * The floating Raksha button. Raksha already listens from the start of every
 * call; drag it anywhere inside its container, and a tap (no drag) turns it on
 * if it is off.
 */
export function RakshaButton({ state, onTap }: { state: RakshaState; onTap: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ px: number; py: number; x: number; y: number; threshold: number } | null>(
    null,
  );
  const dragged = useRef(false);
  const suppressClick = useRef(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    dragged.current = false;
    suppressClick.current = true;
    start.current = {
      px: e.clientX,
      py: e.clientY,
      x: wrap.offsetLeft,
      y: wrap.offsetTop,
      threshold: e.pointerType === "mouse" ? MOUSE_DRAG_THRESHOLD : TOUCH_DRAG_THRESHOLD,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.px;
    const dy = e.clientY - s.py;
    if (!dragged.current && Math.hypot(dx, dy) < s.threshold) return;
    dragged.current = true;
    const wrap = wrapRef.current;
    const parent = wrap?.offsetParent as HTMLElement | null;
    if (!wrap || !parent) return;
    const maxX = parent.clientWidth - wrap.offsetWidth;
    const maxY = parent.clientHeight - wrap.offsetHeight;
    setPos({
      x: Math.max(0, Math.min(maxX, s.x + dx)),
      y: Math.max(0, Math.min(maxY, s.y + dy)),
    });
  };

  const onPointerUp = () => {
    const shouldActivate = start.current !== null && !dragged.current;
    start.current = null;
    if (shouldActivate) onTap();
  };

  const onPointerCancel = () => {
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
        <Button
          variant="ghost"
          type="button"
          aria-label={`Raksha – ${status.en}`}
          aria-pressed={state !== "idle"}
          data-state={state}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={() => { suppressClick.current = false; }}
          onClick={(event) => {
            // Pointer release already activated the shield. Keep click for keyboard
            // and assistive technology, without toggling twice on touch devices.
            if (suppressClick.current || event.detail > 0) {
              suppressClick.current = false;
              return;
            }
            onTap();
          }}
          className={cn(
            "relative grid size-full touch-none cursor-grab select-none place-items-center rounded-full border-4 border-call-foreground/80 p-0 shadow-phone transition-colors hover:bg-safe focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-saffron active:cursor-grabbing [&_svg]:size-9",
            state === "danger"
              ? "bg-danger text-danger-foreground animate-danger hover:bg-danger"
              : "bg-safe text-safe-foreground",
            // Lit look that never depends on animation, so it shows on every phone.
            state === "listening" && "border-call-foreground ring-8 ring-safe/50",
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
        </Button>
      </div>
      <Button
        type="button"
        variant="ghost"
        onClick={onTap}
        aria-label={`Raksha status – ${status.en}`}
        className={cn(
          "h-auto flex-col gap-0 whitespace-normal rounded-full px-3 py-1 text-center text-sm leading-tight shadow-soft",
          state === "danger"
            ? "bg-danger text-danger-foreground hover:bg-danger"
            : state === "listening"
              ? "bg-safe text-safe-foreground hover:bg-safe"
              : "bg-call-foreground text-call hover:bg-call-foreground",
        )}
      >
        <span className="block font-semibold" lang="hi">
          {status.hi}
        </span>
        <span className="block text-xs opacity-80">{status.en}</span>
      </Button>
    </div>
  );
}
