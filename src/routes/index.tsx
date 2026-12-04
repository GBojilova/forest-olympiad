import { createFileRoute } from "@tanstack/react-router";
import { Olympiad } from "@/components/Olympiad";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Горска математическа олимпиада – 1.–4. клас" },
      { name: "description", content: "Отборна математическа игра за 1.–4. клас с четири горски състезания." },
      { property: "og:title", content: "Горска математическа олимпиада" },
      { property: "og:description", content: "Отборна математическа игра за 1.–4. клас с четири горски състезания." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Olympiad,
});
