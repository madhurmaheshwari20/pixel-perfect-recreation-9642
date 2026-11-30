import { cn } from "@/lib/utils";

/** Hindi-first label with the English meaning underneath. */
export function Bi({
  hi,
  en,
  className,
  hiClassName,
  enClassName,
  align = "start",
}: {
  hi: string;
  en: string;
  className?: string;
  hiClassName?: string;
  enClassName?: string;
  align?: "start" | "center";
}) {
  return (
    <span
      className={cn(
        "flex min-w-0 flex-col leading-tight",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      <span className={cn("font-semibold", hiClassName)} lang="hi">
        {hi}
      </span>
      <span className={cn("text-[0.78em] font-normal opacity-75", enClassName)} lang="en">
        {en}
      </span>
    </span>
  );
}
