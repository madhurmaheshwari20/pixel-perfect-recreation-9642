import { Link } from "@tanstack/react-router";
import { Sparkles, WifiOff } from "lucide-react";

import type { AiStatus } from "@/hooks/use-call-session";

export function AiBadge({ status, model }: { status: AiStatus; model: string }) {
  if (status === "no-key") {
    return (
      <Link
        to="/settings"
        className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground"
      >
        <WifiOff className="size-4" aria-hidden />
        AI key not set – using offline rules
      </Link>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-soft px-3 py-1 text-sm text-safe">
      <Sparkles className="size-4" aria-hidden />
      {status === "checking"
        ? `AI checking… (${model})`
        : status === "error"
          ? "AI not reachable – offline rules still on"
          : `AI on (${model}) + offline rules`}
    </span>
  );
}
