import { FIELDS } from "@/data/types";
import { getWorks } from "@/data/works";
import { getDesigner, getDesigners } from "@/data/designers";
import { HOME_INTRO } from "@/data/home";
import { COMMITTEE_LEADS, HOST } from "@/data/about";
import { SITE } from "@/lib/site";
import { SITE_URL, fieldLabel } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * /llms.txt — AI 검색·챗봇이 사이트를 한 번에 이해하도록 요약한 마크다운 (https://llmstxt.org).
 * 작품·디자이너 데이터에서 빌드 때 만든다
 */
export function GET() {
  const line = (s: string) => s.replace(/\s+/g, " ").trim();
  const works = FIELDS.map((f) => {
    const items = getWorks(f.key).map((w) => {
      const names = w.designerSlugs.map((s) => getDesigner(s)?.nameKo ?? s).join(", ");
      const head = [w.subtitle, names].filter(Boolean).join(" · ");
      const body = w.description ? `\n  ${line(w.description)}` : "";
      return `- [${w.title}](${SITE_URL}/works/${w.slug}/): ${head}${body}`;
    });
    return `### ${f.label}\n\n${line(f.intro)}\n\n${items.join("\n")}`;
  }).join("\n\n");

  const designers = getDesigners()
    .map(
      (d) =>
        `- [${d.nameKo} (${d.nameEn})](${SITE_URL}/designers/${d.slug}/): ${d.fields.map(fieldLabel).join(", ")}`,
    )
    .join("\n");

  const body = `# ${SITE.title} — ${SITE.fullTitle}

> ${SITE.subtitle}. ${HOST}의 2026년 졸업작품전 공식 웹사이트. ${SITE.verse.ref} "${SITE.verse.text}" 에서 출발한 전시로, ${FIELDS.length}개 분야 디자이너 ${getDesigners().length}명의 작품 ${getWorks().length}점을 소개한다.

## 전시 정보

- 전시명: ${SITE.title} (${SITE.fullTitle})
- 기간: ${SITE.period}
- 장소: ${SITE.place}
- 주최: ${HOST}
- 졸업준비위원회: ${COMMITTEE_LEADS.map((c) => `${c.role} ${c.names.join(", ")}`).join(" / ")}
- 문의: ${SITE.contact.email}
- 인스타그램: ${SITE.contact.instagram}

## 전시 소개

${line(HOME_INTRO.join(" "))}

## 페이지

- [Home](${SITE_URL}/): 전시 키비주얼·소개·분야별 작품
- [About](${SITE_URL}/about/): 전시 소개, 졸업준비위원회, 후원사
- [Works](${SITE_URL}/works/): 전체 작품 목록 (분야별 필터)
- [Designers](${SITE_URL}/designers/): 참여 디자이너 목록
- [Archive — Behind](${SITE_URL}/archive/): 준비 과정 비하인드 사진
- [Archive — Exhibition View](${SITE_URL}/archive/exhibition/): 전시 현장 사진

## 작품

${works}

## 디자이너

${designers}
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
