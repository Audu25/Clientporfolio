import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url },
    { url: `${site.url}${site.caseStudy}` },
    { url: `${site.url}${site.askStudy}` },
  ];
}
