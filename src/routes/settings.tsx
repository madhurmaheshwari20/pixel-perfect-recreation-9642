import { createFileRoute } from "@tanstack/react-router";

import { SettingsView } from "@/components/raksha/SettingsView";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings – Raksha" },
      {
        name: "description",
        content: "Optionally add an AI key for a second scam check. Stored only on this device.",
      },
      { property: "og:title", content: "Settings – Raksha" },
      { property: "og:description", content: "Optionally add an AI key for a second scam check." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsView,
});
