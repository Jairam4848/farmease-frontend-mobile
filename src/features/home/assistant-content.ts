import { type Href } from "expo-router";

import { marketRoute, serviceRoute } from "@/features/dashboard/home-content";

type GuideReply = { text: string; action?: { label: string; href: Href } };

const guides: readonly {
  prompt: string;
  matches: RegExp;
  reply: GuideReply;
}[] = [
  {
    prompt: "How do I plan a produce pickup?",
    matches: /\b(pickup|pick up|transport\w*|deliver\w*|load|truck)\b/i,
    reply: {
      text: "Write down the pickup and delivery locations, the amount and type of produce, and your collection window. Include any narrow approach roads and whether you need help loading.",
      action: {
        label: "Open transport enquiry",
        href: serviceRoute("Transport"),
      },
    },
  },
  {
    prompt: "How do I check soil moisture?",
    matches: /\b(moisture|irrigat\w*|water\w*|dry|soil)\b/i,
    reply: {
      text: "Walk the same route each time and compare a few spots in the field. Note when you last watered and where the soil feels wet or dry. Use those observations and your local forecast to plan a follow-up check.",
      action: { label: "Open farm activities", href: "/(home)/activities" },
    },
  },
  {
    prompt: "How do I prepare a harvest lot?",
    matches: /\b(harvest\w*|sell\w*|buy\w*|price\w*|market|listing|lot)\b/i,
    reply: {
      text: "Separate produce by grade, record the weight available in each lot, and note how it is packed. Confirm your local asking price and include the unit when you create a listing.",
      action: { label: "Open demo Market", href: marketRoute },
    },
  },
  {
    prompt: "What should I record about crop damage?",
    matches:
      /\b(pest\w*|disease\w*|damage\w*|symptom\w*|spots|leaf|leaves|expert|crop care)\b/i,
    reply: {
      text: "Record the crop and growth stage, when you first noticed the damage, and whether it appears in patches. Photos of the affected and nearby healthy plants can help an expert compare symptoms.",
      action: {
        label: "Open Expert support form",
        href: serviceRoute("Expert support"),
      },
    },
  },
];

export const guidePrompts = guides.map(({ prompt }) => prompt);

export function getGuideReply(question: string): GuideReply {
  return (
    guides.find(({ matches }) => matches.test(question))?.reply ?? {
      text: "This offline guide has examples for soil moisture, harvest lots, crop damage and produce pickup. For a question outside those topics, you can prepare an enquiry for Expert support.",
      action: {
        label: "Open Expert support form",
        href: serviceRoute("Expert support"),
      },
    }
  );
}
