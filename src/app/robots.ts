import type { MetadataRoute } from "next";
import { SITE } from "../lib/seo";

/**
 * Answer engines are allowed deliberately: being quotable in ChatGPT, Perplexity
 * and AI Overviews is worth more to a directory than withholding the listings.
 * Private areas stay closed to everyone.
 */
const PRIVATE = ["/portal", "/admin", "/claim/", "/auth/", "/api/"];

export default function robots(): MetadataRoute.Robots {
  const answerEngines = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "Bingbot", "Amazonbot", "meta-externalagent"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      ...answerEngines.map((userAgent) => ({ userAgent, allow: "/", disallow: PRIVATE })),
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
