"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronRight, Home, LayoutDashboard } from "lucide-react";
import {
  useAdminPageTitle,
  useAdminVisitLink,
} from "@/app/components/admin/common/AdminVisitLink";
import { ADMIN_BASE, ADMIN_NAV, findNavBySegment } from "@/lib/adminNav";
import AdminSearch from "@/app/components/admin/common/AdminSearch";

const ID_PATTERN = /^[0-9a-fA-F]{24}$|^\d+$/;
// path segments that only group item routes (e.g. /news/items/<id>)
const GROUPING_SEGMENTS = new Set(["items", "jobs", "sector"]);

const humanize = (segment: string) =>
  segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const getSegments = (pathname: string) =>
  pathname.slice(ADMIN_BASE.length).split("/").filter(Boolean);

// Child pages (e.g. /forms/home-enquiry) use their sidebar name.
const childName = (pathname: string) => {
  for (const entry of ADMIN_NAV) {
    const child = entry.children?.find((c) => c.href === pathname);
    if (child) return child.name;
  }
  return undefined;
};

const getCrumbs = (segments: string[], pathname: string): string[] => {
  if (segments.length === 0) return [];
  const [first, ...rest] = segments;
  const section = findNavBySegment(first);
  const crumbs = [section?.name ?? humanize(first)];

  const named = childName(pathname);
  if (named && named !== crumbs[0]) return [...crumbs, named];

  for (const segment of rest) {
    if (GROUPING_SEGMENTS.has(segment)) continue;
    if (segment === "new") crumbs.push(`New ${section?.singular ?? "Item"}`);
    else if (ID_PATTERN.test(segment))
      crumbs.push(`Edit ${section?.singular ?? "Item"}`);
    else crumbs.push(humanize(segment));
  }
  return crumbs;
};

// Top bar of every admin page: section icon, breadcrumb, page title, a
// "View on website" link and the CMS search. Page save buttons sit on the right of this bar (AdminPageActions).
const AdminPageHeader = () => {
  const pathname = usePathname() ?? "";
  const pageVisitHref = useAdminVisitLink();
  const itemTitle = useAdminPageTitle();
  const segments = getSegments(pathname);
  const isDashboard = segments.length === 0;
  const crumbs = getCrumbs(segments, pathname);
  const section = findNavBySegment(segments[0]);
  const Icon = isDashboard ? LayoutDashboard : (section?.icon ?? LayoutDashboard);
  const title = isDashboard
    ? "Dashboard"
    : (itemTitle ?? crumbs[crumbs.length - 1]);
  // detail editors set their own URL; section pages link to their public page
  const visitHref =
    pageVisitHref ?? (segments.length === 1 ? section?.site : undefined);

  return (
    <header className="relative z-30 flex h-[88px] shrink-0 items-center gap-6 border-b border-black/[0.07] bg-white/90 px-8 shadow-[0_6px_20px_-16px_rgba(0,0,0,0.25)] backdrop-blur-xl backdrop-saturate-150">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent"
      />

      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3d3d3d] to-[#1c1c1c] text-white shadow-[0_10px_22px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-black/5">
          <Icon className="h-[22px] w-[22px]" strokeWidth={1.75} />
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-white" />
        </span>

        <span aria-hidden className="h-9 w-px shrink-0 bg-black/10" />

        <div className="flex min-w-0 flex-col gap-1.5">
          {isDashboard ? (
            <p
              className="truncate text-[11px] font-medium uppercase tracking-[0.14em] text-secondary/55"
              suppressHydrationWarning
            >
              {new Date().toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          ) : (
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium uppercase leading-none tracking-[0.14em]"
            >
              <Link
                href={ADMIN_BASE}
                className="flex shrink-0 items-center gap-1 text-secondary/50 transition-colors hover:text-primary"
              >
                <Home className="h-3 w-3" />
                <span>Admin</span>
              </Link>
              {crumbs.map((crumb, index) => {
                const last = index === crumbs.length - 1;
                const href =
                  index === 0 && !last && section ? section.href : undefined;
                return (
                  <span
                    key={`${crumb}-${index}`}
                    className="flex min-w-0 items-center gap-1.5"
                  >
                    <ChevronRight className="h-3 w-3 shrink-0 text-black/25" />
                    {href ? (
                      <Link
                        href={href}
                        className="truncate text-secondary/50 transition-colors hover:text-primary"
                      >
                        {crumb}
                      </Link>
                    ) : (
                      <span
                        className={last ? "truncate text-secondary" : "truncate text-secondary/50"}
                        aria-current={last ? "page" : undefined}
                      >
                        {crumb}
                      </span>
                    )}
                  </span>
                );
              })}
            </nav>
          )}

          <div className="flex min-w-0 items-center gap-3">
            <h1
              title={title}
              className="truncate text-[22px] font-semibold leading-none tracking-tight text-secondary"
            >
              {title}
            </h1>
            {visitHref && (
              <a
                href={visitHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open this page on the website"
                title="View on website"
                className="group/visit flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-black/10 bg-white px-2.5 text-[11.5px] font-medium text-secondary/70 transition-colors hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
              >
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/visit:-translate-y-px group-hover/visit:translate-x-px" />
                <span className="hidden 3xl:inline">View on website</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* CMS search (⌘K), centred while there is room. It takes its own space in the row, so a
          long title is cut with an ellipsis instead of running underneath it. */}
      <AdminSearch className="hidden shrink-0 lg:flex xl:w-[clamp(220px,20vw,360px)]" />

      {/* room for the page actions, which are pinned over this side of the bar (AdminPageActions) */}
      <div
        aria-hidden
        className="w-[min(40vw,350px)] shrink-0 lg:w-auto lg:min-w-[350px] lg:flex-1"
      />
    </header>
  );
};

export default AdminPageHeader;
