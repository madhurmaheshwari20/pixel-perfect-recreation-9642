import { Link } from "@tanstack/react-router";
import { Settings, ShieldCheck } from "lucide-react";

const tabClass =
  "flex flex-1 items-center justify-center rounded-full px-3 py-1.5 text-base text-muted-foreground transition-colors data-[status=active]:bg-card data-[status=active]:text-foreground data-[status=active]:shadow-soft";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Raksha home">
          <span className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <ShieldCheck className="size-6" aria-hidden />
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-xl font-bold" lang="hi">
              रक्षा
            </span>
            <span className="text-xs text-muted-foreground">Raksha</span>
          </span>
        </Link>

        <nav aria-label="Switch view" className="flex min-w-0 flex-1 rounded-full bg-secondary p-1">
          <Link to="/" className={tabClass} activeOptions={{ exact: true, includeSearch: false }}>
            <span className="flex flex-col items-center leading-tight">
              <span className="font-semibold" lang="hi">
                माता-पिता
              </span>
              <span className="text-xs">Parent</span>
            </span>
          </Link>
          <Link to="/guardian" className={tabClass}>
            <span className="flex flex-col items-center leading-tight">
              <span className="font-semibold" lang="hi">
                परिवार
              </span>
              <span className="text-xs">Guardian</span>
            </span>
          </Link>
        </nav>

        <Link
          to="/settings"
          className="grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary data-[status=active]:bg-secondary data-[status=active]:text-foreground"
          aria-label="Settings – सेटिंग"
        >
          <Settings className="size-6" aria-hidden />
        </Link>
      </div>
    </header>
  );
}
