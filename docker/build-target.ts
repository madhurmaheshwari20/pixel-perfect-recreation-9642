// This flag is supplied by Docker's build command, never by an .env file.
export function getBuildTarget(staticBuildFlag: string | undefined) {
  const staticBuild = staticBuildFlag === "1";
  return {
    // Publishing needs Nitro to bundle every dependency for the hosted runtime.
    nitro: staticBuild ? false as const : {},
    spa: { enabled: staticBuild, prerender: { outputPath: "/index" } },
    pages: staticBuild ? [] : [{ path: "/" }, { path: "/guardian" }, { path: "/settings" }],
  };
}