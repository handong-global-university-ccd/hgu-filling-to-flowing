import type { MetadataRoute } from "next";
import { WORKS } from "@/data/works";
import { DESIGNERS } from "@/data/designers";
import { ARCHIVE_READY } from "@/data/archive";
import { SITE_URL, absUrl, realImage } from "@/lib/seo";

export const dynamic = "force-static";

/** trailingSlash: true 라서 주소는 / 로 끝나게 적는다 */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE_URL}${path}`;
  const lastModified = new Date();
  return [
    { url: url("/"), lastModified, priority: 1 },
    { url: url("/about/"), lastModified, priority: 0.8 },
    { url: url("/works/"), lastModified, priority: 0.9 },
    { url: url("/designers/"), lastModified, priority: 0.8 },
    ...(ARCHIVE_READY.behind ? [{ url: url("/archive/"), lastModified, priority: 0.5 }] : []),
    ...(ARCHIVE_READY.exhibition ? [{ url: url("/archive/exhibition/"), lastModified, priority: 0.6 }] : []),
    ...WORKS.map((w) => {
      const image = realImage(w.thumbnails[0]);
      return {
        url: url(`/works/${w.slug}/`),
        lastModified,
        priority: 0.7,
        ...(image ? { images: [absUrl(image)] } : {}),
      };
    }),
    ...DESIGNERS.map((d) => ({ url: url(`/designers/${d.slug}/`), lastModified, priority: 0.6 })),
  ];
}
