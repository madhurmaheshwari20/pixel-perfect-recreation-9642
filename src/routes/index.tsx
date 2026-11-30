import { createFileRoute } from "@tanstack/react-router";

import { ParentView } from "@/components/raksha/ParentView";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { practice?: string } =>
    typeof search["practice"] === "string" ? { practice: search["practice"] } : {},
  head: () => ({
    meta: [
      { title: "Raksha – scam call protection for parents" },
      {
        name: "description",
        content:
          "Raksha listens to suspicious calls, vibrates when it hears a scam and tells the family.",
      },
      { property: "og:title", content: "Raksha – scam call protection for parents" },
      {
        property: "og:description",
        content:
          "Raksha listens to suspicious calls, vibrates when it hears a scam and tells the family.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ParentPage,
});

function ParentPage() {
  const { practice } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ParentView
      {...(practice ? { practiceFor: practice } : {})}
      onPracticeHandled={() => void navigate({ to: "/", search: {}, replace: true })}
    />
  );
}
