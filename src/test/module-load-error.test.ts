import { describe, expect, it } from "vitest";

import { isModuleLoadError } from "@/lib/module-load-error";

describe("page download recovery", () => {
  it("requires a document reload for the reported Settings import failure", () => {
    expect(
      isModuleLoadError(
        new TypeError(
          "Failed to fetch dynamically imported module: https://example.com/src/routes/settings.tsx?tsr-split=component",
        ),
      ),
    ).toBe(true);
  });

  it("recognizes Firefox and Safari import failures", () => {
    expect(isModuleLoadError(new TypeError("error loading dynamically imported module"))).toBe(true);
    expect(isModuleLoadError(new TypeError("Importing a module script failed."))).toBe(true);
  });

  it("keeps ordinary errors on the existing router retry path", () => {
    expect(isModuleLoadError(new Error("Failed to fetch"))).toBe(false);
    expect(isModuleLoadError(null)).toBe(false);
  });
});