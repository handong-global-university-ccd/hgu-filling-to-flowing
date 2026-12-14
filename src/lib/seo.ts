import type { Metadata } from "next";
import { FIELDS, type FieldKey, type Work, type Designer } from "@/data/types";
import { asset } from "@/lib/asset";
import { SITE } from "@/lib/site";

/**
 * 사이트 주소 — 배포에서는 NEXT_PUBLIC_SITE_URL 로 덮어쓸 수 있고, 없으면 실제 도메인.
 * canonical·OG·sitemap·JSON-LD 의 절대 주소가 전부 이 값에서 나온다
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ccd.handong.edu").replace(/\/$/, "");

/** 공유 미리보기 기본 이미지 — 인트로 키비주얼(bg-landscape)을 1200×630 으로 자른 것. public/ 에 커밋한다 */
export const OG_IMAGE = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: `${SITE.title} — ${SITE.fullTitle}`,
};

/** 전시 기간 (schema.org Event 용) */
export const SITE_DESCRIPTION = `${SITE.fullTitle} 「${SITE.title}」 — ${SITE.period}, ${SITE.place}`;

export const EXHIBITION_DATES = { start: "2026-11-04", end: "2026-11-08" } as const;

export const absUrl = (path: string) => new URL(asset(path), `${SITE_URL}/`).toString();

/** trailingSlash: true 라서 페이지 주소는 항상 / 로 끝난다 */
export const pagePath = (path: string) => (path.endsWith("/") ? path : `${path}/`);

export const fieldLabel = (key: FieldKey | string) => FIELDS.find((f) => f.key === key)?.label ?? key;

/** 메타 설명 — 줄바꿈·연속 공백을 풀고 160자 안으로 자른다 */
export function clip(text: string, max = 160) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** 자리표시 이미지(/placeholder/...)는 공유·검색에 쓰지 않는다 */
export const realImage = (src?: string) => (src && !src.startsWith("/placeholder/") ? src : undefined);

type PageMetaInput = {
  title?: string;
  description: string;
  /** 없으면 canonical·og:url 을 넣지 않는다 (루트 layout 기본값용) */
  path?: string;
  image?: string;
  type?: "website" | "article" | "profile";
};

/**
 * 페이지 metadata. Next 는 openGraph·twitter 를 부모와 합치지 않고 통째로 바꾸므로
 * siteName·locale·이미지까지 매번 같이 넣는다
 */
export function pageMeta({ title, description, path, image, type = "website" }: PageMetaInput): Metadata {
  const url = path ? pagePath(path) : undefined;
  const images = image ? [{ url: asset(image), alt: title ?? SITE.title }] : [OG_IMAGE];
  const ogTitle = title ? `${title} | ${SITE.title}` : `${SITE.title} | ${SITE.fullTitle}`;
  return {
    ...(title ? { title } : {}),
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      type,
      locale: "ko_KR",
      siteName: SITE.title,
      ...(url ? { url } : {}),
      title: ogTitle,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: images.map((i) => i.url) },
  };
}

/* ───────────── JSON-LD (schema.org) ───────────── */

const ID = {
  website: `${SITE_URL}/#website`,
  org: `${SITE_URL}/#organization`,
  event: `${SITE_URL}/#exhibition`,
  work: (slug: string) => `${SITE_URL}/works/${slug}/#work`,
  person: (slug: string) => `${SITE_URL}/designers/${slug}/#person`,
};

const organization = {
  "@type": "CollegeOrUniversity",
  "@id": ID.org,
  name: "한동대학교 콘텐츠융합디자인학부",
  alternateName: "Handong Global University, School of Contents Convergence Design (CCD)",
  url: SITE_URL,
  email: SITE.contact.email,
  sameAs: [SITE.contact.instagram, SITE.contact.ccd].filter(Boolean),
  parentOrganization: {
    "@type": "CollegeOrUniversity",
    name: "한동대학교",
    alternateName: "Handong Global University",
  },
};

export function siteJsonLd(stats: { works: number; designers: number }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ID.website,
        url: `${SITE_URL}/`,
        name: SITE.title,
        alternateName: SITE.fullTitle,
        inLanguage: "ko-KR",
        publisher: { "@id": ID.org },
        about: { "@id": ID.event },
      },
      organization,
      {
        "@type": "ExhibitionEvent",
        "@id": ID.event,
        name: `${SITE.title} — ${SITE.fullTitle}`,
        alternateName: SITE.subtitle,
        description: `${SITE.fullTitle}. ${FIELDS.map((f) => f.label).join(", ")} 5개 분야, 디자이너 ${stats.designers}명의 작품 ${stats.works}점을 전시했다.`,
        startDate: EXHIBITION_DATES.start,
        endDate: EXHIBITION_DATES.end,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        isAccessibleForFree: true,
        image: absUrl(OG_IMAGE.url),
        url: `${SITE_URL}/`,
        location: {
          "@type": "Place",
          name: "한동대학교",
          address: {
            "@type": "PostalAddress",
            streetAddress: "흥해읍 한동로 558",
            addressLocality: "포항시 북구",
            addressRegion: "경상북도",
            addressCountry: "KR",
          },
        },
        organizer: { "@id": ID.org },
      },
    ],
  };
}

export function workJsonLd(work: Work, designers: Designer[]) {
  const image = realImage(work.photo) ?? realImage(work.thumbnails[0]);
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": ID.work(work.slug),
    url: `${SITE_URL}/works/${work.slug}/`,
    name: work.title,
    ...(work.subtitle ? { alternativeHeadline: work.subtitle } : {}),
    ...(work.description ? { description: clip(work.description, 500) } : {}),
    ...(image ? { image: absUrl(image) } : {}),
    genre: fieldLabel(work.field),
    inLanguage: "ko-KR",
    dateCreated: "2026",
    creator: designers.map((d) => ({
      "@type": "Person",
      "@id": ID.person(d.slug),
      name: d.nameKo,
      alternateName: d.nameEn,
      url: `${SITE_URL}/designers/${d.slug}/`,
    })),
    ...(work.teamName ? { contributor: { "@type": "Organization", name: work.teamName } } : {}),
    sourceOrganization: { "@id": ID.org },
    isPartOf: { "@type": "ExhibitionEvent", "@id": ID.event, name: SITE.fullTitle },
  };
}

export function designerJsonLd(d: Designer, works: Work[]) {
  const image = realImage(d.profile);
  const sameAs = (d.links ?? []).map((l) => l.href).filter((h): h is string => !!h && /^https?:\/\//.test(h));
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": ID.person(d.slug),
    url: `${SITE_URL}/designers/${d.slug}/`,
    name: d.nameKo,
    alternateName: d.nameEn,
    ...(image ? { image: absUrl(image) } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    knowsAbout: d.fields.map(fieldLabel),
    affiliation: { "@id": ID.org, "@type": "CollegeOrUniversity", name: "한동대학교 콘텐츠융합디자인학부" },
    workExample: works.map((w) => ({
      "@type": "CreativeWork",
      "@id": ID.work(w.slug),
      name: w.title,
      url: `${SITE_URL}/works/${w.slug}/`,
    })),
  };
}
