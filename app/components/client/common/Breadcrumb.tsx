"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface BreadcrumbProps {
  variant?: "1";
}

export default function Breadcrumb({ variant }: BreadcrumbProps) {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);

  const crumbs = [
    { label: "Home", href: "/" },
    ...segments.map((seg, i) => ({
      label: seg
        .split("-")
        .map((w) =>
          w.toLowerCase() === "and"
            ? "&"
            : w.charAt(0).toUpperCase() + w.slice(1),
        )
        .join(" "),
      href: "/" + segments.slice(0, i + 1).join("/"),
    })),
  ];

  const color = variant === "1" ? "text-description-color" : "text-white";

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1">
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;

          return (
            // One line only: the current page takes the space left over and is cut with an
            // ellipsis when it runs out. w-0 keeps a long title from widening the parent.
            <li
              key={crumb.href}
              className={`flex items-center gap-1 whitespace-nowrap ${isLast ? "w-0 grow" : "shrink-0"}`}
            >
              {i > 0 && (
                <span
                  className={`${color} text-[10px] sm:text-15 leading-none sm:leading-[1.33333] font-tasa uppercase`}
                >
                  -
                </span>
              )}
              {isLast ? (
                <span
                  title={crumb.label}
                  aria-current="page"
                  className={`${color} min-w-0 truncate text-[10px] sm:text-15 leading-none sm:leading-[1.33333] font-tasa uppercase`}
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className={`${color} text-[10px] sm:text-15 leading-none sm:leading-[1.33333] font-tasa uppercase`}
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}