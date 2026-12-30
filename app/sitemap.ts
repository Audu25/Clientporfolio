import type { MetadataRoute } from "next";
import { notes } from "@/lib/notes";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url },
    { url: `${site.url}${site.caseStudy}` },
    { url: `${site.url}${site.platformStudy}` },
    { url: `${site.url}${site.askStudy}` },
    { url: `${site.url}/notes` },
    ...notes.map((note) => ({ url: `${site.url}/notes/${note.slug}` })),
  ];
}
