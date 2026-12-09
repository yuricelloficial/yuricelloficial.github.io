import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import business from "./src/data/business.json";
import { businessProfileSchema } from "./src/data/business.schema";

export function getGitHubPagesBase(environment: NodeJS.ProcessEnv = process.env): string {
  if (environment["GITHUB_PAGES"] !== "true") {
    return "/";
  }

  const repositoryName = environment["GITHUB_REPOSITORY"]?.split("/")[1];
  if (!repositoryName || repositoryName.endsWith(".github.io")) {
    return "/";
  }

  return `/${repositoryName}/`;
}

export function escapeJsonForHtml(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function validateBusinessSchemaPlaceholder(html: string): void {
  if (!html.includes("%BUSINESS_SCHEMA%")) {
    throw new Error("Missing %BUSINESS_SCHEMA% placeholder in index.html.");
  }
}

function businessSchemaPlugin(): Plugin {
  const businessProfile = businessProfileSchema.parse(business);
  const schema = escapeJsonForHtml({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: businessProfile.name,
    telephone: businessProfile.telephone,
    address: {
      "@type": "PostalAddress",
      streetAddress: businessProfile.address.streetAddress,
      addressLocality: businessProfile.address.locality,
      addressRegion: businessProfile.address.region,
      postalCode: businessProfile.address.postalCode,
      addressCountry: businessProfile.address.country,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: businessProfile.openingHours.daysOfWeek,
        opens: businessProfile.openingHours.opens,
        closes: businessProfile.openingHours.closes,
      },
    ],
    geo: {
      "@type": "GeoCoordinates",
      latitude: businessProfile.location.latitude,
      longitude: businessProfile.location.longitude,
    },
    hasMap: businessProfile.location.googleMapsUrl,
    sameAs: [businessProfile.instagramUrl],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: businessProfile.googleRating.value,
      ratingCount: businessProfile.googleRating.count,
    },
  });

  return {
    name: "business-schema",
    buildStart() {
      validateBusinessSchemaPlaceholder(readFileSync(resolve(process.cwd(), "index.html"), "utf8"));
    },
    transformIndexHtml(html) {
      validateBusinessSchemaPlaceholder(html);
      return html.replace("%BUSINESS_SCHEMA%", schema);
    },
  };
}

export default defineConfig({
  base: getGitHubPagesBase(),
  plugins: [react(), tailwindcss(), businessSchemaPlugin()],
  resolve: {
    alias: {
      "@": resolve(process.cwd(), "src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/framer-motion/")) {
            return "motion";
          }
          if (id.includes("/node_modules/@radix-ui/")) {
            return "radix";
          }
          if (id.includes("/node_modules/lucide-react/")) {
            return "icons";
          }
          if (
            id.includes("/node_modules/react/") ||
            id.includes("/node_modules/react-dom/") ||
            id.includes("/node_modules/scheduler/")
          ) {
            return "react";
          }
          return undefined;
        },
      },
    },
  },
});
