import { createFileRoute } from "@tanstack/react-router";

import { GuardianView } from "@/components/raksha/GuardianView";

export const Route = createFileRoute("/guardian")({
  head: () => ({
    meta: [
      { title: "Guardian – Raksha" },
      { name: "description", content: "See live scam-call alerts for the parents you protect." },
      { property: "og:title", content: "Guardian – Raksha" },
      {
        property: "og:description",
        content: "See live scam-call alerts for the parents you protect.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuardianView,
});
