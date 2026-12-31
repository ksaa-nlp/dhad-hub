import { site } from "@/lib/utils";
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/ar/admin",
          "/en/admin",
          "/ar/settings",
          "/en/settings",
          "/ar/deployments/",
          "/en/deployments/",
          "/ar/reset/",
          "/en/reset/",
        ],
      },
    ],
    sitemap: `${site()}/sitemap.xml`,
  };
}
