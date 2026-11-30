// Deployment contracts: these tests do not inspect app markup or presentation.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getBuildTarget } from "../../docker/build-target";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");

describe("static Docker deployment", () => {
  it("builds one SPA index rather than requiring per-route HTML", () => {
    const config = read("vite.config.ts");
    const dockerfile = read("Dockerfile");
    expect(config).toContain('getBuildTarget(process.env["RAKSHA_STATIC_BUILD"])');
    expect(config).toContain("nitro: buildTarget.nitro");
    expect(config).toContain("spa: buildTarget.spa");
    expect(config).toContain("pages: buildTarget.pages");
    expect(getBuildTarget("1")).toEqual({
      nitro: false,
      spa: { enabled: true, prerender: { outputPath: "/index" } },
      pages: [],
    });
    expect(dockerfile).toContain("RUN RAKSHA_STATIC_BUILD=1 bun run build");
    expect(dockerfile).toContain("test -s dist/client/index.html");
    expect(dockerfile).toContain("COPY --from=build /app/dist/client /usr/share/nginx/html");
    expect(dockerfile).not.toMatch(/test[^\n]*(guardian|settings)\/index\.html/);
  });

  it("keeps hosted dependency bundling and all three public pages by default", () => {
    const target = getBuildTarget(undefined);
    expect(target.nitro).toEqual({});
    expect(target.spa.enabled).toBe(false);
    expect(target.pages).toEqual([{ path: "/" }, { path: "/guardian" }, { path: "/settings" }]);
    expect(getBuildTarget("0")).toEqual(target);
  });

  it("serves client routes through nginx on host port 3000", () => {
    expect(read("docker/nginx.conf")).toContain("try_files $uri $uri/ /index.html;");
    expect(read("docker-compose.yml")).toContain('"3000:80"');
  });

  it("requires neither an env file nor API keys to start", () => {
    const dockerfile = read("Dockerfile").replace(/^\s*#.*$/gm, "");
    const compose = read("docker-compose.yml");
    expect(dockerfile).not.toMatch(/(?:COPY|ARG|ENV)[^\n]*(?:\.env|API_KEY)/);
    expect(compose).not.toMatch(/env_file:|API_KEY|\$\{/);
    expect(read(".dockerignore")).toMatch(/^\.env$/m);
  });
});