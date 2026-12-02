import connectDB from "@/lib/mongodb";
import NewsModel from "@/app/models/News";
import ProjectModel from "@/app/models/Projects";
import SectorModel from "@/app/models/Sector";
import DivisionModel from "@/app/models/Divisions";
import CareersModel from "@/app/models/Careers";
import GalleryModel from "@/app/models/Gallery";
import { ADMIN_BASE, ADMIN_NAV } from "@/lib/adminNav";
import type { AdminSearchItem } from "@/app/types/search";

const DESCRIPTION_LIMIT = 140;

// CMS fields can hold HTML and \n markers; keep the payload small and plain.
const clean = (value?: unknown) =>
  (typeof value === "string" ? value : "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\\n/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const short = (value?: unknown) => {
  const text = clean(value);
  return text.length > DESCRIPTION_LIMIT
    ? `${text.slice(0, DESCRIPTION_LIMIT).trimEnd()}…`
    : text;
};

// A missing or broken CMS document must not take search down; that section is simply absent.
const safe = async <T>(load: () => Promise<T>): Promise<T | null> => {
  try {
    return await load();
  } catch {
    return null;
  }
};

// Loose shape of the single-document collections; fields are read defensively.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

const ADMIN_PAGES: AdminSearchItem[] = ADMIN_NAV.flatMap((entry) => {
  const own: AdminSearchItem = {
    title: entry.name,
    description: entry.description ?? "",
    type: "Page",
    href: entry.href,
  };
  const children = (entry.children ?? [])
    .filter((child) => child.href !== entry.href)
    .map<AdminSearchItem>((child) => ({
      title: child.name,
      description: child.description ?? `${entry.name} · ${child.name}`,
      type: entry.group === "Submissions" ? "Form" : "Page",
      href: child.href,
    }));
  return [own, ...children];
});

// CMS command-palette index: every admin page plus every editable item (hidden ones flagged).
export async function getAdminSearchIndex(): Promise<AdminSearchItem[]> {
  await connectDB();

  const [news, projects, sectors, divisions, careers, gallery] =
    await Promise.all([
      safe(() => NewsModel.findOne({}, { items: 1, categories: 1 }).lean<Doc>()),
      safe(() => ProjectModel.findOne({}, { items: 1 }).lean<Doc>()),
      safe(() =>
        SectorModel.findOne({}, { "secondSection.sectors": 1 }).lean<Doc>(),
      ),
      safe(() =>
        DivisionModel.find({}, { name: 1, slug: 1, isHidden: 1, seo: 1 }).lean<
          Doc[]
        >(),
      ),
      safe(() =>
        CareersModel.findOne({}, { "thirdSection.jobs": 1 }).lean<Doc>(),
      ),
      safe(() =>
        GalleryModel.findOne({}, { items: 1, categories: 1 }).lean<Doc>(),
      ),
    ]);

  const items: AdminSearchItem[] = [];

  const newsCategories = new Map<string, string>(
    ((news?.categories ?? []) as Doc[]).map((c) => [String(c._id), clean(c.title)]),
  );
  for (const item of (news?.items ?? []) as Doc[]) {
    items.push({
      title: clean(item.title),
      description: short(item.seo?.metaDescription || item.content),
      type: "News",
      keywords: [item.slug, newsCategories.get(String(item.category))]
        .filter(Boolean)
        .join(" "),
      href: `${ADMIN_BASE}/news/items/${item._id}`,
      isHidden: Boolean(item.isHidden),
    });
  }

  for (const item of (projects?.items ?? []) as Doc[]) {
    items.push({
      title: clean(item.title),
      description: short(item.seo?.metaDescription),
      type: "Project",
      keywords: clean(item.slug),
      href: `${ADMIN_BASE}/projects/items/${item._id}`,
      isHidden: Boolean(item.isHidden),
    });
  }

  for (const item of (sectors?.secondSection?.sectors ?? []) as Doc[]) {
    items.push({
      title: clean(item.title),
      description: short(item.description),
      type: "Sector",
      href: `${ADMIN_BASE}/sectors/sector/${item._id}`,
      isHidden: Boolean(item.isHidden),
    });
  }

  for (const item of (divisions ?? []) as Doc[]) {
    items.push({
      title: clean(item.name),
      description: short(item.seo?.metaDescription),
      type: "Division",
      keywords: clean(item.slug),
      href: `${ADMIN_BASE}/divisions/${item._id}`,
      isHidden: Boolean(item.isHidden),
    });
  }

  for (const item of (careers?.thirdSection?.jobs ?? []) as Doc[]) {
    items.push({
      title: clean(item.title),
      description: short(item.seo?.metaDescription),
      type: "Job",
      keywords: clean(item.slug),
      href: `${ADMIN_BASE}/careers/jobs/${item._id}`,
      isHidden: Boolean(item.isHidden),
    });
  }

  const galleryCategories = new Map<string, string>(
    ((gallery?.categories ?? []) as Doc[]).map((c) => [String(c._id), clean(c.title)]),
  );
  for (const item of (gallery?.items ?? []) as Doc[]) {
    items.push({
      title: clean(item.title),
      description: galleryCategories.get(String(item.category)) ?? "",
      type: "Gallery",
      href: `${ADMIN_BASE}/gallery/items/${item._id}`,
      isHidden: Boolean(item.isHidden),
    });
  }

  return [...ADMIN_PAGES, ...items.filter((item) => item.title)];
}
