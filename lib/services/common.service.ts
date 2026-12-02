import connectDB from "@/lib/mongodb";
import CommonModel from "@/app/models/Common";
import { unstable_cache } from "next/cache";
import { COMMON_DEFAULTS } from "@/app/components/client/layout/data";
import type { CommonData, LinkItem } from "@/app/types/common";

const cleanLinks = (links?: LinkItem[]): LinkItem[] =>
  (links ?? [])
    .filter((l) => l?.label?.trim())
    .map((l) => ({ label: l.label.trim(), href: l.href?.trim() || "#" }));

/** Normalizes a stored Common doc; falls back to defaults if nothing is saved yet. */
export function normalizeCommon(doc: any): CommonData {
  if (!doc) return COMMON_DEFAULTS;

  const d = COMMON_DEFAULTS;
  const header = doc.header ?? {};
  const footer = doc.footer ?? {};

  return {
    header: {
      logo: header.logo || d.header.logo,
      logoAlt: header.logoAlt || d.header.logoAlt,
      navItems: (header.navItems ?? [])
        .filter((n: any) => n?.label?.trim())
        .map((n: any) => ({
          label: n.label.trim(),
          href: n.href?.trim() || undefined,
          subItems: cleanLinks(n.subItems),
        })),
      menuItems: (header.menuItems ?? [])
        .filter((m: any) => m?.label?.trim())
        .map((m: any) => ({
          label: m.label.trim(),
          href: m.href?.trim() || "#",
          image: m.image || "/assets/images/placeholder.png",
          imageAlt: m.imageAlt || m.label.trim(),
        })),
    },
    footer: {
      logo: footer.logo || d.footer.logo,
      logoAlt: footer.logoAlt || d.footer.logoAlt,
      address: {
        value: footer.address?.value ?? "",
        link: footer.address?.link ?? "",
      },
      phone: footer.phone ?? "",
      email: footer.email ?? "",
      navLinks: cleanLinks(footer.navLinks),
      legalLinks: cleanLinks(footer.legalLinks),
    },
    socialLinks: cleanLinks(doc.socialLinks),
  };
}

export const getCommon = unstable_cache(
  async (): Promise<CommonData> => {
    await connectDB();
    const doc = await CommonModel.findOne({}).lean();
    return JSON.parse(JSON.stringify(normalizeCommon(doc)));
  },
  ["Common"],
  { tags: ["Common"] },
);
