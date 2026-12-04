"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import ClientSideLink from "@/app/(admin)/4bm-4dm1n/client-side-link";
import { ADMIN_NAV, type AdminNavEntry } from "@/lib/adminNav";
import { cn } from "@/lib/utils";

const isItemActive = (item: AdminNavEntry, pathname: string) => {
  const ownMatch =
    pathname === item.href ||
    (!item.exact && pathname.startsWith(`${item.href}/`)) ||
    (!item.exact &&
      item.segment !== undefined &&
      pathname.split("/")[2] === item.segment);
  const childMatch = item.children?.some(
    (child) => pathname === child.href || pathname.startsWith(`${child.href}/`),
  );
  return Boolean(ownMatch || childMatch);
};

const activeParentHref = (pathname: string) =>
  ADMIN_NAV.find((item) => item.children?.length && isItemActive(item, pathname))
    ?.href ?? null;

const AdminNavbar = ({ collapsed = false }: { collapsed?: boolean }) => {
  const pathname = usePathname() ?? "";
  const [openLink, setOpenLink] = useState<string | null>(() =>
    activeParentHref(pathname),
  );
  // re-sync the open group on navigation (state adjusted during render, not in an effect)
  const [syncedPath, setSyncedPath] = useState(pathname);
  if (syncedPath !== pathname) {
    setSyncedPath(pathname);
    setOpenLink(activeParentHref(pathname));
  }

  return (
    <>
      {ADMIN_NAV.map((item, index) => {
        const Icon = item.icon;
        return (
          <div key={item.href}>
            {item.group &&
              (collapsed ? (
                <div
                  className={cn(
                    "mx-auto mb-2 h-px w-6 bg-white/15",
                    index === 0 ? "mt-1" : "mt-4",
                  )}
                />
              ) : (
                <p
                  className={cn(
                    "flex items-center gap-2 px-2.5 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/35",
                    index === 0 ? "pt-1" : "pt-5",
                  )}
                >
                  {item.group}
                  <span className="h-px flex-1 bg-white/10" />
                </p>
              ))}
            <ClientSideLink
              href={item.href}
              name={item.name}
              icon={<Icon className="h-4 w-4" />}
              isOpen={openLink === item.href}
              setOpenLink={setOpenLink}
              hasChild={Boolean(item.children?.length)}
              isActiveOverride={isItemActive(item, pathname)}
              collapsed={collapsed}
            >
              {item.children}
            </ClientSideLink>
          </div>
        );
      })}
    </>
  );
};

export default AdminNavbar;
