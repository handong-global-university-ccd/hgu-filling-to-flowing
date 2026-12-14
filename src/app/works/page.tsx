import type { Metadata } from "next";
import PageShell from "@/components/layout/PageShell";
import WorksBrowser from "@/components/works/WorksBrowser";
import { WorksFilterProvider } from "@/components/works/works-filter";
import { WORKS, getWorks } from "@/data/works";
import { FIELDS } from "@/data/types";
import { SITE } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { getDesigner } from "@/data/designers";

export const metadata: Metadata = pageMeta({
  title: "Works",
  description: `${SITE.fullTitle} 작품 ${WORKS.length}점 — ${FIELDS.map((f) => f.label).join(", ")}`,
  path: "/works/",
});

export default function WorksPage() {
  // Figma 카드 캡션은 한글 이름이다. 검색도 한글 이름으로 걸린다
  const items = getWorks().map((work) => ({
    work,
    designerNames: work.designerSlugs.map((s) => getDesigner(s)?.nameKo ?? s).join(", "),
  }));

  // 분야 탭·검색은 헤더에 있고 결과는 본문에 있어서 상태를 PageShell 바깥에서 공유한다
  return (
    <WorksFilterProvider>
      <PageShell filters>
        <WorksBrowser items={items} />
      </PageShell>
    </WorksFilterProvider>
  );
}
